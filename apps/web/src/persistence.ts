import { Equal } from 'effect'

import {
  type Edition,
  type Library,
  isStarter,
  preferenceKeys,
  readLibrary,
  replaceAt,
  storageKey,
} from './domain'

type Content = Pick<Library, 'editions' | 'current'>
type Saved = Content & { notice?: string }
type Preference = keyof typeof preferenceKeys
export function savePreference(name: Preference, value: boolean) {
  window.localStorage.setItem(preferenceKeys[name], value ? '1' : '0')
}

// Each action changes one edition, appends one, selects one or deletes one.
// Only apply that action to the latest snapshot. Never replay an old list.
export function reconcile(
  before: Content,
  next: Content,
  latest: Content,
  copyName: string,
): Saved {
  const { current, editions } = next
  const local = editions[current]!
  const saved = latest.editions
  if (Equal.equals(before.editions, saved)) return { current, editions }

  if (editions.length > before.editions.length)
    return { current: saved.length, editions: [...saved, local] }

  // An index can now point at another edition. Never delete on a stale list.
  if (editions.length < before.editions.length)
    return {
      ...latest,
      notice:
        'Les éditions ont changé dans un autre onglet. Suppression annulée.',
    }

  if (Equal.equals(local, before.editions[current])) {
    const index = saved.findIndex(item => Equal.equals(item, local))
    if (index >= 0) return { current: index, editions: saved }
    return {
      ...latest,
      notice:
        'Les éditions ont changé dans un autre onglet. La dernière version a été chargée.',
    }
  }
  if (
    Equal.equals(saved[current], before.editions[current]) ||
    Equal.equals(saved[current], local)
  )
    return { current, editions: replaceAt(saved, current, local) }

  // The same edition was changed or removed elsewhere. Preserve both edits.
  return {
    current: saved.length,
    editions: [...saved, { ...local, name: copyName }],
    notice:
      'Un autre onglet a modifié cette édition. Vos changements sont enregistrés dans une copie.',
  }
}

// While a write is waiting for another tab, subsequent edits can already
// reference its local snapshot. Follow that exact snapshot to its saved copy,
// never a similarly named edition. No tab identifiers go into storage.
const copies = new WeakMap<
  Edition,
  { index: number; edition: Edition; notice: string }
>()
function continueCopy(
  before: Content,
  next: Content,
  latest: Content,
): Saved | undefined {
  if (
    before.current !== next.current ||
    before.editions.length !== next.editions.length
  )
    return
  const previous = before.editions[before.current]!
  const copy = copies.get(previous)
  if (!copy || !Equal.equals(copy.edition, latest.editions[copy.index])) return
  const local = next.editions[next.current]!
  const name = local.name === previous.name ? copy.edition.name : local.name
  return {
    current: copy.index,
    editions: replaceAt(latest.editions, copy.index, { ...local, name }),
    notice: copy.notice,
  }
}

// localStorage can lag behind a lock release in a different renderer.
// Serialize writes in IndexedDB and store just a revision number there.
// A tab with an older snapshot must wait for the corresponding storage event.
function openCoordinator() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('tgc-library-lock', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('writes')
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)
  })
}

type Write = (minimum: number) => { saved: Saved; revision: number } | null
function commit(db: IDBDatabase, write: Write) {
  return new Promise<Saved | null>((resolve, reject) => {
    const tx = db.transaction('writes', 'readwrite')
    const store = tx.objectStore('writes')
    const turn = store.get(0)
    let result: Saved | null = null
    tx.onabort = () => reject(tx.error)
    tx.oncomplete = () => resolve(result)
    turn.onsuccess = () => {
      try {
        const previous: unknown = turn.result
        const update = write(typeof previous === 'number' ? previous : 0)
        if (!update) return
        if (previous !== update.revision) store.put(update.revision, 0)
        result = update.saved
      } catch (error) {
        reject(error)
        tx.abort()
      }
    }
  })
}

async function synchronizedWrite(write: Write) {
  if (!window.indexedDB) return write(0)!.saved
  const db = await openCoordinator()
  try {
    for (let attempt = 0; attempt < 8; attempt++) {
      const result = await commit(db, write)
      if (result) return result
      // Yield to cross-tab propagation. A timeout never authorizes an overwrite.
      await new Promise(resolve => setTimeout(resolve, 2 ** attempt))
    }
    throw new Error('Éditions désynchronisées')
  } finally {
    db.close()
  }
}

export function saveAtRevision(
  before: Content,
  next: Content,
  copyName: string,
  minimum: number,
) {
  const latest = readLibrary()
  let revision = latest?.revision ?? 0
  if (revision < minimum) {
    // Clearing just localStorage leaves the coordinator behind. Only a new
    // page starting from the built-in edition can restart an empty library.
    // A write since navigation could still be arriving from another tab.
    if (
      latest ||
      minimum >= Math.floor(performance.timeOrigin) ||
      !isStarter(before)
    )
      return null
    revision = minimum
  }
  const result =
    (latest && continueCopy(before, next, latest)) ??
    reconcile(before, next, latest ?? before, copyName)
  const { current, editions } = result
  // Migrate old preferences only when writing an edition, and only if a
  // more recent value has not already been set in another tab.
  for (const name of ['dark', 'paused'] as const) {
    const old = latest?.[name]
    if (
      old !== undefined &&
      localStorage.getItem(preferenceKeys[name]) === null
    )
      savePreference(name, old)
  }
  if (editions !== latest?.editions || current !== latest.current) {
    revision = Math.max(Date.now(), revision + 1)
    if (!Number.isSafeInteger(revision)) throw new Error('Révision invalide')
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({ current, editions, revision }),
    )
  }
  if (result.notice && editions !== latest?.editions)
    copies.set(next.editions[next.current]!, {
      index: current,
      edition: editions[current]!,
      notice: result.notice,
    })
  return { saved: result, revision }
}

export async function saveLibrary(
  before: Content,
  next: Content,
  copyName: string,
  signal: AbortSignal,
) {
  const write: Write = minimum => {
    signal.throwIfAborted()
    return saveAtRevision(before, next, copyName, minimum)
  }
  // Queue the complete read/compare/write across tabs, not just setItem.
  signal.throwIfAborted()
  if (navigator.locks)
    return navigator.locks.request(storageKey, { signal }, () =>
      synchronizedWrite(write),
    )
  return synchronizedWrite(write)
}

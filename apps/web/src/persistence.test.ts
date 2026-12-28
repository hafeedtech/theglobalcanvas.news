import { afterEach, describe, expect, it } from 'vitest'

import { restore, storageKey } from './domain'
import {
  reconcile,
  saveAtRevision,
  saveLibrary,
  savePreference,
} from './persistence'
import { active, initialLibrary } from './state'

const start = initialLibrary('2026-01-21')
const first = active(start)
const second = { ...first, name: 'Deuxième' }
const added = { ...start, editions: [first, second], current: 1 }
const edited = { ...first, name: 'Brouillon' }
const local = { ...start, editions: [edited] }
const name = 'Copie · Brouillon'
const signal = new AbortController().signal
afterEach(() => localStorage.clear())

describe('éditions ouvertes dans plusieurs onglets', () => {
  it('attend une révision visible avant de fusionner les modifications concurrentes', () => {
    const concurrent = Math.ceil(performance.timeOrigin) + 1
    expect(saveAtRevision(start, local, name, concurrent)).toBeNull()
    expect(localStorage.getItem(storageKey)).toBeNull()
    const old = JSON.stringify({ ...start, revision: 1 })
    localStorage.setItem(storageKey, old)
    expect(saveAtRevision(start, local, name, 2)).toBeNull()
    expect(localStorage.getItem(storageKey)).toBe(old)
    const remote = { ...start, editions: [second], revision: 2 }
    localStorage.setItem(storageKey, JSON.stringify(remote))
    const merged = saveAtRevision(start, local, name, 2)
    expect(merged?.revision).toBeGreaterThan(2)
    expect(restore(start).library.editions).toEqual([
      second,
      { ...edited, name },
    ])
    expect(JSON.parse(localStorage.getItem(storageKey)!)).toMatchObject({
      revision: merged?.revision,
    })
  })
  it('repart de la découverte après effacement sans restaurer les éditions de l’ancien onglet', () => {
    const old = Math.floor(performance.timeOrigin) - 1000
    expect(saveAtRevision(added, start, name, old)).toBeNull()
    expect(saveAtRevision(local, added, name, old)).toBeNull()
    expect(localStorage.getItem(storageKey)).toBeNull()
    const saved = saveAtRevision(start, local, name, old)
    expect(saved?.revision).toBeGreaterThan(old)
    expect(restore(start).library.editions).toEqual([edited])
  })
  it('sépare le thème et le mouvement sans réécrire les éditions', async () => {
    await saveLibrary(start, added, name, signal)
    const raw = localStorage.getItem(storageKey)
    savePreference('dark', true)
    savePreference('paused', true)
    expect(localStorage.getItem(storageKey)).toBe(raw)
    expect(restore(start).library).toEqual({
      ...added,
      dark: true,
      paused: true,
    })
  })

  it('préserve les anciens réglages et donne la priorité aux préférences plus récentes', async () => {
    localStorage.setItem(
      storageKey,
      JSON.stringify({ ...start, dark: true, paused: true }),
    )
    expect(restore(start).library).toMatchObject({ dark: true, paused: true })
    savePreference('dark', false)
    await saveLibrary(start, local, name, signal)
    expect(restore(start).library).toEqual({
      ...local,
      dark: false,
      paused: true,
    })
    expect(JSON.parse(localStorage.getItem(storageKey)!)).not.toHaveProperty(
      'dark',
    )
  })

  it('conserve les ajouts et modifications sur des éditions différentes', async () => {
    await saveLibrary(start, added, name, signal)
    await saveLibrary(start, local, name, signal)
    expect(restore(start).library.editions).toEqual([edited, second])
    const last = { ...second, name: 'Dernière' }
    await saveLibrary(
      added,
      { ...added, editions: [first, last] },
      name,
      signal,
    )
    expect(restore(start).library.editions).toEqual([edited, last])
    await saveLibrary(start, added, name, signal)
    expect(restore(start).library.editions).toEqual([edited, last, second])
  })

  it('conserve les deux versions en cas de conflit et poursuit sur la copie', async () => {
    await saveLibrary(start, local, name, signal)
    const other = { ...start, editions: [second] }
    const saved = await saveLibrary(start, other, 'Copie · Deuxième', signal)
    const copy = { ...second, name: 'Copie · Deuxième' }
    expect(saved.notice).toContain('copie')
    expect(saved.current).toBe(1)
    expect(restore(start).library.editions).toEqual([edited, copy])
    const updated = { ...copy, name: 'Ma version' }
    await saveLibrary(
      saved,
      { current: 1, editions: [edited, updated] },
      name,
      signal,
    )
    expect(restore(start).library.editions).toEqual([edited, updated])
  })

  it('ne supprime pas une édition modifiée ni celle qui a pris sa place', async () => {
    const latest = { ...added, editions: [first, edited] }
    localStorage.setItem(storageKey, JSON.stringify(latest))
    const saved = await saveLibrary(added, start, name, signal)
    expect(saved.notice).toContain('Suppression annulée')
    expect(restore(start).library).toEqual(latest)
    const shifted = { ...added, editions: [second, first] }
    expect(reconcile(added, start, shifted, name).editions).toEqual(
      shifted.editions,
    )
  })
  it('réunit les changements déjà en attente dans une seule copie de conflit', async () => {
    const a = { ...first, name: 'Mon édition' }
    const b = { ...a, layout: { ...a.layout, accent: 'red' as const } }
    const firstEdit = { current: 0, editions: [a] }
    const secondEdit = { current: 0, editions: [b] }
    const lastEdit = { current: 0, editions: [{ ...b, name: 'Nom final' }] }
    await saveLibrary(start, local, name, signal)
    await saveLibrary(start, firstEdit, name, signal)
    await saveLibrary(firstEdit, secondEdit, name, signal)
    expect(restore(start).library.editions).toEqual([edited, { ...b, name }])
    await saveLibrary(secondEdit, lastEdit, name, signal)
    expect(restore(start).library.editions).toEqual([
      edited,
      ...lastEdit.editions,
    ])
  })

  it('ne ressuscite pas une édition supprimée lors d’un changement de sélection', () => {
    const stale = { ...added, current: 0 }
    expect(reconcile(stale, added, start, name).editions).toEqual(
      start.editions,
    )
  })

  it('refuse de remplacer un stockage devenu illisible entre deux sauvegardes', async () => {
    for (const raw of [
      'illisible',
      JSON.stringify({ ...start, revision: -1 }),
      JSON.stringify({ ...start, revision: Number.MAX_SAFE_INTEGER }),
    ]) {
      localStorage.setItem(storageKey, raw)
      await expect(saveLibrary(start, added, name, signal)).rejects.toThrow()
      expect(localStorage.getItem(storageKey)).toBe(raw)
    }
  })
  it('ne lance pas une écriture annulée', async () => {
    await expect(
      saveLibrary(start, added, name, AbortSignal.abort()),
    ).rejects.toThrow()
    expect(localStorage.getItem(storageKey)).toBeNull()
  })
})

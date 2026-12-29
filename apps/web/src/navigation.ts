import { Effect, Equal, Layer, Option } from 'effect'
import type { Router } from 'effect/ui'
import { BrowserRouter } from 'effect/ui/html'

import { type Article, type Library, hasArchives, hasStories } from './domain'
import { readLanguage, saveLanguage } from './languages'
import {
  editedArticle,
  readingArticle,
  resumeDraft,
  withoutVersions,
} from './reading'
import {
  type Destination,
  Routes,
  entryPage,
  localHref,
  localRoute,
  pageRoute,
  routeLanguage,
} from './routes'
import { type Model, active, displayedEdition } from './state'

// Resolve old bookmarks before the browser router claims the first entry.
// Print a parsed route, never navigate to arbitrary fragment contents.
// `archived` tells whether the open edition has a page for its archives:
// only the library knows, and only the first entry of a visit reads it.
export function entryPath(
  pathname: string,
  fragment: string,
  preferred = 'fr',
  archived = true,
) {
  if (pathname === '/' && !fragment) return localHref('/', preferred)
  const legacy = pathname === '/' && fragment.startsWith('#/')
  let path = (legacy ? fragment.slice(1) : pathname).replace(/\/+$/u, '') || '/'
  if (path === '/a-propos' || path === '/journal')
    return localHref('/', preferred)
  if (path === '/suppression') return Routes.sessions.href()
  const edit = /^\/modifier\/(\d+)$/.exec(path)
  if (edit)
    path =
      edit[1] === '0' ? '/article/nouveau' : '/article/' + edit[1] + '/modifier'
  const parsed = Routes.parse(path)
  if (Option.isNone(parsed) || path.startsWith('//')) return '/'
  const language = routeLanguage(parsed.value)
  // A wildcard decodes its entire tail. Never reinterpret an escaped
  // separator as a new path segment, especially for edit and delete links.
  if (/%2f|%5c/iu.test(path)) return localHref('/404', language)
  const page = entryPage(parsed.value)
  if (page._tag === 'missing') return legacy ? '/' : pathname
  // A new document has no selection to review or deletion to confirm.
  if (page._tag === 'results')
    return localHref(Routes.generate.href(), language)
  if (page._tag === 'delete') return localHref(Routes.sessions.href(), language)
  // The front page lists the archives of an edition without its own story.
  if (page._tag === 'archives' && !archived)
    return localHref(Routes.home.href(), language)
  return Routes.printPath(localRoute(page, language))
}

export function changeLocale(m: Model, language: string) {
  return {
    language,
    route: localRoute(m.route, language),
    selectedPlace: '',
    showSections: false,
  }
}

export function changeLanguage(m: Model, language: string) {
  const original = active(m.library).articles[m.index]
  const draft =
    m.page === 'edit' && m.draft && original?.kind === 'Archive'
      ? editedArticle(original, m.draft)
      : null
  return {
    ...changeLocale(m, language),
    extraLanguages: m.extraLanguages.filter(code => code !== language),
    ...(draft?.kind === 'Archive'
      ? { draft: readingArticle(draft, language) }
      : {}),
    brief: {
      ...m.brief,
      language,
      mode: language === 'fr' ? ('original' as const) : ('translate' as const),
    },
    pending: [],
    plans: [],
  }
}

// The footer can replace an editor URL without switching the text being
// edited. This also covers a direct visit with no previous application page.
export function rememberEditor(m: Model, entry: number) {
  return [
    ...m.returnPaths.filter(path => path.entry !== entry),
    {
      entry,
      to: pageRoute(m.route),
      from: m.previous,
      editLanguage: m.draft?.language ?? 'fr',
    },
  ]
}

// Keep each search form in tab memory, separate from the router. A push
// replaces the forward branch. The first page may have been opened directly,
// in which case the first push tells us the index of the form we just left.
function searchDrafts(m: Model, action: Router.Action, entry?: number) {
  if (entry === undefined) return m.searchDrafts
  const form =
    m.page === 'search'
      ? (m.searchEntry ?? (action === 'push' ? entry - 1 : null))
      : null
  if (form === null && action !== 'push') return m.searchDrafts
  const drafts = m.searchDrafts.filter(
    d => d.entry !== form && (action !== 'push' || d.entry < entry),
  )
  if (form !== null) drafts.push({ entry: form, text: m.search })
  return drafts
}

// A reader URL is the same whether it was opened from a search, a saved
// list or a section. Remember its parent for this visit only, in the tab.
function returnPath(
  m: Model,
  route: Destination,
  action: Router.Action,
  entry?: number,
) {
  if (action === 'push') {
    const from = pageRoute(m.route)._tag
    const paths = m.returnPaths.filter(
      path => entry === undefined || path.entry < entry,
    )
    if (
      entry !== undefined &&
      ((route._tag === 'reader' &&
        (from === 'search' || from === 'saved' || from === 'section')) ||
        ((route._tag === 'edit' || route._tag === 'newArticle') &&
          (from === 'reader' || from === 'custom')))
    )
      paths.push({ entry, to: route, from: m.route })
    return { previous: m.route, returnPaths: paths, editLanguage: undefined }
  }
  const visit =
    action === 'pop'
      ? m.returnPaths.find(
          path => path.entry === entry && Equal.equals(path.to, route),
        )
      : undefined
  return { previous: visit?.from ?? null, editLanguage: visit?.editLanguage }
}

export function at(
  m: Model,
  address: Destination,
  action: Router.Action = 'initial',
  entry?: number,
): Model {
  const edition = active(m.library)
  const route = pageRoute(address)
  const language = routeLanguage(address)
  const translated = m.language !== language
  const { editLanguage, ...path } = returnPath(m, route, action, entry)
  const searches = searchDrafts(m, action, entry)
  const query = (position: number | undefined) =>
    searches.find(d => d.entry === position)?.text ?? m.search
  const base = {
    ...m,
    ...(translated ? changeLocale(m, language) : {}),
    route: address,
    searchEntry: null,
    searchDrafts: searches,
    draft: null,
    afterSave: false,
    backTo: null,
    ...(m.splash === 'playing' || m.splash === 'replaying'
      ? { splash: 'done' as const }
      : {}),
    stage: '',
    showSections: false,
    error: '',
    notice: '',
    ...path,
    selectedPlace: '',
    renaming: -1,
    sectionName: '',
  } satisfies Model
  const page = route._tag
  switch (page) {
    case 'home': {
      const play =
        base.splash === 'pending' && !base.library.paused && !base.reducedMotion
      return {
        ...base,
        page: '',
        savedOnly: false,
        section: '',
        splash: play ? 'playing' : 'done',
      }
    }
    case 'saved':
      return { ...base, page: '', savedOnly: true, section: '' }
    case 'section': {
      const item = edition.sectionLinks?.find(s => s.id === route.params.id)
      return item
        ? { ...base, page: '', section: item.section, savedOnly: false }
        : { ...base, page: 'missing' }
    }
    case 'reader':
    case 'edit':
    case 'newArticle': {
      // An empty edition reads the built-in discovery edition. It has no
      // editor: only the reader finds its articles.
      const shown =
        page === 'reader' ? displayedEdition({ ...base, page }) : edition
      const index =
        route._tag === 'newArticle'
          ? -1
          : shown.articles.findIndex(a => a.id === route.params.id)
      const article = shown.articles[index]
      if (!article && page !== 'newArticle') return { ...base, page: 'missing' }
      if (page === 'reader') {
        const from = base.previous && pageRoute(base.previous)
        const section =
          from?._tag === 'section'
            ? edition.sectionLinks?.find(s => s.id === from.params.id)?.section
            : undefined
        return {
          ...base,
          index,
          page,
          savedOnly: from?._tag === 'saved',
          search:
            from?._tag === 'search' && entry !== undefined
              ? query(entry - 1)
              : m.search,
          section: section ?? '',
        }
      }
      const draft: Article = article
        ? withoutVersions(readingArticle(article, editLanguage ?? language))
        : {
            section: m.section || edition.sections[0] || '',
            title: '',
            language: editLanguage ?? language,
            kind: 'Modification personnelle',
            photo: 'none',
            saved: false,
            hidden: false,
            width: 'auto',
            paragraphs: [],
          }
      return {
        ...base,
        page: 'edit',
        draft: resumeDraft(draft, m.drafts, edition),
        index,
      }
    }
    case 'sessions':
      return { ...base, page, name: edition.name }
    case 'archives':
      // Without a story of its own, an edition is read from the front page,
      // archives included: it has no page under the dashboard.
      if (!hasStories(edition))
        return at(m, localRoute(Routes.home(), language), action, entry)
      return hasArchives(edition)
        ? { ...base, page, section: '', savedOnly: false }
        : { ...base, page: 'missing' }
    case 'results':
      return base.pending.length || base.translation
        ? { ...base, page }
        : at(m, localRoute(Routes.generate(), language), action, entry)
    case 'delete':
      return m.page === 'sessions' && m.library.editions.length > 1
        ? { ...base, page }
        : at(m, localRoute(Routes.sessions(), language), action, entry)
    case 'search':
      return {
        ...base,
        page,
        savedOnly: false,
        section: '',
        searchEntry: entry ?? null,
        search:
          action === 'pop' ? query(entry) : m.page === 'reader' ? m.search : '',
      }
    default:
      return { ...base, page }
  }
}

// A fragment-only navigation can happen without reloading the document.
// Normalize old links before BrowserRouter reads the history entry.
const normalizeLocation = (archived = true) => {
  const { pathname, hash, search } = window.location
  const path = entryPath(pathname, hash, readLanguage(), archived)
  if (pathname !== '/' || hash) {
    const parsed = Routes.parse(path)
    if (Option.isSome(parsed) && pageRoute(parsed.value)._tag !== 'missing')
      saveLanguage(routeLanguage(parsed.value))
  }
  if (path !== pathname || hash || search)
    window.history.replaceState(window.history.state, '', path)
}
const legacyBookmarks = (archived: boolean) =>
  Layer.effectDiscard(
    Effect.acquireRelease(
      Effect.sync(() => {
        normalizeLocation(archived)
        // The library may have changed since: `at` settles later entries.
        const changed = () => {
          if (window.location.hash.startsWith('#/')) normalizeLocation()
        }
        window.addEventListener('popstate', changed, true)
        return changed
      }),
      changed =>
        Effect.sync(() =>
          window.removeEventListener('popstate', changed, true),
        ),
    ),
  )

// Never persist the reader's model or a draft in history snapshots. The
// library only settles the first address, before the router reads it.
export const browserRouting = (library: Library) =>
  BrowserRouter.layer({
    routes: Routes,
    restore: false,
  }).pipe(Layer.provide(legacyBookmarks(hasStories(active(library)))))

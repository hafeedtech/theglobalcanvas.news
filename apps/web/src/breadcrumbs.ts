import { type Edition, hasStories, paperName } from './domain'
import { type Translate, editionLabel } from './i18n'
import { readingArticle } from './reading'
import { Routes, journalLink, previousPage } from './routes'
import { type Model, active, previewingSample } from './state'
import { type H, icon, navLink } from './ui'

const titles = {
  missing: 'Page introuvable',
  '': '',
  sessions: 'Mes éditions',
  discovery: 'Édition découverte',
  settings: 'Paramètres',
  delete: 'Supprimer l’édition',
  generate: 'Nouvelle édition',
  results: 'Relire la sélection',
  sources: 'Choisir les sources',
  reader: 'Lecture',
  custom: 'Mise en page',
  edit: 'Éditer l’article',
  sections: 'Rubriques',
  search: 'Recherche',
  info: 'Sources et méthode',
}
export function pageTitle(m: Model, e: Edition, t: Translate) {
  if (m.page === 'discovery') return editionLabel(t, e.name)
  return t(
    m.page === 'edit' && m.index < 0 ? 'Ajouter un article' : titles[m.page],
  )
}

// Keep the dashboard's active section and the parent in the trail in sync.
export function dashboardParent(m: Model) {
  switch (m.page) {
    case 'delete':
      return 'sessions'
    case 'edit':
      return 'custom'
    case 'results':
      return m.translation ? 'settings' : 'generate'
    default:
      return null
  }
}

// Keep the reader's way back to filtered results. Only use application
// routes for links, even when the visible label comes from an edition.
function readingOrigin(m: Model, e: Edition) {
  const from = previousPage(m.previous)
  // The front page shows the sample until the reader has a first edition,
  // which may have arrived since this article was opened from it.
  if (previewingSample(m))
    return from === 'home' && !hasStories(active(m.library))
      ? 'front'
      : 'discovery'
  if (from === 'search') return 'search'
  if (from === 'saved') return 'saved'
  return e.articles[m.index]?.kind === 'Archive' ? 'archives' : 'journal'
}

export function readingReturn(h: H, m: Model, e: Edition) {
  const from = readingOrigin(m, e)
  if (from === 'search')
    return navLink(
      h,
      h.t('Retour à la recherche'),
      Routes.search.href(),
      'primary',
      'back',
    )
  if (from === 'front')
    return navLink(
      h,
      h.t(titles.discovery),
      Routes.home.href(),
      'primary',
      'back',
    )
  if (from === 'discovery' || from === 'archives')
    return navLink(
      h,
      h.t(
        from === 'discovery' ? titles.discovery : 'Archives de cette édition',
      ),
      Routes[from].href(),
      'primary',
      'back',
    )
  return navLink(
    h,
    h.t('Retour au journal'),
    journalLink(e, m.section, from === 'saved'),
    'primary',
    'back',
  )
}

type Crumb = { label: string; href?: string }
function trail(h: H, m: Model, e: Edition): Crumb[] {
  const edition = {
    label: h.editionLabel(paperName(e)),
    href: Routes.home.href(),
  }
  if (!m.page) {
    if (m.savedOnly) return [edition, { label: h.t('Favoris') }]
    return m.section ? [edition, { label: h.sectionLabel(m.section) }] : []
  }
  const current = { label: pageTitle(m, e, h.t) }
  switch (m.page) {
    case 'reader': {
      const article = e.articles[m.index]
      if (!article) return [edition, current]
      const story = { label: readingArticle(article, h.language).title }
      const from = readingOrigin(m, e)
      switch (from) {
        case 'search':
          return [
            edition,
            { label: h.t(titles.search), href: Routes.search.href() },
            story,
          ]
        case 'saved':
          return [
            edition,
            { label: h.t('Favoris'), href: Routes.saved.href() },
            story,
          ]
        case 'front':
        case 'discovery':
        case 'archives':
          return [
            {
              label: h.editionLabel(e.name),
              href: Routes[from === 'front' ? 'home' : from].href(),
            },
            story,
          ]
        case 'journal': {
          const href = journalLink(e, article.section)
          return href === edition.href
            ? [edition, story]
            : [edition, { label: h.sectionLabel(article.section), href }, story]
        }
      }
    }
    case 'search':
      return [edition, current]
    case 'discovery':
    case 'missing':
    case 'info':
      return [current]
    default: {
      const parent = dashboardParent(m)
      // Mes éditions is the dashboard's landing page. Link to it only once.
      const dashboard: Crumb = { label: h.t('Tableau de bord') }
      if (m.page !== 'sessions' && parent !== 'sessions')
        dashboard.href = Routes.sessions.href()
      if (!parent) return [dashboard, current]
      return [
        dashboard,
        { label: h.t(titles[parent]), href: Routes[parent].href() },
        current,
      ]
    }
  }
}

export function breadcrumbs(h: H, m: Model, e: Edition) {
  const items = trail(h, m, e)
  const first = items[0]
  if (!first) return { bar: null, heading: null }
  const nav = h.nav.attr('aria-label', h.t('Fil d’Ariane'))
  // A root has no parent links. Show its name only once, as the page heading.
  if (items.length === 1) {
    const heading = h.h1
      .attrs({ dir: 'auto', 'aria-current': 'page' })
      .children(first.label)
    return {
      bar: null,
      heading: nav.class('breadcrumbs').children(h.ol(h.li(heading))),
    }
  }
  const bar = nav.class('wrap breadcrumbs').children(
    h.ol.children(
      items.map(({ label, href }, i) =>
        h.li.children(
          i > 0 && icon(h, 'right'),
          href && !m.stage
            ? h.a
                .class('route')
                .attrs({ href: h.url(href), dir: 'auto', title: label })
                .children(label)
            : h.span
                .attrs(
                  i === items.length - 1
                    ? { dir: 'auto', 'aria-current': 'page' }
                    : { dir: 'auto' },
                )
                .children(label),
        ),
      ),
    ),
  )
  return { bar, heading: null }
}

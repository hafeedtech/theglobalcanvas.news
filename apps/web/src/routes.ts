import { Option } from 'effect'
import { Route } from 'effect/ui'

import { type Article, type Edition, LocalId } from './domain'
import { Language } from './languages'

const identifier = { params: { id: LocalId } }

// Only local numbers go into article and section paths. Keep names,
// prompts, search terms, API settings and source URLs out of addresses.
const Pages = Route.union({
  home: Route.make('/'),
  saved: Route.make('/favoris'),
  section: Route.make('/rubrique/:id', identifier),
  reader: Route.make('/article/:id', identifier),
  search: Route.make('/recherche'),
  info: Route.make('/methode'),
  sessions: Route.make('/dashboard/editions'),
  archives: Route.make('/dashboard/editions/archives'),
  delete: Route.make('/dashboard/editions/suppression'),
  settings: Route.make('/dashboard/parametres'),
  generate: Route.make('/dashboard/nouvelle-edition'),
  sources: Route.make('/dashboard/sources'),
  custom: Route.make('/dashboard/mise-en-page'),
  sections: Route.make('/dashboard/rubriques'),
  results: Route.make('/dashboard/selection'),
  newArticle: Route.make('/dashboard/article/nouveau'),
  edit: Route.make('/dashboard/article/:id/modifier', identifier),
  missing: Route.make('/*'),
})
// Route grammar stays in the application. Model output never supplies an
// address, a protocol, a query parameter or an article identifier.
export const Routes = Route.union({
  ...Pages.routes,
  localized: Route.make('/:language/*', { params: { language: Language } }),
})
export type Destination = typeof Routes.Type
type PageRoute = typeof Pages.Type

const slugs = {
  favoris: ['favorites', 'favoritos', 'المفضلة'],
  rubrique: ['section', 'seccion', 'قسم'],
  article: ['article', 'articulo', 'مقال'],
  nouveau: ['new', 'nuevo', 'جديد'],
  modifier: ['edit', 'editar', 'تعديل'],
  editions: ['editions', 'ediciones', 'النسخ'],
  // No page has this segment any more. It still reads old bookmarks.
  decouverte: ['sample', 'ejemplo', 'نموذج'],
  archives: ['archives', 'archivos', 'الأرشيف'],
  suppression: ['delete', 'eliminar', 'حذف'],
  parametres: ['settings', 'ajustes', 'الإعدادات'],
  'nouvelle-edition': ['new-edition', 'nueva-edicion', 'نسخة-جديدة'],
  sources: ['sources', 'fuentes', 'المصادر'],
  'mise-en-page': ['layout', 'diseno', 'التصميم'],
  rubriques: ['sections', 'secciones', 'الأقسام'],
  recherche: ['search', 'buscar', 'بحث'],
  methode: ['method', 'metodo', 'المنهجية'],
  selection: ['review', 'revision', 'مراجعة'],
} as const
const dictionaries = ['en', 'es', 'ar'].map((_, i) => {
  const rows = Object.entries(slugs).map(
    ([fr, columns]) => [fr, columns[i]!] as const,
  )
  return {
    to: new Map(rows),
    from: new Map<string, string>(rows.map(([fr, local]) => [local, fr])),
  }
})
function segments(code: string, tail: string, reverse = false) {
  if (code === 'fr') return tail
  const dictionary = dictionaries[code === 'es' ? 1 : code === 'ar' ? 2 : 0]!
  const map = reverse ? dictionary.from : dictionary.to
  return tail
    .split('/')
    .map(part => map.get(part) ?? part)
    .join('/')
}

export const routeLanguage = (route: Destination) =>
  route._tag === 'localized' ? route.params.language : 'fr'
export function pageRoute(route: Destination): PageRoute {
  if (route._tag !== 'localized') return route
  const path = segments(route.params.language, route.params['*'], true)
  const parsed = Pages.parse(
    '/' + path.split('/').map(encodeURIComponent).join('/'),
  )
  return Option.getOrElse(parsed, () =>
    Pages.missing({ params: { '*': path } }),
  )
}
// Old bookmarks may have a translated slug, with or without a locale prefix.
// Only rewrite a path when it identifies a real dashboard page.
export function entryPage(route: Destination): PageRoute {
  const page = pageRoute(route)
  if (page._tag !== 'missing') return page
  const tail = page.params['*']
  if (tail === 'dashboard') return Pages.sessions()
  // The discovery edition had pages of its own under the dashboard. It is
  // read from the front page, and its articles are those of that page.
  const sample =
    /^(?:dashboard\/)?editions\/decouverte(\/article\/\d+)?$/u.exec(tail)
  const candidate = Pages.parse(
    sample
      ? (sample[1] ?? '/')
      : '/dashboard/' + tail.split('/').map(encodeURIComponent).join('/'),
  )
  return Option.isSome(candidate) && candidate.value._tag !== 'missing'
    ? candidate.value
    : page
}
export function localRoute(route: Destination, language: string): Destination {
  const page = pageRoute(route)
  if (language === 'fr') return page
  const tail =
    page._tag === 'missing' ? page.params['*'] : Pages.printPath(page).slice(1)
  return Routes.localized({
    params: { language, '*': segments(language, tail) },
  })
}
export function localHref(href: string, language: string) {
  return language === 'fr'
    ? href
    : Routes.localized.href({
        params: { language, '*': segments(language, href.slice(1)) },
      })
}

export const articleLink = (article: Article) =>
  Routes.reader.href({ params: { id: article.id! } })
export const editLink = (article: Article) =>
  Routes.edit.href({ params: { id: article.id! } })
export function journalLink(e: Edition, section = '', saved = false) {
  if (saved) return Routes.saved.href()
  const record = e.sectionLinks?.find(item => item.section === section)
  return record
    ? Routes.section.href({ params: { id: record.id } })
    : Routes.home.href()
}

export const previousPage = (previous: Destination | null) =>
  previous ? pageRoute(previous)._tag : undefined

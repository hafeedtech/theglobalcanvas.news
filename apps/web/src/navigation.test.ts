import { Option } from 'effect'
import { describe, expect, it } from 'vitest'

import { archive } from './archive'
import { importEdition, withLinks } from './domain'
import { testLibrary } from './fixtures'
import { at, entryPath } from './navigation'
import { Routes, articleLink, editLink, journalLink } from './routes'
import { active, displayedEdition, initial, initialLibrary } from './state'

const today = '2026-01-21'
const m = initial({
  today,
  library: testLibrary(today),
  warning: '',
  route: Routes.home(),
})
const edition = active(m.library)
const parse = (path: string) => Option.getOrThrow(Routes.parse(path))

describe('adresses du journal', () => {
  it.each([
    '/',
    '/favoris',
    '/rubrique/2',
    '/article/3',
    '/dashboard/article/1/modifier',
    '/dashboard/article/nouveau',
    '/dashboard/editions',
    '/dashboard/parametres',
    '/dashboard/nouvelle-edition',
    '/dashboard/sources',
    '/dashboard/mise-en-page',
    '/dashboard/rubriques',
    '/recherche',
    '/methode',
  ])('restaure la page %s', path => {
    const model = at(m, parse(path))
    expect(Routes.printPath(model.route)).toBe(path)
    expect(model.page).not.toBe('missing')
    expect(model.stage).toBe('')
    expect(entryPath(path, '')).toBe(path)
  })
  it.each([
    ['/dashboard', '', '/dashboard/editions'],
    ['/dashboard/', '', '/dashboard/editions'],
    ['/es/dashboard', '', '/es/dashboard/ediciones'],
    ['/en/layout', '', '/en/dashboard/layout'],
    ['/es/articulo/3/editar', '', '/es/dashboard/articulo/3/editar'],
    ['/dashboard/selection', '', '/dashboard/nouvelle-edition'],
    ['/dashboard/editions/suppression', '', '/dashboard/editions'],
    ['/parametres', '', '/dashboard/parametres'],
    ['/editions', '', '/dashboard/editions'],
    ['/rubriques', '', '/dashboard/rubriques'],
    ['/nouvelle-edition', '', '/dashboard/nouvelle-edition'],
    ['/sources', '', '/dashboard/sources'],
    ['/mise-en-page', '', '/dashboard/mise-en-page'],
    ['/', '#/journal', '/'],
    ['/', '#/parametres', '/dashboard/parametres'],
    ['/', '#/rubrique/2', '/rubrique/2'],
    ['/', '#/article/1', '/article/1'],
    ['/', '#/modifier/0', '/dashboard/article/nouveau'],
    ['/', '#/modifier/1', '/dashboard/article/1/modifier'],
    ['/', '#/selection', '/dashboard/nouvelle-edition'],
    ['/', '#/selection?ancien=1', '/dashboard/nouvelle-edition'],
    ['/editions/suppression', '', '/dashboard/editions'],
    ['/journal', '', '/'],
    ['/favoris/', '', '/favoris'],
    ['/', '#//example.org', '/'],
    ['/a-propos', '#/parametres', '/'],
  ])('normalise %s%s sans lancer une action', (path, hash, expected) => {
    expect(entryPath(path, hash)).toBe(expected)
  })
  it('ne sérialise ni le nom des rubriques ni les termes saisis', () => {
    expect(journalLink(edition, edition.sections[0])).toBe('/rubrique/1')
    expect(articleLink(edition.articles[0]!)).toBe('/article/1')
    expect(editLink(edition.articles[0]!)).toBe('/dashboard/article/1/modifier')
    expect(
      Routes.printPath(
        at({ ...m, search: 'terme privé' }, Routes.search(), 'pop').route,
      ),
    ).toBe('/recherche')
  })
  it('charge le bon brouillon ou crée un article vierge par accès direct', () => {
    expect(at(m, parse('/dashboard/article/3/modifier')).draft).toEqual(
      edition.articles[2],
    )
    expect(at(m, parse('/dashboard/article/nouveau')).draft?.title).toBe('')
  })
  it('distingue deux visites du même article et oublie une branche remplacée de l’historique', () => {
    const article = parse('/article/1')
    const saved = at(m, Routes.saved(), 'push', 1)
    const first = at(saved, article, 'push', 2)
    const search = at(first, Routes.search(), 'push', 3)
    const second = at({ ...search, search: 'terme privé' }, article, 'push', 4)
    expect(second.savedOnly).toBe(false)
    expect(second.previous).toEqual(Routes.search())
    expect(JSON.stringify(second.returnPaths)).not.toContain('terme privé')
    const earlier = at(second, article, 'pop', 2)
    expect(earlier.savedOnly).toBe(true)
    expect(earlier.previous).toEqual(Routes.saved())
    expect(at(earlier, article, 'pop', 4).previous).toEqual(Routes.search())
    const home = at(earlier, Routes.home(), 'push', 3)
    const direct = at(home, article, 'push', 4)
    expect(at(direct, article, 'pop', 4).previous).toBeNull()
    expect(at(direct, article, 'pop', 2).previous).toEqual(Routes.saved())
  })
  it('explique les liens périmés et ne rejoue jamais une action', () => {
    for (const path of [
      '/article',
      '/article/nan',
      '/article/-1',
      '/article/100',
      '/article/4.5',
      '/article/0',
      '/article/%ZZ',
      '/article/2147483648',
      '/dashboard/article/999/modifier',
      '/rubrique/99',
      '/inconnue',
      '/pas/ici',
    ]) {
      const restored = at(m, parse(path))
      expect(restored.page, path).toBe('missing')
      expect(restored.library).toBe(m.library)
    }
    expect(at(m, Routes.delete())).toMatchObject({
      page: 'sessions',
      route: Routes.sessions(),
    })
    expect(at(m, Routes.results())).toMatchObject({
      page: 'generate',
      route: Routes.generate(),
    })
  })
})

describe('édition découverte lue depuis la une', () => {
  const sample = archive(today)
  const open = (library: typeof m.library) =>
    initial({ today, library, warning: '', route: Routes.home() })
  const blank = open(initialLibrary(today))
  const copy = open({ ...m.library, editions: [sample] })
  const mixed = open({
    ...m.library,
    editions: [
      {
        ...sample,
        articles: [
          ...sample.articles,
          ...edition.articles.slice(0, 1).map(a => ({ ...a, id: 99 })),
        ],
      },
    ],
  })
  it('lit les articles intégrés à l’adresse du journal tant que l’édition est vide', () => {
    const story = at(blank, parse('/article/7'))
    expect(story).toMatchObject({ page: 'reader', index: 6 })
    expect(displayedEdition(story).articles[6]?.title).toBe(
      sample.articles[6]?.title,
    )
    // Reading it never puts it in the library, and it has no editor.
    expect(story.library).toBe(blank.library)
    expect(active(story.library).articles).toHaveLength(0)
    expect(at(blank, parse('/dashboard/article/7/modifier')).page).toBe(
      'missing',
    )
    expect(at(blank, parse('/article/13')).page).toBe('missing')
    // An edition with articles never borrows one.
    expect(at(m, parse('/article/7')).page).toBe('missing')
    expect(displayedEdition(at(m, parse('/article/1')))).toBe(edition)
  })
  it('n’ouvre les archives sous le tableau de bord que pour une édition qui a ses articles', () => {
    for (const model of [blank, copy]) {
      expect(at(model, Routes.archives())).toMatchObject({
        page: '',
        route: Routes.home(),
      })
      expect(at(model, parse('/ar/dashboard/النسخ/الأرشيف'))).toMatchObject({
        page: '',
        language: 'ar',
        route: parse('/ar'),
      })
    }
    expect(at(mixed, Routes.archives())).toMatchObject({
      page: 'archives',
      route: Routes.archives(),
    })
    expect(at(m, Routes.archives()).page).toBe('missing')
    // The first address of a visit is settled before the router reads it.
    expect(entryPath('/dashboard/editions/archives', '')).toBe(
      '/dashboard/editions/archives',
    )
    expect(entryPath('/dashboard/editions/archives', '', 'fr', false)).toBe('/')
    expect(entryPath('/editions/archives', '', 'fr', false)).toBe('/')
    expect(entryPath('/es/dashboard/ediciones/archivos', '', 'fr', false)).toBe(
      '/es',
    )
    expect(entryPath('/dashboard/editions', '', 'fr', false)).toBe(
      '/dashboard/editions',
    )
  })
})

describe('liens locaux persistants', () => {
  it('conserve les adresses après réorganisation et export', () => {
    const reordered = withLinks({
      ...edition,
      articles: [...edition.articles].reverse(),
      sections: [...edition.sections].reverse(),
    })
    const reopened = importEdition(JSON.stringify(reordered))
    const current = { ...m, library: { ...m.library, editions: [reopened] } }
    const reader = at(current, parse('/article/1'))
    expect(reopened.articles[reader.index]?.title).toBe(
      edition.articles[0]?.title,
    )
    expect(at(current, parse('/rubrique/3')).section).toBe(edition.sections[2])
    expect(articleLink(reopened.articles.at(-1)!)).toBe('/article/1')
  })
  it('répare les doublons importés sans déplacer les autres liens', () => {
    const exported = {
      ...edition,
      lastId: 2_147_483_647,
      articles: edition.articles.map((a, i) => (i === 1 ? { ...a, id: 1 } : a)),
    }
    const corrected = importEdition(JSON.stringify(exported))
    expect(new Set(corrected.articles.map(a => a.id)).size).toBe(
      edition.articles.length,
    )
    expect(corrected.articles[0]?.id).toBe(1)
    expect(corrected.articles.slice(2)).toEqual(edition.articles.slice(2))
    expect(importEdition(JSON.stringify(corrected))).toEqual(corrected)
  })
  it('migre les fichiers version 1 sans réutiliser les anciens numéros', () => {
    const json = JSON.stringify(edition, (key, value) =>
      ['lastId', 'sectionLinks', 'id'].includes(key) ? undefined : value,
    )
    const old = importEdition(json)
    expect(old.sectionLinks).toEqual(edition.sectionLinks)
    expect(old.articles).toEqual(edition.articles)
    const removed = withLinks({ ...old, articles: old.articles.slice(0, -1) })
    const draft = { ...old.articles.at(-1)! }
    delete draft.id
    const added = withLinks({
      ...removed,
      articles: [draft, ...removed.articles],
    })
    expect(added.articles[0]?.id).toBeGreaterThan(old.lastId!)
    expect(added.articles.slice(1)).toEqual(removed.articles)
    expect(withLinks(added)).toEqual(added)
  })
})

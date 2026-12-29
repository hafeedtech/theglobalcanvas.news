import { Option } from 'effect'
import { describe, expect, it } from 'vitest'

import { archive } from './archive'
import { sameQuantities, validArticle, validEdition } from './domain'
import { measures, mentions } from './graphics'
import { translator } from './i18n'
import { direction, expectedScript, isLanguage, languages } from './languages'
import { captions } from './messages'
import { at, changeLanguage, entryPath } from './navigation'
import { editedArticle, editionLanguages, readingArticle } from './reading'
import {
  Routes,
  localHref,
  localRoute,
  pageRoute,
  routeLanguage,
} from './routes'
import { initial, initialLibrary } from './state'

const parse = (path: string) => Option.getOrThrow(Routes.parse(path))
const edition = archive('2026-01-21')

describe('liens dans la langue du journal', () => {
  it('restaure le tableau de bord et les archives dans chaque langue prise en charge', () => {
    for (const code of languages) {
      const prefix = code === 'fr' ? '' : '/' + code
      expect(entryPath(prefix + '/dashboard', '')).toBe(
        localHref(Routes.sessions.href(), code),
      )
      for (const route of [
        Routes.sessions(),
        Routes.generate(),
        Routes.sources(),
        Routes.custom(),
        Routes.sections(),
        Routes.settings(),
        Routes.archives(),
      ]) {
        const path = localHref(Routes.printPath(route), code)
        expect(path.startsWith(prefix + '/dashboard/')).toBe(true)
        expect(entryPath(path, '')).toBe(path)
        expect(entryPath(path.replace('/dashboard/', '/'), '')).toBe(path)
        expect(pageRoute(parse(path))).toEqual(route)
      }
    }
  })
  it('ramène les anciennes adresses de l’édition découverte à la une et à ses articles', () => {
    for (const code of languages) {
      const old = localHref('/dashboard/editions/decouverte', code)
      const front = localHref('/', code)
      const story = localHref('/article/7', code)
      for (const path of [old, old.replace('/dashboard/', '/')]) {
        expect(entryPath(path, '')).toBe(front)
        expect(entryPath(path + '/', '')).toBe(front)
        expect(
          entryPath(path + story.slice(front === '/' ? 0 : front.length), ''),
        ).toBe(story)
      }
      // Nothing else under that address becomes a page.
      for (const tail of [
        '/article',
        '/article/x',
        '/article/7/modifier',
        '/7',
      ])
        expect(entryPath(old + tail, '')).toBe(old + tail)
    }
    expect(entryPath('/en/dashboard/editions/sample/article/7', '')).toBe(
      '/en/article/7',
    )
    expect(
      decodeURIComponent(entryPath('/ar/dashboard/النسخ/نموذج/مقال/7', '')),
    ).toBe('/ar/مقال/7')
  })
  it.each([
    ['fr', '/dashboard/article/2/modifier', '/dashboard/article/2/modifier'],
    ['es', '/dashboard/article/2/modifier', '/es/dashboard/articulo/2/editar'],
    ['es', '/rubrique/12', '/es/seccion/12'],
    ['ar', '/article/2', '/ar/مقال/2'],
    ['ar', '/dashboard/article/nouveau', '/ar/dashboard/مقال/جديد'],
    ['ar', '/dashboard/parametres', '/ar/dashboard/الإعدادات'],
    ['en', '/dashboard/mise-en-page', '/en/dashboard/layout'],
    ['he', '/recherche', '/he/search'],
    ['de', '/dashboard/editions', '/de/dashboard/editions'],
  ])(
    'retrouve la même page dans la langue %s pour %s',
    (language, path, expected) => {
      const address = localHref(path, language)
      expect(decodeURIComponent(address)).toBe(expected)
      const route = parse(address)
      expect(routeLanguage(route)).toBe(language)
      expect(pageRoute(route)).toEqual(parse(path))
      expect(localRoute(route, 'fr')).toEqual(parse(path))
      expect(entryPath(address, '', 'es')).toBe(address)
    },
  )
  it('restaure la préférence uniquement à la racine et neutralise les actions sans sélection', () => {
    expect(entryPath('/', '', 'es')).toBe('/es')
    expect(entryPath('/fr', '', 'es')).toBe('/')
    expect(entryPath('/es/revision', '', 'ar')).toBe(
      '/es/dashboard/nueva-edicion',
    )
    expect(entryPath('/es/ediciones/eliminar', '', 'ar')).toBe(
      '/es/dashboard/ediciones',
    )
    expect(entryPath('/a-propos', '', 'ar')).toBe('/ar')
    expect(entryPath('/', '#/a-propos', 'en')).toBe('/en')
  })
  it('écarte les identifiants hors limites et empêche un texte arbitraire de devenir une langue', () => {
    for (const path of [
      '/ar/مقال/0',
      '/es/articulo/9999999999',
      '/es/articulo/1%2Feditar',
      '/zz/article/1',
    ])
      expect(pageRoute(parse(entryPath(path, '')))._tag, path).toBe('missing')
    for (const input of [
      '../../',
      '__proto__',
      'es/#',
      'fr-FR',
      'https://example.org',
      'en?token=x',
      'xx',
    ])
      expect(isLanguage(input)).toBe(false)
  })
  it('conserve les identifiants dans toutes les langues prises en charge', () => {
    for (const code of languages) {
      const route = localRoute(Routes.reader({ params: { id: 42 } }), code)
      expect(pageRoute(parse(Routes.printPath(route))), code).toEqual(
        Routes.reader({ params: { id: 42 } }),
      )
    }
  })
})
describe('langues de lecture', () => {
  it('respecte le sens du texte et détecte une erreur de système d’écriture', () => {
    for (const code of ['ar', 'fa', 'ur', 'he', 'ps', 'ckb', 'dv'])
      expect(direction(code), code).toBe('rtl')
    for (const code of ['fr', 'es', 'de', 'hi', 'ja'])
      expect(direction(code)).toBe('ltr')
    expect(expectedScript('Une phrase en français.', 'ar')).toBe(false)
    expect(expectedScript('أخبار الأسبوع', 'ar')).toBe(true)
    expect(expectedScript('世界のニュース', 'ja')).toBe(true)
  })
  it('préserve les variables des libellés et les messages du service', () => {
    for (const [key, columns] of Object.entries(captions)) {
      const variables = (s: string) => s.match(/\{\d+\}/gu)?.sort() ?? []
      for (const row of columns)
        expect(variables(row), key).toEqual(variables(key))
    }
    const error =
      'Le service a refusé la demande (502). Vérifiez le modèle et son adresse.'
    expect(translator('es')(error)).toContain('502')
    expect(translator('es')(error)).not.toContain('Le service')
    expect(translator('fr')(error)).toBe(error)
  })
  it.each(['en', 'es', 'ar'])(
    'conserve les citations, chiffres, lieux et graphiques en %s',
    language => {
      const translated = edition.articles.map(a => readingArticle(a, language))
      for (const [index, a] of translated.entries()) {
        const original = edition.articles[index]!
        expect(a.title).not.toBe(original.title)
        expect(a.language).toBe(language)
        expect(a.paragraphs.map(p => p.quote)).toEqual(
          original.paragraphs.map(p => p.quote),
        )
        expect(validArticle(a, edition), a.title).toBe(true)
      }
      expect(mentions([translated[0]!], language).map(p => p.lat)).toEqual([
        72, -81,
      ])
      expect(measures(translated[0]!).map(v => v.value)).toEqual([450, 9000])
      expect(
        measures(translated[2]!)
          .map(v => v.value)
          .sort(),
      ).toEqual([113, 452, 585])
      // The long notes keep their figures and their places too.
      expect(mentions([translated[6]!], language)).toHaveLength(10)
      expect(measures(translated[7]!).map(v => v.value)).toEqual([
        0.4, 4.6, 2.9, 2, 20,
      ])
      expect(measures(translated[10]!).map(v => v.value)).toEqual([50000, 1300])
    },
  )
  it('propose l’édition découverte entière dans les quatre langues fournies', () => {
    expect(validEdition(edition)).toBe(true)
    expect(editionLanguages(edition, true)).toEqual(['fr', 'en', 'es', 'ar'])
    expect(edition.articles).toHaveLength(12)
    for (const section of edition.sections)
      expect(
        edition.articles.filter(a => a.section === section),
        section,
      ).toHaveLength(2)
    const long = edition.articles.slice(6)
    expect(long.every(a => a.paragraphs.length >= 9)).toBe(true)
    // No photograph illustrates two notes of the same page.
    const photos = edition.articles.map(a => a.photo).filter(p => p !== 'none')
    expect(new Set(photos).size).toBe(photos.length)
  })
  it('laisse les textes modifiés et les contenus personnels intacts', () => {
    const article = edition.articles[0]!
    const modified = { ...article, paragraphs: article.paragraphs.slice(1) }
    expect(readingArticle(modified, 'es')).toBe(modified)
    const edited = { ...article, kind: 'Modification personnelle' as const }
    expect(readingArticle(edited, 'ar')).toBe(edited)
  })
  it.each(['en', 'es', 'ar'])(
    'conserve les archives multilingues lors d’une modification visuelle en %s',
    language => {
      const original = edition.articles[0]!
      const shown = readingArticle(original, language)
      expect(editedArticle(original, shown)).toEqual(original)
      const resized = editedArticle(original, {
        ...shown,
        width: 'wide',
        photo: 'none',
      })
      expect(resized).toEqual({ ...original, width: 'wide', photo: 'none' })
      expect(readingArticle(resized, language).title).toBe(shown.title)
      expect(readingArticle(resized, 'fr').title).toBe(original.title)
    },
  )
  it('suit la langue choisie tant que la rédaction du brouillon n’a pas commencé', () => {
    const route = parse('/es/dashboard/articulo/1/editar')
    const editor = at(
      initial({
        today: edition.date,
        library: { ...initialLibrary(edition.date), editions: [edition] },
        warning: '',
        route,
      }),
      route,
    )
    const spanish = editor.draft!
    expect(spanish.language).toBe('es')
    const translated = changeLanguage(editor, 'ar')
    expect(translated.draft?.language).toBe('ar')
    expect(translated.draft?.paragraphs[0]?.quote).toBe(
      spanish.paragraphs[0]?.quote,
    )
    const writing = {
      ...editor,
      draft: { ...spanish, title: 'Un título personal' },
    }
    const switched = { ...writing, ...changeLanguage(writing, 'ar') }
    expect(switched.draft).toEqual(writing.draft)
  })
  it('compare les quantités y compris les chiffres arabes et refuse les changements de valeur ou d’unité', () => {
    expect(sameQuantities('١٥٫١٪ و٤٢ غيغاواط', '42 gigawatts et 15,1 %')).toBe(
      true,
    )
    expect(
      sameQuantities('٤٥٠ مليار طن', '450 mil millones de toneladas'),
    ).toBe(true)
    expect(sameQuantities('٤٥٠ مليار دولار', '450 milliards de tonnes')).toBe(
      false,
    )
    expect(sameQuantities('٢٤ كيلومتر', '42 km')).toBe(false)
    expect(sameQuantities('42', '42 et 42')).toBe(false)
  })
})

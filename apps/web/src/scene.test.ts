import { Effect } from 'effect'
import { HtmlLocator, HtmlScene } from 'effect/ui/html/testing'
import { Locator } from 'effect/ui/testing'

import { describe, it } from '@effect/vitest'

import { archive } from './archive'
import type { Article } from './domain'
import { testLibrary } from './fixtures'
import { Locate, Spin } from './globe'
import { mentions } from './graphics'
import { App } from './main'
import { Routes } from './routes'
import { active, initialLibrary } from './state'
import { caution } from './ui'
const today = '2026-01-01'
const props = {
  route: Routes.home(),
  today,
  library: testLibrary(today),
  warning: '',
}
const link = (name: string) => HtmlLocator.role('link', { name })
// The globe of the places an edition mentions, before any is chosen.
const globeOf = (articles: readonly Article[]) =>
  Locate({
    still: false,
    theme: 'blue',
    places: mentions(articles).map(({ name, lat, lon }) => ({
      name,
      lat,
      lon,
    })),
    selected: -1,
  })
const stories = active(props.library).articles
// The globe of the panel that opens every front page.
const panelGlobe = Spin({ surface: 'paper', still: false, theme: 'blue' })
describe('lecture', () => {
  it.effect(
    'ouvre la une et présente les rubriques et favoris comme des liens',
    () =>
      Effect.gen(function* () {
        const s = yield* HtmlScene.make(App, props)
        s.expectMount(panelGlobe)
          .expectMount(globeOf(stories))
          .expect(HtmlLocator.role('heading', { level: 1 }))
          .toHaveText(active(props.library).name)
          .expect(Locator.tag('article'))
          .toHaveCount(6)
          .expect(link('Monde'))
          .toExist()
          .expect(link('Favoris'))
          .toExist()
        const section = yield* HtmlScene.make(App, {
          ...props,
          route: Routes.section({ params: { id: 1 } }),
        })
        section
          .expect(Locator.tag('article'))
          .toHaveCount(1)
          .expect(Locator.text(caution))
          .toHaveCount(0)
        const saved = yield* HtmlScene.make(App, {
          ...props,
          route: Routes.saved(),
        })
        saved.expect(Locator.text('Aucun favori pour le moment')).toExist()
      }),
  )
  it.effect('réserve le rappel de vigilance à la page Sources et méthode', () =>
    Effect.gen(function* () {
      for (const route of [
        Routes.home(),
        Routes.saved(),
        Routes.reader({ params: { id: 1 } }),
        Routes.custom(),
        Routes.generate(),
        Routes.sources(),
        Routes.info(),
      ]) {
        const scene = yield* HtmlScene.make(App, { ...props, route })
        // These pages draw the places their articles mention on a globe.
        if (route._tag === 'home') scene.expectMount(panelGlobe)
        if (route._tag === 'home' || route._tag === 'custom')
          scene.expectMount(globeOf(stories))
        scene
          .expect(Locator.text(caution))
          .toHaveCount(route._tag === 'info' ? 1 : 0)
          // The same page signs the site, with the wordmark of its maker.
          .expect(Locator.text('Conçu et développé par'))
          .toHaveCount(route._tag === 'info' ? 1 : 0)
          .expect(link('hafeed.tech'))
          .toHaveCount(route._tag === 'info' ? 1 : 0)
      }
    }),
  )
  it.effect(
    'lit l’édition découverte depuis la une et ses articles à leur adresse',
    () =>
      Effect.gen(function* () {
        const sample = archive(today)
        const blank = { ...props, library: initialLibrary(today) }
        const front = yield* HtmlScene.make(App, blank)
        // The globe of the panel, then the one of the places of the edition.
        front
          .expectMount(panelGlobe)
          .expectMount(globeOf(sample.articles))
          .expect(Locator.text('Votre première édition'))
          .toExist()
          .expect(Locator.tag('article'))
          .toHaveCount(sample.articles.length)
          .expect(Locator.text(caution))
          .toHaveCount(0)
          .expect(link('Tableau de bord'))
          .toHaveCount(1)
          .expect(Locator.className('journal-link'))
          .toHaveCount(0)
        const story = yield* HtmlScene.make(App, {
          ...blank,
          route: Routes.reader({ params: { id: 7 } }),
        })
        // The built-in edition is read as it is: no editor, no bookmark.
        story
          .expect(HtmlLocator.role('heading', { level: 1 }))
          .toHaveText(sample.articles[6]!.title)
          .expect(link('Tableau de bord'))
          .toHaveCount(1)
          .expect(Locator.className('journal-link'))
          .toHaveCount(0)
          .expect(link('Modifier'))
          .toHaveCount(0)
          .expect(HtmlLocator.role('button', { name: /favoris/ }))
          .toHaveCount(0)
      }),
  )
  it.effect('ouvre un article et retrouve ses liens', () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(App, {
        ...props,
        route: Routes.reader({ params: { id: 1 } }),
      })
      const a = active(props.library).articles[0]!
      s.expect(Locator.text(a.title))
        .toExist()
        .expect(Locator.tag('dialog'))
        .toHaveCount(0)
        .expect(Locator.tag('blockquote'))
        .toHaveCount(a.paragraphs.length)
    }),
  )
  it.effect('donne un accès direct à la sélection des sources', () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(App, {
        ...props,
        route: Routes.generate(),
      })
      s.expect(link('Choisir les sources')).toExist()
      const sources = yield* HtmlScene.make(App, {
        ...props,
        route: Routes.sources(),
      })
      sources
        .expect(
          HtmlLocator.role('button', { name: 'Charger les derniers titres' }),
        )
        .toExist()
    }),
  )
})

import { Effect } from 'effect'
import { HtmlLocator, HtmlScene } from 'effect/ui/html/testing'
import { Locator } from 'effect/ui/testing'

import { describe, it } from '@effect/vitest'

import { archive } from './archive'
import type { Article } from './domain'
import { testLibrary } from './fixtures'
import { Locate } from './globe'
import { mentions } from './graphics'
import { App } from './main'
import { Routes } from './routes'
import { active } from './state'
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
describe('lecture', () => {
  it.effect(
    'ouvre la une et présente les rubriques et favoris comme des liens',
    () =>
      Effect.gen(function* () {
        const s = yield* HtmlScene.make(App, props)
        s.expectMount(globeOf(stories))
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
        Routes.discovery(),
        Routes.saved(),
        Routes.reader({ params: { id: 1 } }),
        Routes.custom(),
        Routes.generate(),
        Routes.sources(),
        Routes.info(),
      ]) {
        const scene = yield* HtmlScene.make(App, { ...props, route })
        // These pages draw the places their articles mention on a globe.
        if (route._tag === 'home' || route._tag === 'custom')
          scene.expectMount(globeOf(stories))
        if (route._tag === 'discovery')
          scene.expectMount(globeOf(archive(today).articles))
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

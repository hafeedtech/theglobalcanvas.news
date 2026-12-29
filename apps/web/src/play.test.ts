import { Effect, Layer } from 'effect'
import { TestClock } from 'effect/testing'
import { Router } from 'effect/ui'
import { HtmlFiles } from 'effect/ui/html'
import { HtmlLocator, HtmlPlay, TestFiles } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { beforeEach, expect, layer } from '@effect/vitest'

import { archive } from './archive'
import { importEdition, restore } from './domain'
import { testLibrary } from './fixtures'
import { Locate, Spin } from './globe'
import { mentions } from './graphics'
import { App } from './main'
import { Routes } from './routes'
import { active, initialLibrary } from './state'
import { BRAND, Typewriter, interval } from './typewriter'
const today = '2026-01-01'
const props = {
  route: Routes.home(),
  today,
  library: testLibrary(today),
  warning: '',
}
const button = (name: string) => HtmlLocator.role('button', { name })
beforeEach(() => localStorage.clear())
layer(
  Layer.mergeAll(
    TestHost.layer(),
    TestFiles.layer,
    Router.memory({ routes: Routes, url: Routes.home.href() }),
  ),
  { buildPerTest: true },
)('journal', it => {
  it.effect(
    'synchronise les deux logos et les clics sur une seule horloge',
    () =>
      Effect.gen(function* () {
        const p = yield* HtmlPlay.make(App, props)
        const header = HtmlLocator.role('link', { name: 'La une · ' + BRAND })
        const footer = HtmlLocator.role('link', {
          name: 'Retour à la une · ' + BRAND,
        })
        const expectBoth = (length: number) =>
          Effect.gen(function* () {
            const text = '\u200b' + BRAND.slice(0, length)
            yield* p.expect(header).toHaveText(text)
            yield* p.expect(footer).toHaveText(text)
          })
        yield* p.expect(Locator.className('wordmark')).toHaveCount(2)
        yield* expectBoth(BRAND.length)
        yield* TestClock.adjust(interval(Typewriter.Idle()))
        yield* expectBoth(BRAND.length - 1)
        yield* TestClock.adjust(
          interval(Typewriter.Erasing({ length: BRAND.length - 1 })),
        )
        yield* expectBoth(BRAND.length - 2)
        yield* p.click(footer)
        yield* expectBoth(BRAND.length - 1)
        yield* p.click(header)
        yield* expectBoth(BRAND.length - 2)
        yield* p.click(button('Suspendre les animations'))
        yield* TestClock.adjust('6 seconds')
        yield* expectBoth(BRAND.length)
      }),
  )
  it.effect(
    'donne au curseur l’encre du nom avant le point et l’accent après',
    () =>
      Effect.gen(function* () {
        const p = yield* HtmlPlay.make(App, props)
        const cursor = Locator.className('underscore')
        const accent = Locator.and(cursor, Locator.className('brand-end'))
        const name = BRAND.indexOf('.')
        const erase = interval(Typewriter.Erasing({ length: 1 }))
        const type = interval(Typewriter.Typing({ length: 1 }))
        const header = HtmlLocator.role('link', { name: 'La une · ' + BRAND })
        // Both wordmarks, at any length shown: `accented` of them in accent.
        const expectCursors = (length: number, accented: 0 | 2) =>
          Effect.gen(function* () {
            yield* p
              .expect(header)
              .toHaveText('\u200b' + BRAND.slice(0, length))
            yield* p.expect(cursor).toHaveCount(2)
            yield* p.expect(accent).toHaveCount(accented)
          })
        yield* expectCursors(BRAND.length, 2)
        yield* TestClock.adjust(interval(Typewriter.Idle()))
        // Erased down to the dot, which is still shown: the accent stays.
        for (let length = BRAND.length - 1; length > name; length--) {
          yield* expectCursors(length, 2)
          yield* TestClock.adjust(erase)
        }
        // The dot is gone: the cursor follows the name, down to nothing.
        for (let length = name; length > 0; length--) {
          yield* expectCursors(length, 0)
          yield* TestClock.adjust(erase)
        }
        yield* expectCursors(0, 0)
        yield* TestClock.adjust(interval(Typewriter.Empty()))
        // Typed again: in ink up to the name, in accent from the dot on.
        for (let length = 1; length < BRAND.length; length++) {
          yield* expectCursors(length, length > name ? 2 : 0)
          yield* TestClock.adjust(type)
        }
        yield* expectCursors(BRAND.length, 2)
      }),
  )
  it.effect(
    'rejoue la frappe puis revient au journal et respecte la pause',
    () =>
      Effect.gen(function* () {
        const p = yield* HtmlPlay.make(App, props)
        const replay = button('Revoir l’introduction')
        const skip = button('Passer l’introduction')
        const intro = Locator.className('replay')
        yield* p.click(replay)
        yield* p.expect(intro).toHaveCount(1)
        // The first character appears immediately, then one per tick.
        yield* TestClock.adjust('310 millis')
        yield* p.expect(skip).toHaveText('\u200b' + BRAND.slice(0, 6))
        // Its cursor has the ink of the name until the dot is typed.
        const cursor = Locator.inside(intro, Locator.className('underscore'))
        const accent = Locator.and(cursor, Locator.className('brand-end'))
        yield* p.expect(cursor).toHaveCount(1)
        yield* p.expect(accent).toHaveCount(0)
        yield* TestClock.adjust(9 * interval(Typewriter.Typing({ length: 1 })))
        yield* p.expect(skip).toHaveText('\u200b' + BRAND.slice(0, 15))
        yield* p.expect(accent).toHaveCount(0)
        yield* TestClock.adjust(interval(Typewriter.Typing({ length: 1 })))
        yield* p.expect(skip).toHaveText('\u200b' + BRAND.slice(0, 16))
        yield* p.expect(accent).toHaveCount(1)
        yield* TestClock.adjust('2 seconds')
        yield* p.expect(intro).toHaveCount(0)
        yield* p.expect(Locator.className('wordmark')).toHaveCount(2)
        yield* p.click(button('Suspendre les animations'))
        yield* p.click(replay)
        yield* p.expect(skip).toHaveText('\u200b' + BRAND)
        yield* TestClock.adjust('1 second')
        yield* p.expect(skip).toHaveText('\u200b' + BRAND)
        yield* TestClock.adjust('1 second')
        yield* p.expect(intro).toHaveCount(0)
        yield* p.expect(button('Activer les animations')).toHaveCount(1)
      }),
  )
  it.effect(
    'passe le globe à la une et suspend la rotation derrière une rediffusion',
    () =>
      Effect.gen(function* () {
        const p = yield* HtmlPlay.make(App, {
          ...props,
          library: initialLibrary(today),
          firstVisit: true,
        })
        const intro = Spin({ surface: 'intro', still: false })
        const paper = Spin({ surface: 'paper', still: false, theme: 'blue' })
        yield* p.expectMount(intro)
        yield* TestClock.adjust('1700 millis')
        yield* p.expectMount(Spin({ surface: 'handoff', still: false }))
        yield* TestClock.adjust('400 millis')
        yield* p.expectMount(paper)
        // One on the first-edition panel, one for the places of the sample.
        yield* p.expect(Locator.className('globe')).toHaveCount(2)
        yield* p.click(button('Revoir l’introduction'))
        yield* p.expectMount(intro)
        yield* TestClock.adjust('1700 millis')
        yield* p.expectMount(Spin({ surface: 'handoff', still: false }))
        yield* p.expectMount(
          Spin({ surface: 'paper', still: true, theme: 'blue' }),
        )
        yield* p.click(button('Passer l’introduction'))
        yield* p.expectMount(paper)
        yield* p.click(button('Suspendre les animations'))
        yield* p.click(button('Mode sombre'))
        yield* p.expectMount(
          Spin({ surface: 'paper', still: true, theme: 'blue-dark' }),
        )
        yield* p.click(button('Revoir l’introduction'))
        yield* p.expectMount(Spin({ surface: 'intro', still: true }))
      }),
  )
  it.effect('termine la frappe et attend que le lecteur lâche le globe', () =>
    Effect.gen(function* () {
      const p = yield* HtmlPlay.make(App, {
        ...props,
        library: initialLibrary(today),
        firstVisit: true,
      })
      const intro = Spin({ surface: 'intro', still: false })
      const handoff = Spin({ surface: 'handoff', still: false })
      const skip = button('Passer l’animation et lire le journal')
      yield* p.mounted(intro, true)
      yield* TestClock.adjust('3 seconds')
      yield* p.expect(skip).toHaveText('\u200b' + BRAND)
      yield* p.expectMount(intro)
      yield* p.mounted(intro, false)
      yield* TestClock.adjust('500 millis')
      yield* p.expectMount(handoff)
      yield* p.mounted(handoff, true)
      yield* TestClock.adjust('1 second')
      yield* p.expectMount(intro)
      yield* p.mounted(intro, false)
      yield* TestClock.adjust('300 millis')
      yield* p.expectMount(intro)
      yield* TestClock.adjust('500 millis')
      yield* p.expect(Locator.className('splash')).toHaveCount(0)
      yield* p.expect(button('Faire tourner le globe')).toHaveCount(2)
    }),
  )
  it.effect('garde le globe fixe avec réduction des animations', () =>
    Effect.gen(function* () {
      const p = yield* HtmlPlay.make(App, {
        ...props,
        library: initialLibrary(today),
        firstVisit: true,
        reducedMotion: true,
      })
      yield* p.expect(Locator.className('splash')).toHaveCount(0)
      yield* p.expectMount(
        Spin({ surface: 'paper', still: true, theme: 'blue' }),
      )
      yield* p.click(button('Revoir l’introduction'))
      const still = Spin({ surface: 'intro', still: true })
      yield* p.mounted(still, true)
      yield* TestClock.adjust('3 seconds')
      yield* p.expectMount(still)
      yield* p.mounted(still, false)
      yield* TestClock.adjust('3 seconds')
      yield* p.expect(Locator.className('globe')).toHaveCount(2)
      yield* p.expectMount(
        Spin({ surface: 'paper', still: true, theme: 'blue' }),
      )
    }),
  )
  it.effect(
    'lit l’édition découverte sous l’encart et place ses lieux sur le globe',
    () =>
      Effect.gen(function* () {
        const p = yield* HtmlPlay.make(App, {
          ...props,
          library: initialLibrary(today),
        })
        const places = mentions(archive(today).articles).map(
          ({ name, lat, lon }) => ({ name, lat, lon }),
        )
        const map = (selected: number, still = false) =>
          Locate({ still, theme: 'blue', places, selected })
        const chip = (index: number) => button(places[index]!.name)
        yield* p
          .expect(
            HtmlLocator.role('heading', { name: 'Votre première édition' }),
          )
          .toHaveCount(1)
        yield* p.expect(Locator.tag('article')).toHaveCount(12)
        expect(places.length).toBeGreaterThan(3)
        yield* p.expectMount(map(-1))
        // The list of places and the globe choose the same place.
        yield* p.click(chip(1))
        yield* p.expectMount(map(1))
        yield* p.mounted(map(1), 2)
        yield* p.expectMount(map(2))
        yield* p
          .expect(Locator.className('selected'))
          .toHaveText(places[2]!.name)
        yield* p.mounted(map(2), 2)
        yield* p.expectMount(map(-1))
        yield* p.click(button('Suspendre les animations'))
        yield* p.expectMount(map(-1, true))
      }),
  )
  it.effect('conserve les favoris et exporte l’édition', () =>
    Effect.gen(function* () {
      const p = yield* HtmlPlay.make(App, props)
      const first = active(props.library).articles[0]!
      yield* p.click(button('Ajouter aux favoris · ' + first.title))
      const restored = restore(props.library)
      expect(active(restored.library).articles[0]?.saved).toBe(true)
      const router = yield* Router.Router
      yield* router.push(Routes.sessions())
      yield* p.click(button('Exporter en JSON'))
      const files = yield* TestFiles.downloads
      const raw = yield* HtmlFiles.readAsText(files[0]!)
      expect(importEdition(raw).articles[0]?.saved).toBe(true)
    }),
  )
})

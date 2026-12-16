import { Effect } from 'effect'
import { TestClock } from 'effect/testing'
import { HtmlHead } from 'effect/ui/html'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { beforeEach, expect, layer } from '@effect/vitest'

import { App } from './main'
import { BRAND, Typewriter } from './typewriter'

const brandButton = (name: string) => HtmlLocator.role('button', { name })

beforeEach(() => {
  window.localStorage.clear()
  window.document.documentElement.className = ''
})

layer(TestHost.layer(), { buildPerTest: true })('App', it => {
  it.effect('mounts the splash page and applies the preferences', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(App, { theme: 'dark', locale: 'fr' })

      yield* play.expect(HtmlLocator.role('heading', { name: BRAND })).toExist()
      yield* play
        .expect(Locator.text('L’actualité du monde,', { exact: false }))
        .toExist()
      yield* play
        .expect(Locator.text('orchestrée par l’IA.', { exact: true }))
        .toExist()
      yield* play.expect(Locator.tag('li')).toHaveCount(3)
      yield* play
        .expect(HtmlLocator.role('group', { name: 'Langue' }))
        .toExist()
      yield* play
        .expect(HtmlLocator.role('button', { name: 'FR' }))
        .toHaveAttribute('aria-pressed', 'true')
      yield* play
        .expect(HtmlLocator.role('button', { name: 'Passer en mode clair' }))
        .toExist()
      yield* play
        .expect(
          HtmlLocator.role('button', {
            name: 'Mettre les animations en pause',
          }),
        )
        .toExist()
      yield* play
        .expect(
          Locator.text('© 2026 theglobalcanvas.news · Tous droits réservés.', {
            exact: true,
          }),
        )
        .toExist()

      const head = play.root.head<HtmlHead.HtmlHead>()
      expect(head.title).toBe(
        'theglobalcanvas.news — L’actualité orchestrée par l’IA',
      )
      expect(head.html.lang).toBe('fr')

      expect(window.localStorage.getItem('tgc-theme')).toBe('dark')
      expect(window.localStorage.getItem('tgc-locale')).toBe('fr')
      expect(window.document.documentElement.classList.contains('dark')).toBe(
        true,
      )
      expect(window.document.documentElement.style.colorScheme).toBe('dark')
    }),
  )

  it.effect('the wordmark types on an 80 ms tick, then rests', () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(App, { theme: 'light', locale: 'en' })
      const typewriter = () => play.root.model()?.typewriter

      yield* play.click(
        brandButton('theglobalcanvas.news: start typing animation'),
      )
      expect(typewriter()).toEqual(
        Typewriter.Erasing({ length: BRAND.length - 1 }),
      )
      yield* play
        .expect(brandButton('theglobalcanvas.news: stop typing animation'))
        .toHaveAttribute('aria-pressed', 'true')

      yield* TestClock.adjust('79 millis')
      yield* TestHost.settle
      expect(typewriter()).toEqual(
        Typewriter.Erasing({ length: BRAND.length - 1 }),
      )

      yield* TestClock.adjust('1 millis')
      yield* TestHost.settle
      expect(typewriter()).toEqual(
        Typewriter.Erasing({ length: BRAND.length - 2 }),
      )

      yield* play.click(
        brandButton('theglobalcanvas.news: stop typing animation'),
      )
      expect(typewriter()).toEqual(
        Typewriter.Completing({ length: BRAND.length - 2 }),
      )

      yield* TestClock.adjust('80 millis')
      yield* TestHost.settle
      expect(typewriter()).toEqual(
        Typewriter.Completing({ length: BRAND.length - 1 }),
      )

      yield* TestClock.adjust('160 millis')
      yield* TestHost.settle
      expect(typewriter()).toEqual(Typewriter.Idle())

      yield* TestClock.adjust('800 millis')
      yield* TestHost.settle
      expect(typewriter()).toEqual(Typewriter.Idle())
      yield* play
        .expect(brandButton('theglobalcanvas.news: start typing animation'))
        .toHaveAttribute('aria-pressed', 'false')
    }),
  )
})

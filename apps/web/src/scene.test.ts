import { Effect } from 'effect'
import { Component } from 'effect/ui'
import { HtmlLocator, HtmlScene } from 'effect/ui/html/testing'
import { Locator } from 'effect/ui/testing'

import { describe, it } from '@effect/vitest'

import {
  App,
  AppMessage,
  type AppModel,
  ApplyPreferences,
  ResumeAnimations,
  SettleAnimations,
} from './main'
import type { Preferences } from './preferences'
import { Typewriter } from './typewriter'

const preferences: Preferences = { theme: 'light', locale: 'en' }

const initialModel: AppModel = {
  theme: 'light',
  locale: 'en',
  motion: 'playing',
  typewriter: Typewriter.Idle(),
}

const sceneFrom = (model: AppModel) =>
  HtmlScene.make(App, preferences).pipe(Effect.map(s => s.given(model)))

const button = (name: string) => HtmlLocator.role('button', { name })

describe('view', () => {
  it.effect('renders the English splash by default', () =>
    Effect.gen(function* () {
      const s = yield* sceneFrom(initialModel)
      s.expect(HtmlLocator.role('heading', { name: 'theglobalcanvas.news' }))
        .toExist()
        .expect(Locator.text('orchestrated by AI.', { exact: true }))
        .toExist()
        .expect(button('Switch to dark mode'))
        .toExist()
    }),
  )

  it.effect('selecting FR translates the page', () =>
    Effect.gen(function* () {
      const s = yield* sceneFrom(initialModel)
      s.click(button('FR'))
        .resolve(ApplyPreferences, Component.noop)
        .expect(Locator.text('orchestrée par l’IA.', { exact: true }))
        .toExist()
        .expect(button('Passer en mode sombre'))
        .toExist()
    }),
  )

  it.effect('the footer links to the source code, in the chosen language', () =>
    Effect.gen(function* () {
      const s = yield* sceneFrom(initialModel)
      s.expect(HtmlLocator.role('link', { name: 'Source code' }))
        .toHaveAttribute(
          'href',
          'https://github.com/hafeedtech/theglobalcanvas.news',
        )
        .click(button('FR'))
        .resolve(ApplyPreferences, Component.noop)
        .expect(HtmlLocator.role('link', { name: 'Code source' }))
        .toHaveAttribute(
          'href',
          'https://github.com/hafeedtech/theglobalcanvas.news',
        )
    }),
  )

  it.effect('toggling the theme flips the toggle label', () =>
    Effect.gen(function* () {
      const s = yield* sceneFrom(initialModel)
      s.click(button('Switch to dark mode'))
        .resolve(ApplyPreferences, Component.noop)
        .expect(button('Switch to light mode'))
        .toExist()
    }),
  )

  it.effect('the pause button stops and resumes animations', () =>
    Effect.gen(function* () {
      const s = yield* sceneFrom(initialModel)
      s.click(button('Pause animations'))
        .resolve(SettleAnimations, AppMessage.CompletedSettleAnimations())
        .expect(button('Play animations'))
        .toExist()
        .click(button('Play animations'))
        .resolve(ResumeAnimations, Component.noop)
        .expect(button('Pause animations'))
        .toExist()
    }),
  )
})

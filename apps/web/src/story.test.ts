import { Effect } from 'effect'
import { Component } from 'effect/ui'
import { Story } from 'effect/ui/testing'

import { describe, expect, it } from '@effect/vitest'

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

const storyFrom = (model: AppModel) =>
  Story.make(App, preferences).pipe(Effect.map(s => s.given(model)))

describe('update', () => {
  it.effect('init takes the preferences and applies them', () =>
    Effect.gen(function* () {
      const s = yield* Story.make(App, { theme: 'dark', locale: 'fr' })
      expect(s.model).toEqual({
        theme: 'dark',
        locale: 'fr',
        motion: 'playing',
        typewriter: Typewriter.Idle(),
      })
      s.expectExact(
        ApplyPreferences.make({ theme: 'dark', locale: 'fr' }),
      ).resolve(ApplyPreferences, Component.noop)
    }),
  )

  it.effect(
    'ClickedToggleTheme switches light to dark and applies preferences',
    () =>
      Effect.gen(function* () {
        const s = yield* storyFrom(initialModel)
        s.send(AppMessage.ClickedToggleTheme())
        expect(s.model.theme).toBe('dark')
        s.expectExact(
          ApplyPreferences.make({ theme: 'dark', locale: 'en' }),
        ).resolve(ApplyPreferences, Component.noop)
      }),
  )

  it.effect('ClickedToggleTheme twice returns to light', () =>
    Effect.gen(function* () {
      const s = yield* storyFrom(initialModel)
      s.send(AppMessage.ClickedToggleTheme())
        .resolve(ApplyPreferences, Component.noop)
        .send(AppMessage.ClickedToggleTheme())
        .resolve(ApplyPreferences, Component.noop)
      expect(s.model.theme).toBe('light')
    }),
  )

  it.effect('ClickedSelectLocale changes the locale', () =>
    Effect.gen(function* () {
      const s = yield* storyFrom(initialModel)
      s.send(AppMessage.ClickedSelectLocale({ locale: 'fr' })).resolve(
        ApplyPreferences.make({ theme: 'light', locale: 'fr' }),
        Component.noop,
      )
      expect(s.model.locale).toBe('fr')
      expect(s.model.theme).toBe('light')
    }),
  )

  it.effect(
    'ClickedBranding starts the loop, a second click rewinds to the full brand',
    () =>
      Effect.gen(function* () {
        const s = yield* storyFrom(initialModel)
        s.send(AppMessage.ClickedBranding())
        expect(s.model.typewriter._tag).toBe('Erasing')
        s.send(AppMessage.TickedTypewriter())
          .send(AppMessage.TickedTypewriter())
          .send(AppMessage.ClickedBranding())
        expect(s.model.typewriter).toEqual(
          Typewriter.Completing({ length: 'theglobalcanvas.news'.length - 2 }),
        )
        s.send(AppMessage.TickedTypewriter())
          .send(AppMessage.TickedTypewriter())
          .send(AppMessage.TickedTypewriter())
        expect(s.model.typewriter._tag).toBe('Idle')
      }),
  )

  it.effect(
    'clicking while rewinding erases again from the current length',
    () =>
      Effect.gen(function* () {
        const s = yield* storyFrom({
          ...initialModel,
          typewriter: Typewriter.Completing({ length: 9 }),
        })
        s.send(AppMessage.ClickedBranding())
        expect(s.model.typewriter).toEqual(Typewriter.Erasing({ length: 9 }))
      }),
  )

  it.effect(
    'pausing settles the animations before reaching the paused state',
    () =>
      Effect.gen(function* () {
        const s = yield* storyFrom(initialModel)
        s.send(AppMessage.ClickedToggleMotion())
        expect(s.model.motion).toBe('settling')
        s.expectExact(SettleAnimations).resolve(
          SettleAnimations,
          AppMessage.CompletedSettleAnimations(),
        )
        expect(s.model.motion).toBe('paused')
        s.send(AppMessage.ClickedToggleMotion())
        expect(s.model.motion).toBe('playing')
        s.expectExact(ResumeAnimations).resolve(
          ResumeAnimations,
          Component.noop,
        )
      }),
  )

  it.effect(
    'pausing mid-erase lets the typewriter finish writing the brand',
    () =>
      Effect.gen(function* () {
        const s = yield* storyFrom({
          ...initialModel,
          typewriter: Typewriter.Erasing({ length: 5 }),
        })
        s.send(AppMessage.ClickedToggleMotion())
        expect(s.model.typewriter).toEqual(Typewriter.Completing({ length: 5 }))
        s.resolve(SettleAnimations, AppMessage.CompletedSettleAnimations())
      }),
  )

  it.effect('resuming during settling plays again without waiting', () =>
    Effect.gen(function* () {
      const s = yield* storyFrom({ ...initialModel, motion: 'settling' })
      s.send(AppMessage.ClickedToggleMotion())
      expect(s.model.motion).toBe('playing')
      s.resolve(ResumeAnimations, Component.noop).send(
        AppMessage.CompletedSettleAnimations(),
      )
      expect(s.model.motion).toBe('playing')
    }),
  )

  it.effect(
    'resuming while the typewriter completes picks the loop back up',
    () =>
      Effect.gen(function* () {
        const s = yield* storyFrom({
          ...initialModel,
          motion: 'settling',
          typewriter: Typewriter.Completing({ length: 7 }),
        })
        s.send(AppMessage.ClickedToggleMotion())
        expect(s.model.typewriter).toEqual(Typewriter.Typing({ length: 7 }))
        s.resolve(ResumeAnimations, Component.noop)
      }),
  )
})

describe('subscriptions', () => {
  it.effect('the typewriter ticks only while it runs and motion plays', () =>
    Effect.gen(function* () {
      const s = yield* storyFrom(initialModel)
      expect(s.subscriptions).toEqual([])
      s.send(AppMessage.ClickedBranding())
      expect(s.subscriptions).toEqual(['typewriter'])
      s.send(AppMessage.ClickedToggleMotion())
      expect(s.model.typewriter._tag).toBe('Completing')
      expect(s.subscriptions).toEqual(['typewriter'])
      s.resolve(SettleAnimations, AppMessage.CompletedSettleAnimations())
      expect(s.model.motion).toBe('paused')
      s.send(AppMessage.ClickedBranding())
      expect(s.model.typewriter._tag).toBe('Erasing')
      expect(s.subscriptions).toEqual([])
    }),
  )
})

import { describe, expect, test } from 'vitest'

import {
  BRAND,
  Typewriter,
  interval,
  reverse,
  start,
  step,
  stepSplash,
  visibleLength,
} from './typewriter'
describe('animation du logo', () => {
  test('le nom complet reste lisible plus longtemps que la frappe et l’effacement', () => {
    expect(visibleLength(Typewriter.Idle())).toBe(BRAND.length)
    expect(interval(Typewriter.Idle())).toBeGreaterThan(
      BRAND.length * interval(start()),
    )
    expect(interval(Typewriter.Erasing({ length: 1 }))).toBeLessThan(
      interval(start()),
    )
  })
  test('efface, marque une pause, puis retape le nom sans sauter de lettre à chaque cycle', () => {
    let state: Typewriter = Typewriter.Idle()
    for (let n = 0; n < 3; n++) {
      for (let i = BRAND.length; i > 0; i--) {
        expect(visibleLength(state)).toBe(i)
        state = step(state)
      }
      expect(state._tag).toBe('Empty')
      for (let i = 0; i < BRAND.length; i++) {
        expect(visibleLength(state)).toBe(i)
        state = step(state)
      }
      expect(state).toEqual(Typewriter.Idle())
    }
  })
  test('inverse le sens au clic sans saut de position', () => {
    const click = reverse(Typewriter.Idle())
    expect(click).toEqual(Typewriter.Erasing({ length: BRAND.length - 1 }))
    expect(reverse(Typewriter.Erasing({ length: 9 }))).toEqual(
      Typewriter.Typing({ length: 10 }),
    )
    expect(reverse(Typewriter.Typing({ length: 10 }))).toEqual(
      Typewriter.Erasing({ length: 9 }),
    )
  })
  test('termine l’introduction après une seule frappe', () => {
    let state: Typewriter = start()
    for (let i = 0; i < BRAND.length; i++) {
      expect(visibleLength(state)).toBe(i)
      state = stepSplash(state)
    }
    expect(state._tag).toBe('Holding')
    for (let i = 0; i < 20; i++) {
      expect(visibleLength(state)).toBe(BRAND.length)
      state = stepSplash(state)
    }
    expect(state).toEqual(Typewriter.Idle())
  })
})

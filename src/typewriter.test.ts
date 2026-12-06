import { Array } from 'effect'
import { describe, expect, test } from 'vitest'

import {
  BRAND,
  Typewriter,
  complete,
  isRunning,
  start,
  step,
  visibleLength,
} from './typewriter'

const runSteps = (typewriter: Typewriter, count: number): Typewriter =>
  Array.reduce(
    Array.makeBy(count, () => undefined),
    typewriter,
    current => step(current),
  )

describe('typewriter', () => {
  test('Idle shows the full brand and is not running', () => {
    const idle = Typewriter.Idle()
    expect(visibleLength(idle)).toBe(BRAND.length)
    expect(isRunning(idle)).toBe(false)
    expect(step(idle)).toEqual(idle)
  })

  test('erases the brand down to nothing', () => {
    expect(visibleLength(runSteps(start(), BRAND.length))).toBe(0)
  })

  test('loops: erases, holds, types back to the full brand', () => {
    const lengths = Array.makeBy(200, index =>
      visibleLength(runSteps(start(), index)),
    )
    expect(lengths).toContain(0)
    expect(lengths.slice(BRAND.length + 1)).toContain(BRAND.length)
    expect(Math.max(...lengths)).toBe(BRAND.length)
    expect(Math.min(...lengths)).toBe(0)
  })

  test('complete types forward to the full brand, then goes Idle', () => {
    const completing = complete(Typewriter.Erasing({ length: 3 }))
    expect(isRunning(completing)).toBe(true)
    const settled = runSteps(completing, BRAND.length)
    expect(settled).toEqual(Typewriter.Idle())
    expect(visibleLength(settled)).toBe(BRAND.length)
  })
})

import { describe, expect, it } from 'vitest'

import { point, projection, sampleLand } from './earth'

describe('projection du globe', () => {
  it('fait tourner la carte autour des pôles sans aplatir les méridiens', () => {
    const pole = point(Math.PI / 2, 0)
    const equator = point(0, 0)
    const start = projection(0)
    const quarter = projection(Math.PI / 2)
    expect(start(equator).z).toBeGreaterThan(0)
    expect(quarter(equator).x).toBeCloseTo(1)
    expect(quarter(equator).z).toBeCloseTo(0)
    expect(projection(Math.PI)(equator).z).toBeLessThan(0)
    expect(quarter(pole).x).toBeCloseTo(start(pole).x)
    expect(quarter(pole).y).toBeCloseTo(start(pole).y)
  })

  it('garde les continents sur la sphère et boucle sans rupture', () => {
    const land = sampleLand((u, v) => u >= 0.5 && v < 0.5)
    expect(land.length).toBeGreaterThan(0)
    expect(land.every(p => p.x >= 0 && p.y > 0)).toBe(true)
    const start = projection(0)
    const end = projection(2 * Math.PI)
    for (let i = 0; i < land.length; i += 100) {
      const p = land[i]!
      const { x, y, z } = end(p)
      expect(Math.hypot(x, y, z)).toBeCloseTo(1)
      expect(x).toBeCloseTo(start(p).x)
      expect(y).toBeCloseTo(start(p).y)
      expect(z).toBeCloseTo(start(p).z)
    }
    expect(sampleLand(() => false)).toEqual([])
  })
})

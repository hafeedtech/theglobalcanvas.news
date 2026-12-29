import { describe, expect, it } from 'vitest'

import {
  facing,
  locate,
  middle,
  nearest,
  point,
  projection,
  sampleLand,
} from './earth'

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

  it('place un lieu au centre du globe tourné vers lui et ignore la face cachée', () => {
    const places = [
      { lat: -25, lon: 134 },
      { lat: 46, lon: 2 },
      { lat: -41, lon: 174 },
    ]
    const view = facing(places[0]!)
    const [australia, france, zealand] = locate(places, view)
    expect(australia!.x).toBeCloseTo(0)
    expect(australia!.y).toBeCloseTo(0)
    expect(australia!.z).toBeCloseTo(1)
    expect(france!.z).toBeLessThan(0)
    expect(zealand!.z).toBeGreaterThan(0)
    expect(nearest(places, view, 0.01, -0.01, 0.1)).toBe(0)
    expect(nearest(places, view, zealand!.x, zealand!.y, 0.1)).toBe(2)
    expect(nearest(places, view, france!.x, france!.y, 0.1)).toBe(-1)
    expect(nearest(places, view, 0.5, -0.5, 0.1)).toBe(-1)
  })

  it('montre d’abord le milieu des lieux cités', () => {
    const view = middle([
      { lat: 10, lon: 20 },
      { lat: 30, lon: 60 },
    ])!
    const seen = locate(
      [
        { lat: 10, lon: 20 },
        { lat: 30, lon: 60 },
      ],
      view,
    )
    expect(seen.every(p => p.z > 0.9)).toBe(true)
    expect(seen[0]!.x + seen[1]!.x).toBeCloseTo(0, 1)
    expect(middle([])).toBeUndefined()
    expect(
      middle([
        { lat: 0, lon: 0 },
        { lat: 0, lon: 180 },
      ]),
    ).toBeUndefined()
    expect(Math.abs(middle([{ lat: -81, lon: 0 }])!.latitude)).toBeLessThan(1)
  })
})

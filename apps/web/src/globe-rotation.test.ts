import { describe, expect, it } from 'vitest'

import { initialLatitude } from './earth'
import { rotation } from './globe-rotation'

function globe() {
  const position = { angle: 0, latitude: initialLatitude }
  const spin = rotation(position)
  return { position, spin }
}

describe('rotation du globe', () => {
  it('suit le même geste relatif dans les deux sens quelle que soit la taille', () => {
    const paper = globe()
    const intro = globe()
    paper.spin.drag(60, -35, 40, 200)
    intro.spin.drag(150, -87.5, 40, 500)
    expect(paper.position.angle).toBeGreaterThan(0)
    expect(paper.position.latitude).toBeLessThan(initialLatitude)
    expect(paper.position.angle).toBeCloseTo(intro.position.angle)
    expect(paper.position.latitude).toBeCloseTo(intro.position.latitude)
    paper.spin.drag(-60, 35, 15, 200)
    expect(paper.position.angle).toBeCloseTo(0)
    expect(paper.position.latitude).toBeCloseTo(initialLatitude)
  })

  it('permet plusieurs tours et limite l’inclinaison aux deux pôles', () => {
    const { spin, position } = globe()
    spin.tick(36_000)
    expect(position.angle).toBeCloseTo(Math.PI)
    spin.tick(36_000)
    expect(Math.cos(position.angle)).toBeCloseTo(1)
    spin.drag(4000, 1000, 20, 200)
    expect(Math.abs(position.angle)).toBeLessThan(2 * Math.PI)
    expect(position.latitude).toBe(Math.PI / 2)
    spin.drag(-4000, -2000, 20, 200)
    expect(position.latitude).toBe(-Math.PI / 2)
    spin.step(0, 1)
    expect(position.latitude).toBeCloseTo(-Math.PI / 2 + Math.PI / 12)
  })

  it('freine le lancer à la même vitesse à 60 et 120 Hz', () => {
    const after = (hz: number, idle: number) => {
      const { spin, position } = globe()
      spin.stop()
      spin.drag(40, 10, 5, 200)
      spin.release(idle)
      const start = { ...position }
      for (let i = 0; i < hz; i++) spin.tick(1000 / hz)
      return {
        x: position.angle - start.angle,
        y: position.latitude - start.latitude,
      }
    }
    const fast = after(60, 0)
    const slow = after(60, 400)
    const highRate = after(120, 0)
    expect(fast.x).toBeCloseTo(highRate.x, 10)
    expect(fast.y).toBeCloseTo(highRate.y, 10)
    expect(fast.x).toBeGreaterThan(slow.x)
    expect(fast.y).toBeGreaterThan(slow.y)
    expect(Math.hypot(fast.x, fast.y)).toBeLessThan(1.13)
    expect(slow.x).toBeLessThan(0.1)
    expect(slow.y).toBeCloseTo(0, 4)
  })

  it('rejoint un lieu par le chemin le plus court puis le garde en vue', () => {
    const { spin, position } = globe()
    position.angle = 3
    const place = { angle: -3, latitude: -0.4 }
    spin.face(place)
    spin.tick(16)
    // From 3 to -3 radians, the short way passes through pi.
    expect(position.angle).toBeGreaterThan(3)
    for (let i = 0; i < 240; i++) spin.tick(16)
    expect(Math.cos(position.angle - place.angle)).toBeCloseTo(1)
    expect(position.latitude).toBeCloseTo(place.latitude)
    const held = { ...position }
    spin.tick(5000)
    expect(position).toEqual(held)
    spin.free()
    spin.tick(5000)
    expect(position.angle).not.toBe(held.angle)
    expect(position.latitude).toBeCloseTo(held.latitude)
  })

  it('rejoint un lieu sans animation et laisse le lecteur reprendre la main', () => {
    const { spin, position } = globe()
    spin.face({ angle: 1, latitude: 2 }, true)
    expect(position).toEqual({ angle: 1, latitude: Math.PI / 2 })
    spin.face({ angle: -1, latitude: 0 })
    spin.stop()
    spin.tick(16)
    expect(position.angle).toBeLessThan(1)
    spin.settle()
    expect(position).toEqual({ angle: -1, latitude: 0 })
    spin.face({ angle: 2, latitude: 0 })
    spin.drag(20, 0, 16, 200)
    const dragged = position.angle
    spin.release(400)
    for (let i = 0; i < 120; i++) spin.tick(16)
    // The gesture cancels the turn, and nothing drifts while a place is chosen.
    expect(position.angle).toBeCloseTo(dragged, 1)
    spin.face({ angle: 2, latitude: 0 })
    spin.step(1, 0)
    const stepped = position.angle
    spin.tick(1000)
    expect(position.angle).toBe(stepped)
  })
})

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
})

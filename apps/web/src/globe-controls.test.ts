import { expect, it, onTestFinished, vi } from 'vitest'

import { controls } from './globe-controls'
import { rotation } from './globe-rotation'

function setup(paper = true, pick?: (x: number, y: number) => boolean) {
  const button = document.createElement('button')
  const node = document.createElement('canvas')
  button.append(node)
  document.body.append(button)
  let captured: number | undefined
  node.getBoundingClientRect = () => new DOMRect(0, 0, 200, 200)
  node.setPointerCapture = id => {
    captured = id
  }
  node.hasPointerCapture = id => captured === id
  node.releasePointerCapture = () => {
    captured = undefined
  }

  const position = { angle: 0, latitude: 0 }
  const hold = vi.fn()
  const redraw = vi.fn()
  const input = controls(node, paper, rotation(position), hold, redraw, pick)
  const pointer = (
    type: string,
    x: number,
    y: number,
    pointerType = 'mouse',
    id = 1,
  ) =>
    node.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        isPrimary: id === 1,
        pointerId: id,
        button: 0,
        pointerType,
        clientX: x,
        clientY: y,
      }),
    )
  const click = (clientX: number) =>
    node.dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        detail: 1,
        clientX,
      }),
    )
  onTestFinished(() => {
    input.destroy()
    button.remove()
  })
  return { button, node, hold, redraw, position, pointer, click, input }
}

it('garde la prise hors du globe et ignore le clic qui suit le déplacement', () => {
  const { node, hold, redraw, pointer, click, position } = setup()
  pointer('pointerdown', 100, 100)
  expect(node.hasPointerCapture(1)).toBe(true)
  pointer('pointermove', 102, 101)
  pointer('pointermove', 90, 90, 'mouse', 2)
  expect(redraw).not.toHaveBeenCalled()
  pointer('pointermove', 260, 120)
  expect(position.angle).toBeGreaterThan(0)
  expect(position.latitude).toBeGreaterThan(0)
  pointer('pointerup', 260, 120)
  expect(hold.mock.calls).toEqual([[true], [false]])
  expect(node.hasPointerCapture(1)).toBe(false)
  expect(click(260)).toBe(false)
  expect(redraw).toHaveBeenCalledTimes(1)
})

it('laisse défiler la une verticalement et libère les gestes interrompus', () => {
  const { node, redraw, hold, pointer, input } = setup()
  pointer('pointerdown', 100, 100, 'touch')
  pointer('pointermove', 103, 70, 'touch')
  pointer('pointercancel', 103, 70, 'touch')
  expect(redraw).not.toHaveBeenCalled()
  pointer('pointerdown', 100, 100, 'touch')
  pointer('pointermove', 120, 103, 'touch')
  expect(redraw).toHaveBeenCalledTimes(1)
  window.dispatchEvent(new Event('blur'))
  expect(node.hasPointerCapture(1)).toBe(false)
  expect(hold.mock.calls).toEqual([[true], [false], [true], [false]])
  pointer('pointerdown', 100, 100)
  input.destroy()
  expect(node.hasPointerCapture(1)).toBe(false)
  pointer('pointermove', 160, 100)
  expect(redraw).toHaveBeenCalledTimes(1)
})

it('tourne au clic et aux flèches sans intercepter les raccourcis du navigateur', () => {
  const { button, click, position } = setup()
  const key = (key: string, altKey = false) =>
    button.dispatchEvent(
      new KeyboardEvent('keydown', { key, altKey, cancelable: true }),
    )
  click(40)
  expect(position.angle).toBeLessThan(0)
  button.click()
  expect(position.angle).toBeCloseTo(0)
  expect(key('ArrowRight', true)).toBe(true)
  expect(position.angle).toBeCloseTo(0)
  expect(key('ArrowUp')).toBe(false)
  expect(position.latitude).toBeLessThan(0)
  expect(key('ArrowDown')).toBe(false)
  expect(position.latitude).toBeCloseTo(0)
})

it('distingue un glissement du geste pour passer l’introduction', () => {
  const { button, pointer, click, position } = setup(false)
  const skip = vi.fn()
  button.addEventListener('click', skip, true)
  pointer('pointerdown', 100, 100, 'touch')
  pointer('pointerup', 100, 160, 'touch')
  expect(position.latitude).toBeGreaterThan(0)
  click(100)
  expect(skip).not.toHaveBeenCalled()
  button.click()
  expect(skip).toHaveBeenCalledTimes(1)
  pointer('pointerdown', 100, 100, 'touch')
  pointer('pointerup', 101, 100, 'touch')
  click(101)
  expect(skip).toHaveBeenCalledTimes(2)
})

it('choisit le lieu touché sans tourner le globe ni gêner le clavier', () => {
  const pick = vi.fn((x: number) => x > 100)
  const { button, pointer, click, position } = setup(true, pick)
  click(150)
  expect(pick).toHaveBeenCalledWith(150, 0)
  expect(position.angle).toBe(0)
  click(40)
  expect(position.angle).toBeLessThan(0)
  const turned = position.angle
  // A drag that ends on a place only turns the globe.
  pointer('pointerdown', 100, 100)
  pointer('pointermove', 150, 100)
  pointer('pointerup', 150, 100)
  expect(click(150)).toBe(false)
  expect(pick).toHaveBeenCalledTimes(2)
  const dragged = position.angle
  expect(dragged).toBeGreaterThan(turned)
  button.click()
  expect(pick).toHaveBeenCalledTimes(2)
  expect(position.angle).toBeGreaterThan(dragged)
})

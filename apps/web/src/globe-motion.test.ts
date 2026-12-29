import { expect, it, onTestFinished, vi } from 'vitest'

import type { Signal } from './globe'
import { attach } from './globe-motion'

// Frames are run by hand: one call to `frames` is one frame of the browser.
const loop = vi.hoisted(() => {
  const jobs = new Map<(data: { delta: number }) => void, boolean>()
  return {
    jobs,
    run(count = 1, delta = 16) {
      for (let i = 0; i < count; i++)
        for (const [job, keep] of Array.from(jobs)) {
          if (!keep) jobs.delete(job)
          job({ delta })
        }
    },
  }
})
vi.mock('motion', () => ({
  frame: {
    render: (job: (data: { delta: number }) => void, keep = false) =>
      loop.jobs.set(job, keep),
  },
  cancelFrame: (job: (data: { delta: number }) => void) =>
    loop.jobs.delete(job),
}))

const places = [
  { name: 'Chine', lat: 35, lon: 105 },
  { name: 'France', lat: 46, lon: 2 },
]
function setup() {
  const button = document.createElement('button')
  const node = document.createElement('canvas')
  button.append(node)
  document.body.append(button)
  node.getBoundingClientRect = () => new DOMRect(0, 0, 200, 200)
  let captured: number | undefined
  node.setPointerCapture = id => {
    captured = id
  }
  node.hasPointerCapture = id => captured === id
  node.releasePointerCapture = () => {
    captured = undefined
  }
  // Each paint of the globe starts by clearing the canvas.
  const clear = vi.fn()
  // Only the calls that clear the canvas are counted. The others do nothing.
  const blank: CanvasRenderingContext2D = Object.assign(Object.create(null), {
    canvas: node,
    clearRect: clear,
  })
  const ctx = new Proxy(blank, {
    get: (target, key) => Reflect.get(target, key) ?? (() => {}),
  })
  const signals: Signal[] = []
  const scene = (selected: number) =>
    ({ surface: 'map', still: false, places, selected }) as const
  const player = attach(ctx, scene(-1), signal => signals.push(signal))
  const pointer = (type: string, x: number, y: number) =>
    node.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        isPrimary: true,
        pointerId: 1,
        button: 0,
        pointerType: 'mouse',
        clientX: x,
        clientY: y,
      }),
    )
  const click = (x: number, y: number) =>
    node.dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        detail: 1,
        clientX: x,
        clientY: y,
      }),
    )
  onTestFinished(() => {
    player.destroy()
    button.remove()
    loop.jobs.clear()
  })
  return { button, node, clear, signals, scene, player, pointer, click }
}
// Paint the pending frames, then count the paints of the frames that follow.
function paintsAfter(clear: ReturnType<typeof vi.fn>, frames: number) {
  loop.run()
  clear.mockClear()
  loop.run(frames)
  return clear.mock.calls.length
}

it('repeint le globe tourné au clavier ou au clic pendant qu’un lieu est choisi', () => {
  const { button, clear, signals, scene, player, click } = setup()
  player.update(scene(-1))
  expect(paintsAfter(clear, 3)).toBe(3)
  // The globe turns to the chosen place, then has nothing new to draw.
  player.update(scene(0))
  loop.run(400)
  expect(paintsAfter(clear, 5)).toBe(0)
  click(100, 100)
  expect(signals).toEqual([{ picked: 0 }])
  expect(paintsAfter(clear, 5)).toBe(0)
  clear.mockClear()
  button.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'ArrowRight', cancelable: true }),
  )
  loop.run(3)
  expect(clear).toHaveBeenCalledTimes(1)
  // The place is no longer under the centre, on the canvas or for a tap.
  click(100, 100)
  expect(signals).toHaveLength(1)
  clear.mockClear()
  loop.run(3)
  expect(clear).toHaveBeenCalledTimes(1)
  // Released, the globe drifts again.
  player.update(scene(-1))
  expect(paintsAfter(clear, 3)).toBe(3)
})

it('nomme le lieu survolé, sauf pendant que le lecteur fait tourner le globe', () => {
  const { node, scene, player, pointer } = setup()
  player.update(scene(0))
  loop.run(400)
  pointer('pointermove', 100, 100)
  expect(node.title).toBe('Chine')
  expect(node.classList.contains('on-place')).toBe(true)
  pointer('pointermove', 30, 30)
  expect(node.hasAttribute('title')).toBe(false)
  expect(node.classList.contains('on-place')).toBe(false)
  // The place follows the pointer during a drag, without its name.
  pointer('pointermove', 100, 100)
  pointer('pointerdown', 100, 100)
  pointer('pointermove', 131, 100)
  expect('dragging' in node.dataset).toBe(true)
  expect(node.hasAttribute('title')).toBe(false)
  expect(node.classList.contains('on-place')).toBe(false)
  pointer('pointerup', 131, 100)
})

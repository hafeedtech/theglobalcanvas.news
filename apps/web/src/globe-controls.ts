import type { rotation } from './globe-rotation'

type Press = {
  id: number
  x: number
  y: number
  time: number
  width: number
}

// Both surfaces have a real button. A tap activates it. A drag belongs
// exclusively to the globe, even when the pointer leaves its bounds.
export function controls(
  node: HTMLCanvasElement,
  paper: boolean,
  spin: ReturnType<typeof rotation>,
  hold: (held: boolean) => void,
  redraw: () => void,
  // On a map, a tap on a place chooses it instead of turning the globe.
  pick?: (x: number, y: number) => boolean,
) {
  const button = node.closest('button')!
  const events = new AbortController()
  const { signal } = events
  let press: Press | undefined
  let dragged = false
  const down = (e: PointerEvent) => {
    if (press || !e.isPrimary || e.button !== 0) return
    dragged = false
    if (e.target !== node) return
    const width = node.getBoundingClientRect().width
    if (!width) return
    try {
      node.setPointerCapture(e.pointerId)
    } catch {
      return
    }
    press = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      time: e.timeStamp,
      width,
    }
    node.dataset.dragging = ''
    spin.stop()
    hold(true)
  }
  const move = (e: PointerEvent) => {
    if (!press || press.id !== e.pointerId) return
    const dx = e.clientX - press.x
    const dy = e.clientY - press.y
    if (!dragged) {
      const touch = e.pointerType === 'touch'
      if (Math.hypot(dx, dy) < (touch ? 7 : 4)) return
      // The browser may dispatch a move before it claims a vertical scroll.
      if (touch && paper && Math.abs(dy) > Math.abs(dx)) return
      dragged = true
    }
    if (!dx && !dy) return
    spin.drag(dx, dy, e.timeStamp - press.time, press.width)
    press.x = e.clientX
    press.y = e.clientY
    press.time = e.timeStamp
    redraw()
  }
  const end = (e?: PointerEvent) => {
    if (!press || (e && press.id !== e.pointerId)) return
    if (e?.type === 'pointerup') {
      move(e)
      spin.release(e.timeStamp - press.time)
    } else spin.stop()
    const { id } = press
    press = undefined
    delete node.dataset.dragging
    if (node.hasPointerCapture(id)) node.releasePointerCapture(id)
    hold(false)
  }
  const cancel = () => {
    end()
    spin.stop()
  }
  const click = (e: MouseEvent) => {
    if (!e.composedPath().includes(button)) return
    if (dragged && e.detail > 0) {
      e.preventDefault()
      e.stopPropagation()
      return
    }
    if (!paper || press) return
    if (e.detail && pick?.(e.clientX, e.clientY)) return
    const box = node.getBoundingClientRect()
    spin.step(e.detail && e.clientX < box.left + box.width / 2 ? -1 : 1, 0)
    redraw()
  }
  const key = (e: KeyboardEvent) => {
    if (press || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return
    const x = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
    const y = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0
    if (!x && !y) return
    e.preventDefault()
    spin.step(x, y)
    redraw()
  }
  button.addEventListener('pointerdown', down, { signal })
  node.addEventListener('pointermove', move, { signal })
  node.addEventListener('pointerup', end, { signal })
  node.addEventListener('pointercancel', end, { signal })
  node.addEventListener('lostpointercapture', end, { signal })
  if (paper) {
    button.addEventListener('click', click, { signal })
    button.addEventListener('keydown', key, { signal })
  } else {
    // Effect UI delegates the skip button's clicks in the root capture
    // phase. Discard only the pointer click following a drag on this button.
    node.ownerDocument.addEventListener('click', click, {
      capture: true,
      signal,
    })
  }
  window.addEventListener('blur', cancel, { signal })
  return {
    cancel,
    destroy() {
      events.abort()
      delete node.dataset.dragging
      if (press && node.hasPointerCapture(press.id))
        node.releasePointerCapture(press.id)
    },
  }
}

export type SectionMove = { id: number; target: number }

type Selection = {
  rows: HTMLElement[]
  button: HTMLButtonElement
  from: number
  to: number
}
type Press = {
  id: number
  button: HTMLButtonElement
  dragging: boolean
  start: number
  offset: number
  x: number
  y: number
}

export function attach(root: HTMLElement, commit: (move: SectionMove) => void) {
  const list = root.querySelector('ol')!
  const status = root.querySelector<HTMLElement>('[role=status]')!
  const events = new AbortController()
  const options = { signal: events.signal }
  let selection: Selection | undefined
  let press: Press | undefined
  let ignorePointerClick = false
  let frame = 0

  const handle = (event: Event) => {
    if (!(event.target instanceof Element)) return
    const el = event.target.closest<HTMLButtonElement>('.section-handle')
    return el && !el.disabled && list.contains(el) ? el : undefined
  }
  const rank = ({ rows, from, to }: Selection) => {
    status.textContent =
      rows[from]!.querySelector('.name')!.textContent +
      ' · ' +
      rows[to]!.dataset.rank
  }
  const clear = () => {
    if (!selection) return
    const { rows, button } = selection
    selection = undefined
    delete root.dataset.sorting
    button.setAttribute('aria-pressed', 'false')
    for (const row of rows) row.style.removeProperty('transform')
  }
  const select = (button: HTMLButtonElement) => {
    clear()
    const rows = Array.from(list.querySelectorAll('li'))
    const from = rows.indexOf(button.closest('li')!)
    selection = { rows, button, from, to: from }
    root.dataset.sorting = press ? 'drag' : 'pick'
    button.setAttribute('aria-pressed', 'true')
    rank(selection)
    return selection
  }
  const drop = (to: number) => {
    if (!selection) return
    const { rows, from } = selection
    rank({ ...selection, to })
    clear()
    if (from !== to)
      commit({
        id: Number(rows[from]!.dataset.sectionId),
        target: Number(rows[to]!.dataset.sectionId),
      })
  }

  // Offsets are measured in the original list. Transforms move neighbours
  // out of the way without disturbing hit testing, even for wrapped labels.
  const preview = (item: Selection, to: number, top?: number) => {
    const { rows, from } = item
    const row = rows[from]!
    const target = rows[to]!
    const height = row.offsetHeight
    if (to !== item.to) {
      item.to = to
      rows.forEach((other, index) => {
        if (index === from) return
        const shift =
          index > from && index <= to
            ? -height
            : index < from && index >= to
              ? height
              : 0
        other.style.transform = 'translateY(' + shift + 'px)'
      })
      rank(item)
    }
    const position =
      top ?? target.offsetTop + (to > from ? target.offsetHeight - height : 0)
    row.style.transform = 'translateY(' + (position - row.offsetTop) + 'px)'
  }
  const follow = () => {
    if (!press?.dragging || !selection) return
    const { rows, from } = selection
    const bounds = list.getBoundingClientRect()
    const height = rows[from]!.offsetHeight
    const y = press.y - bounds.top
    const top = Math.max(0, Math.min(y - press.offset, bounds.height - height))
    // A tall row can be more than twice the height of its neighbour. Its
    // centre cannot reach a short end slot, but the pointer always can.
    const index = rows.findIndex(row => row.offsetTop + row.offsetHeight > y)
    preview(selection, index < 0 ? rows.length - 1 : index, top)
    // Continue scrolling at the viewport edge while the pointer is still.
    if (frame || press.x < bounds.left || press.x > bounds.right) return
    const edge = 56
    // Stop at the list boundary. Overshooting even a few pixels can put
    // a stationary finger outside the last row and cancel a valid drop.
    const scrollStep = (distance: number, remaining: number) =>
      distance > 0 && remaining > 0
        ? Math.min(16, Math.ceil(distance / 3), Math.ceil(remaining))
        : 0
    const dy =
      scrollStep(
        press.y - window.innerHeight + edge,
        bounds.bottom - window.innerHeight,
      ) - scrollStep(edge - press.y, -bounds.top)
    if (dy)
      frame = requestAnimationFrame(() => {
        frame = 0
        const before = window.scrollY
        window.scrollBy(0, dy)
        if (before !== window.scrollY) follow()
      })
  }
  const release = () => {
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    const held = press
    press = undefined
    if (held?.button.hasPointerCapture?.(held.id))
      held.button.releasePointerCapture(held.id)
  }
  const cancel = () => {
    release()
    clear()
    status.textContent = ''
  }
  const down = (e: PointerEvent) => {
    if (press || !e.isPrimary || e.button !== 0) return
    ignorePointerClick = false
    const button = handle(e)
    if (!button) return cancel()
    // On touchscreens leave the label available for native page scrolling.
    if (
      e.pointerType === 'touch' &&
      !(e.target instanceof Element && e.target.closest('.section-grip'))
    )
      return
    try {
      button.setPointerCapture?.(e.pointerId)
    } catch {
      return
    }
    const offset = e.clientY - button.closest('li')!.getBoundingClientRect().top
    // Capture can produce a click even after Escape or a release outside.
    // Only a completed tap on this button should activate two-tap sorting.
    ignorePointerClick = true
    press = {
      id: e.pointerId,
      button,
      dragging: false,
      offset,
      start: e.clientY,
      x: e.clientX,
      y: e.clientY,
    }
  }
  const move = (e: PointerEvent) => {
    if (!press || press.id !== e.pointerId) return
    if (!press.dragging) {
      if (
        Math.abs(e.clientY - press.start) < (e.pointerType === 'touch' ? 7 : 4)
      )
        return
      press.dragging = true
      select(press.button)
    }
    press.x = e.clientX
    press.y = e.clientY
    follow()
  }
  const up = (e: PointerEvent) => {
    if (press?.id !== e.pointerId) return
    const box = (press.dragging ? list : press.button).getBoundingClientRect()
    if (
      e.clientX < box.left ||
      e.clientX > box.right ||
      e.clientY < box.top ||
      e.clientY > box.bottom
    )
      return cancel()
    if (!press.dragging) ignorePointerClick = false
    else if (selection) {
      move(e)
      drop(selection.to)
    }
    release()
  }
  const interrupted = (e: PointerEvent) => {
    if (press?.id === e.pointerId) cancel()
  }

  // The same button supports two taps, or Space, arrows and Enter.
  list.addEventListener(
    'click',
    e => {
      const button = handle(e)
      if (!button || (ignorePointerClick && e.detail > 0)) return
      if (!selection) select(button)
      else
        drop(
          button === selection.button
            ? selection.to
            : selection.rows.indexOf(button.closest('li')!),
        )
    },
    options,
  )
  document.addEventListener(
    'keydown',
    e => {
      if (e.key === 'Escape' || e.key === 'Tab') {
        const held = !press && selection?.button
        cancel()
        if (held && e.key === 'Escape' && held === document.activeElement)
          held.scrollIntoView({ block: 'nearest', behavior: 'instant' })
        return
      }
      const button = handle(e)
      if (
        !button ||
        press ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.isComposing
      )
        return
      if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) return
      e.preventDefault()
      const item = selection ?? select(button)
      const last = item.rows.length - 1
      const to =
        e.key === 'Home'
          ? 0
          : e.key === 'End'
            ? last
            : Math.max(
                0,
                Math.min(last, item.to + (e.key === 'ArrowDown' ? 1 : -1)),
              )
      preview(item, to)
      button.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    },
    options,
  )
  document.addEventListener('pointerdown', down, options)
  window.addEventListener('pointermove', move, options)
  window.addEventListener('pointerup', up, options)
  window.addEventListener('pointercancel', interrupted, options)
  list.addEventListener('lostpointercapture', interrupted, options)
  window.addEventListener('blur', cancel, options)
  window.addEventListener('resize', cancel, options)
  return () => {
    events.abort()
    cancel()
  }
}

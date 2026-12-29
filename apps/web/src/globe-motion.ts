import { cancelFrame, frame } from 'motion'
import { animate } from 'motion/mini'

import {
  type Inks,
  type Land,
  type Orientation,
  type Place,
  drawEarth,
  drawPlaces,
  facing,
  initialLatitude,
  middle,
  nearest,
  radiusRatio,
  sampleLand,
} from './earth'
import type { Scene, Signal } from './globe'
import { controls } from './globe-controls'
import { rotation } from './globe-rotation'

// Keep the last orientation between mounts. No clock runs without a canvas.
type Globe = {
  orientation: Orientation
  land: Land
  paper?: { visible: boolean; draw: () => void }
  departure?: { rect: DOMRect; opacity: number; time: number }
}
const globes = new WeakMap<Document, Globe>()
function globeFor(doc: Document) {
  const cached = globes.get(doc)
  if (cached) return cached
  const globe: Globe = {
    orientation: { angle: -Math.PI / 9, latitude: initialLatitude },
    land: [],
  }
  globes.set(doc, globe)
  return globe
}

// Sample the paper's local equirectangular map once. Keep only the points
// on land, not an image or a second copy of the cartography.
function continents(image: HTMLImageElement): Land {
  const map = image.ownerDocument.createElement('canvas')
  map.width = 720
  map.height = 360
  const ctx = map.getContext('2d')
  if (!ctx) return []
  ctx.drawImage(image, 0, 0, map.width, map.height)
  const { data } = ctx.getImageData(0, 0, map.width, map.height)
  return sampleLand((u, v) => {
    const x = Math.floor(u * map.width)
    const y = Math.floor(v * map.height)
    return data[(y * map.width + x) * 4 + 3]! > 127
  })
}

// The destination is measured from the real layout, including RTL and the
// narrow screen layout where the globe sits above the headline.
function arrive(node: HTMLCanvasElement, globe: Globe) {
  const from = globe.departure
  delete globe.departure
  if (!from || performance.now() - from.time > 500 || !node.animate) return
  const to = node.getBoundingClientRect()
  if (!to.width || !from.rect.width) return
  const x = from.rect.left - to.left + (from.rect.width - to.width) / 2
  const y = from.rect.top - to.top + (from.rect.height - to.height) / 2
  const scale = from.rect.width / to.width
  const duration = 0.8
  return animate(
    node,
    {
      transform: [
        `translate(${x}px, ${y}px) scale(${scale})`,
        'translate(0px, 0px) scale(1)',
      ],
      // Keep the map in the background while it crosses the copy.
      opacity: [from.opacity, from.opacity, 1],
    },
    {
      transform: { duration, ease: [0.24, 0.76, 0.28, 1] },
      opacity: { duration, times: [0, 0.32, 1], ease: 'easeInOut' },
    },
  )
}

const same = (a: Place | undefined, b: Place | undefined) =>
  a?.lat === b?.lat && a?.lon === b?.lon

// The marks contrast with the land, which is drawn in the accent colour.
function inks(node: HTMLCanvasElement): Inks {
  const style = getComputedStyle(node)
  const accent = style.color
  return {
    accent,
    ink: style.getPropertyValue('--ink').trim() || accent,
    ground: style.getPropertyValue('--soft').trim() || 'transparent',
  }
}

export function attach(
  ctx: CanvasRenderingContext2D,
  initial: Scene,
  report: (signal: Signal) => void,
) {
  const node = ctx.canvas
  const doc = node.ownerDocument
  const globe = globeFor(doc)
  const paper = initial.surface === 'paper'
  // A map turns on its own, so that it can face a place while the globe of
  // the first page keeps drifting. Both follow the reader's gestures.
  let atlas = initial.surface === 'map' ? initial : undefined
  const map = !!atlas
  const focus = () => atlas?.places[atlas.selected]
  const orientation = atlas
    ? ((focus() ? facing(focus()!) : middle(atlas.places)) ?? {
        ...globe.orientation,
      })
    : globe.orientation
  const spin = rotation(orientation)
  if (focus()) spin.face(orientation, true)
  let colors = inks(node)
  let still = initial.still
  let visible = true
  let running = false
  let held = false
  // The size of a CSS pixel, in globe radii.
  const pixel = () => 1 / (node.clientWidth * radiusRatio || 1)
  // What the canvas shows. The keyboard and a tap turn the globe between two
  // frames, so a frame compares with this and not with its own movement.
  let shown = { angle: NaN, latitude: NaN }
  const draw = () => {
    shown = { ...orientation }
    drawEarth(ctx, globe.land, orientation, colors.accent)
    if (atlas)
      drawPlaces(
        ctx,
        atlas.places,
        orientation,
        atlas.selected,
        pixel(),
        colors,
      )
  }
  const tick = ({ delta }: { delta: number }) => {
    if (!running) return
    spin.tick(delta)
    // A globe that faces a place has nothing new to draw.
    if (
      shown.angle !== orientation.angle ||
      shown.latitude !== orientation.latitude
    )
      draw()
  }
  // The place under a point of the window, with room for a fingertip.
  const placeAt = (x: number, y: number) => {
    if (!atlas) return -1
    const box = node.getBoundingClientRect()
    const radius = box.width * radiusRatio
    if (!radius) return -1
    return nearest(
      atlas.places,
      orientation,
      (x - box.left - box.width / 2) / radius,
      (y - box.top - box.height / 2) / radius,
      14 / radius,
    )
  }
  const sync = () => {
    const play = !still && !held && visible && !doc.hidden
    if (play === running) return
    running = play
    if (running) {
      cancelFrame(draw)
      frame.render(tick, true)
    } else cancelFrame(tick)
  }
  const resize = () => {
    const size = Math.min(
      1600,
      Math.round(node.clientWidth * Math.max(1.5, window.devicePixelRatio)),
    )
    if (!size || (node.width === size && node.height === size)) return
    node.width = node.height = size
    draw()
  }
  resize()
  let arrival: ReturnType<typeof arrive>
  if (paper) globe.paper = { visible: true, draw }
  const input = controls(
    node,
    paper || map,
    spin,
    active => {
      held = active
      if (still) spin.stop()
      // Keep the globe under the pointer if caught on its way to the paper.
      if (held && arrival?.state === 'running') arrival.pause()
      if (!held && !still && arrival?.state === 'paused') arrival.play()
      sync()
      if (!paper && !map) report({ held: active })
    },
    () => {
      if (!running) frame.render(draw)
    },
    map
      ? (x, y) => {
          const picked = placeAt(x, y)
          if (picked >= 0) report({ picked })
          return picked >= 0
        }
      : undefined,
  )
  // Name the place under the pointer, as the pins of a flat map would.
  const hover = (e: PointerEvent) => {
    const name =
      e.pointerType === 'mouse' && !('dragging' in node.dataset)
        ? atlas?.places[placeAt(e.clientX, e.clientY)]?.name
        : undefined
    if (name === (node.title || undefined)) return
    if (name) node.title = name
    else node.removeAttribute('title')
    node.classList.toggle('on-place', !!name)
  }
  if (map) node.addEventListener('pointermove', hover)
  const visibilityChanged = () => {
    if (!visible || doc.hidden) input.cancel()
    sync()
  }
  const image = doc.createElement('img')
  if (!globe.land.length) {
    image.onload = () => {
      try {
        // Another globe of the page may have read the map in the meantime.
        if (!globe.land.length) globe.land = continents(image)
      } catch {
        // Browsers that block canvas reads can still show the moving grid.
        return
      }
      draw()
    }
    image.src = '/world.svg'
  }
  const sizes = new ResizeObserver(resize)
  const visibility = new IntersectionObserver(
    entries => {
      const entry = entries.at(-1)
      if (!entry || !node.isConnected) return
      visible = entry.isIntersecting
      if (paper && globe.paper)
        globe.paper.visible = entry.intersectionRatio >= 0.9
      visibilityChanged()
    },
    { threshold: [0, 0.9] },
  )
  sizes.observe(node)
  visibility.observe(node)
  doc.addEventListener('visibilitychange', visibilityChanged)
  return {
    update(display: Scene) {
      const paused = !still && display.still
      still = display.still
      if (paused) {
        spin.settle()
        input.cancel()
        arrival?.cancel()
      }
      colors = inks(node)
      if (display.surface === 'map') {
        // Every render sends the places again. Only turn for a new choice,
        // so the reader keeps the view they dragged the globe to.
        const before = focus()
        atlas = display
        const chosen = focus()
        if (!same(before, chosen)) {
          if (chosen) spin.face(facing(chosen), still)
          else spin.free()
        }
      }
      // On replay the paper is already mounted, possibly far above the
      // reader. Only fly to a visible destination; never move the page.
      if (
        display.surface === 'handoff' &&
        !still &&
        globe.paper?.visible !== false
      ) {
        node.dataset.handoff = ''
        globe.departure = {
          rect: node.getBoundingClientRect(),
          opacity: Number(getComputedStyle(node).opacity),
          time: performance.now(),
        }
      } else if (!paper && !map) {
        delete node.dataset.handoff
        delete globe.departure
      }
      if (display.surface === 'paper' && !still && globe.departure) {
        arrival = arrive(node, globe)
      }
      draw()
      sync()
    },
    destroy() {
      // The paper stays mounted underneath a replay. When already paused,
      // its display props do not change, so redraw its new orientation once.
      if (paper) delete globe.paper
      else if (still && !map) globe.paper?.draw()
      still = true
      running = false
      input.destroy()
      node.removeEventListener('pointermove', hover)
      image.onload = null
      arrival?.cancel()
      cancelFrame(tick)
      cancelFrame(draw)
      sizes.disconnect()
      visibility.disconnect()
      doc.removeEventListener('visibilitychange', visibilityChanged)
    },
  }
}

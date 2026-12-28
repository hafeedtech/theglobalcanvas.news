import { type Orientation, radiusRatio } from './earth'

const turn = Math.PI * 2
const drift = turn / 72_000
const friction = 260
const pole = Math.PI / 2
const clamp = (value: number, limit: number) =>
  Math.max(-limit, Math.min(limit, value))

// Coordinates are in CSS pixels and time in milliseconds. Use the displayed
// radius so a gesture covers the same arc on a small or high-DPI screen.
export function rotation(orientation: Orientation) {
  let vx = drift
  let vy = 0
  const rotate = (x: number, y: number) => {
    orientation.angle = (orientation.angle + x) % turn
    orientation.latitude = clamp(orientation.latitude + y, pole)
  }
  return {
    stop() {
      vx = vy = 0
    },
    drag(dx: number, dy: number, elapsed: number, width: number) {
      const radius = width * radiusRatio
      if (radius <= 0) return
      const x = dx / radius
      const y = dy / radius
      rotate(x, y)
      const dt = Math.max(elapsed, 1)
      const weight = 1 - Math.exp(-dt / 45)
      vx += (x / dt - vx) * weight
      vy += (y / dt - vy) * weight
    },
    release(idle: number) {
      // Holding a point still before letting go should stop a flick.
      const speed = Math.hypot(vx, vy)
      const gain =
        Math.exp(-Math.max(0, idle) / 42) * (speed > 0.004 ? 0.004 / speed : 1)
      vx *= gain
      vy *= gain
    },
    step(x: number, y: number) {
      vx = vy = 0
      rotate((x * turn) / 24, (y * turn) / 24)
    },
    tick(delta: number) {
      // Integrate the decay exactly so 60 Hz and 120 Hz settle identically.
      const decay = Math.exp(-delta / friction)
      const travel = friction * (1 - decay)
      rotate(drift * delta + (vx - drift) * travel, vy * travel)
      vx = drift + (vx - drift) * decay
      vy *= decay
    },
  }
}

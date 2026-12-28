// Orthographic view of the same Natural Earth map used in the paper.
// The grid and the halftone dots are fixed to the sphere, in radians.
const degree = Math.PI / 180
const turn = Math.PI * 2
const rows = 112
const step = Math.PI / rows
export const initialLatitude = 17 * degree
export const radiusRatio = 0.475
export type Orientation = { angle: number; latitude: number }

type Point = { x: number; y: number; z: number }
export type Land = readonly Point[]
const inFront = (p: Point) => p.z >= 0

export function point(latitude: number, longitude: number): Point {
  const radius = Math.cos(latitude)
  return {
    x: radius * Math.sin(longitude),
    y: Math.sin(latitude),
    z: radius * Math.cos(longitude),
  }
}

// Each parallel has its own circumference. Fewer samples towards the poles
// keep the spacing even on the surface, before foreshortening.
export function sampleLand(contains: (u: number, v: number) => boolean): Land {
  const land: Point[] = []
  for (let row = 0; row < rows; row++) {
    const v = (row + 0.5) / rows
    const latitude = (0.5 - v) * Math.PI
    const count = Math.round((turn * Math.cos(latitude)) / step)
    for (let column = 0; column < count; column++) {
      const u = (column + (row % 2) / 2) / count
      if (contains(u, v)) land.push(point(latitude, (u - 0.5) * turn))
    }
  }
  return land
}

// Rotate about the geographic poles, then look slightly down from the
// northern hemisphere. Depth is positive on the visible half of the globe.
export function projection(angle: number, latitude = initialLatitude) {
  const north = Math.sin(latitude)
  const front = Math.cos(latitude)
  const sin = Math.sin(angle)
  const cos = Math.cos(angle)
  return ({ x, y, z }: Point) => {
    const depth = z * cos - x * sin
    return {
      x: x * cos + z * sin,
      y: depth * north - y * front,
      z: depth * front + y * north,
    }
  }
}

const grid = [
  ...Array.from({ length: 24 }, (_, i) =>
    Array.from({ length: 91 }, (_, j) =>
      point((j * 2 - 90) * degree, i * 15 * degree),
    ),
  ),
  ...Array.from({ length: 11 }, (_, i) =>
    Array.from({ length: 181 }, (_, j) =>
      point((i * 15 - 75) * degree, j * 2 * degree),
    ),
  ),
]

export function drawEarth(
  ctx: CanvasRenderingContext2D,
  land: Land,
  orientation: Orientation,
  color: string,
) {
  const project = projection(orientation.angle, orientation.latitude)
  const size = ctx.canvas.width
  const radius = size * radiusRatio
  ctx.clearRect(0, 0, size, size)
  ctx.save()
  ctx.translate(size / 2, size / 2)
  ctx.rotate(-15 * degree)
  ctx.scale(radius, radius)
  ctx.strokeStyle = ctx.fillStyle = color
  ctx.lineWidth = Math.max(0.0036, 0.9 / radius)
  ctx.globalAlpha = 0.58
  ctx.beginPath()
  ctx.arc(0, 0, 1, 0, turn)
  ctx.stroke()
  ctx.clip()

  ctx.globalAlpha = 0.38
  ctx.beginPath()
  for (const line of grid) {
    let last: Point | undefined
    for (const p of line) {
      const next = project(p)
      // Interpolate at the horizon so the line ends don't jump as their
      // samples pass behind the Earth.
      const visible = inFront(next)
      if (last && visible !== inFront(last)) {
        const t = last.z / (last.z - next.z)
        const x = last.x + t * (next.x - last.x)
        const y = last.y + t * (next.y - last.y)
        if (visible) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      if (visible) {
        if (last) ctx.lineTo(next.x, next.y)
        else ctx.moveTo(next.x, next.y)
      }
      last = next
    }
  }
  ctx.stroke()

  ctx.globalAlpha = 1
  ctx.beginPath()
  for (const p of land) {
    const { x, y, z } = project(p)
    if (z <= 0) continue
    // Shrink the ink area in proportion to the projected surface area.
    const r = step * 0.31 * Math.sqrt(z)
    ctx.moveTo(x + r, y)
    ctx.arc(x, y, r, 0, turn)
  }
  ctx.fill()
  ctx.restore()
}

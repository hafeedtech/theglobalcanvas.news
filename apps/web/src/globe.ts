import { Effect, Queue, Schema, Stream } from 'effect'
import { Component, Mount } from 'effect/ui'
import type { Html } from 'effect/ui/html'

const Display = Schema.Struct({
  surface: Schema.Literals(['intro', 'handoff', 'paper']),
  still: Schema.Boolean,
  // Re-read the inherited ink when the palette changes, even when paused.
  theme: Schema.optional(Schema.String),
})
export type Display = typeof Display.Type
// The places an edition mentions, drawn on a globe of their own.
const Atlas = Schema.Struct({
  still: Schema.Boolean,
  theme: Schema.optional(Schema.String),
  places: Schema.Array(
    Schema.Struct({
      name: Schema.String,
      lat: Schema.Number,
      lon: Schema.Number,
    }),
  ),
  // The index of the chosen place, or -1.
  selected: Schema.Int,
})
export type Atlas = typeof Atlas.Type
export type Scene = Display | ({ surface: 'map' } & Atlas)
export type Signal = { readonly held: boolean } | { readonly picked: number }

// Browsers without a drawing context (or a cached renderer) keep a local,
// static illustration. A decorative mount must never take down the paper.
const fallback = (node: HTMLCanvasElement, scene: Scene) => {
  node.dataset.static = ''
  const button = node.closest('button')
  if (scene.surface !== 'intro' && scene.surface !== 'handoff' && button) {
    button.disabled = true
    button.removeAttribute('title')
    button.setAttribute('aria-hidden', 'true')
  }
}

// The Effect UI mount owns the browser resources. Motion draws directly into
// this canvas without dispatching a message or rendering the page per frame.
const draw = <A>(
  node: HTMLCanvasElement,
  initial: Scene,
  changes: Stream.Stream<Scene>,
  report: (signal: Signal) => A | undefined,
) =>
  Stream.callback<A>(queue =>
    Effect.gen(function* () {
      const ctx = yield* Effect.try(() => node.getContext('2d'))
      if (
        !ctx ||
        typeof ResizeObserver !== 'function' ||
        typeof IntersectionObserver !== 'function'
      )
        return fallback(node, initial)
      const renderer = yield* Effect.tryPromise(() => import('./globe-motion'))
      const player = yield* Effect.acquireRelease(
        Effect.try(() =>
          renderer.attach(ctx, initial, signal => {
            const value = report(signal)
            if (value !== undefined) Queue.offerUnsafe(queue, value)
          }),
        ),
        player => Effect.sync(player.destroy),
      )
      yield* Stream.runForEach(changes, scene =>
        Effect.sync(() => player.update(scene)),
      ).pipe(Effect.forkScoped)
    }).pipe(Effect.orElseSucceed(() => fallback(node, initial))),
  )

export const Spin = Mount.makeStream(
  'Globe.Spin',
  { args: Display },
  (node: HTMLCanvasElement, initial, changes) =>
    draw(node, initial, changes, signal =>
      'held' in signal ? signal.held : undefined,
    ),
)
const mapped = (atlas: Atlas): Scene => ({ surface: 'map', ...atlas })
export const Locate = Mount.makeStream(
  'Globe.Locate',
  { args: Atlas },
  (node: HTMLCanvasElement, initial, changes) =>
    draw(node, mapped(initial), Stream.map(changes, mapped), signal =>
      'picked' in signal ? signal.picked : undefined,
    ),
)

export function globe<M>(
  h: Html.H<M>,
  display: Display,
  onHold?: (held: boolean) => M,
) {
  return h.canvas
    .class('globe')
    .attr('aria-hidden', 'true')
    .onMount(
      Spin(display).pipe(
        Mount.map(held => (onHold ? onHold(held) : Component.noop)),
      ),
    )
}

// The canvas is decorative: the list of places next to it offers the same
// choices to a keyboard or a screen reader.
export function atlas<M>(
  h: Html.H<M>,
  scene: Atlas,
  onPick: (index: number) => M,
) {
  return h.canvas
    .class('globe')
    .attr('aria-hidden', 'true')
    .onMount(Locate(scene).pipe(Mount.map(onPick)))
}

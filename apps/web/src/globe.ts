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

// Browsers without a drawing context (or a cached renderer) keep a local,
// static illustration. A decorative mount must never take down the paper.
const fallback = (node: HTMLCanvasElement, display: Display) => {
  node.dataset.static = ''
  const button = node.closest('button')
  if (display.surface === 'paper' && button) {
    button.disabled = true
    button.removeAttribute('title')
    button.setAttribute('aria-hidden', 'true')
  }
}

// The Effect UI mount owns the browser resources. Motion draws directly into
// this canvas without dispatching a message or rendering the page per frame.
export const Spin = Mount.makeStream(
  'Globe.Spin',
  { args: Display },
  (node: HTMLCanvasElement, initial, changes) =>
    Stream.callback<boolean>(queue =>
      Effect.gen(function* () {
        const ctx = yield* Effect.try(() => node.getContext('2d'))
        if (
          !ctx ||
          typeof ResizeObserver !== 'function' ||
          typeof IntersectionObserver !== 'function'
        )
          return fallback(node, initial)
        const renderer = yield* Effect.tryPromise(
          () => import('./globe-motion'),
        )
        const player = yield* Effect.acquireRelease(
          Effect.try(() =>
            renderer.attach(ctx, initial, held =>
              Queue.offerUnsafe(queue, held),
            ),
          ),
          player => Effect.sync(player.destroy),
        )
        yield* Stream.runForEach(changes, display =>
          Effect.sync(() => player.update(display)),
        ).pipe(Effect.forkScoped)
      }).pipe(Effect.orElseSucceed(() => fallback(node, initial))),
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

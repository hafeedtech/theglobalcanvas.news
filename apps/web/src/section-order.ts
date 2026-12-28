import { Effect, Queue, Stream } from 'effect'
import { Mount } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { type SectionMove, attach } from './section-controls'

export const sectionNameField = Html.ref('SectionName', 'input')
export const sectionHandle = Html.ref('SectionHandle', 'button')

// Pointer positions and tentative moves belong to the mounted list. Only a
// completed move enters the application, using the two stable section IDs.
export const ArrangeSections = Mount.makeStream(
  'Sections.Arrange',
  {},
  (node: HTMLElement) =>
    Stream.callback<SectionMove>(queue =>
      Effect.acquireRelease(
        Effect.sync(() => attach(node, move => Queue.offerUnsafe(queue, move))),
        dispose => Effect.sync(dispose),
      ).pipe(Effect.asVoid),
    ),
)

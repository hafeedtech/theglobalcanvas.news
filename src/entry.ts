import { Effect, Layer } from 'effect'
import { BrowserHost } from 'effect/ui/html'

import { App } from './main'
import { readInitialPreferences } from './preferences'

const Main = Layer.unwrap(
  Effect.fromNullishOr(window.document.getElementById('root')).pipe(
    Effect.orDie,
    Effect.map(container =>
      BrowserHost.mount(App, readInitialPreferences, container),
    ),
  ),
)

Layer.launch(Main).pipe(Effect.runFork)

import { Effect, Layer } from 'effect'
import { Router } from 'effect/ui'
import { BrowserHost } from 'effect/ui/html'

import { countVisit } from './analytics'
import { restore, today } from './domain'
import { App } from './main'
import { browserRouting } from './navigation'
import { Routes } from './routes'
import { initialLibrary } from './state'
import { readDictionaries } from './translation'
import { firstVisit } from './typewriter'

const Main = Layer.suspend(() => {
  const date = today()
  let dark = window.matchMedia('(prefers-color-scheme: dark)').matches
  try {
    const legacyTheme = localStorage.getItem('tgc-theme')
    if (legacyTheme === 'dark' || legacyTheme === 'light')
      dark = legacyTheme === 'dark'
  } catch {
    /* Fall back to the browser's color preference. */
  }
  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches
  const library = initialLibrary(date, dark)
  const session = restore(library)
  return BrowserHost.mount(
    App,
    Router.props(Routes).pipe(
      Effect.map(({ route }) => ({
        today: date,
        route,
        ...session,
        reducedMotion,
        firstVisit: firstVisit(),
        origin: window.location.origin,
        dictionaries: readDictionaries(),
      })),
    ),
    document.getElementById('root')!,
  ).pipe(Layer.provide(browserRouting(session.library)))
})
Layer.launch(Main).pipe(Effect.runFork)
countVisit()

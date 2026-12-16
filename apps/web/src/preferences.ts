import { Effect, Option, Schema } from 'effect'

export const Theme = Schema.Literals(['light', 'dark'])
export type Theme = typeof Theme.Type

export const Locale = Schema.Literals(['en', 'fr'])
export type Locale = typeof Locale.Type

export const Preferences = Schema.Struct({ theme: Theme, locale: Locale })
export type Preferences = typeof Preferences.Type

const THEME_STORAGE_KEY = 'tgc-theme'
const LOCALE_STORAGE_KEY = 'tgc-locale'

const readStorage = (key: string): Option.Option<string> => {
  try {
    return Option.fromNullishOr(window.localStorage.getItem(key))
  } catch {
    return Option.none()
  }
}

const writeStorage = (key: string, value: string): void => {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    return
  }
}

const decodeOption =
  <A>(schema: Schema.Codec<A, A, never, never>) =>
  (value: string): Option.Option<A> =>
    Schema.decodeUnknownOption(schema)(value)

const systemTheme = (): Theme =>
  window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'

const browserLocale = (): Locale =>
  window.navigator.language.toLowerCase().startsWith('fr') ? 'fr' : 'en'

export const readInitialPreferences: Effect.Effect<Preferences> = Effect.sync(
  () => ({
    theme: readStorage(THEME_STORAGE_KEY).pipe(
      Option.flatMap(decodeOption(Theme)),
      Option.getOrElse(systemTheme),
    ),
    locale: readStorage(LOCALE_STORAGE_KEY).pipe(
      Option.flatMap(decodeOption(Locale)),
      Option.getOrElse(browserLocale),
    ),
  }),
)

export const applyPreferences = ({ theme, locale }: Preferences) =>
  Effect.sync(() => {
    const root = window.document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
    writeStorage(THEME_STORAGE_KEY, theme)
    writeStorage(LOCALE_STORAGE_KEY, locale)
  })

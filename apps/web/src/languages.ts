import { Schema } from 'effect'

// Keep URLs and model instructions independent of user-provided text.
// Language tags supported by the browser's locale data.
export const bundled = ['fr', 'en', 'es', 'ar'] as const
const known = new Intl.DisplayNames('en', {
  type: 'language',
  fallback: 'none',
})
export const languages: readonly string[] = [
  ...bundled,
  ...'af am as az be bg bn bo br bs ca ckb cs cy da de dv el et eu fa fi fil fo ga gd gl gu ha he hi hr hu hy id ig is it ja ka kk km kn ko ku ky la lb lo lt lv mg mi mk ml mn mr ms mt my nb ne nl nn pa pl ps pt ro ru sd si sk sl so sq sr sv sw ta te tg th tk tr ug uk ur uz vi wo yi yo zh zu'
    .split(' ')
    .filter(code => known.of(code) !== undefined),
]
export const Language = Schema.String.check(
  Schema.makeFilter(code => languages.includes(code)),
)
export const isLanguage = Schema.is(Language)
export const isBundled = (
  language: string,
): language is (typeof bundled)[number] =>
  bundled.some(code => language === code)
export const rtl = (language: string) =>
  ['Arab', 'Hebr', 'Thaa', 'Nkoo', 'Adlm', 'Syrc', 'Rohg'].includes(
    new Intl.Locale(language).maximize().script ?? '',
  )
export const direction = (language: string) => (rtl(language) ? 'rtl' : 'ltr')
export const languageName = (code: string, locale = code) => {
  const name =
    new Intl.DisplayNames(locale, { type: 'language' }).of(code) ?? code
  return name[0]?.toLocaleUpperCase(locale) + name.slice(1)
}
export const nativeNames = new Map(
  languages.map(code => [code, languageName(code)]),
)
export function languageItems(codes: readonly string[], locale: string) {
  const local = new Intl.DisplayNames(locale, { type: 'language' })
  return codes.map(value => ({
    value,
    label: nativeNames.get(value)!,
    alias: local.of(value) ?? value,
  }))
}

export const languageKey = 'tgc-locale'
export function readLanguage() {
  try {
    const code = window.localStorage.getItem(languageKey)
    if (isLanguage(code)) return code
  } catch {
    /* The URL still selects a language when storage is disabled. */
  }
  return 'fr'
}

export function saveLanguage(language: string) {
  try {
    window.localStorage.setItem(languageKey, language)
  } catch {
    /* The current tab still works. */
  }
}

// A script check can reject an obvious mismatch while still allowing names,
// abbreviations and quoted words in other scripts. Review also checks language.
export function expectedScript(text: string, language: string) {
  const script = new Intl.Locale(language).maximize().script
  if (!script) return false
  const scripts: Readonly<Record<string, string>> = {
    Jpan: 'Hira|Kana|Hani',
    Hans: 'Hani',
    Hant: 'Hani',
    Kore: 'Hang|Hani',
  }
  const letters = text.match(/\p{L}/gu) ?? []
  if (!letters.length) return false
  try {
    const pattern = new RegExp(
      (scripts[script] ?? script)
        .split('|')
        .map(s => '\\p{Script=' + s + '}')
        .join('|'),
      'u',
    )
    return letters.filter(ch => pattern.test(ch)).length >= letters.length / 3
  } catch {
    return false
  }
}

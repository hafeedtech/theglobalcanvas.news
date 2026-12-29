import { Equal, Schema } from 'effect'

import { Language, expectedScript, isBundled } from './languages'

export const photos = {
  ice: 'Front glaciaire',
  europe: 'Drapeaux européens',
  wind: 'Éolienne',
  sea: 'Océan',
  space: 'Galaxie',
  heritage: 'Pétra',
  mountain: 'Montagne',
  polar: 'Icebergs',
  city: 'Ville',
  chip: 'Circuit imprimé',
  lab: 'Laboratoire',
  sport: 'Football',
  markets: 'Marchés financiers',
  none: 'Sans photo',
}
export const Photo = Schema.Literals([
  'ice',
  'europe',
  'wind',
  'sea',
  'space',
  'heritage',
  'mountain',
  'polar',
  'city',
  'chip',
  'lab',
  'sport',
  'markets',
  'none',
])
export const Source = Schema.Struct({
  title: Schema.String,
  url: Schema.String,
  date: Schema.String,
  text: Schema.String,
  origin: Schema.Literals([
    'Flux',
    'Texte fourni',
    'Synthèse d’archive',
    'Document importé',
  ]),
})
export type Source = typeof Source.Type
export const Paragraph = Schema.Struct({
  text: Schema.String,
  source: Schema.Int,
  quote: Schema.String,
})
export type Paragraph = typeof Paragraph.Type
const maxLocalId = 2_147_483_647
export const LocalId = Schema.Int.check(
  Schema.isBetween({ minimum: 1, maximum: maxLocalId }),
)
const Version = Schema.Struct({
  language: Language,
  title: Schema.String,
  texts: Schema.Array(Schema.String),
  edited: Schema.optional(Schema.Boolean),
})
export const Article = Schema.Struct({
  versions: Schema.optional(Schema.Array(Version)),
  language: Schema.optional(Language),
  id: Schema.optional(LocalId),
  title: Schema.String,
  section: Schema.String,
  paragraphs: Schema.Array(Paragraph),
  photo: Photo,
  saved: Schema.Boolean,
  hidden: Schema.Boolean,
  kind: Schema.Literals([
    'Archive',
    'Synthèse IA',
    'Traduction IA',
    'Sélection IA',
    'Modification personnelle',
  ]),
  width: Schema.Literals(['auto', 'wide', 'full']),
})
export type Article = typeof Article.Type
export const Layout = Schema.Struct({
  mode: Schema.Literals(['journal', 'grid', 'list']),
  columns: Schema.Literals([2, 3, 4]),
  railCount: Schema.Literals([1, 2, 3, 4]),
  size: Schema.Literals(['compact', 'normal', 'large']),
  accent: Schema.Literals(['jade', 'blue', 'red', 'black']),
  font: Schema.Literals(['serif', 'sans']),
  images: Schema.Boolean,
  summaries: Schema.Boolean,
  data: Schema.Boolean,
  dataFirst: Schema.Boolean,
})
export type Layout = typeof Layout.Type
export const Edition = Schema.Struct({
  version: Schema.Literal(1),
  language: Schema.optional(Language),
  name: Schema.String,
  date: Schema.String,
  sections: Schema.Array(Schema.String),
  sectionLinks: Schema.optional(
    Schema.Array(Schema.Struct({ section: Schema.String, id: LocalId })),
  ),
  lastId: Schema.optional(LocalId),
  articles: Schema.Array(Article),
  overrides: Schema.Array(
    Schema.Struct({ section: Schema.String, layout: Layout }),
  ),
  sources: Schema.Array(Source),
  layout: Layout,
  imported: Schema.Boolean,
  brief: Schema.String,
})
export type Edition = typeof Edition.Type
// Version-one files originally addressed items by their display position.
// Use those positions once on migration and keep the numbers through edits.
export function withLinks(edition: Edition): Edition {
  const columns = edition.sectionLinks ?? []
  const articleIds = edition.articles.map(a => a.id ?? 0)
  const sectionIds = columns.map(s => s.id)
  let lastId = Math.max(edition.lastId ?? 0, ...articleIds, ...sectionIds)
  function allocator(ids: readonly number[]) {
    const reserved = new Set(ids)
    const used = new Set<number>()
    return (existing: number | undefined, index: number) => {
      let id = existing
      if (id === undefined || used.has(id)) {
        // Keep version-one bookmarks when possible, even for partial imports.
        id = edition.lastId === undefined ? index + 1 : lastId + 1
        if (id > maxLocalId) id = 1
        while (reserved.has(id) || used.has(id))
          id = id === maxLocalId ? 1 : id + 1
      }
      lastId = Math.max(lastId, id)
      used.add(id)
      return id
    }
  }
  const forArticle = allocator(articleIds)
  const forSection = allocator(sectionIds)
  const articles = edition.articles.map((a, i) => {
    const id = forArticle(a.id, i)
    return id === a.id ? a : { ...a, id }
  })
  const sectionLinks = edition.sections.map((section, i) => ({
    section,
    id: forSection(columns.find(x => x.section === section)?.id, i),
  }))
  return { ...edition, lastId, articles, sectionLinks }
}
export const Library = Schema.Struct({
  editions: Schema.Array(Edition),
  current: Schema.Int,
  dark: Schema.Boolean,
  paused: Schema.Boolean,
})
export type Library = typeof Library.Type
export const defaultLayout: Layout = {
  mode: 'journal',
  railCount: 3,
  columns: 3,
  size: 'normal',
  accent: 'blue',
  font: 'sans',
  images: true,
  summaries: true,
  data: true,
  dataFirst: false,
}
export const standardSections = [
  'Monde',
  'Économie',
  'Planète',
  'Sciences',
  'Technologie',
  'Culture',
]
export function blankEdition(date: string): Edition {
  return withLinks({
    version: 1,
    name: 'Mon journal',
    date,
    sections: standardSections,
    articles: [],
    sources: [],
    overrides: [],
    layout: defaultLayout,
    imported: false,
    brief: '',
  })
}
export const hasStories = (e: Edition) =>
  e.articles.some(a => a.kind !== 'Archive')
export const hasArchives = (e: Edition) =>
  e.articles.some(a => a.kind === 'Archive')
// Changing the menu order leaves the editorial selection intact.
export const sameSections = (a: Edition, b: Edition) =>
  a.sections === b.sections ||
  (a.sections.length === b.sections.length &&
    a.sections.every(section => b.sections.includes(section)))
export function isStarter(library: Pick<Library, 'editions'>) {
  const [first] = library.editions
  return (
    library.editions.length === 1 &&
    !!first &&
    !first.articles.length &&
    Equal.equals(first, blankEdition(first.date))
  )
}
// Older libraries may contain personal articles in the original sample. A
// copy that only holds its archives is still the discovery edition.
export const paperName = (e: Edition) =>
  e.name === 'Édition découverte' && hasArchives(e) && hasStories(e)
    ? 'Mon journal'
    : e.name
export const today = () => {
  const d = new Date()
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10)
}
export const dateLabel = (iso: string, long = false, language = 'fr') =>
  new Date(iso + 'T12:00:00').toLocaleDateString(
    language,
    long
      ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
      : { day: 'numeric', month: 'short', year: 'numeric' },
  )
export const validDate = (s: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString().startsWith(s)
export function webUrl(value: string) {
  try {
    const u = new URL(value)
    // Signed and authenticated links must stay out of an exported edition.
    let sensitive = false
    for (const params of [
      u.searchParams,
      new URLSearchParams(u.hash.slice(1)),
    ]) {
      params.forEach((_, name) => {
        if (
          /^(?:access[_-]?token|api[_-]?key|token|key|auth|password|signature|x-amz-signature|x-goog-signature)$/i.test(
            name,
          )
        )
          sensitive = true
      })
    }
    return (
      /^https?:$/.test(u.protocol) &&
      !u.username &&
      !u.password &&
      !sensitive &&
      !/\s/.test(value) &&
      value.length <= 2048
    )
  } catch {
    return false
  }
}
export const clean = (s: string) => s.replace(/\s+/gu, ' ').trim()
export const extracts = (source: Source) =>
  clean(source.text)
    .split(/(?<=[.!?…؟。！？])\s+(?=[\p{Lu}\p{Lo}«¡¿\p{N}])/u)
    .filter(text => text.length >= 16 && text.length <= 2000)
    .slice(0, 40)
export const fold = (s: string) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
// Canonicalise quantities before matching source excerpts across scripts.
export const latinDigits = (s: string) =>
  s
    .replace(/[٠-٩۰-۹]/gu, c =>
      String(c.charCodeAt(0) - (c < '۰' ? 0x660 : 0x6f0)),
    )
    .replaceAll('٪', '%')
    .replaceAll('٫', '.')
    .replaceAll('٬', ' ')
const units: readonly [string, string][] = [
  [
    'billion-tonnes',
    'milliards? de tonnes?|billions? (?:tonnes?|tons?)|mil millones de toneladas?|(?:مليارات|مليار) (?:طن|أطنان)',
  ],
  [
    'million-eur',
    'millions? d[’\u0027]euros?|millions? euros?|millones de euros?|(?:ملايين|مليون) يورو',
  ],
  ['billion', 'milliards?|billions?|mil millones|مليارات|مليار'],
  ['million', 'millions?|millón|millones|ملايين|مليون'],
  ['thousand', 'milliers?|thousands?|miles|mil|آلاف|ألف'],
  ['tonne', 'tonnes?|tons?|toneladas?|طن|أطنان'],
  ['km', 'kilomètres?|kilometers?|kilómetros?|كم|كيلومتر|km'],
  ['eur', 'euros?|€|يورو'],
  ['usd', 'dollars?|dólares|dólar|دولار|\\$'],
  ['gw', 'gigawatts?|gigavatios?|غيغاواط|جيجاواط|gw'],
  ['%', '%|por ciento|percent|بالمئة|في المئة'],
  ['lb', '£'],
]
const unitPatterns = units.map(([value, pattern]) => ({
  value,
  pattern: new RegExp('^(?:' + pattern + ')(?!\\p{L})', 'iu'),
}))
const unitPattern = new RegExp(
  '^ *(?:' +
    units.map(([, pattern]) => pattern).join('|') +
    '|°[CF]|[kmgt]?wh?|kg|cm)(?!\\p{L})',
  'iu',
)
function numbers(s: string) {
  const text = latinDigits(clean(s))
  const tokens = []
  for (const match of text.matchAll(
    /[+−-]?\d+(?: \d{3}(?!\d))*(?:[.,]\d+)?/gu,
  )) {
    const tail = text.slice(match.index + match[0].length)
    const suffix = unitPattern.exec(tail)?.[0].trim() ?? ''
    const unit =
      unitPatterns.find(u => u.pattern.test(suffix))?.value ??
      suffix.toLowerCase()
    tokens.push(
      match[0].replaceAll(' ', '').replace(',', '.').replace('−', '-') + unit,
    )
  }
  return tokens
}
export function sameQuantities(left: string, right: string) {
  const a = numbers(left).sort(),
    b = numbers(right).sort()
  return a.length === b.length && a.every((v, i) => v === b[i])
}
// Reject obvious drift before a reformulation goes to model review. These
// lexical checks cannot establish meaning or the reliability of a source.
const negation =
  /(?<!\p{L})(?:pas|aucun(?:es?|s)?|jamais|sans|ni|not|never|without|cannot|no|nunca|sin|ningun[oa]?|jamas|[وف]?(?:لا|لن|لم|ليس|ليست|بدون|دون))(?!\p{L})|n['’]t(?!\p{L})/u
export const sameNegation = (text: string, evidence: string) =>
  negation.test(fold(text)) === negation.test(fold(evidence))
export const cleanTranslation = (
  text: string,
  source: string,
  language: string,
) =>
  !!text.trim() &&
  text.length <= 2000 &&
  !/[<>\p{Cc}\p{Bidi_Control}]/u.test(text) &&
  !/https?:\/\//iu.test(text) &&
  expectedScript(text, language) &&
  sameQuantities(text, source) &&
  (!isBundled(language) || sameNegation(text, source))
export const numbersMatch = (text: string, evidence: string) => {
  const values = numbers(evidence)
  return numbers(text).every(n => values.includes(n))
}
const lengthOK = (s: string, max: number) =>
  clean(s).length > 0 && s.length <= max
export const validSource = (s: Source) =>
  webUrl(s.url) &&
  lengthOK(s.title, 400) &&
  validDate(s.date) &&
  lengthOK(s.text, 12000) &&
  clean(s.text).length >= 24
export function supported(p: Paragraph, sources: readonly Source[]) {
  const source = sources[p.source]
  const quote = clean(p.quote)
  return (
    !!source &&
    lengthOK(p.text, 2000) &&
    quote.length >= 16 &&
    p.quote.length <= 2000 &&
    clean(source.text).includes(quote) &&
    numbersMatch(p.text, quote)
  )
}
// Versions share the original references and identifiers. An imported file
// cannot attach a different source or a different number to a translation.
function validVersions(a: Article) {
  const versions = a.versions
  if (!versions?.length) return true
  return (
    !!a.language &&
    a.kind !== 'Archive' &&
    new Set(versions.map(v => v.language)).size === versions.length &&
    versions.every(
      v =>
        v.language !== a.language &&
        v.title.length <= 250 &&
        cleanTranslation(v.title, a.title, v.language) &&
        v.texts.length === a.paragraphs.length &&
        v.texts.every((text, i) =>
          cleanTranslation(text, a.paragraphs[i]!.text, v.language),
        ),
    )
  )
}
export function validArticle(
  a: Article,
  e: Pick<Edition, 'sources' | 'sections'>,
) {
  return (
    lengthOK(a.title, 250) &&
    (a.kind !== 'Traduction IA' || !!a.language) &&
    e.sections.includes(a.section) &&
    a.paragraphs.length > 0 &&
    a.paragraphs.length <= 12 &&
    a.paragraphs.every(p => supported(p, e.sources)) &&
    validVersions(a) &&
    (a.kind !== 'Sélection IA' ||
      (a.title === e.sources[a.paragraphs[0]?.source ?? -1]?.title &&
        a.paragraphs.every(p => p.text === p.quote))) &&
    numbersMatch(
      a.title,
      a.paragraphs.map(p => p.quote).join(' ') +
        ' ' +
        (e.sources[a.paragraphs[0]?.source ?? -1]?.title ?? ''),
    )
  )
}
export const validSection = (s: string) => lengthOK(s, 40) && clean(s) === s
export function validEdition(e: Edition) {
  return (
    lengthOK(e.name, 80) &&
    validDate(e.date) &&
    e.brief.length <= 1000 &&
    e.sections.length > 0 &&
    e.sections.length <= 20 &&
    (e.sectionLinks?.length ?? 0) <= 20 &&
    e.sections.every(validSection) &&
    new Set(e.sections.map(fold)).size === e.sections.length &&
    e.overrides.length <= e.sections.length &&
    e.overrides.every(o => e.sections.includes(o.section)) &&
    new Set(e.overrides.map(o => o.section)).size === e.overrides.length &&
    e.sources.length <= 60 &&
    e.sources.every(validSource) &&
    e.articles.length <= 60 &&
    e.articles.every(a => validArticle(a, e))
  )
}
export function importEdition(raw: string): Edition {
  const edition = Schema.decodeUnknownSync(Edition)(JSON.parse(raw))
  if (!validEdition(edition)) throw new Error('Édition invalide')
  return withLinks({
    ...edition,
    imported: true,
    sources: edition.sources.map(s => ({ ...s, origin: 'Document importé' })),
  })
}
export const storageKey = 'tgc-library-v1'
export const storageWarning =
  'Stockage inaccessible ou données illisibles. Enregistrement suspendu, exportez vos éditions.'
export const preferenceKeys = {
  dark: 'tgc-dark',
  paused: 'tgc-paused',
} as const
const StoredLibrary = Schema.Struct({
  revision: Schema.optional(Schema.Natural),
  editions: Library.fields.editions,
  current: Library.fields.current,
  // Early libraries stored both display preferences with the editions.
  dark: Schema.optional(Schema.Boolean),
  paused: Schema.optional(Schema.Boolean),
})
export function readLibrary() {
  const raw = window.localStorage.getItem(storageKey)
  if (raw === null) return null
  const saved = Schema.decodeUnknownSync(StoredLibrary)(JSON.parse(raw))
  if (!saved.editions[saved.current] || !saved.editions.every(validEdition))
    throw new Error('Éditions illisibles')
  return { ...saved, editions: saved.editions.map(withLinks) }
}
function preference(name: keyof typeof preferenceKeys, fallback: boolean) {
  const value = window.localStorage.getItem(preferenceKeys[name])
  return value === null ? fallback : value === '1'
}
export function restore(fallback: Library): {
  library: Library
  warning: string
} {
  try {
    const stored = readLibrary() ?? fallback
    return {
      library: {
        current: stored.current,
        editions: stored.editions,
        dark: preference('dark', stored.dark ?? fallback.dark),
        paused: preference('paused', stored.paused ?? fallback.paused),
      },
      warning: '',
    }
  } catch {
    /* Leave an unreadable library intact. */
  }
  return { library: fallback, warning: storageWarning }
}
export const replaceAt = <T>(items: readonly T[], index: number, item: T) =>
  items.map((old, i) => (i === index ? item : old))
export function move<T>(items: readonly T[], from: number, to: number) {
  const item = items[from]
  if (item === undefined || to < 0 || to >= items.length) return items
  const next = items.slice()
  next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

export function layoutFor(e: Edition, section: string) {
  return e.overrides.find(o => o.section === section)?.layout ?? e.layout
}
export function withLayout(
  e: Edition,
  section: string,
  layout: Layout | null,
): Edition {
  if (!section) return { ...e, layout: layout ?? defaultLayout }
  const overrides = e.overrides.filter(o => o.section !== section)
  if (layout) overrides.push({ section, layout })
  return { ...e, overrides }
}

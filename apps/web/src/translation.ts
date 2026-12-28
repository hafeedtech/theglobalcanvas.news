import { Equal, Schema } from 'effect'

import {
  type Connection,
  GenerationError,
  ask,
  translationRules,
} from './agents'
import {
  type Article,
  type Edition,
  clean,
  cleanTranslation,
  fold,
  latinDigits,
  sameSections,
  validArticle,
  validEdition,
} from './domain'
import {
  type Dictionaries,
  Dictionary,
  interfaceKeys,
  translator,
} from './i18n'
import {
  expectedScript,
  isBundled,
  isLanguage,
  languageName,
} from './languages'
import { sectionOrderCaptions } from './messages'

const heading = Schema.Struct({
  name: Schema.String,
  sections: Schema.Array(Schema.String),
})
const translatedItem = Schema.Struct({ id: Schema.Int, text: Schema.String })
const translatedStory = Schema.Struct({
  title: Schema.String,
  paragraphs: Schema.Array(translatedItem),
})
const confirmed = Schema.Struct({
  supported: Schema.Literal(true),
  faithful: Schema.Literal(true),
  language: Schema.String,
})
const failedCopy =
  'Traduction incomplète ou non confirmée à la relecture. L’édition d’origine reste intacte.'

// A reviewed copy can survive layout changes, reordering and bookmarks.
// The text and the evidence it was checked against must still match.
export function sameTranslationInput(before: Edition, after: Edition) {
  if (
    before.name !== after.name ||
    !sameSections(before, after) ||
    !Equal.equals(before.sources, after.sources) ||
    before.articles.length !== after.articles.length
  )
    return false
  const articles = new Map(after.articles.map(a => [a.id, a]))
  return before.articles.every(a => {
    const next = articles.get(a.id)
    return (
      next !== undefined &&
      a.section === next.section &&
      a.title === next.title &&
      Equal.equals(a.paragraphs, next.paragraphs)
    )
  })
}

function counterpart(
  original: Edition,
  sections: readonly string[],
  name: string,
) {
  const next = sections[original.sections.indexOf(name)]
  if (!next) throw new GenerationError(failedCopy)
  return next
}

// Only the requested text leaves the browser. The layout, references,
// stable IDs and original quotations are copied without model involvement.
export async function translateEdition(
  c: Connection,
  language: string,
  original: Edition,
  draft: Edition | null,
  signal: AbortSignal,
): Promise<Edition> {
  const rules = translationRules(language)
  if (!draft) {
    const data = await ask(
      c,
      rules +
        'Traduis le nom du journal (80 caractères maximum) et ses rubriques (40 caractères chacune). Conserve exactement leur nombre et leur ordre, sans doublons. Retourne {"name":"…","sections":["…"]}.',
      { language, name: original.name, sections: original.sections },
      signal,
    )
    if (
      !Schema.is(heading)(data) ||
      data.sections.length !== original.sections.length
    )
      throw new GenerationError(failedCopy)
    const sections = data.sections.map(clean)
    const t = translator(language)
    const reserved = [t('La une'), t('Favoris')].map(fold)
    if (
      !cleanTranslation(data.name, original.name, language) ||
      sections.some(
        (name, i) =>
          reserved.includes(fold(name)) ||
          !cleanTranslation(name, original.sections[i]!, language),
      )
    )
      throw new GenerationError(failedCopy)
    const replace = (name: string) => counterpart(original, sections, name)
    const edition: Edition = {
      ...original,
      language,
      name: clean(data.name),
      sections,
      sectionLinks:
        original.sectionLinks?.map(s => ({
          ...s,
          section: replace(s.section),
        })) ?? [],
      overrides: original.overrides.map(s => ({
        ...s,
        section: replace(s.section),
      })),
      articles: [],
    }
    if (!validEdition(edition)) throw new GenerationError(failedCopy)
    return edition
  }
  const story = original.articles[draft.articles.length]
  if (!story || draft.language !== language)
    throw new GenerationError(failedCopy)
  const candidate = await translateArticle(
    c,
    language,
    {
      ...story,
      section: counterpart(original, draft.sections, story.section),
    },
    draft,
    signal,
  )
  return { ...draft, articles: [...draft.articles, candidate] }
}

type Evidence = Pick<Edition, 'sources' | 'sections'>
async function translateArticle(
  c: Connection,
  language: string,
  story: Article,
  context: Evidence,
  signal: AbortSignal,
): Promise<Article> {
  const rules = translationRules(language)
  const { versions: _versions, ...base } = story
  const input = {
    title: story.title,
    paragraphs: story.paragraphs.map(({ text }, id) => ({ id, text })),
  }
  const data = await ask(
    c,
    rules +
      'Traduis le titre et chaque paragraphe en conservant les identifiants et leur ordre. Retourne {"title":"…","paragraphs":[{"id":0,"text":"…"}]}.',
    { language, ...input },
    signal,
  )
  if (
    !Schema.is(translatedStory)(data) ||
    data.paragraphs.length !== story.paragraphs.length ||
    !cleanTranslation(data.title, story.title, language)
  )
    throw new GenerationError(failedCopy)
  const paragraphs = story.paragraphs.map((p, i) => {
    const item = data.paragraphs[i]
    if (
      !item ||
      item.id !== i ||
      !cleanTranslation(item.text, p.text, language)
    )
      throw new GenerationError(failedCopy)
    return { ...p, text: clean(item.text) }
  })
  const candidate: Article = {
    ...base,
    kind: 'Traduction IA',
    language,
    title: clean(data.title),
    paragraphs,
  }
  if (!validArticle(candidate, context)) throw new GenerationError(failedCopy)
  const result = await ask(
    c,
    'Vérifie si la traduction du titre et de chaque paragraphe en ' +
      languageName(language, 'fr') +
      ' respecte exactement le sens du texte original et si les extraits justifient chaque affirmation. Vérifie les noms, dates, réserves, unités, chiffres, liens logiques et négations. Refuse au moindre doute. Indique la langue réellement observée. Retourne {"language":"' +
      language +
      '","faithful":true,"supported":true} avec false en cas d’écart.',
    {
      language,
      original: input,
      translation: {
        title: candidate.title,
        paragraphs: paragraphs.map(({ text }, id) => ({ id, text })),
      },
      evidence: story.paragraphs.map(({ source, quote }, id) => {
        const s = context.sources[source]!
        return { id, title: s.title, date: s.date, quote }
      }),
    },
    signal,
  )
  if (!Schema.is(confirmed)(result) || result.language !== language)
    throw new GenerationError(failedCopy)
  return candidate
}

// Commit the language only after every story has passed the same translation
// and evidence review as a standalone copy. The quotes stay on the original.
export async function addVersion(
  c: Connection,
  language: string,
  original: readonly Article[],
  context: Evidence & { language: string },
  signal: AbortSignal,
): Promise<readonly Article[]> {
  const result: Article[] = []
  for (const story of original) {
    signal.throwIfAborted()
    const translated = await translateArticle(
      c,
      language,
      story,
      context,
      signal,
    )
    const version = {
      language,
      title: translated.title,
      texts: translated.paragraphs.map(p => p.text),
    }
    const next = {
      ...story,
      language: story.language ?? context.language,
      versions: [...(story.versions ?? []), version],
    }
    if (!validArticle(next, context)) throw new GenerationError(failedCopy)
    result.push(next)
  }
  return result
}

const key = 'tgc-interface-v1'
const pageSize = 32
export const batchCount = Math.ceil(interfaceKeys.length / pageSize)
const translatedUI = Schema.Struct({
  translations: Schema.Array(translatedItem),
})
const failedUI =
  'Les libellés proposés sont incomplets ou incorrects. L’interface reste inchangée.'
const tokens = (text: string) =>
  [...latinDigits(text).matchAll(/\{\d+\}|\d+/gu)]
    .map(match => match[0])
    .sort()
    .join(',')
function validCaption(value: string, source: string) {
  return (
    !!value.trim() &&
    value.length <= Math.max(80, source.length * 3) &&
    !/[<>#@\p{Cc}\p{Bidi_Control}]|(?:https?:|www\.|:\/\/)|[{}]/iu.test(
      value.replace(/\{\d+\}/gu, ''),
    ) &&
    tokens(value) === tokens(source)
  )
}
function matchesCatalog(
  language: string,
  dictionary: Dictionary,
  keys: readonly string[],
) {
  return (
    isLanguage(language) &&
    !isBundled(language) &&
    Object.keys(dictionary).length === keys.length &&
    keys.every(
      k => Object.hasOwn(dictionary, k) && validCaption(dictionary[k]!, k),
    ) &&
    expectedScript(Object.values(dictionary).join(' '), language)
  )
}
export function ready(language: string, dictionary: Dictionary) {
  return matchesCatalog(language, dictionary, interfaceKeys)
}
// Already installed translations may predate sorting. Only that exact older
// catalog may use the built-in fallback. New requests must still be complete.
const previousKeys = interfaceKeys.filter(
  key => !Object.hasOwn(sectionOrderCaptions, key),
)
export function readDictionaries(): Dictionaries {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key) ?? '{}')
    if (!stored || typeof stored !== 'object') return {}
    return Object.fromEntries(
      Object.entries(stored).filter(
        ([language, dict]) =>
          Schema.is(Dictionary)(dict) &&
          (ready(language, dict) ||
            matchesCatalog(language, dict, previousKeys)),
      ),
    )
  } catch {
    return {}
  }
}
export function storeDictionaries(value: Dictionaries) {
  try {
    if (Object.keys(value).length)
      localStorage.setItem(key, JSON.stringify(value))
    else localStorage.removeItem(key)
    return true
  } catch {
    return false
  }
}
export async function translateBatch(
  c: Connection,
  language: string,
  dictionary: Dictionary,
  signal: AbortSignal,
): Promise<Dictionary> {
  const keys = interfaceKeys.slice(
    Object.keys(dictionary).length,
    Object.keys(dictionary).length + pageSize,
  )
  if (isBundled(language) || !keys.length) throw new GenerationError(failedUI)
  const data = await ask(
    c,
    'Traduis ces libellés d’une interface de journal en ' +
      languageName(language, 'fr') +
      ' (' +
      language +
      '). Style simple et concis. Conserve les identifiants dans l’ordre, tous les nombres et les marqueurs comme {0} et {1} exactement. Aucun commentaire, lien ou balisage. Retourne {"translations":[{"id":0,"text":"…"}]}.',
    { language, labels: keys.map((text, id) => ({ id, text })) },
    signal,
  )
  if (
    !Schema.is(translatedUI)(data) ||
    data.translations.length !== keys.length ||
    !expectedScript(data.translations.map(x => x.text).join(' '), language)
  )
    throw new GenerationError(failedUI)
  const result = { ...dictionary }
  for (const [id, k] of keys.entries()) {
    const item = data.translations[id]
    if (item?.id !== id || !validCaption(item.text, k))
      throw new GenerationError(failedUI)
    result[k] =
      (k.startsWith(' ') ? ' ' : '') +
      clean(item.text) +
      (k.endsWith(' ') ? ' ' : '')
  }
  if (
    Object.keys(result).length === interfaceKeys.length &&
    !ready(language, result)
  )
    throw new GenerationError(failedUI)
  return result
}

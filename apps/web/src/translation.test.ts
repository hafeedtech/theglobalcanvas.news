import { afterEach, describe, expect, it, vi } from 'vitest'

import { preset } from './agents'
import { archive } from './archive'
import {
  type Edition,
  defaultLayout,
  importEdition,
  readLibrary,
  storageKey,
  validEdition,
  withLinks,
} from './domain'
import { type Dictionary, interfaceKeys, translator } from './i18n'
import { sectionOrderCaptions } from './messages'
import {
  articleLanguages,
  editedArticle,
  editionLanguages,
  readingArticle,
} from './reading'
import {
  addVersion,
  batchCount,
  readDictionaries,
  ready,
  storeDictionaries,
  translateBatch,
  translateEdition,
} from './translation'

const c = preset(0)
const signal = new AbortController().signal
const sample = archive('2026-01-21')
const line = 'Une équipe a recensé 42 oiseaux en France.'
const original: Edition = withLinks({
  ...sample,
  name: 'Mon journal',
  sections: ['Monde', 'Nature'],
  brief: 'Thème personnel',
  sources: [
    {
      title: 'Un inventaire',
      url: 'https://example.org/a',
      date: sample.date,
      text: line,
      origin: 'Texte fourni',
    },
  ],
  overrides: [
    { section: 'Nature', layout: { ...defaultLayout, images: false } },
  ],
  articles: [
    {
      ...sample.articles[0]!,
      kind: 'Sélection IA',
      section: 'Nature',
      title: 'Un inventaire',
      saved: true,
      hidden: true,
      paragraphs: [{ text: line, quote: line, source: 0 }],
    },
  ],
})
const heading = { name: 'Mi periódico', sections: ['Mundo', 'Naturaleza'] }
const next = {
  title: 'Un inventario',
  paragraphs: [{ id: 0, text: 'Un equipo ha contado 42 aves en Francia.' }],
}
const approved = { language: 'es', supported: true, faithful: true }
const reply = (value: unknown) =>
  Response.json({ message: { content: JSON.stringify(value) } })
function respond(...answers: unknown[]) {
  const fetcher = vi.fn()
  for (const a of answers) fetcher.mockResolvedValueOnce(reply(a))
  vi.stubGlobal('fetch', fetcher)
  return fetcher
}
const step = (draft: Edition | null) =>
  translateEdition(c, 'es', original, draft, signal)
afterEach(() => {
  vi.unstubAllGlobals()
  localStorage.clear()
})

describe('versions de lecture', () => {
  const story = { ...original.articles[0]!, hidden: false }
  const context = { ...original, language: 'fr', articles: [story] }
  const version = {
    language: 'es',
    title: next.title,
    texts: next.paragraphs.map(p => p.text),
  }
  const bilingual = { ...story, language: 'fr', versions: [version] }
  it('conserve les extraits, l’identifiant et les versions dans les deux formats de sauvegarde', async () => {
    const fetcher = respond(next, approved)
    const articles = await addVersion(c, 'es', [story], context, signal)
    expect(fetcher).toHaveBeenCalledTimes(2)
    expect(articles).toEqual([bilingual])
    const e = { ...context, articles }
    expect(validEdition(e)).toBe(true)
    localStorage.setItem(
      storageKey,
      JSON.stringify({ current: 0, editions: [e] }),
    )
    for (const saved of [
      importEdition(JSON.stringify(e)),
      readLibrary()!.editions[0]!,
    ]) {
      expect(editionLanguages(saved)).toEqual(['fr', 'es'])
      const a = saved.articles[0]!
      expect(readingArticle(a, 'es')).toMatchObject({
        title: next.title,
        id: story.id,
        language: 'es',
        kind: 'Traduction IA',
        paragraphs: [{ source: 0, quote: line, text: version.texts[0] }],
      })
      expect(readingArticle(a, 'ar')).toBe(a)
    }
  })
  it('écarte la langue entière dès qu’un article est refusé et respecte l’annulation', async () => {
    const request = respond(next, approved, next, {
      ...approved,
      supported: false,
    })
    await expect(
      addVersion(c, 'es', [story, story], context, signal),
    ).rejects.toThrow()
    expect(story).not.toHaveProperty('versions')
    const controller = new AbortController()
    controller.abort()
    await expect(
      addVersion(c, 'es', [story], context, controller.signal),
    ).rejects.toThrow()
    expect(request).toHaveBeenCalledTimes(4)
  })
  it('propose seulement les langues disponibles pour tous les articles visibles', () => {
    const e = { ...context, articles: [bilingual, story] }
    expect(editionLanguages(e)).toEqual(['fr'])
    expect(articleLanguages(bilingual)).toEqual(['fr', 'es'])
    expect(
      editionLanguages({
        ...e,
        articles: [bilingual, { ...story, hidden: true }, sample.articles[0]!],
      }),
    ).toEqual(['fr', 'es'])
    expect(editionLanguages(sample)).toEqual([])
    expect(editionLanguages(sample, true)).toEqual(['fr', 'en', 'es', 'ar'])
  })
  it('distingue la mise en page, la correction d’une version et celle de sa source', () => {
    const translated = readingArticle(bilingual, 'es')
    const restyled = editedArticle(bilingual, { ...translated, photo: 'sea' })
    expect(restyled).toEqual({ ...bilingual, photo: 'sea' })
    const edited = editedArticle(bilingual, {
      ...translated,
      title: 'El inventario',
    })
    expect(edited.title).toBe(story.title)
    expect(edited.paragraphs).toEqual(story.paragraphs)
    expect(readingArticle(edited, 'es')).toMatchObject({
      title: 'El inventario',
      kind: 'Modification personnelle',
    })
    const changed = editedArticle(bilingual, {
      ...bilingual,
      title: 'Le recensement',
    })
    expect(changed.versions).toBeUndefined()
    expect(articleLanguages(changed)).toEqual(['fr'])
  })
  it('refuse les versions incohérentes à l’import et à la restauration', () => {
    for (const versions of [
      [version, version],
      [{ ...version, language: 'fr' }],
      [{ ...version, language: 'xx' }],
      [{ ...version, texts: [] }],
      [{ ...version, texts: ['Un equipo ha contado 41 aves en Francia.'] }],
      [{ ...version, texts: ['Un equipo no ha contado 42 aves en Francia.'] }],
      [{ ...version, title: 'Un inventario de 12 aves' }],
      [{ ...version, title: '<i>falso</i>', edited: true }],
    ]) {
      const e = { ...context, articles: [{ ...bilingual, versions }] }
      expect(() => importEdition(JSON.stringify(e))).toThrow()
      localStorage.setItem(
        storageKey,
        JSON.stringify({ current: 0, editions: [e] }),
      )
      expect(() => readLibrary()).toThrow()
    }
  })
})

describe('copie à relire', () => {
  it('traduit le texte sans modifier les références et la mise en page, même pour les articles masqués', async () => {
    const fetcher = respond(heading, next, approved)
    const draft = await step(null)
    expect(draft.articles).toHaveLength(0)
    const copy = await step(draft)
    expect(validEdition(copy)).toBe(true)
    expect(copy.sources).toEqual(original.sources)
    expect(copy.sectionLinks?.[1]).toEqual({
      id: original.sectionLinks?.[1]?.id,
      section: 'Naturaleza',
    })
    expect(copy.overrides[0]).toEqual({
      ...original.overrides[0],
      section: 'Naturaleza',
    })
    expect(copy.articles[0]).toMatchObject({
      id: original.articles[0]!.id,
      title: next.title,
      section: 'Naturaleza',
      language: 'es',
      kind: 'Traduction IA',
      saved: true,
      hidden: true,
      paragraphs: [{ source: 0, text: next.paragraphs[0]!.text, quote: line }],
    })
    expect(original.articles[0]!.title).toBe('Un inventaire')
    expect(fetcher).toHaveBeenCalledTimes(3)
    for (const [, opts] of fetcher.mock.calls) {
      expect(opts.body).not.toContain('example.org')
      expect(opts.body).not.toContain('Thème personnel')
      expect(opts.body).not.toContain('hidden')
    }
  })
  it('refuse les doublons, les omissions et les rubriques surnuméraires', async () => {
    for (const sections of [
      ['Mundo', 'Mundo'],
      ['Mundo'],
      ['Mundo', 'Naturaleza', 'Noticias'],
    ]) {
      respond({ ...heading, sections })
      await expect(step(null)).rejects.toThrow('origine')
    }
  })
  it('écarte les identifiants invalides, les chiffres modifiés et tout avis défavorable', async () => {
    respond(heading)
    const draft = await step(null)
    for (const paragraphs of [
      [],
      [...next.paragraphs, ...next.paragraphs],
      [{ ...next.paragraphs[0], id: 5 }],
      [{ id: 0, text: 'Hay 99 aves en Francia.' }],
      [{ id: 0, text: 'Un equipo no ha contado 42 aves en Francia.' }],
    ]) {
      const requests = respond({ ...next, paragraphs })
      await expect(step(draft)).rejects.toThrow('origine')
      expect(requests).toHaveBeenCalledTimes(1)
    }
    for (const check of [
      { ...approved, supported: false },
      { ...approved, language: 'en' },
      { ...approved, faithful: false },
      {},
    ]) {
      respond(next, check)
      await expect(step(draft)).rejects.toThrow('origine')
    }
    expect(draft.articles).toHaveLength(0)
  })
})

describe('interface à la demande', () => {
  it('conserve une interface installée avant le tri sans accepter de nouveaux lots incomplets', () => {
    const previous = Object.fromEntries(
      interfaceKeys
        .filter(key => !Object.hasOwn(sectionOrderCaptions, key))
        .map(key => [key, key === 'Favoris' ? 'Favoriten' : key]),
    )
    expect(ready('de', previous)).toBe(false)
    storeDictionaries({ de: previous })
    const t = translator('de', readDictionaries())
    expect(t('Favoris')).toBe('Favoriten')
    expect(t('Position {0} sur {1}', 2, 6)).toBe('Position 2 of 6')
    delete previous.Favoris
    storeDictionaries({ de: previous })
    expect(readDictionaries()).toEqual({})
    storeDictionaries({})
  })
  it('garde les traductions déjà installées quand un libellé rejoint l’interface', () => {
    // The catalog that browsers have stored since the feature shipped. A new
    // caption changes it, and a stored translation is only kept if it matches:
    // reserve the caption in `src/i18n.ts`, or accept the older catalog in
    // `readDictionaries`, before changing this number.
    expect(interfaceKeys).toHaveLength(288)
    expect(batchCount).toBe(9)
    const credit = 'Conçu et développé par'
    expect(interfaceKeys).not.toContain(credit)
    // The introduction of the front page names the model, the key and the
    // account, and the line under it says what the discovery edition holds:
    // they stay the app's own as well.
    const introduction = [
      'Ces articles résument des pages publiques à la date indiquée : ils ne suivent pas l’actualité.',
      'Ce site compose votre journal dans votre navigateur, à partir des sources et avec le modèle que vous choisissez. Chaque paragraphe renvoie à un extrait de sa source.',
      'L’édition chargée en donne un exemple, à lire sans clé ni compte.',
    ]
    for (const caption of introduction) {
      expect(interfaceKeys).not.toContain(caption)
      const english = translator('en')(caption)
      expect(english).not.toBe(caption)
      expect(translator('de', { de: { [caption]: 'Falsch' } })(caption)).toBe(
        english,
      )
      for (const code of ['es', 'ar'])
        expect([caption, english]).not.toContain(translator(code)(caption))
    }
    const installed = Object.fromEntries(
      interfaceKeys.map(key => [key, key === 'Favoris' ? 'Favoriten' : key]),
    )
    storeDictionaries({ de: installed })
    const t = translator('de', readDictionaries())
    expect(t('Favoris')).toBe('Favoriten')
    // The credit stays the app's own, even if a dictionary offers one.
    expect(t(credit)).toBe('Designed and developed by')
    expect(translator('de', { de: { [credit]: 'Gemacht von' } })(credit)).toBe(
      'Designed and developed by',
    )
    expect(translator('ar')(credit)).toBe('من تصميم وتطوير')
    storeDictionaries({})
  })
  it('utilise seulement les libellés publics, contrôle tous les lots, sauvegarde puis efface la traduction locale', async () => {
    const fetcher = vi.fn(async (_url: string, options: RequestInit) => {
      const { labels } = JSON.parse(
        JSON.parse(String(options.body)).messages[1].content,
      )
      return reply({
        translations: labels.map(
          ({ id, text }: { id: number; text: string }) => ({
            id,
            text: text === 'Favoris' ? 'Favoriten' : text,
          }),
        ),
      })
    })
    vi.stubGlobal('fetch', fetcher)
    let dict: Dictionary = {}
    for (let i = 0; i < batchCount; i++)
      dict = await translateBatch(c, 'de', dict, signal)
    expect(ready('de', dict)).toBe(true)
    expect(ready('ar', dict)).toBe(false)
    expect(Object.keys(dict)).toHaveLength(interfaceKeys.length)
    expect(dict).not.toHaveProperty('Clé API')
    expect(dict).not.toHaveProperty('Langue de l’interface')
    expect(dict).not.toHaveProperty('Revoir l’introduction')
    expect(dict).not.toHaveProperty('Passer l’introduction')
    expect(storeDictionaries({ de: dict })).toBe(true)
    const t = translator('de', readDictionaries())
    expect(t('Favoris')).toBe('Favoriten')
    expect(t('Clé API')).toBe('API key')
    expect(
      translator('de', { de: { 'Clé API': 'injection' } })('Clé API'),
    ).toBe('API key')
    storeDictionaries({})
    expect(readDictionaries()).toEqual({})
  })
  it('rejette les lots tronqués ou contenant des liens, des variables manquantes ou des commandes de direction', async () => {
    const items = interfaceKeys.slice(0, 32).map((text, id) => ({ id, text }))
    for (const translations of [
      [],
      items.slice(1),
      ...[
        'https://example.org',
        '\u202eune phrase',
        'injection {99}',
        '<i>texte</i>',
      ].map(text => [{ id: 0, text }, ...items.slice(1)]),
    ]) {
      respond({ translations })
      await expect(translateBatch(c, 'de', {}, signal)).rejects.toThrow(
        'libellés',
      )
    }
    storeDictionaries({ es: { Favoris: 'faux' }, de: { Favoris: 'faux' } })
    expect(readDictionaries()).toEqual({})
  })
})

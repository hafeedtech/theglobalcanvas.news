import { Redacted } from 'effect'
import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  type Brief,
  type Plan,
  ask,
  connectionError,
  contextSize,
  discover,
  plan,
  preset,
  review,
  write,
} from './agents'
import { archive } from './archive'
import { cleanTranslation } from './domain'
import { initialBrief } from './state'

const edition = archive('2026-01-21')
const text =
  'Les équipes ont compté 42 oiseaux en France. Les résultats restent provisoires.'
const b: Brief = {
  ...initialBrief(edition),
  sources: [
    {
      url: 'https://example.org/a',
      title: 'Un inventaire en France',
      date: '2026-01-21',
      text,
      origin: 'Texte fourni',
    },
  ],
}
const c = preset(0)
const signal = new AbortController().signal
const p: Plan = { section: 'Planète', photo: 'none', refs: [0] }
const candidate = {
  plan: 0,
  title: 'Le recensement des oiseaux',
  paragraphs: [
    { text: 'En France, 42 oiseaux ont été recensés.', sentence: 0 },
  ],
}
const reply = (value: unknown) =>
  Response.json({ message: { content: JSON.stringify(value) } })
const mock = (value: unknown) =>
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(reply(value)))
afterEach(() => vi.unstubAllGlobals())

describe('services de modèles', () => {
  it.each([0, 1, 2, 3, 4])(
    'utilise le contrat du service %i',
    async provider => {
      const base = preset(provider)
      const key = 'test-value'
      const conn = {
        ...base,
        key: Redacted.make(key),
        model: 'test',
        url: base.url || 'https://example.org/v1/chat/completions',
      }
      const content = '{"ok":true}'
      const fetcher = vi
        .fn()
        .mockResolvedValue(
          Response.json(
            provider === 0
              ? { message: { content } }
              : provider === 3
                ? { content: [{ type: 'text', text: content }] }
                : { choices: [{ message: { content } }] },
          ),
        )
      vi.stubGlobal('fetch', fetcher)
      expect(
        await ask(conn, 'instructions', { article: 'text' }, signal),
      ).toEqual({ ok: true })
      const [url, options] = fetcher.mock.calls[0]!
      expect(url).toBe(conn.url)
      expect(options.redirect).toBe('error')
      expect(options.credentials).toBe('omit')
      expect(
        options.headers[provider === 3 ? 'x-api-key' : 'Authorization'],
      ).toBe(provider === 3 ? key : 'Bearer ' + key)
      expect(options.body).not.toContain(key)
      expect(JSON.parse(options.body).model).toBe('test')
    },
  )
  it('demande à Ollama un contexte à la mesure de la demande, et à lui seul', async () => {
    expect([0, 10240, 10241, 30720, 30721, 500000].map(contextSize)).toEqual([
      8192, 8192, 16384, 16384, 32768, 32768,
    ])
    const long = 'mot '.repeat(20000)
    const sent = async (
      provider: number,
      model: string,
      article: string,
      instructions = '',
    ) => {
      const content = '{}'
      const fetcher = vi
        .fn()
        .mockResolvedValue(
          Response.json(
            provider === 0
              ? { message: { content } }
              : provider === 3
                ? { content: [{ type: 'text', text: content }] }
                : { choices: [{ message: { content } }] },
          ),
        )
      vi.stubGlobal('fetch', fetcher)
      const base = preset(provider)
      const conn = {
        ...base,
        model,
        key: Redacted.make('test-value'),
        url: base.url || 'https://example.org/v1/chat/completions',
      }
      await ask(conn, instructions, { article }, signal)
      return JSON.parse(fetcher.mock.calls[0]![1].body)
    }
    expect(await sent(0, 'a', 'court')).toMatchObject({
      stream: false,
      format: 'json',
      options: { num_ctx: 8192 },
    })
    // The instructions take as much room as the documents.
    expect((await sent(0, 'b', 'court', long.slice(0, 20000))).options).toEqual(
      { num_ctx: 16384 },
    )
    // A smaller size would make Ollama reload the model at every stage.
    expect((await sent(0, 'c', long)).options).toEqual({ num_ctx: 32768 })
    expect((await sent(0, 'c', 'court')).options).toEqual({ num_ctx: 32768 })
    expect((await sent(0, 'd', 'court')).options).toEqual({ num_ctx: 8192 })
    for (const provider of [1, 2, 3, 4])
      expect(
        await sent(provider, 'e', long),
        String(provider),
      ).not.toHaveProperty('options')
  })
  it('refuse les adresses ambiguës, les appels distants en clair et la substitution du fournisseur', () => {
    expect(connectionError(c)).toBe('')
    for (const url of [
      'http://example.org',
      'https://user@example.org',
      'https://example.org?token=q',
      'javascript:alert()',
      'http://localhost.evil.org',
    ])
      expect(connectionError({ ...c, url })).not.toBe('')
    expect(
      connectionError({
        ...preset(2),
        key: Redacted.make('key'),
        url: 'https://example.org/',
      }),
    ).not.toBe('')
  })
  it('ne montre pas le contenu des erreurs du fournisseur', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('secret', { status: 401 })),
    )
    await expect(ask(c, '', {}, signal)).rejects.toThrow('Accès refusé')
  })
})
describe('sélection, composition, relecture', () => {
  it('utilise les titres et phrases des documents en mode extraits même si le modèle invente', async () => {
    mock({ plans: [p, { ...p, section: 'Hors sujet' }, { ...p, refs: [99] }] })
    const plans = await plan(c, b, signal)
    expect(plans).toEqual([p])
    mock({
      articles: [
        {
          ...candidate,
          title: 'Une invention',
          paragraphs: [{ sentence: 0, text: 'Il y en a 99.' }],
        },
      ],
    })
    const articles = await write(c, b, plans, signal)
    expect(articles[0]?.title).toBe(b.sources[0]?.title)
    expect(articles[0]?.paragraphs[0]?.text).toBe(
      'Les équipes ont compté 42 oiseaux en France.',
    )
    mock({ reviews: [{ article: 0, supported: true }] })
    expect(await review(c, b, articles, signal)).toEqual(articles)
  })
  it('refuse une référence inexistante, des chiffres inventés et une réponse mal structurée', async () => {
    for (const raw of [
      {},
      null,
      { articles: [{ ...candidate, title: 'Un total de 51 oiseaux' }] },
      {
        articles: [
          {
            ...candidate,
            paragraphs: [{ sentence: 2, text: 'une invention' }],
          },
        ],
      },
      {
        articles: [
          { ...candidate, paragraphs: [{ sentence: 0, text: '51 oiseaux.' }] },
        ],
      },
    ]) {
      mock(raw)
      await expect(
        write(c, { ...b, mode: 'summary' }, [p], signal),
      ).rejects.toThrow()
    }
  })
  it('refuse toute relecture absente, négative ou contradictoire', async () => {
    mock({ articles: [candidate] })
    const articles = await write(c, { ...b, mode: 'summary' }, [p], signal)
    expect(articles[0]?.title).toBe(candidate.title)
    for (const reviews of [
      [],
      [{ article: 0, supported: false }],
      [{ article: 0, supported: true, faithful: false, language: 'fr' }],
      [
        { article: 0, supported: true },
        { article: 0, supported: false },
      ],
    ]) {
      mock({ reviews })
      await expect(review(c, b, articles, signal)).rejects.toThrow(
        'aucun article',
      )
    }
  })
  it('exige deux sites effectivement cités si demandé', async () => {
    await expect(plan(c, { ...b, multi: true }, signal)).rejects.toThrow(
      'deux sites',
    )
    mock({ articles: [candidate] })
    await expect(write(c, { ...b, multi: true }, [p], signal)).rejects.toThrow()
  })
})
describe('détection locale', () => {
  it('limite la découverte des modèles à l’appareil', async () => {
    const request = vi
      .fn()
      .mockResolvedValue(
        Response.json({ data: [{ id: 'my-model' }, { ignored: 1 }] }),
      )
    vi.stubGlobal('fetch', request)
    expect(await discover(c, signal)).toEqual(['my-model'])
    expect(String(request.mock.calls[0]?.[0])).toBe(
      'http://localhost:11434/v1/models',
    )
    await expect(discover(preset(2), signal)).rejects.toThrow()
    expect(request).toHaveBeenCalledTimes(1)
  })
})

it('refuse une clé copiée dans le contenu ou renvoyée par le service', async () => {
  const sample = 'inert-sample'
  const conn = { ...c, key: Redacted.make(sample) }
  const fetcher = vi.fn().mockResolvedValue(reply({ echo: sample }))
  vi.stubGlobal('fetch', fetcher)
  await expect(ask(conn, '', { text: sample }, signal)).rejects.toThrow('clé')
  expect(fetcher).not.toHaveBeenCalled()
  await expect(ask(conn, '', {}, signal)).rejects.toThrow('format')
})

it('refuse une clé recopiée dans le nom du modèle ou son adresse', () => {
  const sample = 'sample-private-value'
  const conn = { ...c, key: Redacted.make(sample) }
  expect(connectionError({ ...conn, model: sample })).toContain('clé')
  expect(connectionError({ ...conn, url: conn.url + '/' + sample })).toContain(
    'clé',
  )
})

it('écarte les reformulations qui changent un pays, ajoutent une négation ou une phrase sans ancrage', async () => {
  for (const claim of [
    'En Italie, 42 oiseaux ont été recensés.',
    'Les oiseaux ne sont pas recensés en France.',
    'Les oiseaux ont été recensés en France. Le gouvernement démissionne.',
    'Le gouvernement annonce une réforme.',
  ]) {
    mock({
      articles: [{ ...candidate, paragraphs: [{ sentence: 0, text: claim }] }],
    })
    await expect(
      write(c, { ...b, mode: 'summary' }, [p], signal),
    ).rejects.toThrow('extraits')
  }
})

describe('rédaction multilingue', () => {
  const translated: Brief = { ...b, mode: 'translate', language: 'ar' }
  const paragraph = 'أحصت الفرق ٤٢ طائرا في فرنسا.'
  const story = {
    plan: 0,
    title: 'إحصاء في فرنسا',
    paragraphs: [{ sentence: 0, text: paragraph }],
  }
  it('envoie le choix de langue et retrouve la rubrique locale en conservant la citation originale', async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(reply({ plans: [{ ...p, section: 'البيئة' }] }))
      .mockResolvedValueOnce(reply({ articles: [story] }))
      .mockResolvedValueOnce(
        reply({
          reviews: [
            { article: 0, supported: true, faithful: true, language: 'ar' },
          ],
        }),
      )
    vi.stubGlobal('fetch', fetcher)
    const plans = await plan(c, translated, signal)
    expect(plans).toEqual([p])
    const articles = await write(c, translated, plans, signal)
    expect(articles[0]).toMatchObject({
      section: p.section,
      kind: 'Traduction IA',
      language: 'ar',
      paragraphs: [
        {
          text: paragraph,
          quote: 'Les équipes ont compté 42 oiseaux en France.',
          source: 0,
        },
      ],
    })
    expect(await review(c, translated, articles, signal)).toEqual(articles)
    const payloads = fetcher.mock.calls.map(([, options]) =>
      JSON.parse(JSON.parse(options.body).messages[1].content),
    )
    expect(payloads[0].rubriques).toContain('البيئة')
    expect(payloads[1].plans[0].section).toBe('البيئة')
    for (const payload of payloads) expect(payload.language).toBe('ar')
  })
  it('refuse la traduction sans confirmation explicite de la langue et de la fidélité', async () => {
    mock({ articles: [story] })
    const articles = await write(c, translated, [p], signal)
    for (const check of [
      {},
      { faithful: false, language: 'ar' },
      { faithful: true, language: 'es' },
      { language: 'ar' },
    ]) {
      mock({ reviews: [{ article: 0, supported: true, ...check }] })
      await expect(review(c, translated, articles, signal)).rejects.toThrow(
        'aucun article',
      )
    }
  })
  it('ne perd pas un avis défavorable mal formé en présence d’un accord', async () => {
    mock({ articles: [story] })
    const articles = await write(c, translated, [p], signal)
    const yes = { article: 0, supported: true, faithful: true, language: 'ar' }
    const no = { ...yes, supported: false, faithful: false }
    for (const refusal of [
      { ...no, language: 'ar-EG' },
      { ...no, supported: 'false' },
      { ...no, article: '0' },
      { ...no, article: -1 },
      { ...no, article: 1 },
      null,
    ]) {
      for (const reviews of [
        [yes, refusal],
        [refusal, yes],
      ]) {
        mock({ reviews })
        await expect(review(c, translated, articles, signal)).rejects.toThrow(
          'aucun article',
        )
      }
    }
  })
  it.each([
    ['es', 'Los equipos no han contado 42 aves en Francia.'],
    ['fr', 'Les équipes n’ont pas compté 42 oiseaux en France.'],
    ['en', 'The teams didn’t count 42 birds in France.'],
    ['ar', 'لم تحص الفرق ٤٢ طائرا في فرنسا.'],
  ])(
    'refuse l’ajout d’une négation en %s avant la relecture',
    async (language, text) => {
      const title = language === 'ar' ? story.title : 'Inventaire'
      mock({
        articles: [{ ...story, title, paragraphs: [{ sentence: 0, text }] }],
      })
      await expect(
        write(c, { ...translated, language }, [p], signal),
      ).rejects.toThrow('extraits')
    },
  )
  it('accepte les formulations négatives fidèles et vérifie aussi le titre', () => {
    expect(cleanTranslation('Ningún resultado', 'Aucun résultat', 'es')).toBe(
      true,
    )
    expect(cleanTranslation('No hay resultados', 'Les résultats', 'es')).toBe(
      false,
    )
  })
  it('rejette une altération des chiffres, un alphabet incohérent, les liens et les contrôles de direction', async () => {
    for (const text of [
      'أحصت الفرق ٤٣ طائرا في فرنسا.',
      'أحصت الفرق طيورًا في فرنسا.',
      'Les équipes ont compté 42 oiseaux en France.',
      paragraph + ' https://example.org/',
      paragraph + '\u202e',
      paragraph + '<hr>',
    ]) {
      mock({ articles: [{ ...story, paragraphs: [{ sentence: 0, text }] }] })
      await expect(write(c, translated, [p], signal)).rejects.toThrow(
        'extraits',
      )
    }
  })
  it('bloque une négation omise dans une traduction espagnole', async () => {
    const brief = {
      ...translated,
      language: 'es',
      sources: [
        {
          ...b.sources[0]!,
          text: 'Les équipes ne comptent pas les oiseaux en France.',
        },
      ],
    }
    mock({
      articles: [
        {
          plan: 0,
          title: 'Un inventario en Francia',
          paragraphs: [
            { sentence: 0, text: 'Los equipos cuentan las aves en Francia.' },
          ],
        },
      ],
    })
    await expect(write(c, brief, [p], signal)).rejects.toThrow('extraits')
  })
})

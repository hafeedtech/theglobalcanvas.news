import { describe, expect, it } from 'vitest'

import { archive } from './archive'
import {
  importEdition,
  move,
  numbersMatch,
  restore,
  storageKey,
  supported,
  validArticle,
  validDate,
  validEdition,
  webUrl,
} from './domain'
import { parseFeed, rank } from './feeds'
import { measures, mentions } from './graphics'
import { initialLibrary } from './state'

const date = '2026-01-21'
const demo = archive(date)
const article = demo.articles[0]!
const p = article.paragraphs[0]!
describe('édition locale', () => {
  it('garde les archives et références cohérentes', () => {
    expect(demo.articles.filter(a => !validArticle(a, demo))).toEqual([])
    expect(validEdition(demo)).toBe(true)
    expect(importEdition(JSON.stringify({ ...demo, key: 'NEVER' }))).toEqual({
      ...demo,
      imported: true,
      sources: demo.sources.map(s => ({ ...s, origin: 'Document importé' })),
    })
  })
  it('rejette les sources absentes, les citations inventées et les nouveaux chiffres', () => {
    expect(supported({ ...p, source: -1 }, demo.sources)).toBe(false)
    expect(
      supported(
        { ...p, quote: 'Une phrase entièrement inventée.' },
        demo.sources,
      ),
    ).toBe(false)
    expect(
      supported({ ...p, text: 'Nous sommes en 2100.' }, demo.sources),
    ).toBe(false)
    expect(supported({ ...p, quote: ' ' }, demo.sources)).toBe(false)
    expect(validArticle({ ...article, title: 'En 2160' }, demo)).toBe(false)
    expect(validArticle({ ...article, paragraphs: [] }, demo)).toBe(false)
  })
  it.each([
    'javascript:alert(1)',
    'data:text/html,test',
    'file:///hello',
    'https://user:pass@example.org',
    '//example.org',
    'https://example.org/article?api_key=example',
    'https://example.org/article#access_token=example',
  ])('refuse %s', url => {
    expect(webUrl(url)).toBe(false)
    const source = { ...demo.sources[0], url }
    expect(() =>
      importEdition(
        JSON.stringify({
          ...demo,
          sources: [source, ...demo.sources.slice(1)],
        }),
      ),
    ).toThrow()
  })
  it('compare les grandeurs, signes et décimales sans séparer les milliers', () => {
    expect(numbersMatch('9 500,3', '9 500.3')).toBe(true)
    for (const value of ['9', '500', '9500 %', '9500 millions', '−9500'])
      expect(numbersMatch(value, '9 500')).toBe(false)
  })
  it('vérifie la structure et les limites à l’import', () => {
    for (const patch of [
      { version: 2 },
      { sources: [] },
      { sections: [''] },
      { sections: [] },
      { articles: [{ ...article, photo: 'https://remote.invalid' }] },
      { date: '2026-02-29' },
      { name: 'x'.repeat(81) },
    ])
      expect(() =>
        importEdition(JSON.stringify({ ...demo, ...patch })),
      ).toThrow()
    expect(validDate('2024-02-29')).toBe(true)
  })
  it('ne remplace jamais un stockage illisible lors de la lecture', () => {
    localStorage.setItem(storageKey, 'oops')
    const fallback = initialLibrary(date)
    expect(restore(fallback).warning).not.toBe('')
    expect(localStorage.getItem(storageKey)).toBe('oops')
    localStorage.setItem(storageKey, JSON.stringify(fallback))
    expect(restore(fallback)).toEqual({ library: fallback, warning: '' })
  })
  it('réordonne sans modifier l’original', () => {
    const before = [1, 2, 3]
    expect(move(before, 0, 2)).toEqual([2, 3, 1])
    expect(move(before, 1, -1)).toEqual(before)
    expect(before).toEqual([1, 2, 3])
  })
  it('calcule les lieux et mesures à partir du texte', () => {
    expect(mentions([article]).map(p => p.name)).toEqual([
      'Groenland',
      'Antarctique',
    ])
    expect(mentions([demo.articles[5]!]).map(p => p.name)).toContain('Kenya')
    expect(measures(article).map(v => v.value)).toEqual([450, 9000])
    expect(measures(demo.articles[2]!).map(v => v.value)).toEqual([
      585, 452, 113,
    ])
  })
})
describe('flux', () => {
  const title = 'Un titre'
  const text = 'Le communiqué fournit un extrait daté de la publication.'
  const url = 'https://example.org/a'
  const item =
    '<item><title>' +
    title +
    '</title><description>&lt;img src="https://invalid.invalid/"/&gt; ' +
    text +
    '</description><link>' +
    url +
    '</link><pubDate>Wed, 21 Jan 2026 10:00:00 GMT</pubDate></item>'
  const expected = [{ title, date, text, url, origin: 'Flux' }]
  it('lit RSS en texte sans charger les médias et dédoublonne', () => {
    expect(
      parseFeed('<rss><channel>' + item + item + '</channel></rss>'),
    ).toEqual(expected)
  })
  it('lit les blocs CDATA sans interpréter leur contenu HTML', () => {
    const withCdata = item.replace(
      /<description>.*?<\/description>/,
      '<description><![CDATA[<img src="https://invalid.invalid/"> ' +
        text +
        ']]></description>',
    )
    expect(
      parseFeed('<rss><channel>' + withCdata + '</channel></rss>'),
    ).toEqual(expected)
    expect(parseFeed(withCdata.replace(']]>', ''))).toEqual([])
  })
  it('lit Atom', () => {
    expect(
      parseFeed(
        '<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>' +
          title +
          '</title><link href="' +
          url +
          '"/><updated>' +
          date +
          '</updated><summary>' +
          text +
          '</summary></entry></feed>',
      ),
    ).toEqual(expected)
  })
  it('privilégie la publication sur la mise à jour quel que soit l’ordre des dates Atom', () => {
    const published = '<published>2019-10-10T12:00:00Z</published>'
    const updated = '<updated>' + date + 'T10:00:00Z</updated>'
    const feed = (fields: string) =>
      parseFeed(
        '<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>' +
          title +
          '</title><link href="' +
          url +
          '"/>' +
          fields +
          '<summary>' +
          text +
          '</summary></entry></feed>',
      )
    for (const fields of [updated + published, published + updated]) {
      const entries = feed(fields)
      expect(entries[0]?.date).toBe('2019-10-10')
      expect(rank(entries, '', date)).toEqual([])
    }
    expect(feed(updated + '<published>illisible</published>')).toEqual([])
    expect(feed(updated)).toEqual(expected)
  })
  it('écarte les dates absentes, les entités, les liens arbitraires et les erreurs', () => {
    for (const xml of [
      item.replace(url, 'javascript:alert(1)'),
      item.replace('pubDate', 'abc'),
      '<!DOCTYPE rss>' + item,
      'oops',
      '<entry/>',
    ])
      expect(parseFeed(xml)).toEqual([])
  })
})
describe('collecte automatique', () => {
  it('écarte les doublons, les textes anciens et ceux datés du futur', () => {
    const base = { ...demo.sources[0]!, date }
    const target = {
      ...base,
      title: 'Culture et économie',
      url: 'https://example.org/culture',
    }
    const result = rank(
      [
        base,
        base,
        target,
        { ...target, title: 'Trop tôt', date: '2027-01-21' },
        { ...base, title: 'Ancien', date: '2025-01-01' },
      ],
      'Economie',
      date,
    )
    expect(result).toEqual([target, base])
  })
})

it('réserve de la place à plusieurs éditeurs à pertinence égale', () => {
  const items = Array.from({ length: 18 }, (_, index) => ({
    ...demo.sources[0]!,
    date,
    title: 'Sujet ' + index,
    url: 'https://example.org/' + index,
  }))
  const other = { ...demo.sources[1]!, date: '2026-01-20' }
  const result = rank([...items, other], '', date)
  expect(result).toHaveLength(12)
  expect(result).toContain(other)
})

it('garde la mesure associée au chiffre', () => {
  expect(numbersMatch('42 km', '42 kg')).toBe(false)
  expect(numbersMatch('42 gigawatts', '42 tonnes')).toBe(false)
  expect(numbersMatch('42 °C', '42 °F')).toBe(false)
  expect(numbersMatch('42 €', '42 oiseaux')).toBe(false)
  expect(numbersMatch('42 gigawatts', '42 gigawatts')).toBe(true)
})

import { type Source, clean, fold, validSource, webUrl } from './domain'

export const feeds = [
  ['Franceinfo · Les titres', 'https://www.franceinfo.fr/titres.rss'],
  ['Franceinfo · Monde', 'https://www.franceinfo.fr/monde.rss'],
  ['Franceinfo · Culture', 'https://www.franceinfo.fr/culture.rss'],
  [
    'Ministère de l’Économie',
    'https://www.economie.gouv.fr/rss/toutesactualites',
  ],
  ['NASA · En anglais', 'https://www.nasa.gov/feed/'],
] satisfies [string, string][]

// Parse inert XML only. Never mount markup or fetch media embedded in a feed.
function plain(value: string) {
  return clean(
    value
      .replace(/<[^>]*>/g, ' ')
      .replace(/&(?:nbsp|amp|quot|apos|#039);/g, entity => {
        switch (entity) {
          case '&amp;':
            return '&'
          case '&quot;':
            return '"'
          case '&nbsp;':
            return ' '
          default:
            return '’'
        }
      }),
  )
}
// Some XML readers reject the CDATA blocks used for embedded HTML.
// Preserve their literal text without ever passing the HTML to a browser view.
function escapeCdata(xml: string) {
  const opening = '<![CDATA['
  const parts: string[] = []
  let cursor = 0
  for (;;) {
    const from = xml.indexOf(opening, cursor)
    if (from < 0) break
    const start = from + opening.length
    const end = xml.indexOf(']]>', start)
    if (end < 0) return ''
    parts.push(
      xml.slice(cursor, from),
      xml
        .slice(start, end)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;'),
    )
    cursor = end + 3
  }
  parts.push(xml.slice(cursor))
  return parts.join('')
}
export function parseFeed(xml: string): Source[] {
  if (xml.length > 2_000_000 || /<!DOCTYPE|<!ENTITY/i.test(xml)) return []
  const doc = new DOMParser().parseFromString(
    escapeCdata(xml),
    'application/xml',
  )
  if (doc.querySelector('parsererror')) return []
  const items: Source[] = []
  for (const item of Array.from(doc.querySelectorAll('item,entry')).slice(
    0,
    40,
  )) {
    const read = (selector: string) =>
      plain(item.querySelector(selector)?.textContent ?? '')
    // Selector lists return the first match in document order. An update
    // must not make an older publication eligible for the recent feed.
    const dates = Array.from(item.children)
    const dateField = (name: string) =>
      dates.find(node => node.localName === name)
    const published =
      dateField('published') ?? dateField('pubDate') ?? dateField('updated')
    const stamp = Date.parse(published?.textContent.trim() ?? '')
    if (!Number.isFinite(stamp)) continue
    const source: Source = {
      title: read('title'),
      url:
        item
          .querySelector('link[rel="alternate"],link:not([rel])')
          ?.getAttribute('href') ?? read('link'),
      date: new Date(stamp).toISOString().slice(0, 10),
      origin: 'Flux',
      text: read('description,summary,content').slice(0, 3500),
    }
    if (validSource(source) && !items.some(s => s.url === source.url))
      items.push(source)
  }
  return items
}
export async function collect(url: string, signal: AbortSignal) {
  if (!webUrl(url) || !url.startsWith('https://')) throw Error()
  const response = await fetch(url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(20000)]),
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
  })
  if (
    !response.ok ||
    Number(response.headers.get('content-length')) > 2_000_000
  )
    throw Error()
  const items = parseFeed(await response.text())
  if (!items.length) throw Error()
  return items
}

// Rank locally. The topic never appears in a request to a publisher.
export function rank(items: readonly Source[], topic: string, today: string) {
  const cutoff = Date.parse(today) - 7 * 86400000
  const seen = new Set<string>()
  const words = new Set(fold(topic).match(/[\p{L}\p{N}]{3,}/gu))
  const scored = items
    .flatMap(s => {
      const id = fold(clean(s.title))
      if (
        Date.parse(s.date) < cutoff ||
        s.date > today ||
        seen.has(id) ||
        seen.has(s.url)
      )
        return []
      seen.add(id)
      seen.add(s.url)
      const article = fold(s.title + ' ' + s.text)
      const score = [...words].filter(word => article.includes(word)).length
      return [{ s, score }]
    })
    .sort((a, b) => b.score - a.score || b.s.date.localeCompare(a.s.date))
  // Interleave equally relevant publishers so a busy feed cannot take
  // all twelve slots simply because it was fetched first.
  const positions = new Map<string, number>()
  const balanced = scored
    .map(({ s, score }) => {
      const host = new URL(s.url).hostname.replace(/^www\./, '')
      const position = positions.get(host) ?? 0
      positions.set(host, position + 1)
      return { s, position, score }
    })
    .sort((a, b) => b.score - a.score || a.position - b.position)
  const selected: Source[] = []
  let remaining = 24000
  for (const { s } of balanced) {
    if (selected.length === 12) break
    if (s.text.length > remaining) continue
    remaining -= s.text.length
    selected.push(s)
  }
  return selected
}
export async function collectNews(
  topic: string,
  today: string,
  signal: AbortSignal,
) {
  const results = await Promise.allSettled(
    feeds.map(([, url]) => collect(url, signal)),
  )
  const items = results.flatMap(result =>
    result.status === 'fulfilled' ? result.value : [],
  )
  return rank(items, topic, today)
}

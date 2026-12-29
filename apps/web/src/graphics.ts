import { type Article, type Edition, clean, fold, latinDigits } from './domain'
import { atlas } from './globe'
import { bundled } from './languages'
import { readingArticle } from './reading'
import { articleLink, journalLink } from './routes'
import { type Model, previewingSample, typed } from './state'
import { type H, button, icon, navLink } from './ui'

// Representative points, not event locations or political boundaries.
const places: [string, number, number][] = [
  ['FR', 46, 2],
  ['ES', 40, -4],
  ['PT', 39, -8],
  ['IT', 42, 12],
  ['DE', 51, 10],
  ['BE', 51, 4],
  ['CH', 47, 8],
  ['GB', 54, -2],
  ['IE', 53, -8],
  ['SE', 62, 16],
  ['NO', 63, 10],
  ['IS', 65, -19],
  ['GL', 72, -41],
  ['PL', 52, 19],
  ['UA', 49, 32],
  ['RU', 60, 90],
  ['TR', 39, 35],
  ['GR', 39, 22],
  ['CN', 35, 105],
  ['IN', 22, 79],
  ['JP', 36, 138],
  ['KR', 36, 128],
  ['PK', 30, 70],
  ['IR', 32, 53],
  ['IL', 31, 35],
  ['LB', 34, 36],
  ['SY', 35, 38],
  ['JO', 31, 36],
  ['SA', 24, 45],
  ['VN', 16, 107],
  ['ID', -3, 115],
  ['PH', 12, 123],
  ['TH', 15, 101],
  ['AU', -25, 134],
  ['NZ', -41, 174],
  ['AQ', -81, 0],
  ['CA', 57, -106],
  ['US', 38, -97],
  ['MX', 23, -102],
  ['CU', 22, -79],
  ['BR', -10, -53],
  ['AR', -36, -64],
  ['CO', 4, -73],
  ['PE', -10, -76],
  ['CL', -32, -71],
  ['MA', 32, -6],
  ['DZ', 28, 2],
  ['TN', 34, 9],
  ['EG', 27, 30],
  ['SD', 15, 30],
  ['KE', 0, 38],
  ['ET', 9, 40],
  ['ZA', -30, 25],
  ['NG', 9, 8],
  ['BF', 12, -2],
  ['SN', 14, -14],
  ['ML', 17, -4],
  ['CM', 5, 12],
  ['MG', -19, 47],
]
const aliases: Readonly<Record<string, readonly string[]>> = {
  GL: ['غرينلاند', 'جرينلاند'],
  AQ: ['القارة القطبية الجنوبية', 'أنتاركتيكا'],
  VN: ['Vietnam'],
  ZA: ['جنوب أفريقيا', 'جنوب إفريقيا'],
  US: ['الولايات المتحدة الأمريكية'],
}
function placePatterns(language: string) {
  const local = new Intl.DisplayNames(language, { type: 'region' })
  const names = [...new Set([...bundled, language])].map(
    code => new Intl.DisplayNames(code, { type: 'region' }),
  )
  return places.map(([code, lat, lon]) => {
    const candidates = [
      ...names.map(n => n.of(code) ?? ''),
      ...(aliases[code] ?? []),
    ]
    const literals = Array.from(
      new Set(candidates.filter(Boolean).map(fold)),
    ).map(name => {
      const escaped = name.replace(/[.*+?^\x24{}()|[\]\\]/gu, '\\$&')
      return /^\p{Script=Arab}/u.test(name) ? 'و?' + escaped : escaped
    })
    const pattern = new RegExp(
      '(?<![\\p{L}-])(?:' + literals.join('|') + ')(?![\\p{L}-])',
      'u',
    )
    return { name: local.of(code) ?? code, lat, lon, pattern }
  })
}
const placeCache = new Map<string, ReturnType<typeof placePatterns>>()
export function mentions(articles: readonly Article[], language = 'fr') {
  const texts = articles.map(a =>
    fold([a.title, ...a.paragraphs.map(p => p.text)].join(' ')),
  )
  const regions = placeCache.get(language) ?? placePatterns(language)
  placeCache.set(language, regions)
  return regions.flatMap(({ name, lat, lon, pattern }) => {
    const matches = texts.flatMap((t, i) => (pattern.test(t) ? [i] : []))
    return matches.length ? [{ name, lat, lon, matches }] : []
  })
}
export function measures(a: Article) {
  const items = a.paragraphs
    .flatMap((p, index) => {
      const text = clean(p.text)
      return [
        ...latinDigits(text).matchAll(
          /(?<![\d.,−+-])(\d+(?: \d{3})*(?:[.,]\d+)?)\s*(?:(gigawatts?|gigavatios?|غيغاواط|جيجاواط|GW)|(kilomètres?|kilometers?|kilómetros?|km|كيلومتر|كم)|(millions? d’euros|millions? euros?|millones de euros|مليون يورو)|(milliards? de tonnes|billions? (?:tonnes?|tons?)|mil millones de toneladas|مليار طن)|(%|por ciento|percent|بالمئة|في المئة))(?!\p{L})/giu,
        ),
      ].map(m => ({
        index,
        label: text.slice(m.index, m.index + m[0].length),
        value: Number(m[1]?.replaceAll(' ', '').replace(',', '.')),
        unit: m.slice(2).findIndex(value => value !== undefined),
      }))
    })
    .filter(item => Number.isFinite(item.value) && item.value > 0)
  const unit = items.find(item =>
    items.some(o => o.unit === item.unit && o.index !== item.index),
  )?.unit
  return items.filter(item => item.unit === unit).slice(0, 6)
}
export function chart(h: H, a: Article) {
  const values = measures(a)
  if (!values.length) return null
  const max = Math.max(...values.map(v => v.value))
  return h.figure.class('inset').children(
    h.h3(icon(h, 'chart'), h.t(' Chiffres du texte')),
    h.p
      .class('muted')
      .children(
        h.t(
          'Même unité, périodes ou périmètres parfois différents. Les valeurs ne s’additionnent pas.',
        ),
      ),
    values.map(v =>
      h.div
        .class('measure')
        .children(
          h.strong(v.label),
          h.div
            .class('track')
            .children(h.span.style({ width: 100 * (v.value / max) + '%' })),
          h.small(a.paragraphs[v.index]?.text),
        ),
    ),
  )
}
export function dataView(
  h: H,
  e: Edition,
  visible: readonly Article[],
  m: Model,
  motion: { still: boolean; theme: string },
) {
  const selected = m.selectedPlace
  const articles = visible.map(a => readingArticle(a, h.language))
  const points = mentions(articles, h.language)
  const chosen = points.find(p => p.name === selected)
  const counts = e.sections
    .map(s => ({ s, n: articles.filter(a => a.section === s).length }))
    .filter(x => x.n > 0)
  return h.section.class('data').children(
    h.h2(h.t('L’édition en données')),
    h.div.class('graphics', !points.length && 'single').children(
      h.div.class('bars').children(
        h.h3(h.t('Articles par rubrique')),
        counts.map(({ s, n }) => {
          // Sample sections have no corresponding page in the active paper.
          const bar =
            m.page === 'discovery'
              ? h.div.class('bar')
              : h.a.class('route', 'bar').attr('href', h.url(journalLink(e, s)))
          return bar.children(
            h.span(h.sectionLabel(s)),
            h.span
              .class('track')
              .children(
                h.span.style({ width: (100 * n) / articles.length + '%' }),
              ),
            h.b(String(n)),
          )
        }),
        h.small(
          h.t(
            articles.length === 1
              ? '{0} article visible dans votre édition.'
              : '{0} articles visibles dans votre édition.',
            articles.length,
          ),
        ),
      ),
      points.length > 0 &&
        h.div.class('map').children(
          h.h3(h.t('Lieux cités')),
          h.button
            .class('world')
            .attrs({
              type: 'button',
              'aria-label': h.t('Faire tourner le globe'),
              'aria-keyshortcuts': 'ArrowLeft ArrowRight ArrowUp ArrowDown',
              title: h.t(
                'Faites glisser le globe ou utilisez les flèches du clavier.',
              ),
            })
            .children(
              atlas(
                h,
                {
                  ...motion,
                  places: points.map(({ name, lat, lon }) => ({
                    name,
                    lat,
                    lon,
                  })),
                  selected: chosen ? points.indexOf(chosen) : -1,
                },
                // A second tap on the chosen place lets the globe turn again.
                index => {
                  const name = points[index]?.name ?? ''
                  return typed('selectedPlace', name === selected ? '' : name)
                },
              ),
            ),
          h.div
            .class('chips')
            .children(
              points.map(p =>
                button(
                  h,
                  p.name,
                  typed('selectedPlace', p.name === selected ? '' : p.name),
                  p === chosen ? 'chip selected' : 'chip',
                ),
              ),
            ),
          chosen &&
            chosen.matches.map(i => {
              const a = articles[i]
              return (
                a &&
                navLink(
                  h,
                  a.title,
                  articleLink(a, previewingSample(m)),
                  'result',
                )
              )
            }),
          h.small(
            h.t(
              'Mentions repérées dans les textes, sans localisation des événements. Liste de lieux non exhaustive. Fond Natural Earth.',
            ),
          ),
        ),
    ),
  )
}

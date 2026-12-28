import { Component } from 'effect/ui'
import type { Html } from 'effect/ui/html'

import { type Article, type Edition, dateLabel } from './domain'
import { type Translate, editionLabel, sectionLabel, translator } from './i18n'
import { type Icon, icon } from './icons'
import {
  bundled,
  isBundled,
  languageItems,
  languages,
  nativeNames,
} from './languages'
import { articleLanguages, editionLanguages } from './reading'
import { localHref } from './routes'
import { type Model, Msg, changeArticle } from './state'

export { type Icon, icon } from './icons'

const Picker = Component.lazy('Picker', () =>
  import('./picker').then(module => module.Picker),
)
export type H = Html.H<Msg> & {
  t: Translate
  language: string
  url: (path: string) => string
  dateLabel: (iso: string, long?: boolean) => string
  sectionLabel: (section: string) => string
  editionLabel: (name: string) => string
}
// Bind helpers to one render, without mutating the framework's shared builder.
export function viewHelpers(html: Html.H<Msg>, m: Model): H {
  const language = m.language
  const t = translator(language, m.dictionaries)
  const builder: Html.H<Msg> = Object.create(html)
  return Object.assign(builder, {
    t,
    language,
    url: (path: string) => localHref(path, language),
    dateLabel: (iso: string, long = false) => dateLabel(iso, long, language),
    sectionLabel: (section: string) => sectionLabel(t, section),
    editionLabel: (name: string) => editionLabel(t, name),
  })
}
export const button = (
  h: H,
  label: string,
  msg: Msg,
  cls = '',
  symbol?: Icon,
) =>
  h.button
    .class(cls)
    .attr('type', 'button')
    .on('click', msg)
    .children(symbol && icon(h, symbol), label)
export const navLink = (
  h: H,
  label: string,
  href: string,
  cls = '',
  symbol?: Icon,
) =>
  h.a
    .class('route', cls)
    .attr('href', h.url(href))
    .children(symbol && icon(h, symbol), label)
export const navIcon = (h: H, label: string, href: string, symbol: Icon) =>
  h.a
    .class('route', 'tool')
    .attrs({ href: h.url(href), title: label, 'aria-label': label })
    .children(icon(h, symbol))
export const tool = (h: H, label: string, symbol: Icon, msg: Msg, on = false) =>
  h.button
    .class('tool', on && 'on')
    .attrs({ type: 'button', title: label, 'aria-label': label })
    .on('click', msg)
    .children(icon(h, symbol, on && symbol === 'bookmark'))
export const bookmark = (h: H, e: Edition, a: Article, i: number) =>
  tool(
    h,
    h.t(
      a.saved ? 'Retirer des favoris · {0}' : 'Ajouter aux favoris · {0}',
      a.title,
    ),
    'bookmark',
    changeArticle(e, i, { saved: !a.saved }),
    a.saved,
  )
export const link = (h: H, label: string, url: string) =>
  h.a
    .attrs({ href: url, target: '_blank', rel: 'noopener noreferrer' })
    .children(label, ' ', icon(h, 'external'))
export const sourceIds = (a: Article) => [
  ...new Set(a.paragraphs.map(p => p.source)),
]
export const label = (h: H, e: Edition, a: Article) => {
  const date = e.sources[a.paragraphs[0]?.source ?? -1]?.date
  return h.div
    .class('kicker')
    .children(
      h.strong.attr('dir', 'auto').children(h.sectionLabel(a.section)),
      date && h.time.attr('datetime', date).children(h.dateLabel(date)),
    )
}
export const photo = (h: H, a: Article) =>
  h.img.class('photo').attrs({ src: '/photos/' + a.photo + '.jpg', alt: '' })
export const countSources = (h: H, n: number) =>
  h.t(n === 1 ? '{0} source' : '{0} sources', n)
export const caution =
  'Les agents IA peuvent se tromper. Gardez un esprit critique et consultez les sources originales.'
export const field = (
  h: H,
  label: string,
  value: string,
  update: (value: string) => Msg,
  limit: number,
  placeholder = '',
  type = 'text',
) =>
  h.label.class('field').children(
    label,
    h.input
      .attrs({
        type,
        dir: ['url', 'password', 'date'].includes(type) ? 'ltr' : 'auto',
        ...(type === 'search' ? { autofocus: '' } : {}),
        placeholder,
        maxlength: String(limit),
        autocomplete: 'off',
      })
      .value(value)
      .on('input', ev => update(ev.value)),
  )
export const area = (
  h: H,
  label: string,
  value: string,
  update: (value: string) => Msg,
  limit: number,
  placeholder = '',
) =>
  h.label.class('field').children(
    label,
    h.textarea
      .attrs({ dir: 'auto', placeholder, maxlength: String(limit), rows: '4' })
      .value(value)
      .on('input', ev => update(ev.value)),
  )
const pickerFallback =
  (h: H, label: string) => (state: Component.Lazy.Result) =>
    h.div
      .class('field picker-pending')
      .children(
        label,
        state._tag === 'Failure' &&
          h.small
            .attr('role', 'alert')
            .children(h.t('Commande indisponible. Rechargez la page.')),
      )
export function select<T>(
  h: H,
  key: string,
  label: string,
  values: readonly T[],
  current: T,
  title: (x: T) => string,
  update: (x: T) => Msg,
) {
  return Picker(h, {
    key,
    fallback: pickerFallback(h, label),
    props: {
      label,
      value: String(values.indexOf(current)),
      items: values.map((x, index) => ({
        value: String(index),
        label: title(x),
      })),
      dismiss: h.t('Fermer'),
    },
    onEmit: { Picked: ({ value }) => update(values[Number(value)] ?? current) },
  })
}

export function languageSelect(
  h: H,
  label: string,
  primary = h.language,
  extra?: readonly string[],
) {
  const available = extra
    ? languages.filter(code => code !== primary && !extra.includes(code))
    : languages
  return Picker(h, {
    fallback: pickerFallback(h, label),
    key: extra ? 'more-languages' : 'language',
    props: {
      label,
      value: extra ? null : primary,
      items: languageItems(available, h.language),
      search: h.t('Rechercher une langue'),
      empty: h.t('Aucun résultat'),
      dismiss: h.t('Fermer'),
    },
    onEmit: {
      Picked: ({ value }) =>
        extra
          ? Msg.ToggledLanguage({ language: value })
          : Msg.ChangedLanguage({ language: value }),
    },
  })
}

export function readingLanguages(h: H, m: Model, e: Edition) {
  const story = m.page === 'reader' ? e.articles[m.index] : undefined
  const codes = story
    ? articleLanguages(story, e.language)
    : editionLanguages(e, m.page === 'discovery')
  if (codes.length < 2) return null
  return compactLanguages(h, codes, 'reading')
}

export function footerLanguages(h: H) {
  const codes = isBundled(h.language) ? bundled : [...bundled, h.language]
  return compactLanguages(h, codes, 'footer')
}

function compactLanguages(
  h: H,
  codes: readonly string[],
  compact: 'reading' | 'footer',
) {
  const footer = compact === 'footer'
  const label = h.t(footer ? 'Langue de l’interface' : 'Langue')
  return Picker(h, {
    key: compact + '-language',
    fallback: state =>
      state._tag === 'Failure'
        ? pickerFallback(h, label)(state)
        : h.span
            .class('language-loading')
            .attr('dir', 'ltr')
            .children(h.language.toUpperCase()),
    props: {
      label,
      value: codes.includes(h.language) ? h.language : null,
      compact,
      items: codes.map(code => ({
        value: code,
        label: nativeNames.get(code)!,
      })),
      dismiss: h.t('Fermer'),
    },
    onEmit: {
      Picked: ({ value }) =>
        footer
          ? Msg.ChangedLocale({ language: value })
          : Msg.ChangedLanguage({ language: value }),
    },
  })
}
export const toggle = (h: H, label: string, on: boolean, msg: Msg) =>
  h.button
    .class('toggle')
    .attrs({
      type: 'button',
      role: 'switch',
      'aria-checked': on ? 'true' : 'false',
    })
    .on('click', msg)
    .children(label, h.span.class('switch'))

import { Schema } from 'effect'
import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { Combobox, Select } from 'effect/ui/kit'

import { fold } from './domain'
import { icon } from './icons'

const Item = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  alias: Schema.optional(Schema.String),
})
const Message = UiSchema.TaggedEnum({
  Opened: {},
  Closed: {},
  Typed: { query: Schema.String },
  Chose: { value: Schema.String },
})
const Events = UiSchema.TaggedEnum({ Picked: { value: Schema.String } })

// Open state and search text belong only to this control. The caller owns
// the selected value and receives an event only for a listed option.
export const Picker = Html.component({
  name: 'Picker',
  props: Schema.Struct({
    label: Schema.String,
    items: Schema.Array(Item),
    value: Schema.NullOr(Schema.String),
    search: Schema.optional(Schema.String),
    empty: Schema.optional(Schema.String),
    compact: Schema.optional(Schema.Literals(['reading', 'footer'])),
    dismiss: Schema.String,
  }),
  model: Schema.Struct({ open: Schema.Boolean, query: Schema.String }),
  message: Message,
  events: Events,
  restore: false,
}).make({
  init: () => ({ open: false, query: '' }),
  update: {
    Opened: $ => $.evolve({ open: true }),
    Closed: $ => $.set({ open: false, query: '' }),
    Typed: ($, { query }) => $.evolve({ query }),
    Chose: ($, { value }) =>
      $.set({ open: false, query: '' }).emit(Events.Picked({ value })),
  },
  view: (h, { open, query }) => {
    const { items, value, compact, search, empty, label, dismiss } = h.props
    const current = items.find(item => item.value === value)
    const accessibleName = {
      'aria-label': label,
      ...(current ? { 'aria-description': current.label } : {}),
    }
    const props = {
      items,
      value,
      open,
      modal: false,
      sideOffset: 6,
      collisionPadding: 10,
      dismissLabel: dismiss,
    }
    const onEmit = {
      RequestedOpen: () => Message.Opened(),
      RequestedClose: () => Message.Closed(),
      Picked: ({ value }: { value: unknown }) =>
        typeof value === 'string' && items.some(item => item.value === value)
          ? Message.Chose({ value })
          : undefined,
      Settled: () => undefined,
    }
    const positioner = h.div.class('picker-layer')
    const popup = h.div.class('picker-panel')
    const row = h.div.class('picker-row')
    const arrow = icon(h, 'down')
    if (!search)
      return Select(h, {
        props: {
          ...props,
          alignItemWithTrigger: false,
          align: compact ? 'end' : 'start',
        },
        onEmit,
        view: s =>
          h.div
            .class(
              compact === 'footer'
                ? 'footer-language'
                : compact
                  ? 'language-picker'
                  : 'field picker',
            )
            .children(
              !compact && s.label(h.div).children(label),
              s
                .trigger(h.button.class('picker-button').attrs(accessibleName))
                .children(
                  compact === 'footer' && icon(h, 'globe'),
                  compact === 'footer' && current
                    ? h.span
                        .attrs({ dir: 'auto', lang: current.value })
                        .children(current.label)
                    : compact
                      ? h.span
                          .attr('dir', 'ltr')
                          .children(value?.toUpperCase() ?? label)
                      : s.value(h.span.attr('dir', 'auto')),
                  arrow,
                ),
              s.positioner(positioner).children(
                s.popup(popup.attr('aria-label', label)).children(
                  items.map(({ value, label }) =>
                    s.item({ element: row, value }).children(
                      s
                        .itemText(
                          h.div.attrs({
                            dir: 'auto',
                            ...(compact ? { lang: value } : {}),
                          }),
                        )
                        .children(label),
                      s
                        .itemIndicator({ element: h.span, value })
                        ?.children(icon(h, 'check')),
                    ),
                  ),
                ),
              ),
            ),
      })
    const filter = fold(query.trim())
    // Typing a code and pressing Enter must not select a longer name
    // that happens to contain it (for instance "it" in another language).
    const matches = filter
      ? items
          .filter(item =>
            [item.value, item.label, item.alias ?? ''].some(term =>
              fold(term).includes(filter),
            ),
          )
          .sort(
            (a, b) => Number(b.value === filter) - Number(a.value === filter),
          )
      : items
    const aliases = new Map(matches.map(item => [item.value, item.alias]))
    return Combobox(h, {
      props: {
        ...props,
        align: 'start',
        inputValue: query,
        filteredItems: matches,
        autoHighlight: true,
      },
      onEmit: {
        ...onEmit,
        RequestedInputValue: ({ inputValue, reason }) =>
          reason === 'input-change' || reason === 'input-clear'
            ? Message.Typed({ query: inputValue })
            : undefined,
        Highlighted: () => undefined,
      },
      view: c =>
        h.div.class('field picker language-field').children(
          c.label(h.div).children(label),
          c.inputGroup(h.div.class('picker-input')).children(
            value && !open
              ? h.span
                  .class('language-code')
                  .attr('dir', 'ltr')
                  .children(value.toUpperCase())
              : icon(h, 'search'),
            c.input(
              h.input.attrs({
                ...accessibleName,
                dir: 'auto',
                placeholder: open ? search : (current?.label ?? search),
                autocomplete: 'off',
                spellcheck: 'false',
                maxlength: '60',
              }),
            ),
            c.trigger(h.button.attr('aria-label', label)).children(arrow),
          ),
          c.positioner(positioner).children(
            c.popup(popup).children(
              c.empty(h.div.class('picker-empty')).children(empty),
              c.list(h.div).children(
                c.items.map(({ value, label }) => {
                  const alias = aliases.get(value)
                  return c
                    .item({ element: row, value })
                    .children(
                      h.span
                        .class('language-code')
                        .attr('dir', 'ltr')
                        .children(value.toUpperCase()),
                      h.span
                        .attrs({ lang: value, dir: 'auto' })
                        .children(label),
                      alias &&
                        fold(alias) !== fold(label) &&
                        h.small.attr('dir', 'auto').children(alias),
                      c
                        .itemIndicator({ element: h.span, value })
                        ?.children(icon(h, 'check')),
                    )
                }),
              ),
            ),
          ),
        ),
    })
  },
})

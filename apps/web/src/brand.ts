import { Effect, Schema, Stream } from 'effect'
import { Component, Subscription, UiSchema } from 'effect/ui'
import { Html, HtmlCommand, HtmlSubscription } from 'effect/ui/html'

import { globe } from './globe'
import { Routes } from './routes'
import { type Model, Msg, showFirstEdition } from './state'
import * as Typewriter from './typewriter'
import type { H } from './ui'

const word = <M>(h: Html.H<M>, frame: Typewriter.Typewriter) => {
  const visible = Typewriter.visibleLength(frame)
  const blink = frame._tag !== 'Typing' && frame._tag !== 'Erasing'
  return h.span
    .class('word-line')
    .attr('dir', 'ltr')
    .attr('aria-hidden', 'true')
    .children(
      h.span(
        '\u200b' +
          Typewriter.BRAND.slice(
            0,
            Math.min(Typewriter.BRAND_NAME_LENGTH, visible),
          ),
      ),
      h.span
        .class('brand-end')
        .children(
          Typewriter.BRAND.slice(
            Typewriter.BRAND_NAME_LENGTH,
            Math.max(visible, Typewriter.BRAND_NAME_LENGTH),
          ),
        ),
      // The cursor takes the colour of what it follows: the accent after the
      // dot, the ink of the name before it.
      h.span.class(
        'underscore',
        blink && 'cursor',
        visible > Typewriter.BRAND_NAME_LENGTH && 'brand-end',
      ),
    )
}

// Both links read the same frame and send clicks to a single clock.
const FrameMessage = UiSchema.TaggedEnum({
  Ticked: {},
  Clicked: {},
  Settled: {},
  Visibility: { visible: Schema.Boolean },
})
export const BrandAnimation = Html.component({
  name: 'BrandAnimation',
  props: Schema.Struct({ paused: Schema.Boolean }),
  model: Schema.Struct({
    frame: Typewriter.Typewriter,
    visible: Schema.Boolean,
  }),
  message: FrameMessage,
  shares: {
    value: ({ model, props }) =>
      props.paused ? Typewriter.Typewriter.Idle() : model.frame,
    receives: ['Clicked'],
  },
  restore: false,
}).make({
  init: () => ({ frame: Typewriter.Typewriter.Idle(), visible: true }),
  update: {
    Ticked: $ => $.evolve({ frame: Typewriter.step($.model.frame) }),
    Settled: $ => $.evolve({ frame: Typewriter.Typewriter.Idle() }),
    Clicked: $ =>
      $.props.paused
        ? $.model
        : $.evolve({ frame: Typewriter.reverse($.model.frame) }),
    Visibility: ($, { visible }) => $.evolve({ visible }),
  },
  subscriptions: ({ model, props }) => [
    HtmlSubscription.onVisibility(visible =>
      FrameMessage.Visibility({ visible }),
    ),
    props.paused &&
      model.frame._tag !== 'Idle' &&
      Subscription.make('settle', Stream.make(FrameMessage.Settled())),
    !props.paused &&
      model.visible &&
      Subscription.make('wordmark', Typewriter.interval(model.frame), delay =>
        Stream.tick(delay).pipe(
          Stream.drop(1),
          Stream.as(FrameMessage.Ticked()),
        ),
      ),
  ],
})

const LinkMessage = UiSchema.TaggedEnum({ Clicked: {} })
const Wordmark = Html.component({
  name: 'Wordmark',
  props: Schema.Struct({ href: Schema.String, label: Schema.String }),
  reads: { frame: BrandAnimation },
  model: Schema.Null,
  message: LinkMessage,
}).make({
  init: () => null,
  update: ($, message) => $.send(BrandAnimation, message),
  view: h =>
    h.a
      .class('route', 'wordmark')
      .attrs({ 'aria-label': h.props.label, dir: 'ltr', href: h.props.href })
      .on('click', LinkMessage.Clicked())
      .children(word(h, h.reads.frame)),
})
export const mark = (h: H, position: 'header' | 'footer') =>
  Wordmark(h, {
    key: position,
    props: {
      label:
        position === 'header'
          ? h.t('La une · theglobalcanvas.news')
          : h.t('Retour à la une') + ' · ' + Typewriter.BRAND,
      href: h.url(Routes.home.href()),
    },
  })

export const sourceURL = 'https://github.com/hafeedtech/theglobalcanvas.news'

// The studio that makes the site signs it with its own wordmark, typed as on
// hafeed.tech: styles alone play it, so it needs no clock of its own.
export const makerURL = 'https://hafeed.tech'
export const maker = (h: H) =>
  h.p.class('made-by').children(
    h.t('Conçu et développé par'),
    ' ',
    h.a
      .class('maker')
      .attrs({
        href: makerURL,
        target: '_blank',
        rel: 'noopener noreferrer',
        dir: 'ltr',
      })
      .children(
        h.span.class('maker-typed').children('hafeed.tech'),
        h.span.class('maker-cursor').attr('aria-hidden', 'true').children('_'),
      ),
  )

const skip = Html.ref('SkipIntro', 'button')
const IntroMessage = UiSchema.TaggedEnum({
  Ticked: {},
  HeldGlobe: { held: Schema.Boolean },
  Closed: {},
})
const IntroEvents = UiSchema.TaggedEnum({ Finished: {} })

// Keep the clock local so that replaying the intro leaves the newspaper,
// form inputs and reading position undisturbed between frames.
const Intro = Html.component({
  name: 'Intro',
  props: Schema.Struct({
    label: Schema.String,
    still: Schema.Boolean,
    replay: Schema.Boolean,
    toPaper: Schema.Boolean,
  }),
  model: Schema.Struct({ frame: Typewriter.Typewriter, held: Schema.Boolean }),
  message: IntroMessage,
  events: IntroEvents,
  restore: false,
}).make({
  init: $ => {
    const start = $.set({
      frame: $.props.still ? Typewriter.Typewriter.Idle() : Typewriter.start(),
      held: false,
    })
    return $.props.replay
      ? start.run(
          HtmlCommand.focus(skip, () => Component.noop, {
            preventScroll: true,
          }),
        )
      : start
  },
  update: {
    Ticked: $ => {
      const frame = Typewriter.stepSplash($.model.frame)
      return frame._tag === 'Idle'
        ? $.emit(IntroEvents.Finished())
        : $.evolve({ frame })
    },
    // Grabbing the globe during the fade must leave enough time for a
    // fresh transition once released, even on the last tick.
    HeldGlobe: ($, { held }) =>
      $.evolve({
        held,
        frame:
          held && $.model.frame._tag === 'Holding'
            ? Typewriter.holdSplash()
            : $.model.frame,
      }),
    Closed: $ => $.emit(IntroEvents.Finished()),
  },
  subscriptions: ({ props, model }) => [
    // On replay, the focused skip button handles Enter and Space natively.
    HtmlSubscription.keySequences(
      (props.replay ? ['Escape'] : ['Escape', 'Enter', ' ']).map(key => ({
        key,
        message: IntroMessage.Closed(),
      })),
    ),
    // Let typing finish normally, but never dismiss a globe being dragged.
    (!model.held || model.frame._tag === 'Typing') &&
      (props.still
        ? Subscription.make(
            'still-intro',
            Stream.fromEffect(
              Effect.sleep('2 seconds').pipe(Effect.as(IntroMessage.Closed())),
            ),
          )
        : Subscription.make(
            'intro',
            Stream.tick('62 millis').pipe(Stream.as(IntroMessage.Ticked())),
          )),
  ],
  view: (h, { frame, held }) => {
    const leaving = !held && frame._tag === 'Holding' && frame.ticksLeft <= 4
    const handoff = leaving && h.props.toPaper
    return (h.props.replay ? h.section : h.main)
      .class(
        'canvas',
        'splash',
        h.props.replay && 'replay',
        leaving && 'leaving',
      )
      .attr('aria-label', Typewriter.BRAND)
      .children(
        h.button
          .ref(skip)
          .class('skip-splash')
          .attrs({ type: 'button', 'aria-label': h.props.label })
          .on('click', IntroMessage.Closed())
          .children(
            globe(
              h,
              {
                surface: handoff ? 'handoff' : 'intro',
                still: h.props.still,
              },
              held => IntroMessage.HeldGlobe({ held }),
            ),
            h.span
              .class('wordmark')
              .attr('dir', 'ltr')
              .children(word(h, frame)),
          ),
      )
  },
})
export function splash(h: H, m: Model) {
  const replay = m.splash === 'replaying'
  return Intro(h, {
    props: {
      replay,
      toPaper: showFirstEdition(m),
      still: m.library.paused || !!m.reducedMotion,
      label: h.t(
        replay
          ? 'Passer l’introduction'
          : 'Passer l’animation et lire le journal',
      ),
    },
    onEmit: { Finished: () => Msg.ClosedSplash() },
  })
}

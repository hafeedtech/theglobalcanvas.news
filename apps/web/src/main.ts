import { Array, Effect, Schema, Stream } from 'effect'
import { Command, Component, Head, Subscription, UiSchema } from 'effect/ui'
import { Html, HtmlHead } from 'effect/ui/html'

import { type Copy, copy } from './i18n'
import { Motion, resumeAnimations, settleAnimations } from './motion'
import { Locale, Preferences, Theme, applyPreferences } from './preferences'
import * as Typewriter from './typewriter'

// MODEL

export const AppModel = Schema.Struct({
  theme: Theme,
  locale: Locale,
  motion: Motion,
  typewriter: Typewriter.Typewriter,
})
export type AppModel = typeof AppModel.Type

// MESSAGE

export const AppMessage = UiSchema.TaggedEnum({
  ClickedToggleTheme: {},
  ClickedSelectLocale: { locale: Locale },
  ClickedToggleMotion: {},
  ClickedBranding: {},
  TickedTypewriter: {},
  CompletedSettleAnimations: {},
})
export type AppMessage = typeof AppMessage.Type

// COMMAND

export const ApplyPreferences = Command.make(
  'ApplyPreferences',
  { args: { theme: Theme, locale: Locale } },
  preferences => applyPreferences(preferences).pipe(Effect.as(Component.noop)),
)

export const SettleAnimations = Command.make('SettleAnimations', {}, () =>
  settleAnimations.pipe(Effect.as(AppMessage.CompletedSettleAnimations())),
)

export const ResumeAnimations = Command.make('ResumeAnimations', {}, () =>
  resumeAnimations.pipe(Effect.as(Component.noop)),
)

// UPDATE

const nextTheme = (theme: Theme): Theme => (theme === 'dark' ? 'light' : 'dark')

const toPreferences = ({ theme, locale }: AppModel): Preferences => ({
  theme,
  locale,
})

// SUBSCRIPTION

const TYPEWRITER_TICK = '80 millis'

const isTyping = (model: AppModel): boolean =>
  Typewriter.isCompleting(model.typewriter) ||
  (model.motion === 'playing' && Typewriter.isRunning(model.typewriter))

const tickTypewriter = Stream.tick(TYPEWRITER_TICK).pipe(
  Stream.as(AppMessage.TickedTypewriter()),
)

// VIEW

type H = Html.H<AppMessage>

const LOCALES: ReadonlyArray<Locale> = ['en', 'fr']

const controlStyle =
  'grid size-9 cursor-pointer place-items-center rounded-md border border-rule bg-paper/60 text-ink-muted backdrop-blur transition-colors hover:border-ink-muted hover:text-ink'

const Icon = (h: H) =>
  h.svg
    .attrs({
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.6',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    })
    .class('size-4')

const SunIcon = (h: H) =>
  Icon(h).children(
    h.circle.attrs({ cx: '12', cy: '12', r: '4' }),
    h.path.attr(
      'd',
      'M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41',
    ),
  )

const MoonIcon = (h: H) =>
  Icon(h).children(
    h.path.attr('d', 'M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z'),
  )

const PauseIcon = (h: H) =>
  Icon(h).children(h.path.attr('d', 'M9 5v14M15 5v14'))

const PlayIcon = (h: H) =>
  Icon(h).children(h.path.attr('d', 'M7 4.5v15l12-7.5-12-7.5Z'))

const LocaleButton = (h: H, model: AppModel, locale: Locale) => {
  const isSelected = model.locale === locale
  return h.button
    .attrs({
      type: 'button',
      lang: locale,
      'aria-pressed': `${isSelected}`,
    })
    .on('click', AppMessage.ClickedSelectLocale({ locale }))
    .class(
      isSelected
        ? 'cursor-pointer rounded bg-ink px-2.5 py-1 text-paper transition-colors'
        : 'cursor-pointer rounded px-2.5 py-1 text-ink-muted transition-colors hover:text-ink',
    )
    .children(locale.toUpperCase())
}

const LocaleSwitch = (h: H, model: AppModel, t: Copy) =>
  h.div
    .attrs({ role: 'group', 'aria-label': t.languageLabel })
    .class(
      'flex h-9 items-center gap-0.5 rounded-md border border-rule bg-paper/60 p-1 font-mono text-xs tracking-widest backdrop-blur',
    )
    .children(Array.map(LOCALES, locale => LocaleButton(h, model, locale)))

const ThemeToggle = (h: H, model: AppModel, t: Copy) =>
  h.button
    .attrs({
      type: 'button',
      'aria-label': model.theme === 'dark' ? t.switchToLight : t.switchToDark,
    })
    .on('click', AppMessage.ClickedToggleTheme())
    .class(controlStyle)
    .children(model.theme === 'dark' ? SunIcon(h) : MoonIcon(h))

const MotionToggle = (h: H, model: AppModel, t: Copy) => {
  const isPlaying = model.motion === 'playing'
  return h.button
    .attrs({
      type: 'button',
      'aria-label': isPlaying ? t.pauseAnimations : t.playAnimations,
    })
    .on('click', AppMessage.ClickedToggleMotion())
    .class(
      'group flex h-9 cursor-pointer items-center rounded-md border border-rule bg-paper/60 px-2.5 text-ink-muted backdrop-blur transition-colors hover:border-ink-muted hover:text-ink focus-visible:text-ink',
    )
    .children(
      isPlaying ? PauseIcon(h) : PlayIcon(h),
      h.span
        .attr('aria-hidden', 'true')
        .class(
          'max-w-0 overflow-hidden whitespace-nowrap font-mono text-[0.65rem] uppercase tracking-[0.16em] opacity-0 transition-all duration-200 group-hover:ml-2 group-hover:max-w-24 group-hover:opacity-100 group-focus-visible:ml-2 group-focus-visible:max-w-24 group-focus-visible:opacity-100',
        )
        .children(isPlaying ? t.pauseShort : t.playShort),
    )
}

const Header = (h: H, model: AppModel, t: Copy) =>
  h.header
    .class(
      'relative z-10 flex w-full items-center justify-end gap-4 px-4 py-4 sm:px-8 lg:px-12',
    )
    .children(
      h.div
        .class('flex items-center gap-2')
        .children(LocaleSwitch(h, model, t), ThemeToggle(h, model, t)),
    )

const MERIDIAN_RADII: ReadonlyArray<number> = [30, 70, 110, 150, 180]
const PARALLEL_OFFSETS: ReadonlyArray<number> = [-120, -60, 0, 60, 120]

const Globe = (h: H) =>
  h.svg
    .attrs({
      viewBox: '0 0 400 400',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '0.6',
      'aria-hidden': 'true',
    })
    .class(
      'globe pointer-events-none absolute left-1/2 top-1/2 -z-10 w-[min(170vw,72rem)] -translate-x-1/2 -translate-y-1/2 text-rule',
    )
    .children(
      h.circle.attrs({ cx: '200', cy: '200', r: '190' }),
      h.g.class('globe-meridians').children(
        Array.map(MERIDIAN_RADII, rx =>
          h.ellipse.attrs({
            cx: '200',
            cy: '200',
            rx: String(rx),
            ry: '190',
          }),
        ),
      ),
      Array.map(PARALLEL_OFFSETS, offset =>
        h.ellipse.attrs({
          cx: '200',
          cy: String(200 + offset),
          rx: String(Math.round(Math.sqrt(190 ** 2 - offset ** 2))),
          ry: '12',
        }),
      ),
    )

const cursorShape =
  'ml-[0.05em] inline-block h-[0.08em] w-[0.5em] shrink-0 translate-y-[0.04em]'

const Wordmark = (h: H, model: AppModel, t: Copy) => {
  const length = Typewriter.visibleLength(model.typewriter)
  const nameCut = Math.min(length, Typewriter.BRAND_NAME_LENGTH)
  const name = Typewriter.BRAND.slice(0, Typewriter.BRAND_NAME_LENGTH)
  const tld = Typewriter.BRAND.slice(Typewriter.BRAND_NAME_LENGTH)
  const tldCut = Math.max(0, length - Typewriter.BRAND_NAME_LENGTH)
  const isLooping = Typewriter.isLooping(model.typewriter)
  return h.h1
    .attr('aria-label', Typewriter.BRAND)
    .class(
      'font-display text-[clamp(1.9rem,8.2vw,11rem)] font-semibold leading-none tracking-[-0.055em]',
    )
    .children(
      h.button
        .attrs({
          type: 'button',
          'aria-label': isLooping ? t.stopBrandAnimation : t.playBrandAnimation,
          'aria-pressed': `${isLooping}`,
        })
        .on('click', AppMessage.ClickedBranding())
        .class(
          'grid cursor-pointer justify-items-start whitespace-nowrap rounded-lg tracking-[inherit] select-none',
        )
        .children(
          h.span
            .attr('aria-hidden', 'true')
            .class('invisible flex items-baseline [grid-area:1/1]')
            .children(h.span(name), h.span(tld), h.span.class(cursorShape)),
          h.span
            .attr('aria-hidden', 'true')
            .class('flex items-baseline [grid-area:1/1]')
            .children(
              h.span(`​${name.slice(0, nameCut)}`),
              h.span.class('text-accent').children(tld.slice(0, tldCut)),
              h.span.class(
                cursorShape,
                Typewriter.isCursorBlinking(model.typewriter) && 'cursor',
                tldCut > 0 ? 'bg-accent' : 'bg-ink',
              ),
            ),
        ),
    )
}

const Pillars = (h: H, t: Copy) =>
  h.ul
    .class(
      'flex flex-col items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.2em] text-ink-muted sm:flex-row sm:gap-0',
    )
    .children(
      Array.map(t.pillars, pillar =>
        h.li
          .class(
            'sm:border-l sm:border-rule sm:px-5 sm:first:border-l-0 sm:first:pl-0 sm:last:pr-0',
          )
          .children(pillar),
      ),
    )

const Hero = (h: H, model: AppModel, t: Copy) =>
  h.main
    .class(
      'relative z-10 flex w-full flex-1 flex-col items-center justify-center gap-10 px-4 py-16 text-center sm:px-8',
    )
    .children(
      Globe(h),
      Wordmark(h, model, t),
      h.div
        .class('flex flex-col items-center gap-5')
        .children(
          h.p
            .class(
              'font-display text-[clamp(1.25rem,2.4vw,2rem)] font-medium tracking-[-0.02em] text-balance',
            )
            .children(
              `${t.headlineLead} `,
              h.span.class('text-accent').children(t.headlineEmphasis),
            ),
          h.p
            .class(
              'max-w-2xl text-base leading-relaxed text-ink-muted text-pretty',
            )
            .children(t.pitch),
        ),
      Pillars(h, t),
    )

// The public repository of the site. Its code is under the AGPL, which wants
// whoever uses the site to be offered its source: hence a link on the page.
const SOURCE_CODE_URL = 'https://github.com/hafeedtech/theglobalcanvas.news'

const Footer = (h: H, model: AppModel, t: Copy) =>
  h.footer
    .class(
      'relative z-10 flex w-full items-center justify-between gap-4 px-4 py-4 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-ink-muted sm:px-8 lg:px-12',
    )
    .children(
      MotionToggle(h, model, t),
      // Up to 768px the link takes its own line, under the copyright notice;
      // from there the two sit on one line, with a dot between them. Not from
      // 640px: the line needs 537px in French, more than is left next to the
      // pause button, which also widens when it shows its label.
      h.p.class('flex flex-col items-end gap-1 text-right md:block').children(
        h.span(`© 2026 theglobalcanvas.news · ${t.rights}`),
        h.span
          .attr('aria-hidden', 'true')
          .class('hidden md:inline')
          .children(' · '),
        h.a
          .attr('href', SOURCE_CODE_URL)
          .class(
            // Under 768px, where the link has its own line, the padding makes
            // it 24px tall to the touch; the negative margin keeps the footer
            // as tall as before. From 768px it is inline, 22px tall, with
            // nothing else within 80px.
            '-my-1 py-1 whitespace-nowrap underline underline-offset-4 transition-colors hover:text-ink',
          )
          .children(t.sourceCode),
      ),
    )

// COMPONENT

export const App = Html.component({
  name: 'App',
  props: Preferences,
  model: AppModel,
  message: AppMessage,
}).make({
  init: $ =>
    $.set({
      theme: $.props.theme,
      locale: $.props.locale,
      motion: 'playing',
      typewriter: Typewriter.Typewriter.Idle(),
    }).run(ApplyPreferences.make($.props)),
  update: {
    ClickedToggleTheme: $ => {
      const toggled = $.evolve({ theme: nextTheme })
      return toggled.run(ApplyPreferences.make(toPreferences(toggled.model)))
    },
    ClickedSelectLocale: ($, { locale }) => {
      const selected = $.evolve({ locale })
      return selected.run(ApplyPreferences.make(toPreferences(selected.model)))
    },
    ClickedToggleMotion: $ =>
      $.model.motion === 'playing'
        ? $.evolve({
            motion: 'settling',
            typewriter: Typewriter.complete,
          }).run(SettleAnimations.make())
        : $.evolve({
            motion: 'playing',
            typewriter: Typewriter.resume,
          }).run(ResumeAnimations.make()),
    CompletedSettleAnimations: $ =>
      $.model.motion === 'settling' ? $.evolve({ motion: 'paused' }) : $.model,
    ClickedBranding: $ => $.evolve({ typewriter: Typewriter.toggle }),
    TickedTypewriter: $ => $.evolve({ typewriter: Typewriter.step }),
  },
  subscriptions: ({ model }) => [
    isTyping(model) && Subscription.make('typewriter', tickTypewriter),
  ],
  head: ({ model }) => [
    Head.title(copy[model.locale].documentTitle),
    HtmlHead.lang(model.locale),
  ],
  view: (h, model) => {
    const t = copy[model.locale]
    return h.div
      .class(
        'canvas relative isolate flex min-h-dvh flex-col overflow-hidden bg-paper font-sans text-ink',
        model.motion === 'paused' && 'motion-paused',
      )
      .children(Header(h, model, t), Hero(h, model, t), Footer(h, model, t))
  },
})

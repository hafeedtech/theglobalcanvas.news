import { Schema } from 'effect'
import { UiSchema } from 'effect/ui'

export const BRAND = 'theglobalcanvas.news'
export const BRAND_NAME_LENGTH = 'theglobalcanvas'.length

const HOLD_TICKS_WHEN_EMPTY = 6
const HOLD_TICKS_WHEN_FULL = 22

export const Typewriter = UiSchema.TaggedEnum({
  Idle: {},
  Erasing: { length: Schema.Number },
  Holding: { length: Schema.Number, ticksLeft: Schema.Number },
  Typing: { length: Schema.Number },
  Completing: { length: Schema.Number },
})
export type Typewriter = typeof Typewriter.Type

export const start = (): Typewriter =>
  Typewriter.Erasing({ length: BRAND.length })

export const isRunning = (typewriter: Typewriter): boolean =>
  typewriter._tag !== 'Idle'

export const visibleLength = (typewriter: Typewriter): number =>
  Typewriter.match(typewriter, {
    Idle: () => BRAND.length,
    Erasing: ({ length }) => length,
    Holding: ({ length }) => length,
    Typing: ({ length }) => length,
    Completing: ({ length }) => length,
  })

export const isCursorBlinking = (typewriter: Typewriter): boolean =>
  typewriter._tag === 'Idle' || typewriter._tag === 'Holding'

export const step = (typewriter: Typewriter): Typewriter =>
  Typewriter.match(typewriter, {
    Idle: () => typewriter,
    Erasing: ({ length }) =>
      length > 0
        ? Typewriter.Erasing({ length: length - 1 })
        : Typewriter.Holding({ length: 0, ticksLeft: HOLD_TICKS_WHEN_EMPTY }),
    Holding: ({ length, ticksLeft }) => {
      if (ticksLeft > 0) {
        return Typewriter.Holding({ length, ticksLeft: ticksLeft - 1 })
      }
      return length === 0
        ? Typewriter.Typing({ length: 1 })
        : Typewriter.Erasing({ length: length - 1 })
    },
    Typing: ({ length }) =>
      length < BRAND.length
        ? Typewriter.Typing({ length: length + 1 })
        : Typewriter.Holding({
            length: BRAND.length,
            ticksLeft: HOLD_TICKS_WHEN_FULL,
          }),
    Completing: ({ length }) =>
      length < BRAND.length
        ? Typewriter.Completing({ length: length + 1 })
        : Typewriter.Idle(),
  })

export const complete = (typewriter: Typewriter): Typewriter =>
  Typewriter.match(typewriter, {
    Idle: () => typewriter,
    Completing: () => typewriter,
    Erasing: ({ length }) => Typewriter.Completing({ length }),
    Holding: ({ length }) => Typewriter.Completing({ length }),
    Typing: ({ length }) => Typewriter.Completing({ length }),
  })

export const isCompleting = (typewriter: Typewriter): boolean =>
  typewriter._tag === 'Completing'

export const resume = (typewriter: Typewriter): Typewriter =>
  Typewriter.match(typewriter, {
    Idle: () => typewriter,
    Erasing: () => typewriter,
    Holding: () => typewriter,
    Typing: () => typewriter,
    Completing: ({ length }) => Typewriter.Typing({ length }),
  })

export const isLooping = (typewriter: Typewriter): boolean =>
  isRunning(typewriter) && !isCompleting(typewriter)

export const toggle = (typewriter: Typewriter): Typewriter =>
  Typewriter.match(typewriter, {
    Idle: () => start(),
    Erasing: ({ length }) => Typewriter.Completing({ length }),
    Holding: ({ length }) => Typewriter.Completing({ length }),
    Typing: ({ length }) => Typewriter.Completing({ length }),
    Completing: ({ length }) => Typewriter.Erasing({ length }),
  })

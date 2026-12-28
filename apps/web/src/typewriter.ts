import { Schema } from 'effect'
import { UiSchema } from 'effect/ui'

export const BRAND = 'theglobalcanvas.news'
export const BRAND_NAME_LENGTH = 'theglobalcanvas'.length
export const splashKey = 'tgc-intro-v1'

// The first visit is per browser, independently of editions and languages.
export function firstVisit() {
  try {
    if (localStorage.getItem(splashKey) === 'seen') return false
  } catch {
    /* The browser may have disabled persistent storage. */
  }
  try {
    return sessionStorage.getItem(splashKey) !== 'seen'
  } catch {
    return true
  }
}
export function rememberVisit() {
  try {
    localStorage.setItem(splashKey, 'seen')
  } catch {
    try {
      sessionStorage.setItem(splashKey, 'seen')
    } catch {
      /* Kept in the current model only. */
    }
  }
}

export const Typewriter = UiSchema.TaggedEnum({
  Idle: {},
  Typing: { length: Schema.Int },
  Erasing: { length: Schema.Int },
  Empty: {},
  Holding: { ticksLeft: Schema.Int },
})
export type Typewriter = typeof Typewriter.Type
export const start = () => Typewriter.Typing({ length: 0 })
export const visibleLength = (value: Typewriter) => {
  switch (value._tag) {
    case 'Idle':
    case 'Holding':
      return BRAND.length
    case 'Empty':
      return 0
    default:
      return value.length
  }
}

// The first visit plays once. The completed name stays on screen as the
// splash fades away, then the masthead takes over at that same full length.
export const holdSplash = () => Typewriter.Holding({ ticksLeft: 11 })
export function stepSplash(value: Typewriter): Typewriter {
  if (value._tag === 'Holding') {
    return value.ticksLeft > 1
      ? Typewriter.Holding({ ticksLeft: value.ticksLeft - 1 })
      : Typewriter.Idle()
  }
  if (value._tag !== 'Typing') return Typewriter.Idle()
  return value.length + 1 < BRAND.length
    ? Typewriter.Typing({ length: value.length + 1 })
    : holdSplash()
}

// Wait between passes without waking the clock for every letter.
export const interval = (frame: Typewriter) => {
  switch (frame._tag) {
    case 'Idle':
    case 'Holding':
      return 3850
    case 'Erasing':
      return 39
    case 'Empty':
      return 235
    case 'Typing':
      return 62
  }
}
function erase(length: number): Typewriter {
  return length > 1
    ? Typewriter.Erasing({ length: length - 1 })
    : Typewriter.Empty()
}
function type(length: number): Typewriter {
  return length + 1 < BRAND.length
    ? Typewriter.Typing({ length: length + 1 })
    : Typewriter.Idle()
}
export function step(frame: Typewriter): Typewriter {
  const length = visibleLength(frame)
  return frame._tag === 'Typing' || frame._tag === 'Empty'
    ? type(length)
    : erase(length)
}

// Repeated clicks reverse the current movement without snapping to an end.
export function reverse(frame: Typewriter): Typewriter {
  const length = visibleLength(frame)
  return frame._tag === 'Erasing' || length === 0 ? type(length) : erase(length)
}

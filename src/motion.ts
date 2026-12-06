import { Array, Effect, Schema } from 'effect'

export const Motion = Schema.Literals(['playing', 'settling', 'paused'])
export type Motion = typeof Motion.Type

const SETTLE_ID = 'settle'
const SETTLE_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)'
const HALF_TURN_DEGREES = 180

const settleOptions = (
  duration: number,
  pseudoElement: string | null,
): KeyframeAnimationOptions =>
  pseudoElement === null
    ? { id: SETTLE_ID, duration, easing: SETTLE_EASING, fill: 'forwards' }
    : {
        id: SETTLE_ID,
        duration,
        easing: SETTLE_EASING,
        fill: 'forwards',
        pseudoElement,
      }

const settle = (animation: Animation): ReadonlyArray<Animation> => {
  if (!(animation instanceof CSSAnimation)) {
    return []
  }
  const effect = animation.effect
  if (!(effect instanceof KeyframeEffect) || effect.target === null) {
    return []
  }
  const target = effect.target
  const progress = effect.getComputedTiming().progress ?? 0
  const currentOpacity = getComputedStyle(target).opacity
  animation.pause()

  if (animation.animationName === 'globe-turn') {
    const angle = HALF_TURN_DEGREES * progress
    const restAngle = progress < 0.5 ? 0 : HALF_TURN_DEGREES
    return [
      target.animate(
        [
          { transform: `rotateY(${angle}deg)` },
          { transform: `rotateY(${restAngle}deg)` },
        ],
        settleOptions(900, effect.pseudoElement),
      ),
    ]
  }
  if (animation.animationName === 'blink') {
    return [
      target.animate(
        [{ opacity: currentOpacity }, { opacity: 1 }],
        settleOptions(160, effect.pseudoElement),
      ),
    ]
  }
  if (animation.animationName === 'scan') {
    return [
      target.animate(
        [{ opacity: 1 }, { opacity: 0 }],
        settleOptions(700, effect.pseudoElement),
      ),
    ]
  }
  return []
}

const settleAnimationsInProgress = (): ReadonlyArray<Animation> =>
  Array.filter(
    window.document.getAnimations(),
    animation => animation.id === SETTLE_ID,
  )

const pausedLoopAnimations = (): ReadonlyArray<Animation> =>
  Array.filter(
    window.document.getAnimations(),
    animation =>
      animation instanceof CSSAnimation && animation.playState === 'paused',
  )

const playInDirection = (
  animations: ReadonlyArray<Animation>,
  direction: 1 | -1,
): void =>
  Array.forEach(animations, animation => {
    animation.updatePlaybackRate(direction * Math.abs(animation.playbackRate))
    animation.play()
  })

const allFinished = (animations: ReadonlyArray<Animation>): Promise<void> =>
  Promise.all(Array.map(animations, animation => animation.finished)).then(
    () => undefined,
  )

export const settleAnimations: Effect.Effect<void> = Effect.promise(() => {
  const inProgress = settleAnimationsInProgress()
  if (Array.isReadonlyArrayNonEmpty(inProgress)) {
    playInDirection(inProgress, 1)
    return allFinished(inProgress)
  }
  return allFinished(Array.flatMap(window.document.getAnimations(), settle))
})

export const resumeAnimations: Effect.Effect<void> = Effect.promise(() => {
  const inProgress = settleAnimationsInProgress()
  const pausedLoops = pausedLoopAnimations()
  if (Array.isReadonlyArrayEmpty(pausedLoops)) {
    Array.forEach(inProgress, animation => animation.cancel())
    return Promise.resolve()
  }
  playInDirection(inProgress, -1)
  return allFinished(inProgress).then(() => {
    const isStillRewinding = Array.every(
      inProgress,
      animation => animation.playbackRate < 0,
    )
    if (isStillRewinding) {
      Array.forEach(inProgress, animation => animation.cancel())
      Array.forEach(pausedLoops, animation => animation.play())
    }
  })
})

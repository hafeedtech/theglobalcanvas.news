import { describe, expect, test } from '@effect/vitest'

import { ANALYTICS_TAGS } from './analytics'

describe('the tracker tag', () => {
  const [tracker] = ANALYTICS_TAGS

  test('is the only tag, and comes after the app', () => {
    expect(ANALYTICS_TAGS).toHaveLength(1)
    expect(tracker?.injectTo).toBe('body')
  })

  test('is the self-hosted tracker, limited to the production site', () => {
    expect(tracker?.attrs).toEqual({
      defer: true,
      src: 'https://umami-cloud-free.fly.dev/script.js',
      'data-website-id': '8e423fcc-cf4d-48f8-b936-ca2725866775',
      'data-domains': 'theglobalcanvas.news',
    })
  })
})

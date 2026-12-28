import { afterEach, describe, expect, it, vi } from 'vitest'

import { ANALYTICS_TAGS, TRACKER_ORIGIN, countVisit } from './analytics'

const websiteId = '8e423fcc-cf4d-48f8-b936-ca2725866775'
function addTag() {
  const tag = document.createElement('script')
  tag.setAttribute('data-website-id', websiteId)
  document.body.append(tag)
  return tag
}
// What the tracker itself would send, private title included.
const defaults = {
  website: websiteId,
  hostname: 'theglobalcanvas.news',
  screen: '1470x956',
  language: 'fr-FR',
  title: 'Un titre privé — theglobalcanvas.news',
  url: 'https://theglobalcanvas.news/article/3?q=recherche#note',
  referrer: 'https://example.org/une-page?id=1',
  id: 'visiteur',
}
afterEach(() => {
  vi.unstubAllGlobals()
  document.body.replaceChildren()
  history.replaceState(null, '', '/')
})

describe('the tracker tag', () => {
  const [tracker] = ANALYTICS_TAGS

  it('is the only tag, and comes after the app', () => {
    expect(ANALYTICS_TAGS).toHaveLength(1)
    expect(tracker?.injectTo).toBe('body')
  })

  it('is the pinned self-hosted tracker, limited to the production site and silent by itself', () => {
    expect(tracker?.attrs).toEqual({
      defer: true,
      src: 'https://umami-cloud-free.fly.dev/script.js',
      integrity: expect.stringMatching(/^sha384-[A-Za-z0-9+/]{64}$/),
      crossorigin: 'anonymous',
      'data-website-id': websiteId,
      'data-domains': 'theglobalcanvas.news',
      'data-auto-track': 'false',
    })
    expect(TRACKER_ORIGIN).toBe('https://umami-cloud-free.fly.dev')
  })
})

describe('the page view', () => {
  it('sends one view without the title, the query or the referring page', () => {
    addTag()
    history.replaceState(null, '', '/article/3?q=recherche#note')
    vi.spyOn(document, 'referrer', 'get').mockReturnValue(
      'https://example.org/une-page?id=1',
    )
    const track = vi.fn()
    vi.stubGlobal('umami', { track })
    countVisit()
    expect(track).toHaveBeenCalledTimes(1)
    const view = track.mock.calls[0]![0](defaults)
    expect(view).toEqual({
      website: websiteId,
      hostname: 'theglobalcanvas.news',
      screen: '1470x956',
      language: 'fr-FR',
      title: 'theglobalcanvas.news',
      url: location.origin + '/article/3',
      referrer: 'https://example.org',
    })
    expect(JSON.stringify(view)).not.toMatch(/privé|recherche|note|visiteur/)
  })

  it('leaves out a referrer from the site itself', () => {
    addTag()
    vi.spyOn(document, 'referrer', 'get').mockReturnValue(
      location.origin + '/article/3',
    )
    const track = vi.fn()
    vi.stubGlobal('umami', { track })
    countVisit()
    expect(track.mock.calls[0]![0](defaults).referrer).toBe('')
  })

  it('waits for the tracker, which loads after the app', () => {
    const tag = addTag()
    const track = vi.fn()
    countVisit()
    expect(track).not.toHaveBeenCalled()
    vi.stubGlobal('umami', { track })
    tag.dispatchEvent(new Event('load'))
    tag.dispatchEvent(new Event('load'))
    expect(track).toHaveBeenCalledTimes(1)
  })

  it('sends nothing without the tag or with an unexpected tracker', () => {
    const track = vi.fn()
    vi.stubGlobal('umami', { track })
    countVisit()
    expect(track).not.toHaveBeenCalled()
    addTag()
    vi.stubGlobal('umami', { track: 'absent' })
    expect(() => countVisit()).not.toThrow()
  })
})

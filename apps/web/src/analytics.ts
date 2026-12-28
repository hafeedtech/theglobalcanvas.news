// Audience measurement with Umami. `vite.config.ts` adds the tracker of a
// self-hosted instance to the page and `entry.ts` counts the visit. The
// tracker sets no cookie and writes nothing in the browser.
//
// The page title holds the name of the edition or of the article being read,
// and the tracker would send it at every change of page. So it tracks nothing
// by itself (`data-auto-track`), and `countVisit` sends the one page view of a
// visit, with only the fields listed there.
//
// `data-domains` limits the measurement to the production site: elsewhere
// (`vite dev`, `vite preview`, another host) the script is still downloaded,
// but it sends nothing.

const TRACKER = 'https://umami-cloud-free.fly.dev/script.js'
const WEBSITE_ID = '8e423fcc-cf4d-48f8-b936-ca2725866775'
const PRODUCTION_HOST = 'theglobalcanvas.news'
// A script from another host can read the whole page, the API key included.
// The browser runs this exact file only: after an upgrade of the instance,
// compute the hash of the new file or the measurement stops.
const INTEGRITY =
  'sha384-+H+S8+IXyIdeFwBwUTznPUVuSEJt013iJV58K+BGWyDH6mYOXHjf8vcN8xS+4Atg'

// What the Content Security Policy of `index.html` has to allow.
export const TRACKER_ORIGIN = new URL(TRACKER).origin

// A tag for Vite to add to `index.html` (the shape its `transformIndexHtml`
// hook returns).
export type AnalyticsTag = {
  readonly tag: 'script'
  readonly attrs: Readonly<Record<string, string | boolean>>
  readonly injectTo: 'body'
}

// The tracker goes last in the body, after the app's own script: the browser
// runs deferred scripts in order, each one waiting for those before it, so
// the app never waits for the measurement server, which sleeps when nobody
// visits and takes a moment to wake up.
export const ANALYTICS_TAGS: ReadonlyArray<AnalyticsTag> = [
  {
    tag: 'script',
    attrs: {
      defer: true,
      src: TRACKER,
      integrity: INTEGRITY,
      crossorigin: 'anonymous',
      'data-website-id': WEBSITE_ID,
      'data-domains': PRODUCTION_HOST,
      'data-auto-track': 'false',
    },
    injectTo: 'body',
  },
]

type View = Readonly<Record<string, unknown>>
const canTrack = (
  value: unknown,
): value is (view: (defaults: View) => View) => unknown =>
  typeof value === 'function'

// One page view per page load. Journal content stays out: a fixed title, the
// address without its query or fragment, and the site the visitor came from,
// not the page. Nothing else the tracker collects is passed on.
export function countVisit(page: Window = window) {
  const tag = page.document.querySelector(
    'script[data-website-id="' + WEBSITE_ID + '"]',
  )
  if (!tag) return
  const tracker = (): unknown => Reflect.get(page, 'umami')
  const send = () => {
    const umami = tracker()
    const track: unknown =
      umami && typeof umami === 'object' ? Reflect.get(umami, 'track') : null
    if (!canTrack(track)) return
    let referrer = ''
    try {
      const from = new URL(page.document.referrer).origin
      if (from !== page.location.origin) referrer = from
    } catch {
      /* A direct visit has no referrer. */
    }
    track(view => ({
      website: view.website,
      hostname: view.hostname,
      screen: view.screen,
      language: view.language,
      url: page.location.origin + page.location.pathname,
      title: PRODUCTION_HOST,
      referrer,
    }))
  }
  if (tracker()) send()
  else tag.addEventListener('load', send, { once: true })
}

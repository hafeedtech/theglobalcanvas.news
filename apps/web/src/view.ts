import { Html } from 'effect/ui/html'

import { BrandAnimation, mark, sourceURL, splash } from './brand'
import { breadcrumbs } from './breadcrumbs'
import {
  type Edition,
  type Layout,
  hasStories,
  layoutFor,
  paperName,
} from './domain'
import { pages } from './pages'
import { paper, sampleBelow } from './paper'
import { Routes, journalLink } from './routes'
import {
  type Model,
  Msg,
  displayedEdition,
  loadedEdition,
  readsDiscovery,
  samplePreview,
  showFirstEdition,
} from './state'
import {
  type H,
  button,
  footerLanguages,
  icon,
  navIcon,
  navLink,
  readingLanguages,
  tool,
  viewHelpers,
} from './ui'
export const masthead = Html.ref('Masthead', 'header')
export const replayIntro = Html.ref('ReplayIntro', 'button')
const header = (h: H, m: Model, e: Edition, accent: Layout['accent']) => {
  const journal = !m.page
  const saved = m.savedOnly
  const published = journal && (hasStories(e) || saved || !!m.section)
  const dark = m.library.dark
  const dashboard =
    journal || m.page === 'search' || m.page === 'info' || m.page === 'reader'
  // The way back to the journal names the edition it will read, as the
  // panel of the front page does.
  const edition = h.editionLabel(paperName(loadedEdition(m)))
  const destination = dashboard
    ? h.t('Tableau de bord')
    : h.t('Lire · {0}', edition)
  const front = showFirstEdition(m)
  // The first page reads the discovery edition, so it offers its versions.
  const sample = front && readsDiscovery(m) ? samplePreview(m) : null
  return h.header
    .ref(masthead)
    .attr('tabindex', '-1')
    .class('site-head', journal && 'edition-head', accent)
    .children(
      h.div.class('wrap').children(
        h.div.class('topline').children(
          mark(h, 'header'),
          h.div.class('head-actions').children(
            (m.page === 'reader' || m.page === 'archives') &&
              readingLanguages(h, m, e),
            sample && readingLanguages(h, sample, displayedEdition(sample)),
            tool(
              h,
              dark ? h.t('Mode clair') : h.t('Mode sombre'),
              dark ? 'sun' : 'moon',
              Msg.ToggledPreference({ name: 'dark' }),
            ),
            !m.stage &&
              h.a
                .class('route', dashboard ? 'dashboard-link' : 'journal-link')
                .attrs({
                  href: h.url(
                    dashboard ? Routes.sessions.href() : Routes.home.href(),
                  ),
                  title: destination,
                  'aria-label': destination,
                })
                .children(
                  icon(h, dashboard ? 'grid' : 'journal'),
                  dashboard
                    ? h.span(destination)
                    : h.span.attr('dir', 'auto').children(edition),
                ),
          ),
        ),
        // The panel of the front page already names and dates the edition.
        published &&
          !front &&
          h.div
            .class('edition-title')
            .children(
              h.h1.attr('dir', 'auto').children(h.editionLabel(paperName(e))),
              h.p(
                e.imported && h.t('Édition importée · '),
                h.time
                  .attr('datetime', e.date)
                  .children(h.dateLabel(e.date, true)),
              ),
            ),
        published &&
          h.div
            .class(
              'navigation',
              m.showSections && 'expanded',
              (e.sections.length > 8 || e.sections.join('').length > 72) &&
                'many',
            )
            .children(
              h.button
                .class('section-access')
                .attrs({
                  'aria-controls': 'rubriques',
                  'aria-expanded': m.showSections ? 'true' : 'false',
                  'aria-label': m.showSections
                    ? h.t('Masquer les rubriques')
                    : h.t('Afficher les rubriques'),
                })
                .on('click', Msg.ToggledSections())
                .children(
                  icon(h, 'list'),
                  h.span(h.sectionLabel(m.section) || h.t('Rubriques')),
                  icon(h, m.showSections ? 'up' : 'down'),
                ),
              h.nav
                .attrs({ id: 'rubriques', 'aria-label': h.t('Rubriques') })
                .children(
                  ['', ...e.sections].map(section =>
                    h.a
                      .class(
                        'route',
                        !saved && m.section === section && 'active',
                      )
                      .attr(
                        'aria-current',
                        !saved && m.section === section ? 'page' : 'false',
                      )
                      .attr('href', h.url(journalLink(e, section)))
                      .children(h.sectionLabel(section) || h.t('La une')),
                  ),
                ),
              h.div.class('flex controls').children(
                readingLanguages(h, m, e),
                navIcon(h, h.t('Rechercher'), Routes.search.href(), 'search'),
                h.a
                  .class('route', 'tool', saved && 'on')
                  .attrs({
                    'aria-current': saved ? 'page' : 'false',
                    href: h.url(
                      saved ? Routes.home.href() : Routes.saved.href(),
                    ),
                    'aria-label': h.t('Favoris'),
                    title: h.t('Favoris'),
                  })
                  .children(icon(h, 'bookmark', saved)),
              ),
            ),
      ),
    )
}
const footer = (h: H, m: Model, accent: Layout['accent']) =>
  h.footer
    .class('site-footer', accent)
    .children(
      h.div
        .class('wrap footer-row')
        .children(
          h.div.class('footer-brand').children(mark(h, 'footer')),
          h.div
            .class('footer-links')
            .children(
              !m.stage &&
                m.page !== 'info' &&
                navLink(h, h.t('Sources et méthode'), Routes.info.href()),
              h.a.attr('href', sourceURL).children(h.t('Code source')),
              !m.stage &&
                h.button
                  .ref(replayIntro)
                  .attr('type', 'button')
                  .on('click', Msg.ReplayedSplash())
                  .children(h.t('Revoir l’introduction')),
              button(
                h,
                m.library.paused
                  ? h.t('Activer les animations')
                  : h.t('Suspendre les animations'),
                Msg.ToggledPreference({ name: 'paused' }),
              ),
            ),
          !m.stage && footerLanguages(h),
        ),
    )

export const view = (html: Html.H<Msg>, m: Model) => {
  const h = viewHelpers(html, m)
  const e = displayedEdition(m)
  // The article always uses its own section, including on a direct visit.
  const section =
    m.page === 'reader'
      ? e.articles[m.index]?.section
      : m.page === 'edit'
        ? m.draft?.section
        : m.section
  const { accent } = layoutFor(e, section ?? '')
  const app = h.div.class(
    'app',
    accent,
    m.library.dark && 'dark',
    m.library.paused && 'paused',
  )
  if (m.splash === 'playing') return app.children(splash(h, m))
  const replaying = m.splash === 'replaying'
  const trail = breadcrumbs(h, m, e)
  // Build the page once per journal update, outside the animation's view.
  const page = h.div
    .class('page-shell')
    .attrs(replaying ? { inert: '' } : {})
    .children(
      header(h, m, e, accent),
      trail.bar,
      m.page
        ? pages(h, m, e, trail.heading)
        : h.main
            .attr('tabindex', '-1')
            .class('wrap')
            .children(
              m.warning &&
                h.p
                  .attr('role', 'alert')
                  .class('error')
                  .children(h.t(m.warning)),
              m.notice &&
                h.p
                  .attr('role', 'status')
                  .class('notice')
                  .children(h.t(m.notice)),
              m.error &&
                h.p.attr('role', 'alert').class('error').children(h.t(m.error)),
              paper(h, m, e),
              showFirstEdition(m) && readsDiscovery(m) && sampleBelow(h, m),
            ),
      footer(h, m, accent),
    )
  return BrandAnimation(h, {
    props: { paused: replaying || m.library.paused || !!m.reducedMotion },
    view: () => app.children(page, replaying && splash(h, m)),
  })
}

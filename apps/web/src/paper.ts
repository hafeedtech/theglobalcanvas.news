import {
  type Article,
  type Edition,
  type Layout,
  hasStories,
  layoutFor,
  paperName,
} from './domain'
import { globe } from './globe'
import { dataView } from './graphics'
import { readingArticle } from './reading'
import { Routes, articleLink } from './routes'
import {
  type Model,
  Msg,
  displayedEdition,
  loadedEdition,
  previewingSample,
  samplePreview,
  showFirstEdition,
} from './state'
import {
  type H,
  bookmark,
  button,
  countSources,
  icon,
  label,
  navLink,
  photo,
  sourceIds,
} from './ui'
function story(
  h: H,
  e: Edition,
  original: Article,
  style: string,
  layout: Layout,
  preview: boolean,
) {
  const i = e.articles.indexOf(original)
  const a = readingArticle(original, h.language)
  const href = articleLink(a)
  const count = sourceIds(a).length
  const img = layout.images && a.photo !== 'none'
  const summary = a.paragraphs[0]?.text
  const words = a.paragraphs.reduce(
    (sum, p) => sum + p.text.split(/\s+/).length,
    0,
  )
  return h.article.class('story', style, a.width, !img && 'no-photo').children(
    img &&
      h.a
        .class('route', 'visual')
        .attrs({ 'aria-label': h.t('Lire · {0}', a.title), tabindex: '-1' })
        .attr('href', h.url(href))
        .children(photo(h, a)),
    h.div
      .class('copy')
      .children(
        label(h, e, a),
        h.h2(navLink(h, a.title, href)),
        layout.summaries &&
          summary &&
          h.p.class('summary').attr('dir', 'auto').children(summary),
        h.div
          .class('meta')
          .children(
            h.span(
              h.t('{0} min de lecture', Math.max(1, Math.ceil(words / 220))),
            ),
            h.span.class('dot'),
            h.a
              .class('route')
              .attr('href', h.url(href))
              .children(icon(h, 'link'), countSources(h, count)),
            a.kind !== 'Archive' && h.small(h.t(a.kind)),
            !preview && bookmark(h, e, a, i),
          ),
      ),
  )
}
export function paper(h: H, m: Model, e: Edition, below = false) {
  const sample = m.page === 'archives'
  const preview = previewingSample(m)
  const articles = e.articles.filter(
    a =>
      !a.hidden &&
      (m.savedOnly || (a.kind === 'Archive') === sample) &&
      (!m.section || a.section === m.section) &&
      (!m.savedOnly || a.saved),
  )
  const [lead, ...rest] = articles
  const layout = layoutFor(e, m.section)
  const front = layout.mode === 'journal' && lead && rest.length > 0
  const sidebar = front ? rest.slice(0, layout.railCount) : []
  const other = front ? rest.slice(layout.railCount) : articles
  const firstPage = showFirstEdition(m)
  // The panel names and dates the edition loaded. It introduces the site
  // while that edition is the discovery one, which a file brought by the
  // reader is not, whatever it holds.
  const own = hasStories(e)
  const loaded = loadedEdition(m)
  const introduced = !own && !e.imported
  const motion = {
    still: m.splash === 'replaying' || m.library.paused || !!m.reducedMotion,
    theme: layout.accent + (m.library.dark ? '-dark' : ''),
  }
  const graphics =
    layout.data &&
    !m.section &&
    !m.savedOnly &&
    articles.length > 0 &&
    dataView(h, e, articles, m, motion)
  return h.div
    .class(
      'paper',
      layout.accent,
      layout.size,
      layout.font,
      'cols-' + layout.columns,
    )
    .children(
      // Above the panel on the front page, and once: not again in the
      // listing that follows it.
      e.imported &&
        !below &&
        h.p
          .class('warning')
          .children(
            h.t(
              'Fichier importé. Les textes et les sources ont pu être modifiés. Vérifiez-les avant de vous y fier.',
            ),
          ),
      firstPage &&
        h.section.class('first-edition').children(
          h.div
            .class('first-copy')
            .children(
              h.time
                .attr('datetime', loaded.date)
                .children(h.dateLabel(loaded.date, true)),
              h.h1
                .attr('dir', 'auto')
                .children(
                  introduced && !m.library.editions.some(hasStories)
                    ? h.t('Votre première édition')
                    : h.editionLabel(paperName(loaded)),
                ),
              !introduced
                ? h.p(
                    h.t(
                      'Choisissez vos sujets et vos sources, puis relisez les articles avant de les ajouter à la une.',
                    ),
                  )
                : [
                    h.p(
                      h.t(
                        'Ce site compose votre journal dans votre navigateur, à partir des sources et avec le modèle que vous choisissez. Chaque paragraphe renvoie à un extrait de sa source.',
                      ),
                    ),
                    h.p(
                      h.t(
                        'L’édition chargée en donne un exemple, à lire sans clé ni compte.',
                      ),
                    ),
                  ],
              h.div
                .class('first-actions')
                .children(
                  navLink(
                    h,
                    h.t('Composer une édition'),
                    Routes.generate.href(),
                    'primary',
                    'plus',
                  ),
                  navLink(
                    h,
                    h.t('Ouvrir une édition'),
                    Routes.sessions.href(),
                    'text',
                    'folder',
                  ),
                ),
            ),
          h.button
            .class('first-illustration')
            .attrs({
              type: 'button',
              'aria-label': h.t('Faire tourner le globe'),
              'aria-keyshortcuts': 'ArrowLeft ArrowRight ArrowUp ArrowDown',
              title: h.t(
                'Faites glisser le globe ou utilisez les flèches du clavier.',
              ),
            })
            .children(globe(h, { surface: 'paper', ...motion })),
        ),
      !lead &&
        (!firstPage || own) &&
        h.div
          .class('empty')
          .children(
            icon(h, m.savedOnly ? 'bookmark' : 'journal'),
            h.h2(
              m.savedOnly
                ? h.t('Aucun favori pour le moment')
                : h.t('Aucun article à afficher'),
            ),
            h.p(
              m.savedOnly
                ? h.t('Ajoutez un article à vos favoris avec le marque-page.')
                : h.t(
                    'Composez cette rubrique avec vos sources ou déplacez des articles depuis Mise en page.',
                  ),
            ),
            !m.savedOnly &&
              (m.section
                ? button(
                    h,
                    h.t('Composer cette rubrique'),
                    Msg.ComposedSection({ section: m.section }),
                    'primary',
                    'plus',
                  )
                : navLink(
                    h,
                    h.t('Nouvelle édition'),
                    Routes.generate.href(),
                    'primary',
                    'plus',
                  )),
          ),
      layout.dataFirst && graphics,
      front &&
        h.div
          .class(
            'front',
            sidebar.length < 3 && 'short',
            (!layout.images || lead.photo === 'none') && 'text-front',
          )
          .children(
            story(h, e, lead, 'lead', layout, preview),
            h.div
              .class('rail', 'count-' + sidebar.length)
              .children(
                sidebar.map(a => story(h, e, a, 'side', layout, preview)),
              ),
          ),
      other.length > 0 &&
        h.div
          .class(
            layout.mode === 'list' ? 'rows' : 'tiles',
            front && 'more',
            other.length === 1 && 'only',
            other.length === 2 && 'pair',
          )
          .children(
            other.map(a =>
              story(
                h,
                e,
                a,
                layout.mode === 'list' ? 'row' : 'tile',
                layout,
                preview,
              ),
            ),
          ),
      !layout.dataFirst && graphics,
    )
}

// The discovery edition, read under the first-edition panel: the archives of
// the open edition, or the built-in ones while it has no article.
export function sampleBelow(h: H, m: Model) {
  const preview = samplePreview(m)
  const e = displayedEdition(preview)
  return h.section.class('sample', 'front-sample').children(
    h.div.class('sample-head').children(
      h.h2.attr('dir', 'auto').children(h.editionLabel(e.name)),
      // The site says what its own articles are, not those of a file
      // brought by the reader.
      !e.imported &&
        h.p(
          h.t(
            'Ces articles résument des pages publiques à la date indiquée : ils ne suivent pas l’actualité.',
          ),
        ),
    ),
    paper(h, preview, e, true),
  )
}

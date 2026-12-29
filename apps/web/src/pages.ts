import type { View } from 'effect/ui'

import { archive } from './archive'
import { maker } from './brand'
import { dashboardParent, pageTitle, readingReturn } from './breadcrumbs'
import {
  type Edition,
  clean,
  fold,
  hasArchives,
  hasStories,
  isStarter,
  layoutFor,
  paperName,
} from './domain'
import { custom, edit, sections } from './editor'
import { generate, results, settings, sources } from './generator'
import { chart } from './graphics'
import { paper } from './paper'
import { readingArticle } from './reading'
import { Routes, articleLink, editLink, journalLink } from './routes'
import {
  type Model,
  Msg,
  change,
  displayedEdition,
  previewingSample,
  typed,
} from './state'
import {
  type H,
  bookmark,
  button,
  caution,
  countSources,
  field,
  icon,
  label,
  link,
  navLink,
  photo,
  sourceIds,
} from './ui'

function reader(h: H, m: Model, e: Edition) {
  const original = e.articles[m.index]
  if (!original) return null
  const a = readingArticle(original, h.language)
  const preview = previewingSample(m)
  const layout = layoutFor(e, original.section)
  const refs = sourceIds(a)
  return h.div
    .class('reading', layout.size, layout.font, layout.accent)
    .children(
      h.div
        .class('flex between')
        .children(label(h, e, a), !preview && bookmark(h, e, a, m.index)),
      h.h1.attr('dir', 'auto').children(a.title),
      h.small(
        (e.imported ? h.t('Fichier importé · ') : '') +
          h.t(a.kind) +
          ' · ' +
          countSources(h, refs.length),
      ),
      a.kind !== 'Archive' &&
        (a.language ?? e.language) !== h.language &&
        navLink(
          h,
          h.t('Traduire cette édition'),
          Routes.settings.href(),
          'text',
        ),
      h.div.class('reading-columns').children(
        h.div.class('article-body').children(
          layout.images &&
            a.photo !== 'none' &&
            h.figure(
              photo(h, a),
              h.figcaption(
                h.t('Photo d’illustration · '),
                link(h, h.t('Crédits'), '/credits.md'),
              ),
            ),
          a.paragraphs.map(p => {
            const source = e.sources[p.source]
            if (!source) return null
            return h.div
              .class('paragraph')
              .children(
                h.p.attr('dir', 'auto').children(p.text),
                h.details(
                  h.summary(
                    icon(h, 'link'),
                    ' [' +
                      (refs.indexOf(p.source) + 1) +
                      '] ' +
                      new URL(source.url).hostname +
                      ' · ' +
                      (source.origin === 'Synthèse d’archive'
                        ? h.t('Note de lecture')
                        : h.t('Voir l’extrait')),
                  ),
                  h.blockquote.attr('dir', 'auto').children(p.quote),
                  h.small(
                    h.t(source.origin) + ' · ' + h.dateLabel(source.date),
                  ),
                  link(h, source.title, source.url),
                ),
              )
          }),
          layout.data && chart(h, a),
        ),
        h.aside.class('references').children(
          h.h2(h.t('Sources et références')),
          refs.map((id, i) => {
            const s = e.sources[id]
            return (
              s &&
              h.div
                .class('reference')
                .children(
                  link(h, '[' + (i + 1) + '] ' + s.title, s.url),
                  h.small(
                    h.t(s.origin) +
                      ' · ' +
                      h.dateLabel(s.date) +
                      ' · ' +
                      new URL(s.url).hostname,
                  ),
                  h.details(
                    h.summary(h.t('Texte utilisé')),
                    h.p.attr('dir', 'auto').children(s.text),
                  ),
                )
            )
          }),
        ),
      ),
      h.div
        .class('reading-actions flex between')
        .children(
          !preview &&
            navLink(h, h.t('Modifier'), editLink(a), 'outline', 'edit'),
          readingReturn(h, m, e),
        ),
    )
}
function sessions(h: H, m: Model, e: Edition) {
  const openFile = h.label.class('outline file').children(
    icon(h, 'upload'),
    h.t('Importer un fichier'),
    h.input
      .attrs({ type: 'file', accept: '.json,application/json' })
      .value('')
      .on('change', ({ files }) => Msg.ChoseFile({ files })),
  )
  const sample = navLink(
    h,
    h.t('Édition découverte'),
    Routes.discovery.href(),
    'text',
    'journal',
  )
  const storage =
    !m.warning &&
    h.p(
      h.t(
        'Vos éditions sont enregistrées dans ce navigateur. Exportez-les avant de changer d’appareil ou d’effacer les données du site.',
      ),
    )
  if (isStarter(m.library))
    return h.div
      .class('stack')
      .children(
        h.p(
          h.t(
            'Vous n’avez pas encore d’édition. Composez votre journal ou importez une édition enregistrée sur votre appareil.',
          ),
        ),
        h.div
          .class('two')
          .children(
            navLink(
              h,
              h.t('Composer une édition'),
              Routes.generate.href(),
              'primary',
              'plus',
            ),
            openFile,
          ),
        sample,
        h.hr,
        storage,
      )
  return h.div.class('stack').children(
    storage,
    m.library.editions.map((item, current) =>
      h.button
        .class('choice', current === m.library.current && 'selected')
        .on('click', Msg.SelectedEdition({ current }))
        .children(
          icon(h, 'folder'),
          h.span(
            h.b(h.editionLabel(item.name)),
            h.small(
              h.dateLabel(item.date) +
                ' · ' +
                h.t(
                  item.articles.length === 1 ? '{0} article' : '{0} articles',
                  item.articles.length,
                ) +
                (item.imported ? h.t(' · Importée') : ''),
            ),
          ),
          icon(h, current === m.library.current ? 'check' : 'right'),
        ),
    ),
    field(
      h,
      h.t('Nom de l’édition ouverte'),
      m.name,
      name => typed('name', name),
      80,
    ),
    clean(m.name) !== e.name &&
      button(
        h,
        h.t('Renommer'),
        change(e, { name: clean(m.name) }),
        'outline',
        'edit',
      ),
    h.div.class('two').children(
      button(
        h,
        h.t('Dupliquer'),
        Msg.CreatedEdition({
          edition: {
            ...e,
            name: h
              .t('Copie · {0}', h.editionLabel(e.name).slice(0, 70))
              .slice(0, 80),
            date: m.today,
          },
        }),
        'outline',
        'folder',
      ),
      button(
        h,
        h.t('Édition vierge'),
        Msg.CreatedEdition({
          edition: {
            ...e,
            name: h.t('Mon journal'),
            language: m.language,
            articles: [],
            sources: [],
            brief: '',
            imported: false,
            date: m.today,
          },
        }),
        'outline',
        'plus',
      ),
    ),
    hasArchives(e) &&
      hasStories(e) &&
      navLink(
        h,
        h.t('Archives de cette édition'),
        Routes.archives.href(),
        'text',
        'folder',
      ),
    sample,
    h.hr,
    h.h3(h.t('Transférer une édition')),
    h.small(
      h.t(
        'Le fichier JSON contient les articles, les sources et leurs textes, le thème demandé, vos favoris et la mise en page. Il ne contient pas la clé API. Importer crée une copie.',
      ),
    ),
    h.div
      .class('two')
      .children(
        button(
          h,
          h.t('Exporter en JSON'),
          Msg.ClickedExport(),
          'outline',
          'download',
        ),
        openFile,
      ),
    m.library.editions.length > 1 &&
      navLink(
        h,
        h.t('Supprimer l’édition ouverte'),
        Routes.delete.href(),
        'danger',
        'trash',
      ),
  )
}
function search(h: H, m: Model, e: Edition) {
  const matches = e.articles
    .filter(a => a.kind !== 'Archive')
    .map(a => readingArticle(a, h.language))
    .filter(
      a =>
        !a.hidden &&
        fold(
          [
            a.title,
            a.section,
            h.sectionLabel(a.section),
            ...a.paragraphs.map(p => p.text),
          ].join(' '),
        ).includes(fold(m.search.trim())),
    )
  return h.div.class('stack').children(
    field(
      h,
      h.t('Rechercher dans cette édition'),
      m.search,
      s => typed('search', s),
      200,
      h.t('Un titre, une rubrique, un mot…'),
      'search',
    ),
    h.small(
      matches.length === 0
        ? h.t('Aucun résultat')
        : h.t(
            matches.length === 1 ? '{0} résultat' : '{0} résultats',
            matches.length,
          ),
    ),
    matches.map(a =>
      h.a
        .class('route', 'result')
        .attr('href', h.url(articleLink(a)))
        .children(label(h, e, a), h.h3(a.title)),
    ),
  )
}
function body(h: H, m: Model, e: Edition) {
  switch (m.page) {
    case 'missing':
      return h.div
        .class('stack')
        .children(
          h.p(
            h.t(
              'Cette adresse ne correspond à aucune page de l’édition ouverte. Un article ou une rubrique a pu être supprimé ou appartenir à une autre édition.',
            ),
          ),
          navLink(
            h,
            h.t('Choisir une édition'),
            Routes.sessions.href(),
            'text',
            'folder',
          ),
        )
    case 'sessions':
      return sessions(h, m, e)
    case 'discovery':
      return h.div
        .class('sample')
        .children(
          h.p(
            h.t(
              'Les archives contiennent des notes de lecture et ne décrivent pas nécessairement l’actualité.',
            ),
          ),
          paper(h, m, e),
          previewingSample(m) &&
            button(
              h,
              h.t('Ajouter l’édition découverte'),
              Msg.CreatedEdition({ edition: archive(m.today) }),
              'outline',
              'plus',
            ),
        )
    case 'delete':
      return h.div
        .class('stack')
        .children(
          h.p(
            h.t(
              'Supprimer définitivement « {0} » et ses articles de cet appareil ?',
              h.editionLabel(e.name),
            ),
          ),
          navLink(h, h.t('Annuler'), Routes.sessions.href(), 'outline'),
          button(
            h,
            h.t('Supprimer définitivement'),
            Msg.DeletedEdition(),
            'danger',
            'trash',
          ),
        )
    case 'reader':
      return reader(h, m, e)
    case 'settings':
      return settings(h, m, e)
    case 'generate':
      return generate(h, m, e)
    case 'results':
      return results(h, m)
    case 'sources':
      return sources(h, m, e)
    case 'custom':
      return custom(h, e, m.section)
    case 'sections':
      return sections(h, m, e)
    case 'edit':
      return m.draft && edit(h, m, e, m.draft)
    case 'search':
      return search(h, m, e)
    case 'info':
      return h.div
        .class('stack')
        .children(
          h.p.class('warning').children(h.t(caution)),
          h.div
            .class('method-columns')
            .children(
              h.section(
                h.h2(h.t('Un journal sur votre appareil')),
                h.p(
                  h.t(
                    'La sélection découverte réunit des synthèses d’archives datées. Les images sont illustratives. Pour lire de nouvelles informations, choisissez vos flux ou ajoutez vos propres documents dans « Nouvelle édition ».',
                  ),
                ),
              ),
              h.section(
                h.h2(h.t('Des références consultables')),
                h.p(
                  h.t(
                    'Les agents sélectionnent des sujets, composent des articles puis effectuent une relecture avec le même modèle. Le navigateur relie chaque paragraphe à un extrait du document chargé. Ouvrez la référence sous le paragraphe pour les comparer.',
                  ),
                ),
                h.p(
                  h.t(
                    'Un extrait peut être incomplet, erroné ou sorti de son contexte. Les textes collés et les fichiers importés sont déclaratifs. Aucune vérification indépendante de leur authenticité n’est effectuée. Consultez plusieurs sources avant de partager une information.',
                  ),
                ),
              ),
              h.section(
                h.h2(h.t('Confidentialité')),
                h.p(
                  h.t(
                    'Le journal est conservé sans chiffrement dans le stockage de ce navigateur. Les services de collecte et de génération sont contactés à votre demande. Une API distante reçoit les documents sélectionnés et votre consigne. Les liens de référence ouvrent les sites d’origine.',
                  ),
                ),
                h.p(
                  h.t(
                    'Le site compte ses visites avec Umami, sans cookie. Une seule mesure par visite transmet l’adresse de la page ouverte, le site de provenance, la langue du navigateur et la taille de l’écran. Elle ne contient aucun titre ni texte de votre journal.',
                  ),
                ),
              ),
            ),
          link(
            h,
            h.t('Crédits des illustrations et des polices'),
            '/credits.md',
          ),
          maker(h),
        )
    default:
      return null
  }
}
const links = [
  ['sessions', 'Mes éditions', 'folder'],
  ['generate', 'Nouvelle édition', 'plus'],
  ['sources', 'Sources', 'link'],
  ['custom', 'Mise en page', 'sliders'],
  ['sections', 'Rubriques', 'list'],
  ['settings', 'Paramètres', 'settings'],
] as const
function layoutPreview(h: H, m: Model, e: Edition) {
  const sample = !hasStories(e)
  const preview: Model = {
    ...m,
    page: sample ? 'discovery' : m.page,
    route: sample
      ? hasArchives(e)
        ? Routes.archives()
        : Routes.discovery()
      : m.route,
    savedOnly: false,
  }
  const shown = displayedEdition(preview)
  const heading = h.editionLabel(sample ? shown.name : paperName(e))
  return h.div
    .class('preview-sheet')
    .attr('inert', '')
    .children(
      h.div
        .class('mini')
        .children(
          h.strong(h.sectionLabel(m.section) || heading),
          paper(h, preview, shown),
        ),
    )
}
function workspaceNav(h: H, m: Model) {
  const section = dashboardParent(m) ?? m.page
  return h.nav
    .class('workspace-nav')
    .attr('aria-label', h.t('Édition et réglages'))
    .children(
      links.map(([page, title, symbol]) => {
        if (m.stage)
          return h.button.disabled(true).children(icon(h, symbol), h.t(title))
        return h.a
          .class('route')
          .attr('aria-current', section === page ? 'page' : 'false')
          .attr('href', h.url(Routes[page].href()))
          .children(icon(h, symbol), h.t(title))
      }),
    )
}
export function pages(
  h: H,
  m: Model,
  e: Edition,
  rootHeading: View.Content<Msg> | null,
) {
  const title = pageTitle(m, e, h.t)
  const standalone =
    m.page === 'missing' ||
    m.page === 'discovery' ||
    m.page === 'reader' ||
    m.page === 'search' ||
    m.page === 'info'
  const editing = m.page === 'custom'
  return h.main
    .key(m.page)
    .class(
      'wrap',
      'workspace',
      standalone && 'standalone',
      editing && 'with-preview',
    )
    .attrs({ 'aria-label': title, tabindex: '-1' })
    .children(
      !standalone && workspaceNav(h, m),
      h.div
        .class('page-content')
        .children(
          rootHeading ?? (m.page !== 'reader' && h.h1(title)),
          h.div
            .class('status')
            .children(
              m.error &&
                h.p.class('error').attr('role', 'alert').children(h.t(m.error)),
              m.warning &&
                h.p
                  .class('error')
                  .attr('role', 'alert')
                  .children(h.t(m.warning)),
              m.notice &&
                h.p
                  .class('notice')
                  .attr('role', 'status')
                  .children(h.t(m.notice)),
            ),
          m.stage
            ? h.div
                .class('working')
                .children(
                  h.h3.attr('role', 'status').children(h.t(m.stage)),
                  h.progress.attr('aria-label', h.t(m.stage)),
                  h.p(h.t('Vous pouvez arrêter sans modifier le journal.')),
                  button(h, h.t('Arrêter'), Msg.Stopped(), 'outline'),
                )
            : body(h, m, e),
        ),
      editing &&
        h.aside.class('preview', m.showPreview && 'expanded').children(
          h.div.class('between flex').children(
            h.h2(h.t('Aperçu')),
            h.button
              .class('preview-toggle', 'text')
              .attr('aria-expanded', m.showPreview ? 'true' : 'false')
              .on('click', Msg.ToggledPreview())
              .children(
                m.showPreview
                  ? h.t('Masquer l’aperçu')
                  : h.t('Aperçu de la page'),
                icon(h, m.showPreview ? 'up' : 'down'),
              ),
            navLink(
              h,
              h.t('Voir le journal'),
              journalLink(e, m.section),
              'text',
              'forward',
            ),
          ),
          layoutPreview(h, m, e),
        ),
    )
}

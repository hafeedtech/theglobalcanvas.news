import { Mount } from 'effect/ui'

import {
  type Article,
  type Edition,
  type Layout,
  type Paragraph,
  Photo,
  extracts,
  layoutFor,
  move,
  photos,
  replaceAt,
  withLayout,
} from './domain'
import { Routes, editLink, journalLink } from './routes'
import {
  ArrangeSections,
  sectionHandle,
  sectionNameField,
} from './section-order'
import { type Model, Msg, change, changeArticle, typed } from './state'
import {
  type H,
  area,
  button,
  field,
  icon,
  link,
  navLink,
  select,
  toggle,
  tool,
} from './ui'

function arrows(
  h: H,
  index: number,
  length: number,
  to: (index: number) => Msg,
) {
  return h.div.class('arrows').children(
    h.button
      .attrs({ title: h.t('Monter'), 'aria-label': h.t('Monter') })
      .disabled(index === 0)
      .on('click', to(index - 1))
      .children(icon(h, 'up')),
    h.button
      .attrs({ title: h.t('Descendre'), 'aria-label': h.t('Descendre') })
      .disabled(index === length - 1)
      .on('click', to(index + 1))
      .children(icon(h, 'down')),
  )
}
export function custom(h: H, e: Edition, section: string) {
  const l = layoutFor(e, section)
  const layout = (patch: Partial<Layout>) =>
    Msg.ChangedEdition({ edition: withLayout(e, section, { ...l, ...patch }) })
  return h.div.class('stack').children(
    select(
      h,
      'layout-page',
      h.t('Page à personnaliser'),
      ['', ...e.sections],
      section,
      s => h.sectionLabel(s) || h.t('La une et les rubriques par défaut'),
      s => Msg.PreviewedSection({ section: s }),
    ),
    section &&
      h.small(
        h.t(
          'Les réglages de cette page remplacent ceux de la une. L’ordre et la visibilité des articles restent communs à toute l’édition.',
        ),
      ),
    section &&
      l !== e.layout &&
      button(
        h,
        h.t('Reprendre le style de la une'),
        Msg.ChangedEdition({ edition: withLayout(e, section, null) }),
        'text',
        'back',
      ),
    h.div
      .class('modes')
      .attrs({ role: 'group', 'aria-label': h.t('Mise en page') })
      .children(
        (
          [
            ['journal', 'Journal'],
            ['grid', 'Grille'],
            ['list', 'Liste'],
          ] as const
        ).map(([mode, name]) =>
          h.button
            .class(mode === l.mode && 'selected')
            .attrs({
              type: 'button',
              'aria-pressed': mode === l.mode ? 'true' : 'false',
            })
            .on('click', layout({ mode }))
            .children(icon(h, mode), h.t(name)),
        ),
      ),
    l.mode === 'journal' &&
      select(
        h,
        'rail',
        h.t('Articles à côté du grand titre'),
        [1, 2, 3, 4] as const,
        l.railCount,
        String,
        railCount => layout({ railCount }),
      ),
    l.mode !== 'list' &&
      select(
        h,
        'columns',
        l.mode === 'journal' ? h.t('Colonnes après la une') : h.t('Colonnes'),
        [2, 3, 4] as const,
        l.columns,
        String,
        columns => layout({ columns }),
      ),
    h.div.class('two').children(
      select(
        h,
        'font',
        h.t('Titres'),
        ['serif', 'sans'] as const,
        l.font,
        f => (f === 'serif' ? h.t('Classiques') : h.t('Modernes')),
        font => layout({ font }),
      ),
      select(
        h,
        'size',
        h.t('Taille du texte'),
        ['compact', 'normal', 'large'] as const,
        l.size,
        s =>
          ({
            compact: h.t('Petite'),
            normal: h.t('Normale'),
            large: h.t('Grande'),
          })[s],
        size => layout({ size }),
      ),
    ),
    h.div.class('swatches').children(
      h.b(h.t('Couleur')),
      (['jade', 'blue', 'red', 'black'] as const).map(accent =>
        h.button
          .class(accent)
          .attrs({
            'aria-label': {
              jade: h.t('Jade'),
              blue: h.t('Bleu'),
              red: h.t('Rouge'),
              black: h.t('Noir'),
            }[accent],
            'aria-pressed': l.accent === accent ? 'true' : 'false',
          })
          .on('click', layout({ accent }))
          .children(l.accent === accent && icon(h, 'check')),
      ),
    ),
    toggle(
      h,
      h.t('Afficher les illustrations'),
      l.images,
      layout({ images: !l.images }),
    ),
    toggle(
      h,
      h.t('Afficher les résumés'),
      l.summaries,
      layout({ summaries: !l.summaries }),
    ),
    !section &&
      toggle(h, h.t('Graphiques et carte'), l.data, layout({ data: !l.data })),
    !section &&
      l.data &&
      toggle(
        h,
        h.t('Placer les données en premier'),
        l.dataFirst,
        layout({ dataFirst: !l.dataFirst }),
      ),
    section &&
      toggle(
        h,
        h.t('Graphiques dans les articles'),
        l.data,
        layout({ data: !l.data }),
      ),
    h.hr,
    navLink(
      h,
      h.t('Organiser les rubriques'),
      Routes.sections.href(),
      'outline',
      'sliders',
    ),
    h.h3(h.t('Ordre des articles')),
    h.small(
      h.t(
        'Le premier article visible ouvre la une. Utilisez les flèches pour le déplacer et l’œil pour le masquer. Sélectionnez son titre pour le modifier.',
      ),
    ),
    e.articles.map((a, i) =>
      h.div.class('order', a.hidden && 'dim').children(
        arrows(h, i, e.articles.length, to =>
          change(e, { articles: move(e.articles, i, to) }),
        ),
        h.a
          .class('route', 'name')
          .attr('href', h.url(editLink(a)))
          .children(h.small(h.sectionLabel(a.section)), a.title),
        tool(
          h,
          a.hidden ? h.t('Afficher') : h.t('Masquer'),
          a.hidden ? 'hidden' : 'eye',
          changeArticle(e, i, { hidden: !a.hidden }),
        ),
      ),
    ),
    navLink(
      h,
      h.t('Ajouter un article'),
      Routes.newArticle.href(),
      'outline',
      'plus',
    ),
    navLink(
      h,
      h.t('Appliquer et lire'),
      journalLink(e, section),
      'primary',
      'check',
    ),
  )
}
export function sections(h: H, m: Model, e: Edition) {
  const adding = m.renaming < 0
  const sortable = e.sections.length > 1
  return h.div.class('stack').children(
    h.form
      .class('section-form')
      .on('submit', Msg.ConfirmedSection())
      .children(
        h.label.class('field').children(
          adding
            ? h.t('Nouvelle rubrique')
            : h.t('Renommer « {0} »', h.sectionLabel(e.sections[m.renaming]!)),
          h.input
            .ref(sectionNameField)
            .attrs({
              type: 'text',
              dir: 'auto',
              maxlength: '40',
              autocomplete: 'off',
              placeholder: h.t('Ex. Sport'),
            })
            .value(m.sectionName)
            .on('input', ({ value }) => typed('sectionName', value)),
        ),
        h.button
          .class('primary')
          .attr('type', 'submit')
          .children(
            icon(h, adding ? 'plus' : 'check'),
            adding ? h.t('Ajouter la rubrique') : h.t('Renommer'),
          ),
        !adding &&
          button(
            h,
            h.t('Annuler le renommage'),
            Msg.StartedRename({ index: -1 }),
            'text',
          ),
      ),
    h.div
      .class('section-sort')
      .onMount(ArrangeSections({}).pipe(Mount.map(Msg.MovedSection)))
      .children(
        sortable &&
          h.small
            .class('section-guide')
            .attr('id', 'section-guide')
            .children(
              h.span
                .class('sort-idle')
                .children(
                  h.t(
                    'Faites glisser les rubriques pour changer l’ordre du menu.',
                  ),
                ),
              h.span
                .class('sort-active')
                .children(
                  h.t('Choisissez sa place ou resélectionnez-la pour annuler.'),
                ),
              h.span
                .class('sort-keyboard')
                .children(
                  h.t(
                    'Au clavier, appuyez sur Espace, déplacez la rubrique avec les flèches et validez avec Entrée. Échap annule.',
                  ),
                ),
            ),
        h.ol
          .class('section-list')
          .attrs({
            'aria-label': h.t('Rubriques'),
            'aria-description': h.t(
              'Les rubriques apparaissent dans le menu et guident la sélection des sujets. Les changements sont enregistrés dans cette édition.',
            ),
          })
          .children(
            e.sections.map((section, index) => {
              const id = e.sectionLinks?.[index]?.id ?? index + 1
              const label = h.sectionLabel(section)
              const count = e.articles.filter(a => a.section === section).length
              return h.li
                .key(String(id))
                .class('order', m.renaming === index && 'renaming')
                .attrs({
                  'data-section-id': String(id),
                  'data-rank': h.t(
                    'Position {0} sur {1}',
                    index + 1,
                    e.sections.length,
                  ),
                })
                .children(
                  h.button
                    .ref(sectionHandle.at(id))
                    .class('section-handle')
                    .disabled(!sortable)
                    .attrs({
                      type: 'button',
                      'aria-label': sortable
                        ? h.t('Déplacer la rubrique « {0} »', label)
                        : label,
                      'aria-pressed': 'false',
                      'aria-describedby': sortable
                        ? 'section-guide'
                        : undefined,
                    })
                    .children(
                      sortable &&
                        h.span
                          .class('section-grip')
                          .children(icon(h, 'gripVertical')),
                      h.span
                        .class('name')
                        .attr('dir', 'auto')
                        .children(
                          label,
                          ' ',
                          h.span.class('muted').children('(' + count + ')'),
                        ),
                    ),
                  tool(
                    h,
                    h.t('Renommer {0}', label),
                    'edit',
                    Msg.StartedRename({ index }),
                  ),
                  tool(
                    h,
                    h.t('Supprimer {0}', label),
                    'trash',
                    Msg.RemovedSection({ index }),
                  ),
                )
            }),
          ),
        h.span
          .class('visually-hidden')
          .attrs({ role: 'status', 'aria-atomic': 'true' }),
      ),
    navLink(
      h,
      h.t('Revenir à la mise en page'),
      Routes.custom.href(),
      'text section-layout-link',
      'back',
    ),
  )
}
export function edit(h: H, m: Model, e: Edition, a: Article) {
  const original = e.articles[m.index]
  const version = original?.versions?.some(v => v.language === a.language)
  const update = (patch: Partial<Article>) =>
    Msg.EditedDraft({ draft: { ...a, ...patch } })
  const paragraph = (p: Paragraph, i: number, patch: Partial<Paragraph>) =>
    update({ paragraphs: replaceAt(a.paragraphs, i, { ...p, ...patch }) })
  const indices = e.sources.map((_, i) => i)
  return h.div.class('stack').children(
    !!original?.versions?.length &&
      h.p
        .class('warning')
        .children(
          h.t(
            version
              ? 'Vous modifiez cette traduction. Les citations sont communes à toutes les langues.'
              : 'Modifier le texte original ou ses citations retirera les traductions de cet article.',
          ),
        ),
    field(h, h.t('Titre'), a.title, title => update({ title }), 250),
    select(
      h,
      'section',
      h.t('Rubrique'),
      e.sections,
      a.section,
      h.sectionLabel,
      section => update({ section }),
    ),
    h.div.class('two').children(
      select(
        h,
        'photo',
        h.t('Illustration'),
        Photo.literals,
        a.photo,
        p => h.t(photos[p]),
        photo => update({ photo }),
      ),
      select(
        h,
        'width',
        h.t('Largeur en grille'),
        ['auto', 'wide', 'full'] as const,
        a.width,
        w =>
          ({
            auto: h.t('Standard'),
            wide: h.t('Deux colonnes'),
            full: h.t('Pleine largeur'),
          })[w],
        width => update({ width }),
      ),
    ),
    a.photo !== 'none' &&
      h.img.class('thumbnail').attrs({
        src: '/photos/' + a.photo + '.jpg',
        alt: h.t(photos[a.photo]),
      }),
    h.small(
      h.t(
        'Les photos sont des illustrations génériques. Toute modification du texte sera signalée comme personnelle.',
      ),
    ),
    a.paragraphs.map((p, i) => {
      const s = e.sources[p.source]
      return h.div.class('stack box').children(
        h.div
          .class('flex between')
          .children(
            h.b(h.t('Paragraphe {0}', i + 1)),
            !version &&
              arrows(h, i, a.paragraphs.length, to =>
                update({ paragraphs: move(a.paragraphs, i, to) }),
              ),
            !version &&
              tool(
                h,
                h.t('Retirer ce paragraphe'),
                'trash',
                update({ paragraphs: a.paragraphs.filter((_, j) => i !== j) }),
              ),
          ),
        area(h, h.t('Texte'), p.text, text => paragraph(p, i, { text }), 2000),
        !version &&
          select(
            h,
            'source-' + i,
            h.t('Document'),
            indices,
            p.source,
            id => e.sources[id]?.title ?? '',
            source => paragraph(p, i, { source, quote: '' }),
          ),
        s &&
          h.details(
            h.summary(h.t('Consulter le document')),
            h.small(h.t(s.origin) + ' · ' + h.dateLabel(s.date)),
            h.p.attr('dir', 'auto').children(s.text),
            link(h, h.t('Ouvrir la source'), s.url),
          ),
        !version &&
          s &&
          h.details(
            h.summary(h.t('Choisir une phrase du document')),
            h.small(
              h.t(
                'La phrase choisie servira de justification. Si votre paragraphe est vide, elle le remplira également.',
              ),
            ),
            extracts(s).map(quote =>
              button(
                h,
                quote,
                paragraph(p, i, {
                  quote,
                  text: p.text.trim() ? p.text : quote,
                }),
                'result',
              ),
            ),
          ),
        version
          ? h.blockquote.attr('dir', 'auto').children(p.quote)
          : area(
              h,
              h.t('Extrait justificatif exact'),
              p.quote,
              quote => paragraph(p, i, { quote }),
              2000,
            ),
      )
    }),
    !version &&
      a.paragraphs.length < 12 &&
      e.sources.length > 0 &&
      button(
        h,
        h.t('Ajouter un paragraphe'),
        update({
          paragraphs: [...a.paragraphs, { source: 0, text: '', quote: '' }],
        }),
        'outline',
        'plus',
      ),
    !version &&
      h.details(
        h.summary(h.t('Ajouter un document de référence')),
        h.div.class('stack').children(
          field(
            h,
            h.t('Titre de la source'),
            m.manual.title,
            title => Msg.ChangedSource({ source: { ...m.manual, title } }),
            250,
          ),
          field(
            h,
            h.t('Lien de la source'),
            m.manual.url,
            url => Msg.ChangedSource({ source: { ...m.manual, url } }),
            2048,
            'https://…',
            'url',
          ),
          field(
            h,
            h.t('Date de publication'),
            m.manual.date,
            date => Msg.ChangedSource({ source: { ...m.manual, date } }),
            10,
            '',
            'date',
          ),
          area(
            h,
            h.t('Texte original'),
            m.manual.text,
            text => Msg.ChangedSource({ source: { ...m.manual, text } }),
            12000,
          ),
          button(
            h,
            h.t('Conserver ce document dans l’édition'),
            Msg.AddedSource(),
            'outline',
            'plus',
          ),
        ),
      ),
    h.div
      .class('two')
      .children(
        button(
          h,
          h.t('Enregistrer l’article'),
          Msg.ConfirmedEdit(),
          'primary',
          'check',
        ),
        button(h, h.t('Annuler'), Msg.CancelledEdit(), 'outline'),
      ),
    m.index >= 0 &&
      h.details(
        h.summary(h.t('Supprimer cet article')),
        h.p(h.t('Cette action est définitive.')),
        button(
          h,
          h.t('Confirmer la suppression'),
          Msg.DeletedArticle(),
          'danger',
          'trash',
        ),
      ),
  )
}

import { Redacted } from 'effect'

import { type Brief, type Connection, local, preset, providers } from './agents'
import { type Edition, type Source, hasStories, isStarter } from './domain'
import { feeds } from './feeds'
import { direction, isBundled, nativeNames } from './languages'
import { readingArticle } from './reading'
import { Routes, previousPage } from './routes'
import { type Model, Msg, active, typed } from './state'
import { batchCount } from './translation'
import {
  type H,
  area,
  button,
  field,
  icon,
  languageSelect,
  link,
  navLink,
  select,
  toggle,
  tool,
} from './ui'

// A local service rejects pages from another origin until it is told to
// accept them. Ollama accepts these page hosts without any setting.
const ollamaHosts = ['localhost', '127.0.0.1', '0.0.0.0']
const ollamaAccess =
  'Si le service refuse la connexion, redémarrez Ollama après avoir défini la variable d’environnement '
const lmStudioAccess =
  'Si le service refuse la connexion, activez « Enable CORS » dans les réglages du serveur de LM Studio, puis désactivez-le quand vous avez terminé. Pour une longue sélection, chargez le modèle avec une longueur de contexte plus grande.'
const networkAccess =
  'Si votre navigateur demande l’accès au réseau local, acceptez-le pour joindre le service de cet appareil.'
function hostname(origin = '') {
  try {
    return new URL(origin).hostname
  } catch {
    return ''
  }
}
const remoteNote =
  'Avec un service distant, votre thème et les textes sélectionnés quittent cet appareil. Des frais peuvent s’appliquer.'
export function settings(h: H, m: Model, e: Edition) {
  const c = m.connection
  const configure = (patch: Partial<Connection>) =>
    Msg.Configured({ connection: { ...c, ...patch } })
  const remote = !local(c.url)
  const cloud = c.provider === 2 || c.provider === 3
  const page = hostname(m.origin)
  const endpoint = field(
    h,
    h.t('Adresse complète du service'),
    c.url,
    url => configure({ url, key: Redacted.make('') }),
    500,
    'https://…/v1/chat/completions',
    'url',
  )
  return h.div.class('stack').children(
    languageSelect(h, h.t('Langue du journal')),
    h.h2(h.t('Composer le journal')),
    h.p(
      h.t(
        'Choisissez le service qui lira vos sources et préparera les articles. La lecture de l’édition découverte ne demande aucune configuration.',
      ),
    ),
    select(
      h,
      'provider',
      h.t('Service'),
      providers.map((_, i) => i),
      c.provider,
      i => h.t(providers[i]?.name ?? ''),
      i => Msg.Configured({ connection: preset(i) }),
    ),
    c.provider < 2 &&
      h.small(
        h.t(
          'Démarrez {0} sur cet appareil, puis choisissez un modèle installé. Certains modèles peuvent utiliser un service en ligne.',
          providers[c.provider]?.name ?? '',
        ),
      ),
    c.provider === 0 &&
      !!page &&
      !ollamaHosts.includes(page) &&
      h.small.children(
        h.t(ollamaAccess),
        h.b.attr('dir', 'ltr').children('OLLAMA_ORIGINS=' + m.origin),
        '.',
      ),
    c.provider === 1 && h.small(h.t(lmStudioAccess)),
    c.provider < 2 &&
      !!page &&
      !local(m.origin ?? '') &&
      h.small(h.t(networkAccess)),
    !remote &&
      c.provider < 2 &&
      button(
        h,
        h.t('Détecter mes modèles'),
        Msg.RequestedModels(),
        'outline',
        'search',
      ),
    m.models.length > 0 &&
      h.div
        .class('chips')
        .children(
          m.models.map(model =>
            button(
              h,
              model,
              configure({ model }),
              model === c.model ? 'chip selected' : 'chip',
            ),
          ),
        ),
    field(
      h,
      h.t('Nom du modèle'),
      c.model,
      model => configure({ model }),
      150,
      h.t('Nom indiqué par votre service'),
    ),
    !cloud &&
      (c.provider === 4
        ? endpoint
        : h.details(h.summary(h.t('Modifier l’adresse du service')), endpoint)),
    h.p
      .class('muted')
      .children(
        h.t('Les demandes seront envoyées à '),
        h.b
          .attr('dir', 'ltr')
          .children(c.url || h.t('une adresse à renseigner')),
        '.',
      ),
    remote &&
      h.p
        .class('warning')
        .children(
          h.t(remoteNote),
          h.t(
            ' Votre clé est accessible dans ce navigateur. Utilisez une clé dédiée à usage limité, uniquement sur un appareil de confiance.',
          ),
        ),
    field(
      h,
      cloud ? h.t('Clé API') : h.t('Clé API (facultative)'),
      Redacted.value(c.key),
      key => configure({ key: Redacted.make(key) }),
      1000,
      h.t('Non enregistrée'),
      'password',
    ),
    h.p
      .class('muted')
      .children(
        h.t(
          'La clé et les réglages de connexion sont oubliés au rechargement. Changer de service ou d’adresse efface la clé.',
        ),
      ),
    !!Redacted.value(c.key) &&
      button(
        h,
        h.t('Effacer la clé'),
        configure({ key: Redacted.make('') }),
        'text',
        'trash',
      ),
    h.hr,
    !isBundled(m.language) &&
      h.div
        .class('stack')
        .children(
          h.h2(h.t('Langue de l’interface')),
          m.dictionaries?.[m.language]
            ? [
                h.p(
                  h.t(
                    'Traduction automatique sur cet appareil. Les avertissements et les réglages sensibles restent en anglais.',
                  ),
                ),
                button(
                  h,
                  h.t('Rétablir l’interface en anglais'),
                  Msg.ResetInterface(),
                  'outline',
                ),
              ]
            : [
                h.p(
                  h.t(
                    'Seuls les libellés de l’interface seront envoyés à votre modèle en {0} demandes. Les avertissements et les réglages sensibles resteront en anglais.',
                    batchCount,
                  ),
                ),
                button(
                  h,
                  h.t(
                    'Traduire l’interface · {0}',
                    nativeNames.get(m.language)!,
                  ),
                  Msg.RequestedInterface(),
                  'outline',
                ),
              ],
          h.hr,
        ),
    e.articles.length > 0 &&
      h.div
        .class('stack')
        .children(
          h.h2(h.t('Traduire cette édition')),
          h.p(
            m.translation
              ? h.t(
                  'La copie en {0} est prête. Vous pouvez reprendre la relecture sans solliciter votre modèle.',
                  nativeNames.get(m.translation.language ?? m.language)!,
                )
              : h.t(
                  'Votre modèle recevra le nom du journal, les rubriques, tous les articles, même masqués, et leurs extraits de référence en {0} demandes. Vous pourrez relire la copie avant de la conserver. L’original restera intact.',
                  1 + 2 * e.articles.length,
                ),
          ),
          m.translation
            ? navLink(
                h,
                h.t('Reprendre la relecture'),
                Routes.results.href(),
                'outline',
              )
            : button(
                h,
                h.t('Traduire une copie · {0}', nativeNames.get(m.language)!),
                Msg.RequestedTranslation(),
                'outline',
              ),
          h.hr,
        ),
    h.h2(h.t('Lecture')),
    toggle(
      h,
      h.t('Mode sombre'),
      m.library.dark,
      Msg.ToggledPreference({ name: 'dark' }),
    ),
    toggle(
      h,
      h.t('Animations'),
      !m.library.paused,
      Msg.ToggledPreference({ name: 'paused' }),
    ),
    navLink(
      h,
      previousPage(m.previous) === 'generate'
        ? h.t('Revenir à la composition')
        : h.t('Terminer'),
      previousPage(m.previous) === 'generate'
        ? Routes.generate.href()
        : Routes.home.href(),
      'primary',
      'check',
    ),
  )
}
const canAppend = (m: Model) => {
  const e = active(m.library)
  return !isStarter(m.library) && (!e.articles.length || hasStories(e))
}
const update = (m: Model, patch: Partial<Brief>) =>
  Msg.ChangedBrief({ brief: { ...m.brief, ...patch } })
export function generate(h: H, m: Model, e: Edition) {
  const b = m.brief,
    c = m.connection
  return h.div.class('stack').children(
    m.pending.length > 0 &&
      navLink(
        h,
        h.t('Reprendre la relecture'),
        Routes.results.href(),
        'outline',
      ),
    h.p(
      h.t(
        canAppend(m)
          ? 'Composez un nouveau journal ou ajoutez des articles à l’édition ouverte. Vous pourrez relire le résultat avant de le conserver.'
          : 'Choisissez vos sujets et vos sources, puis relisez les articles avant de les ajouter à la une.',
      ),
    ),
    h.div
      .class('two')
      .children(
        languageSelect(h, h.t('Langue de l’édition'), b.language),
        languageSelect(
          h,
          h.t('Ajouter une langue (facultatif)'),
          b.language,
          m.extraLanguages,
        ),
      ),
    m.extraLanguages.length > 0 &&
      h.div.class('version-options').children(
        h.div.class('chips').children(
          m.extraLanguages.map(language => {
            const name = nativeNames.get(language)!
            return h.button
              .class('chip selected')
              .attrs({
                type: 'button',
                'aria-label': h.t('Retirer · {0}', name),
              })
              .on('click', Msg.ToggledLanguage({ language }))
              .children(
                h.span.attrs({ dir: 'auto', lang: language }).children(name),
                icon(h, 'close'),
              )
          }),
        ),
        h.small(
          h.t(
            'Le modèle traduira et vérifiera chaque article dans les langues ajoutées. Jusqu’à {0} demandes supplémentaires.',
            b.count * 2 * m.extraLanguages.length,
          ),
        ),
      ),
    area(
      h,
      h.t('Que souhaitez-vous lire ?'),
      b.topic,
      topic => update(m, { topic }),
      1000,
      h.t(
        'Par exemple, les avancées de la transition énergétique en Europe, expliquées simplement.',
      ),
    ),
    h.div.class('two').children(
      select(
        h,
        'count',
        h.t('Articles au maximum'),
        [1, 2, 3, 4, 5, 6, 7, 8],
        b.count,
        String,
        count => update(m, { count }),
      ),
      select(
        h,
        'depth',
        h.t('Longueur maximale'),
        [2, 4, 8],
        b.depth,
        n =>
          n === 2
            ? h.t('Brève · 2 paragraphes')
            : n === 4
              ? h.t('Standard · 4 paragraphes')
              : h.t('Long · 8 paragraphes'),
        depth => update(m, { depth }),
      ),
    ),
    h.b(h.t('Rubriques à alimenter')),
    h.div.class('chips').children(
      e.sections.map(section => {
        const selected = b.sections.includes(section)
        return h.button
          .class('chip', selected && 'selected')
          .attr('aria-pressed', selected ? 'true' : 'false')
          .on(
            'click',
            update(m, {
              sections: selected
                ? b.sections.filter(s => s !== section)
                : [...b.sections, section],
            }),
          )
          .children(selected && icon(h, 'check'), h.sectionLabel(section))
      }),
    ),
    h.small(
      h.t('Le modèle peut proposer moins d’articles si les sources manquent.'),
    ),
    h.a
      .class('route', 'choice')
      .attr(
        'aria-label',
        b.sources.length
          ? h.t('Modifier les sources')
          : h.t('Choisir les sources'),
      )
      .attr('href', h.url(Routes.sources.href()))
      .children(
        icon(h, 'link'),
        h.span(
          h.b(
            b.sources.length
              ? h.t(
                  b.sources.length === 1
                    ? '{0} source sélectionnée'
                    : '{0} sources sélectionnées',
                  b.sources.length,
                )
              : h.t('Choisir les sources'),
          ),
          h.small(h.t('Flux d’actualité, extraits personnels ou archives')),
        ),
        icon(h, 'right'),
      ),
    h.a
      .class('route', 'choice')
      .attr('href', h.url(Routes.settings.href()))
      .children(
        icon(h, 'settings'),
        h.span(
          h.b(h.t('Modèle de rédaction')),
          h.small(
            c.model
              ? h.t(providers[c.provider]?.name ?? '') + ' · ' + c.model
              : h.t('Configurer le modèle'),
          ),
        ),
        icon(h, 'right'),
      ),
    select(
      h,
      'treatment',
      h.t('Traitement des sources'),
      ['original', 'translate', 'summary'] as const,
      b.mode,
      mode =>
        mode === 'original'
          ? h.t('Reprendre les phrases originales')
          : mode === 'translate'
            ? h.t('Traduire les extraits')
            : h.t('Rédiger une synthèse'),
      mode => update(m, { mode }),
    ),
    h.small(
      b.mode === 'original'
        ? h.t(
            'Les agents sélectionnent des extraits et reprennent le titre de la première source dans sa langue d’origine.',
          )
        : b.mode === 'translate'
          ? h.t(
              'Votre modèle traduit les titres et les extraits dans la langue choisie. Comparez les traductions aux textes d’origine.',
            )
          : h.t(
              'Utilisez des sources dans la langue choisie. Une reformulation peut changer le sens d’un fait.',
            ),
    ),
    toggle(
      h,
      h.t('Exiger deux sites par article'),
      b.multi,
      update(m, { multi: !b.multi }),
    ),
    h.small(
      h.t(
        'Deux sites peuvent reprendre le même témoignage. Leur indépendance n’est pas garantie.',
      ),
    ),
    !local(c.url) && h.p.class('warning').children(h.t(remoteNote)),
    h.p
      .class('muted')
      .children(
        h.t(
          'La sélection, la rédaction et la relecture feront trois demandes à ',
        ),
        h.b
          .attr('dir', 'ltr')
          .children(c.url || h.t('un service à configurer')),
        '.',
      ),
    !b.sources.length &&
      h.small(
        h.t(
          'Sans sélection, la collecte consulte les flux de Franceinfo, du ministère de l’Économie et de la NASA. Elle envoie au modèle jusqu’à 12 extraits publiés au cours des 7 derniers jours.',
        ),
      ),
    button(
      h,
      b.sources.length
        ? h.t('Composer le journal')
        : h.t('Collecter et composer'),
      Msg.RequestedGeneration(),
      'primary',
      'plus',
    ),
  )
}
export function sources(h: H, m: Model, e: Edition) {
  const b = m.brief,
    manual = m.manual
  const edit = (patch: Partial<Source>) =>
    Msg.ChangedSource({ source: { ...manual, ...patch } })
  const urls = feeds.map(f => f[1])
  const selected = urls.includes(m.feed) ? m.feed : ''
  return h.div.class('stack').children(
    h.p(
      h.t(
        'Choisissez jusqu’à 15 documents. Seuls leurs titres, dates et textes serviront à composer les articles.',
      ),
    ),
    h.h2(h.t('Lire un flux d’actualité')),
    select(
      h,
      'feed',
      h.t('Source en ligne'),
      [...urls, ''],
      selected,
      url =>
        h.t(feeds.find(f => f[1] === url)?.[0] ?? 'Autre flux RSS ou Atom'),
      url => typed('feed', url),
    ),
    !selected &&
      field(
        h,
        h.t('Adresse du flux'),
        m.feed,
        url => typed('feed', url),
        2048,
        'https://…',
        'url',
      ),
    h.small(
      h.t(
        'Le navigateur contactera ce site directement pour lire ses titres et extraits. Certains sites bloquent cet accès.',
      ),
    ),
    button(
      h,
      h.t('Charger les derniers titres'),
      Msg.RequestedFeed(),
      'outline',
      'download',
    ),
    h.details(
      h.summary(h.t('Ajouter un texte avec son lien')),
      h.div.class('stack').children(
        field(
          h,
          h.t('Titre original'),
          manual.title,
          title => edit({ title }),
          250,
        ),
        field(
          h,
          h.t('Lien de la source'),
          manual.url,
          url => edit({ url }),
          2048,
          'https://…',
          'url',
        ),
        field(
          h,
          h.t('Date de publication'),
          manual.date,
          date => edit({ date }),
          10,
          '',
          'date',
        ),
        area(
          h,
          h.t('Texte original'),
          manual.text,
          text => edit({ text }),
          12000,
          h.t('Collez un extrait complet et vérifiez sa provenance.'),
        ),
        h.small(
          h.t(
            'Le lien sert de référence. Le navigateur ne vérifie pas que le texte en provient.',
          ),
        ),
        button(
          h,
          h.t('Ajouter à ma sélection'),
          Msg.AddedSource(),
          'outline',
          'plus',
        ),
      ),
    ),
    e.sources.length > 0 &&
      h.details(
        h.summary(h.t('Réutiliser les sources de cette édition')),
        h.p
          .class('muted')
          .children(
            h.t(
              'Les archives contiennent des notes de lecture et ne décrivent pas nécessairement l’actualité.',
            ),
          ),
        e.sources.map(s =>
          h.button
            .class('result')
            .disabled(
              b.sources.length >= 15 ||
                b.sources.some(item => item.url === s.url),
            )
            .on('click', update(m, { sources: [...b.sources, s] }))
            .children(icon(h, 'plus'), s.title),
        ),
      ),
    h.hr,
    h.div
      .class('flex between')
      .children(
        h.h3(h.t('Sélection ({0}/15)', b.sources.length)),
        b.sources.length > 0 &&
          button(h, h.t('Tout retirer'), update(m, { sources: [] }), 'text'),
      ),
    b.sources.map((s, i) =>
      h.div
        .class('source-item')
        .children(
          h.details(
            h.summary(s.title),
            h.small(h.t(s.origin) + ' · ' + h.dateLabel(s.date)),
            h.p.attr('dir', 'auto').children(s.text),
            link(h, new URL(s.url).hostname, s.url),
          ),
          tool(
            h,
            h.t('Retirer · {0}', s.title),
            'close',
            update(m, { sources: b.sources.filter((_, j) => i !== j) }),
          ),
        ),
    ),
    navLink(
      h,
      h.t('Revenir à la composition'),
      Routes.generate.href(),
      'primary',
      'back',
    ),
  )
}
export function results(h: H, m: Model) {
  const copy = m.translation
  const articles = copy?.articles ?? m.pending
  const sources = copy?.sources ?? m.brief.sources
  return h.div.class('stack').children(
    copy
      ? h.p(
          h.t(
            'Comparez la traduction aux extraits avant de créer cette copie. L’original restera intact.',
          ),
        )
      : h.p(
          h.t(
            'Articles retenus · {0} sur {1}. Les articles sans références, avec des chiffres sans justification ou refusés à la relecture ont été écartés.',
            m.pending.length,
            m.brief.count,
          ),
        ),
    h.small(h.t('La relecture utilise le même modèle.')),
    articles.map((a, index) =>
      h.div.class('stack box').children(
        copy
          ? a.hidden && h.small(h.t('Article masqué'))
          : toggle(
              h,
              h.t('Conserver cet article'),
              !a.hidden,
              Msg.ToggledProposal({ index }),
            ),
        [null, ...(a.versions ?? [])].map(version => {
          const story = version ? readingArticle(a, version.language) : a
          const code = story.language ?? m.brief.language
          return h.details(
            h.summary.children(
              !!a.versions?.length &&
                h.span.class('version-label').children(nativeNames.get(code)),
              h.span.attrs({ lang: code, dir: 'auto' }).children(story.title),
            ),
            h.small(h.t(story.kind) + ' · ' + h.sectionLabel(story.section)),
            story.paragraphs.map(p => {
              const source = sources[p.source]
              return h.div.class('excerpt').children(
                h.p
                  .attrs({
                    lang: code,
                    dir: story.language ? direction(code) : 'auto',
                  })
                  .children(p.text),
                source &&
                  link(
                    h,
                    source.title + ' · ' + h.dateLabel(source.date),
                    source.url,
                  ),
                p.text !== p.quote &&
                  h.blockquote.attr('dir', 'auto').children(p.quote),
              )
            }),
          )
        }),
      ),
    ),
    field(
      h,
      h.t('Nom de la nouvelle édition'),
      m.reviewName,
      name => typed('reviewName', name),
      80,
    ),
    button(
      h,
      h.t('Créer cette édition'),
      copy ? Msg.AcceptedTranslation() : Msg.Accepted({ append: false }),
      'primary',
      'check',
    ),
    copy
      ? button(h, h.t('Annuler'), Msg.CancelledTranslation(), 'outline')
      : canAppend(m) &&
          button(
            h,
            h.t('Ajouter à l’édition ouverte'),
            Msg.Accepted({ append: true }),
            'outline',
            'plus',
          ),
  )
}

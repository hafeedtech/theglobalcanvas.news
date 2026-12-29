import { Effect, Equal, Schema, Stream } from 'effect'
import { Command, Component, Head, Router, Subscription } from 'effect/ui'
import { Html, HtmlCommand, HtmlHead, HtmlSubscription } from 'effect/ui/html'

import { connectionError, containsKey } from './agents'
import { pageTitle } from './breadcrumbs'
import {
  CheckEdition,
  Download,
  FetchFeed,
  FindModels,
  Gather,
  PlanEdition,
  Read,
  Save,
  SaveInterface,
  SavePreference,
  TranslateEdition,
  TranslateInterface,
  TranslateStories,
  WriteEdition,
  libraryChanges,
} from './commands'
import {
  type Edition,
  type Library,
  clean,
  fold,
  hasStories,
  isStarter,
  move,
  paperName,
  replaceAt,
  sameSections,
  storageWarning,
  validArticle,
  validEdition,
  validSection,
  validSource,
  withLinks,
} from './domain'
import { editionLabel, interfaceKeys, sectionLabel, translator } from './i18n'
import { direction, isBundled, nativeNames, saveLanguage } from './languages'
import { at, changeLanguage, changeLocale, rememberEditor } from './navigation'
import { editedArticle, readingArticle, sameDraft } from './reading'
import {
  type Destination,
  Routes,
  localRoute,
  pageRoute,
  previousPage,
} from './routes'
import { sectionHandle, sectionNameField } from './section-order'
import {
  Model,
  Msg,
  Props,
  active,
  displayedEdition,
  emptySource,
  initial,
  initialBrief,
  loadedEdition,
} from './state'
import { ready, sameTranslationInput } from './translation'
import { rememberVisit } from './typewriter'
import { masthead, replayIntro, view } from './view'

const languagePreference = Command.make(
  'LanguagePreference',
  { args: { language: Schema.String } },
  ({ language }) =>
    Effect.sync(() => {
      saveLanguage(language)
      return Component.noop
    }),
)
function documentTitle(model: Model) {
  const edition = displayedEdition(model)
  const t = translator(model.language, model.dictionaries)
  const article = edition.articles[model.index]
  const title =
    model.page === 'reader' && article
      ? readingArticle(article, model.language).title
      : model.page
        ? pageTitle(model, edition, t)
        : [
            model.savedOnly ? t('Favoris') : sectionLabel(t, model.section),
            // The front page names the edition it reads, as its panel does.
            editionLabel(
              t,
              paperName(
                model.savedOnly || model.section
                  ? edition
                  : loadedEdition(model),
              ),
            ),
          ]
            .filter(Boolean)
            .join(' · ')
  return (title || edition.name) + ' — theglobalcanvas.news'
}
const visit = Stream.fromEffect(Effect.sync(rememberVisit)).pipe(
  Stream.as(Msg.RememberedVisit()),
)
export const App = Html.component({
  name: 'App',
  props: Props,
  model: Model,
  message: Msg,
}).make({
  init: $ => at(initial($.props), $.props.route),
  update: ($, msg) => {
    const m = $.model
    const { library, brief, connection } = m
    const t = translator(m.language, m.dictionaries)
    const e = active(library)
    const closeSplash = (reducedMotion = m.reducedMotion ?? false) => {
      const step = $.evolve({ splash: 'done', reducedMotion })
      return m.splash === 'replaying'
        ? step.run(
            HtmlCommand.focus(replayIntro, () => Component.noop, {
              preventScroll: true,
            }),
          )
        : step
    }
    const fail = (error: string) => $.evolve({ error, stage: '', notice: '' })
    // Return to the same visit even if the footer changed the locale. Keep
    // the localized target until Back settles, without adding a second visit.
    const backTarget = (target: Destination) =>
      m.previous && Equal.equals(pageRoute(m.previous), pageRoute(target))
        ? target
        : null
    const leave = (destination: Destination, patch: Partial<Model>) => {
      const target = localRoute(destination, m.language)
      const backTo = backTarget(target)
      return $.evolve({ ...patch, backTo }).run(
        backTo
          ? Router.Back.make({}).pipe(Command.asNoop)
          : Router.replace(Routes, target).pipe(Command.asNoop),
      )
    }
    const afterEdit = () => {
      const old = e.articles[m.index]
      return previousPage(m.previous) !== 'custom' && old?.id
        ? Routes.reader({ params: { id: old.id } })
        : Routes.custom()
    }
    const keyInEdition =
      'La clé API apparaît dans le journal. Retirez-la avant de continuer.'
    const finishSave = (patch: Partial<Model>) => {
      const saving = patch.blocked ? 0 : Math.max(0, m.saving - 1)
      const step = $.evolve({
        ...(m.blocked ? {} : patch),
        saving,
        afterSave: saving > 0 && m.afterSave,
      })
      if (saving || !m.afterSave) return step
      return m.backTo
        ? step.run(Router.Back.make({}).pipe(Command.asNoop))
        : step.run(Router.replace(Routes, m.route).pipe(Command.asNoop))
    }
    const persist = (
      next: Library,
      patch: Partial<Model> = {},
      destination?: Destination,
    ) => {
      if (containsKey(connection, next)) return fail(keyInEdition)
      const updated: Model = {
        ...m,
        library: next,
        saving: m.blocked ? m.saving : m.saving + 1,
        error: '',
        notice: '',
        ...patch,
      }
      const target = destination && localRoute(destination, updated.language)
      const page = target ? at(updated, target) : updated
      // Wait until the write has completed before committing the new URL.
      const backTo = target ? backTarget(target) : null
      const step = $.set(
        target ? { ...page, afterSave: !m.blocked, backTo } : page,
      )
      const saved = m.blocked
        ? step
        : step.run(
            Save.make({
              before: library,
              library: next,
              copyName: t(
                'Copie · {0}',
                editionLabel(t, active(next).name),
              ).slice(0, 80),
            }),
          )
      const save =
        updated.language === m.language
          ? saved
          : saved.run(languagePreference.make({ language: updated.language }))
      if (!target || !m.blocked) return save
      if (backTo) return save.run(Router.Back.make({}).pipe(Command.asNoop))
      return save.run(Router.replace(Routes, target).pipe(Command.asNoop))
    }
    const modify = (
      edition: Edition,
      patch: Partial<Model> = {},
      destination?: Destination,
    ) => {
      if (edition.articles.length > 60 || edition.sources.length > 60)
        return fail(
          'Une édition peut contenir 60 articles et 60 sources. Créez une nouvelle édition pour continuer.',
        )
      if (!validEdition(edition))
        return fail(
          'Vérifiez les rubriques, les sources et les longueurs des textes.',
        )
      const keepSelection = sameSections(e, edition)
      return persist(
        {
          ...library,
          editions: replaceAt(
            library.editions,
            library.current,
            withLinks(edition),
          ),
        },
        {
          section: edition.sections.includes(m.section) ? m.section : '',
          pending: keepSelection ? m.pending : [],
          ...(m.translation && !sameTranslationInput(e, edition)
            ? { translation: null, reviewName: '' }
            : {}),
          brief: {
            ...brief,
            sections:
              !keepSelection || Equal.equals(brief.sections, e.sections)
                ? edition.sections
                : brief.sections,
          },
          ...patch,
        },
        destination,
      )
    }
    const select = (lib: Library) => {
      const edition = active(lib)
      return persist(
        lib,
        {
          name: edition.name,
          returnPaths: [],
          section: '',
          savedOnly: false,
          search: '',
          searchEntry: null,
          searchDrafts: [],
          draft: null,
          drafts: [],
          language: edition.language ?? m.language,
          brief: initialBrief(edition, edition.language ?? m.language),
          extraLanguages: [],
          manual: emptySource(),
          pending: [],
          translation: null,
          reviewName: '',
          plans: [],
          selectedPlace: '',
          stage: '',
        },
        Routes.home(),
      )
    }
    const create = (edition: Edition) => {
      if (!validEdition(edition)) return fail('Cette édition est incomplète.')
      // The untouched first page is a starting point, not a saved issue.
      const keep = isStarter(library) ? [] : library.editions
      return select({
        ...library,
        current: keep.length,
        editions: [...keep, withLinks(edition)],
      })
    }
    const stop = (
      next: Model = { ...m, stage: '', notice: 'Opération arrêtée.' },
    ) =>
      $.set(next)
        .run(Command.interrupt(Gather))
        .run(Command.interrupt(FindModels))
        .run(Command.interrupt(FetchFeed))
        .run(Command.interrupt(PlanEdition))
        .run(Command.interrupt(WriteEdition))
        .run(Command.interrupt(CheckEdition))
        .run(Command.interrupt(Read))
        .run(Command.interrupt(TranslateEdition))
        .run(Command.interrupt(TranslateStories))
        .run(Command.interrupt(TranslateInterface))
    switch (msg._tag) {
      case 'Navigated': {
        // Two visits to one URL can have different filters, search forms or
        // writing languages. Back may also settle after a save changed the view.
        const revisit =
          msg.action === 'pop' &&
          (m.backTo ||
            m.page === 'reader' ||
            m.page === 'edit' ||
            m.page === 'search')
        if (
          !revisit &&
          Routes.printPath(m.route) === Routes.printPath(msg.route)
        ) {
          if (msg.action === 'replace' && m.page === 'edit' && m.draft)
            return $.evolve({ returnPaths: rememberEditor(m, msg.entry) })
          const same = $.evolve({ showSections: false })
          // A link to the current route does not trigger browser-router
          // settlement. Restore both the reading position and keyboard focus.
          if (!m.page && !m.savedOnly && !m.section)
            return same
              .run(
                HtmlCommand.scrollIntoView(masthead, () => Component.noop, {
                  block: 'start',
                  behavior: 'instant',
                }),
              )
              .run(
                HtmlCommand.focus(masthead, () => Component.noop, {
                  preventScroll: true,
                }),
              )
          return same
        }
        const target =
          msg.action === 'pop' &&
          m.backTo &&
          Equal.equals(pageRoute(m.backTo), pageRoute(msg.route))
            ? m.backTo
            : msg.route
        const next = at(m, target, msg.action, msg.entry)
        const set = m.stage ? stop(next) : $.set(next)
        const step =
          next.language !== m.language
            ? set.run(languagePreference.make({ language: next.language }))
            : set
        return Routes.printPath(next.route) === Routes.printPath(msg.route)
          ? step
          : step.run(Router.replace(Routes, next.route).pipe(Command.asNoop))
      }
      case 'ToggledSections':
        return $.evolve({ showSections: !m.showSections })
      case 'ToggledPreview':
        return $.evolve({ showPreview: !m.showPreview })
      case 'RememberedVisit':
        return $.evolve({ firstVisit: false })
      case 'ReplayedSplash':
        return m.stage ? m : $.evolve({ splash: 'replaying' })
      case 'ClosedSplash':
        return closeSplash()
      case 'ChangedMotion':
        return msg.reduced &&
          (m.splash === 'playing' || m.splash === 'replaying')
          ? closeSplash(true)
          : $.evolve({ reducedMotion: msg.reduced })
      case 'ToggledLanguage':
        if (m.stage || m.page !== 'generate' || msg.language === brief.language)
          return m
        return $.evolve({
          extraLanguages: m.extraLanguages.includes(msg.language)
            ? m.extraLanguages.filter(code => code !== msg.language)
            : [...m.extraLanguages, msg.language],
          pending: [],
          error: '',
          notice: '',
        })
      case 'ChangedLocale':
      case 'ChangedLanguage': {
        const footer = msg._tag === 'ChangedLocale'
        if (m.stage || (!footer && m.page === 'results')) return m
        if (
          m.language === msg.language &&
          (footer || brief.language === msg.language)
        )
          return m
        // The footer changes the interface. Only an untouched composition
        // inherits that preference. Never discard drafts or reviewed work.
        const useAsDefault =
          footer &&
          m.page !== 'generate' &&
          m.page !== 'sources' &&
          !m.extraLanguages.length &&
          !m.pending.length &&
          !m.translation &&
          Equal.equals(brief, initialBrief(e, m.language))
        // A reading version must not replace the brief behind a review.
        const update =
          footer || (m.pending.length > 0 && m.page !== 'generate')
            ? {
                ...changeLocale(m, msg.language),
                brief: useAsDefault ? initialBrief(e, msg.language) : brief,
              }
            : changeLanguage(m, msg.language)
        if (m.language === msg.language) return $.evolve(update)
        return $.evolve(update)
          .run(languagePreference.make({ language: msg.language }))
          .run(Router.replace(Routes, update.route).pipe(Command.asNoop))
      }
      case 'ComposedSection':
        if (!e.sections.includes(msg.section)) return m
        return $.evolve({
          brief: { ...brief, sections: [msg.section] },
          pending: [],
        }).run(
          Router.push(Routes, localRoute(Routes.generate(), m.language)).pipe(
            Command.asNoop,
          ),
        )
      case 'PreviewedSection':
        return $.evolve({ section: msg.section, savedOnly: false })
      case 'Typed':
        return $.set({ ...m, [msg.field]: msg.value, error: '' })
      case 'ToggledPreference': {
        const value = !library[msg.name]
        return $.evolve({
          library: { ...library, [msg.name]: value },
        }).run(SavePreference.make({ name: msg.name, value }))
      }
      case 'FailedPreference':
        return $.evolve({
          notice:
            'Le stockage de ce navigateur ne permet pas de conserver ce réglage.',
        })
      case 'StorageUnavailable':
        return finishSave({
          blocked: true,
          warning: msg.cleared
            ? 'Les éditions ont été effacées dans un autre onglet. Exportez votre travail puis rechargez cette page.'
            : storageWarning,
        }).run(Command.interrupt(Save))
      case 'ChangedElsewhere':
        // Bring in other editions without switching this tab's active one
        // or replacing the sources under an open draft.
        if (
          m.saving ||
          m.blocked ||
          m.warning ||
          !Equal.equals(e, msg.editions[library.current])
        )
          return m
        return $.evolve({ library: { ...library, editions: msg.editions } })
      case 'ChangedEdition':
        return modify(msg.edition)
      case 'SelectedEdition':
        if (library.current === msg.current) {
          return $.run(
            Router.push(Routes, localRoute(Routes.home(), m.language)).pipe(
              Command.asNoop,
            ),
          )
        }
        return select({ ...library, current: msg.current })
      case 'CreatedEdition':
        return create(msg.edition)
      case 'DeletedEdition':
        return library.editions.length > 1
          ? select({
              ...library,
              current: 0,
              editions: library.editions.filter(
                (_, i) => i !== library.current,
              ),
            })
          : m
      case 'FailedSave':
        return finishSave({
          warning:
            'Enregistrement impossible. Exportez votre édition avant de quitter cette page.',
        })
      case 'Saved':
        return finishSave({ warning: '' })
      case 'Reconciled': {
        if (m.saving > 1) return finishSave({})
        const next = {
          ...library,
          editions: msg.editions,
          current: msg.current,
        }
        const selected = active(next)
        const changed = !Equal.equals(selected, e)
        return finishSave({
          library: next,
          warning: '',
          notice: msg.notice || m.notice,
          ...(changed && m.name === e.name ? { name: selected.name } : {}),
          ...(changed && !m.page
            ? { brief: initialBrief(selected, m.language) }
            : {}),
        })
      }
      case 'ClickedExport':
        if (containsKey(connection, e)) return fail(keyInEdition)
        return $.run(
          Download.make({
            edition: { ...e, language: e.language ?? m.language },
          }),
        )
      case 'ChoseFile': {
        const file = msg.files[0]
        if (!file) return m
        if (file.size > 25_000_000) return fail('Le fichier dépasse 25 Mo.')
        return $.evolve({ stage: 'Lecture du fichier…' }).run(
          Read.make({ file }),
        )
      }
      case 'EditedDraft':
        if (m.page !== 'edit' || !m.draft || !sameDraft(m.draft, msg.draft))
          return m
        return $.evolve({
          draft: msg.draft,
          drafts: [
            ...m.drafts.filter(d => !sameDraft(d, msg.draft)),
            msg.draft,
          ],
          error: '',
        })
      case 'CancelledEdit': {
        const draft = m.draft
        if (m.page !== 'edit' || !draft) return m
        return leave(afterEdit(), {
          draft: null,
          drafts: m.drafts.filter(d => !sameDraft(d, draft)),
        })
      }
      case 'ConfirmedEdit': {
        const draft = m.draft
        if (
          !draft ||
          !validArticle({ ...draft, kind: 'Modification personnelle' }, e)
        )
          return fail(
            'Chaque paragraphe doit avoir un extrait exact de sa source (16 caractères minimum). Vérifiez aussi le titre et les chiffres.',
          )
        const old = e.articles[m.index]
        if (
          old?.versions?.some(v => v.language === draft.language) &&
          (draft.paragraphs.length !== old.paragraphs.length ||
            draft.paragraphs.some(
              (p, i) =>
                p.source !== old.paragraphs[i]?.source ||
                p.quote !== old.paragraphs[i]?.quote,
            ))
        )
          return fail(
            'Les références de cette traduction doivent rester identiques à celles du texte original.',
          )
        const a = editedArticle(old, draft)
        return modify(
          {
            ...e,
            articles: old
              ? replaceAt(e.articles, m.index, a)
              : [...e.articles, a],
          },
          {
            draft: null,
            drafts: m.drafts.filter(
              d =>
                d.id !== draft.id ||
                (!sameDraft(d, draft) &&
                  (a.kind === 'Archive' || !!a.versions?.length)),
            ),
          },
          afterEdit(),
        )
      }
      case 'DeletedArticle':
        if (m.page !== 'edit' || !e.articles[m.index]) return m
        return modify(
          { ...e, articles: e.articles.filter((_, i) => i !== m.index) },
          { draft: null, drafts: m.drafts.filter(d => d.id !== m.draft?.id) },
          Routes.custom(),
        )
      case 'StartedRename':
        return $.evolve({
          renaming: msg.index,
          sectionName: e.sections[msg.index] ?? '',
          error: '',
        })
          .run(HtmlCommand.focus(sectionNameField, () => Component.noop))
          .run(HtmlCommand.select(sectionNameField, () => Component.noop))
      case 'MovedSection': {
        if (m.page !== 'sections' || msg.id === msg.target) return m
        const index = (id: number) =>
          e.sectionLinks?.findIndex(item => item.id === id) ?? -1
        const from = index(msg.id)
        const to = index(msg.target)
        if (from < 0 || to < 0) return m
        const sections = move(e.sections, from, to)
        const renaming = e.sections[m.renaming]
        return modify(
          { ...e, sections },
          {
            renaming: renaming === undefined ? -1 : sections.indexOf(renaming),
          },
        ).run(
          HtmlCommand.focus(sectionHandle.at(msg.id), () => Component.noop, {
            preventScroll: true,
          }),
        )
      }
      case 'ConfirmedSection': {
        const name = clean(m.sectionName),
          old = e.sections[m.renaming]
        if (
          !validSection(name) ||
          e.sections.some(
            (s, i) => i !== m.renaming && fold(s) === fold(name),
          ) ||
          ['La une', 'Favoris', t('La une'), t('Favoris')].some(
            item => fold(item) === fold(name),
          ) ||
          e.sections.some(
            (s, i) =>
              i !== m.renaming &&
              fold(sectionLabel(t, s)) === fold(sectionLabel(t, name)),
          )
        )
          return fail(
            'Choisissez un nom de rubrique différent (1 à 40 caractères).',
          )
        if (!old && e.sections.length >= 20)
          return fail('Limite de 20 rubriques atteinte.')
        return modify(
          {
            ...e,
            sectionLinks:
              e.sectionLinks?.map(item =>
                item.section === old ? { ...item, section: name } : item,
              ) ?? [],
            overrides: e.overrides.map(o =>
              o.section === old ? { ...o, section: name } : o,
            ),
            sections: old
              ? replaceAt(e.sections, m.renaming, name)
              : [...e.sections, name],
            articles: e.articles.map(a =>
              a.section === old ? { ...a, section: name } : a,
            ),
          },
          {
            sectionName: '',
            renaming: -1,
            drafts: m.drafts.map(draft =>
              draft.section === old ? { ...draft, section: name } : draft,
            ),
          },
        )
      }
      case 'RemovedSection': {
        if (e.sections.length === 1)
          return fail('Conservez au moins une rubrique.')
        if (e.articles.some(a => a.section === e.sections[msg.index]))
          return fail(
            'Déplacez d’abord les articles de cette rubrique, y compris les articles masqués.',
          )
        return modify(
          {
            ...e,
            overrides: e.overrides.filter(
              o => o.section !== e.sections[msg.index],
            ),
            sections: e.sections.filter((_, i) => i !== msg.index),
          },
          { sectionName: '', renaming: -1 },
        )
      }
      case 'RequestedModels':
        return $.evolve({
          stage: 'Recherche des modèles locaux…',
          notice: '',
          error: '',
        }).run(FindModels.make({ c: connection }))
      case 'FoundModels':
        return $.evolve({
          models: msg.names,
          stage: '',
          notice: 'Choisissez un modèle dans la liste.',
        })
      case 'Configured':
        return $.evolve({
          connection: msg.connection,
          models: msg.connection.url === connection.url ? m.models : [],
          error: '',
          notice: '',
        })
      case 'ChangedBrief':
        return $.evolve({
          brief: msg.brief,
          pending: [],
          plans: [],
          error: '',
          notice: '',
        })
      case 'ChangedSource':
        return $.evolve({ manual: msg.source, error: '' })
      case 'AddedSource': {
        if (containsKey(connection, m.manual))
          return fail('Retirez la clé du document avant de l’ajouter.')
        if (!m.manual.date)
          return fail(
            'Renseignez la date de publication indiquée par la source.',
          )
        if (m.manual.date > m.today)
          return fail('La date de publication ne peut pas être dans le futur.')
        if (!validSource(m.manual))
          return fail(
            'Indiquez un titre, un lien HTTP ou HTTPS, une date et au moins 24 caractères de texte.',
          )
        if (m.page === 'edit')
          return modify(
            { ...e, sources: [...e.sources, m.manual] },
            {
              manual: emptySource(),
              notice: 'Document ajouté. Sélectionnez-le dans un paragraphe.',
            },
          )
        if (brief.sources.some(s => s.url === m.manual.url))
          return fail('Cette adresse est déjà dans la sélection.')
        if (brief.sources.length >= 15)
          return fail('La sélection contient déjà 15 documents.')
        return $.evolve({
          brief: { ...brief, sources: [...brief.sources, m.manual] },
          pending: [],
          manual: emptySource(),
          error: '',
          notice: 'Source ajoutée à la sélection.',
        })
      }
      case 'RequestedFeed':
        if (containsKey(connection, m.feed))
          return fail('Retirez la clé de l’adresse du flux.')
        return $.evolve({
          stage: 'Lecture du flux…',
          error: '',
          notice: '',
        }).run(FetchFeed.make({ url: m.feed }))
      case 'Collected': {
        const fresh = msg.items
          .filter(
            s => s.date <= m.today && !brief.sources.some(x => x.url === s.url),
          )
          .slice(0, Math.min(8, 15 - brief.sources.length))
        return $.evolve({
          brief: { ...brief, sources: [...brief.sources, ...fresh] },
          pending: fresh.length ? [] : m.pending,
          stage: '',
          notice: fresh.length
            ? t(
                fresh.length === 1
                  ? '{0} document ajouté.'
                  : '{0} documents ajoutés.',
                fresh.length,
              )
            : brief.sources.length >= 15
              ? 'La sélection contient déjà 15 documents.'
              : 'Aucun nouveau document daté disponible.',
        })
      }
      case 'RequestedInterface': {
        if (m.stage || isBundled(m.language)) return m
        const error = connectionError(connection)
        if (error) return fail(error)
        return $.evolve({
          error: '',
          notice: '',
          stage: t(
            'Traduction de l’interface · {0}/{1}…',
            0,
            interfaceKeys.length,
          ),
        }).run(
          TranslateInterface.make({
            c: connection,
            language: m.language,
            dictionary: {},
          }),
        )
      }
      case 'TranslatedInterface': {
        if (!m.stage || isBundled(m.language)) return m
        const { dictionary } = msg
        if (containsKey(connection, dictionary)) return fail(keyInEdition)
        const n = Object.keys(dictionary).length
        if (n < interfaceKeys.length)
          return $.evolve({
            stage: t(
              'Traduction de l’interface · {0}/{1}…',
              n,
              interfaceKeys.length,
            ),
          }).run(
            TranslateInterface.make({
              c: connection,
              language: m.language,
              dictionary,
            }),
          )
        if (!ready(m.language, dictionary))
          return fail(
            'Les libellés proposés sont incomplets ou incorrects. L’interface reste inchangée.',
          )
        const dictionaries = { ...m.dictionaries, [m.language]: dictionary }
        return $.evolve({
          stage: '',
          dictionaries,
          notice: 'Langue de l’interface mise à jour.',
        }).run(SaveInterface.make({ dictionaries }))
      }
      case 'ResetInterface': {
        const dictionaries = { ...m.dictionaries }
        delete dictionaries[m.language]
        return $.evolve({ dictionaries, error: '', notice: '' }).run(
          SaveInterface.make({ dictionaries }),
        )
      }
      case 'FailedInterfaceSave':
        return $.evolve({
          notice: '',
          error:
            'Impossible d’enregistrer la langue de l’interface sur cet appareil.',
        })
      case 'RequestedTranslation': {
        if (m.stage || m.translation || !e.articles.length) return m
        const error = connectionError(connection)
        if (error) return fail(error)
        if (containsKey(connection, e)) return fail(keyInEdition)
        return $.evolve({
          stage: 'Traduction des rubriques…',
          error: '',
          notice: '',
        }).run(
          TranslateEdition.make({
            c: connection,
            language: m.language,
            original: e,
            draft: null,
          }),
        )
      }
      case 'Translated': {
        if (!m.stage) return m
        const n = msg.edition.articles.length
        if (containsKey(connection, msg.edition)) return fail(keyInEdition)
        if (n < e.articles.length)
          return $.evolve({
            stage: t(
              'Traduction de l’article {0} sur {1}…',
              n + 1,
              e.articles.length,
            ),
          }).run(
            TranslateEdition.make({
              c: connection,
              language: m.language,
              original: e,
              draft: msg.edition,
            }),
          )
        const route = localRoute(Routes.results(), m.language)
        return $.evolve({
          stage: '',
          route,
          previous: m.route,
          page: 'results',
          translation: msg.edition,
          pending: [],
          reviewName: msg.edition.name,
        }).run(Router.push(Routes, route).pipe(Command.asNoop))
      }
      case 'CancelledTranslation':
        if (!m.translation || m.page !== 'results') return m
        return leave(Routes.settings(), { translation: null, reviewName: '' })
      case 'AcceptedTranslation':
        if (!m.translation || m.page !== 'results') return m
        if (!clean(m.reviewName)) return fail('Donnez un nom à votre édition.')
        return create({ ...m.translation, name: clean(m.reviewName) })
      case 'RequestedGeneration': {
        if (m.stage) return m
        const error = connectionError(connection)
        if (error) return fail(error)
        if (containsKey(connection, brief))
          return fail('Retirez la clé de votre demande ou de vos documents.')
        if (brief.sources.some(s => s.date > m.today))
          return fail('Vérifiez les dates. Un document est daté du futur.')
        if (!brief.sections.length)
          return fail('Sélectionnez une rubrique au minimum.')
        if (!brief.sources.length)
          return $.evolve({
            stage: 'Collecte des dernières publications…',
            error: '',
            notice: '',
            pending: [],
            plans: [],
          }).run(Gather.make({ topic: brief.topic, today: m.today }))
        if (brief.sources.reduce((n, s) => n + s.text.length, 0) > 45000)
          return fail(
            'Les textes dépassent 45 000 caractères. Réduisez la sélection.',
          )
        return $.evolve({
          stage: '1 / 3 · Sélection des sujets',
          error: '',
          notice: '',
          pending: [],
          plans: [],
        }).run(PlanEdition.make({ c: connection, b: brief }))
      }
      case 'Gathered': {
        if (!msg.items.length)
          return fail(
            'Aucune publication récente accessible. Choisissez des sources ou collez le texte d’un document daté.',
          )
        const enriched = { ...brief, sources: msg.items }
        return $.evolve({
          stage: '1 / 3 · Sélection des sujets',
          brief: enriched,
        }).run(PlanEdition.make({ c: connection, b: enriched }))
      }
      case 'Planned':
        return $.evolve({
          stage: '2 / 3 · Composition des articles',
          plans: msg.plans,
        }).run(WriteEdition.make({ c: connection, b: brief, plans: msg.plans }))
      case 'Wrote':
        return $.evolve({
          stage: '3 / 3 · Relecture et contrôle des sources',
        }).run(
          CheckEdition.make({
            c: connection,
            b: brief,
            articles: msg.articles,
          }),
        )
      case 'Reviewed': {
        if (containsKey(connection, msg.articles)) return fail(keyInEdition)
        const index = msg.articles[0]?.versions?.length ?? 0
        const language = m.extraLanguages[index]
        if (language && !msg.failedLanguage && msg.articles.length)
          return $.evolve({
            stage: t(
              'Traduction et relecture · {0} ({1}/{2})',
              nativeNames.get(language)!,
              index + 1,
              m.extraLanguages.length,
            ),
          }).run(
            TranslateStories.make({
              c: connection,
              b: brief,
              language,
              articles: msg.articles,
            }),
          )
        return $.evolve({
          stage: '',
          route: localRoute(Routes.results(), m.language),
          previous: m.route,
          page: 'results',
          translation: null,
          pending: msg.articles,
          notice: msg.failedLanguage
            ? t(
                'Version indisponible · {0}. Traductions interrompues. Seules les versions complètes sont proposées.',
                nativeNames.get(msg.failedLanguage)!,
              )
            : '',
          reviewName:
            brief.topic.trim().slice(0, 70) ||
            t('Mon édition du {0}', m.today).slice(0, 80),
        }).run(
          Router.push(Routes, localRoute(Routes.results(), m.language)).pipe(
            Command.asNoop,
          ),
        )
      }
      case 'Stopped':
        return stop()
      case 'Failed':
        return fail(msg.reason)
      case 'ToggledProposal':
        return $.evolve({
          error: '',
          pending: m.pending.map((a, i) =>
            i === msg.index ? { ...a, hidden: !a.hidden } : a,
          ),
        })
      case 'Accepted': {
        if (m.page !== 'results' || m.translation) return m
        const kept = m.pending.filter(a => !a.hidden)
        if (!kept.length)
          return fail('Conservez au moins un article pour continuer.')
        if (!msg.append && !m.reviewName.trim())
          return fail('Donnez un nom à votre édition.')
        const sources = msg.append ? [...e.sources] : []
        const articles = kept.map(a => ({
          ...a,
          language: a.language ?? brief.language,
          paragraphs: a.paragraphs.map(p => {
            const s = brief.sources[p.source]
            if (!s) return { ...p, source: -1 }
            const existing = sources.findIndex(
              old =>
                old.url === s.url &&
                old.text === s.text &&
                old.title === s.title &&
                old.date === s.date,
            )
            return {
              ...p,
              source: existing >= 0 ? existing : sources.push(s) - 1,
            }
          }),
        }))
        const edition = {
          ...e,
          sources,
          // A legacy story may have only the edition's language to go by.
          // Appending a new story does not translate those older stories.
          ...(msg.append && hasStories(e) ? {} : { language: brief.language }),
          brief: brief.topic,
          articles: msg.append ? [...articles, ...e.articles] : articles,
        }
        if (msg.append)
          return modify(
            edition,
            {
              section: '',
              savedOnly: false,
              pending: [],
              reviewName: '',
              brief: initialBrief(edition, m.language),
              extraLanguages: [],
            },
            Routes.home(),
          )
        return create({
          ...edition,
          imported: false,
          name: clean(m.reviewName),
          date: m.today,
        })
      }
    }
  },
  subscriptions: ({ model }) => [
    Subscription.make('library-changes', libraryChanges),
    Router.subscription(Routes, model.route, (route, location) =>
      Msg.Navigated({ route, action: location.action, entry: location.index }),
    ),
    HtmlSubscription.onMediaQuery('(prefers-reduced-motion: reduce)', reduced =>
      Msg.ChangedMotion({ reduced }),
    ),
    model.firstVisit &&
      (model.splash === 'replaying' ||
        (!model.page && !model.savedOnly && !model.section)) &&
      Subscription.make('first-visit', visit),
  ],
  head: ({ model }) => [
    Head.title(documentTitle(model)),
    HtmlHead.lang(model.language),
    HtmlHead.dir(direction(model.language)),
  ],
  view,
})

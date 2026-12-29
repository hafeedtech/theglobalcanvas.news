import { Schema } from 'effect'
import { UiSchema } from 'effect/ui'

import { Brief, Connection, Plan, preset } from './agents'
import { archive } from './archive'
import {
  Article,
  Edition,
  Library,
  LocalId,
  Source,
  blankEdition,
  hasStories,
  replaceAt,
} from './domain'
import { feeds } from './feeds'
import { Dictionaries, Dictionary } from './i18n'
import { Language } from './languages'
import { Routes, routeLanguage } from './routes'

export const Page = Schema.Literals([
  'missing',
  '',
  'sessions',
  'archives',
  'settings',
  'generate',
  'sources',
  'custom',
  'edit',
  'reader',
  'search',
  'info',
  'results',
  'sections',
  'delete',
])
export type Page = typeof Page.Type
export const Props = Schema.Struct({
  route: Routes,
  dictionaries: Schema.optional(Dictionaries),
  firstVisit: Schema.optional(Schema.Boolean),
  reducedMotion: Schema.optional(Schema.Boolean),
  // Shown in the local service instructions. Never sent with a request.
  origin: Schema.optional(Schema.String),
  library: Library,
  warning: Schema.String,
  today: Schema.String,
})
export type Props = typeof Props.Type
export function initialLibrary(
  date: string,
  dark = false,
  paused = false,
): Library {
  return { editions: [blankEdition(date)], current: 0, dark, paused }
}
export const emptySource = (): Source => ({
  title: '',
  text: '',
  url: '',
  date: '',
  origin: 'Texte fourni',
})
export const initialBrief = (
  e: Edition,
  language = e.language ?? 'fr',
): Brief => ({
  topic: e.brief,
  sections: e.sections,
  sources: [],
  count: 5,
  depth: 4,
  language,
  mode: language === 'fr' ? 'original' : 'translate',
  multi: false,
})
export const Model = Schema.Struct({
  ...Props.fields,
  language: Language,
  splash: Schema.Literals(['pending', 'playing', 'replaying', 'done']),
  blocked: Schema.Boolean,
  saving: Schema.Int,
  afterSave: Schema.Boolean,
  backTo: Schema.NullOr(Routes),
  page: Page,
  previous: Schema.NullOr(Routes),
  // Only routes, indices and language codes. No document text or search terms.
  returnPaths: Schema.Array(
    Schema.Struct({
      entry: Schema.Int,
      to: Routes,
      from: Schema.NullOr(Routes),
      editLanguage: Schema.optional(Language),
    }),
  ),
  section: Schema.String,
  savedOnly: Schema.Boolean,
  search: Schema.String,
  searchEntry: Schema.NullOr(Schema.Int),
  searchDrafts: Schema.Array(
    Schema.Struct({
      entry: Schema.Int,
      text: Schema.String,
    }),
  ),
  index: Schema.Int,
  draft: Schema.NullOr(Article),
  drafts: Schema.Array(Article),
  error: Schema.String,
  notice: Schema.String,
  models: Schema.Array(Schema.String),
  connection: Connection,
  brief: Brief,
  extraLanguages: Schema.Array(Language),
  feed: Schema.String,
  manual: Source,
  stage: Schema.String,
  plans: Schema.Array(Plan),
  pending: Schema.Array(Article),
  translation: Schema.NullOr(Edition),
  reviewName: Schema.String,
  name: Schema.String,
  sectionName: Schema.String,
  renaming: Schema.Int,
  selectedPlace: Schema.String,
  showPreview: Schema.Boolean,
  showSections: Schema.Boolean,
})
export type Model = typeof Model.Type
export function active(lib: Library): Edition {
  const edition = lib.editions[lib.current]
  if (!edition) throw Error('Édition introuvable')
  return edition
}
// The front page always opens on its panel, which names the edition loaded.
export function showFirstEdition(m: Model) {
  return !m.page && !m.savedOnly && !m.section
}
// The front page reads the discovery edition until the open edition has a
// story of its own. While that edition has no article at all, it is the
// built-in one: nothing stores it in the library, so it is read without a
// bookmark or an editor. A copy added to the library is read in its place.
export const readsDiscovery = (m: Model) => !hasStories(active(m.library))
export function previewingSample(m: Model) {
  return (
    (m.page === 'reader' || m.page === 'archives') &&
    !active(m.library).articles.length
  )
}
// The edition the journal reads at the root, whatever the page shown.
export function loadedEdition(m: Model): Edition {
  const edition = active(m.library)
  return edition.articles.length
    ? edition
    : {
        ...archive(m.today),
        layout: edition.layout,
        overrides: edition.overrides,
      }
}
// The archives as the front page lists them under the first-edition panel.
export const samplePreview = (m: Model): Model => ({
  ...m,
  page: 'archives',
  section: '',
  savedOnly: false,
})
export const displayedEdition = (m: Model): Edition =>
  previewingSample(m) ? loadedEdition(m) : active(m.library)
export function initial(props: Props): Model {
  const e = active(props.library)
  return {
    ...props,
    blocked: !!props.warning,
    saving: 0,
    afterSave: false,
    backTo: null,
    language: routeLanguage(props.route),
    splash:
      props.firstVisit && !props.reducedMotion && !props.library.paused
        ? 'pending'
        : 'done',
    page: '',
    previous: null,
    returnPaths: [],
    section: '',
    savedOnly: false,
    search: '',
    searchEntry: null,
    searchDrafts: [],
    index: 0,
    draft: null,
    drafts: [],
    error: '',
    notice: '',
    models: [],
    connection: preset(0),
    brief: initialBrief(e, routeLanguage(props.route)),
    extraLanguages: [],
    feed: feeds[0]?.[1] ?? '',
    manual: emptySource(),
    stage: '',
    plans: [],
    pending: [],
    translation: null,
    reviewName: '',
    name: e.name,
    sectionName: '',
    renaming: -1,
    selectedPlace: '',
    showPreview: false,
    showSections: false,
  }
}
export const Msg = UiSchema.TaggedEnum({
  Navigated: {
    route: Routes,
    action: Schema.Literals(['initial', 'push', 'replace', 'pop']),
    entry: Schema.Int,
  },
  ChangedMotion: { reduced: Schema.Boolean },
  ReplayedSplash: {},
  ClosedSplash: {},
  RememberedVisit: {},
  ToggledPreview: {},
  ToggledSections: {},
  ChangedLocale: { language: Language },
  ChangedLanguage: { language: Language },
  ToggledLanguage: { language: Language },
  PreviewedSection: { section: Schema.String },
  ComposedSection: { section: Schema.String },
  Typed: {
    field: Schema.Literals([
      'name',
      'reviewName',
      'sectionName',
      'search',
      'feed',
      'selectedPlace',
    ]),
    value: Schema.String,
  },
  ToggledPreference: { name: Schema.Literals(['dark', 'paused']) },
  FailedPreference: {},
  ChangedEdition: { edition: Edition },
  SelectedEdition: { current: Schema.Int },
  CreatedEdition: { edition: Edition },
  DeletedEdition: {},
  FailedSave: {},
  Saved: {},
  Reconciled: {
    editions: Library.fields.editions,
    current: Schema.Int,
    notice: Schema.String,
  },
  ChangedElsewhere: { editions: Library.fields.editions },
  StorageUnavailable: { cleared: Schema.Boolean },
  ClickedExport: {},
  ChoseFile: { files: Schema.Array(Schema.instanceOf(File)) },
  EditedDraft: { draft: Article },
  CancelledEdit: {},
  ConfirmedEdit: {},
  DeletedArticle: {},
  StartedRename: { index: Schema.Int },
  MovedSection: { id: LocalId, target: LocalId },
  ConfirmedSection: {},
  RemovedSection: { index: Schema.Int },
  RequestedModels: {},
  FoundModels: { names: Schema.Array(Schema.String) },
  Configured: { connection: Connection },
  ChangedBrief: { brief: Brief },
  ChangedSource: { source: Source },
  AddedSource: {},
  Gathered: { items: Schema.Array(Source) },
  RequestedFeed: {},
  Collected: { items: Schema.Array(Source) },
  RequestedGeneration: {},
  RequestedTranslation: {},
  Translated: { edition: Edition },
  AcceptedTranslation: {},
  CancelledTranslation: {},
  RequestedInterface: {},
  TranslatedInterface: { dictionary: Dictionary },
  ResetInterface: {},
  FailedInterfaceSave: {},
  Planned: { plans: Schema.Array(Plan) },
  Wrote: { articles: Schema.Array(Article) },
  ToggledProposal: { index: Schema.Int },
  Reviewed: {
    articles: Schema.Array(Article),
    failedLanguage: Schema.optional(Language),
  },
  Stopped: {},
  Failed: { reason: Schema.String },
  Accepted: { append: Schema.Boolean },
})
export type Msg = typeof Msg.Type
export const change = (e: Edition, patch: Partial<Edition>) =>
  Msg.ChangedEdition({ edition: { ...e, ...patch } })
export const changeArticle = (
  e: Edition,
  i: number,
  patch: Partial<Article>,
) => {
  const a = e.articles[i]
  return change(
    e,
    a ? { articles: replaceAt(e.articles, i, { ...a, ...patch }) } : {},
  )
}
export const typed = (
  field: Extract<Msg, { _tag: 'Typed' }>['field'],
  value: string,
) => Msg.Typed({ field, value })

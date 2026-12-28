import { Effect, Schema, Stream } from 'effect'
import { Command, Component } from 'effect/ui'
import { HtmlFiles } from 'effect/ui/html'

import {
  Brief,
  Connection,
  GenerationError,
  Plan,
  discover,
  plan,
  review,
  write,
} from './agents'
import {
  Article,
  Edition,
  Library,
  importEdition,
  readLibrary,
  storageKey,
} from './domain'
import { collect, collectNews } from './feeds'
import { Dictionaries, Dictionary } from './i18n'
import { Language } from './languages'
import { saveLibrary, savePreference } from './persistence'
import { Msg } from './state'
import {
  addVersion,
  storeDictionaries,
  translateBatch,
  translateEdition,
} from './translation'

export const Save = Command.make(
  'Save',
  {
    args: { before: Library, library: Library, copyName: Schema.String },
    mode: 'queue',
  },
  ({ before, library, copyName }) =>
    Effect.tryPromise({
      try: async signal => {
        const saved = await saveLibrary(before, library, copyName, signal)
        return saved.editions === library.editions
          ? Msg.Saved()
          : Msg.Reconciled({
              editions: saved.editions,
              current: saved.current,
              notice: saved.notice ?? '',
            })
      },
      catch: () => Msg.FailedSave(),
    }).pipe(Effect.catch(Effect.succeed)),
)
export const SavePreference = Command.make(
  'SavePreference',
  {
    args: { name: Schema.Literals(['dark', 'paused']), value: Schema.Boolean },
  },
  ({ name, value }) =>
    Effect.sync(() => {
      try {
        savePreference(name, value)
        return Component.noop
      } catch {
        return Msg.FailedPreference()
      }
    }),
)
export const libraryChanges = Stream.suspend(() =>
  Stream.fromEventListener<StorageEvent>(window, 'storage').pipe(
    Stream.filter(event => event.key === storageKey || event.key === null),
    Stream.filter(
      event => !event.storageArea || event.storageArea === window.localStorage,
    ),
    Stream.map(event => {
      if (event.newValue === null)
        return Msg.StorageUnavailable({ cleared: true })
      try {
        return Msg.ChangedElsewhere({ editions: readLibrary()?.editions ?? [] })
      } catch {
        return Msg.StorageUnavailable({ cleared: false })
      }
    }),
  ),
)
export const Download = Command.make(
  'Download',
  { args: { edition: Edition } },
  ({ edition }) =>
    HtmlFiles.download(
      new File(
        [JSON.stringify(edition, null, 2)],
        'canvas-' + edition.date + '.json',
        { type: 'application/json' },
      ),
    ).pipe(Effect.as(Component.noop)),
)
export const Read = Command.make(
  'Read',
  { args: { file: Schema.instanceOf(File) }, mode: 'switch' },
  ({ file }) =>
    Effect.tryPromise({
      try: async () =>
        Msg.CreatedEdition({ edition: importEdition(await file.text()) }),
      catch: () =>
        Msg.Failed({
          reason:
            'Fichier illisible ou édition invalide. Vérifiez le format JSON, les sources et les références.',
        }),
    }).pipe(Effect.catch(Effect.succeed)),
)
const run = (fn: (signal: AbortSignal) => Promise<Msg>) =>
  Effect.tryPromise({
    try: fn,
    catch: err =>
      Msg.Failed({
        reason:
          err instanceof GenerationError
            ? err.message
            : 'Impossible de terminer cette étape. Vérifiez vos données et réessayez.',
      }),
  }).pipe(Effect.catch(Effect.succeed))
export const FetchFeed = Command.make(
  'FetchFeed',
  { args: { url: Schema.String }, mode: 'switch' },
  ({ url }) =>
    Effect.tryPromise({
      try: async signal => Msg.Collected({ items: await collect(url, signal) }),
      catch: () =>
        Msg.Failed({
          reason:
            'Flux indisponible, bloqué par ce site ou sans extrait daté. Essayez un autre flux ou collez le texte avec son lien.',
        }),
    }).pipe(Effect.catch(Effect.succeed)),
)
const args = { c: Connection, b: Brief }
export const PlanEdition = Command.make('PlanEdition', { args }, ({ c, b }) =>
  run(async signal => Msg.Planned({ plans: await plan(c, b, signal) })),
)
export const WriteEdition = Command.make(
  'WriteEdition',
  { args: { ...args, plans: Schema.Array(Plan) } },
  ({ c, b, plans }) =>
    run(async signal =>
      Msg.Wrote({ articles: await write(c, b, plans, signal) }),
    ),
)
export const CheckEdition = Command.make(
  'CheckEdition',
  { args: { ...args, articles: Schema.Array(Article) } },
  ({ c, b, articles }) =>
    run(async signal =>
      Msg.Reviewed({ articles: await review(c, b, articles, signal) }),
    ),
)
export const TranslateStories = Command.make(
  'TranslateStories',
  { args: { ...args, articles: Schema.Array(Article), language: Language } },
  ({ c, b, articles, language }) =>
    Effect.tryPromise({
      try: async signal =>
        Msg.Reviewed({
          articles: await addVersion(c, language, articles, b, signal),
        }),
      catch: () => Msg.Reviewed({ articles, failedLanguage: language }),
    }).pipe(Effect.catch(Effect.succeed)),
)

export const FindModels = Command.make(
  'FindModels',
  { args: { c: Connection }, mode: 'switch' },
  ({ c }) =>
    run(async signal => Msg.FoundModels({ names: await discover(c, signal) })),
)

export const Gather = Command.make(
  'Gather',
  { args: { topic: Schema.String, today: Schema.String } },
  ({ topic, today }) =>
    run(async signal =>
      Msg.Gathered({ items: await collectNews(topic, today, signal) }),
    ),
)

export const TranslateEdition = Command.make(
  'TranslateEdition',
  {
    args: {
      c: Connection,
      language: Language,
      original: Edition,
      draft: Schema.NullOr(Edition),
    },
  },
  ({ c, language, original, draft }) =>
    run(async signal =>
      Msg.Translated({
        edition: await translateEdition(c, language, original, draft, signal),
      }),
    ),
)
export const TranslateInterface = Command.make(
  'TranslateInterface',
  {
    args: { c: Connection, language: Language, dictionary: Dictionary },
  },
  ({ c, language, dictionary }) =>
    run(async signal =>
      Msg.TranslatedInterface({
        dictionary: await translateBatch(c, language, dictionary, signal),
      }),
    ),
)
export const SaveInterface = Command.make(
  'SaveInterface',
  {
    args: { dictionaries: Dictionaries },
    mode: 'switch',
  },
  ({ dictionaries }) =>
    Effect.sync(() =>
      storeDictionaries(dictionaries)
        ? Component.noop
        : Msg.FailedInterfaceSave(),
    ),
)

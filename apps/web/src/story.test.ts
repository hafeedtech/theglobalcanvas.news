import { Effect, Redacted } from 'effect'
import { Router } from 'effect/ui'
import { HtmlCommand } from 'effect/ui/html'
import { Story } from 'effect/ui/testing'

import { describe, expect, it } from '@effect/vitest'

import {
  CheckEdition,
  PlanEdition,
  Save,
  TranslateEdition,
  TranslateStories,
  WriteEdition,
} from './commands'
import { testLibrary } from './fixtures'
import { App } from './main'
import { articleLanguages, editionLanguages } from './reading'
import { Routes, localRoute } from './routes'
import { Msg, active, typed } from './state'

const open = (page: 'sessions' | 'sections' | 'sources' | 'generate') =>
  Msg.Navigated({ route: Routes[page](), action: 'push', entry: 1 })
const today = '2026-01-21'
const props = {
  route: Routes.home(),
  today,
  library: testLibrary(today),
  warning: '',
}
describe('journal', () => {
  it.effect(
    'arrête les écritures en attente quand les éditions sont effacées ailleurs',
    () =>
      Effect.gen(function* () {
        const s = yield* Story.make(App, props)
        const first = active(props.library)
        s.send(Msg.ChangedEdition({ edition: { ...first, name: 'Essai' } }))
          .keepPending(Save)
          .send(
            Msg.ChangedEdition({
              edition: { ...first, name: 'Version finale' },
            }),
          )
          .send(Msg.StorageUnavailable({ cleared: true }))
        expect(s.interrupted.map(x => x.name)).toContain('Save')
        expect(s.model.saving).toBe(0)
        expect(s.model.blocked).toBe(true)
        expect(active(s.model.library).name).toBe('Version finale')
        expect(s.model.warning).toContain('Exportez')
      }),
  )
  it.effect(
    'interrompt la génération des versions avant toute publication',
    () =>
      Effect.gen(function* () {
        const s = yield* Story.make(App, props)
        s.send(open('generate'))
          .send(Msg.ToggledLanguage({ language: 'es' }))
          .send(Msg.ToggledLanguage({ language: 'fr' }))
          .send(Msg.Reviewed({ articles: active(props.library).articles }))
          .keepPending(TranslateStories)
        expect(s.model.extraLanguages).toEqual(['es'])
        expect(s.model.stage).toContain('Español')
        s.send(Msg.Stopped())
        expect(s.interrupted.map(x => x.name)).toContain('TranslateStories')
        expect(s.model.pending).toEqual([])
        expect(s.model.library).toEqual(props.library)
      }),
  )
  it.effect(
    'garde la langue des anciens articles quand on complète une édition dans une autre langue',
    () =>
      Effect.gen(function* () {
        const e = active(props.library)
        const { language: _fr, ...legacy } = e.articles[0]!
        const s = yield* Story.make(App, {
          ...props,
          route: localRoute(Routes.generate(), 'es'),
          library: {
            ...props.library,
            editions: [{ ...e, articles: [legacy] }],
          },
        })
        const { id: _id, ...added } = legacy
        s.send(
          Msg.ChangedBrief({ brief: { ...s.model.brief, sources: e.sources } }),
        )
          .send(
            Msg.Reviewed({
              articles: [{ ...added, title: 'Los glaciares del mundo' }],
            }),
          )
          .resolve(Router.Push, 'navigated')
          .send(Msg.Accepted({ append: true }))
          .resolve(Save, Msg.Saved())
          .resolve(Router.Replace, 'navigated')
        const saved = active(s.model.library)
        expect(saved.articles[1]).toEqual(legacy)
        expect(articleLanguages(saved.articles[1]!, saved.language)).toEqual([
          'fr',
        ])
        expect(articleLanguages(saved.articles[0]!, saved.language)).toEqual([
          'es',
        ])
        expect(editionLanguages(saved)).toEqual([])
        expect(s.model.brief.language).toBe('es')
      }),
  )
  it.effect('renomme les rubriques et leurs articles ensemble', () =>
    Effect.gen(function* () {
      const s = yield* Story.make(App, props)
      s.send(open('sections'))
        .send(Msg.StartedRename({ index: 2 }))
        .resolve(HtmlCommand.Focus, { found: true })
        .resolve(HtmlCommand.Select, { found: true })
        .send(typed('sectionName', 'Climat'))
        .send(Msg.ConfirmedSection())
        .resolve(Save, Msg.Saved())
      expect(active(s.model.library).articles[0]?.section).toBe('Climat')
      expect(active(s.model.library).sectionLinks?.[2]).toEqual({
        section: 'Climat',
        id: 3,
      })
      s.send(Msg.RemovedSection({ index: 2 }))
      expect(s.model.error).toContain('Déplacez')
    }),
  )
  it.effect(
    'garde la rubrique en cours de renommage quand elle change de position',
    () =>
      Effect.gen(function* () {
        const s = yield* Story.make(App, { ...props, route: Routes.sections() })
        const original = active(s.model.library)
        const move = (id: number, target: number) =>
          s
            .send(Msg.MovedSection({ id, target }))
            .resolve(HtmlCommand.Focus, { found: true })
            .resolve(Save, Msg.Saved())
        s.send(Msg.StartedRename({ index: 2 }))
          .resolve(HtmlCommand.Focus, { found: true })
          .resolve(HtmlCommand.Select, { found: true })
          .send(typed('sectionName', 'Océans'))
        move(3, 5)
        expect(s.model.renaming).toBe(4)
        move(2, 6)
        expect(s.model.renaming).toBe(3)
        expect(s.model.sectionName).toBe('Océans')
        const reordered = active(s.model.library)
        expect(reordered.sectionLinks?.map(item => item.id)).toEqual([
          1, 4, 5, 3, 6, 2,
        ])
        expect(reordered.articles).toEqual(original.articles)
        expect(s.model.brief.sections).toEqual(reordered.sections)
        s.send(Msg.ConfirmedSection()).resolve(Save, Msg.Saved())
        const saved = active(s.model.library)
        expect(saved.sectionLinks?.[3]).toEqual({ section: 'Océans', id: 3 })
        expect(saved.articles[0]?.section).toBe('Océans')
      }),
  )
  it.effect(
    'réordonne le menu sans effacer les propositions ni modifier les rubriques choisies',
    () =>
      Effect.gen(function* () {
        const s = yield* Story.make(App, { ...props, route: Routes.generate() })
        const edition = active(s.model.library)
        const sections = ['Planète', 'Monde']
        const articles = edition.articles.slice(0, 1)
        s.send(
          Msg.ChangedBrief({
            brief: { ...s.model.brief, sections, sources: edition.sources },
          }),
        )
          .send(Msg.Reviewed({ articles }))
          .resolve(Router.Push, 'navigated')
          .send(typed('reviewName', 'La sélection'))
          .send(open('sections'))
          .send(Msg.MovedSection({ id: 1, target: 3 }))
          .resolve(HtmlCommand.Focus, { found: true })
          .resolve(Save, Msg.Saved())
        expect(s.model.brief.sections).toEqual(sections)
        expect(s.model.pending).toEqual(articles)
        expect(s.model.reviewName).toBe('La sélection')
        const next = s.model.library
        s.send(Msg.MovedSection({ id: 3, target: 3 }))
          .send(Msg.MovedSection({ id: 100, target: 1 }))
          .send(Msg.MovedSection({ id: 1, target: 100 }))
          .send(open('sessions'))
          .send(Msg.MovedSection({ id: 2, target: 1 }))
        expect(s.model.library).toBe(next)
      }),
  )
  it.effect(
    'écarte une traduction si le texte relu a changé, sans la perdre pour un favori ou un déplacement',
    () =>
      Effect.gen(function* () {
        const s = yield* Story.make(App, { ...props, route: Routes.settings() })
        const edition = active(props.library)
        const copy = { ...edition, name: 'Traduction proposée' }
        s.send(Msg.RequestedTranslation())
          .resolve(TranslateEdition, Msg.Translated({ edition: copy }))
          .resolve(Router.Push, 'navigated')
          .send(typed('reviewName', 'Numéro spécial'))
          .send(open('sessions'))
        const reordered = {
          ...edition,
          articles: edition.articles
            .map(a => ({ ...a, saved: true }))
            .reverse(),
        }
        s.send(Msg.ChangedEdition({ edition: reordered })).resolve(
          Save,
          Msg.Saved(),
        )
        expect(s.model.translation).toEqual(copy)
        expect(s.model.reviewName).toBe('Numéro spécial')
        s.send(open('sections'))
          .send(Msg.MovedSection({ id: 3, target: 1 }))
          .resolve(HtmlCommand.Focus, { found: true })
          .resolve(Save, Msg.Saved())
        expect(active(s.model.library).sectionLinks?.[0]?.id).toBe(3)
        expect(s.model.translation).toEqual(copy)
        expect(s.model.reviewName).toBe('Numéro spécial')
        s.send(
          Msg.ChangedEdition({
            edition: {
              ...reordered,
              articles: reordered.articles.map((a, i) =>
                i === 0 ? { ...a, title: 'Un titre modifié' } : a,
              ),
            },
          }),
        ).resolve(Save, Msg.Saved())
        expect(s.model.translation).toBeNull()
        expect(s.model.reviewName).toBe('')
        s.send(
          Msg.Navigated({ route: Routes.results(), action: 'pop', entry: 0 }),
        )
          .resolve(Router.Replace, 'navigated')
          .send(Msg.AcceptedTranslation())
        expect(s.model.page).toBe('generate')
        expect(s.model.library.editions).toHaveLength(1)
      }),
  )

  it.effect('supprime aussi le brouillon de l’article supprimé', () =>
    Effect.gen(function* () {
      const route = Routes.edit({ params: { id: 1 } })
      const s = yield* Story.make(App, { ...props, route })
      s.send(
        Msg.EditedDraft({
          draft: { ...s.model.draft!, title: 'Version temporaire' },
        }),
      )
      expect(s.model.drafts).toHaveLength(1)
      s.send(Msg.DeletedArticle())
        .resolve(Save, Msg.Saved())
        .resolve(Router.Replace, 'navigated')
        .send(Msg.Navigated({ route, action: 'pop', entry: 0 }))
      expect(s.model.draft).toBeNull()
      expect(s.model.drafts).toEqual([])
      expect(s.model.page).toBe('missing')
    }),
  )
  it.effect('interrompt les demandes sans toucher au journal', () =>
    Effect.gen(function* () {
      const s = yield* Story.make(App, props)
      s.send(open('generate'))
        .send(
          Msg.ChangedBrief({
            brief: { ...s.model.brief, sources: active(props.library).sources },
          }),
        )
        .send(Msg.RequestedGeneration())
        .keepPending(PlanEdition)
        .send(Msg.Stopped())
      expect(s.interrupted.map(x => x.name)).toContain('PlanEdition')
      expect(s.model.library).toEqual(props.library)
    }),
  )
  it.effect(
    'ne conserve que les documents cités après acceptation explicite',
    () =>
      Effect.gen(function* () {
        const s = yield* Story.make(App, props)
        const e = active(props.library)
        const articles = e.articles.slice(1, 2)
        s.send(open('generate'))
          .send(
            Msg.Configured({
              connection: {
                ...s.model.connection,
                key: Redacted.make('api-test'),
              },
            }),
          )
          .send(
            Msg.ChangedBrief({
              brief: { ...s.model.brief, sources: e.sources },
            }),
          )
          .send(Msg.RequestedGeneration())
          .resolve(
            PlanEdition,
            Msg.Planned({
              plans: [{ section: 'Technologie', refs: [2], photo: 'europe' }],
            }),
          )
          .resolve(WriteEdition, Msg.Wrote({ articles }))
          .resolve(CheckEdition, Msg.Reviewed({ articles }))
          .resolve(Router.Push, 'navigated')
        expect(s.model.page).toBe('results')
        expect(s.model.library).toEqual(props.library)
        s.send(Msg.Accepted({ append: false }))
          .resolve(Save, Msg.Saved())
          .resolve(Router.Replace, 'navigated')
        const created = active(s.model.library)
        expect(created.sources).toEqual([e.sources[2]])
        expect(created.articles[0]?.paragraphs[0]?.source).toBe(0)
        expect(JSON.stringify(s.model.library)).not.toContain('api-test')
      }),
  )
})

describe('données confidentielles et dates', () => {
  it.effect(
    'empêche une clé recopiée dans une édition, une consigne ou un lien de flux',
    () =>
      Effect.gen(function* () {
        const s = yield* Story.make(App, props)
        const key = 'sample-private-value'
        s.send(
          Msg.Configured({
            connection: { ...s.model.connection, key: Redacted.make(key) },
          }),
        )
          .send(open('sessions'))
          .send(
            Msg.ChangedEdition({
              edition: { ...active(s.model.library), name: key },
            }),
          )
        expect(s.model.error).toContain('clé')
        expect(s.model.library).toEqual(props.library)
        s.send(open('sources'))
          .send(typed('feed', 'https://example.org/' + key))
          .send(Msg.RequestedFeed())
        expect(s.model.error).toContain('clé')
        expect(s.model.stage).toBe('')
        s.send(open('generate'))
          .send(Msg.ChangedBrief({ brief: { ...s.model.brief, topic: key } }))
          .send(Msg.RequestedGeneration())
        expect(s.model.error).toContain('clé')
        expect(s.model.stage).toBe('')
      }),
  )
  it.effect(
    'évite de présenter des documents du futur comme des publications disponibles',
    () =>
      Effect.gen(function* () {
        const s = yield* Story.make(App, props)
        const future = {
          ...active(props.library).sources[0]!,
          date: '2030-01-21',
        }
        s.send(open('sources'))
          .send(Msg.ChangedSource({ source: future }))
          .send(Msg.AddedSource())
        expect(s.model.error).toContain('futur')
        expect(s.model.brief.sources).toEqual([])
        s.send(Msg.Collected({ items: [future] }))
        expect(s.model.brief.sources).toEqual([])
        s.send(open('generate'))
          .send(
            Msg.ChangedBrief({
              brief: { ...s.model.brief, sources: [future] },
            }),
          )
          .send(Msg.RequestedGeneration())
        expect(s.model.error).toContain('futur')
        expect(s.model.stage).toBe('')
      }),
  )
})

it.effect('demande une date explicite pour un document fourni', () =>
  Effect.gen(function* () {
    const s = yield* Story.make(App, props)
    expect(s.model.manual.date).toBe('')
    const source = {
      ...s.model.manual,
      title: 'Un inventaire',
      url: 'https://example.org/article',
      text: 'Une équipe publie les résultats de son inventaire.',
    }
    s.send(open('sources'))
      .send(Msg.ChangedSource({ source }))
      .send(Msg.AddedSource())
    expect(s.model.error).toContain('date de publication')
    expect(s.model.brief.sources).toEqual([])
    s.send(Msg.ChangedSource({ source: { ...source, date: today } })).send(
      Msg.AddedSource(),
    )
    expect(s.model.brief.sources).toHaveLength(1)
    expect(s.model.manual.date).toBe('')
  }),
)
it.effect(
  'invalide les propositions relues si le dossier de sources change',
  () =>
    Effect.gen(function* () {
      const s = yield* Story.make(App, props)
      const edition = active(props.library)
      s.send(open('generate'))
        .send(
          Msg.ChangedBrief({
            brief: { ...s.model.brief, sources: edition.sources },
          }),
        )
        .send(Msg.Reviewed({ articles: edition.articles.slice(0, 1) }))
        .resolve(Router.Push, 'navigated')
        .send(open('sources'))
        .send(
          Msg.ChangedBrief({
            brief: { ...s.model.brief, sources: edition.sources.slice(1) },
          }),
        )
        .send(
          Msg.Navigated({ route: Routes.results(), action: 'pop', entry: 2 }),
        )
        .resolve(Router.Replace, 'navigated')
      expect(s.model.pending).toEqual([])
      expect(s.model.page).toBe('generate')
      expect(s.model.library).toEqual(props.library)
    }),
)

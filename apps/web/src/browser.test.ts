import { Effect } from 'effect'
import { Router } from 'effect/ui'
import { BrowserHost } from 'effect/ui/html'
import { afterEach, expect, it, vi } from 'vitest'

import { archive } from './archive'
import { restore, storageKey, storageWarning, withLayout } from './domain'
import { testLibrary } from './fixtures'
import { nativeNames } from './languages'
import { App } from './main'
import { browserRouting } from './navigation'
import { Routes, localHref } from './routes'
import { type Props, active, initialLibrary } from './state'
import { splashKey } from './typewriter'
import { caution } from './ui'

const today = '2026-01-21'
const props = {
  today,
  library: testLibrary(today),
  warning: '',
}
const root = document.createElement('div')
const crumbs = () =>
  Array.from(root.querySelectorAll('.breadcrumbs li'), item => [
    item.textContent,
    item.querySelector('a')?.getAttribute('href'),
  ])
const findControl = (title: string) =>
  Array.from(root.querySelectorAll<HTMLElement>('button, a[href]')).find(
    b => (b.getAttribute('aria-label') ?? b.textContent).trim() === title,
  )
const click = async (title: string) => {
  await vi.waitFor(() => expect(findControl(title), title).toBeDefined(), {
    interval: 10,
  })
  findControl(title)?.click()
}
async function dashboard(page: string) {
  await click('Tableau de bord')
  await click(page)
}
async function backTo(path: string) {
  history.back()
  await vi.waitFor(() => expect(location.pathname).toBe(path))
}
async function fillField(selector: string, value: string) {
  await vi.waitFor(() => expect(root.querySelector(selector)).not.toBeNull())
  const field = root.querySelector<HTMLInputElement | HTMLTextAreaElement>(
    selector,
  )!
  field.value = value
  field.dispatchEvent(new Event('input', { bubbles: true }))
}
function expectOnlyInMemory(text: string) {
  expect(
    JSON.stringify([
      location.href,
      history.state,
      localStorage,
      sessionStorage,
    ]),
  ).not.toContain(text)
}
async function pick(selector: string, value: string) {
  await vi.waitFor(() => expect(root.querySelector(selector)).not.toBeNull())
  const el = root.querySelector<HTMLElement>(selector)!
  const field = el.closest('.picker,.language-picker,.footer-language')!
  if (el instanceof HTMLInputElement) {
    el.focus()
    el.click()
    el.value = value
    el.dispatchEvent(new Event('input', { bubbles: true }))
  } else el.click()
  const matching = () =>
    Array.from(field.querySelectorAll<HTMLElement>('[role=option]')).find(row =>
      row.textContent.includes(value),
    )
  await vi.waitFor(() => expect(matching(), value).toBeDefined())
  matching()!.click()
}
async function chooseLocale(language: string) {
  await pick('footer [role=combobox]', nativeNames.get(language)!)
  await vi.waitFor(() => expect(document.documentElement.lang).toBe(language))
}
const mounted = (
  run: () => Promise<void>,
  path = '/',
  options: Partial<Props> = {},
) => {
  history.replaceState(null, '', path)
  return Effect.runPromise(
    Effect.gen(function* () {
      document.body.appendChild(root)
      const { route } = yield* Router.props(Routes)
      yield* BrowserHost.mountEffect(App, { ...props, ...options, route }, root)
      yield* Effect.promise(run)
    }).pipe(
      Effect.scoped,
      Effect.provide(browserRouting({ ...props, ...options }.library)),
    ),
  )
}
afterEach(() => {
  vi.unstubAllGlobals()
  localStorage.clear()
  root.replaceChildren()
  root.remove()
})

it('keeps the header and footer separators outside the shared content column', async () => {
  await mounted(async () => {
    await vi.waitFor(() =>
      expect(root.querySelectorAll('.wordmark')).toHaveLength(2),
    )
    for (const edge of ['header', 'footer']) {
      expect(root.querySelector(`${edge}.wrap`)).toBeNull()
      expect(root.querySelector(`${edge} > .wrap .wordmark`)).not.toBeNull()
    }
  })
})

it('opens the first page on its panel and the sample, without empty editions or management menus', async () => {
  const request = vi.fn()
  vi.stubGlobal('fetch', request)
  const sample = archive(today)
  const samplePaths = () =>
    Array.from(
      root.querySelectorAll<HTMLAnchorElement>('article h2 a'),
      a => a.pathname,
    )
  const bookmarking = (e: typeof sample) =>
    'Ajouter aux favoris · ' + e.articles[0]!.title
  await mounted(
    async () => {
      await vi.waitFor(() =>
        expect(root.querySelectorAll('article')).toHaveLength(12),
      )
      // The panel comes first and the sample directly under it.
      const panel = root.querySelector('.first-edition')!
      const below = root.querySelector('.front-sample')!
      expect(panel.querySelector('h1')?.textContent).toBe(
        'Votre première édition',
      )
      // While the discovery edition is loaded, the panel introduces the site.
      expect(
        Array.from(panel.querySelectorAll('p'), p => p.textContent),
      ).toEqual([
        'Ce site compose votre journal dans votre navigateur, à partir des sources et avec le modèle que vous choisissez. Chaque paragraphe renvoie à un extrait de sa source.',
        'L’édition chargée en donne un exemple, à lire sans clé ni compte.',
      ])
      // The line under the name of the edition says what its articles are.
      expect(
        Array.from(
          below.querySelectorAll('.sample-head p'),
          p => p.textContent,
        ),
      ).toEqual([
        'Ces articles résument des pages publiques à la date indiquée : ils ne suivent pas l’actualité.',
      ])
      expect(root.querySelectorAll('h1')).toHaveLength(1)
      expect(document.title).toBe('Édition découverte — theglobalcanvas.news')
      expect(findControl('Composer une édition')).toBeDefined()
      expect(findControl('Ouvrir une édition')).toBeDefined()
      expect(
        panel.compareDocumentPosition(below) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
      expect(below.querySelector('h2')?.textContent).toBe('Édition découverte')
      // The discovery edition is the one loaded here: its articles are read
      // at the addresses of the journal, never under the dashboard.
      expect(samplePaths()).toEqual(
        sample.articles.map(a => '/article/' + a.id),
      )
      expect(root.querySelector('.bars a')).toBeNull()
      expect(root.querySelector('select,dialog')).toBeNull()
      expect(root.querySelector('.navigation,.edition-title')).toBeNull()
      expect(findControl('Ajouter l’édition découverte')).toBeUndefined()
      // Nothing stores the built-in edition: it has no bookmark to press.
      expect(findControl(bookmarking(sample))).toBeUndefined()
      await click(sample.articles[0]!.title)
      await vi.waitFor(() => expect(location.pathname).toBe('/article/1'))
      expect(root.querySelector('.reading h1')?.textContent).toBe(
        sample.articles[0]?.title,
      )
      // An article opened from the first page leads back to it.
      expect(crumbs()).toEqual([
        ['Édition découverte', '/'],
        [sample.articles[0]?.title, undefined],
      ])
      // The built-in edition is read as it is, like any page of the journal.
      expect(findControl('Modifier')).toBeUndefined()
      expect(findControl(bookmarking(sample))).toBeUndefined()
      expect(root.querySelector('header .journal-link')).toBeNull()
      expect(findControl('Tableau de bord')).toBeDefined()
      await click('Édition découverte')
      await vi.waitFor(() => expect(location.pathname).toBe('/'))
      await vi.waitFor(() =>
        expect(root.querySelectorAll('article')).toHaveLength(12),
      )
      expect(root.querySelector('.breadcrumbs')).toBeNull()
      expect(root.textContent).not.toContain(caution)
      expect(root.querySelector('header')?.textContent).not.toMatch(
        /découverte|Archives|Paramètres|Mes éditions|Nouvelle édition|Personnaliser/i,
      )
      expect(
        root.querySelectorAll('header a[href*="/dashboard"]'),
      ).toHaveLength(1)
      await click('Tableau de bord')
      await vi.waitFor(() =>
        expect(location.pathname).toBe('/dashboard/editions'),
      )
      expect(crumbs()).toEqual([
        ['Tableau de bord', undefined],
        ['Mes éditions', undefined],
      ])
      expect(
        Array.from(
          root.querySelectorAll('.breadcrumbs [aria-current=page]'),
          item => item.textContent,
        ),
      ).toEqual(['Mes éditions'])
      const links = Array.from(root.querySelectorAll('.workspace-nav a'))
      expect(links.map(a => a.getAttribute('href'))).toEqual([
        '/dashboard/editions',
        '/dashboard/nouvelle-edition',
        '/dashboard/sources',
        '/dashboard/mise-en-page',
        '/dashboard/rubriques',
        '/dashboard/parametres',
      ])
      expect(
        links.filter(a => a.getAttribute('aria-current') === 'page'),
      ).toEqual([links[0]])
      expect(root.querySelector('.choice')).toBeNull()
      expect(findControl('Exporter en JSON')).toBeUndefined()
      expect(root.querySelector('input[type=file]')).not.toBeNull()
      // The dashboard has no page for the discovery edition: the journal
      // reads it, and the way back to the journal carries its name.
      expect(root.querySelector('main')?.textContent).not.toContain(
        'Édition découverte',
      )
      expect(root.querySelector('a[href*="decouverte"]')).toBeNull()
      const back = root.querySelector<HTMLAnchorElement>(
        'header .journal-link',
      )!
      expect(back.textContent).toBe('Édition découverte')
      expect(back.querySelector('span')?.dir).toBe('auto')
      // Its name says where it leads, and contains the text shown.
      expect(back.getAttribute('aria-label')).toBe('Lire · Édition découverte')
      expect(back.title).toBe('Lire · Édition découverte')
      expect(back.pathname).toBe('/')
      await click('Lire · Édition découverte')
      await vi.waitFor(() => expect(location.pathname).toBe('/'))
      expect(root.querySelector('.first-edition')).not.toBeNull()
      expect(samplePaths()).toHaveLength(12)
      // Reading it stores nothing.
      expect(localStorage.getItem(storageKey)).toBeNull()
      // Adding it opens an editable copy at the same place, under the panel.
      await click('Tableau de bord')
      await click('Ajouter l’édition découverte')
      await vi.waitFor(() => expect(location.pathname).toBe('/'))
      await vi.waitFor(() =>
        expect(root.querySelectorAll('article')).toHaveLength(12),
      )
      expect(root.querySelector('.first-edition h1')?.textContent).toBe(
        'Votre première édition',
      )
      // The line under its name says what its articles are, in plain words.
      expect(
        root.querySelector('.front-sample .sample-head p')?.textContent,
      ).toBe(
        'Ces articles résument des pages publiques à la date indiquée : ils ne suivent pas l’actualité.',
      )
      expect(root.querySelector('.front-sample h2')?.textContent).toBe(
        'Édition découverte',
      )
      expect(samplePaths()).toEqual(
        sample.articles.map(a => '/article/' + a.id),
      )
      await vi.waitFor(() =>
        expect(restore(initialLibrary(today)).library.editions).toEqual([
          expect.objectContaining({ name: 'Édition découverte' }),
        ]),
      )
      // The copy is the reader's own: it has bookmarks and an editor.
      expect(findControl(bookmarking(sample))).toBeDefined()
      await click(sample.articles[0]!.title)
      await vi.waitFor(() => expect(location.pathname).toBe('/article/1'))
      expect(crumbs()[0]).toEqual(['Édition découverte', '/'])
      expect(findControl('Modifier')).toBeDefined()
      expect(findControl(bookmarking(sample))).toBeDefined()
      // It is already in the library: the dashboard offers no second copy,
      // and opening it again from there leads to the front page.
      await click('Tableau de bord')
      await vi.waitFor(() =>
        expect(root.querySelectorAll('.choice')).toHaveLength(1),
      )
      expect(findControl('Ajouter l’édition découverte')).toBeUndefined()
      root.querySelector<HTMLButtonElement>('.choice')!.click()
      await vi.waitFor(() => expect(location.pathname).toBe('/'))
      expect(root.querySelector('.first-edition')).not.toBeNull()
      expect(request).not.toHaveBeenCalled()
    },
    '/',
    { library: initialLibrary(today) },
  )
})

it('keeps edition management under the dashboard and switches the reading root with the edition', async () => {
  const first = active(props.library)
  const second = { ...first, name: 'Gazette du dimanche' }
  await mounted(
    async () => {
      await click('Supprimer l’édition ouverte')
      await vi.waitFor(() =>
        expect(location.pathname).toBe('/dashboard/editions/suppression'),
      )
      expect(crumbs()).toEqual([
        ['Tableau de bord', undefined],
        ['Mes éditions', '/dashboard/editions'],
        ['Supprimer l’édition', undefined],
      ])
      expect(
        root.querySelectorAll('.breadcrumbs [aria-current=page]'),
      ).toHaveLength(1)
      root.querySelector<HTMLAnchorElement>('.breadcrumbs a')!.click()
      await vi.waitFor(() =>
        expect(location.pathname).toBe('/dashboard/editions'),
      )
      expect(root.querySelectorAll('.choice')).toHaveLength(2)
      root.querySelectorAll<HTMLButtonElement>('.choice')[1]!.click()
      await vi.waitFor(() => expect(location.pathname).toBe('/'))
      await click('Planète')
      await vi.waitFor(() => expect(location.pathname).toBe('/rubrique/3'))
      expect(crumbs()).toEqual([
        [second.name, '/'],
        ['Planète', undefined],
      ])
      await click('Tableau de bord')
      await click('Paramètres')
      await vi.waitFor(() =>
        expect(location.pathname).toBe('/dashboard/parametres'),
      )
      expect(crumbs()).toEqual([
        ['Tableau de bord', '/dashboard/editions'],
        ['Paramètres', undefined],
      ])
      root.querySelector<HTMLAnchorElement>('.breadcrumbs a')!.click()
      await vi.waitFor(() =>
        expect(location.pathname).toBe('/dashboard/editions'),
      )
      expect(root.querySelector('.choice.selected b')?.textContent).toBe(
        second.name,
      )
    },
    '/dashboard',
    { library: { ...props.library, editions: [first, second] } },
  )
})

it('lets the reader preview layouts on a blank paper without importing sample stories', async () => {
  const library = initialLibrary(today)
  await mounted(
    async () => {
      await dashboard('Mise en page')
      await click('Grille')
      await vi.waitFor(() =>
        expect(root.querySelectorAll('aside [inert] .tile')).toHaveLength(12),
      )
      expect(findControl('Grille')?.getAttribute('aria-pressed')).toBe('true')
      expect(findControl('Journal')?.getAttribute('aria-pressed')).toBe('false')
      expect(root.querySelector('aside .mini strong')?.textContent).toBe(
        'Édition découverte',
      )
      await click('Voir le journal')
      await vi.waitFor(() => expect(location.pathname).toBe('/'))
      // The first page shows the sample with the chosen layout.
      expect(root.querySelector('.first-edition')).not.toBeNull()
      expect(root.querySelectorAll('main .tile')).toHaveLength(12)
      await vi.waitFor(() =>
        expect(active(restore(library).library).layout.mode).toBe('grid'),
      )
      expect(active(restore(library).library).articles).toHaveLength(0)
    },
    '/',
    { library },
  )
})

it('adds the discovery edition next to an active paper without overwriting it or its article links', async () => {
  const library = {
    ...props.library,
    editions: [
      {
        ...active(props.library),
        // Not the day of the visit: the panel dates the edition.
        date: '2025-11-02',
        name: 'Le soir / Arts & sciences',
        articles: [
          { ...active(props.library).articles[0]!, title: 'Notre article' },
        ],
      },
    ],
  }
  await mounted(
    async () => {
      // The paper of the reader is the one loaded: the panel names it, with
      // no introduction and no discovery edition under it.
      await vi.waitFor(() =>
        expect(root.querySelectorAll('article')).toHaveLength(1),
      )
      expect(root.querySelector('.front-sample')).toBeNull()
      const own = root.querySelector('.first-edition')!
      expect(own.querySelector('h1')?.textContent).toBe(
        'Le soir / Arts & sciences',
      )
      expect(own.querySelector('time')?.getAttribute('datetime')).toBe(
        '2025-11-02',
      )
      expect(Array.from(own.querySelectorAll('p'), p => p.textContent)).toEqual(
        [
          'Choisissez vos sujets et vos sources, puis relisez les articles avant de les ajouter à la une.',
        ],
      )
      expect(findControl('Composer une édition')).toBeDefined()
      expect(findControl('Ouvrir une édition')).toBeDefined()
      // The panel is the heading of the page: the masthead does not repeat it,
      // and keeps the sections of the edition.
      expect(root.querySelectorAll('h1')).toHaveLength(1)
      expect(root.querySelector('header .edition-title')).toBeNull()
      expect(root.querySelector('header .navigation')).not.toBeNull()
      expect(document.title).toBe(
        'Le soir / Arts & sciences — theglobalcanvas.news',
      )
      await click('Tableau de bord')
      // The way back to the journal names the edition it reads.
      expect(root.querySelector('header .journal-link')?.textContent).toBe(
        'Le soir / Arts & sciences',
      )
      expect(root.querySelector('main')?.textContent).not.toContain(
        'Édition découverte',
      )
      await click('Ajouter l’édition découverte')
      // The discovery edition is now the one loaded, under its panel.
      await vi.waitFor(() => expect(location.pathname).toBe('/'))
      await vi.waitFor(() =>
        expect(root.querySelectorAll('article')).toHaveLength(12),
      )
      // The reader has an edition already: the panel names the one loaded,
      // and still introduces it.
      expect(root.querySelector('.first-edition h1')?.textContent).toBe(
        'Édition découverte',
      )
      expect(root.querySelector('.first-edition p')?.textContent).toContain(
        'Ce site compose votre journal',
      )
      expect(
        root.querySelector('.first-edition time')?.getAttribute('datetime'),
      ).toBe(today)
      expect(root.querySelector('.front-sample h2')?.textContent).toBe(
        'Édition découverte',
      )
      expect(document.title).toBe('Édition découverte — theglobalcanvas.news')
      await click('Groenland')
      await vi.waitFor(() =>
        expect(root.querySelector('.map .result')).not.toBeNull(),
      )
      expect(root.querySelector('.bars a')).toBeNull()
      const link = root.querySelector<HTMLAnchorElement>('.map .result')!
      expect(link.pathname).toBe('/article/1')
      link.click()
      await vi.waitFor(() =>
        expect(root.querySelector('.reading h1')?.textContent).toBe(
          archive(today).articles[0]?.title,
        ),
      )
      expect(crumbs()[0]).toEqual(['Édition découverte', '/'])
      root.querySelector<HTMLAnchorElement>('.breadcrumbs a')!.click()
      await vi.waitFor(() => expect(location.pathname).toBe('/'))
      expect(root.querySelector('.first-edition')).not.toBeNull()
      // The paper of the reader is intact, with the same address for its story.
      await click('Tableau de bord')
      await vi.waitFor(() =>
        expect(root.querySelectorAll('.choice')).toHaveLength(2),
      )
      root.querySelectorAll<HTMLButtonElement>('.choice')[0]!.click()
      await vi.waitFor(() => expect(location.pathname).toBe('/'))
      await click('Notre article')
      await vi.waitFor(() => expect(location.pathname).toBe('/article/1'))
      expect(root.querySelector('.reading h1')?.textContent).toBe(
        'Notre article',
      )
      expect(crumbs()[0]).toEqual(['Le soir / Arts & sciences', '/'])
      expect(findControl('Modifier')).toBeDefined()
    },
    '/',
    { library },
  )
})

it('keeps archives in a legacy library off the front page and out of search', async () => {
  const sample = archive(today)
  const edition = {
    ...sample,
    articles: [
      ...sample.articles.slice(0, 5),
      active(props.library).articles[5]!,
    ],
  }
  await mounted(
    async () => {
      await vi.waitFor(() =>
        expect(root.querySelectorAll('article')).toHaveLength(1),
      )
      expect(root.querySelector('header')?.textContent).not.toMatch(
        /découverte|Archives/,
      )
      expect(root.querySelector('header [role=combobox]')).toBeNull()
      expect(root.querySelector('main')?.textContent).not.toContain(
        sample.articles[0]?.title,
      )
      // An old sample that received a story is the reader's paper: the panel
      // and the tab name it as the masthead of its sections does.
      expect(root.querySelector('.first-edition h1')?.textContent).toBe(
        'Mon journal',
      )
      expect(document.title).toBe('Mon journal — theglobalcanvas.news')
      await click('Culture')
      await vi.waitFor(() => expect(location.pathname).toBe('/rubrique/6'))
      expect(root.querySelector('header h1')?.textContent).toBe('Mon journal')
      expect(crumbs()[0]).toEqual(['Mon journal', '/'])
      await click(edition.articles.at(-1)!.title)
      await vi.waitFor(() => expect(location.pathname).toBe('/article/6'))
      expect(crumbs()[0]).toEqual(['Mon journal', '/'])
      root.querySelector<HTMLAnchorElement>('.breadcrumbs a')!.click()
      await vi.waitFor(() => expect(location.pathname).toBe('/'))
      await click('Rechercher')
      await vi.waitFor(() =>
        expect(root.querySelectorAll('main .result')).toHaveLength(1),
      )
      expect(root.querySelector('main .result')?.textContent).toContain(
        edition.articles.at(-1)?.title,
      )
      await click('Tableau de bord')
      await click('Archives de cette édition')
      await vi.waitFor(() =>
        expect(root.querySelectorAll('article')).toHaveLength(5),
      )
      expect(location.pathname).toBe('/dashboard/editions/archives')
      expect(root.querySelector('main')?.textContent).toContain(
        sample.articles[0]?.title,
      )
      await click(sample.articles[0]!.title)
      await vi.waitFor(() => expect(location.pathname).toBe('/article/1'))
      expect(crumbs()[0]?.[1]).toBe('/dashboard/editions/archives')
      expect(findControl('Modifier')).toBeDefined()
    },
    '/',
    { library: { ...props.library, editions: [edition] } },
  )
})

it('reads a renamed copy of the discovery edition from the front page, old addresses included', async () => {
  const sample = archive(today)
  const copy = {
    ...sample,
    name: 'Les horizons du matin',
    articles: sample.articles.slice(1),
  }
  await mounted(
    async () => {
      // The old address of a sample article is now the one of the journal.
      await vi.waitFor(() => expect(location.pathname).toBe('/article/2'))
      await vi.waitFor(() =>
        expect(root.querySelector('.reading h1')?.textContent).toBe(
          sample.articles[1]!.title,
        ),
      )
      // The copy is the edition loaded: it is read, named and edited as such.
      expect(crumbs()[0]).toEqual(['Les horizons du matin', '/'])
      expect(findControl('Modifier')).toBeDefined()
      expect(root.querySelector('header .journal-link')).toBeNull()
      root.querySelector<HTMLAnchorElement>('.breadcrumbs a')!.click()
      await vi.waitFor(() =>
        expect(root.querySelectorAll('article')).toHaveLength(11),
      )
      expect(location.pathname).toBe('/')
      expect(root.querySelector('.breadcrumbs')).toBeNull()
      expect(root.querySelector('.first-edition')).not.toBeNull()
      expect(root.querySelector('.front-sample h2')?.textContent).toBe(
        'Les horizons du matin',
      )
      // The article it does not have is not borrowed from the built-in one.
      expect(findControl(sample.articles[0]!.title)).toBeUndefined()
      await chooseLanguage('ar')
      expect(location.pathname).toBe('/ar')
      root.querySelector<HTMLAnchorElement>('article h2 a')!.click()
      await vi.waitFor(() =>
        expect(decodeURIComponent(location.pathname)).toBe('/ar/مقال/2'),
      )
      expect(crumbs()[0]?.[1]).toBe('/ar')
      root.querySelector<HTMLAnchorElement>('.breadcrumbs a')!.click()
      await vi.waitFor(() =>
        expect(root.querySelectorAll('article')).toHaveLength(11),
      )
      expect(location.pathname).toBe('/ar')
      expect(root.querySelector('.first-edition')).not.toBeNull()
    },
    '/dashboard/editions/decouverte/article/2',
    { library: { ...props.library, editions: [copy] } },
  )
})

it('brings the old pages of the discovery edition back to the front page', async () => {
  await mounted(
    async () => {
      await vi.waitFor(() =>
        expect(root.querySelectorAll('article')).toHaveLength(12),
      )
      expect(location.pathname).toBe('/en')
      expect(root.querySelector('.first-edition')).not.toBeNull()
      expect(root.querySelector('a[href*="/dashboard/editions/"]')).toBeNull()
    },
    '/en/dashboard/editions/sample',
    { library: initialLibrary(today) },
  )
})

it('keeps the import warning above the panel of an imported paper', async () => {
  const edition = { ...active(props.library), imported: true }
  await mounted(
    async () => {
      await vi.waitFor(() =>
        expect(root.querySelector('.first-edition h1')?.textContent).toBe(
          edition.name,
        ),
      )
      const warning = root.querySelector('main .paper > .warning')!
      expect(warning.textContent).toContain('Fichier importé')
      expect(
        warning.compareDocumentPosition(root.querySelector('.first-edition')!) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
      expect(root.querySelectorAll('main .warning')).toHaveLength(1)
      // A section of the same paper keeps the masthead title, without a panel.
      await click('Planète')
      await vi.waitFor(() => expect(location.pathname).toBe('/rubrique/3'))
      expect(document.title).toBe(
        'Planète · ' + edition.name + ' — theglobalcanvas.news',
      )
      expect(root.querySelector('.first-edition')).toBeNull()
      expect(root.querySelector('header .edition-title h1')?.textContent).toBe(
        edition.name,
      )
      expect(root.querySelectorAll('h1')).toHaveLength(1)
    },
    '/',
    { library: { ...props.library, editions: [edition] } },
  )
})

it('names the discovery edition while a blank edition is open next to a paper', async () => {
  const library = {
    ...props.library,
    current: 1,
    editions: [active(props.library), active(initialLibrary(today))],
  }
  await mounted(
    async () => {
      await vi.waitFor(() =>
        expect(root.querySelectorAll('article')).toHaveLength(12),
      )
      // The edition open is blank and named « Mon journal ». The journal
      // reads the discovery edition: that is the name the reader is given.
      expect(root.querySelector('.first-edition h1')?.textContent).toBe(
        'Édition découverte',
      )
      expect(root.querySelector('.first-edition p')?.textContent).toContain(
        'Ce site compose votre journal',
      )
      expect(document.title).toBe('Édition découverte — theglobalcanvas.news')
      await click('Tableau de bord')
      expect(root.querySelector('header .journal-link')?.textContent).toBe(
        'Édition découverte',
      )
    },
    '/',
    { library },
  )
})

it('does not introduce a file of archives brought by the reader as the example of the site', async () => {
  const edition = { ...archive(today), name: 'Fichier tiers', imported: true }
  await mounted(
    async () => {
      await vi.waitFor(() =>
        expect(root.querySelectorAll('article')).toHaveLength(12),
      )
      const panel = root.querySelector('.first-edition')!
      expect(panel.querySelector('h1')?.textContent).toBe('Fichier tiers')
      expect(
        Array.from(panel.querySelectorAll('p'), p => p.textContent),
      ).toEqual([
        'Choisissez vos sujets et vos sources, puis relisez les articles avant de les ajouter à la une.',
      ])
      // The warning comes once, above the panel.
      const warnings = root.querySelectorAll('main .warning')
      expect(warnings).toHaveLength(1)
      expect(warnings[0]!.textContent).toContain('Fichier importé')
      expect(
        warnings[0]!.compareDocumentPosition(panel) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
      expect(root.querySelector('.front-sample h2')?.textContent).toBe(
        'Fichier tiers',
      )
      // The site does not say what the articles of that file are.
      expect(root.querySelector('.front-sample .sample-head p')).toBeNull()
      // Its other pages are headed and titled with the same name.
      history.pushState(null, '', '/favoris')
      dispatchEvent(new PopStateEvent('popstate'))
      await vi.waitFor(() =>
        expect(
          root.querySelector('header .edition-title h1')?.textContent,
        ).toBe('Fichier tiers'),
      )
      expect(document.title).toBe(
        'Favoris · Fichier tiers — theglobalcanvas.news',
      )
    },
    '/',
    { library: { ...props.library, editions: [edition] } },
  )
})

it('introduces the site without claiming that editions are saved when storage is unavailable', async () => {
  await mounted(
    async () => {
      await vi.waitFor(() =>
        expect(root.querySelector('.first-edition')).not.toBeNull(),
      )
      expect(root.querySelector('main [role=alert]')?.textContent).toContain(
        'Enregistrement suspendu',
      )
      expect(root.querySelector('.first-edition')?.textContent).not.toMatch(
        /enregistré/i,
      )
    },
    '/',
    { library: initialLibrary(today), warning: storageWarning },
  )
})

it('reads the archives of a discovery copy from the front page, not under the dashboard', async () => {
  const warn = vi.spyOn(console, 'warn')
  await mounted(
    async () => {
      await vi.waitFor(() =>
        expect(root.querySelectorAll('article')).toHaveLength(12),
      )
      // The address is settled before the router reads it: no page under
      // the dashboard, no « Mon journal » link that would lead back here.
      expect(location.pathname).toBe('/es')
      expect(root.querySelector('.first-edition')).not.toBeNull()
      expect(root.querySelector('.breadcrumbs')).toBeNull()
      expect(root.querySelector('header .journal-link')).toBeNull()
      expect(warn).not.toHaveBeenCalled()
    },
    '/es/dashboard/ediciones/archivos',
    { library: { ...props.library, editions: [archive(today)] } },
  )
  warn.mockRestore()
})

it('does not borrow a built-in article for a paper that lacks that address', async () => {
  await mounted(async () => {
    await vi.waitFor(() =>
      expect(root.querySelector('main h1')?.textContent).toBe(
        'Page introuvable',
      ),
    )
    expect(location.pathname).toBe('/article/12')
    expect(root.textContent).not.toContain(archive(today).articles[11]!.title)
  }, '/dashboard/editions/decouverte/article/12')
})

function mockEdition(...translations: unknown[]) {
  const title = 'Des oiseaux recensés'
  const line = 'Une équipe a recensé 42 oiseaux en France.'
  const xml =
    '<rss><channel><item><title>' +
    title +
    '</title><link>https://example.org/items</link><description>' +
    line +
    '</description><pubDate>Wed, 21 Jan 2026 10:00:00 GMT</pubDate></item></channel></rss>'
  const reply = (obj: unknown) =>
    Response.json({ message: { content: JSON.stringify(obj) } })
  const request = vi
    .fn()
    .mockResolvedValueOnce(new Response(xml))
    .mockResolvedValueOnce(
      reply({ plans: [{ section: 'Planète', refs: [0], photo: 'none' }] }),
    )
    .mockResolvedValueOnce(
      reply({
        articles: [
          { plan: 0, title: '', paragraphs: [{ sentence: 0, text: '' }] },
        ],
      }),
    )
    .mockResolvedValueOnce(
      reply({ reviews: [{ article: 0, supported: true }] }),
    )
  for (const translation of translations)
    request.mockResolvedValueOnce(reply(translation))
  vi.stubGlobal('fetch', request)
  return { title, line, request }
}

it('mounts locally, reads a feed, runs the three rounds and reopens the saved result', async () => {
  const { title, line, request } = mockEdition()
  const reviewName = 'Le journal des oiseaux'
  await mounted(async () => {
    expect(root.querySelectorAll('article')).toHaveLength(6)
    expect(request).not.toHaveBeenCalled()
    await dashboard('Nouvelle édition')
    await click('Choisir les sources')
    await click('Charger les derniers titres')
    await vi.waitFor(() =>
      expect(root.querySelector('main')?.textContent).toContain(title),
    )
    await click('Revenir à la composition')
    await click('Composer le journal')
    await vi.waitFor(() =>
      expect(location.pathname).toBe('/dashboard/selection'),
    )
    await fillField('main input', reviewName)
    await click('Tableau de bord')
    await vi.waitFor(() =>
      expect(location.pathname).toBe('/dashboard/editions'),
    )
    expect(root.querySelector<HTMLInputElement>('main input')?.value).toBe(
      active(props.library).name,
    )
    await fillField('main input', 'Nom provisoire')
    await backTo('/dashboard/selection')
    expect(root.querySelector<HTMLInputElement>('main input')?.value).toBe(
      reviewName,
    )
    await click('Nouvelle édition')
    await click('Reprendre la relecture')
    await vi.waitFor(() =>
      expect(location.pathname).toBe('/dashboard/selection'),
    )
    expect(root.querySelector<HTMLInputElement>('main input')?.value).toBe(
      reviewName,
    )
    expectOnlyInMemory(reviewName)
    await click('Créer cette édition')
    await vi.waitFor(() =>
      expect(root.querySelectorAll('article')).toHaveLength(1),
    )
    expect(root.querySelector('header [role=combobox]')).toBeNull()
    await click(title)
    await vi.waitFor(() =>
      expect(root.querySelector('main blockquote')?.textContent).toBe(line),
    )
    expect(request).toHaveBeenCalledTimes(4)
    expect(root.querySelector('main .reference a')?.getAttribute('href')).toBe(
      'https://example.org/items',
    )
    expect(active(restore(props.library).library).articles[0]?.title).toBe(
      title,
    )
    expect(active(restore(props.library).library).name).toBe(reviewName)
  })
})

it('publishes only fully reviewed languages and reuses them without another request', async () => {
  const spanish = 'Un recuento de aves'
  const arabic = 'إحصاء الطيور'
  const { title, line, request } = mockEdition(
    {
      title: spanish,
      paragraphs: [{ id: 0, text: 'Un equipo ha contado 42 aves en Francia.' }],
    },
    { language: 'es', faithful: true, supported: true },
    {
      title: arabic,
      paragraphs: [{ id: 0, text: 'أحصى فريق 42 طائراً في فرنسا.' }],
    },
    { language: 'ar', faithful: true, supported: true },
    {
      title: 'Vogelzählung',
      paragraphs: [{ id: 0, text: 'Ein Team zählte 42 Vögel in Frankreich.' }],
    },
    { language: 'de', faithful: false, supported: false },
  )
  const library = initialLibrary(today)
  await mounted(
    async () => {
      await click('Composer une édition')
      for (const code of ['es', 'ar', 'de']) {
        const option = nativeNames.get(code)!
        await pick(
          'input[aria-label="Ajouter une langue (facultatif)"]',
          option,
        )
        await vi.waitFor(() =>
          expect(findControl('Retirer · ' + option), option).toBeDefined(),
        )
      }
      expect(root.querySelector('select')).toBeNull()
      expect(request).not.toHaveBeenCalled()
      await click('Choisir les sources')
      await click('Charger les derniers titres')
      await vi.waitFor(() =>
        expect(root.querySelector('main')?.textContent).toContain(title),
      )
      await click('Revenir à la composition')
      await click('Composer le journal')
      await vi.waitFor(() =>
        expect(root.querySelector('main [role=status]')?.textContent).toContain(
          'Deutsch',
        ),
      )
      expect(findControl('Ajouter à l’édition ouverte')).toBeUndefined()
      expect(crumbs()).toEqual([
        ['Tableau de bord', '/dashboard/editions'],
        ['Nouvelle édition', '/dashboard/nouvelle-edition'],
        ['Relire la sélection', undefined],
      ])
      expect(root.textContent).not.toContain(caution)
      expect(localStorage.getItem(storageKey)).toBeNull()
      await chooseLocale('es')
      expect(root.querySelector('main')?.textContent).toContain(title)
      await chooseLocale('fr')
      await click('Créer cette édition')
      await vi.waitFor(() => expect(location.pathname).toBe('/'))
      const saved = restore(library).library
      expect(saved.editions).toHaveLength(1)
      expect(active(saved).articles[0]?.versions?.map(v => v.language)).toEqual(
        ['es', 'ar'],
      )
      await chooseLanguage('es')
      await click(spanish)
      await vi.waitFor(() =>
        expect(root.querySelector('.reading h1')?.textContent).toBe(spanish),
      )
      const esPath = location.pathname
      expect(esPath).toMatch(/^\/es\/articulo\/\d+$/)
      expect(root.querySelector('blockquote')?.textContent).toBe(line)
      await chooseLanguage('ar')
      expect(document.documentElement.dir).toBe('rtl')
      expect(decodeURIComponent(location.pathname)).toBe(
        '/ar/مقال/' + esPath.split('/').at(-1),
      )
      expect(root.querySelector('.reading h1')?.textContent).toBe(arabic)
      expect(
        root.querySelector('.breadcrumbs')?.getAttribute('aria-label'),
      ).toBe('مسار التنقل')
      expect(
        root.querySelector('.breadcrumbs [aria-current=page]')?.textContent,
      ).toBe(arabic)
      expect(crumbs()[0]).toEqual([active(saved).name, '/ar'])
      expect(decodeURIComponent(crumbs()[1]?.[1] ?? '')).toMatch(
        /^\/ar\/قسم\/\d+$/u,
      )
      expect(root.querySelector('blockquote')?.textContent).toBe(line)
      expect(request).toHaveBeenCalledTimes(10)
    },
    '/',
    { library },
  )
})
const hints = () =>
  Array.from(root.querySelectorAll('main small'), node => node.textContent)
it('tells a public site how to be accepted by a local service', async () => {
  await mounted(
    async () => {
      await vi.waitFor(() =>
        expect(hints()).toContain(
          'Si le service refuse la connexion, redémarrez Ollama après avoir défini la variable d’environnement OLLAMA_ORIGINS=https://journal.example.',
        ),
      )
      expect(root.querySelector('main small b[dir=ltr]')?.textContent).toBe(
        'OLLAMA_ORIGINS=https://journal.example',
      )
      expect(hints().join(' ')).toContain('l’accès au réseau local')
      await pick('[role=combobox][aria-label="Service"]', 'LM Studio')
      await vi.waitFor(() =>
        expect(hints().join(' ')).toContain('« Enable CORS »'),
      )
      expect(hints().join(' ')).not.toContain('OLLAMA_ORIGINS')
      expect(hints().join(' ')).toContain('l’accès au réseau local')
      await pick('[role=combobox][aria-label="Service"]', 'Claude')
      await vi.waitFor(() =>
        expect(root.querySelector('main')?.textContent).toContain(
          'api.anthropic.com',
        ),
      )
      expect(hints().join(' ')).not.toMatch(
        /OLLAMA_ORIGINS|Enable CORS|réseau local/,
      )
    },
    '/dashboard/parametres',
    { origin: 'https://journal.example' },
  )
})
it('gives the same instructions in another bundled language', async () => {
  await mounted(
    async () => {
      await vi.waitFor(() =>
        expect(hints()).toContain(
          'If the service refuses the connection, restart Ollama after setting the environment variable OLLAMA_ORIGINS=https://journal.example.',
        ),
      )
      expect(hints().join(' ')).toContain('access to the local network')
      await pick('[role=combobox][aria-label="Service"]', 'LM Studio')
      await vi.waitFor(() =>
        expect(hints().join(' ')).toContain('turn on “Enable CORS”'),
      )
    },
    localHref(Routes.settings.href(), 'en'),
    { origin: 'https://journal.example' },
  )
})
// Ollama accepts localhost and 127.0.0.1 only. The browser asks before a
// page from another device reaches this one.
it.each([
  ['http://192.168.1.20:5173', true, true],
  ['http://[::1]:5173', true, false],
  ['http://localhost:5173', false, false],
  ['http://127.0.0.1:4173', false, false],
  [undefined, false, false],
])(
  'adapts the local service instructions to the page address %s',
  async (origin, ollama, network) => {
    await mounted(
      async () => {
        await vi.waitFor(() =>
          expect(findControl('Détecter mes modèles')).toBeDefined(),
        )
        expect(
          hints()
            .join(' ')
            .includes('OLLAMA_ORIGINS=' + origin),
        ).toBe(ollama)
        expect(hints().join(' ').includes('réseau local')).toBe(network)
        await pick('[role=combobox][aria-label="Service"]', 'LM Studio')
        await vi.waitFor(() =>
          expect(hints().join(' ')).toContain('« Enable CORS »'),
        )
        expect(hints().join(' ')).not.toContain('OLLAMA_ORIGINS')
        expect(hints().join(' ').includes('réseau local')).toBe(network)
      },
      '/dashboard/parametres',
      origin ? { origin } : {},
    )
  },
)
it('keeps preferences, changes layout and allows changing the model', async () => {
  await mounted(async () => {
    await dashboard('Mise en page')
    await click('Grille')
    await vi.waitFor(() =>
      expect(root.querySelectorAll('.tile')).toHaveLength(6),
    )
    await click('Voir le journal')
    await dashboard('Paramètres')
    await pick('[role=combobox][aria-label="Service"]', 'Claude')
    await vi.waitFor(() =>
      expect(root.querySelector('main')?.textContent).toContain(
        'api.anthropic.com',
      ),
    )
    const input = root.querySelector<HTMLInputElement>('input[type=password]')!
    input.value = 'secret-key'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await click('Terminer')
    await click('Mode sombre')
    await vi.waitFor(() =>
      expect(restore(props.library).library.dark).toBe(true),
    )
    expect(
      JSON.stringify([
        location.href,
        history.state,
        localStorage,
        sessionStorage,
      ]),
    ).not.toContain('secret-key')
  })
})
it('saves a section layout independently when bookmarking', async () => {
  await mounted(async () => {
    await click('Planète')
    await dashboard('Mise en page')
    await click('Liste')
    await click('Voir le journal')
    await click(
      'Ajouter aux favoris · ' + active(props.library).articles[0]!.title,
    )
    await vi.waitFor(() =>
      expect(active(restore(props.library).library).articles[0]?.saved).toBe(
        true,
      ),
    )
    const e = active(restore(props.library).library)
    expect(e.overrides[0]?.layout.mode).toBe('list')
    expect(e.layout.mode).toBe('journal')
    expect(crumbs()).toEqual([
      ['Numéro de test', '/'],
      ['Planète', undefined],
    ])
    root.querySelector<HTMLAnchorElement>('.breadcrumbs a')!.click()
    await vi.waitFor(() =>
      expect(root.querySelectorAll('.lead')).toHaveLength(1),
    )
  })
})
it('stops before calling a model if the public feeds all fail', async () => {
  const request = vi.fn().mockRejectedValue(new Error('offline'))
  vi.stubGlobal('fetch', request)
  await mounted(async () => {
    await dashboard('Nouvelle édition')
    await click('Collecter et composer')
    await vi.waitFor(() =>
      expect(root.querySelector('[role=alert]')?.textContent).toContain(
        'Aucune publication',
      ),
    )
    expect(
      request.mock.calls.every(([, options]) => options.method === undefined),
    ).toBe(true)
    expect(root.querySelectorAll('article')).toHaveLength(0)
    await click('Lire · Numéro de test')
    await vi.waitFor(() =>
      expect(root.querySelectorAll('article')).toHaveLength(6),
    )
  })
})
it('prevents a source-free article in an empty session', async () => {
  await mounted(async () => {
    await click('Tableau de bord')
    await click('Édition vierge')
    await vi.waitFor(() =>
      expect(root.querySelector('.first-edition')).not.toBeNull(),
    )
    await dashboard('Mise en page')
    await click('Ajouter un article')
    await click('Enregistrer l’article')
    await vi.waitFor(() =>
      expect(root.querySelector('[role=alert]')?.textContent).toContain(
        'extrait exact',
      ),
    )
    expect(active(restore(props.library).library).articles).toHaveLength(0)
  })
})
it('imports into a new session and refuses a forged reference without overwriting it', async () => {
  await mounted(async () => {
    async function upload(value: unknown) {
      await click('Tableau de bord')
      await vi.waitFor(() =>
        expect(root.querySelector('input[type=file]')).not.toBeNull(),
      )
      const input = root.querySelector<HTMLInputElement>('input[type=file]')!
      const transfer = new DataTransfer()
      transfer.items.add(
        new File([JSON.stringify(value)], 'edition.json', {
          type: 'application/json',
        }),
      )
      input.files = transfer.files
      input.dispatchEvent(new Event('change', { bubbles: true }))
    }
    const edition = { ...active(props.library), name: 'Import local' }
    await upload(edition)
    await vi.waitFor(() =>
      expect(restore(props.library).library.editions).toHaveLength(2),
    )
    const library = restore(props.library).library
    expect(active(library).name).toBe('Import local')
    expect(active(library).imported).toBe(true)
    await upload({ ...edition, sources: [] })
    await vi.waitFor(() =>
      expect(root.querySelector('[role=alert]')?.textContent).toContain(
        'invalide',
      ),
    )
    expect(restore(props.library).library).toEqual(library)
  })
})

it('serves the front page directly after the introduction, without an about page', async () => {
  const fetcher = vi.fn()
  vi.stubGlobal('fetch', fetcher)
  await mounted(async () => {
    await vi.waitFor(() =>
      expect(root.querySelectorAll('article')).toHaveLength(6),
    )
    expect(root.querySelector('.splash, [href="/a-propos"]')).toBeNull()
    expect(root.querySelector('.wordmark .underscore.cursor')).not.toBeNull()
    expect(root.querySelector('.wordmark')?.getAttribute('href')).toBe('/')
    expect(
      root.querySelector('footer a[href^="https://github.com/"]'),
    ).not.toBeNull()
    expect(location.pathname).toBe('/')
    await dashboard('Paramètres')
    await vi.waitFor(() =>
      expect(root.querySelector('main h1')?.textContent).toBe('Paramètres'),
    )
    await click('Terminer')
    await vi.waitFor(() =>
      expect(root.querySelectorAll('article')).toHaveLength(6),
    )
    expect(fetcher).not.toHaveBeenCalled()
  }, '/a-propos')
})
it('shows a skippable one-time introduction without creating a route', async () => {
  await mounted(
    async () => {
      await vi.waitFor(() =>
        expect(root.querySelector('.splash .globe')).not.toBeNull(),
      )
      expect(root.querySelector('dialog,[aria-modal]')).toBeNull()
      await vi.waitFor(() =>
        expect(localStorage.getItem(splashKey)).toBe('seen'),
      )
      await click('Passer l’animation et lire le journal')
      await vi.waitFor(() =>
        expect(root.querySelectorAll('article')).toHaveLength(6),
      )
      expect(location.pathname).toBe('/')
      await dashboard('Paramètres')
      await click('La une · theglobalcanvas.news')
      await vi.waitFor(() => expect(location.pathname).toBe('/'))
      expect(root.querySelector('.splash')).toBeNull()
      await vi.waitFor(() =>
        expect(
          root
            .querySelector('.wordmark .word-line')
            ?.textContent?.replaceAll('\u200b', '').length,
        ).toBeLessThan(20),
      )
    },
    '/',
    { firstVisit: true },
  )
})
it('keeps the introduction skippable and the paper usable when canvas access is denied', async () => {
  const context = vi
    .spyOn(HTMLCanvasElement.prototype, 'getContext')
    .mockImplementation(() => {
      throw new DOMException('Unavailable', 'SecurityError')
    })
  try {
    await mounted(
      async () => {
        await vi.waitFor(() =>
          expect(
            root.querySelector('.splash .globe[data-static]'),
          ).not.toBeNull(),
        )
        await click('Passer l’animation et lire le journal')
        await vi.waitFor(() =>
          expect(
            root.querySelector('.first-illustration .globe[data-static]'),
          ).not.toBeNull(),
        )
        expect(
          root.querySelector<HTMLButtonElement>('.first-illustration')
            ?.disabled,
        ).toBe(true)
        await click('Tableau de bord')
        await vi.waitFor(() =>
          expect(location.pathname).toBe('/dashboard/editions'),
        )
        expect(root.querySelector('.globe')).toBeNull()
      },
      '/',
      { firstVisit: true, library: initialLibrary(today) },
    )
  } finally {
    context.mockRestore()
  }
})
it('replays the introduction in place and restores focus and the open draft', async () => {
  const request = vi.fn()
  vi.stubGlobal('fetch', request)
  localStorage.setItem(splashKey, 'seen')
  await mounted(async () => {
    const replay = 'Revoir l’introduction'
    await vi.waitFor(() => expect(findControl(replay)).toBeDefined())
    const topic = root.querySelector<HTMLTextAreaElement>('main textarea')!
    topic.value = 'Une enquête locale'
    topic.dispatchEvent(new Event('input', { bubbles: true }))
    const before = [location.href, history.length]
    findControl(replay)!.focus()
    await click(replay)
    await vi.waitFor(() => {
      expect(root.querySelector('.splash.replay .globe')).not.toBeNull()
      expect(document.activeElement).toBe(findControl('Passer l’introduction'))
    })
    expect(root.querySelector('.page-shell[inert]')).not.toBeNull()
    expect(root.querySelector('dialog,[aria-modal]')).toBeNull()
    await click('Passer l’introduction')
    await vi.waitFor(() => {
      expect(root.querySelector('.splash,.page-shell[inert]')).toBeNull()
      expect(document.activeElement).toBe(findControl(replay))
    })
    expect(root.querySelector('main textarea')).toBe(topic)
    expect(topic.value).toBe('Une enquête locale')
    expect([location.href, history.length]).toEqual(before)
    expect(localStorage.getItem(splashKey)).toBe('seen')
    expect(localStorage.getItem(storageKey)).toBeNull()
    expect(request).not.toHaveBeenCalled()
  }, '/dashboard/nouvelle-edition')
})
it('does not delay deep links or first visits with reduced motion', async () => {
  await mounted(
    async () => {
      await vi.waitFor(() =>
        expect(root.querySelector('.reading')).not.toBeNull(),
      )
      expect(root.querySelector('.splash')).toBeNull()
      expect(localStorage.getItem(splashKey)).toBeNull()
      await click('La une · theglobalcanvas.news')
      await vi.waitFor(() =>
        expect(root.querySelectorAll('article')).toHaveLength(6),
      )
      expect(root.querySelector('.splash')).toBeNull()
      await vi.waitFor(() =>
        expect(localStorage.getItem(splashKey)).toBe('seen'),
      )
    },
    '/article/1',
    { firstVisit: true, reducedMotion: true },
  )
})

it('restores a search via browser history without exposing it in a URL', async () => {
  await mounted(async () => {
    await click('Favoris')
    await vi.waitFor(() => expect(location.pathname).toBe('/favoris'))
    expect(root.querySelectorAll('article')).toHaveLength(0)
    await click('Rechercher')
    await vi.waitFor(() => expect(location.pathname).toBe('/recherche'))
    expect(crumbs()).toEqual([
      ['Numéro de test', '/'],
      ['Recherche', undefined],
    ])
    const input = root.querySelector('input')!
    input.value = 'glaciers'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await vi.waitFor(() =>
      expect(root.querySelectorAll('.result')).toHaveLength(1),
    )
    root.querySelector<HTMLAnchorElement>('.result')!.click()
    await vi.waitFor(() => expect(location.pathname).toBe('/article/1'))
    expect(root.querySelector('dialog,[aria-modal]')).toBeNull()
    expect(root.querySelector('.reading')).not.toBeNull()
    expect(crumbs()).toEqual([
      ['Numéro de test', '/'],
      ['Recherche', '/recherche'],
      [active(props.library).articles[0]!.title, undefined],
    ])
    expect(JSON.stringify(history.state)).not.toContain('glaciers')
    await click('Tableau de bord')
    await vi.waitFor(() =>
      expect(location.pathname).toBe('/dashboard/editions'),
    )
    history.back()
    await vi.waitFor(() => expect(location.pathname).toBe('/article/1'))
    expect(crumbs()[1]).toEqual(['Recherche', '/recherche'])
    expect(findControl('Retour à la recherche')?.getAttribute('href')).toBe(
      '/recherche',
    )
    history.back()
    await vi.waitFor(() =>
      expect(root.querySelector('input')?.value).toBe('glaciers'),
    )
    expect(location.pathname).toBe('/recherche')
    history.forward()
    await vi.waitFor(() => expect(location.pathname).toBe('/article/1'))
    expect(crumbs()[1]).toEqual(['Recherche', '/recherche'])
    await click('Modifier')
    await click('Enregistrer l’article')
    await vi.waitFor(() => expect(location.pathname).toBe('/article/1'))
    expect(crumbs()[1]).toEqual(['Recherche', '/recherche'])
    await click('Recherche')
    await vi.waitFor(() => expect(location.pathname).toBe('/recherche'))
    expect(root.querySelector('input')?.value).toBe('glaciers')
    expect(root.querySelectorAll('.result')).toHaveLength(1)
    expect(JSON.stringify(history.state)).not.toContain('glaciers')
  })
})

it('returns to the matching result after a second, different search in the same tab', async () => {
  await mounted(async () => {
    const find = async (term: string, id: number) => {
      await fillField('main input[type=search]', term)
      const link = '.result[href="/article/' + id + '"]'
      await vi.waitFor(() => expect(root.querySelector(link)).not.toBeNull())
      root.querySelector<HTMLAnchorElement>(link)!.click()
      await vi.waitFor(() => expect(location.pathname).toBe('/article/' + id))
      expectOnlyInMemory(term)
    }
    await find('glaciers', 1)
    await click('Retour à la recherche')
    await find('galaxies', 4)
    await backTo('/recherche')
    history.go(-2)
    await vi.waitFor(() =>
      expect(root.querySelector('input')?.value).toBe('glaciers'),
    )
    history.go(2)
    await vi.waitFor(() =>
      expect(root.querySelector('input')?.value).toBe('galaxies'),
    )
    await backTo('/article/1')
    await click('Recherche')
    await vi.waitFor(() => expect(location.pathname).toBe('/recherche'))
    expect(root.querySelector('input')?.value).toBe('glaciers')
    expect(root.querySelector('.result')?.getAttribute('href')).toBe(
      '/article/1',
    )
    expectOnlyInMemory('glaciers')
    expectOnlyInMemory('galaxies')
  }, '/recherche')
})

it.each(['Guardar el artículo', 'Cancelar'])(
  'keeps the search link when the editor changes locale before %s',
  async action => {
    await mounted(async () => {
      const query = 'GlaCieRs'
      await fillField('main input[type=search]', query)
      root
        .querySelector<HTMLAnchorElement>('.result[href="/article/1"]')!
        .click()
      await click('Modifier')
      await chooseLocale('es')
      await click(action)
      await vi.waitFor(() => expect(location.pathname).toBe('/es/articulo/1'))
      expect(crumbs()[1]?.[1]).toBe('/es/buscar')
      await backTo('/recherche')
      expect(root.querySelector('input')?.value).toBe(query)
      history.forward()
      await vi.waitFor(() => expect(location.pathname).toBe('/es/articulo/1'))
      expect(crumbs()[1]?.[1]).toBe('/es/buscar')
      root
        .querySelector<HTMLAnchorElement>('.reading-actions .primary')!
        .click()
      await vi.waitFor(() => expect(location.pathname).toBe('/es/buscar'))
      expect(root.querySelector('input')?.value).toBe(query)
      expectOnlyInMemory(query)
    }, '/recherche')
  },
)

it('keeps the saved list in the breadcrumb instead of switching to the article section', async () => {
  await mounted(async () => {
    const story = active(props.library).articles[0]!
    await click('Ajouter aux favoris · ' + story.title)
    await click('Favoris')
    await vi.waitFor(() => expect(location.pathname).toBe('/favoris'))
    expect(crumbs()).toEqual([
      ['Numéro de test', '/'],
      ['Favoris', undefined],
    ])
    await click(story.title)
    await vi.waitFor(() => expect(location.pathname).toBe('/article/1'))
    expect(crumbs()).toEqual([
      ['Numéro de test', '/'],
      ['Favoris', '/favoris'],
      [story.title, undefined],
    ])
    await click('Sources et méthode')
    await vi.waitFor(() => expect(location.pathname).toBe('/methode'))
    history.back()
    await vi.waitFor(() => expect(location.pathname).toBe('/article/1'))
    expect(crumbs()[1]).toEqual(['Favoris', '/favoris'])
    await click('Favoris')
    await vi.waitFor(() => expect(location.pathname).toBe('/favoris'))
    expect(root.querySelectorAll('article')).toHaveLength(1)
  })
})

it('links to the localized method page from the footer and back to the front page', async () => {
  await mounted(async () => {
    await vi.waitFor(() =>
      expect(root.querySelector('footer a[href="/es/metodo"]')).not.toBeNull(),
    )
    root
      .querySelector<HTMLAnchorElement>('footer a[href="/es/metodo"]')!
      .click()
    await vi.waitFor(() => expect(location.pathname).toBe('/es/metodo'))
    expect(root.querySelector('.breadcrumbs')?.getAttribute('aria-label')).toBe(
      'Ruta de navegación',
    )
    expect(crumbs()).toEqual([
      [root.querySelector('main h1')?.textContent, undefined],
    ])
    expect(root.querySelectorAll('main .warning')).toHaveLength(1)
    expect(root.querySelector('main .warning')?.textContent).toContain(
      'sentido crítico',
    )
    // The maker signs this page with its own wordmark, typed by the styles.
    const credit = root.querySelector('main .made-by')!
    const maker = credit.querySelector<HTMLAnchorElement>('a.maker')!
    expect(credit.textContent).toBe('Diseñado y desarrollado por hafeed.tech_')
    expect(maker.href).toBe('https://hafeed.tech/')
    expect(maker.target).toBe('_blank')
    expect(maker.rel).toBe('noopener noreferrer')
    expect(maker.dir).toBe('ltr')
    expect(
      Array.from(maker.children, part => [
        part.className,
        part.textContent,
        part.getAttribute('aria-hidden'),
      ]),
    ).toEqual([
      ['maker-typed', 'hafeed.tech', null],
      ['maker-cursor', '_', 'true'],
    ])
    root.querySelector<HTMLAnchorElement>('header .wordmark')!.click()
    await vi.waitFor(() => expect(location.pathname).toBe('/es'))
    expect(
      root.querySelector('.breadcrumbs, .critical, main .warning'),
    ).toBeNull()
  }, '/es')
})

it('shows a live, non-interactive preview independently of the journal page', async () => {
  await mounted(async () => {
    await dashboard('Mise en page')
    await click('Liste')
    await vi.waitFor(() =>
      expect(root.querySelectorAll('aside [inert] .row')).toHaveLength(6),
    )
    expect(root.querySelector('dialog, [aria-modal]')).toBeNull()
    expect(root.querySelectorAll('main')).toHaveLength(1)
    await click('Aperçu de la page')
    await vi.waitFor(() =>
      expect(root.querySelector('.preview.expanded')).not.toBeNull(),
    )
    await click('Voir le journal')
    await vi.waitFor(() => expect(location.pathname).toBe('/'))
    expect(root.querySelector('aside')).toBeNull()
    expect(root.querySelectorAll('main .row')).toHaveLength(6)
  }, '/')
})

it('opens the section list inline and can compose for an empty section alone', async () => {
  await mounted(async () => {
    await click('Afficher les rubriques')
    await vi.waitFor(() =>
      expect(root.querySelector('.navigation.expanded')).not.toBeNull(),
    )
    await click('Planète')
    await vi.waitFor(() => expect(location.pathname).toBe('/rubrique/3'))
    expect(root.querySelector('.navigation.expanded')).toBeNull()
    await dashboard('Mise en page')
    await click('Rubriques')
    await vi.waitFor(() =>
      expect(root.querySelector('main input')).not.toBeNull(),
    )
    const field = root.querySelector<HTMLInputElement>('main input')!
    field.value = 'Arts numériques et sciences de la Terre'
    field.dispatchEvent(new Event('input', { bubbles: true }))
    await click('Ajouter la rubrique')
    await vi.waitFor(() =>
      expect(root.querySelector('main')?.textContent).toContain(
        field.value + ' (0)',
      ),
    )
    await click('Lire · Numéro de test')
    await click('Afficher les rubriques')
    await click('Arts numériques et sciences de la Terre')
    await click('Composer cette rubrique')
    await vi.waitFor(() =>
      expect(location.pathname).toBe('/dashboard/nouvelle-edition'),
    )
    const selected = root.querySelectorAll('main .chip[aria-pressed=true]')
    expect(selected).toHaveLength(1)
    expect(selected[0]?.textContent).toBe(
      'Arts numériques et sciences de la Terre',
    )
  })
})

const handles = () =>
  Array.from(root.querySelectorAll<HTMLButtonElement>('.section-handle'))
const sectionOrder = () =>
  handles().map(button => Number(button.closest('li')!.dataset.sectionId))
const savedOrder = () =>
  active(restore(props.library).library).sectionLinks?.map(entry => entry.id)

it('puts the form first, focuses the current name and moves a section using two activations', async () => {
  await mounted(async () => {
    await vi.waitFor(() => expect(handles()).toHaveLength(6))
    expect(
      root.querySelector('.page-content > .stack > :first-child')?.tagName,
    ).toBe('FORM')
    expect(root.querySelector('.arrows')).toBeNull()
    const grip = handles()[0]!.querySelector('.section-grip svg')!
    expect(grip.getAttribute('aria-hidden')).toBe('true')
    const dots = Array.from(grip.querySelectorAll('circle'))
    expect(dots).toHaveLength(6)
    expect(new Set(dots.map(dot => dot.getAttribute('cx'))).size).toBe(2)
    expect(new Set(dots.map(dot => dot.getAttribute('cy'))).size).toBe(3)
    const input = root.querySelector<HTMLInputElement>('.section-form input')!
    await click('Renommer Planète')
    await vi.waitFor(() => expect(document.activeElement).toBe(input))
    expect(input.value).toBe('Planète')
    expect(input.selectionEnd).toBe(input.value.length)
    await fillField('.section-form input', 'Climat')
    const source = handles()[2]!
    source.click()
    expect(source.getAttribute('aria-pressed')).toBe('true')
    expect(localStorage.getItem(storageKey)).toBeNull()
    handles()[0]!.click()
    await vi.waitFor(() => expect(savedOrder()).toEqual([3, 1, 2, 4, 5, 6]))
    expect(handles()[0]).toBe(source)
    expect(document.activeElement).toBe(source)
    expect(input.value).toBe('Climat')
    await click('Renommer')
    await vi.waitFor(() =>
      expect(active(restore(props.library).library).articles[0]?.section).toBe(
        'Climat',
      ),
    )
    expect(location.pathname).toBe('/dashboard/rubriques')
    await click('Lire · Numéro de test')
    await vi.waitFor(() =>
      expect(
        root.querySelector('#rubriques a:nth-child(2)')?.getAttribute('href'),
      ).toBe('/rubrique/3'),
    )
    expect(root.querySelector('#rubriques a:nth-child(2)')?.textContent).toBe(
      'Climat',
    )
  }, '/dashboard/rubriques')
})

it('previews keyboard moves, cancels with Escape and keeps focus on the moved section', async () => {
  await mounted(async () => {
    await vi.waitFor(() => expect(handles()).toHaveLength(6))
    const source = handles()[4]!
    const scroll = vi.spyOn(source, 'scrollIntoView')
    const press = (key: string) =>
      source.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
      )
    source.focus()
    source.click()
    press('Home')
    expect(
      root.querySelector('.section-sort [role=status]')?.textContent,
    ).toContain('Position 1 sur 6')
    scroll.mockClear()
    press('Escape')
    expect(scroll).toHaveBeenCalledOnce()
    expect(source.getAttribute('aria-pressed')).toBe('false')
    expect(localStorage.getItem(storageKey)).toBeNull()
    expect(sectionOrder()).toEqual([1, 2, 3, 4, 5, 6])
    source.click()
    press('Home')
    press('ArrowDown')
    source.click()
    await vi.waitFor(() => expect(savedOrder()).toEqual([1, 5, 2, 3, 4, 6]))
    expect(document.activeElement).toBe(source)
    source.click()
    press('End')
    source.click()
    await vi.waitFor(() => expect(savedOrder()).toEqual([1, 2, 3, 4, 6, 5]))
    expect(document.activeElement).toBe(source)
  }, '/dashboard/rubriques')
})

it.each(['mouse', 'touch'])(
  'commits only a completed %s drag and ignores interruptions and outside drops',
  async pointerType => {
    await mounted(async () => {
      await vi.waitFor(() => expect(handles()).toHaveLength(6))
      const list = root.querySelector<HTMLOListElement>('.section-list')!
      // The first label wraps to five lines on a narrow phone. Its centre
      // cannot reach the last slot, but the grip must still reach it.
      const heights = [126, 60, 60, 60, 60, 60]
      const top = (index: number) =>
        heights.slice(0, index).reduce((a, b) => a + b, 0)
      list.getBoundingClientRect = () => new DOMRect(10, 100, 340, top(6))
      handles().forEach((button, index) => {
        const row = button.closest('li')!
        row.getBoundingClientRect = () =>
          new DOMRect(10, 100 + top(index), 340, heights[index])
        Object.defineProperties(row, {
          offsetTop: { value: top(index) },
          offsetHeight: { value: heights[index] },
        })
      })
      const grip = handles()[0]!.querySelector('.section-grip')!
      handles()[0]!.getBoundingClientRect = () => new DOMRect(10, 100, 240, 126)
      const send = (type: string, clientY: number, clientX = 30) =>
        grip.dispatchEvent(
          new PointerEvent(type, {
            pointerId: 7,
            isPrimary: true,
            pointerType,
            button: 0,
            bubbles: true,
            clientX,
            clientY,
          }),
        )
      const start = () => {
        send('pointerdown', 163)
        send('pointermove', 310)
        expect(list.parentElement?.dataset.sorting).toBe('drag')
        expect(sectionOrder()).toEqual([1, 2, 3, 4, 5, 6])
        expect(localStorage.getItem(storageKey)).toBeNull()
      }
      const pointerClick = () =>
        grip.dispatchEvent(
          new MouseEvent('click', { bubbles: true, detail: 1 }),
        )
      send('pointerdown', 163)
      grip.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      )
      send('pointerup', 163)
      pointerClick()
      expect(list.parentElement?.dataset.sorting).toBeUndefined()
      send('pointerdown', 163)
      send('pointerup', 163, 380)
      pointerClick()
      expect(list.parentElement?.dataset.sorting).toBeUndefined()
      send('pointerdown', 163)
      send('pointerup', 163)
      pointerClick()
      expect(list.parentElement?.dataset.sorting).toBe('pick')
      grip.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      )
      for (const event of ['pointercancel', 'lostpointercapture']) {
        start()
        send(event, 310)
        send('pointerup', 310)
        expect(list.parentElement?.dataset.sorting).toBeUndefined()
      }
      start()
      send('pointerup', 310, 380)
      start()
      send('pointermove', 496)
      expect(
        root.querySelector('.section-sort [role=status]')?.textContent,
      ).toContain('Position 6 sur 6')
      send('pointerup', 496)
      pointerClick()
      await vi.waitFor(() => expect(savedOrder()).toEqual([2, 3, 4, 5, 6, 1]))
      expect(sectionOrder()).toEqual(savedOrder())
      expect(list.querySelector('[aria-pressed="true"]')).toBeNull()
      expect(list.querySelector('li[style*="translate"]')).toBeNull()
    }, '/dashboard/rubriques')
  },
)

it('resumes unpublished edits through both breadcrumb and footer visits and discards only on cancel', async () => {
  const draftTitle = 'Les observations du dimanche'
  const draftBody = 'Un paragraphe en cours de rédaction'
  const story = active(props.library).articles[0]!
  await mounted(async () => {
    await click('Modifier')
    await fillField('main input', draftTitle)
    await fillField('main textarea', draftBody)
    root
      .querySelector<HTMLAnchorElement>(
        '.breadcrumbs a[href="/dashboard/mise-en-page"]',
      )!
      .click()
    await vi.waitFor(() =>
      expect(location.pathname).toBe('/dashboard/mise-en-page'),
    )
    await backTo('/dashboard/article/1/modifier')
    expect(root.querySelector<HTMLInputElement>('main input')?.value).toBe(
      draftTitle,
    )
    await click('Sources et méthode')
    await vi.waitFor(() => expect(location.pathname).toBe('/methode'))
    await backTo('/dashboard/article/1/modifier')
    expect(root.querySelector<HTMLInputElement>('main input')?.value).toBe(
      draftTitle,
    )
    expect(
      root.querySelector<HTMLTextAreaElement>('main textarea')?.value,
    ).toBe(draftBody)
    expectOnlyInMemory(draftTitle)
    expectOnlyInMemory(draftBody)
    await click('Annuler')
    await vi.waitFor(() => expect(location.pathname).toBe('/article/1'))
    expect(root.querySelector('.reading h1')?.textContent).toBe(story.title)
    await click('Modifier')
    await vi.waitFor(() =>
      expect(root.querySelector<HTMLInputElement>('main input')?.value).toBe(
        story.title,
      ),
    )
    expect(
      root.querySelector<HTMLTextAreaElement>('main textarea')?.value,
    ).toBe(story.paragraphs[0]?.text)
    expect(localStorage.getItem(storageKey)).toBeNull()
  }, '/article/1')
})

it.each([
  ['/es/dashboard/articulo/1/editar', 'ar', 'Mi borrador en español'],
  ['/ar/dashboard/مقال/1/تعديل', 'es', 'مسودة المقال الأولى'],
  ['/dashboard/article/1/modifier', 'es', 'Le brouillon en français'],
] as const)(
  'restores the original writing language for %s after changing the interface and going back',
  async (path, locale, draft) => {
    const library = { ...props.library, editions: [archive(today)] }
    await mounted(
      async () => {
        const title = () =>
          root.querySelector<HTMLInputElement>('main input')?.value
        await fillField('main input', draft)
        await chooseLocale(locale)
        await vi.waitFor(() =>
          expect(
            location.pathname.startsWith('/' + locale + '/dashboard/'),
          ).toBe(true),
        )
        const translatedPath = location.pathname
        expect(title()).toBe(draft)
        root
          .querySelector<HTMLAnchorElement>('footer .footer-links a.route')!
          .click()
        await vi.waitFor(() =>
          expect(location.pathname).not.toBe(translatedPath),
        )
        await backTo(translatedPath)
        await vi.waitFor(() => expect(title()).toBe(draft))
        expect(document.documentElement.dir).toBe(
          locale === 'ar' ? 'rtl' : 'ltr',
        )
        expectOnlyInMemory(draft)
        expect(restore(library).library).toEqual(library)
      },
      path,
      { library },
    )
  },
)

it('isolates drafts of two articles and a new article, including after reordering', async () => {
  const [first, second] = active(props.library).articles
  const title = () => root.querySelector<HTMLInputElement>('main input')?.value
  const openEditor = async (id: number) => {
    const path = '/dashboard/article/' + id + '/modifier'
    await vi.waitFor(() =>
      expect(location.pathname).toBe('/dashboard/mise-en-page'),
    )
    root
      .querySelector<HTMLAnchorElement>('.order a[href="' + path + '"]')!
      .click()
    await vi.waitFor(() => expect(location.pathname).toBe(path))
  }
  await mounted(async () => {
    await openEditor(first!.id!)
    await fillField('main input', 'Premier brouillon')
    await click('Mise en page')
    await openEditor(second!.id!)
    await vi.waitFor(() => expect(title()).toBe(second!.title))
    await fillField('main input', 'Deuxième brouillon')
    await click('Mise en page')
    await click('Ajouter un article')
    await fillField('main input', 'Nouvel article en cours')
    await click('Mise en page')
    await vi.waitFor(() =>
      expect(root.querySelector('.order [title="Descendre"]')).not.toBeNull(),
    )
    root.querySelector<HTMLButtonElement>('.order [title="Descendre"]')!.click()
    await vi.waitFor(() =>
      expect(active(restore(props.library).library).articles[0]?.id).toBe(
        second!.id,
      ),
    )
    await openEditor(first!.id!)
    await vi.waitFor(() => expect(title()).toBe('Premier brouillon'))
    await click('Annuler')
    await openEditor(second!.id!)
    await vi.waitFor(() => expect(title()).toBe('Deuxième brouillon'))
    await click('Enregistrer l’article')
    await vi.waitFor(() =>
      expect(location.pathname).toBe('/dashboard/mise-en-page'),
    )
    await click('Ajouter un article')
    await vi.waitFor(() => expect(title()).toBe('Nouvel article en cours'))
    expectOnlyInMemory('Nouvel article en cours')
    expectOnlyInMemory('Premier brouillon')
    const saved = active(restore(props.library).library)
    expect(saved.articles[0]?.title).toBe('Deuxième brouillon')
    expect(saved.articles[1]?.title).toBe(first!.title)
  }, '/dashboard/mise-en-page')
})

it('keeps unsaved text out of another edition even if both use article 1', async () => {
  const first = active(props.library)
  const other = {
    ...first,
    name: 'Numéro suivant',
    articles: [{ ...first.articles[0]!, title: 'Une nouvelle observation' }],
  }
  const library = { ...props.library, editions: [first, other] }
  const privateTitle = 'Note locale non publiée'
  await mounted(
    async () => {
      await fillField('main input', privateTitle)
      await click('Tableau de bord')
      await vi.waitFor(() =>
        expect(root.querySelectorAll('main .choice')).toHaveLength(2),
      )
      root.querySelectorAll<HTMLButtonElement>('main .choice')[1]!.click()
      await click(other.articles[0]!.title)
      await click('Modifier')
      await vi.waitFor(() =>
        expect(root.querySelector<HTMLInputElement>('main input')?.value).toBe(
          other.articles[0]!.title,
        ),
      )
      expectOnlyInMemory(privateTitle)
      expect(active(restore(library).library).name).toBe(other.name)
    },
    '/dashboard/article/1/modifier',
    { library },
  )
})

it('returns to the original article after saving without duplicating it in history', async () => {
  await mounted(async () => {
    await click('Planète')
    const article = active(props.library).articles[0]!
    await click(article.title)
    await click('Modifier')
    await vi.waitFor(() =>
      expect(location.pathname).toBe('/dashboard/article/1/modifier'),
    )
    expect(crumbs()).toEqual([
      ['Tableau de bord', '/dashboard/editions'],
      ['Mise en page', '/dashboard/mise-en-page'],
      ['Éditer l’article', undefined],
    ])
    await click('Enregistrer l’article')
    await vi.waitFor(() => expect(location.pathname).toBe('/article/1'))
    expect(root.querySelector('.reading h1')?.textContent).toBe(article.title)
    history.back()
    await vi.waitFor(() => expect(location.pathname).toBe('/rubrique/3'))
    expect(
      root.querySelector('#rubriques [aria-current=page]')?.textContent,
    ).toBe('Planète')
  })
})

it('loads a saved article directly and never leaves the site on a direct edit', async () => {
  await mounted(async () => {
    await vi.waitFor(() =>
      expect(root.querySelector<HTMLInputElement>('main input')?.value).toBe(
        active(props.library).articles[0]?.title,
      ),
    )
    expect(crumbs()).toEqual([
      ['Tableau de bord', '/dashboard/editions'],
      ['Mise en page', '/dashboard/mise-en-page'],
      ['Éditer l’article', undefined],
    ])
    await click('Enregistrer l’article')
    await vi.waitFor(() => expect(location.pathname).toBe('/article/1'))
    expect(root.querySelector('.reading h1')?.textContent).toBe(
      active(props.library).articles[0]?.title,
    )
    expect(root.querySelector('a[href^="#"]')).toBeNull()
  }, '/dashboard/article/1/modifier')
})

it('converts an old article bookmark to a canonical local path before mounting', async () => {
  await mounted(async () => {
    await vi.waitFor(() =>
      expect(root.querySelector('.reading h1')?.textContent).toBe(
        active(props.library).articles[1]?.title,
      ),
    )
    expect(location.pathname).toBe('/article/2')
    expect(location.hash).toBe('')
    expect(location.search).toBe('')
    expect(root.querySelector('.wordmark .cursor')).not.toBeNull()
  }, '/?source=ancienne-adresse#/article/2')
})

it('normalizes fragment-only visits in an already open tab before routing', async () => {
  await mounted(async () => {
    await vi.waitFor(() =>
      expect(root.querySelectorAll('article')).toHaveLength(6),
    )
    history.pushState(null, '', '/#/parametres')
    window.dispatchEvent(new PopStateEvent('popstate'))
    await vi.waitFor(() =>
      expect(root.querySelector('main h1')?.textContent).toBe('Paramètres'),
    )
    expect(location.pathname).toBe('/dashboard/parametres')
    expect(location.hash).toBe('')
    expect(root.querySelector('a[href^="#"]')).toBeNull()
    expect(root.querySelector('.wordmark .cursor')).not.toBeNull()
    await click('La une · theglobalcanvas.news')
    await vi.waitFor(() =>
      expect(root.querySelectorAll('article')).toHaveLength(6),
    )
    expect(location.pathname).toBe('/')
  })
})

it('offers the four bundled interface languages independently of the article versions', async () => {
  const request = vi.fn()
  vi.stubGlobal('fetch', request)
  await mounted(async () => {
    await vi.waitFor(() =>
      expect(root.querySelector('.reading')).not.toBeNull(),
    )
    const title = root.querySelector('main h1')?.textContent
    const quote = root.querySelector('main blockquote')?.textContent
    expect(title).toBeTruthy()
    expect(quote).toBeTruthy()
    await click('Langue de l’interface')
    const options = () =>
      Array.from(root.querySelectorAll<HTMLElement>('footer [role=option]'))
    await vi.waitFor(() =>
      expect(options().map(o => o.textContent)).toEqual([
        'Français',
        'English',
        'Español',
        'العربية',
      ]),
    )
    options()[3]!.click()
    await vi.waitFor(() =>
      expect(decodeURIComponent(location.pathname)).toBe('/ar/مقال/1'),
    )
    expect(document.documentElement.dir).toBe('rtl')
    expect(localStorage.getItem('tgc-locale')).toBe('ar')
    expect(findControl('لغة الواجهة')).toBeDefined()
    expect(root.querySelector('header [role=combobox]')).toBeNull()
    expect(root.querySelector('main h1')?.textContent).toBe(title)
    expect(root.querySelector('main blockquote')?.textContent).toBe(quote)
    await chooseLocale('es')
    await vi.waitFor(() => expect(location.pathname).toBe('/es/articulo/1'))
    expect(document.documentElement.dir).toBe('ltr')
    expect(request).not.toHaveBeenCalled()
  }, '/article/1')
})
it('includes only the active extra locale alongside the four main languages', async () => {
  await mounted(async () => {
    await click('Interface language')
    await vi.waitFor(() =>
      expect(
        Array.from(
          root.querySelectorAll('footer [role=option]'),
          o => o.textContent,
        ),
      ).toEqual(['Français', 'English', 'Español', 'العربية', 'Deutsch']),
    )
  }, '/de')
})
it('keeps composition and additional languages when changing the interface', async () => {
  await mounted(async () => {
    await pick('input[aria-label="Ajouter une langue (facultatif)"]', 'Español')
    await vi.waitFor(() =>
      expect(findControl('Retirer · Español')).toBeDefined(),
    )
    const topic = root.querySelector<HTMLTextAreaElement>('main textarea')!
    topic.value = 'La vie des oiseaux'
    topic.dispatchEvent(new Event('input', { bubbles: true }))
    await chooseLocale('ar')
    await vi.waitFor(() =>
      expect(decodeURIComponent(location.pathname)).toBe(
        '/ar/dashboard/نسخة-جديدة',
      ),
    )
    expect(
      root.querySelector<HTMLTextAreaElement>('main textarea')?.value,
    ).toBe('La vie des oiseaux')
    expect(
      root.querySelector<HTMLInputElement>('.language-field input')
        ?.placeholder,
    ).toBe('Français')
    expect(root.querySelector('.version-options .chip')?.textContent).toBe(
      'Español',
    )
  }, '/dashboard/nouvelle-edition')
})
async function chooseLanguage(language: string) {
  await pick(
    '.language-field input, .language-picker .picker-button',
    nativeNames.get(language)!,
  )
  await vi.waitFor(() => expect(document.documentElement.lang).toBe(language))
}
it('switches languages on the current story and preserves the exact source quotation', async () => {
  const fetcher = vi.fn()
  vi.stubGlobal('fetch', fetcher)
  await mounted(
    async () => {
      await vi.waitFor(() =>
        expect(root.querySelector('.reading')).not.toBeNull(),
      )
      expect(root.querySelector('h1')?.textContent).toContain('Los glaciares')
      expect(crumbs()[0]).toEqual(['Edición de muestra', '/es'])
      const quote = root.querySelector('blockquote')?.textContent
      await chooseLanguage('ar')
      await vi.waitFor(() =>
        expect(decodeURIComponent(location.pathname)).toBe('/ar/مقال/1'),
      )
      expect(document.documentElement.dir).toBe('rtl')
      expect(root.querySelector('h1')?.textContent).toContain('الأنهار الجليدية')
      expect(crumbs()[0]?.[0]).toBe('النسخة التجريبية')
      expect(crumbs()[0]?.[1]).toBe('/ar')
      expect(root.querySelector('blockquote')?.textContent).toBe(quote)
      expect(root.querySelector('.wordmark')?.getAttribute('href')).toBe('/ar')
      expect(localStorage.getItem('tgc-locale')).toBe('ar')
      await chooseLanguage('fr')
      await vi.waitFor(() => expect(location.pathname).toBe('/article/1'))
      expect(document.documentElement.dir).toBe('ltr')
      expect(crumbs()[0]).toEqual(['Édition découverte', '/'])
      expect(fetcher).not.toHaveBeenCalled()
    },
    '/es/articulo/1',
    { library: { ...props.library, editions: [archive(today)] } },
  )
})
it('keeps unsaved input when changing language and does not send or store the connection', async () => {
  const fetcher = vi.fn()
  vi.stubGlobal('fetch', fetcher)
  await mounted(async () => {
    await vi.waitFor(() =>
      expect(root.querySelector('input[type=password]')).not.toBeNull(),
    )
    const input = root.querySelector<HTMLInputElement>('input[type=password]')!
    input.value = 'inert-credential'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await chooseLanguage('es')
    await vi.waitFor(() =>
      expect(location.pathname).toBe('/es/dashboard/ajustes'),
    )
    expect(
      root.querySelector<HTMLInputElement>('input[type=password]')?.value,
    ).toBe('inert-credential')
    expect(
      JSON.stringify([
        location.href,
        history.state,
        localStorage,
        sessionStorage,
      ]),
    ).not.toContain('inert-credential')
    expect(fetcher).not.toHaveBeenCalled()
  }, '/dashboard/parametres')
})

function inventoryEdition() {
  const src = active(props.library)
  const line = 'Une équipe a recensé 42 oiseaux en France.'
  const original = {
    ...src,
    sections: ['Monde'],
    sectionLinks: src.sectionLinks?.slice(0, 1) ?? [],
    articles: [
      {
        ...src.articles[0]!,
        title: 'Un inventaire',
        section: 'Monde',
        paragraphs: [{ source: 0, text: line, quote: line }],
      },
    ],
    sources: [{ ...src.sources[0]!, title: 'Un inventaire', text: line }],
  }
  return { line, original }
}

it('keeps unsaved translations of the same article independent and preserves the shared quote', async () => {
  const { line, original } = inventoryEdition()
  const versions = [
    {
      language: 'es',
      title: 'Un inventario',
      texts: ['Un equipo ha contado 42 aves en Francia.'],
    },
    {
      language: 'ar',
      title: 'إحصاء الطيور',
      texts: ['أحصى فريق 42 طائراً في فرنسا.'],
    },
  ]
  const article = { ...original.articles[0]!, versions }
  const library = {
    ...props.library,
    editions: [{ ...original, articles: [article] }],
  }
  const spanish = 'Un recuento en curso'
  const arabic = 'إحصاء الطيور في فرنسا'
  await mounted(
    async () => {
      await click('Editar')
      await fillField('main input', spanish)
      await backTo('/es/articulo/1')
      await chooseLanguage('ar')
      await click('تعديل')
      await vi.waitFor(() =>
        expect(root.querySelector<HTMLInputElement>('main input')?.value).toBe(
          versions[1]!.title,
        ),
      )
      await fillField('main input', arabic)
      await click('حفظ المقال')
      await vi.waitFor(() =>
        expect(root.querySelector('.reading h1')?.textContent).toBe(arabic),
      )
      const saved = active(restore(library).library).articles[0]!
      expect(saved.versions?.[0]).toEqual(versions[0])
      expect(saved.versions?.[1]?.title).toBe(arabic)
      expect(saved.paragraphs).toEqual(article.paragraphs)
      await chooseLanguage('es')
      await click('Editar')
      await vi.waitFor(() =>
        expect(root.querySelector<HTMLInputElement>('main input')?.value).toBe(
          spanish,
        ),
      )
      expect(root.querySelector('main blockquote')?.textContent).toBe(line)
      expectOnlyInMemory(spanish)
      await click('Cancelar')
      await vi.waitFor(() =>
        expect(root.querySelector('.reading h1')?.textContent).toBe(
          versions[0]!.title,
        ),
      )
    },
    '/es/articulo/1',
    { library },
  )
})

it.each(['save', 'cancel'])(
  'resumes a translated copy without another request and keeps the original on %s',
  async action => {
    const { line, original } = inventoryEdition()
    const base = { ...props.library, editions: [original] }
    const reply = (obj: unknown) =>
      Response.json({ message: { content: JSON.stringify(obj) } })
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(
        reply({ name: 'Mi periódico', sections: ['Mundo'] }),
      )
      .mockResolvedValueOnce(
        reply({
          title: 'Un inventario',
          paragraphs: [
            { id: 0, text: 'Un equipo ha contado 42 aves en Francia.' },
          ],
        }),
      )
      .mockResolvedValueOnce(
        reply({ language: 'es', faithful: true, supported: true }),
      )
    vi.stubGlobal('fetch', fetcher)
    await mounted(
      async () => {
        await vi.waitFor(() =>
          expect(root.querySelector('main h1')).not.toBeNull(),
        )
        expect(fetcher).not.toHaveBeenCalled()
        await click('Traducir una copia · Español')
        await vi.waitFor(() =>
          expect(location.pathname).toBe('/es/dashboard/revision'),
        )
        expect(crumbs()).toEqual([
          ['Panel', '/es/dashboard/ediciones'],
          ['Ajustes', '/es/dashboard/ajustes'],
          [root.querySelector('main h1')?.textContent, undefined],
        ])
        expect(
          root
            .querySelector('.workspace-nav [aria-current=page]')
            ?.getAttribute('href'),
        ).toBe('/es/dashboard/ajustes')
        expect(fetcher).toHaveBeenCalledTimes(3)
        expect(root.querySelector('blockquote')?.textContent).toBe(line)
        expect(root.querySelector('.excerpt p')?.textContent).toContain(
          '42 aves',
        )
        const copyName = 'Mi edición del domingo'
        await fillField('main input', copyName)
        await click('Fuentes y método')
        await vi.waitFor(() => expect(location.pathname).toBe('/es/metodo'))
        await backTo('/es/dashboard/revision')
        expect(root.querySelector<HTMLInputElement>('main input')?.value).toBe(
          copyName,
        )
        expect(root.querySelector('blockquote')?.textContent).toBe(line)
        root
          .querySelector<HTMLAnchorElement>(
            '.breadcrumbs a[href="/es/dashboard/ajustes"]',
          )!
          .click()
        await vi.waitFor(() =>
          expect(root.querySelector('main')?.textContent).toContain(
            'La copia en Español está lista',
          ),
        )
        await click('Continuar la revisión')
        await vi.waitFor(() =>
          expect(location.pathname).toBe('/es/dashboard/revision'),
        )
        expect(root.querySelector<HTMLInputElement>('main input')?.value).toBe(
          copyName,
        )
        expect(root.querySelector('.excerpt p')?.textContent).toContain(
          '42 aves',
        )
        expectOnlyInMemory(copyName)
        expect(fetcher).toHaveBeenCalledTimes(3)
        expect(restore(base).library).toEqual(base)
        if (action === 'cancel') {
          await click('Cancelar')
          await vi.waitFor(() =>
            expect(location.pathname).toBe('/es/dashboard/ajustes'),
          )
          expect(findControl('Continuar la revisión')).toBeUndefined()
          expect(findControl('Traducir una copia · Español')).toBeDefined()
          history.forward()
          await vi.waitFor(() =>
            expect(location.pathname).toBe('/es/dashboard/nueva-edicion'),
          )
          expect(findControl('Crear esta edición')).toBeUndefined()
          expect(fetcher).toHaveBeenCalledTimes(3)
          expect(restore(base).library).toEqual(base)
          expectOnlyInMemory(copyName)
          return
        }
        await click('Crear esta edición')
        await vi.waitFor(() => expect(location.pathname).toBe('/es'))
        const saved = restore(base).library
        expect(saved.editions).toHaveLength(2)
        expect(saved.editions[0]).toEqual(original)
        expect(active(saved).name).toBe(copyName)
        expect(active(saved).language).toBe('es')
        expect(active(saved).articles[0]!.kind).toBe('Traduction IA')
      },
      '/es/dashboard/ajustes',
      { library: base },
    )
  },
)

it('edits the Spanish text as displayed and keeps its source excerpt intact', async () => {
  await mounted(
    async () => {
      await vi.waitFor(() =>
        expect(root.querySelector('.reading')).not.toBeNull(),
      )
      const shown = root.querySelector('.reading h1')!.textContent
      const paragraph = root.querySelector('.paragraph p')!.textContent
      const quote = root.querySelector('blockquote')!.textContent
      await click('Editar')
      await vi.waitFor(() =>
        expect(location.pathname).toBe('/es/dashboard/articulo/1/editar'),
      )
      const title = root.querySelector<HTMLInputElement>('main input')!
      expect(title.value).toBe(shown)
      expect(
        root.querySelector<HTMLTextAreaElement>('main textarea')?.value,
      ).toBe(paragraph)
      title.value = 'Los glaciares en el mundo'
      title.dispatchEvent(new Event('input', { bubbles: true }))
      await click('Guardar el artículo')
      await vi.waitFor(() => expect(location.pathname).toBe('/es/articulo/1'))
      expect(root.querySelector('.paragraph p')?.textContent).toBe(paragraph)
      expect(root.querySelector('blockquote')?.textContent).toBe(quote)
      expect(active(restore(props.library).library).articles[0]).toMatchObject({
        title: title.value,
        kind: 'Modification personnelle',
        language: 'es',
      })
    },
    '/es/articulo/1',
    { library: { ...props.library, editions: [archive(today)] } },
  )
})

it('uses the article palette and links to the correct section even on direct entry', async () => {
  const first = active(props.library)
  const edition = withLayout(first, first.articles[0]!.section, {
    ...first.layout,
    accent: 'red',
    size: 'large',
  })
  await mounted(
    async () => {
      await vi.waitFor(() =>
        expect(root.querySelector('.reading.large')).not.toBeNull(),
      )
      const trail = root.querySelector('nav[aria-label="Fil d’Ariane"]')!
      expect(trail.closest('.app.red')).not.toBeNull()
      expect(crumbs()).toEqual([
        ['Numéro de test', '/'],
        ['Planète', '/rubrique/3'],
        [first.articles[0]!.title, undefined],
      ])
      expect(trail.querySelectorAll('[aria-current=page]')).toHaveLength(1)
      expect(root.querySelector('.page-content > .back')).toBeNull()
      expect(root.querySelector('.site-head.red')).not.toBeNull()
      expect(root.querySelector('.site-footer.red')).not.toBeNull()
      await click('Planète')
      await vi.waitFor(() => expect(location.pathname).toBe('/rubrique/3'))
      root.querySelector<HTMLAnchorElement>('.breadcrumbs a')!.click()
      await vi.waitFor(() =>
        expect(root.querySelector('.app.blue')).not.toBeNull(),
      )
    },
    '/article/1',
    { library: { ...props.library, editions: [edition] } },
  )
})

it('returns from the footer to the masthead on the same localized home route', async () => {
  await mounted(async () => {
    await vi.waitFor(() =>
      expect(root.querySelector('footer .wordmark')).not.toBeNull(),
    )
    root.querySelector<HTMLAnchorElement>('footer .wordmark')!.click()
    await vi.waitFor(() => expect(location.pathname).toBe('/ar'))
    const entries = history.length
    const footer = root.querySelector<HTMLAnchorElement>('footer .wordmark')!
    const masthead = root.querySelector('header')!
    const scroll = vi.spyOn(masthead, 'scrollIntoView')
    footer.focus()
    footer.click()
    await vi.waitFor(() =>
      expect(document.activeElement === masthead).toBe(true),
    )
    expect(scroll).toHaveBeenCalledWith(
      expect.objectContaining({ block: 'start' }),
    )
    expect(location.pathname).toBe('/ar')
    expect(location.hash).toBe('')
    expect(history.length).toBe(entries)
  }, '/ar/مقال/1')
})

it('does not rewrite another tab’s library when changing the theme or motion', async () => {
  const listeners = vi.spyOn(window, 'addEventListener')
  await mounted(async () => {
    const first = active(props.library)
    const later = JSON.stringify({
      current: 1,
      editions: [first, { ...first, name: 'Copie' }],
    })
    localStorage.setItem(storageKey, later)
    await click('Mode sombre')
    await click('Suspendre les animations')
    await vi.waitFor(() =>
      expect(restore(props.library).library).toMatchObject({
        dark: true,
        paused: true,
      }),
    )
    expect(localStorage.getItem(storageKey)).toBe(later)
    await vi.waitFor(() =>
      expect(listeners.mock.calls.some(([event]) => event === 'storage')).toBe(
        true,
      ),
    )
    listeners.mockRestore()
    window.dispatchEvent(
      new StorageEvent('storage', { key: storageKey, newValue: later }),
    )
    await click('Tableau de bord')
    await vi.waitFor(() =>
      expect(root.querySelectorAll('main .choice')).toHaveLength(2),
    )
    expect(root.querySelector('.choice.selected')?.textContent).toContain(
      first.name,
    )
  })
})

it.each([null, storageKey])(
  'suspends saves when a second tab clears the library (%s)',
  async key => {
    const listeners = vi.spyOn(window, 'addEventListener')
    localStorage.setItem(storageKey, JSON.stringify(props.library))
    await mounted(async () => {
      await vi.waitFor(() =>
        expect(
          listeners.mock.calls.some(([event]) => event === 'storage'),
        ).toBe(true),
      )
      listeners.mockRestore()
      if (key) localStorage.removeItem(key)
      else localStorage.clear()
      window.dispatchEvent(
        new StorageEvent('storage', { key, storageArea: localStorage }),
      )
      await vi.waitFor(() =>
        expect(root.querySelector('[role=alert]')?.textContent).toContain(
          'effacées dans un autre onglet',
        ),
      )
      await click('Jade')
      await vi.waitFor(() =>
        expect(root.querySelector('.site-head.jade')).not.toBeNull(),
      )
      expect(localStorage.getItem(storageKey)).toBeNull()
      expect(root.querySelector('[role=alert]')?.textContent).toContain(
        'Exportez',
      )
    }, '/dashboard/mise-en-page')
  },
)

it('applies the selected section accent to the wordmark and restores the home accent', async () => {
  await mounted(async () => {
    // The suffix always has the accent. The cursor leaves it while the
    // wordmark is erased past the dot, so it cannot tell which accent is set.
    await dashboard('Mise en page')
    await click('Jade')
    await vi.waitFor(() =>
      expect(
        root.querySelector(
          '.site-head.jade .wordmark .brand-end:not(.underscore)',
        ),
      ).not.toBeNull(),
    )
    await pick('[role=combobox][aria-label="Page à personnaliser"]', 'Planète')
    await vi.waitFor(() =>
      expect(restore(props.library).library.editions[0]?.layout.accent).toBe(
        'jade',
      ),
    )
    await click('Rouge')
    await vi.waitFor(() =>
      expect(
        root.querySelector(
          '.site-head.red .wordmark .brand-end:not(.underscore)',
        ),
      ).not.toBeNull(),
    )
    await click('Voir le journal')
    await vi.waitFor(() => expect(location.pathname).toBe('/rubrique/3'))
    expect(
      root.querySelector(
        '.site-head.red .wordmark .brand-end:not(.underscore)',
      ),
    ).not.toBeNull()
    await click('La une · theglobalcanvas.news')
    await vi.waitFor(() =>
      expect(
        root.querySelector(
          '.site-head.jade .wordmark .brand-end:not(.underscore)',
        ),
      ).not.toBeNull(),
    )
  })
})

import type { Locale } from './preferences'

export type Copy = Readonly<{
  documentTitle: string
  headlineLead: string
  headlineEmphasis: string
  pitch: string
  pillars: ReadonlyArray<string>
  languageLabel: string
  switchToDark: string
  switchToLight: string
  rights: string
  sourceCode: string
  pauseAnimations: string
  playAnimations: string
  pauseShort: string
  playShort: string
  playBrandAnimation: string
  stopBrandAnimation: string
}>

export const copy: Readonly<Record<Locale, Copy>> = {
  en: {
    documentTitle: 'theglobalcanvas.news — News, orchestrated by AI',
    headlineLead: 'The world’s news,',
    headlineEmphasis: 'orchestrated by AI.',
    pitch:
      'A new kind of newsroom: AI gathers, cross-checks and composes the day’s stories from sources across the globe, so you can see the whole picture.',
    pillars: ['Curated by AI', 'Checked by humans', 'Told from every angle'],
    languageLabel: 'Language',
    switchToDark: 'Switch to dark mode',
    switchToLight: 'Switch to light mode',
    rights: 'All rights reserved.',
    sourceCode: 'Source code',
    pauseAnimations: 'Pause animations',
    playAnimations: 'Play animations',
    pauseShort: 'Pause',
    playShort: 'Play',
    playBrandAnimation: 'theglobalcanvas.news: start typing animation',
    stopBrandAnimation: 'theglobalcanvas.news: stop typing animation',
  },
  fr: {
    documentTitle: 'theglobalcanvas.news — L’actualité orchestrée par l’IA',
    headlineLead: 'L’actualité du monde,',
    headlineEmphasis: 'orchestrée par l’IA.',
    pitch:
      'Une rédaction d’un nouveau genre : l’IA collecte, recoupe et compose les sujets du jour à partir de sources du monde entier, pour vous offrir une vue d’ensemble.',
    pillars: [
      'Sélectionné par l’IA',
      'Vérifié par des humains',
      'Raconté sous tous les angles',
    ],
    languageLabel: 'Langue',
    switchToDark: 'Passer en mode sombre',
    switchToLight: 'Passer en mode clair',
    rights: 'Tous droits réservés.',
    sourceCode: 'Code source',
    pauseAnimations: 'Mettre les animations en pause',
    playAnimations: 'Lancer les animations',
    pauseShort: 'Pause',
    playShort: 'Lecture',
    playBrandAnimation: 'theglobalcanvas.news : lancer l’animation d’écriture',
    stopBrandAnimation: 'theglobalcanvas.news : arrêter l’animation d’écriture',
  },
}

import { archive } from './archive'
import type { Library } from './domain'
import { initialLibrary } from './state'

// Reading tests opt into a populated paper. A new browser always starts empty.
// Six short notes fill it. The sample's long notes have their own tests.
export function testLibrary(date: string): Library {
  const sample = archive(date)
  return {
    ...initialLibrary(date),
    editions: [
      {
        ...sample,
        name: 'Numéro de test',
        language: 'fr',
        // Their sources are dated before 2026-01-21, the day of the generation
        // tests, which refuse a document dated in the future.
        sources: sample.sources.slice(0, 7),
        articles: sample.articles.slice(0, 6).map(a => ({
          ...a,
          kind: 'Modification personnelle',
          language: 'fr',
        })),
      },
    ],
  }
}

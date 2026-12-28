import { archive } from './archive'
import type { Library } from './domain'
import { initialLibrary } from './state'

// Reading tests opt into a populated paper. A new browser always starts empty.
export function testLibrary(date: string): Library {
  const sample = archive(date)
  return {
    ...initialLibrary(date),
    editions: [
      {
        ...sample,
        name: 'Numéro de test',
        language: 'fr',
        articles: sample.articles.map(a => ({
          ...a,
          kind: 'Modification personnelle',
          language: 'fr',
        })),
      },
    ],
  }
}

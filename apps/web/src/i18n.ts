import { Schema } from 'effect'

import { standardSections } from './domain'
import { isBundled } from './languages'
import { captions } from './messages'

export const Dictionary = Schema.Record(Schema.String, Schema.String)
export type Dictionary = typeof Dictionary.Type
export const Dictionaries = Schema.Record(Schema.String, Dictionary)
export type Dictionaries = typeof Dictionaries.Type
export type Translate = (key: string, ...args: (string | number)[]) => string

// The app controls credentials, notices, destructive actions and the controls
// for navigation, the globe, the full-screen introduction and removing a translation.
// It also keeps the credit of its maker, added after browsers had stored a
// translation: a caption that joins this catalog makes them lose it. The
// introduction of the front page names the model, the key and the account:
// it is kept for the same reason, and a test says so. So is the line that
// says what the articles of the discovery edition are.
const reserved =
  /Conçu et développé|Ces articles résument|Clé|API|Fournisseur|Service|Modèle|Adresse|Frais|Compte|Définitiv|Supprimer|Effacer|Esprit critique|Relecture|Stockage|autre onglet|Interface|Données du site|Langue|Annuler|Arrêter|Demande|Provenance|Code source|paramètres|cette copie|traduire une copie|importé|anglais|traduction automatique|l’introduction|le globe|Fil d’Ariane|Archives de cette édition/iu
export const interfaceKeys = Object.keys(captions).filter(
  key => !reserved.test(key),
)

export function translator(
  language: string,
  dictionaries?: Dictionaries,
): Translate {
  const index = language === 'es' ? 1 : language === 'ar' ? 2 : 0
  const custom = isBundled(language) ? undefined : dictionaries?.[language]
  return (key, ...args) => {
    const refusal =
      /^Le service a refusé la demande \((\d{3})\)\. Vérifiez le modèle et son adresse\.$/.exec(
        key,
      )
    if (refusal) {
      key =
        'Le service a refusé la demande ({0}). Vérifiez le modèle et son adresse.'
      args = [refusal[1]!]
    }
    if (language === 'ar' && typeof args[0] === 'number') {
      const n = args[0]
      if (key === '{0} source' || key === '{0} sources')
        return n === 1
          ? 'مصدر واحد'
          : n === 2
            ? 'مصدران'
            : n >= 3 && n <= 10
              ? n + ' مصادر'
              : n + ' مصدرًا'
      if (key === '{0} min de lecture')
        return n === 1
          ? 'دقيقة للقراءة'
          : n === 2
            ? 'دقيقتان للقراءة'
            : n <= 10
              ? n + ' دقائق للقراءة'
              : n + ' دقيقة للقراءة'
    }
    const entry = Object.hasOwn(captions, key) ? captions[key] : undefined
    const value =
      language === 'fr'
        ? key
        : custom && Object.hasOwn(custom, key) && !reserved.test(key)
          ? custom[key]!
          : (entry?.[index] ?? key)
    return args.length
      ? value.replace(/\{(\d+)\}/g, (_, n: string) =>
          String(args[Number(n)] ?? ''),
        )
      : value
  }
}
export const sectionLabel = (t: Translate, section: string) =>
  standardSections.includes(section) ? t(section) : section
export const editionLabel = (t: Translate, name: string) =>
  name === 'Édition découverte' || name === 'Mon journal' ? t(name) : name

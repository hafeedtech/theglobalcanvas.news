import {
  type Article,
  type Edition,
  type Source,
  defaultLayout,
  withLinks,
} from './domain'

// These are French reading notes, never presented as verbatim quotations.
const notes = [
  [
    'Organisation météorologique mondiale',
    '2025-03-21',
    'https://public.wmo.int/fr/media/press-release/la-fonte-des-glaciers-declenchera-une-avalanche-deffets-en-cascade',
    'Pour la troisième année de suite, les 19 régions glaciaires suivies dans le monde ont toutes perdu de la glace, selon l’Organisation météorologique mondiale.',
    'Sur la seule année hydrologique 2024, le déficit atteint 450 milliards de tonnes. C’est la quatrième perte annuelle la plus importante depuis le début des observations. Ce bilan exclut les calottes continentales du Groenland et de l’Antarctique.',
    'Depuis 1975, la perte cumulée dépasse 9 000 milliards de tonnes. L’enjeu dépasse les sommets. La neige et la glace alimentent des cours d’eau dont dépendent des populations en aval.',
  ],
  [
    'Nature · GlaMBIE',
    '2025-02-19',
    'https://www.nature.com/articles/s41586-024-08545-z',
    'Pour comprendre la tendance, une équipe internationale a rapproché les mesures de terrain et les observations par satellite de 2000 à 2023. Cette étude publiée dans Nature couvre une période distincte du bilan annuel de l’OMM.',
  ],
  [
    'Commission européenne',
    '2024-08-01',
    'https://commission.europa.eu/news-and-media/news/ai-act-enters-force-2024-08-01_fr',
    'Le règlement européen sur l’intelligence artificielle est entré en vigueur le 1er août 2024. Les obligations varient selon le risque que présente chaque usage.',
    'Un filtre anti-spam et un outil de sélection de candidatures ne relèvent pas de la même catégorie. Pour le second, la Commission cite notamment la qualité des données et la surveillance humaine parmi les exigences à respecter.',
    'La transparence concerne aussi les échanges du quotidien. L’objectif est que la personne qui dialogue avec une machine puisse le savoir.',
  ],
  [
    'IRENA · Statistiques de capacité renouvelable',
    '2025-03-26',
    'https://www.irena.org/-/media/Files/IRENA/Agency/Publication/2025/Mar/IRENA_DAT_RE_Capacity_Statistics_2025.pdf',
    'Sur les 585 gigawatts de capacités électriques renouvelables ajoutées dans le monde en 2024, le solaire en représente à lui seul 452 gigawatts.',
    'D’après l’Agence internationale pour les énergies renouvelables, l’éolien ajoute lui aussi 113 gigawatts. Toutes filières renouvelables confondues, le parc mondial a progressé de 15,1 % en un an.',
    'Ces chiffres décrivent la puissance des installations. Pour connaître la quantité d’électricité effectivement produite, il faudrait aussi savoir pendant combien de temps elles ont fonctionné et à quelle puissance.',
  ],
  [
    'NASA · Webb’s First Deep Field',
    '2022-07-12',
    'https://science.nasa.gov/learning-resources/science-for-everyone/webbs-first-deep-field/',
    'Il a fallu 12,5 heures de pose à la caméra infrarouge du télescope James-Webb pour réaliser son premier champ profond. Des milliers de galaxies se partagent cette petite portion du ciel.',
    'Certains des points les plus brillants sont bien plus proches. Les étoiles entourées de grandes aigrettes appartiennent à notre propre galaxie. La forme de ces rayons tient à la construction du miroir du télescope.',
    'Les arcs lumineux, eux, ont une autre origine. La masse de l’amas situé au premier plan dévie les rayons venus de galaxies plus lointaines. Ce phénomène de lentille gravitationnelle agrandit leur image tout en la déformant.',
  ],
  [
    'Nations unies · Accord BBNJ',
    '2026-01-17',
    'https://www.un.org/bbnjagreement/fr',
    'Adopté le 19 juin 2023, le traité sur la biodiversité marine au-delà des juridictions nationales est entré en vigueur le 17 janvier 2026.',
    'L’accord prévoit notamment un cadre commun pour créer des aires marines protégées dans ces espaces. Il organise également l’évaluation des effets que certaines activités pourraient avoir sur le milieu marin.',
    'Les ressources génétiques marines sont un autre volet du texte. Il aborde la question du partage des avantages liés à leur utilisation et celle des moyens scientifiques dont disposent les pays.',
  ],
  [
    'UNESCO · Comité du patrimoine mondial',
    '2024-08-01',
    'https://www.unesco.org/fr/articles/patrimoine-mondial-de-lunesco-26-nouveaux-sites-inscrits',
    'En 2024, le Comité du patrimoine mondial a ajouté 26 biens à sa liste. Deux extensions de sites existants, jugées majeures, figurent dans ce total.',
    'Cinq inscriptions concernent le continent africain. En Afrique du Sud, deux portent sur les lieux de mémoire de Nelson Mandela et des traces d’occupation humaine du Pléistocène.',
    'La Cour royale de Tiébélé au Burkina Faso, les hauts plateaux en Éthiopie et la ville historique de Gedi au Kenya complètent cette sélection africaine.',
  ],
] satisfies [string, string, string, ...string[]][]
const sources: Source[] = notes.map(([title, date, url, ...lines]) => ({
  title,
  date,
  url,
  text: lines.join('\n'),
  origin: 'Synthèse d’archive',
}))
function story(
  section: string,
  photo: Article['photo'],
  title: string,
  ...refs: number[]
): Article {
  return {
    section,
    photo,
    title,
    kind: 'Archive',
    saved: false,
    hidden: false,
    width: 'auto',
    paragraphs: refs.flatMap(source =>
      (sources[source]?.text ?? '')
        .split('\n')
        .map(text => ({ text, quote: text, source })),
    ),
  }
}
export const archive = (date: string): Edition =>
  withLinks({
    version: 1,
    name: 'Édition découverte',
    date,
    imported: false,
    brief: '',
    sections: [
      'Monde',
      'Économie',
      'Planète',
      'Sciences',
      'Technologie',
      'Culture',
    ],
    layout: defaultLayout,
    sources,
    overrides: [],
    articles: [
      story(
        'Planète',
        'ice',
        'Les glaciers du monde ont perdu 450 milliards de tonnes de glace en 2024',
        0,
        1,
      ),
      story(
        'Technologie',
        'europe',
        'Le règlement européen sur l’intelligence artificielle entre en vigueur',
        2,
      ),
      story(
        'Économie',
        'wind',
        'Le solaire porte la croissance record des énergies renouvelables',
        3,
      ),
      story(
        'Sciences',
        'space',
        'Dans le premier champ profond de James-Webb, des milliers de galaxies',
        4,
      ),
      story('Monde', 'sea', 'Le traité sur la haute mer entre en vigueur', 5),
      story(
        'Culture',
        'heritage',
        'Les cinq sites africains entrés au patrimoine mondial en 2024',
        6,
      ),
    ],
  })

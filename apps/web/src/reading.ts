import { Equal } from 'effect'

import { archive } from './archive'
import type { Article, Edition } from './domain'
import { bundled } from './languages'

type Reading = readonly [title: string, ...paragraphs: string[]]
// Display translations of the six supplied reading notes. Evidence remains
// in the original language, including after an export or a change of layout.
const notes: Readonly<Record<string, readonly Reading[]>> = {
  en: [
    [
      'The world’s glaciers lost 450 billion tonnes of ice in 2024',
      'For the third year in a row, all 19 glacier regions monitored worldwide lost ice, according to the World Meteorological Organization.',
      'The loss reached 450 billion tonnes in the 2024 hydrological year alone. It was the fourth largest annual loss since observations began. These figures exclude the ice sheets of Greenland and Antarctica.',
      'Cumulative losses since 1975 exceed 9 000 billion tonnes. The effects extend beyond the mountains. Snow and ice feed rivers that communities downstream depend on.',
      'To understand the trend, an international team combined field measurements with satellite observations from 2000 to 2023. The study, published in Nature, covers a different period from the WMO’s annual assessment.',
    ],
    [
      'The European Union’s AI Act enters into force',
      'The European regulation on artificial intelligence came into force on 1 August 2024. The obligations vary according to the risk of each use.',
      'A spam filter and a tool for screening job applications fall into different categories. For the latter, the European Commission lists data quality and human oversight among the requirements.',
      'Transparency also matters in everyday interactions. People should know when they are talking to a machine.',
    ],
    [
      'Solar power drives record growth in renewable energy',
      'Solar power alone accounted for 452 gigawatts of the 585 gigawatts of renewable electricity capacity added worldwide in 2024.',
      'Wind power added another 113 gigawatts, according to the International Renewable Energy Agency. Across all technologies, global renewable capacity grew by 15.1% in a year.',
      'These figures describe installed capacity. Calculating the electricity actually generated would also require knowing how long the plants ran and at what power.',
    ],
    [
      'Thousands of galaxies in the James Webb telescope’s first deep field',
      'The James Webb telescope’s infrared camera needed 12.5 hours of exposure for its first deep field. Thousands of galaxies share this tiny patch of sky.',
      'Some of the brightest points are much closer. The stars surrounded by long spikes belong to our own galaxy. The shape of these rays comes from the design of the telescope’s mirror.',
      'The bright arcs have a different origin. The mass of a foreground cluster bends light from more distant galaxies. This gravitational lensing magnifies and distorts their images.',
    ],
    [
      'High seas treaty enters into force',
      'Adopted on 19 June 2023, the treaty on marine biodiversity beyond national jurisdiction came into force on 17 January 2026.',
      'Among other measures, the agreement sets out a common framework for creating marine protected areas in these waters. It also provides for assessing the potential effects of certain activities on the marine environment.',
      'Marine genetic resources are another part of the text. It addresses sharing the benefits of their use and the scientific resources available to countries.',
    ],
    [
      'The five African sites added to the World Heritage List in 2024',
      'In 2024 the World Heritage Committee added 26 properties to its list. This includes two major extensions to existing sites.',
      'Five entries are on the African continent. Two in South Africa concern places associated with Nelson Mandela and evidence of human occupation in the Pleistocene.',
      'The Royal Court of Tiébélé in Burkina Faso, highlands in Ethiopia and the historic town of Gedi in Kenya complete the African selection.',
    ],
  ],
  es: [
    [
      'Los glaciares del mundo perdieron 450 mil millones de toneladas de hielo en 2024',
      'Por tercer año consecutivo, las 19 regiones glaciares observadas en el mundo perdieron hielo, según la Organización Meteorológica Mundial.',
      'Solo en el año hidrológico 2024, la pérdida alcanzó los 450 mil millones de toneladas. Es la cuarta mayor pérdida anual desde que comenzaron las observaciones. El balance no incluye los mantos de hielo de Groenlandia y la Antártida.',
      'Desde 1975, la pérdida acumulada supera los 9 000 mil millones de toneladas. Las consecuencias se extienden más allá de las cumbres. La nieve y el hielo alimentan ríos de los que dependen las poblaciones situadas aguas abajo.',
      'Para entender la tendencia, un equipo internacional combinó mediciones sobre el terreno con observaciones por satélite de 2000 a 2023. El estudio, publicado en Nature, abarca un periodo distinto al del balance anual de la OMM.',
    ],
    [
      'Entra en vigor el reglamento europeo de inteligencia artificial',
      'El reglamento europeo de inteligencia artificial entró en vigor el 1 de agosto de 2024. Las obligaciones varían según el riesgo de cada uso.',
      'Un filtro de correo no deseado y una herramienta de selección de candidaturas pertenecen a categorías distintas. Para la segunda, la Comisión Europea menciona la calidad de los datos y la supervisión humana entre los requisitos.',
      'La transparencia también afecta a las conversaciones cotidianas. El objetivo es que quien dialogue con una máquina pueda saberlo.',
    ],
    [
      'La energía solar impulsa el crecimiento récord de las renovables',
      'De los 585 gigavatios de capacidad eléctrica renovable añadidos en el mundo en 2024, la energía solar aportó por sí sola 452 gigavatios.',
      'Según la Agencia Internacional de Energías Renovables, la energía eólica añadió otros 113 gigavatios. En conjunto, la capacidad renovable mundial creció un 15,1 % en un año.',
      'Estas cifras describen la potencia instalada. Para conocer la electricidad que se produjo realmente habría que saber también cuánto tiempo funcionaron las instalaciones y a qué potencia.',
    ],
    [
      'Miles de galaxias en el primer campo profundo del James Webb',
      'La cámara infrarroja del telescopio James Webb necesitó 12,5 horas de exposición para captar su primer campo profundo. Miles de galaxias comparten esta pequeña zona del cielo.',
      'Algunos de los puntos más brillantes están mucho más cerca. Las estrellas rodeadas de grandes picos pertenecen a nuestra propia galaxia. La forma de esos rayos se debe al diseño del espejo del telescopio.',
      'Los arcos luminosos tienen otro origen. La masa de un cúmulo situado en primer plano desvía la luz de galaxias más lejanas. Este efecto de lente gravitatoria amplía y deforma su imagen.',
    ],
    [
      'Entra en vigor el tratado de alta mar',
      'Adoptado el 19 de junio de 2023, el tratado sobre la biodiversidad marina fuera de la jurisdicción nacional entró en vigor el 17 de enero de 2026.',
      'El acuerdo prevé un marco común para crear áreas marinas protegidas en estas aguas. También regula la evaluación de los posibles efectos de determinadas actividades en el medio marino.',
      'Otro apartado aborda los recursos genéticos marinos. El texto trata el reparto de los beneficios derivados de su uso y los medios científicos de los que disponen los países.',
    ],
    [
      'Los cinco sitios africanos inscritos en el Patrimonio Mundial en 2024',
      'En 2024, el Comité del Patrimonio Mundial añadió 26 bienes a su lista. El total incluye dos ampliaciones importantes de sitios existentes.',
      'Cinco inscripciones corresponden al continente africano. En Sudáfrica, dos están dedicadas a lugares de memoria de Nelson Mandela y a vestigios de ocupación humana del Pleistoceno.',
      'La Corte Real de Tiébélé en Burkina Faso, las tierras altas de Etiopía y la ciudad histórica de Gedi en Kenia completan la selección africana.',
    ],
  ],
  ar: [
    [
      'الأنهار الجليدية في العالم فقدت 450 مليار طن من الجليد في 2024',
      'للعام الثالث على التوالي، فقدت المناطق الجليدية الـ19 الخاضعة للرصد حول العالم جزءًا من جليدها، وفقًا للمنظمة العالمية للأرصاد الجوية.',
      'بلغت الخسارة في السنة الهيدرولوجية 2024 وحدها 450 مليار طن. وهي رابع أكبر خسارة سنوية منذ بدء الرصد. ولا تشمل الحصيلة الصفائح الجليدية في غرينلاند والقارة القطبية الجنوبية.',
      'منذ عام 1975، تجاوز إجمالي الخسائر 9 000 مليار طن. وتتعدى آثارها قمم الجبال، إذ تغذّي الثلوج والجليد أنهارًا تعتمد عليها مجتمعات تعيش في اتجاه المصب.',
      'لفهم هذا الاتجاه، جمع فريق دولي بين القياسات الميدانية وأرصاد الأقمار الصناعية من 2000 إلى 2023. وتغطّي الدراسة المنشورة في مجلة نيتشر فترة تختلف عن فترة الحصيلة السنوية للمنظمة العالمية للأرصاد الجوية.',
    ],
    [
      'دخول القانون الأوروبي للذكاء الاصطناعي حيّز التنفيذ',
      'دخل القانون الأوروبي للذكاء الاصطناعي حيّز التنفيذ في 1 أغسطس 2024. وتختلف الالتزامات باختلاف درجة المخاطر المرتبطة بكل استخدام.',
      'يختلف تصنيف أداة تصفية البريد المزعج عن تصنيف أداة فرز طلبات التوظيف. وتذكر المفوضية الأوروبية جودة البيانات والإشراف البشري ضمن متطلبات الأداة الثانية.',
      'تشمل الشفافية أيضًا المحادثات اليومية. والهدف أن يعرف الشخص متى كان يحاور آلة.',
    ],
    [
      'الطاقة الشمسية تقود نموًا قياسيًا في مصادر الطاقة المتجددة',
      'من أصل 585 غيغاواط أُضيفت إلى قدرات توليد الكهرباء المتجددة في العالم عام 2024، بلغت حصة الطاقة الشمسية وحدها 452 غيغاواط.',
      'وفقًا للوكالة الدولية للطاقة المتجددة، أضافت طاقة الرياح 113 غيغاواط أخرى. وارتفع إجمالي القدرة المتجددة في العالم بنسبة 15٫1٪ في سنة واحدة.',
      'تعبّر هذه الأرقام عن قدرة المنشآت. ولمعرفة كمية الكهرباء المنتجة فعليًا، ينبغي أيضًا معرفة مدة تشغيلها ومستوى القدرة أثناء التشغيل.',
    ],
    [
      'آلاف المجرات في أول صورة للحقل العميق من تلسكوب جيمس ويب',
      'احتاجت كاميرا الأشعة تحت الحمراء في تلسكوب جيمس ويب إلى تعريض استمر 12٫5 ساعة لالتقاط أول صورة للحقل العميق. وتضم هذه البقعة الصغيرة من السماء آلاف المجرات.',
      'بعض ألمع النقاط أقرب إلينا بكثير. فالنجوم المحاطة بأشعة طويلة تنتمي إلى مجرتنا. ويرجع شكل تلك الأشعة إلى تصميم مرآة التلسكوب.',
      'أما الأقواس المضيئة فلها أصل مختلف. تحني كتلة العنقود الأمامي مسار الضوء القادم من مجرات أبعد. وتُكبّر ظاهرة عدسة الجاذبية هذه صور المجرات وتغيّر شكلها.',
    ],
    [
      'معاهدة أعالي البحار تدخل حيّز التنفيذ',
      'اعتُمدت معاهدة التنوع البيولوجي البحري في المناطق الواقعة خارج نطاق الولاية الوطنية في 19 يونيو 2023، ودخلت حيّز التنفيذ في 17 يناير 2026.',
      'ينص الاتفاق على إطار مشترك لإنشاء مناطق بحرية محمية في هذه المياه. وينظّم كذلك تقييم الآثار المحتملة لبعض الأنشطة في البيئة البحرية.',
      'يتناول النص أيضًا الموارد الجينية البحرية وتقاسم المنافع الناتجة عن استخدامها والإمكانات العلمية المتاحة للدول.',
    ],
    [
      'خمسة مواقع أفريقية انضمّت إلى قائمة التراث العالمي عام 2024',
      'أضافت لجنة التراث العالمي 26 موقعًا إلى قائمتها عام 2024. ويشمل هذا العدد توسعتين كبيرتين لموقعين مسجّلين من قبل.',
      'تقع خمسة من المواقع في أفريقيا. وفي جنوب أفريقيا، يرتبط تسجيل موقعين بأماكن تستعيد ذكرى نيلسون مانديلا وآثار الوجود البشري في العصر الجليدي البليستوسيني.',
      'ويكتمل الاختيار الأفريقي بالبلاط الملكي في تيبيلي في بوركينا فاسو، والمرتفعات في إثيوبيا، ومدينة جيدي التاريخية في كينيا.',
    ],
  ],
}
const originalNotes = archive('2026-01-21').articles
export function withoutVersions(article: Article): Article {
  const { versions: _versions, ...base } = article
  return base
}

// Drafts stay in this tab, scoped to one edition. A new article has no id
// yet. An existing article can have separate edits in each reading version.
export function sameDraft(a: Article, b: Article) {
  return a.id === b.id && (a.id === undefined || a.language === b.language)
}

export function resumeDraft(
  fresh: Article,
  drafts: readonly Article[],
  e: Edition,
) {
  const saved = drafts.find(draft => sameDraft(draft, fresh))
  if (!saved) return fresh
  return {
    ...saved,
    section: e.sections.includes(saved.section) ? saved.section : fresh.section,
    // Both can be changed outside the editor while the draft is open.
    saved: fresh.saved,
    hidden: fresh.hidden,
  }
}
export function articleLanguages(article: Article, fallback?: string) {
  if (article.kind === 'Archive')
    return bundled.filter(
      code => code === 'fr' || readingArticle(article, code).language === code,
    )
  const primary = article.language ?? fallback
  return [
    ...(primary ? [primary] : []),
    ...(article.versions ?? []).map(item => item.language),
  ]
}

// Only offer languages in which every visible article can actually be read.
export function editionLanguages(e: Edition, sample = false) {
  const stories = e.articles.filter(
    a => !a.hidden && (a.kind === 'Archive') === sample,
  )
  const [first, ...others] = stories.map(a => articleLanguages(a, e.language))
  return first?.filter(code => others.every(list => list.includes(code))) ?? []
}
export function readingArticle(article: Article, language: string): Article {
  const version = article.versions?.find(item => item.language === language)
  if (version) {
    return {
      ...withoutVersions(article),
      language,
      title: version.title,
      kind: version.edited ? 'Modification personnelle' : 'Traduction IA',
      paragraphs: article.paragraphs.map((p, i) => ({
        ...p,
        text: version.texts[i]!,
      })),
    }
  }
  if (article.kind !== 'Archive' || !Object.hasOwn(notes, language))
    return article
  const index = originalNotes.findIndex(a => a.title === article.title)
  const original = originalNotes[index]
  const translation = notes[language]?.[index]
  // An import or an edit may have retained a headline but changed the copy.
  if (
    !original ||
    !translation ||
    article.paragraphs.length !== original.paragraphs.length ||
    article.paragraphs.some(
      (p, i) => p.text !== original.paragraphs[i]?.text || p.quote !== p.text,
    )
  )
    return article
  return {
    ...article,
    language,
    title: translation[0],
    paragraphs: article.paragraphs.map((p, i) => ({
      ...p,
      text: translation[i + 1] ?? p.text,
    })),
  }
}

// Keep a translation reversible until the reader changes its text.
// The stored original also keeps the exact quotes and its original language.
export function editedArticle(
  original: Article | undefined,
  draft: Article,
): Article {
  if (original) {
    const shown = readingArticle(original, draft.language ?? 'fr')
    if (
      draft.title === shown.title &&
      Equal.equals(draft.paragraphs, shown.paragraphs)
    )
      return {
        ...original,
        section: draft.section,
        photo: draft.photo,
        width: draft.width,
      }
    if (original.versions?.some(v => v.language === draft.language)) {
      return {
        ...original,
        section: draft.section,
        photo: draft.photo,
        width: draft.width,
        versions: original.versions.map(v =>
          v.language !== draft.language
            ? v
            : {
                ...v,
                title: draft.title,
                texts: draft.paragraphs.map(p => p.text),
                edited: true,
              },
        ),
      }
    }
  }
  return { ...withoutVersions(draft), kind: 'Modification personnelle' }
}

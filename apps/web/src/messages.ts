// Interface copy only. Editorial text and source excerpts never go through
// this table. Each row gives the English, Spanish and Arabic versions.
export const sectionOrderCaptions = {
  'Faites glisser les rubriques pour changer l’ordre du menu.': [
    'Drag sections to change their order in the menu.',
    'Arrastra las secciones para cambiar su orden en el menú.',
    'اسحب الأقسام لتغيير ترتيبها في القائمة.',
  ],
  'Choisissez sa place ou resélectionnez-la pour annuler.': [
    'Choose a position or select the same section to cancel.',
    'Elige un lugar o pulsa la misma sección para cancelar.',
    'اختر موضعًا أو حدّد القسم نفسه للإلغاء.',
  ],
  'Au clavier, appuyez sur Espace, déplacez la rubrique avec les flèches et validez avec Entrée. Échap annule.':
    [
      'Press Space, move the section with the arrow keys and press Enter to confirm. Escape cancels.',
      'Pulsa Espacio, mueve la sección con las flechas y confirma con Intro. Esc cancela el movimiento.',
      'اضغط على مفتاح المسافة ثم حرّك القسم بالأسهم واضغط على مفتاح الإدخال للتأكيد. للإلغاء اضغط على مفتاح الهروب.',
    ],
  'Déplacer la rubrique « {0} »': [
    'Move section “{0}”',
    'Mover la sección «{0}»',
    'نقل قسم «{0}»',
  ],
  'Position {0} sur {1}': [
    'Position {0} of {1}',
    'Posición {0} de {1}',
    'الموضع {0} من {1}',
  ],
} as const

export const captions: Readonly<
  Record<string, readonly [string, string, string]>
> = {
  'La une · theglobalcanvas.news': [
    'Front page · theglobalcanvas.news',
    'Portada · theglobalcanvas.news',
    'الصفحة الأولى · theglobalcanvas.news',
  ],
  Langue: ['Language', 'Idioma', 'اللغة'],
  Fermer: ['Close', 'Cerrar', 'إغلاق'],
  'Commande indisponible. Rechargez la page.': [
    'Control unavailable. Reload the page.',
    'Control no disponible. Vuelve a cargar la página.',
    'عنصر التحكم غير متاح. أعد تحميل الصفحة.',
  ],
  'Tableau de bord': ['Dashboard', 'Panel', 'لوحة التحكم'],
  'Votre première édition': [
    'Your first edition',
    'Tu primera edición',
    'نسختك الأولى',
  ],
  'Ce site compose votre journal dans votre navigateur, à partir des sources et avec le modèle que vous choisissez. Chaque paragraphe renvoie à un extrait de sa source.':
    [
      'This site composes your newspaper in your browser, from the sources and with the model you choose. Each paragraph points to an excerpt of its source.',
      'Este sitio compone tu diario en tu navegador, a partir de las fuentes y con el modelo que elijas. Cada párrafo remite a un extracto de su fuente.',
      'يؤلّف هذا الموقع صحيفتك في متصفحك، من المصادر التي تختارها وبالنموذج الذي تختاره. تحيل كل فقرة إلى مقتطف من مصدرها.',
    ],
  'L’édition chargée en donne un exemple, à lire sans clé ni compte.': [
    'The edition loaded is an example, to read without a key or an account.',
    'La edición cargada es un ejemplo, que se lee sin clave ni cuenta.',
    'النسخة المحمّلة مثال يُقرأ بلا مفتاح ولا حساب.',
  ],
  'Choisissez vos sujets et vos sources, puis relisez les articles avant de les ajouter à la une.':
    [
      'Choose your topics and sources, then review the articles before adding them to the front page.',
      'Elige temas y fuentes y revisa los artículos antes de añadirlos a la portada.',
      'اختر مواضيعك ومصادرك، ثم راجع المقالات قبل إضافتها إلى الصفحة الأولى.',
    ],
  'Composer une édition': [
    'Create an edition',
    'Crear una edición',
    'إعداد نسخة',
  ],
  'Ouvrir une édition': ['Open an edition', 'Abrir una edición', 'فتح نسخة'],
  'Faire tourner le globe': [
    'Rotate the globe',
    'Girar el globo',
    'تدوير الكرة الأرضية',
  ],
  'Faites glisser le globe ou utilisez les flèches du clavier.': [
    'Drag the globe or use the arrow keys.',
    'Arrastra el globo o usa las flechas del teclado.',
    'اسحب الكرة الأرضية أو استخدم مفاتيح الأسهم.',
  ],
  'Rechercher une langue': [
    'Search for a language',
    'Buscar un idioma',
    'ابحث عن لغة',
  ],
  'Ajouter une langue (facultatif)': [
    'Add a language (optional)',
    'Añadir un idioma (opcional)',
    'إضافة لغة (اختياري)',
  ],
  'Le modèle traduira et vérifiera chaque article dans les langues ajoutées. Jusqu’à {0} demandes supplémentaires.':
    [
      'The model will translate and review each article in the added languages. Up to {0} additional requests.',
      'El modelo traducirá y revisará cada artículo en los idiomas añadidos. Hasta {0} solicitudes adicionales.',
      'سيترجم النموذج كل مقال ويراجعه باللغات المضافة. سيُرسَل ما يصل إلى {0} طلبات إضافية.',
    ],
  'Traduction et relecture · {0} ({1}/{2})': [
    'Translating and reviewing · {0} ({1}/{2})',
    'Traducción y revisión · {0} ({1}/{2})',
    'الترجمة والمراجعة · {0} ({1}/{2})',
  ],
  'Version indisponible · {0}. Traductions interrompues. Seules les versions complètes sont proposées.':
    [
      'Version unavailable · {0}. Translation stopped. Only complete versions are available.',
      'Versión no disponible · {0}. Se han detenido las traducciones. Solo se ofrecen las versiones completas.',
      'نسخة غير متاحة · {0}. توقفت الترجمة. لا تتوفر إلا النسخ الكاملة.',
    ],
  'Vous modifiez cette traduction. Les citations sont communes à toutes les langues.':
    [
      'You are editing this translation. All languages share the same quotations.',
      'Estás editando esta traducción. Las citas son las mismas en todos los idiomas.',
      'تعدّل هذه الترجمة. الاقتباسات مشتركة بين جميع اللغات.',
    ],
  'Modifier le texte original ou ses citations retirera les traductions de cet article.':
    [
      'Editing the original text or its quotations will remove the translations of this article.',
      'Al modificar el texto original o sus citas se eliminarán las traducciones de este artículo.',
      'تعديل النص الأصلي أو اقتباساته سيحذف ترجمات هذا المقال.',
    ],
  'Les références de cette traduction doivent rester identiques à celles du texte original.':
    [
      'The references in this translation must match those in the original.',
      'Las referencias de la traducción deben coincidir con las del original.',
      'يجب أن تتطابق مراجع الترجمة مع مراجع النص الأصلي.',
    ],
  'Mode clair': ['Light mode', 'Modo claro', 'الوضع الفاتح'],
  'Mode sombre': ['Dark mode', 'Modo oscuro', 'الوضع الداكن'],
  Paramètres: ['Settings', 'Ajustes', 'الإعدادات'],
  'Nouvelle édition': ['New edition', 'Nueva edición', 'نسخة جديدة'],
  'Mes éditions': ['My editions', 'Mis ediciones', 'نسخي'],
  'Suspendre les animations': [
    'Pause animations',
    'Pausar animaciones',
    'إيقاف الحركة مؤقتًا',
  ],
  'Code source': ['Source code', 'Código fuente', 'الشيفرة المصدرية'],
  Archive: ['Archive', 'Archivo', 'أرشيف'],
  'Mon journal': ['My paper', 'Mi diario', 'صحيفتي'],
  Favoris: ['Favorites', 'Favoritos', 'المفضلة'],
  'Édition importée · ': [
    'Imported edition · ',
    'Edición importada · ',
    'نسخة مستوردة · ',
  ],
  'Masquer les rubriques': [
    'Hide sections',
    'Ocultar secciones',
    'إخفاء الأقسام',
  ],
  'Afficher les rubriques': [
    'Show sections',
    'Mostrar secciones',
    'عرض الأقسام',
  ],
  Rubriques: ['Sections', 'Secciones', 'الأقسام'],
  'La une': ['Front page', 'Portada', 'الصفحة الأولى'],
  'Fil d’Ariane': ['Breadcrumb', 'Ruta de navegación', 'مسار التنقل'],
  Rechercher: ['Search', 'Buscar', 'بحث'],
  'Sources et méthode': [
    'Sources and method',
    'Fuentes y método',
    'المصادر والمنهجية',
  ],
  'Revoir l’introduction': [
    'Replay introduction',
    'Volver a ver la introducción',
    'إعادة عرض المقدمة',
  ],
  'Passer l’introduction': [
    'Skip introduction',
    'Saltar la introducción',
    'تخطّي المقدمة',
  ],
  'Activer les animations': [
    'Enable animations',
    'Activar animaciones',
    'تفعيل الحركة',
  ],
  'Retirer des favoris · {0}': [
    'Remove from favorites · {0}',
    'Quitar de favoritos · {0}',
    'إزالة من المفضلة · {0}',
  ],
  'Ajouter aux favoris · {0}': [
    'Add to favorites · {0}',
    'Añadir a favoritos · {0}',
    'إضافة إلى المفضلة · {0}',
  ],
  'Les agents IA peuvent se tromper. Gardez un esprit critique et consultez les sources originales.':
    [
      'AI agents can make mistakes. Read critically and check the original sources.',
      'Los agentes de IA pueden equivocarse. Lee con sentido crítico y consulta las fuentes originales.',
      'قد تخطئ أنظمة الذكاء الاصطناعي. اقرأ بعين ناقدة وراجع المصادر الأصلية.',
    ],
  'Lire · {0}': ['Read · {0}', 'Leer · {0}', 'اقرأ · {0}'],
  'Comment ça marche ?': [
    'How does it work?',
    '¿Cómo funciona?',
    'كيف تعمل الصحيفة؟',
  ],
  'Fichier importé. Les textes et les sources ont pu être modifiés. Vérifiez-les avant de vous y fier.':
    [
      'Imported file. The text and sources may have been changed. Check them before relying on them.',
      'Archivo importado. Los textos y las fuentes pueden haber cambiado. Compruébalos antes de confiar en ellos.',
      'ملف مستورد. قد تكون النصوص والمصادر معدّلة. تحقّق منها قبل الاعتماد عليها.',
    ],
  'Retour à la une': [
    'Back to front page',
    'Volver a la portada',
    'العودة إلى الصفحة الأولى',
  ],
  'Aucun favori pour le moment': [
    'No favorites yet',
    'Aún no tienes favoritos',
    'لا توجد مقالات في المفضلة بعد',
  ],
  'Aucun article à afficher': [
    'No articles to show',
    'No hay artículos que mostrar',
    'لا توجد مقالات للعرض',
  ],
  'Ajoutez un article à vos favoris avec le marque-page.': [
    'Use the bookmark icon to save articles to your favorites.',
    'Usa el marcador para añadir artículos a tus favoritos.',
    'استخدم رمز الإشارة المرجعية لإضافة المقالات إلى المفضلة.',
  ],
  'Composez cette rubrique avec vos sources ou déplacez des articles depuis Mise en page.':
    [
      'Use your sources to fill this section or move articles here under Layout.',
      'Crea esta sección con tus fuentes o mueve artículos desde Diseño.',
      'أنشئ مقالات لهذا القسم من مصادرك أو انقل إليه مقالات من صفحة التصميم.',
    ],
  'Composer cette rubrique': [
    'Compose this section',
    'Crear esta sección',
    'إعداد هذا القسم',
  ],
  'Fichier importé · ': [
    'Imported file · ',
    'Archivo importado · ',
    'ملف مستورد · ',
  ],
  'Photo d’illustration · ': [
    'Illustrative photo · ',
    'Imagen ilustrativa · ',
    'صورة توضيحية · ',
  ],
  Crédits: ['Credits', 'Créditos', 'حقوق الصور'],
  'Synthèse d’archive': [
    'Archive summary',
    'Resumen de archivo',
    'ملخص من الأرشيف',
  ],
  'Note de lecture': ['Reading note', 'Nota de lectura', 'ملاحظات القراءة'],
  'Voir l’extrait': ['View excerpt', 'Ver extracto', 'عرض المقتطف'],
  'Sources et références': [
    'Sources and references',
    'Fuentes y referencias',
    'المصادر والمراجع',
  ],
  'Texte utilisé': ['Text used', 'Texto utilizado', 'النص المستخدم'],
  Modifier: ['Edit', 'Editar', 'تعديل'],
  'Retour à la recherche': [
    'Back to search',
    'Volver a la búsqueda',
    'العودة إلى البحث',
  ],
  'Retour au journal': [
    'Back to the paper',
    'Volver al diario',
    'العودة إلى الصحيفة',
  ],
  'Vous n’avez pas encore d’édition. Composez votre journal ou importez une édition enregistrée sur votre appareil.':
    [
      'You have no editions yet. Create your paper or import an edition saved on your device.',
      'Todavía no tienes ediciones. Crea tu diario o importa una edición guardada en tu dispositivo.',
      'ليس لديك أي نسخة بعد. أنشئ صحيفتك أو استورد نسخة محفوظة على جهازك.',
    ],
  'Vos éditions sont enregistrées dans ce navigateur. Exportez-les avant de changer d’appareil ou d’effacer les données du site.':
    [
      'Your editions are saved in this browser. Export them before switching devices or clearing site data.',
      'Tus ediciones se guardan en este navegador. Expórtalas antes de cambiar de dispositivo o borrar los datos del sitio.',
      'تُحفظ نسخك في هذا المتصفح. صدّرها قبل تغيير جهازك أو مسح بيانات الموقع.',
    ],
  ' · Importée': [' · Imported', ' · Importada', ' · مستوردة'],
  'Nom de l’édition ouverte': [
    'Current edition name',
    'Nombre de la edición abierta',
    'اسم النسخة الحالية',
  ],
  Renommer: ['Rename', 'Cambiar nombre', 'إعادة التسمية'],
  Dupliquer: ['Duplicate', 'Duplicar', 'إنشاء نسخة مطابقة'],
  'Copie · {0}': ['Copy · {0}', 'Copia · {0}', 'نسخة مكررة · {0}'],
  'Édition vierge': ['Blank edition', 'Edición en blanco', 'نسخة فارغة'],
  'Ajouter l’édition découverte': [
    'Add the sample edition',
    'Añadir la edición de muestra',
    'إضافة النسخة التجريبية',
  ],
  'Transférer une édition': [
    'Transfer an edition',
    'Transferir una edición',
    'نقل نسخة',
  ],
  'Le fichier JSON contient les articles, les sources et leurs textes, le thème demandé, vos favoris et la mise en page. Il ne contient pas la clé API. Importer crée une copie.':
    [
      'The JSON file contains articles, sources and their text, your topic, favorites and layout. It excludes your API key. Importing creates a copy.',
      'El archivo JSON incluye artículos, fuentes y textos, tema, favoritos y diseño. No incluye la clave de API. Al importarlo se crea una copia.',
      'يتضمن ملف JSON المقالات والمصادر ونصوصها والموضوع والمفضلة والتصميم. لا يتضمن مفتاح API. ينشئ الاستيراد نسخة جديدة.',
    ],
  'Exporter en JSON': [
    'Export as JSON',
    'Exportar en JSON',
    'تصدير بصيغة JSON',
  ],
  'Importer un fichier': [
    'Import a file',
    'Importar un archivo',
    'استيراد ملف',
  ],
  'Supprimer l’édition ouverte': [
    'Delete current edition',
    'Eliminar la edición abierta',
    'حذف النسخة الحالية',
  ],
  'Rechercher dans cette édition': [
    'Search this edition',
    'Buscar en esta edición',
    'البحث في هذه النسخة',
  ],
  'Un titre, une rubrique, un mot…': [
    'A title, section or word…',
    'Un título, una sección, una palabra…',
    'عنوان أو قسم أو كلمة…',
  ],
  'Aucun résultat': ['No results', 'Sin resultados', 'لا توجد نتائج'],
  '{0} résultat': ['{0} result', '{0} resultado', 'عدد النتائج {0}'],
  '{0} résultats': ['{0} results', '{0} resultados', 'عدد النتائج {0}'],
  'Cette adresse ne correspond à aucune page de l’édition ouverte. Un article ou une rubrique a pu être supprimé ou appartenir à une autre édition.':
    [
      'This page is missing from the current edition. The article or section may have been deleted or belong to another edition.',
      'Esta página no existe en la edición abierta. El artículo o la sección pueden haberse eliminado o pertenecer a otra edición.',
      'لا توجد صفحة بهذا العنوان في النسخة الحالية. ربما حُذف المقال أو القسم، أو أنه ضمن نسخة أخرى.',
    ],
  'Choisir une édition': [
    'Choose an edition',
    'Elegir una edición',
    'اختر نسخة',
  ],
  'Supprimer définitivement « {0} » et ses articles de cet appareil ?': [
    'Permanently delete “{0}” and its articles from this device?',
    '¿Eliminar definitivamente «{0}» y sus artículos de este dispositivo?',
    'هل تريد حذف «{0}» ومقالاتها نهائيًا من هذا الجهاز؟',
  ],
  Annuler: ['Cancel', 'Cancelar', 'إلغاء'],
  'Reprendre la relecture': [
    'Resume review',
    'Continuar la revisión',
    'متابعة المراجعة',
  ],
  'La copie en {0} est prête. Vous pouvez reprendre la relecture sans solliciter votre modèle.':
    [
      'Your copy in {0} is ready. You can resume the review without another request to your model.',
      'La copia en {0} está lista. Puedes continuar la revisión sin volver a consultar el modelo.',
      'النسخة باللغة {0} جاهزة. يمكنك متابعة المراجعة دون إرسال طلب آخر إلى نموذجك.',
    ],
  'Archives de cette édition': [
    'Archives of this edition',
    'Archivos de esta edición',
    'أرشيف هذه النسخة',
  ],
  'Supprimer définitivement': [
    'Delete permanently',
    'Eliminar definitivamente',
    'حذف نهائي',
  ],
  'Un journal sur votre appareil': [
    'A paper on your device',
    'Un diario en tu dispositivo',
    'صحيفة على جهازك',
  ],
  'La sélection découverte réunit des synthèses d’archives datées. Les images sont illustratives. Pour lire de nouvelles informations, choisissez vos flux ou ajoutez vos propres documents dans « Nouvelle édition ».':
    [
      'The sample edition contains dated archive summaries and illustrative images. To read new stories, choose feeds or add your own documents under New edition.',
      'La edición de muestra reúne resúmenes de archivo con fecha e imágenes ilustrativas. Para leer noticias nuevas, elige canales o añade documentos en Nueva edición.',
      'تحتوي النسخة التجريبية على ملخصات مؤرخة من الأرشيف وصور توضيحية. لقراءة أخبار جديدة، اختر خلاصات أو أضف مستنداتك في «نسخة جديدة».',
    ],
  'Des références consultables': [
    'Check the references',
    'Referencias consultables',
    'مراجع يمكنك مراجعتها',
  ],
  'Les agents sélectionnent des sujets, composent des articles puis effectuent une relecture avec le même modèle. Le navigateur relie chaque paragraphe à un extrait du document chargé. Ouvrez la référence sous le paragraphe pour les comparer.':
    [
      'The same model selects topics, composes articles and reviews the results. The browser links each paragraph to a passage in a loaded document. Open the reference under the paragraph to compare them.',
      'El mismo modelo selecciona los temas, redacta los artículos y revisa el resultado. El navegador vincula cada párrafo con un extracto del documento cargado. Abre la referencia bajo el párrafo para compararlos.',
      'يختار النموذج نفسه المواضيع ويكتب المقالات ويراجعها. يربط المتصفح كل فقرة بمقتطف من مستند مُحمّل. افتح المرجع أسفل الفقرة للمقارنة.',
    ],
  'Un extrait peut être incomplet, erroné ou sorti de son contexte. Les textes collés et les fichiers importés sont déclaratifs. Aucune vérification indépendante de leur authenticité n’est effectuée. Consultez plusieurs sources avant de partager une information.':
    [
      'An excerpt can be incomplete, wrong or out of context. Pasted text and imported files are supplied by the reader. Their authenticity is not checked independently. Consult several sources before sharing information.',
      'Un extracto puede ser incompleto, erróneo o estar fuera de contexto. El lector aporta los textos pegados y los archivos importados. No se verifica su autenticidad de forma independiente. Consulta varias fuentes antes de compartir información.',
      'قد يكون المقتطف ناقصًا أو خاطئًا أو خارج سياقه. يقدّم القارئ النصوص الملصقة والملفات المستوردة ولا يجري التحقق من صحتها بشكل مستقل. راجع عدة مصادر قبل نشر أي معلومة.',
    ],
  Confidentialité: ['Privacy', 'Privacidad', 'الخصوصية'],
  'Le journal est conservé sans chiffrement dans le stockage de ce navigateur. Les services de collecte et de génération sont contactés à votre demande. Une API distante reçoit les documents sélectionnés et votre consigne. Les liens de référence ouvrent les sites d’origine.':
    [
      'This browser stores your paper without encryption. Feeds and models are contacted at your request. A remote API receives selected documents and your instructions. Reference links open the original sites.',
      'El diario se guarda sin cifrar en este navegador. Solo se contacta con los servicios de recopilación y generación cuando lo solicitas. Una API remota recibe los documentos seleccionados y tus instrucciones. Las referencias enlazan con los sitios originales.',
      'يُخزَّن محتوى الصحيفة في هذا المتصفح دون تشفير. يتصل المتصفح بخدمات الجمع والتوليد بناءً على طلبك. تتلقى الخدمة البعيدة المستندات المختارة وتعليماتك. تفتح روابط المراجع المواقع الأصلية.',
    ],
  'Le site compte ses visites avec Umami, sans cookie. Une seule mesure par visite transmet l’adresse de la page ouverte, le site de provenance, la langue du navigateur et la taille de l’écran. Elle ne contient aucun titre ni texte de votre journal.':
    [
      'The site counts its visits with Umami, without cookies. A single measurement per visit sends the address of the page you opened, the site you came from, the browser language and the screen size. It contains no title or text from your paper.',
      'El sitio cuenta sus visitas con Umami, sin cookies. Una sola medición por visita envía la dirección de la página abierta, el sitio de procedencia, el idioma del navegador y el tamaño de la pantalla. No contiene ningún título ni texto de tu diario.',
      'يحصي الموقع زياراته باستخدام Umami دون ملفات تعريف الارتباط. يُرسَل قياس واحد لكل زيارة يتضمن عنوان الصفحة المفتوحة والموقع الذي أتيت منه ولغة المتصفح وحجم الشاشة، ولا يتضمن أي عنوان أو نص من صحيفتك.',
    ],
  'Crédits des illustrations et des polices': [
    'Image and font credits',
    'Créditos de imágenes y tipografías',
    'حقوق الصور والخطوط',
  ],
  'Conçu et développé par': [
    'Designed and developed by',
    'Diseñado y desarrollado por',
    'من تصميم وتطوير',
  ],
  'Page introuvable': [
    'Page not found',
    'Página no encontrada',
    'الصفحة غير موجودة',
  ],
  'Supprimer l’édition': ['Delete edition', 'Eliminar edición', 'حذف النسخة'],
  'Relire la sélection': [
    'Review selection',
    'Revisar la selección',
    'مراجعة الاختيار',
  ],
  'Choisir les sources': ['Choose sources', 'Elegir fuentes', 'اختيار المصادر'],
  Lecture: ['Reading', 'Lectura', 'القراءة'],
  'Éditer l’article': ['Edit article', 'Editar artículo', 'تعديل المقال'],
  Recherche: ['Search', 'Búsqueda', 'البحث'],
  Sources: ['Sources', 'Fuentes', 'المصادر'],
  'Mise en page': ['Layout', 'Diseño', 'التصميم'],
  'Édition et réglages': [
    'Editions and settings',
    'Ediciones y ajustes',
    'النسخ والإعدادات',
  ],
  'Vous pouvez arrêter sans modifier le journal.': [
    'You can stop without changing the paper.',
    'Puedes detener el proceso sin modificar el diario.',
    'يمكنك التوقف دون تعديل الصحيفة.',
  ],
  Arrêter: ['Stop', 'Detener', 'إيقاف'],
  Aperçu: ['Preview', 'Vista previa', 'معاينة'],
  'Masquer l’aperçu': [
    'Hide preview',
    'Ocultar vista previa',
    'إخفاء المعاينة',
  ],
  'Aperçu de la page': [
    'Preview page',
    'Vista previa de la página',
    'معاينة الصفحة',
  ],
  'Voir le journal': ['View paper', 'Ver el diario', 'عرض الصحيفة'],
  ' Chiffres du texte': [
    ' Figures in the text',
    ' Cifras del texto',
    ' أرقام من النص',
  ],
  'Même unité, périodes ou périmètres parfois différents. Les valeurs ne s’additionnent pas.':
    [
      'These figures use the same unit but may refer to different periods or scopes. Do not add them together.',
      'Las cifras usan la misma unidad, pero pueden corresponder a periodos o ámbitos distintos. No deben sumarse.',
      'الوحدة واحدة وقد تختلف الفترات أو النطاقات. لا تُجمع هذه القيم.',
    ],
  'L’édition en données': [
    'The edition in data',
    'La edición en datos',
    'النسخة بالأرقام',
  ],
  'Articles par rubrique': [
    'Articles by section',
    'Artículos por sección',
    'المقالات حسب القسم',
  ],
  '{0} article visible dans votre édition.': [
    '{0} visible article in your edition.',
    '{0} artículo visible en tu edición.',
    'عدد المقالات الظاهرة في نسختك {0}.',
  ],
  '{0} articles visibles dans votre édition.': [
    '{0} visible articles in your edition.',
    '{0} artículos visibles en tu edición.',
    'عدد المقالات الظاهرة في نسختك {0}.',
  ],
  'Lieux cités': ['Places mentioned', 'Lugares mencionados', 'الأماكن المذكورة'],
  'Mentions repérées dans les textes, sans localisation des événements. Liste de lieux non exhaustive. Fond Natural Earth.':
    [
      'Places mentioned in the text, not the locations of events. The list is incomplete. Base map by Natural Earth.',
      'Son menciones en el texto, no ubicaciones de los hechos. La lista es parcial. Mapa base de Natural Earth.',
      'تعرض الخريطة الأماكن المذكورة في النص دون تحديد مواقع الأحداث. القائمة غير شاملة. الخريطة من Natural Earth.',
    ],
  'Avec un service distant, votre thème et les textes sélectionnés quittent cet appareil. Des frais peuvent s’appliquer.':
    [
      'With a remote service, your topic and selected texts leave this device. Charges may apply.',
      'Si usas un servicio remoto, el tema y los textos seleccionados salen de este dispositivo. Puede haber cargos.',
      'عند استخدام خدمة بعيدة، يُرسل الموضوع والنصوص المختارة خارج هذا الجهاز. قد تُطبّق رسوم.',
    ],
  'Adresse complète du service': [
    'Full service address',
    'Dirección completa del servicio',
    'عنوان الخدمة الكامل',
  ],
  'Langue du journal': ['Paper language', 'Idioma del diario', 'لغة الصحيفة'],
  'Composer le journal': [
    'Compose the paper',
    'Crear el diario',
    'إعداد الصحيفة',
  ],
  'Choisissez le service qui lira vos sources et préparera les articles. La lecture de l’édition découverte ne demande aucune configuration.':
    [
      'Choose the service that reads your sources and prepares your articles. The sample edition is ready to read without any setup.',
      'Elige el servicio que leerá las fuentes y preparará los artículos. La edición de muestra se puede leer sin configurar nada.',
      'اختر الخدمة التي ستقرأ مصادرك وتُعِد المقالات. يمكنك قراءة النسخة التجريبية دون إعدادات.',
    ],
  Service: ['Service', 'Servicio', 'الخدمة'],
  'Démarrez {0} sur cet appareil, puis choisissez un modèle installé. Certains modèles peuvent utiliser un service en ligne.':
    [
      'Start {0} on this device and choose an installed model. Some models may use an online service.',
      'Inicia {0} en este dispositivo y elige un modelo instalado. Algunos modelos usan un servicio en línea.',
      'شغّل {0} على هذا الجهاز واختر نموذجًا مثبّتًا. قد تستخدم بعض النماذج خدمة عبر الإنترنت.',
    ],
  'Si le service refuse la connexion, redémarrez Ollama après avoir défini la variable d’environnement ':
    [
      'If the service refuses the connection, restart Ollama after setting the environment variable ',
      'Si el servicio rechaza la conexión, reinicia Ollama después de definir la variable de entorno ',
      'إذا رفضت الخدمة الاتصال، فأعد تشغيل Ollama بعد ضبط متغير البيئة ',
    ],
  'Si le service refuse la connexion, activez « Enable CORS » dans les réglages du serveur de LM Studio, puis désactivez-le quand vous avez terminé. Pour une longue sélection, chargez le modèle avec une longueur de contexte plus grande.':
    [
      'If the service refuses the connection, turn on “Enable CORS” in the LM Studio server settings, then turn it off when you are done. For a long selection, load the model with a larger context length.',
      'Si el servicio rechaza la conexión, activa «Enable CORS» en los ajustes del servidor de LM Studio y desactívalo cuando termines. Para una selección larga, carga el modelo con una longitud de contexto mayor.',
      'إذا رفضت الخدمة الاتصال، ففعّل خيار «Enable CORS» في إعدادات خادم LM Studio ثم عطّله عند الانتهاء. وإذا كانت النصوص المختارة طويلة، فحمّل النموذج بطول سياق أكبر.',
    ],
  'Si votre navigateur demande l’accès au réseau local, acceptez-le pour joindre le service de cet appareil.':
    [
      'If your browser asks for access to the local network, allow it so the page can reach the service on this device.',
      'Si el navegador pide acceso a la red local, acéptalo para poder conectar con el servicio de este dispositivo.',
      'إذا طلب المتصفح الإذن بالوصول إلى الشبكة المحلية، فاسمح به للاتصال بالخدمة على هذا الجهاز.',
    ],
  'Détecter mes modèles': [
    'Find my models',
    'Detectar mis modelos',
    'اكتشاف نماذجي',
  ],
  'Nom du modèle': ['Model name', 'Nombre del modelo', 'اسم النموذج'],
  'Nom indiqué par votre service': [
    'Name given by the service',
    'Nombre indicado por el servicio',
    'الاسم الذي حددته الخدمة',
  ],
  'Modifier l’adresse du service': [
    'Change service address',
    'Cambiar la dirección del servicio',
    'تعديل عنوان الخدمة',
  ],
  'Les demandes seront envoyées à ': [
    'Requests will be sent to ',
    'Las solicitudes se enviarán a ',
    'ستُرسل الطلبات إلى ',
  ],
  'une adresse à renseigner': [
    'an address you specify',
    'una dirección por definir',
    'عنوان تختاره',
  ],
  ' Votre clé est accessible dans ce navigateur. Utilisez une clé dédiée à usage limité, uniquement sur un appareil de confiance.':
    [
      ' Your key is accessible in this browser. Use a dedicated key with limited permissions on a trusted device only.',
      ' La clave es accesible en este navegador. Usa una clave exclusiva con permisos limitados y solo en un dispositivo de confianza.',
      ' يمكن الوصول إلى مفتاحك في هذا المتصفح. استخدم مفتاحًا مخصصًا بصلاحيات محدودة على جهاز موثوق فقط.',
    ],
  'Clé API': ['API key', 'Clave de API', 'مفتاح API'],
  'Clé API (facultative)': [
    'API key (optional)',
    'Clave de API (opcional)',
    'مفتاح API (اختياري)',
  ],
  'Non enregistrée': ['Not saved', 'No se guarda', 'لا يُحفظ'],
  'La clé et les réglages de connexion sont oubliés au rechargement. Changer de service ou d’adresse efface la clé.':
    [
      'Reloading clears the key and connection settings. Changing the service or address clears the key.',
      'Al recargar se borran la clave y la configuración de conexión. Cambiar el servicio o la dirección borra la clave.',
      'تُمسح إعدادات الاتصال والمفتاح عند إعادة تحميل الصفحة. يؤدي تغيير الخدمة أو عنوانها إلى مسح المفتاح.',
    ],
  'Effacer la clé': ['Clear key', 'Borrar clave', 'مسح المفتاح'],
  Animations: ['Animations', 'Animaciones', 'الحركة'],
  'Revenir à la composition': [
    'Back to composition',
    'Volver a la creación',
    'العودة إلى إعداد النسخة',
  ],
  Terminer: ['Done', 'Terminar', 'تم'],
  'Composez un nouveau journal ou ajoutez des articles à l’édition ouverte. Vous pourrez relire le résultat avant de le conserver.':
    [
      'Create a new paper or add articles to the current edition. You can review the result before saving it.',
      'Crea un diario o añade artículos a la edición abierta. Podrás revisar el resultado antes de guardarlo.',
      'أنشئ صحيفة جديدة أو أضف مقالات إلى النسخة الحالية. يمكنك مراجعة النتيجة قبل حفظها.',
    ],
  'Langue de l’édition': [
    'Edition language',
    'Idioma de la edición',
    'لغة النسخة',
  ],
  'Que souhaitez-vous lire ?': [
    'What would you like to read?',
    '¿Qué te gustaría leer?',
    'ماذا ترغب في أن تقرأ؟',
  ],
  'Par exemple, les avancées de la transition énergétique en Europe, expliquées simplement.':
    [
      'For example, a simple explanation of progress in Europe’s energy transition.',
      'Por ejemplo, los avances de la transición energética en Europa explicados de forma sencilla.',
      'مثلًا، شرح مبسّط لتطورات التحول في مجال الطاقة في أوروبا.',
    ],
  'Articles au maximum': [
    'Maximum articles',
    'Máximo de artículos',
    'الحد الأقصى للمقالات',
  ],
  'Longueur maximale': ['Maximum length', 'Extensión máxima', 'الطول الأقصى'],
  'Brève · 2 paragraphes': [
    'Brief · 2 paragraphs',
    'Breve · 2 párrafos',
    'موجز · فقرتان',
  ],
  'Standard · 4 paragraphes': [
    'Standard · 4 paragraphs',
    'Estándar · 4 párrafos',
    'عادي · 4 فقرات',
  ],
  'Long · 8 paragraphes': [
    'Long · 8 paragraphs',
    'Largo · 8 párrafos',
    'مطوّل · 8 فقرات',
  ],
  'Rubriques à alimenter': [
    'Sections to cover',
    'Secciones que incluir',
    'الأقسام المطلوبة',
  ],
  'Le modèle peut proposer moins d’articles si les sources manquent.': [
    'The model may offer fewer articles if there are too few sources.',
    'El modelo puede proponer menos artículos si faltan fuentes.',
    'قد يقترح النموذج مقالات أقل إذا لم تتوفر مصادر كافية.',
  ],
  'Modifier les sources': ['Edit sources', 'Editar fuentes', 'تعديل المصادر'],
  '{0} source sélectionnée': [
    '{0} source selected',
    '{0} fuente seleccionada',
    'عدد المصادر المحددة {0}',
  ],
  '{0} sources sélectionnées': [
    '{0} sources selected',
    '{0} fuentes seleccionadas',
    'عدد المصادر المحددة {0}',
  ],
  'Flux d’actualité, extraits personnels ou archives': [
    'News feeds, your own excerpts or archives',
    'Canales de noticias, extractos personales o archivos',
    'خلاصات إخبارية أو مقتطفات شخصية أو أرشيف',
  ],
  'Modèle de rédaction': [
    'Writing model',
    'Modelo de redacción',
    'نموذج الكتابة',
  ],
  'Configurer le modèle': [
    'Configure model',
    'Configurar el modelo',
    'إعداد النموذج',
  ],
  'Traitement des sources': [
    'Source treatment',
    'Tratamiento de las fuentes',
    'طريقة استخدام المصادر',
  ],
  'Reprendre les phrases originales': [
    'Use original sentences',
    'Usar las frases originales',
    'استخدام الجمل الأصلية',
  ],
  'Traduire les extraits': [
    'Translate excerpts',
    'Traducir los extractos',
    'ترجمة المقتطفات',
  ],
  'Rédiger une synthèse': [
    'Write a summary',
    'Redactar un resumen',
    'كتابة ملخص',
  ],
  'Les agents sélectionnent des extraits et reprennent le titre de la première source dans sa langue d’origine.':
    [
      'Agents select extracts and keep the first source’s headline in its original language.',
      'Los agentes seleccionan extractos y conservan el titular de la primera fuente en su idioma original.',
      'تختار الأنظمة مقتطفات وتحتفظ بعنوان المصدر الأول بلغته الأصلية.',
    ],
  'Votre modèle traduit les titres et les extraits dans la langue choisie. Comparez les traductions aux textes d’origine.':
    [
      'Your model translates headlines and excerpts into the chosen language. Compare translations with the original texts.',
      'Tu modelo traduce los titulares y los extractos al idioma elegido. Compara las traducciones con los originales.',
      'يترجم نموذجك العناوين والمقتطفات إلى اللغة المختارة. قارن الترجمات بالنصوص الأصلية.',
    ],
  'Utilisez des sources dans la langue choisie. Une reformulation peut changer le sens d’un fait.':
    [
      'Use sources in the chosen language. Paraphrasing may change the meaning of a fact.',
      'Usa fuentes en el idioma elegido. Reformular puede alterar el sentido de un hecho.',
      'استخدم مصادر باللغة المختارة. قد تغيّر إعادة الصياغة معنى المعلومة.',
    ],
  'Exiger deux sites par article': [
    'Require two sites per article',
    'Exigir dos sitios por artículo',
    'اشتراط موقعين لكل مقال',
  ],
  'Deux sites peuvent reprendre le même témoignage. Leur indépendance n’est pas garantie.':
    [
      'Two sites may repeat the same account. Their independence is not guaranteed.',
      'Dos sitios pueden repetir el mismo testimonio. Su independencia no está garantizada.',
      'قد ينقل موقعان الشهادة نفسها. لا ضمان لاستقلالهما.',
    ],
  'La sélection, la rédaction et la relecture feront trois demandes à ': [
    'Selection, writing and review will make three requests to ',
    'La selección, la redacción y la revisión enviarán tres solicitudes a ',
    'سيُرسل المتصفح ثلاثة طلبات للاختيار والكتابة والمراجعة إلى ',
  ],
  'un service à configurer': [
    'a service to be configured',
    'un servicio por configurar',
    'خدمة تحتاج إلى إعداد',
  ],
  'Sans sélection, la collecte consulte les flux de Franceinfo, du ministère de l’Économie et de la NASA. Elle envoie au modèle jusqu’à 12 extraits publiés au cours des 7 derniers jours.':
    [
      'With no selection, the browser checks Franceinfo, the French Ministry of the Economy and NASA feeds. It sends the model up to 12 excerpts published in the past 7 days.',
      'Si no seleccionas fuentes, el navegador consulta los canales de Franceinfo, del Ministerio de Economía francés y de la NASA. Envía al modelo hasta 12 extractos publicados en los últimos 7 días.',
      'إذا لم تختر مصادر، يطّلع المتصفح على خلاصات Franceinfo ووزارة الاقتصاد الفرنسية وناسا. ويرسل إلى النموذج ما يصل إلى 12 مقتطفًا نُشرت خلال الأيام السبعة الماضية.',
    ],
  'Collecter et composer': [
    'Collect and compose',
    'Recopilar y crear',
    'جمع المصادر وإعداد النسخة',
  ],
  'Choisissez jusqu’à 15 documents. Seuls leurs titres, dates et textes serviront à composer les articles.':
    [
      'Choose up to 15 documents. Only their titles, dates and texts will be used to compose articles.',
      'Elige hasta 15 documentos. Solo se usarán sus títulos, fechas y textos para redactar los artículos.',
      'اختر حتى 15 مستندًا. ستُستخدم عناوينها وتواريخها ونصوصها فقط لإعداد المقالات.',
    ],
  'Lire un flux d’actualité': [
    'Read a news feed',
    'Leer un canal de noticias',
    'قراءة خلاصة أخبار',
  ],
  'Source en ligne': ['Online source', 'Fuente en línea', 'مصدر عبر الإنترنت'],
  'Autre flux RSS ou Atom': [
    'Other RSS or Atom feed',
    'Otro canal RSS o Atom',
    'خلاصة RSS أو Atom أخرى',
  ],
  'Adresse du flux': ['Feed address', 'Dirección del canal', 'عنوان الخلاصة'],
  'Le navigateur contactera ce site directement pour lire ses titres et extraits. Certains sites bloquent cet accès.':
    [
      'The browser will contact this site directly to read headlines and excerpts. Some sites block this access.',
      'El navegador contactará directamente con el sitio para leer titulares y extractos. Algunos sitios bloquean este acceso.',
      'سيتصل المتصفح بهذا الموقع مباشرة لقراءة العناوين والمقتطفات. تحظر بعض المواقع هذا الوصول.',
    ],
  'Charger les derniers titres': [
    'Load latest headlines',
    'Cargar los últimos titulares',
    'تحميل أحدث العناوين',
  ],
  'Ajouter un texte avec son lien': [
    'Add text and a link',
    'Añadir un texto con su enlace',
    'إضافة نص ورابطه',
  ],
  'Titre original': ['Original title', 'Título original', 'العنوان الأصلي'],
  'Lien de la source': ['Source link', 'Enlace de la fuente', 'رابط المصدر'],
  'Date de publication': [
    'Publication date',
    'Fecha de publicación',
    'تاريخ النشر',
  ],
  'Texte original': ['Original text', 'Texto original', 'النص الأصلي'],
  'Collez un extrait complet et vérifiez sa provenance.': [
    'Paste a complete excerpt and verify its origin.',
    'Pega un extracto completo y comprueba su procedencia.',
    'ألصق مقتطفًا كاملًا وتحقق من مصدره.',
  ],
  'Le lien sert de référence. Le navigateur ne vérifie pas que le texte en provient.':
    [
      'The link is a reference. The browser does not verify that the text comes from it.',
      'El enlace sirve de referencia. El navegador no comprueba que el texto proceda de él.',
      'الرابط مرجع فقط. لا يتحقق المتصفح من أن النص مأخوذ منه.',
    ],
  'Ajouter à ma sélection': [
    'Add to my selection',
    'Añadir a mi selección',
    'إضافة إلى اختياري',
  ],
  'Réutiliser les sources de cette édition': [
    'Reuse this edition’s sources',
    'Reutilizar las fuentes de esta edición',
    'إعادة استخدام مصادر هذه النسخة',
  ],
  'Ces articles résument des pages publiques à la date indiquée : ils ne suivent pas l’actualité.':
    [
      'These articles summarize public pages as of the date shown: they do not follow the news.',
      'Estos artículos resumen páginas públicas a la fecha indicada: no siguen la actualidad.',
      'تلخّص هذه المقالات صفحات عامة كما كانت في التاريخ الموضّح، ولا تتابع الأحداث الحالية.',
    ],
  'Les archives contiennent des notes de lecture et ne décrivent pas nécessairement l’actualité.':
    [
      'Archives contain reading notes and may not reflect current events.',
      'El archivo contiene notas de lectura que no siempre reflejan la actualidad.',
      'يحتوي الأرشيف على ملاحظات قراءة قد لا تعكس الأحداث الحالية.',
    ],
  'Sélection ({0}/15)': [
    'Selection ({0}/15)',
    'Selección ({0}/15)',
    'الاختيار ({0}/15)',
  ],
  'Tout retirer': ['Remove all', 'Quitar todo', 'إزالة الكل'],
  'Retirer · {0}': ['Remove · {0}', 'Quitar · {0}', 'إزالة · {0}'],
  'Articles retenus · {0} sur {1}. Les articles sans références, avec des chiffres sans justification ou refusés à la relecture ont été écartés.':
    [
      'Selected articles · {0} of {1}. Articles without references, with unsupported numbers or rejected during review were excluded.',
      'Artículos seleccionados · {0} de {1}. Se han descartado artículos sin referencias, con cifras sin justificar o rechazados durante la revisión.',
      'المقالات المختارة · {0} من {1}. استُبعدت المقالات التي تفتقر إلى مراجع أو تتضمن أرقامًا بلا سند أو لم تجتز المراجعة.',
    ],
  'La relecture utilise le même modèle.': [
    'The same model performs the review.',
    'El mismo modelo realiza la revisión.',
    'يتولّى النموذج نفسه المراجعة.',
  ],
  'Conserver cet article': [
    'Keep this article',
    'Conservar este artículo',
    'الاحتفاظ بهذا المقال',
  ],
  'Nom de la nouvelle édition': [
    'New edition name',
    'Nombre de la nueva edición',
    'اسم النسخة الجديدة',
  ],
  'Créer cette édition': [
    'Create this edition',
    'Crear esta edición',
    'إنشاء هذه النسخة',
  ],
  'Ajouter à l’édition ouverte': [
    'Add to the current edition',
    'Añadir a la edición abierta',
    'إضافة إلى النسخة الحالية',
  ],
  Monter: ['Move up', 'Subir', 'نقل لأعلى'],
  Descendre: ['Move down', 'Bajar', 'نقل لأسفل'],
  'Page à personnaliser': [
    'Page to customize',
    'Página que personalizar',
    'الصفحة المراد تخصيصها',
  ],
  'La une et les rubriques par défaut': [
    'Front page and default sections',
    'Portada y secciones predeterminadas',
    'الصفحة الأولى والأقسام الافتراضية',
  ],
  'Les réglages de cette page remplacent ceux de la une. L’ordre et la visibilité des articles restent communs à toute l’édition.':
    [
      'This page’s settings override the front page style. Article order and visibility apply to the entire edition.',
      'Los ajustes de esta página sustituyen a los de la portada. El orden y la visibilidad de los artículos se aplican a toda la edición.',
      'تحل إعدادات هذه الصفحة محل إعدادات الصفحة الأولى. يسري ترتيب المقالات وإظهارها أو إخفاؤها على النسخة بأكملها.',
    ],
  'Reprendre le style de la une': [
    'Use front page style',
    'Usar el estilo de la portada',
    'استخدام تصميم الصفحة الأولى',
  ],
  Journal: ['Newspaper', 'Diario', 'صحيفة'],
  Grille: ['Grid', 'Cuadrícula', 'شبكة'],
  Liste: ['List', 'Lista', 'قائمة'],
  'Articles à côté du grand titre': [
    'Articles beside the lead story',
    'Artículos junto a la noticia principal',
    'مقالات بجانب الخبر الرئيسي',
  ],
  'Colonnes après la une': [
    'Columns below the lead story',
    'Columnas bajo la noticia principal',
    'الأعمدة أسفل الخبر الرئيسي',
  ],
  Colonnes: ['Columns', 'Columnas', 'الأعمدة'],
  Titres: ['Headlines', 'Titulares', 'العناوين'],
  Classiques: ['Classic', 'Clásicos', 'كلاسيكية'],
  Modernes: ['Modern', 'Modernos', 'حديثة'],
  'Taille du texte': ['Text size', 'Tamaño del texto', 'حجم النص'],
  Petite: ['Small', 'Pequeño', 'صغير'],
  Normale: ['Normal', 'Normal', 'عادي'],
  Grande: ['Large', 'Grande', 'كبير'],
  Couleur: ['Color', 'Color', 'اللون'],
  Jade: ['Jade', 'Jade', 'أخضر'],
  Bleu: ['Blue', 'Azul', 'أزرق'],
  Rouge: ['Red', 'Rojo', 'أحمر'],
  Noir: ['Black', 'Negro', 'أسود'],
  'Afficher les illustrations': [
    'Show illustrations',
    'Mostrar ilustraciones',
    'عرض الصور',
  ],
  'Afficher les résumés': [
    'Show summaries',
    'Mostrar resúmenes',
    'عرض الملخصات',
  ],
  'Graphiques et carte': [
    'Charts and map',
    'Gráficos y mapa',
    'الرسوم البيانية والخريطة',
  ],
  'Placer les données en premier': [
    'Show data first',
    'Mostrar primero los datos',
    'عرض البيانات أولًا',
  ],
  'Graphiques dans les articles': [
    'Charts in articles',
    'Gráficos en los artículos',
    'الرسوم البيانية في المقالات',
  ],
  'Organiser les rubriques': [
    'Organize sections',
    'Organizar secciones',
    'تنظيم الأقسام',
  ],
  'Ordre des articles': [
    'Article order',
    'Orden de los artículos',
    'ترتيب المقالات',
  ],
  'Le premier article visible ouvre la une. Utilisez les flèches pour le déplacer et l’œil pour le masquer. Sélectionnez son titre pour le modifier.':
    [
      'The first visible article leads the front page. Use the arrows to move it and the eye to hide it. Select its headline to edit it.',
      'El primer artículo visible encabeza la portada. Usa las flechas para moverlo y el ojo para ocultarlo. Selecciona el titular para editarlo.',
      'يتصدّر أول مقال ظاهر الصفحة الأولى. استخدم الأسهم لنقله ورمز العين لإخفائه. اختر عنوانه لتعديله.',
    ],
  Afficher: ['Show', 'Mostrar', 'إظهار'],
  Masquer: ['Hide', 'Ocultar', 'إخفاء'],
  'Ajouter un article': ['Add article', 'Añadir un artículo', 'إضافة مقال'],
  'Appliquer et lire': ['Apply and read', 'Aplicar y leer', 'تطبيق وقراءة'],
  'Les rubriques apparaissent dans le menu et guident la sélection des sujets. Les changements sont enregistrés dans cette édition.':
    [
      'Sections appear in the menu and guide topic selection. Changes are saved in this edition.',
      'Las secciones aparecen en el menú y orientan la selección de temas. Los cambios se guardan en esta edición.',
      'تظهر الأقسام في القائمة وتوجّه اختيار المواضيع. تُحفظ التغييرات في هذه النسخة.',
    ],
  ...sectionOrderCaptions,
  'Renommer {0}': ['Rename {0}', 'Cambiar nombre de {0}', 'إعادة تسمية {0}'],
  'Supprimer {0}': ['Delete {0}', 'Eliminar {0}', 'حذف {0}'],
  'Nouvelle rubrique': ['New section', 'Nueva sección', 'قسم جديد'],
  'Renommer « {0} »': [
    'Rename “{0}”',
    'Cambiar nombre de «{0}»',
    'إعادة تسمية «{0}»',
  ],
  'Ex. Sport': ['E.g. Sports', 'Ej. Deportes', 'مثلًا الرياضة'],
  'Ajouter la rubrique': ['Add section', 'Añadir sección', 'إضافة القسم'],
  'Annuler le renommage': [
    'Cancel rename',
    'Cancelar el cambio de nombre',
    'إلغاء تغيير الاسم',
  ],
  'Revenir à la mise en page': [
    'Back to layout',
    'Volver al diseño',
    'العودة إلى التصميم',
  ],
  Titre: ['Title', 'Título', 'العنوان'],
  Rubrique: ['Section', 'Sección', 'القسم'],
  Illustration: ['Illustration', 'Ilustración', 'الصورة التوضيحية'],
  'Largeur en grille': [
    'Width in grid',
    'Ancho en la cuadrícula',
    'العرض في الشبكة',
  ],
  Standard: ['Standard', 'Estándar', 'قياسي'],
  'Deux colonnes': ['Two columns', 'Dos columnas', 'عمودان'],
  'Pleine largeur': ['Full width', 'Ancho completo', 'العرض الكامل'],
  'Les photos sont des illustrations génériques. Toute modification du texte sera signalée comme personnelle.':
    [
      'Photos are generic illustrations. Any text changes will be marked as personal edits.',
      'Las imágenes son ilustrativas. Los cambios de texto se indicarán como modificaciones personales.',
      'الصور توضيحية عامة. سيُشار إلى أي تغيير في النص على أنه تعديل شخصي.',
    ],
  'Paragraphe {0}': ['Paragraph {0}', 'Párrafo {0}', 'الفقرة {0}'],
  'Retirer ce paragraphe': [
    'Remove this paragraph',
    'Quitar este párrafo',
    'إزالة هذه الفقرة',
  ],
  Texte: ['Text', 'Texto', 'النص'],
  Document: ['Document', 'Documento', 'المستند'],
  'Consulter le document': [
    'View document',
    'Consultar el documento',
    'عرض المستند',
  ],
  'Ouvrir la source': ['Open source', 'Abrir la fuente', 'فتح المصدر'],
  'Choisir une phrase du document': [
    'Choose a sentence from the document',
    'Elegir una frase del documento',
    'اختيار جملة من المستند',
  ],
  'La phrase choisie servira de justification. Si votre paragraphe est vide, elle le remplira également.':
    [
      'The selected sentence will be used as evidence. It will also fill an empty paragraph.',
      'La frase elegida servirá como respaldo. Si el párrafo está vacío, también lo rellenará.',
      'ستُستخدم الجملة المختارة دليلًا. إذا كانت الفقرة فارغة فستُملأ بالجملة أيضًا.',
    ],
  'Extrait justificatif exact': [
    'Exact supporting excerpt',
    'Extracto exacto que lo respalda',
    'المقتطف الأصلي الداعم',
  ],
  'Ajouter un paragraphe': ['Add paragraph', 'Añadir un párrafo', 'إضافة فقرة'],
  'Ajouter un document de référence': [
    'Add a reference document',
    'Añadir un documento de referencia',
    'إضافة مستند مرجعي',
  ],
  'Titre de la source': ['Source title', 'Título de la fuente', 'عنوان المصدر'],
  'Conserver ce document dans l’édition': [
    'Keep this document in the edition',
    'Guardar el documento en la edición',
    'حفظ هذا المستند في النسخة',
  ],
  'Enregistrer l’article': [
    'Save article',
    'Guardar el artículo',
    'حفظ المقال',
  ],
  'Supprimer cet article': [
    'Delete this article',
    'Eliminar este artículo',
    'حذف هذا المقال',
  ],
  'Cette action est définitive.': [
    'This action is permanent.',
    'Esta acción es irreversible.',
    'هذا الإجراء نهائي.',
  ],
  'Confirmer la suppression': [
    'Confirm deletion',
    'Confirmar la eliminación',
    'تأكيد الحذف',
  ],
  'Front glaciaire': ['Glacier front', 'Frente glaciar', 'جبهة نهر جليدي'],
  'Drapeaux européens': ['European flags', 'Banderas europeas', 'أعلام أوروبية'],
  Éolienne: ['Wind turbine', 'Aerogenerador', 'توربين رياح'],
  Océan: ['Ocean', 'Océano', 'محيط'],
  Galaxie: ['Galaxy', 'Galaxia', 'مجرة'],
  Pétra: ['Petra', 'Petra', 'البتراء'],
  Montagne: ['Mountain', 'Montaña', 'جبل'],
  Icebergs: ['Icebergs', 'Icebergs', 'جبال جليدية'],
  Ville: ['City', 'Ciudad', 'مدينة'],
  'Circuit imprimé': ['Circuit board', 'Placa de circuito', 'لوحة إلكترونية'],
  Laboratoire: ['Laboratory', 'Laboratorio', 'مختبر'],
  Football: ['Football', 'Fútbol', 'كرة القدم'],
  'Marchés financiers': [
    'Financial markets',
    'Mercados financieros',
    'أسواق مالية',
  ],
  'Sans photo': ['No photo', 'Sin foto', 'دون صورة'],
  Flux: ['Feed', 'Canal', 'خلاصة'],
  'Texte fourni': ['Supplied text', 'Texto aportado', 'نص مقدّم'],
  'Document importé': [
    'Imported document',
    'Documento importado',
    'مستند مستورد',
  ],
  'Synthèse IA': ['AI summary', 'Resumen de IA', 'ملخص بالذكاء الاصطناعي'],
  'Traduction IA': [
    'AI translation',
    'Traducción de IA',
    'ترجمة بالذكاء الاصطناعي',
  ],
  'Sélection IA': [
    'AI selection',
    'Selección de IA',
    'اختيار بالذكاء الاصطناعي',
  ],
  'Modification personnelle': [
    'Personal edit',
    'Edición personal',
    'تعديل شخصي',
  ],
  Monde: ['World', 'Mundo', 'العالم'],
  Économie: ['Economy', 'Economía', 'الاقتصاد'],
  Planète: ['Environment', 'Planeta', 'البيئة'],
  Sciences: ['Science', 'Ciencia', 'العلوم'],
  Technologie: ['Technology', 'Tecnología', 'التكنولوجيا'],
  Culture: ['Culture', 'Cultura', 'الثقافة'],
  'Édition découverte': [
    'Sample edition',
    'Edición de muestra',
    'النسخة التجريبية',
  ],
  '{0} source': ['{0} source', '{0} fuente', 'المصادر {0}'],
  '{0} sources': ['{0} sources', '{0} fuentes', 'المصادر {0}'],
  '{0} article': ['{0} article', '{0} artículo', 'المقالات {0}'],
  '{0} articles': ['{0} articles', '{0} artículos', 'المقالات {0}'],
  '{0} min de lecture': [
    '{0} min read',
    '{0} min de lectura',
    'مدة القراءة بالدقائق {0}',
  ],
  'Édition invalide': [
    'Invalid edition',
    'Edición no válida',
    'نسخة غير صالحة',
  ],
  'Stockage inaccessible ou données illisibles. Enregistrement suspendu, exportez vos éditions.':
    [
      'Storage unavailable or unreadable. Saving is paused. Export your editions.',
      'Almacenamiento inaccesible o datos ilegibles. Se ha pausado el guardado. Exporta tus ediciones.',
      'تعذّر الوصول إلى التخزين أو قراءة البيانات. توقّف الحفظ. صدّر نسخك.',
    ],
  'Autre · compatible OpenAI': [
    'Other · OpenAI compatible',
    'Otro · compatible con OpenAI',
    'أخرى · متوافقة مع OpenAI',
  ],
  'Indiquez une adresse complète en HTTPS ou sur cet appareil, sans paramètres.':
    [
      'Enter a full HTTPS or local address without query parameters.',
      'Indica una dirección completa HTTPS o local, sin parámetros.',
      'أدخل عنوانًا كاملًا عبر HTTPS أو على هذا الجهاز دون معاملات.',
    ],
  'Adresse du fournisseur incorrecte.': [
    'Incorrect provider address.',
    'Dirección incorrecta del proveedor.',
    'عنوان مقدّم الخدمة غير صحيح.',
  ],
  'Retirez la clé de l’adresse ou du nom du modèle. Utilisez le champ Clé API.':
    [
      'Remove the key from the address or model name. Use the API key field.',
      'Quita la clave de la dirección o del nombre del modelo. Usa el campo Clave de API.',
      'أزل المفتاح من العنوان أو اسم النموذج واستخدم حقل مفتاح API.',
    ],
  'Indiquez le nom du modèle à utiliser.': [
    'Enter the name of the model to use.',
    'Indica el nombre del modelo que quieres usar.',
    'أدخل اسم النموذج الذي تريد استخدامه.',
  ],
  'Saisissez la clé API de votre compte.': [
    'Enter your account’s API key.',
    'Introduce la clave de API de tu cuenta.',
    'أدخل مفتاح API الخاص بحسابك.',
  ],
  'Le modèle n’a pas fourni le format demandé. Essayez moins de sujets ou un autre modèle.':
    [
      'The model returned an unexpected format. Try fewer topics or a different model.',
      'El modelo no devolvió el formato solicitado. Prueba con menos temas u otro modelo.',
      'لم يستجب النموذج بالصيغة المطلوبة. جرّب مواضيع أقل أو نموذجًا آخر.',
    ],
  'La clé apparaît dans la demande. Retirez-la des documents et de votre consigne.':
    [
      'The key appears in your request. Remove it from the documents and your instructions.',
      'La clave aparece en la solicitud. Quítala de los documentos y de las instrucciones.',
      'ظهر المفتاح في الطلب. أزله من المستندات والتعليمات.',
    ],
  'Le modèle n’a pas répondu en trois minutes. Réduisez le nombre de sources.':
    [
      'The model did not respond within three minutes. Try fewer sources.',
      'El modelo no respondió en tres minutos. Reduce el número de fuentes.',
      'لم يستجب النموذج خلال ثلاث دقائق. قلّل عدد المصادر.',
    ],
  'Connexion impossible. Vérifiez que le service est démarré et autorise ce navigateur (CORS).':
    [
      'Cannot connect. Check that the service is running and allows this browser (CORS).',
      'No se pudo conectar. Comprueba que el servicio esté en marcha y permita este navegador (CORS).',
      'تعذّر الاتصال. تأكد من تشغيل الخدمة وسماحها لهذا المتصفح بالاتصال (CORS).',
    ],
  'Accès refusé. Vérifiez votre clé et les autorisations du fournisseur.': [
    'Access denied. Check your key and provider permissions.',
    'Acceso denegado. Comprueba la clave y los permisos del proveedor.',
    'رُفض الوصول. تحقّق من المفتاح وصلاحيات الخدمة.',
  ],
  'Limite d’utilisation atteinte. Vérifiez votre quota ou réessayez plus tard.':
    [
      'Usage limit reached. Check your quota or try again later.',
      'Has alcanzado el límite de uso. Comprueba tu cuota o inténtalo más tarde.',
      'بلغت حد الاستخدام. تحقّق من حصتك أو أعد المحاولة لاحقًا.',
    ],
  'Le service a refusé la demande ({0}). Vérifiez le modèle et son adresse.': [
    'The service rejected the request ({0}). Check the model and address.',
    'El servicio rechazó la solicitud ({0}). Comprueba el modelo y su dirección.',
    'رفضت الخدمة الطلب ({0}). تحقّق من النموذج وعنوانه.',
  ],
  'Ajoutez au moins une source datée avec un extrait et un lien.': [
    'Add a dated source with an excerpt and link.',
    'Añade al menos una fuente fechada con un extracto y un enlace.',
    'أضف مصدرًا مؤرّخًا مع مقتطف ورابط.',
  ],
  'Ajoutez des sources provenant de deux sites différents pour le recoupement.':
    [
      'Add sources from two different websites to cross-check information.',
      'Añade fuentes de dos sitios distintos para contrastar la información.',
      'أضف مصادر من موقعين مختلفين للمقارنة.',
    ],
  'Aucun sujet suffisamment documenté dans ces rubriques. Ajoutez des sources ou élargissez le thème.':
    [
      'No topic has enough supporting material. Add sources or broaden your topic.',
      'Ningún tema tiene suficiente respaldo en estas secciones. Añade fuentes o amplía el tema.',
      'لا يتوفر توثيق كافٍ لأي موضوع في هذه الأقسام. أضف مصادر أو وسّع نطاق الموضوع.',
    ],
  'Aucun article ne respecte les extraits fournis. Vérifiez les références, choisissez des sources plus détaillées ou activez « Reprendre les phrases originales ».':
    [
      'No article matched the excerpts. Check the references, add more detailed sources or choose original sentences.',
      'Ningún artículo se ajusta a los extractos. Revisa las referencias, añade fuentes más detalladas o elige las frases originales.',
      'لم يطابق أي مقال المقتطفات. راجع المراجع أو أضف مصادر أكثر تفصيلًا أو اختر استخدام الجمل الأصلية.',
    ],
  'La relecture n’a validé aucun article. Aucun contenu n’a été ajouté.': [
    'No article passed review. Nothing was added.',
    'Ningún artículo superó la revisión. No se ha añadido nada.',
    'لم يجتز أي مقال المراجعة. لم تتم إضافة أي محتوى.',
  ],
  'Choisissez un service sur cet appareil.': [
    'Choose a service running on this device.',
    'Elige un servicio de este dispositivo.',
    'اختر خدمة تعمل على هذا الجهاز.',
  ],
  'Aucun modèle détecté. Démarrez votre service avec un modèle installé, vérifiez l’adresse et autorisez les requêtes de ce navigateur.':
    [
      'No model found. Start your service with an installed model, check its address and allow requests from this browser.',
      'No se detectó ningún modelo. Inicia el servicio con un modelo instalado, verifica la dirección y permite las solicitudes de este navegador.',
      'لم يتم العثور على نموذج. شغّل الخدمة بنموذج مثبّت وتحقق من العنوان واسمح بطلبات هذا المتصفح.',
    ],
  'Fichier illisible ou édition invalide. Vérifiez le format JSON, les sources et les références.':
    [
      'Unreadable file or invalid edition. Check the JSON, sources and references.',
      'Archivo ilegible o edición no válida. Comprueba el formato JSON, las fuentes y las referencias.',
      'ملف غير مقروء أو نسخة غير صالحة. تحقّق من صيغة JSON والمصادر والمراجع.',
    ],
  'Impossible de terminer cette étape. Vérifiez vos données et réessayez.': [
    'This step could not be completed. Check your data and try again.',
    'No se pudo completar este paso. Revisa los datos e inténtalo de nuevo.',
    'تعذّر إكمال هذه الخطوة. تحقق من البيانات وأعد المحاولة.',
  ],
  'Flux indisponible, bloqué par ce site ou sans extrait daté. Essayez un autre flux ou collez le texte avec son lien.':
    [
      'The feed is unavailable, blocked or has no dated excerpts. Try another feed or paste the text and its link.',
      'El canal no está disponible, está bloqueado o no tiene extractos fechados. Prueba otro canal o pega el texto y su enlace.',
      'الخلاصة غير متاحة أو محظورة أو بلا مقتطفات مؤرخة. جرّب أخرى أو ألصق النص مع رابطه.',
    ],
  'La clé API apparaît dans le journal. Retirez-la avant de continuer.': [
    'Your API key appears in the paper. Remove it to continue.',
    'La clave de API aparece en el diario. Quítala para continuar.',
    'يظهر مفتاح API في الصحيفة. أزله للمتابعة.',
  ],
  'Une édition peut contenir 60 articles et 60 sources. Créez une nouvelle édition pour continuer.':
    [
      'Each edition holds up to 60 articles and 60 sources. Create a new edition to continue.',
      'Cada edición admite hasta 60 artículos y 60 fuentes. Crea una edición para continuar.',
      'تستوعب النسخة 60 مقالًا و60 مصدرًا كحد أقصى. أنشئ نسخة جديدة للمتابعة.',
    ],
  'Vérifiez les rubriques, les sources et les longueurs des textes.': [
    'Check the sections, sources and text lengths.',
    'Revisa las secciones, las fuentes y la extensión de los textos.',
    'راجع الأقسام والمصادر وطول النصوص.',
  ],
  'Cette édition est incomplète.': [
    'This edition is incomplete.',
    'Esta edición está incompleta.',
    'هذه النسخة غير مكتملة.',
  ],
  'Opération arrêtée.': [
    'Operation stopped.',
    'Operación detenida.',
    'توقفت العملية.',
  ],
  'Le stockage de ce navigateur ne permet pas de conserver ce réglage.': [
    'This browser could not save this setting.',
    'El navegador no ha podido guardar este ajuste.',
    'تعذّر على المتصفح حفظ هذا الإعداد.',
  ],
  'Les éditions ont été effacées dans un autre onglet. Exportez votre travail puis rechargez cette page.':
    [
      'Editions were cleared in another tab. Export your work and reload this page.',
      'Las ediciones se han borrado en otra pestaña. Exporta tu trabajo y vuelve a cargar esta página.',
      'مُسحت النسخ في علامة تبويب أخرى. صدّر عملك ثم أعد تحميل هذه الصفحة.',
    ],
  'Les éditions ont changé dans un autre onglet. Suppression annulée.': [
    'The editions changed in another tab. Deletion cancelled.',
    'Las ediciones han cambiado en otra pestaña. Se ha cancelado la eliminación.',
    'تغيّرت النسخ في علامة تبويب أخرى. أُلغي الحذف.',
  ],
  'Les éditions ont changé dans un autre onglet. La dernière version a été chargée.':
    [
      'The editions changed in another tab. The latest version has been loaded.',
      'Las ediciones han cambiado en otra pestaña. Se ha cargado la última versión.',
      'تغيّرت النسخ في علامة تبويب أخرى. حُمّلت النسخة الأحدث.',
    ],
  'Un autre onglet a modifié cette édition. Vos changements sont enregistrés dans une copie.':
    [
      'This edition changed in another tab. Your changes have been saved in a copy.',
      'Esta edición ha cambiado en otra pestaña. Tus cambios se han guardado en una copia.',
      'عُدّلت هذه النسخة في علامة تبويب أخرى. حُفظت تغييراتك في نسخة منفصلة.',
    ],
  'Enregistrement impossible. Exportez votre édition avant de quitter cette page.':
    [
      'Could not save. Export the edition before leaving this page.',
      'No se pudo guardar. Exporta la edición antes de salir de esta página.',
      'تعذّر الحفظ. صدّر النسخة قبل مغادرة هذه الصفحة.',
    ],
  'Le fichier dépasse 25 Mo.': [
    'The file exceeds 25 MB.',
    'El archivo supera los 25 MB.',
    'حجم الملف يتجاوز 25 ميغابايت.',
  ],
  'Lecture du fichier…': [
    'Reading file…',
    'Leyendo el archivo…',
    'جارٍ قراءة الملف…',
  ],
  'Chaque paragraphe doit avoir un extrait exact de sa source (16 caractères minimum). Vérifiez aussi le titre et les chiffres.':
    [
      'Each paragraph needs an exact source excerpt of at least 16 characters. Check the title and numbers too.',
      'Cada párrafo necesita un extracto exacto de la fuente de al menos 16 caracteres. Comprueba también el titular y las cifras.',
      'تحتاج كل فقرة إلى مقتطف مطابق للمصدر لا يقل عن 16 حرفًا. تحقّق أيضًا من العنوان والأرقام.',
    ],
  'Choisissez un nom de rubrique différent (1 à 40 caractères).': [
    'Choose a different section name (1 to 40 characters).',
    'Elige otro nombre para la sección (de 1 a 40 caracteres).',
    'اختر اسمًا آخر للقسم من 1 إلى 40 حرفًا.',
  ],
  'Limite de 20 rubriques atteinte.': [
    'You have reached the limit of 20 sections.',
    'Has alcanzado el límite de 20 secciones.',
    'بلغت الحد الأقصى وهو 20 قسمًا.',
  ],
  'Conservez au moins une rubrique.': [
    'Keep at least one section.',
    'Conserva al menos una sección.',
    'احتفظ بقسم واحد على الأقل.',
  ],
  'Déplacez d’abord les articles de cette rubrique, y compris les articles masqués.':
    [
      'Move all articles out of this section first, including hidden ones.',
      'Primero mueve los artículos de esta sección, incluidos los ocultos.',
      'انقل مقالات هذا القسم أولًا، بما فيها المقالات المخفية.',
    ],
  'Recherche des modèles locaux…': [
    'Looking for local models…',
    'Buscando modelos locales…',
    'جارٍ البحث عن نماذج محلية…',
  ],
  'Choisissez un modèle dans la liste.': [
    'Choose a model from the list.',
    'Elige un modelo de la lista.',
    'اختر نموذجًا من القائمة.',
  ],
  'Retirez la clé du document avant de l’ajouter.': [
    'Remove the key from the document before adding it.',
    'Quita la clave del documento antes de añadirlo.',
    'أزل المفتاح من المستند قبل إضافته.',
  ],
  'Renseignez la date de publication indiquée par la source.': [
    'Enter the publication date shown by the source.',
    'Indica la fecha de publicación de la fuente.',
    'أدخل تاريخ النشر الموضّح في المصدر.',
  ],
  'La date de publication ne peut pas être dans le futur.': [
    'The publication date cannot be in the future.',
    'La fecha de publicación no puede ser futura.',
    'لا يمكن أن يكون تاريخ النشر في المستقبل.',
  ],
  'Indiquez un titre, un lien HTTP ou HTTPS, une date et au moins 24 caractères de texte.':
    [
      'Enter a title, an HTTP or HTTPS link, a date and at least 24 characters of text.',
      'Indica un título, un enlace HTTP o HTTPS, una fecha y un texto de al menos 24 caracteres.',
      'أدخل عنوانًا ورابط HTTP أو HTTPS وتاريخًا ونصًا لا يقل عن 24 حرفًا.',
    ],
  'Document ajouté. Sélectionnez-le dans un paragraphe.': [
    'Document added. Select it in a paragraph.',
    'Documento añadido. Selecciónalo en un párrafo.',
    'أُضيف المستند. اختره في فقرة.',
  ],
  'Cette adresse est déjà dans la sélection.': [
    'This address is already in your selection.',
    'Esta dirección ya está en la selección.',
    'هذا العنوان موجود بالفعل في الاختيار.',
  ],
  'La sélection contient déjà 15 documents.': [
    'You already selected 15 documents.',
    'Ya has seleccionado 15 documentos.',
    'اخترت 15 مستندًا بالفعل.',
  ],
  'Source ajoutée à la sélection.': [
    'Source added to your selection.',
    'Fuente añadida a la selección.',
    'أُضيف المصدر إلى الاختيار.',
  ],
  'Retirez la clé de l’adresse du flux.': [
    'Remove the key from the feed address.',
    'Quita la clave de la dirección del canal.',
    'أزل المفتاح من عنوان الخلاصة.',
  ],
  'Lecture du flux…': [
    'Reading feed…',
    'Leyendo el canal…',
    'جارٍ قراءة الخلاصة…',
  ],
  '{0} document ajouté.': [
    '{0} document added.',
    '{0} documento añadido.',
    'عدد المستندات المضافة {0}.',
  ],
  '{0} documents ajoutés.': [
    '{0} documents added.',
    '{0} documentos añadidos.',
    'عدد المستندات المضافة {0}.',
  ],
  'Aucun nouveau document daté disponible.': [
    'No new dated documents available.',
    'No hay nuevos documentos con fecha.',
    'لا توجد مستندات مؤرخة جديدة.',
  ],
  'Retirez la clé de votre demande ou de vos documents.': [
    'Remove the key from your request or documents.',
    'Quita la clave de la solicitud o de los documentos.',
    'أزل المفتاح من طلبك أو مستنداتك.',
  ],
  'Vérifiez les dates. Un document est daté du futur.': [
    'Check the dates. A document has a future date.',
    'Revisa las fechas. Hay un documento con fecha futura.',
    'تحقّق من التواريخ. يوجد مستند بتاريخ مستقبلي.',
  ],
  'Sélectionnez une rubrique au minimum.': [
    'Select at least one section.',
    'Elige al menos una sección.',
    'اختر قسمًا واحدًا على الأقل.',
  ],
  'Collecte des dernières publications…': [
    'Collecting recent publications…',
    'Recopilando publicaciones recientes…',
    'جارٍ جمع أحدث المنشورات…',
  ],
  'Les textes dépassent 45 000 caractères. Réduisez la sélection.': [
    'The text exceeds 45 000 characters. Select less material.',
    'Los textos superan los 45 000 caracteres. Reduce la selección.',
    'تتجاوز النصوص 45 000 حرف. قلّل عدد النصوص المختارة.',
  ],
  '1 / 3 · Sélection des sujets': [
    '1 / 3 · Selecting topics',
    '1 / 3 · Selección de temas',
    '1 / 3 · اختيار المواضيع',
  ],
  'Aucune publication récente accessible. Choisissez des sources ou collez le texte d’un document daté.':
    [
      'No recent publications accessible. Choose sources or paste the text of a dated document.',
      'No se pudo acceder a publicaciones recientes. Elige fuentes o pega el texto de un documento con fecha.',
      'لا تتوفر منشورات حديثة يمكن الوصول إليها. اختر مصادر أو ألصق نص مستند مؤرّخ.',
    ],
  '2 / 3 · Composition des articles': [
    '2 / 3 · Composing articles',
    '2 / 3 · Redacción de los artículos',
    '2 / 3 · إعداد المقالات',
  ],
  '3 / 3 · Relecture et contrôle des sources': [
    '3 / 3 · Reviewing articles and sources',
    '3 / 3 · Revisión y comprobación de fuentes',
    '3 / 3 · المراجعة والتحقق من المصادر',
  ],
  'Mon édition du {0}': [
    'My edition for {0}',
    'Mi edición del {0}',
    'نسختي بتاريخ {0}',
  ],
  'Conservez au moins un article pour continuer.': [
    'Keep at least one article to continue.',
    'Conserva al menos un artículo para continuar.',
    'احتفظ بمقال واحد على الأقل للمتابعة.',
  ],
  'Donnez un nom à votre édition.': [
    'Name your edition.',
    'Ponle un nombre a la edición.',
    'اختر اسمًا لنسختك.',
  ],
  'Franceinfo · Les titres': [
    'Franceinfo · Headlines',
    'Franceinfo · Titulares',
    'Franceinfo · العناوين',
  ],
  'Franceinfo · Monde': [
    'Franceinfo · World',
    'Franceinfo · Mundo',
    'Franceinfo · العالم',
  ],
  'Franceinfo · Culture': [
    'Franceinfo · Culture',
    'Franceinfo · Cultura',
    'Franceinfo · الثقافة',
  ],
  'Ministère de l’Économie': [
    'French Ministry of the Economy',
    'Ministerio de Economía de Francia',
    'وزارة الاقتصاد الفرنسية',
  ],
  'NASA · En anglais': [
    'NASA · In English',
    'NASA · En inglés',
    'ناسا · بالإنجليزية',
  ],
  'Passer l’animation et lire le journal': [
    'Skip animation and read the paper',
    'Saltar la animación y leer el diario',
    'تخطي الحركة وقراءة الصحيفة',
  ],
  'Traduction incomplète ou non confirmée à la relecture. L’édition d’origine reste intacte.':
    [
      'The translation is incomplete or failed review. The original issue is unchanged.',
      'La traducción está incompleta o no ha superado la revisión. La edición original se conserva intacta.',
      'الترجمة ناقصة أو لم تجتز المراجعة. بقيت النسخة الأصلية كما هي.',
    ],
  'Les libellés proposés sont incomplets ou incorrects. L’interface reste inchangée.':
    [
      'The labels are incomplete or invalid. The interface is unchanged.',
      'Las etiquetas están incompletas o no son válidas. La interfaz no ha cambiado.',
      'تسميات الواجهة ناقصة أو غير صالحة. لم تتغير الواجهة.',
    ],
  'Traduction de l’interface · {0}/{1}…': [
    'Translating the interface · {0}/{1}…',
    'Traduciendo la interfaz · {0}/{1}…',
    'ترجمة الواجهة · {0} من {1}…',
  ],
  'Langue de l’interface mise à jour.': [
    'Interface language updated.',
    'Idioma de la interfaz actualizado.',
    'تم تحديث لغة الواجهة.',
  ],
  'Impossible d’enregistrer la langue de l’interface sur cet appareil.': [
    'Unable to save the interface language on this device.',
    'No se ha podido guardar el idioma de la interfaz en este dispositivo.',
    'تعذّر حفظ لغة الواجهة على هذا الجهاز.',
  ],
  'Traduction des rubriques…': [
    'Translating sections…',
    'Traduciendo las secciones…',
    'جارٍ ترجمة الأقسام…',
  ],
  'Traduction de l’article {0} sur {1}…': [
    'Translating article {0} of {1}…',
    'Traduciendo el artículo {0} de {1}…',
    'جارٍ ترجمة المقال {0} من {1}…',
  ],
  'Langue de l’interface': [
    'Interface language',
    'Idioma de la interfaz',
    'لغة الواجهة',
  ],
  'Traduction automatique sur cet appareil. Les avertissements et les réglages sensibles restent en anglais.':
    [
      'Machine translation on this device. Warnings and sensitive settings remain in English.',
      'Traducción automática en este dispositivo. Los avisos y los ajustes sensibles se mantienen en inglés.',
      'ترجمة آلية على هذا الجهاز. تبقى التحذيرات والإعدادات الحساسة بالإنجليزية.',
    ],
  'Rétablir l’interface en anglais': [
    'Restore the English interface',
    'Restablecer la interfaz en inglés',
    'استعادة الواجهة الإنجليزية',
  ],
  'Seuls les libellés de l’interface seront envoyés à votre modèle en {0} demandes. Les avertissements et les réglages sensibles resteront en anglais.':
    [
      'Only interface labels will be sent to your model in {0} requests. Warnings and sensitive settings will remain in English.',
      'Solo se enviarán las etiquetas de la interfaz al modelo en {0} solicitudes. Los avisos y los ajustes sensibles quedarán en inglés.',
      'سيستقبل نموذجك تسميات الواجهة فقط في {0} طلبات. ستبقى التحذيرات والإعدادات الحساسة بالإنجليزية.',
    ],
  'Traduire l’interface · {0}': [
    'Translate interface · {0}',
    'Traducir la interfaz · {0}',
    'ترجمة الواجهة · {0}',
  ],
  'Traduire cette édition': [
    'Translate this issue',
    'Traducir esta edición',
    'ترجمة هذه النسخة',
  ],
  'Votre modèle recevra le nom du journal, les rubriques, tous les articles, même masqués, et leurs extraits de référence en {0} demandes. Vous pourrez relire la copie avant de la conserver. L’original restera intact.':
    [
      'Your model will receive the newspaper’s name, sections, all articles including hidden ones, and their source excerpts in {0} requests. Review the copy before saving it. The original will stay intact.',
      'El modelo recibirá el nombre del periódico, las secciones, todos los artículos, incluso los ocultos, y sus extractos de referencia en {0} solicitudes. Podrás revisar la copia antes de guardarla. El original se conservará intacto.',
      'سيتلقى نموذجك اسم الصحيفة والأقسام وجميع المقالات بما فيها المخفية ومقتطفات المصادر في {0} طلبات. يمكنك مراجعة الترجمة قبل حفظها. ستبقى النسخة الأصلية كما هي.',
    ],
  'Traduire une copie · {0}': [
    'Translate a copy · {0}',
    'Traducir una copia · {0}',
    'ترجمة نسخة · {0}',
  ],
  'Comparez la traduction aux extraits avant de créer cette copie. L’original restera intact.':
    [
      'Compare the translation with the source excerpts before creating this copy. The original will stay intact.',
      'Compara la traducción con los extractos antes de crear esta copia. El original se conservará intacto.',
      'قارِن الترجمة بمقتطفات المصادر قبل إنشاء النسخة. ستبقى النسخة الأصلية كما هي.',
    ],
  'Article masqué': ['Hidden article', 'Artículo oculto', 'مقال مخفي'],
}

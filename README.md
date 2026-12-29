# The Global Canvas

A personal newspaper composed in the browser with Effect UI. French, English, Spanish and Arabic are included. Readers can use their own model for other languages. Vite serves static files. There is no application server, remote account or built-in model. The deployed site counts its visits with a self-hosted Umami instance, without cookies and without any journal content.

## Prise en main

1. Depuis la racine, lancez `pnpm install`, puis `pnpm dev`. Ouvrez l’adresse locale indiquée par Vite. Conservez la même adresse et le même port pour retrouver vos éditions.
2. La une ouvre votre journal, toujours sur un encart qui propose de composer une édition ou d’en ouvrir une autre. Tant que vous n’avez pas d’édition, cet encart s’intitule **Votre première édition** et présente le site ; juste en dessous se lit l’**édition découverte**, un exemple à lire sans clé ni connexion externe. Ensuite, l’encart porte le nom et la date de l’édition chargée. Dans l’encart, choisissez **Composer une édition** ou **Ouvrir une édition** pour importer un fichier. L’édition découverte réunit six notes d’archives datées et six articles de fond sur des sujets durables (le traité sur l’Antarctique, la mesure de l’inflation, les vaccins, la naissance du Web, la tectonique des plaques, Petra). Dès que votre édition contient un article à vous, la une l’affiche à la place de l’exemple, sous un encart à son nom. Depuis le tableau de bord, le lien de l’en-tête qui ramène au journal porte lui aussi le nom de l’édition chargée. Pour relire l’exemple, utilisez **Tableau de bord → Mes éditions → Ajouter l’édition découverte** : une copie s’ouvre à la une, et vos autres éditions restent intactes dans la liste.
3. Dans **Tableau de bord → Paramètres**, choisissez votre modèle. Pour Ollama ou LM Studio, démarrez le service local, cliquez sur **Détecter mes modèles** puis sélectionnez un modèle installé capable de produire du JSON. Un service local refuse par défaut les pages servies depuis une autre adresse. Pour Ollama, qui accepte déjà `localhost` et `127.0.0.1`, définissez la variable d’environnement `OLLAMA_ORIGINS` avec l’adresse du journal, par exemple `OLLAMA_ORIGINS=https://theglobalcanvas.news`, puis redémarrez-le. Pour LM Studio, même en développement local, activez **Enable CORS** dans les réglages du serveur ou lancez `lms server start --cors`. LM Studio signale que cette option expose davantage son serveur : désactivez-la quand vous avez terminé. Si le navigateur demande l’accès au réseau local, acceptez-le. La page Paramètres rappelle le réglage à appliquer. Un modèle distant accessible par un service local peut tout de même transmettre des données.
4. Cliquez sur **Nouvelle édition**, précisez un sujet, des rubriques et la longueur. **Choisir les sources** permet de charger un flux RSS ou Atom, de réutiliser des documents ou de coller des extraits avec leur titre, leur date et leur lien. Pour rester hors ligne, utilisez des textes déjà disponibles et un modèle local.
5. Sans sélection, **Collecter et composer** interroge Franceinfo, le ministère de l’Économie et la NASA. Le navigateur classe les extraits récents selon votre consigne et leur date. Les éditeurs ne reçoivent pas votre consigne. Si un site refuse la lecture directe (CORS), choisissez un autre flux ou collez le texte.
6. Si vous avez sélectionné des documents, cliquez sur **Composer le journal**. Relisez le résultat et suivez les références. Créez une nouvelle édition ou ajoutez les articles au journal ouvert. Aucun article n’est publié sur Internet.
7. **Mise en page** permet de changer le style global ou celui d’une rubrique, de réordonner et de masquer des articles. L’aperçu évolue à côté des réglages sur ordinateur. Quand le journal est vide, il utilise l’édition découverte. Sur un petit écran, dépliez **Aperçu de la page**. Dans le journal, ouvrez un article puis cliquez sur **Modifier** pour changer ses paragraphes et leurs justificatifs.
8. Dans **Rubriques**, utilisez le formulaire en haut de page pour ajouter ou renommer une rubrique. Pour modifier l’ordre du menu, faites glisser la poignée verticale à six points. Vous pouvez aussi toucher une rubrique puis celle qui occupe la position souhaitée. Au clavier, appuyez sur **Espace**, déplacez la rubrique avec **↑** ou **↓** et validez avec **Entrée**. **Échap** annule le déplacement. Le journal conserve le nouvel ordre sur cet appareil.

Le lien **Tableau de bord** regroupe la gestion du journal. L’adresse `/dashboard` ouvre **Mes éditions**. Les autres pages se trouvent sous `/dashboard/nouvelle-edition`, `/dashboard/sources`, `/dashboard/mise-en-page`, `/dashboard/rubriques` et `/dashboard/parametres`. Les anciens favoris du navigateur mènent aux nouvelles adresses. Le préfixe de langue précède `/dashboard`, comme dans `/es/dashboard/ajustes`. Le lien **Mon journal** ramène à la une.

La première visite à la une affiche le globe et le nom du journal pendant environ deux secondes. Le globe rejoint ensuite sa place sur la page de création de votre première édition, en poursuivant sa rotation. Un clic ou la touche Échap passe l’animation. Les accès directs aux articles restent immédiats.

Faites tourner le globe avec la souris ou le doigt. Un geste rapide lui donne de l’élan. Pour le freiner, maintenez-le un instant avant de le lâcher. L’introduction attend que vous le relâchiez.

Sur la une, commencez par un geste horizontal pour faire pivoter le globe. Un geste vertical fait défiler la page. Vous pouvez aussi cliquer à gauche ou à droite du globe, ou le sélectionner avec la touche Tab puis utiliser les flèches du clavier.

En bas de page, **Revoir l’introduction** relance la séquence en plein écran. Si le globe de la une est hors de vue, l’introduction se termine en fondu. Vous retrouvez votre page au même endroit, avec vos saisies intactes.

Les logos de l’en-tête et du pied de page s’effacent puis se réécrivent en même temps. Un clic sur l’un des deux inverse le mouvement et ramène à la une. La couleur de `.news_` suit celle de la page, y compris pour une rubrique personnalisée. Le curseur `_` garde cette couleur tant que le point est affiché : avant le point, il prend celle du nom. Avec **Suspendre les animations** ou la réduction des animations de votre appareil, le nom reste fixe et la une s’ouvre directement. Le globe reste manipulable et s’arrête dès que vous le relâchez.

Le fil d’Ariane commence par le nom de l’édition que vous lisez. Depuis un article, il permet de retrouver sa rubrique, vos favoris ou votre recherche, y compris après un aller-retour dans le tableau de bord. Si vous lancez plusieurs recherches dans le même onglet, chacune retrouve ses résultats avec Précédent et Suivant. La gestion des éditions se trouve sous **Tableau de bord › Mes éditions**. La page **Sources et méthode** est commune à toutes les éditions. Depuis le bas de la une, le logo ramène en haut de page.

L’édition découverte se lit depuis la une, sous l’encart qui propose de composer une édition, et non dans le tableau de bord. Tant que votre édition est vide, ce sont les douze articles d’origine, sans favoris ni modification. Dans **Mes éditions**, **Ajouter l’édition découverte** en crée une copie et l’ouvre à la une : vous pouvez alors la modifier. Pour retrouver vos modifications, ouvrez cette copie dans la liste des éditions. Si elle contient à la fois des articles personnels et des archives, ses articles personnels figurent à la une et le lien **Archives de cette édition** donne accès aux autres.

Vous pouvez ouvrir un article dans un autre onglet et utiliser les boutons Précédent et Suivant du navigateur. Les adresses comme `/article/1` et `/rubrique/3` restent valables lorsque vous réorganisez l’édition. Elles désignent des éléments de l’édition ouverte dans ce navigateur. L’article, les logos et les liens du fil d’Ariane reprennent la couleur de sa rubrique, même après rechargement. Pour transmettre le contenu, exportez le fichier depuis **Mes éditions**.

### Reprendre un travail en cours

- Rouvrez **Modifier** sur le même article et dans la même langue pour retrouver vos saisies. Changer la langue du menu en pied de page pendant la rédaction conserve le texte dans sa langue d’origine. Pour un nouvel article, revenez à **Ajouter un article**. **Annuler** abandonne uniquement le brouillon ouvert.
- Pour retrouver une proposition et le nom que vous lui avez donné, cliquez sur **Reprendre la relecture** dans **Nouvelle édition** ou, pour une copie traduite, dans **Paramètres**. Cette reprise ne fait aucun appel au modèle. **Annuler** abandonne la copie traduite. Si vous modifiez les textes ou les sources d’origine, il faudra les faire traduire à nouveau.
- Les brouillons et les propositions restent en mémoire dans cet onglet. Enregistrez votre travail avant de recharger la page, de fermer l’onglet ou de changer d’édition.

### Langue du journal

- Le menu du pied de page permet de passer au français, à l’anglais, à l’espagnol ou à l’arabe. Si vous utilisez une autre langue, elle y figure aussi tant qu’elle est active. Votre préférence est conservée sur cet appareil. Changer la langue de l’interface conserve les choix de langue d’une édition en cours de rédaction et les articles en attente de relecture.
- Dans **Nouvelle édition**, choisissez la langue principale et, si vous le souhaitez, une ou plusieurs langues de lecture supplémentaires. Recherchez une langue par son nom, son nom local ou son code. Les flèches parcourent les résultats, Entrée sélectionne et Échap referme la liste.
- Chaque langue ajoutée demande au modèle de traduire puis de relire chaque article retenu, soit jusqu’à deux appels supplémentaires par article et par langue. En cas de refus ou d’erreur, les traductions s’arrêtent. Seules les langues complètes passent à l’étape de relecture. Vous choisissez ensuite ce que vous conservez. Les versions partagent les mêmes références et extraits d’origine. Elles restent incluses dans les fichiers exportés.
- Le sélecteur de la une apparaît quand les articles visibles ont au moins deux langues en commun. Un article peut avoir ses propres versions. Le journal affiche la version demandée si elle existe, sinon le texte d’origine. La langue, les adresses et le sens de lecture changent ensemble. Le même article peut s’ouvrir à `/article/1`, `/es/articulo/1` ou `/ar/مقال/1`. Une adresse localisée explicite prime sur la préférence enregistrée. Le français utilise la racine sans préfixe.
- L’interface et les notes de l’édition découverte sont incluses en français, anglais, espagnol et arabe. Les textes personnels et les extraits cités restent intacts. Dans les autres langues proposées, le préfixe indique la langue et les segments de navigation restent en anglais. Dans **Paramètres**, vous pouvez demander au modèle de traduire les libellés de l’interface. Les réglages sensibles et les avertissements restent en anglais. Changer de langue ne déclenche aucun appel au modèle.
- **Modifier** ouvre l’article dans sa langue de lecture. Corriger une traduction personnelle conserve l’original et les extraits communs. Modifier le titre, le texte ou les citations de l’original retire les traductions devenues obsolètes. Modifier seulement l’illustration, la rubrique ou la largeur les conserve.
- Pour une nouvelle édition, choisissez **Reprendre les phrases originales**, **Traduire les extraits** ou **Rédiger une synthèse**. La traduction garde les références dans leur langue d’origine. La synthèse fonctionne mieux avec des sources dans la langue demandée.
- Pour une édition existante, choisissez la langue souhaitée dans **Paramètres**, puis **Traduire une copie**. Le modèle reçoit le nom, les rubriques, tous les articles, même masqués, et les extraits cités. Comptez une demande pour les titres de rubriques puis deux par article, traduction et relecture. Lisez la proposition avant de la conserver. Vous pouvez arrêter ou annuler sans modifier votre journal.

### Sources et limites

Le lien **Sources et méthode** du pied de page explique la rédaction et la vérification des textes. Dans un article, vous trouverez les références à côté du texte sur grand écran et en dessous sur mobile. Vous pouvez aussi ouvrir l’extrait cité sous chaque paragraphe.

Gardez un esprit critique. Un lien ou un extrait exact ne garantit ni la qualité du document, ni le sens d’une reformulation. Vérifiez les originaux et recoupez les informations.

- Trois appels au même modèle sélectionnent les sujets, composent les articles puis effectuent une relecture. Par défaut, le français utilise les phrases originales. Les autres langues proposent la traduction des extraits. Les contrôles portent sur les chiffres, certaines unités, le système d’écriture et, dans les quatre langues intégrées, l’ajout ou le retrait de certaines négations. Une réponse de relecture mal formée bloque la proposition. Chaque article retenu doit recevoir un seul avis favorable. La relecture par le même modèle ne garantit ni la langue, ni la fidélité de la traduction.
- Pour les flux, la date de publication prime sur la date de mise à jour, quel que soit l’ordre des balises. La mise à jour sert de repère seulement en l’absence de date de publication.
- Le navigateur limite les références aux documents chargés, écarte les dates futures à la composition et associe chaque paragraphe à un extrait. La synthèse facultative doit conserver des mots du document et passer des contrôles sur certains noms, chiffres, unités et négations. Ces filtres peuvent aussi rejeter une traduction correcte. Le modèle doit accepter l’article lors de la relecture. Modifier le dossier de sources annule les propositions déjà relues. Une erreur de sens, un texte volontairement trompeur ou une citation hors contexte restent possibles. Deux domaines distincts peuvent reproduire une seule dépêche.
- Les textes collés, les modifications personnelles et les fichiers importés sont déclaratifs. L’application ne récupère pas le contenu d’une page à partir du seul lien. La date affichée en tête d’un article est celle de sa première référence.
- Le globe des lieux cités filtre les mentions d’une liste de lieux, sans localiser précisément les événements. Les graphiques utilisent les articles visibles et certaines mesures de même unité présentes dans le texte. Les périmètres et les périodes peuvent différer.

### Confidentialité et sessions

- Le site déployé compte ses visites avec Umami, sans cookie. Une seule mesure par visite transmet l’adresse de la page ouverte sans ses paramètres, le site de provenance, la langue du navigateur et la taille de l’écran, jamais un titre ni un texte du journal. Rien n’est envoyé en développement ni sur un autre domaine. Pour la refuser, enregistrez une valeur sous `umami.disabled` dans le stockage local du navigateur. Un fork déployé doit remplacer l’instance et l’identifiant dans `apps/web/src/analytics.ts`, ou retirer la mesure.
- Ollama utilise `/api/chat`. LM Studio, OpenAI et les services compatibles utilisent Chat Completions. Claude utilise Messages. Pour un autre service, saisissez l’URL complète. Seules les adresses HTTPS ou sur la boucle locale sont acceptées pour les modèles. Le journal indique à Ollama la fenêtre de contexte à utiliser (`num_ctx`, de 8 192 à 32 768 tokens selon la taille des demandes). Cette valeur remplace celle configurée dans Ollama, 4 096 tokens par défaut sur la plupart des machines, et ne diminue plus jusqu’au rechargement de la page afin d’éviter de recharger le modèle. Une grande sélection demande donc plus de mémoire. L’estimation repose sur le nombre de caractères : une très longue sélection en chinois, en japonais ou en coréen peut la dépasser. LM Studio fixe cette longueur au chargement du modèle.
- Les requêtes partent directement vers le service affiché. Une API distante reçoit la consigne et les documents choisis, et peut facturer les appels. Ne saisissez jamais une clé dans le texte du journal. Une clé dans un navigateur est accessible aux scripts de la page. Préférez un modèle local. Pour un essai personnel avec une API distante, utilisez une clé dédiée et limitée. Ne déployez pas de clé dans le code ou les fichiers publics.
- La configuration du modèle et la clé sont volatiles. Une édition conservée inclut le thème demandé, les textes des documents cités, les références, les articles, les favoris et la mise en page. Les éditions sont stockées sans chiffrement dans `localStorage` sous `tgc-library-v1`. Le mode sombre (`tgc-dark`), la pause des animations (`tgc-paused`), la langue (`tgc-locale`), le passage de l’introduction (`tgc-intro-v1`) et les éventuels libellés traduits (`tgc-interface-v1`) restent séparés de la bibliothèque.
- Quand deux onglets modifient la même édition, le journal conserve la première version enregistrée et place les modifications concurrentes dans une copie. Un message vous avertit dans la page. Retrouvez les deux versions dans **Mes éditions**. Si la liste a changé pendant une suppression, vérifiez l’édition avant de recommencer. Le navigateur conserve uniquement un numéro de version dans IndexedDB (`tgc-library-lock`) pour coordonner les écritures. Si votre navigateur ne propose pas IndexedDB, privilégiez un seul onglet pour les modifications.
- Si vous effacez les données du journal depuis un autre onglet, les onglets restés ouverts suspendent les sauvegardes. Vous pouvez encore exporter les éditions affichées avant de recharger la page.
- Ouvrez **Mes éditions** pour changer d’édition, dupliquer, créer un journal vide, importer ou exporter un fichier JSON. Un import ajoute une copie et conserve les autres éditions. Exportez régulièrement vos éditions, surtout si le navigateur signale un manque de place. Les recherches, les brouillons et les résultats non acceptés restent hors des adresses, de l’historique du navigateur et des exports.
- Limites par génération de 8 articles, 15 documents sélectionnés et 45 000 caractères de texte. Une édition accepte 60 articles, 60 documents et 20 rubriques. Le plafond de stockage du navigateur peut être inférieur.

## Development

The repository is a moon monorepo. The web project lives in `apps/web`. Tasks are defined in `apps/web/moon.yml` and exposed through the root package scripts. For local debugging with non-sensitive fixtures, run `cd apps/web && node_modules/.bin/vite --mode inspect` to opt into Effect UI DevTools. Normal development keeps the inspector disabled.

## Repository security

Before committing, install the tools and hooks described in [SECURITY.md](SECURITY.md). Run `pnpm secrets` locally. Keep exports and keys outside the repository and public directory.

## Scripts

| Command          | What it does                                   |
| ---------------- | ---------------------------------------------- |
| `pnpm dev`       | Dev server with hot reload                     |
| `pnpm build`     | Production build into `apps/web/dist/`         |
| `pnpm preview`   | Serve the production build                     |
| `pnpm test`      | Unit, Story, Scene, Play and BrowserHost tests |
| `pnpm typecheck` | TypeScript check                               |
| `pnpm lint`      | oxlint + Effect rules                          |
| `pnpm format`    | oxfmt                                          |

## Layout

- `src/entry.ts`, `state.ts`, `main.ts` and `commands.ts` mount the root component, manage its state and run cancellable effects.
- `src/domain.ts` defines the empty first edition, session format, import validation and evidence checks. `persistence.ts` reconciles concurrent edits and writes display preferences separately. `archive.ts` contains the optional sample edition.
- `src/feeds.ts` collects documents. `agents.ts` adapts each API and orchestrates planning, writing and review.
- `src/routes.ts` defines the typed routes. `src/navigation.ts` maps them to screens with Effect UI’s browser router, migrates old bookmarks and keeps drafts out of history. The front page reads the discovery edition until the open edition has a story of its own: the built-in sample, or the copy added to the library. Its articles use the addresses of the journal. Once an edition has stories, its editable archives live at `/dashboard/editions/archives`. Reloading a saved article’s editor opens its last saved version. Selection and deletion screens return to their starting pages on reload. Static hosts must serve `index.html` for direct visits to application paths, as configured in `wrangler.jsonc`.
- `src/languages.ts`, `i18n.ts`, `messages.ts` and `reading.ts` handle locales, interface labels and reading versions. `translation.ts` validates optional translations requested from the selected model. `picker.ts` provides the non-modal Effect UI selection and search controls.
- `src/brand.ts` and `typewriter.ts` render the original animated wordmark. The intro and the first edition share the Effect UI mount in `globe.ts`. It loads `globe-motion.ts` with [Motion for JavaScript](https://motion.dev/docs/animate) on demand. `globe-controls.ts` handles pointer and keyboard input, `globe-rotation.ts` computes the orientation and inertia, and `earth.ts` projects the local Natural Earth map and grid onto the globe.
- `src/view.ts`, `ui.ts`, `paper.ts`, `pages.ts`, `editor.ts`, `generator.ts` and `graphics.ts` render the newspaper, settings and data views.
- `src/*.test.ts` covers the domain, model and feed contracts, Effect UI interactions, downloads and BrowserHost with a simulated DOM and stubbed network.
- [Local media credits](apps/web/public/credits.md) include the photography, map and font sources.

## License

Copyright © 2026 Hafid HAFIDI.

The source code of this repository is free software, under the
[GNU Affero General Public License, version 3](./LICENSE) (`AGPL-3.0-only`).
You may use, study, share and modify it. In return, whatever you distribute,
and any modified version you run as a website for others, stays under the same
license, with its source code offered to its users.

The license covers the code. It gives no right to the name theglobalcanvas.news or to its
logo as a brand.

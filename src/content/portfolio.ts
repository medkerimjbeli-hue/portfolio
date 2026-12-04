/**
 * Verified portfolio content, supplied by the owner and cross-checked against the public
 * GitHub READMEs (December 2026).
 *
 * The site reads from Supabase when it is configured and has published rows. When it isn't
 * (or a table is empty), these records are used instead, so the public site is never blank.
 * Once Supabase is connected, the same content is seeded by
 * `supabase/migrations/20261204000001_portfolio_content.sql` and becomes editable in /admin.
 *
 * Rules: no invented facts, dates, metrics or credentials. Anything not documented is omitted.
 */
import type { Localized } from "@/i18n/config";
import type { Achievement, Certification, Education, Experience, Profile, Project, Skill } from "@/lib/types";

const L = (en: string, fr: string): Localized => ({ en, fr });
const LL = (en: string[], fr: string[]): Localized<string[]> => ({ en, fr });
const UPDATED = "2026-12-04T00:00:00.000Z";

export const CONTACT_EMAIL = "medkerimjbeli@gmail.com";

export const profile: Profile = {
  id: "profile",
  full_name: "Mohamed Kerim Jbeli",
  headline: L("Developer. Builder. Leader.", "Developer. Builder. Leader."),
  intro: L(
    "Software engineering student at ESGITECH specializing in cybersecurity. I build software, games and teams, from Python tools to bilingual web platforms.",
    "Étudiant en génie logiciel à ESGITECH, spécialisé en cybersécurité. Je conçois des logiciels, des jeux et des équipes, des outils Python aux plateformes web multilingues.",
  ),
  biography: L(
    `Mohamed Kerim Jbeli is a Tunisian software engineering student at ESGITECH, specializing in cybersecurity, with a multidisciplinary background spanning software development, game creation, media production and organizational leadership.

Driven by a passion for turning ideas into working products, he builds software with Python, JavaScript and modern web tooling. He is also the founder of indie-TUN, an independent game studio built around one idea: games with a distinctly Tunisian identity.

Beyond development, he has built extensive experience in leadership, communication and media production. Through Tunivisions, Junior Chamber International and Cyclamen Web TV, he has founded and led teams, organized events, facilitated training sessions and contributed to media projects reaching large audiences.

His interest in cybersecurity takes him to competitions and into defensive security concepts, while he keeps strengthening his technical foundations.

He believes in learning by building, leading through action and creating projects that leave a tangible impact.`,
    `Mohamed Kerim Jbeli est un étudiant tunisien en génie logiciel à ESGITECH, spécialisé en cybersécurité. Son parcours multidisciplinaire associe développement logiciel, création de jeux vidéo, production audiovisuelle et leadership associatif.

Animé par la volonté de transformer les idées en produits concrets, il développe des projets avec Python, JavaScript et les outils modernes du web. Il est également le fondateur d'indie-TUN, un studio indépendant qui ambitionne de créer des jeux à l'identité tunisienne affirmée.

En parallèle de son parcours technique, il a acquis une solide expérience du leadership, de la communication et de la production médiatique. Au sein de Tunivisions, de la Jeune Chambre Internationale et de Cyclamen Web TV, il a fondé et dirigé des équipes, organisé des événements, animé des sessions de formation et contribué à des projets médiatiques touchant un large public.

Son intérêt pour la cybersécurité le conduit à participer à des compétitions et à approfondir les concepts de sécurité défensive, tout en consolidant ses bases techniques.

Il croit en l'apprentissage par la pratique, au leadership par l'action et aux projets qui ont un impact concret.`,
  ),
  journey: L(
    `It started behind the camera. In 2018 he joined Cyclamen Web TV as a journalist and camera operator and grew into its director, leading a team of 12 as the association expanded across more than 12 governorates.

Media work led to leadership: running communication for scout groups, presiding JCI OLM Erriadh, and founding the Tunivisions club at ESGITECH. Software is the newest chapter, with Python tools, a first indie-TUN game and full web platforms, now anchored by a software engineering degree specializing in cybersecurity.`,
    `Tout a commencé derrière la caméra. En 2018, il rejoint Cyclamen Web TV comme journaliste et cadreur, puis en devient le directeur, à la tête d'une équipe de 12 personnes, alors que l'association s'étend à plus de 12 gouvernorats.

Le travail médiatique l'a mené au leadership : communication de groupes scouts, présidence de la JCI OLM Erriadh, puis fondation du club Tunivisions à ESGITECH. Le logiciel est le chapitre le plus récent, avec des outils Python, un premier jeu indie-TUN et des plateformes web complètes, désormais ancré dans un cursus d'ingénierie logicielle spécialisé en cybersécurité.`,
  ),
  cybersecurity: L(
    `Cybersecurity is the specialization of his engineering degree. He approaches it defensively and hands-on: CyberGuard CLI, his security toolkit, covers password analysis, secure generation, SHA-256 file integrity checks and authentication-log analysis. He took part in a national CTF in July 2026 and in a 2025 awareness event focused on phishing and cyberattacks.`,
    `La cybersécurité est la spécialisation de son cursus d'ingénieur. Il l'aborde sous l'angle défensif et par la pratique : CyberGuard CLI, sa boîte à outils de sécurité, couvre l'analyse de mots de passe, leur génération sécurisée, le contrôle d'intégrité de fichiers par SHA-256 et l'analyse de journaux d'authentification. Il a participé à un CTF national en juillet 2026 et à un événement de sensibilisation au phishing et aux cyberattaques en 2025.`,
  ),
  entrepreneurship: L(
    `He founded indie-TUN, an independent game studio with a simple promise: independent games, Tunisian soul. Its first release, Space Dodge, is a free arcade survival game built with Python and Pygame. The same founder mindset shows in Tunivisions ESGITECH, a club he built from scratch, departments and board included.`,
    `Il a fondé indie-TUN, un studio de jeux indépendant à la promesse simple : des jeux indépendants à l'âme tunisienne. Sa première sortie, Space Dodge, est un jeu d'arcade gratuit développé avec Python et Pygame. Le même esprit d'entrepreneur se retrouve dans Tunivisions ESGITECH, un club qu'il a bâti de zéro, départements et bureau compris.`,
  ),
  objectives: L(
    "Grow as a software engineer with a cybersecurity focus, keep shipping real projects, and join an internship in software development or cybersecurity.",
    "Progresser en tant qu'ingénieur logiciel orienté cybersécurité, continuer à livrer des projets concrets et intégrer un stage en développement logiciel ou en cybersécurité.",
  ),
  interests: L(
    "Defensive security and CTFs, game development, audiovisual production, public speaking and chess.",
    "Sécurité défensive et CTF, développement de jeux vidéo, production audiovisuelle, prise de parole en public et échecs.",
  ),
  location: "Ben Arous, Tunisia",
  email: CONTACT_EMAIL,
  portrait_url: null,
  social_links: [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/mohamed-kerim-jbeli/" },
    { label: "GitHub", url: "https://github.com/medkerimjbeli-hue" },
    { label: "indie-TUN", url: "https://indie-tun-void.lovable.app" },
  ],
  status: "published",
};

type ProjectInput = Omit<Project, "status" | "gallery" | "cover_url" | "updated_at" | "project_translations" | "id"> & {
  en: Omit<Project["project_translations"][number], "locale" | "seo_title" | "seo_description">;
  fr: Omit<Project["project_translations"][number], "locale" | "seo_title" | "seo_description">;
};

function project(p: ProjectInput): Project {
  const { en, fr, ...rest } = p;
  return {
    ...rest,
    id: `project-${p.slug}`,
    status: "published",
    gallery: [],
    cover_url: null,
    updated_at: UPDATED,
    project_translations: [
      { ...en, locale: "en", seo_title: null, seo_description: en.summary },
      { ...fr, locale: "fr", seo_title: null, seo_description: fr.summary },
    ],
  };
}

export const projects: Project[] = [
  project({
    slug: "we-are-ben-arous",
    category: "web",
    project_status: "completed",
    featured: true,
    sort_order: 0,
    technologies: ["React 19", "TypeScript", "Vite", "Tailwind CSS 4", "React Router 7", "i18next", "Leaflet", "Supabase", "Vitest", "Testing Library"],
    website_url: "https://we-are-ben-arous.netlify.app/en",
    github_url: "https://github.com/medkerimjbeli-hue/we-are-ben-arous",
    started_on: null,
    completed_on: null,
    en: {
      title: "We Are Ben Arous",
      summary: "A multilingual discovery and storytelling platform for the Governorate of Ben Arous, with an interactive map, discovery pages and a protected content dashboard.",
      description:
        "We Are Ben Arous is an independent digital storytelling platform for the Governorate of Ben Arous, Tunisia, available in English, French and Arabic. It is not a government service or an official tourism authority.\n\nVisitors can explore an interactive map of Tunisia's 24 governorates, drill into the 12 Ben Arous delegations with their real geographic boundaries, search locations and stories, and browse an Instagram showcase.",
      objectives: "Give the region a modern, trilingual digital home where places and stories are easy to discover, and that the team can keep up to date without touching code.",
      challenges: "Rendering accurate administrative boundaries on an interactive map, supporting a right-to-left language alongside English and French, and keeping editorial content manageable.",
      solutions:
        "Leaflet renders GeoJSON derived from OpenStreetMap data (via Map Tunisia, ODbL). i18next handles English, French and Arabic. A protected dashboard backed by Supabase (Auth, Postgres with row-level security, Storage) manages content.\n\nThe public site works on its own from bundled content. The dashboard and live content editing require a configured Supabase backend.",
      results: "Live on Netlify, with GitHub Pages support. The repository includes unit, UI and real-PostgreSQL row-level-security tests (Vitest, Testing Library, PGlite).",
    },
    fr: {
      title: "We Are Ben Arous",
      summary: "Une plateforme multilingue de découverte et de récits consacrée au gouvernorat de Ben Arous, avec carte interactive, pages découverte et tableau de bord protégé.",
      description:
        "We Are Ben Arous est une plateforme indépendante de récits numériques consacrée au gouvernorat de Ben Arous, en Tunisie, disponible en anglais, en français et en arabe. Il ne s'agit ni d'un service public ni d'un office de tourisme officiel.\n\nLes visiteurs explorent une carte interactive des 24 gouvernorats de Tunisie, découvrent les 12 délégations de Ben Arous avec leurs limites géographiques réelles, recherchent lieux et récits, et parcourent une vitrine Instagram.",
      objectives: "Offrir à la région une vitrine numérique moderne et trilingue, où lieux et récits se découvrent facilement, et que l'équipe peut mettre à jour sans toucher au code.",
      challenges: "Afficher des limites administratives précises sur une carte interactive, gérer une langue écrite de droite à gauche aux côtés de l'anglais et du français, et garder le contenu éditorial simple à administrer.",
      solutions:
        "Leaflet affiche des données GeoJSON dérivées d'OpenStreetMap (via Map Tunisia, ODbL). i18next gère l'anglais, le français et l'arabe. Un tableau de bord protégé, adossé à Supabase (Auth, Postgres avec sécurité au niveau des lignes, Storage), administre le contenu.\n\nLe site public fonctionne seul grâce au contenu intégré. Le tableau de bord et l'édition en direct nécessitent un backend Supabase configuré.",
      results: "En ligne sur Netlify, avec prise en charge de GitHub Pages. Le dépôt comprend des tests unitaires, d'interface et de sécurité au niveau des lignes sur un vrai PostgreSQL (Vitest, Testing Library, PGlite).",
    },
  }),
  project({
    slug: "cyberguard-cli",
    category: "security",
    project_status: "completed",
    featured: true,
    sort_order: 1,
    technologies: ["Python 3.10+", "SHA-256", "secrets", "JSON", "Regex", "unittest"],
    website_url: null,
    github_url: "https://github.com/medkerimjbeli-hue/cyberguard-cli",
    started_on: null,
    completed_on: null,
    en: {
      title: "CyberGuard CLI",
      summary: "A defensive security toolkit for the command line, in pure Python with no third-party packages: password analysis and generation, file integrity checks and auth-log analysis.",
      description:
        "CyberGuard CLI (v1.0) bundles four small tools for everyday defensive tasks. It is a learning project, built to practice security fundamentals hands-on, not an enterprise security product.\n\n• Password Strength Analyzer: scores a password out of 6 on length and character variety, rates it WEAK, MODERATE or STRONG, and suggests improvements.\n• Secure Password Generator: 8 to 64 characters from Python's cryptographically secure secrets module.\n• File Integrity Checker: saves SHA-256 baselines and detects later modifications.\n• Authentication Log Analyzer: parses auth.log, counts failed and successful logins, groups failures by IP and flags IPs with 3 or more failures.",
      objectives: "Practice hashing, secure randomness, log parsing, modular project structure and automated testing on realistic defensive tasks.",
      challenges: "Hashing large files without loading them into memory, using randomness that is actually safe for secrets, and reliably extracting IPs from log lines.",
      solutions:
        "Files are hashed in 4 KB chunks. secrets.choice() replaces random. A regular expression extracts IPv4 addresses from failed-login lines and collections.Counter tallies them. Baselines persist as JSON keyed by absolute path.",
      results:
        "A dependency-free CLI covered by unittest tests. The README documents its limits honestly: the analyzer can't detect breached passwords, the baseline file must itself be protected, and flagged IPs are indicators rather than proof. MIT-licensed, intended for educational and defensive use.",
    },
    fr: {
      title: "CyberGuard CLI",
      summary: "Une boîte à outils de sécurité défensive en ligne de commande, en Python pur sans dépendance : analyse et génération de mots de passe, intégrité de fichiers et analyse de journaux d'authentification.",
      description:
        "CyberGuard CLI (v1.0) regroupe quatre petits outils pour des tâches défensives courantes. C'est un projet d'apprentissage, conçu pour pratiquer les fondamentaux de la sécurité, et non un produit de sécurité professionnel.\n\n• Analyseur de robustesse : note un mot de passe sur 6 selon sa longueur et la variété de ses caractères, le classe FAIBLE, MOYEN ou FORT et propose des améliorations.\n• Générateur sécurisé : de 8 à 64 caractères grâce au module secrets de Python, cryptographiquement sûr.\n• Contrôleur d'intégrité : enregistre des empreintes SHA-256 de référence et détecte toute modification ultérieure.\n• Analyseur de journaux : lit auth.log, compte les connexions échouées et réussies, regroupe les échecs par IP et signale les IP à 3 échecs ou plus.",
      objectives: "Pratiquer le hachage, l'aléatoire sécurisé, l'analyse de journaux, la structuration modulaire et les tests automatisés sur des cas défensifs réalistes.",
      challenges: "Hacher de gros fichiers sans les charger en mémoire, utiliser un aléatoire réellement adapté aux secrets et extraire les IP des journaux de façon fiable.",
      solutions:
        "Les fichiers sont hachés par blocs de 4 Ko. secrets.choice() remplace random. Une expression régulière extrait les adresses IPv4 des lignes d'échec et collections.Counter les comptabilise. Les références sont stockées en JSON, indexées par chemin absolu.",
      results:
        "Un outil en ligne de commande sans dépendance, couvert par des tests unittest. Le README expose honnêtement ses limites : l'analyseur ne détecte pas les mots de passe compromis, le fichier de référence doit lui-même être protégé, et une IP signalée est un indice, pas une preuve. Sous licence MIT, à usage éducatif et défensif.",
    },
  }),
  project({
    slug: "space-dodge",
    category: "games",
    project_status: "in_development",
    featured: true,
    sort_order: 2,
    technologies: ["Python", "Pygame", "PyInstaller"],
    // No release is published on GitHub yet, so there's no download link to show.
    website_url: null,
    github_url: "https://github.com/medkerimjbeli-hue/space-dodge",
    started_on: null,
    completed_on: null,
    en: {
      title: "Space Dodge",
      summary: "A free arcade survival game for Windows and the first release from indie-TUN. Dodge the rocks; the longer you last, the faster they get.",
      description:
        "Space Dodge is an endless survival game and indie-TUN's first release: Independent games. Tunisian soul.\n\n• Difficulty scales over time, with faster and more numerous rocks.\n• Best time is saved between sessions.\n• Menu, how-to-play and game-over screens built on a proper state machine.\n• Custom HUD built from sprite assets.\n• Original 8-bit sound effects generated from scratch with Python's standard library.\n• Resizable window and fullscreen toggle (F11).",
      objectives: "Ship a complete, polished small game end to end, from gameplay loop to a distributable Windows build.",
      challenges: "Keeping difficulty fair as it ramps up, organizing screens cleanly, and producing sound without third-party audio assets.",
      solutions: "A state machine drives the screens, difficulty scales with survival time, and the sound effects are synthesized in code. PyInstaller packages the game as a Windows executable.",
      results: "Alpha v0.1, playable on Windows or from source with Python 3.10+. Bugs are being fixed and the code polished as development continues.",
    },
    fr: {
      title: "Space Dodge",
      summary: "Un jeu d'arcade de survie gratuit pour Windows et la première sortie d'indie-TUN. Évitez les rochers : plus vous tenez, plus ils accélèrent.",
      description:
        "Space Dodge est un jeu de survie sans fin et la première sortie d'indie-TUN : Independent games. Tunisian soul.\n\n• La difficulté augmente avec le temps : des rochers plus rapides et plus nombreux.\n• Le meilleur temps est conservé d'une session à l'autre.\n• Écrans de menu, d'aide et de fin de partie gérés par une véritable machine à états.\n• Interface de jeu personnalisée à partir de sprites.\n• Effets sonores 8 bits originaux, générés de zéro avec la bibliothèque standard de Python.\n• Fenêtre redimensionnable et mode plein écran (F11).",
      objectives: "Livrer un petit jeu complet et soigné de bout en bout, de la boucle de jeu jusqu'à une version Windows distribuable.",
      challenges: "Garder une difficulté juste à mesure qu'elle augmente, organiser proprement les écrans et produire du son sans ressources audio externes.",
      solutions: "Une machine à états pilote les écrans, la difficulté suit le temps de survie, et les effets sonores sont synthétisés dans le code. PyInstaller produit un exécutable Windows.",
      results: "Version alpha v0.1, jouable sous Windows ou depuis les sources avec Python 3.10+. Les corrections et le polissage du code se poursuivent.",
    },
  }),
  project({
    slug: "sleepy",
    category: "tools",
    project_status: "completed",
    featured: false,
    sort_order: 3,
    technologies: ["Python", "Tkinter", "Pygame", "PyInstaller"],
    website_url: "https://github.com/medkerimjbeli-hue/too_sleepy_to_be_efficent/releases/tag/v1.0",
    github_url: "https://github.com/medkerimjbeli-hue/too_sleepy_to_be_efficent",
    started_on: null,
    completed_on: null,
    en: {
      title: "Sleepy — Python Alarm Clock",
      summary: "A desktop alarm clock built because neither the phone nor the Windows alarm felt trustworthy. Custom sounds, preview, volume control and snooze.",
      description:
        "Sleepy is a simple desktop alarm clock with a Tkinter interface and Pygame audio.\n\n• Live clock and date display.\n• Alarm set for a specific time.\n• Custom alarm sounds in MP3, WAV or OGG, with preview.\n• Adjustable volume, stop and 5-minute snooze.\n• Basic error handling.\n• A Windows executable on GitHub Releases.",
      objectives: "Solve a small, real personal problem: an alarm he actually trusts.",
      challenges: "Combining a responsive GUI clock with reliable audio playback in one small desktop app.",
      solutions: "Tkinter drives the interface and clock, Pygame handles audio, and PyInstaller packages a single Windows executable.",
      results: "Released as v1.0 with a downloadable Windows executable (unsigned, so Windows may show a warning). MIT-licensed.",
    },
    fr: {
      title: "Sleepy — réveil en Python",
      summary: "Un réveil de bureau né d'un manque de confiance envers les alarmes du téléphone et de Windows. Sons personnalisés, aperçu, réglage du volume et répétition.",
      description:
        "Sleepy est un réveil de bureau simple, avec une interface Tkinter et un son géré par Pygame.\n\n• Affichage de l'heure et de la date en direct.\n• Alarme réglée à une heure précise.\n• Sons personnalisés en MP3, WAV ou OGG, avec aperçu.\n• Volume réglable, arrêt et répétition de 5 minutes.\n• Gestion d'erreurs de base.\n• Un exécutable Windows disponible sur GitHub Releases.",
      objectives: "Résoudre un petit problème bien réel : disposer d'un réveil auquel il peut vraiment se fier.",
      challenges: "Associer une horloge graphique réactive à une lecture audio fiable dans une petite application de bureau.",
      solutions: "Tkinter gère l'interface et l'horloge, Pygame le son, et PyInstaller produit un exécutable Windows unique.",
      results: "Publié en v1.0 avec un exécutable Windows téléchargeable (non signé, Windows peut donc afficher un avertissement). Sous licence MIT.",
    },
  }),
  project({
    slug: "sixonenine",
    category: "games",
    project_status: "in_development",
    featured: false,
    sort_order: 4,
    technologies: ["Java 21", "Fabric", "Minecraft 1.21.1", "Gradle"],
    website_url: null,
    github_url: "https://github.com/medkerimjbeli-hue/SixOneNine",
    started_on: null,
    completed_on: null,
    en: {
      title: "SixOneNine",
      summary: "A Fabric mod for Minecraft 1.21.1 adding a Tunisian-inspired food, farming and potion system: peppers, harissa and the Tharhira effect.",
      description:
        "SixOneNine (v0.1.0) brings a small Tunisian-inspired system into Minecraft.\n\n• Pepper farming: seeds planted on farmland grow through eight stages, like vanilla wheat.\n• Processing: smelt peppers into Dried Peppers, then craft Harissa from two Dried Peppers and a bowl.\n• Tharhira: one custom beneficial status effect combining Speed III and Haste II, shown as a single HUD entry.\n• Brewing: Tharhira I (Water Bottle + Dried Pepper) and Tharhira II (Awkward Potion + Harissa), with vanilla splash and lingering conversions.",
      objectives: "Learn Java game modding by turning a piece of Tunisian food culture into gameplay.",
      challenges: "Fitting custom crops, items, recipes, a status effect and brewing recipes into the Fabric and Minecraft 1.21.1 APIs.",
      solutions: "Built on Fabric Loader and Fabric API with Java 21 and the Gradle wrapper.",
      results: "Early development build 0.1.0. Features are being tested and refined.",
    },
    fr: {
      title: "SixOneNine",
      summary: "Un mod Fabric pour Minecraft 1.21.1 qui ajoute un système d'alimentation, d'agriculture et de potions d'inspiration tunisienne : piments, harissa et effet Tharhira.",
      description:
        "SixOneNine (v0.1.0) intègre à Minecraft un petit système inspiré de la Tunisie.\n\n• Culture du piment : les graines plantées sur terre labourée poussent en huit étapes, comme le blé.\n• Transformation : on fait sécher les piments au four, puis on fabrique de la harissa avec deux piments séchés et un bol.\n• Tharhira : un effet bénéfique personnalisé qui combine Vitesse III et Célérité II, affiché comme un seul effet.\n• Alchimie : Tharhira I (fiole d'eau + piment séché) et Tharhira II (potion étrange + harissa), avec les conversions habituelles en potions jetables et persistantes.",
      objectives: "Apprendre le modding en Java en transformant un élément de la culture culinaire tunisienne en mécanique de jeu.",
      challenges: "Intégrer cultures, objets, recettes, effet personnalisé et recettes d'alchimie dans les API de Fabric et de Minecraft 1.21.1.",
      solutions: "Développé avec Fabric Loader et Fabric API, en Java 21, avec le wrapper Gradle.",
      results: "Version de développement 0.1.0. Les fonctionnalités sont en cours de test et d'ajustement.",
    },
  }),
  project({
    slug: "masroufi",
    category: "tools",
    project_status: "completed",
    featured: false,
    sort_order: 5,
    technologies: ["Python 3.10+", "File handling"],
    website_url: null,
    github_url: "https://github.com/medkerimjbeli-hue/Masroufi",
    started_on: null,
    completed_on: null,
    en: {
      title: "Masroufi",
      summary: "A lightweight command-line expense tracker in Python: add, view, search by date, total and clear expenses, stored in a local text file.",
      description:
        "Masroufi is a terminal expense tracker built as a Python practice project.\n\n• Add an expense with date, item, description and price.\n• View all expenses or search them by date.\n• Calculate total spending.\n• Clear records while keeping the file header.\n• Local persistence in a pipe-separated text file, with no database.",
      objectives: "Reinforce programming fundamentals: functions and modules, lists and strings, file handling and exception handling.",
      challenges: "",
      solutions: "",
      results: "A working modular CLI. Planned improvements include better input validation, categories and monthly reports.",
    },
    fr: {
      title: "Masroufi",
      summary: "Un gestionnaire de dépenses léger en ligne de commande, en Python : ajouter, consulter, rechercher par date, totaliser et effacer des dépenses stockées dans un fichier texte local.",
      description:
        "Masroufi est un gestionnaire de dépenses pour le terminal, réalisé comme projet d'entraînement en Python.\n\n• Ajouter une dépense avec date, article, description et prix.\n• Afficher toutes les dépenses ou les rechercher par date.\n• Calculer le total des dépenses.\n• Effacer les enregistrements en conservant l'en-tête du fichier.\n• Stockage local dans un fichier texte délimité par des barres verticales, sans base de données.",
      objectives: "Consolider les fondamentaux : fonctions et modules, listes et chaînes, gestion de fichiers et des exceptions.",
      challenges: "",
      solutions: "",
      results: "Un outil en ligne de commande modulaire et fonctionnel. Améliorations prévues : validation des saisies, catégories et rapports mensuels.",
    },
  }),
];

type ExperienceInput = Omit<Experience, "status" | "media_url" | "location"> & { location?: string | null };
const exp = (e: ExperienceInput): Experience => ({ location: null, media_url: null, status: "published", ...e });

export const experiences: Experience[] = [
  exp({
    id: "exp-tunivisions",
    organization: "Tunivisions ESGITECH · Tunivisions Foundation",
    kind: "leadership",
    role: L("Founding President", "Président fondateur"),
    description: L(
      "Founded the ESGITECH club of Tunivisions, a Tunisian leadership foundation recognized as Africa's number one through the CSO award, and built it from the ground up.",
      "Fondation du club ESGITECH de Tunivisions, fondation tunisienne de leadership reconnue numéro un en Afrique par le prix CSO, et construction du club à partir de zéro.",
    ),
    responsibilities: LL(
      [
        "Founded the club and set up its departments.",
        "Built a 10-student executive board from scratch.",
        "Obtained school approval, with ESGITECH as main partner.",
        "Designed, organized and presented Integration Day (October 7, 2026): 120 students.",
        "Organized and presented Decode the Club (October 28, 2026): 20 members.",
      ],
      [
        "Fondation du club et mise en place de ses départements.",
        "Constitution d'un bureau exécutif de 10 étudiants à partir de zéro.",
        "Obtention de l'agrément de l'école, avec ESGITECH comme partenaire principal.",
        "Conception, organisation et animation de l'Integration Day (7 octobre 2026) : 120 étudiants.",
        "Organisation et animation de Decode the Club (28 octobre 2026) : 20 membres.",
      ],
    ),
    location: "ESGITECH, Tunisia",
    start_date: "2026-10-01",
    end_date: null,
    is_current: true,
    link_url: null,
  }),
  exp({
    id: "exp-indie-tun",
    organization: "indie-TUN",
    kind: "leadership",
    role: L("Founder", "Fondateur"),
    description: L(
      "Independent games. Tunisian soul. An independent game studio creating original games with accessible technologies, starting with Python and Pygame. First release: Space Dodge.",
      "Independent games. Tunisian soul. Un studio indépendant qui crée des jeux originaux avec des technologies accessibles, à commencer par Python et Pygame. Première sortie : Space Dodge.",
    ),
    responsibilities: LL(
      ["Founded the studio and its identity.", "Designed, developed and released Space Dodge (Alpha v0.1) for Windows."],
      ["Création du studio et de son identité.", "Conception, développement et publication de Space Dodge (alpha v0.1) pour Windows."],
    ),
    start_date: "2026-08-01",
    end_date: null,
    is_current: true,
    link_url: "https://indie-tun-void.lovable.app",
  }),
  exp({
    id: "exp-jcet",
    organization: "JCI Tunisia · JCET",
    kind: "volunteering",
    role: L("Presenter & Facilitator", "Présentateur et formateur"),
    description: L(
      "Certified presenter and facilitator delivering training sessions to young people and students from JCI and scouting organizations.",
      "Présentateur et formateur certifié, animant des sessions de formation auprès de jeunes et d'étudiants issus de la JCI et du scoutisme.",
    ),
    responsibilities: LL(
      [
        "Certified by the JCET national board (2025–2026 period).",
        "Delivered 5 sessions, about 200 total participations.",
        "Topics: audiovisual skills, leadership and communication.",
      ],
      [
        "Certifié par le bureau national JCET (période 2025–2026).",
        "5 sessions animées, environ 200 participations au total.",
        "Thèmes : compétences audiovisuelles, leadership et communication.",
      ],
    ),
    start_date: "2026-08-01",
    end_date: null,
    is_current: true,
    link_url: null,
  }),
  exp({
    id: "exp-wba-media",
    organization: "We Are Ben Arous",
    kind: "volunteering",
    role: L("Media Assistant", "Assistant média"),
    description: L(
      "Content production and audience growth for a regional media page about Ben Arous: graphics, short videos and social media.",
      "Production de contenu et croissance de l'audience d'une page médiatique régionale consacrée à Ben Arous : visuels, vidéos courtes et réseaux sociaux.",
    ),
    responsibilities: LL(
      [
        "Produced 20+ graphic and video pieces.",
        "Reached 1.5M+ people on Instagram and 1.2M+ on Facebook.",
        "Contributed to 1,200+ new followers.",
      ],
      [
        "Plus de 20 visuels et vidéos réalisés.",
        "Plus de 1,5 million de personnes touchées sur Instagram et plus de 1,2 million sur Facebook.",
        "Contribution à plus de 1 200 nouveaux abonnés.",
      ],
    ),
    location: "Ben Arous",
    start_date: "2026-05-01",
    end_date: null,
    is_current: true,
    link_url: null,
  }),
  exp({
    id: "exp-jci-erriadh",
    organization: "Junior Chamber International · OLM Erriadh",
    kind: "leadership",
    role: L("President", "Président"),
    description: L(
      "Took over the presidency of the local organization after the departure of the previously elected president, leading its team, events and communication.",
      "Reprise de la présidence de l'organisation locale après le départ du président précédemment élu, à la tête de l'équipe, des événements et de la communication.",
    ),
    responsibilities: LL(
      [
        "Led a team of 6 vice presidents.",
        "Organized integration days across 3 public universities.",
        "Took part in spring sittings with 500+ JCI members in Zone A.",
        "Took part in 3+ facilitation sessions: about 800 attendees from 20 local organizations.",
        "Zone A Top 1 and National Top 3 in English Public Speaking.",
        "Created graphic and social media content; wrote meeting minutes and organizational documents.",
      ],
      [
        "Direction d'une équipe de 6 vice-présidents.",
        "Organisation de journées d'intégration dans 3 universités publiques.",
        "Participation aux sessions de printemps réunissant plus de 500 membres JCI de la zone A.",
        "Participation à plus de 3 sessions de formation : environ 800 participants issus de 20 organisations locales.",
        "1er de la zone A et 3e au niveau national en prise de parole en anglais.",
        "Création de contenus graphiques et pour les réseaux sociaux ; rédaction des procès-verbaux et documents internes.",
      ],
    ),
    start_date: "2025-06-01",
    end_date: null,
    is_current: true,
    link_url: null,
  }),
  exp({
    id: "exp-scouts-rades",
    organization: "Scouts · Radès Group",
    kind: "volunteering",
    role: L("Media Manager", "Responsable média"),
    description: L("Ran the group's communication and social media.", "Gestion de la communication et des réseaux sociaux du groupe."),
    responsibilities: LL(
      ["Produced 10+ graphic and video pieces.", "Reached 3,000+ people on Facebook.", "Contributed to 180+ new followers."],
      ["Plus de 10 visuels et vidéos réalisés.", "Plus de 3 000 personnes touchées sur Facebook.", "Contribution à plus de 180 nouveaux abonnés."],
    ),
    location: "Radès",
    start_date: "2024-01-01",
    end_date: "2025-11-01",
    is_current: false,
    link_url: null,
  }),
  exp({
    id: "exp-scouts-hammam-lif",
    organization: "Scouts · Hammam-Lif Group",
    kind: "volunteering",
    role: L("Media Manager", "Responsable média"),
    description: L("Ran the group's communication and social media.", "Gestion de la communication et des réseaux sociaux du groupe."),
    responsibilities: LL(
      ["Produced 30+ graphic and video pieces.", "Reached 25,000+ people on Facebook.", "Contributed to 200+ new followers."],
      ["Plus de 30 visuels et vidéos réalisés.", "Plus de 25 000 personnes touchées sur Facebook.", "Contribution à plus de 200 nouveaux abonnés."],
    ),
    location: "Hammam-Lif",
    start_date: "2023-12-01",
    end_date: "2024-11-01",
    is_current: false,
    link_url: null,
  }),
  exp({
    id: "exp-cyclamen",
    organization: "Cyclamen Web TV Association",
    kind: "volunteering",
    role: L("Director", "Directeur"),
    description: L(
      "Joined as a journalist and camera operator, then grew into the director role, leading coverage and the production team.",
      "Arrivé comme journaliste et cadreur, puis promu directeur, à la tête de la couverture des événements et de l'équipe de production.",
    ),
    responsibilities: LL(
      [
        "Progression: journalist and camera operator, then director.",
        "Led a team of 12.",
        "Covered press events for the Embassy of Canada.",
        "Covered a conference involving 10 embassies.",
        "Contributed to the association's expansion to 12+ Tunisian governorates, each with its own branch.",
      ],
      [
        "Parcours : journaliste et cadreur, puis directeur.",
        "Direction d'une équipe de 12 personnes.",
        "Couverture d'événements de presse pour l'ambassade du Canada.",
        "Couverture d'une conférence réunissant 10 ambassades.",
        "Contribution à l'expansion de l'association dans plus de 12 gouvernorats tunisiens, chacun doté de sa propre antenne.",
      ],
    ),
    start_date: "2018-11-01",
    end_date: null,
    is_current: true,
    link_url: null,
  }),
  exp({
    id: "exp-crt",
    organization: "CRT · Local Committee H-Chât",
    kind: "volunteering",
    role: L("Communications Team Member", "Membre de l'équipe communication"),
    description: L("Communication team member, 2023–2024.", "Membre de l'équipe communication, 2023–2024."),
    responsibilities: LL([], []),
    start_date: null,
    end_date: null,
    is_current: false,
    link_url: null,
  }),
  exp({
    id: "exp-ichl",
    organization: "ICHL 2023",
    kind: "volunteering",
    role: L("Media Manager", "Responsable média"),
    description: L("Media manager for the 2023 edition.", "Responsable média de l'édition 2023."),
    responsibilities: LL([], []),
    start_date: null,
    end_date: null,
    is_current: false,
    link_url: null,
  }),
];

export const education: Education[] = [
  {
    id: "edu-esgitech",
    institution: "ESGITECH, Tunisia",
    degree: L("Software Engineering and Computer Systems", "Génie logiciel et systèmes informatiques"),
    field: L("Cybersecurity specialization", "Spécialisation cybersécurité"),
    description: L("Engineering programme in computer science, September 2026 – July 2031.", "Cursus d'ingénieur en informatique, septembre 2026 – juillet 2031."),
    start_date: "2026-09-01",
    end_date: "2031-07-01",
    is_current: true,
    status: "published",
  },
  {
    id: "edu-bac",
    institution: "High school",
    degree: L("Baccalaureate in Computer Science", "Baccalauréat en informatique"),
    field: L("Grade: 18.75/20", "Moyenne : 18,75/20"),
    description: L("Graduated in 2025 with 18.75/20.", "Obtenu en 2025 avec 18,75/20."),
    start_date: null,
    end_date: "2025-07-01",
    is_current: false,
    status: "published",
  },
];

export const achievements: Achievement[] = (
  [
    {
      id: "ach-speaking",
      kind: "competition",
      title: L("English Public Speaking: Zone A Top 1 · National Top 3", "Prise de parole en anglais : 1er de la zone A · 3e national"),
      description: L("Public speaking competition of JCI Tunisia (JCET).", "Concours de prise de parole de la JCI Tunisie (JCET)."),
      issuer: "JCI Tunisia · JCET",
      achieved_on: "2026-03-01",
    },
    {
      id: "ach-ctf",
      kind: "competition",
      title: L("National CTF: participant", "CTF national : participant"),
      description: L("Capture-the-flag cybersecurity competition.", "Compétition de cybersécurité de type capture du drapeau."),
      issuer: "Ministry of Youth and Sports · National Youth Observatory",
      achieved_on: "2026-07-01",
    },
    {
      id: "ach-awareness",
      kind: "milestone",
      title: L("Cybersecurity awareness event: participant", "Événement de sensibilisation à la cybersécurité : participant"),
      description: L("Project focused on phishing and cyberattack awareness.", "Projet consacré à la sensibilisation au phishing et aux cyberattaques."),
      issuer: "Ministry of Youth and Sports · National Youth Observatory",
      achieved_on: "2025-07-01",
    },
    {
      id: "ach-chess",
      kind: "award",
      title: L("Regional Chess Champion", "Champion régional d'échecs"),
      description: L("Regional chess championship.", "Championnat régional d'échecs."),
      issuer: "Ministry of Education, Tunisia",
      achieved_on: "2016-12-01",
    },
  ] as const
).map((a): Achievement => ({ ...a, evidence_url: null, image_url: null, status: "published" }));

export const certifications: Certification[] = [
  {
    id: "cert-jcet",
    name: L("JCI Presenter & Facilitator", "Présentateur et formateur JCI"),
    issuer: "JCET National Board · JCI Tunisia",
    issued_on: null,
    expires_on: null,
    credential_id: null,
    credential_url: null,
    image_url: null,
    status: "published",
  },
];

/** Shown as "certified for 2025–2026" alongside the credential; no exact issue date is documented. */
export const certificationPeriods: Record<string, string> = { "cert-jcet": "2025–2026" };

/**
 * Learning tracks the owner has followed. Their exact credential titles and completion status
 * couldn't be verified (no CV or credential links available), so they are presented as learning,
 * not as earned certifications.
 */
export const learningTracks: { name: string; provider: string | null }[] = [
  { name: "CCNA 1 & 2", provider: "Cisco" },
  { name: "C Essentials", provider: "Cisco" },
  { name: "DevNet Associate", provider: "Cisco" },
  { name: "Python Essentials", provider: null },
  { name: "AI Fundamentals", provider: null },
  { name: "Introduction to Data Science", provider: null },
  { name: "Data Science Essentials with Python", provider: null },
  { name: "LLM Prompt Engineering", provider: "NVIDIA" },
  { name: "Data Analyst", provider: "IBM" },
  { name: "Generative AI", provider: "IBM" },
  { name: "Blockchain", provider: null },
];

const skillGroups: Record<string, string[]> = {
  programming: ["Python", "JavaScript", "TypeScript", "Java", "HTML", "CSS", "SQL"],
  frameworks: ["React", "Tailwind CSS", "Vite", "React Router", "i18next", "Leaflet", "Pygame", "Tkinter", "Fabric"],
  security: ["Defensive security", "Password security", "Cryptographic hashing", "File integrity monitoring", "Log analysis", "CTF", "Security awareness"],
  tools: ["Git", "GitHub", "Supabase", "PyInstaller", "Gradle", "Vitest", "unittest", "Netlify"],
  media: ["Photography", "Videography", "Video editing", "Adobe Photoshop", "Graphic design", "Social media management", "Digital marketing", "Journalism", "Audiovisual production"],
  leadership: ["Team leadership", "Public speaking", "Facilitation", "Project management", "Event management", "Communication"],
};

export const skills: Skill[] = Object.entries(skillGroups).flatMap(([category, names], g) =>
  names.map((name, i) => ({ id: `skill-${g}-${i}`, name, category, level: null, status: "published" as const, sort_order: g * 100 + i })),
);

/** French names for skills whose English name isn't used as-is in French. */
export const skillNamesFr: Record<string, string> = {
  "Defensive security": "Sécurité défensive",
  "Password security": "Sécurité des mots de passe",
  "Cryptographic hashing": "Hachage cryptographique",
  "File integrity monitoring": "Contrôle d'intégrité des fichiers",
  "Log analysis": "Analyse de journaux",
  "Security awareness": "Sensibilisation à la sécurité",
  "Photography": "Photographie",
  "Videography": "Vidéographie",
  "Video editing": "Montage vidéo",
  "Graphic design": "Design graphique",
  "Social media management": "Gestion des réseaux sociaux",
  "Digital marketing": "Marketing digital",
  "Journalism": "Journalisme",
  "Audiovisual production": "Production audiovisuelle",
  "Team leadership": "Direction d'équipe",
  "Public speaking": "Prise de parole en public",
  "Facilitation": "Animation de formations",
  "Project management": "Gestion de projet",
  "Event management": "Gestion d'événements",
  "Communication": "Communication",
};

/** CEFR levels. "Native" is localized by the dictionary. */
export const languages: { code: string; name: Localized; level: string }[] = [
  { code: "ar", name: L("Arabic", "Arabe"), level: "native" },
  { code: "en", name: L("English", "Anglais"), level: "B2" },
  { code: "fr", name: L("French", "Français"), level: "B1" },
  { code: "es", name: L("Spanish", "Espagnol"), level: "A2" },
  { code: "ru", name: L("Russian", "Russe"), level: "A2" },
  { code: "it", name: L("Italian", "Italien"), level: "A1–A2" },
];

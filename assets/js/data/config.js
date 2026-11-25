// ============================================================
//  CONFIGURATION DU PORTFOLIO
//  👉 C'est le seul fichier à modifier pour changer le contenu :
//     projets, technos, parcours, contact... Le reste s'adapte tout seul.
//  Les textes peuvent garder leurs accents : ils sont retirés
//  automatiquement là où la police pixel ne sait pas les dessiner.
// ============================================================
const portfolioConfig = {

    // ---------- CONTACT ----------
    // Pour recevoir les messages par e-mail :
    //  1. crée un formulaire gratuit sur https://formspree.io
    //  2. colle ici son identifiant (ex : 'xyzabcd' pour https://formspree.io/f/xyzabcd)
    // Sans identifiant, le bouton "Envoyer" ouvre la messagerie du visiteur
    // vers l'adresse `email` ci-dessous.
    contact: {
        formspreeId: '',
        email: 'suzonz.dev@gmail.com'
    },

    // ---------- PROJETS (dossiers de la fenêtre "Projets") ----------
    // images : captures dans assets/images/projets/ (la 1re est affichée en grand)
    // phone  : true si les captures sont des écrans de téléphone (en hauteur)
    // points : ce que montre le projet (liste à puces)
    // github : lien du dépôt  |  demo : lien du site en ligne (optionnel)
    // exe    : si présent, le projet se lance dans une fenêtre du portfolio
    //          { file: nom affiché, url: page à charger, note: conseil d'utilisation }
    // technos: identifiants de la liste `technos` plus bas
    projects: [
        {
            id: 'proximity',
            name: 'Proximity',
            description: 'Une application mobile en ligne sur l\'App Store et Google Play, qui remet le commerce local au centre. Les habitants trouvent les boutiques, artisans et prestataires près de chez eux, sur une liste ou sur une carte. Les commerçants y créent leur vitrine et gèrent leur catalogue de produits ou de services.',
            points: [
                'Application iOS et Android avec React Native et Expo, publiée sur les stores avec EAS Build',
                'API Node.js / Express avec Prisma et PostgreSQL, connexion par JWT, Google ou Apple',
                'Carte interactive et géolocalisation des commerces, SIRET vérifié avec l\'API Sirene',
                'Paiements et abonnements des commerçants avec Stripe, notifications push',
                'Projet en équipe de 3, plus de 300 fichiers de tests (Jest)'
            ],
            technos: ['react-native', 'expo', 'react', 'tailwind', 'nodejs', 'express', 'prisma', 'jest', 'git'],
            github: '',
            demo: '',
            links: [
                { label: 'App Store', url: 'https://apps.apple.com/fr/app/id6769840136' },
                { label: 'Google Play', url: 'https://play.google.com/store/apps/details?id=fr.proximityapp' }
            ],
            images: ['proximity/ouverture.jpg', 'proximity/accueil.jpg', 'proximity/connexion.jpg', 'proximity/carte.jpg'],
            phone: true,
            icon: 'projets/proximity/icon.png'
        },
        {
            id: 'la-hotte',
            name: 'La Hotte',
            description: 'Des listes de Noël partagées. Chacun note ses envies et les range dans des groupes (Famille, Amis, Collègues…). Les membres d\'un groupe réservent un cadeau, cotisent ensemble ou proposent un cadeau hors liste. Et personne ne voit jamais ce qu\'on lui prépare.',
            points: [
                'Confidentialité garantie côté serveur : les règles Row Level Security de PostgreSQL décident ce que chaque personne reçoit',
                'Connexion sans mot de passe, par lien magique envoyé par e-mail (Supabase)',
                'Secret Santa avec tirage au sort côté serveur et exclusions, réservations mises à jour en direct',
                'Enfants sans compte gérés par plusieurs parents, récapitulatif quotidien par e-mail',
                'Tests des règles de la base (PGlite) et tests d\'interface (Playwright), relancés par GitHub Actions'
            ],
            technos: ['nextjs', 'react', 'typescript', 'sql', 'git'],
            github: 'https://github.com/Suzonz/la-hotte',
            demo: 'https://la-hotte-alpha.vercel.app',
            images: ['la-hotte/ma-liste.png', 'la-hotte/liste-d-alice.png', 'la-hotte/ce-que-j-offre.png', 'la-hotte/secret-santa.png'],
            icon: 'projets/la-hotte/icon.svg'
        },
        {
            id: 'cat-invader',
            name: 'Cat Invader',
            description: 'Un jeu d\'arcade en pixel art inspiré de Space Invaders (1978)… avec des chats. Des vagues de chats affamés descendent vers toi : lance-leur des poissons avant qu\'ils ne t\'atteignent !',
            points: [
                '10 vagues, 2 boss et 6 bonus (tir triple, chats gelés, bouclier…)',
                'Sprites en pixel art et sons 8-bit générés directement dans le code (Canvas, Web Audio API)',
                'Les 5 meilleurs scores sont sauvegardés dans le navigateur'
            ],
            technos: ['html', 'css', 'javascript'],
            github: 'https://github.com/Suzonz/cat-invader',
            demo: 'https://suzonz.github.io/cat-invader/',
            images: ['cat-invader/gameplay.png', 'cat-invader/title.png', 'cat-invader/intro.png', 'cat-invader/boss.png'],
            exe: {
                file: 'Cat_Invader.exe',
                url: 'https://suzonz.github.io/cat-invader/',
                note: 'Clique dans le jeu puis joue au clavier : ← → pour bouger, ESPACE pour lancer un poisson.'
            },
            icon: 'projets/cat-invader/icon.png'
        },
        {
            id: 'chrono-exe',
            name: 'Chrono.exe',
            description: 'Un suivi du temps d\'écran façon arcade. Une extension Chrome mesure ce que tu fais dans ton navigateur, et l\'application montre où est passé ton temps : catégories, sites, productivité, comparaison avec la veille ou la semaine passée. Tout reste sur ton ordinateur.',
            points: [
                'Extension Chrome (Manifest V3) reliée à l\'application en temps réel (Server-Sent Events)',
                'API Next.js validée avec Zod, base de données locale avec Prisma + SQLite',
                'Tests unitaires et d\'intégration avec Jest : 86 % de couverture, vérifiée par la CI GitHub Actions',
                'Lanceur Windows : le bouton ▶ de l\'extension démarre le serveur tout seul'
            ],
            technos: ['nextjs', 'react', 'typescript', 'tailwind', 'prisma', 'jest'],
            github: 'https://github.com/Suzonz/chrono-exe',
            demo: '',
            images: ['chrono-exe/today.png', 'chrono-exe/history-week.png', 'chrono-exe/history-month.png', 'chrono-exe/settings-categories.png', 'chrono-exe/extension-popup.png'],
            icon: 'projets/chrono-exe/icon.png'
        }
    ],

    // ---------- TECHNOLOGIES (icônes dans assets/images/techno/) ----------
    // type : affiché dans la fenêtre "Propriétés" (double-clic sur une techno)
    // svg  : l'icône est un .svg au lieu d'un .png
    // Les projets liés sont retrouvés tout seuls à partir des projets plus haut.
    technos: [
        { id: 'html', label: 'HTML', type: 'Langage (front-end)', info: 'La structure des pages web.' },
        { id: 'css', label: 'CSS', type: 'Langage (front-end)', info: 'La mise en forme des pages web.' },
        { id: 'javascript', label: 'JavaScript', type: 'Langage', info: 'Le langage du navigateur, et du serveur avec Node.js.' },
        { id: 'php', label: 'PHP', type: 'Langage (back-end)', info: 'Langage côté serveur.' },
        { id: 'sql', label: 'SQL', type: 'Base de données', info: 'Le langage des bases de données relationnelles.' },
        { id: 'mysql', label: 'MySQL', type: 'Base de données', info: 'Base de données relationnelle.' },
        { id: 'mongodb', label: 'Mongo DB', type: 'Base de données', info: 'Base de données NoSQL, orientée documents.' },
        { id: 'express', label: 'Express', type: 'Framework (back-end)', info: 'Framework pour créer des API avec Node.js.' },
        { id: 'symfony', label: 'Symfony', type: 'Framework (back-end)', info: 'Framework PHP.', svg: true },
        { id: 'twig', label: 'Twig', type: 'Moteur de templates', info: 'Les gabarits HTML de Symfony.' },
        { id: 'prisma', label: 'Prisma', type: 'ORM', info: 'Accès à la base de données depuis Node.js / TypeScript.' },
        { id: 'mongoose', label: 'Mongoose', type: 'ODM', info: 'Accès à MongoDB depuis Node.js.' },
        { id: 'nodejs', label: 'Node JS', type: 'Environnement (back-end)', info: 'JavaScript côté serveur.' },
        { id: 'typescript', label: 'TypeScript', type: 'Langage', info: 'JavaScript avec des types.', svg: true },
        { id: 'react', label: 'React', type: 'Bibliothèque (front-end)', info: 'Interfaces web en composants.', svg: true },
        { id: 'nextjs', label: 'Next.js', type: 'Framework (full-stack)', info: 'Framework React : pages et API dans le même projet.', svg: true },
        { id: 'react-native', label: 'React Native', type: 'Framework (mobile)', info: 'Applications iOS et Android avec React.', svg: true },
        { id: 'expo', label: 'Expo', type: 'Outil (mobile)', info: 'Développer, tester et publier une app React Native.', svg: true },
        { id: 'figma', label: 'Figma', type: 'Outil (design)', info: 'Maquettes et prototypes d\'interfaces.' },
        { id: 'git', label: 'Git', type: 'Outil', info: 'Gestion de versions du code, avec GitHub.' },
        { id: 'jest', label: 'Jest', type: 'Outil (tests)', info: 'Tests automatisés en JavaScript.' },
        { id: 'bootstrap', label: 'Bootstrap', type: 'Framework CSS', info: 'Composants et grille CSS prêts à l\'emploi.' },
        { id: 'tailwind', label: 'Tailwind', type: 'Framework CSS', info: 'CSS en classes utilitaires (NativeWind sur mobile).' }
    ],

    // Colonne de gauche de la fenêtre Technologies
    methodes: [
        { titre: 'Gestion de projet', items: [
            { label: 'Scrum', glyph: 'S' },
            { label: 'Kanban', glyph: 'K' },
            { label: 'Merise', glyph: 'm' }
        ]},
        { titre: 'Design patterns (Singleton, MVC)', items: [
            { label: 'UML', glyph: 'U' }
        ]}
    ],

    // ---------- PARCOURS (du plus récent au plus ancien) ----------
    parcours: [
        {
            periode: 'Depuis janvier 2026',
            titre: 'Développeuse web et mobile en alternance',
            lieu: 'Proximity',
            description: "Application mobile publiée sur l'App Store et Google Play, qui relie les habitants aux commerces de leur quartier. Développement avec React Native, Expo, Node.js, Express et Prisma."
        },
        {
            periode: '2025',
            titre: 'Formation Développeur Web et Web Mobile',
            lieu: 'École Ri7, Aubagne',
            description: "Projets réalisés : un site pédagogique responsive et accessible (HTML, CSS), PotiChat, un jeu narratif interactif avec statistiques en temps réel et ambiance sonore (JavaScript), et une application de gestion d'utilisateurs (PHP, MySQL)."
        },
        {
            periode: '2018 – 2024',
            titre: 'Réceptionniste, puis cheffe de réception',
            lieu: 'Différents établissements',
            description: "Coordination d'équipe, gestion des plannings et des imprévus, accueil d'une clientèle française et internationale. Un poste qui demande rigueur, organisation, réactivité et autonomie."
        },
        {
            periode: '2015 – 2016',
            titre: 'Fille au pair',
            lieu: 'AupairCare, Baltimore (États-Unis)',
            description: 'Immersion linguistique, adaptation rapide à un nouvel environnement et autonomie dans la gestion des responsabilités du quotidien.'
        }
    ],

    // ---------- LANGUES ----------
    langues: ['Français : langue maternelle', 'Anglais : bilingue'],

    // ---------- ICÔNES DU BUREAU ----------
    // Comme sous Windows 98 : les icônes du système en première colonne,
    // puis des raccourcis (petite flèche) vers ce qu'on cherche le plus.
    // Tout le reste est rangé dans Mes documents, Program Files
    // et le Panneau de configuration (via le Poste de travail).
    desktop: {
        system: [
            { id: 'poste', label: 'Poste de travail', image: 'icone-poste.svg' },
            { id: 'docs', label: 'Mes documents', image: 'icone-documents.svg' },
            { id: 'corbeille', label: 'Corbeille', image: 'icone-corbeille.svg' }
        ],
        shortcuts: [
            { id: 'projects', label: 'Projets', image: 'icone-projet.png' },
            { id: 'cv', label: 'CV', image: 'icone-cv.png' },
            { id: 'contact', label: 'Contact', image: 'icone-contact.png' }
        ]
    },

    // Entrées du menu Démarrer (dans l'ordre)
    startMenu: [
        { id: 'docs', label: 'Mes documents', image: 'icone-documents.svg' },
        { id: 'projects', label: 'Projets', image: 'icone-projet.png' },
        { id: 'techno', label: 'Technologies', image: 'icone-techno.png' },
        { id: 'parcours', label: 'Parcours', image: 'icone-parcours.svg' },
        { id: 'cv', label: 'CV', image: 'icone-cv.png' },
        { id: 'contact', label: 'Contact', image: 'icone-contact.png' }
    ]
};

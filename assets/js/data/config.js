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
    // ri7    : true pour un projet de la formation (rangé dans « Projets Ri7 »)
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
                note: 'Clique dans le jeu puis joue au clavier : ← → pour bouger, ESPACE pour lancer un poisson.',
                keyboard: true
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
        },

        // ---------- Projets de la formation (ri7: true) ----------
        // Rangés dans le sous-dossier « Projets Ri7 », du plus récent au plus ancien.
        {
            id: '40fit', ri7: true,
            name: '40fit',
            description: 'Une application de défis sportifs : 15 épreuves (pompes, tractions, planche, course…) rangées en trois catégories. Chacun crée son compte, choisit un défi et enregistre son résultat.',
            points: [
                'Entités Doctrine (utilisateurs, défis, catégories, résultats) et migrations',
                'Inscription et connexion avec le composant Security de Symfony, formulaires Symfony',
                'Une commande Symfony qui importe les défis depuis un fichier JSON',
                'Environnement Docker : FrankenPHP et PostgreSQL'
            ],
            technos: ['symfony', 'php', 'twig', 'git'],
            github: 'https://github.com/Suzonz/40fit'
        },
        {
            id: 'pong', ri7: true,
            name: 'Pong',
            description: 'Un site pour trouver des partenaires de ping-pong. On publie une annonce (lieu, date, nombre de places), elle apparaît sur une carte, et les autres joueurs s\'y inscrivent. Projet en équipe.',
            points: [
                'Interface React avec React Router, React Query et Zustand',
                'Carte MapLibre, adresses proposées pendant la saisie',
                'API Express et Prisma (PostgreSQL) : comptes, connexion par JWT, annonces et inscriptions',
                'Tests unitaires, d\'intégration et fonctionnels (Jest, Supertest, Vitest), Docker et GitHub Actions'
            ],
            technos: ['react', 'tailwind', 'nodejs', 'express', 'prisma', 'jest', 'git'],
            github: '',
            links: [
                { label: 'GitHub (interface)', url: 'https://github.com/Suzonz/Pong-front' },
                { label: 'GitHub (serveur)', url: 'https://github.com/Suzonz/Pong-back' }
            ]
        },
        {
            id: 'monobloc', ri7: true,
            name: 'Monobloc',
            description: 'Mon premier serveur en JavaScript : une application Express avec inscription et connexion, des pages Twig et une base MySQL gérée par Prisma.',
            points: [
                'Organisation en routes, contrôleurs et vues',
                'Mots de passe chiffrés avec bcrypt, grâce à une extension Prisma',
                'Schéma Prisma découpé en modèles (utilisateurs, livres), avec migrations'
            ],
            technos: ['nodejs', 'express', 'prisma', 'twig', 'mysql'],
            github: 'https://github.com/Suzonz/Monobloc'
        },
        {
            id: 'potichat', ri7: true,
            name: 'PotiChat',
            description: 'Un jeu au tour par tour façon Pokémon : en te promenant dans la forêt, tu croises un PotiChat sauvage. Sauf qu\'ici, on ne le combat pas et on ne le capture pas : on essaie de gagner son cœur. Joue avec lui, caresse-le, donne-lui des friandises… avant que ta santé mentale ne tombe à zéro.',
            points: [
                'Deux jauges mises à jour à chaque action (affection, santé mentale), avec une part de hasard',
                'Le chat agit aussi de lui-même : il t\'ignore, fait sa toilette, crache ou griffe',
                'Musique d\'ambiance, couleurs qui changent selon le tour (toi ou le chat)'
            ],
            technos: ['html', 'css', 'javascript'],
            github: 'https://github.com/Suzonz/PotiChat',
            demo: 'https://suzonz.github.io/PotiChat/',
            exe: {
                file: 'PotiChat.exe',
                url: 'https://suzonz.github.io/PotiChat/',
                note: 'Choisis une action avec les boutons, puis clique sur « Continuer » pour voir comment réagit PotiChat.'
            }
        },
        {
            id: 'reseau-social', ri7: true,
            name: 'Réseau social',
            description: 'Un petit réseau social en PHP : on crée un compte, on se connecte et on publie des messages, qu\'on peut ensuite modifier ou supprimer.',
            points: [
                'Architecture MVC écrite à la main : routeur, contrôleurs, modèles et vues',
                'Requêtes préparées avec PDO, mots de passe chiffrés',
                'Connexion gardée en session'
            ],
            technos: ['php', 'sql', 'mysql', 'css'],
            github: 'https://github.com/Suzonz/socialNetwork',
            demo: 'https://suzonz.github.io/socialNetwork/'
        },
        {
            id: 'liste-utilisateurs', ri7: true,
            name: 'Liste d\'utilisateurs',
            description: 'Une application de gestion d\'utilisateurs : ajouter, modifier ou supprimer quelqu\'un, avec son pseudo, son e-mail et son avatar.',
            points: [
                'Les quatre opérations (créer, lire, modifier, supprimer) en PHP, avec PDO et des requêtes préparées',
                'Envoi d\'un avatar, remplacé ou supprimé avec l\'utilisateur',
                'Mots de passe chiffrés'
            ],
            technos: ['php', 'sql', 'mysql', 'html', 'css'],
            github: 'https://github.com/Suzonz/Liste-Utilisateurs',
            demo: 'https://suzonz.github.io/Liste-Utilisateurs/'
        },
        {
            id: 'morpion', ri7: true,
            name: 'Morpion',
            description: 'Deux jeux en un, sur le thème des chats : le morpion, à deux ou contre l\'ordinateur, et le puissance 4.',
            points: [
                'Grilles créées en JavaScript',
                'Un adversaire contrôlé par l\'ordinateur',
                'Un miaulement différent pour chaque joueur'
            ],
            technos: ['html', 'css', 'javascript'],
            github: 'https://github.com/Suzonz/Tic-Tac-Toe',
            demo: 'https://suzonz.github.io/Tic-Tac-Toe/',
            exe: {
                file: 'Morpion.exe',
                url: 'https://suzonz.github.io/Tic-Tac-Toe/',
                note: 'Choisis le morpion ou le puissance 4, puis joue à deux ou contre l\'ordinateur.'
            }
        },
        {
            id: 'projet-html-css', ri7: true,
            name: 'Projet HTML-CSS',
            description: 'Mon tout premier site : un site pédagogique qui explique le HTML, le CSS et le JavaScript, avec un formulaire de contact.',
            points: [
                'Cinq pages : accueil, HTML, CSS, JavaScript et contact',
                'Mise en page responsive'
            ],
            technos: ['html', 'css'],
            github: 'https://github.com/Suzonz/Projet-HTML-CSS',
            demo: 'https://suzonz.github.io/Projet-HTML-CSS/'
        }
    ],

    // ---------- TECHNOLOGIES (icônes : assets/images/techno/<id>.png, 84 × 84) ----------
    // groupe : le cadre où la techno est rangée dans la fenêtre Technologies
    //          (les cadres suivent l'ordre de cette liste)
    // type   : affiché dans la fenêtre "Propriétés" (double-clic sur une techno)
    // Les projets liés sont retrouvés tout seuls à partir des projets plus haut.
    technos: [
        { groupe: 'Langages', id: 'html', label: 'HTML', type: 'Langage (front-end)', info: 'La structure des pages web.' },
        { groupe: 'Langages', id: 'css', label: 'CSS', type: 'Langage (front-end)', info: 'La mise en forme des pages web.' },
        { groupe: 'Langages', id: 'javascript', label: 'JavaScript', type: 'Langage', info: 'Le langage du navigateur, et du serveur avec Node.js.' },
        { groupe: 'Langages', id: 'typescript', label: 'TypeScript', type: 'Langage', info: 'JavaScript avec des types.' },
        { groupe: 'Langages', id: 'php', label: 'PHP', type: 'Langage (back-end)', info: 'Langage côté serveur.' },
        { groupe: 'Langages', id: 'sql', label: 'SQL', type: 'Langage (bases de données)', info: 'Le langage des bases de données relationnelles.' },

        { groupe: 'Front-end', id: 'react', label: 'React', type: 'Bibliothèque (front-end)', info: 'Interfaces web en composants.' },
        { groupe: 'Front-end', id: 'nextjs', label: 'Next.js', type: 'Framework (full-stack)', info: 'Framework React : pages et API dans le même projet.' },
        { groupe: 'Front-end', id: 'tailwind', label: 'Tailwind', type: 'Framework CSS', info: 'CSS en classes utilitaires (NativeWind sur mobile).' },
        { groupe: 'Front-end', id: 'bootstrap', label: 'Bootstrap', type: 'Framework CSS', info: 'Composants et grille CSS prêts à l\'emploi.' },
        { groupe: 'Front-end', id: 'twig', label: 'Twig', type: 'Moteur de templates', info: 'Des gabarits HTML, avec Express puis Symfony.' },

        { groupe: 'Back-end', id: 'nodejs', label: 'Node JS', type: 'Environnement (back-end)', info: 'JavaScript côté serveur.' },
        { groupe: 'Back-end', id: 'express', label: 'Express', type: 'Framework (back-end)', info: 'Framework pour créer des API avec Node.js.' },
        { groupe: 'Back-end', id: 'symfony', label: 'Symfony', type: 'Framework (back-end)', info: 'Framework PHP.' },
        { groupe: 'Back-end', id: 'prisma', label: 'Prisma', type: 'ORM', info: 'Accès à la base de données depuis Node.js / TypeScript.' },
        { groupe: 'Back-end', id: 'mongoose', label: 'Mongoose', type: 'ODM', info: 'Accès à MongoDB depuis Node.js.' },

        { groupe: 'Bases de données', id: 'mysql', label: 'MySQL', type: 'Base de données', info: 'Base de données relationnelle.' },
        { groupe: 'Bases de données', id: 'mongodb', label: 'Mongo DB', type: 'Base de données', info: 'Base de données NoSQL, orientée documents.' },

        { groupe: 'Mobile', id: 'react-native', label: 'React Native', type: 'Framework (mobile)', info: 'Applications iOS et Android avec React.' },
        { groupe: 'Mobile', id: 'expo', label: 'Expo', type: 'Outil (mobile)', info: 'Développer, tester et publier une app React Native.' },

        { groupe: 'Outils', id: 'git', label: 'Git', type: 'Outil', info: 'Gestion de versions du code, avec GitHub.' },
        { groupe: 'Outils', id: 'jest', label: 'Jest', type: 'Outil (tests)', info: 'Tests automatisés en JavaScript.' },
        { groupe: 'Outils', id: 'figma', label: 'Figma', type: 'Outil (design)', info: 'Maquettes et prototypes d\'interfaces.' },

        { groupe: 'Méthodes', id: 'scrum', label: 'Scrum', type: 'Méthode agile', info: 'Le travail découpé en sprints courts, avec un point régulier en équipe.' },
        { groupe: 'Méthodes', id: 'kanban', label: 'Kanban', type: 'Méthode agile', info: 'Un tableau de tâches : à faire, en cours, terminé.' },
        { groupe: 'Méthodes', id: 'merise', label: 'Merise', type: 'Méthode de conception', info: 'Modéliser les données (MCD, MLD) avant de créer la base.' },
        { groupe: 'Méthodes', id: 'uml', label: 'UML', type: 'Langage de modélisation', info: 'Des schémas (classes, cas d\'utilisation) pour concevoir une application, avec les design patterns Singleton et MVC.' }
    ],

    // ---------- ÉVOLUTION (fenêtre « Mises à jour », du plus récent au plus ancien) ----------
    // Présentée comme l'historique des versions d'un logiciel.
    // technos : ce qui a été appris (affiché avec les logos) ; la fenêtre
    //           « Propriétés » d'une techno en déduit sa ligne « Apprise ».
    // notes   : le reste, en une phrase courte.
    // projets : { id } = un projet de ce portfolio (ouvre son dossier),
    //           { nom, url } = un dépôt GitHub.
    versions: [
        {
            version: '4.1', date: 'novembre 2026', titre: 'Projets personnels',
            technos: ['nextjs', 'typescript'],
            notes: ['Une extension Chrome, des tests Playwright'],
            projets: [{ id: 'la-hotte' }, { id: 'chrono-exe' }, { id: 'cat-invader' }]
        },
        {
            version: '4.0', date: 'janvier 2026', titre: 'Alternance chez Proximity',
            technos: ['react-native', 'expo'],
            notes: ['Une application publiée sur l\'App Store et Google Play'],
            projets: [{ id: 'proximity' }]
        },
        {
            version: '3.1', date: 'janvier 2026', titre: '40fit',
            technos: ['symfony'],
            notes: ['Avec Doctrine et Docker'],
            projets: [{ id: '40fit' }]
        },
        {
            version: '3.0', date: 'décembre 2025', titre: 'Pong, en équipe',
            technos: ['react', 'tailwind', 'jest'],
            notes: ['Avec Vite, Vitest, Docker et l\'intégration continue'],
            projets: [{ id: 'pong' }]
        },
        {
            version: '2.1', date: 'juin 2025', titre: 'Monobloc',
            technos: ['nodejs', 'express', 'prisma', 'twig'],
            notes: ['Un premier serveur en JavaScript'],
            projets: [{ id: 'monobloc' }]
        },
        {
            version: '2.0', date: 'avril-mai 2025', titre: 'Le back-end',
            technos: ['php', 'sql', 'mysql'],
            notes: ['Et la première version de ce portfolio'],
            projets: [{ id: 'reseau-social' }, { id: 'liste-utilisateurs' }, { id: 'potichat' }]
        },
        {
            version: '1.0', date: 'février-mars 2025', titre: 'Premiers pas à Ri7',
            technos: ['html', 'css', 'javascript', 'git'],
            notes: ['HTML et CSS, puis JavaScript'],
            projets: [{ id: 'projet-html-css' }, { id: 'morpion' }]
        }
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
    // Le reste est rangé comme sur un vrai disque :
    //   C:\Mes documents : ce qui a été fait (projets, technos, CV…)
    //   C:\Program Files : les logiciels (Parcours, Messagerie, jeux)
    //   Poste de travail : les lecteurs (C:, et le CD du jeu en D:)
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

    // Entrées du menu Démarrer (dans l'ordre) : tout est visible d'un coup,
    // c'est le raccourci vers l'essentiel. 'sep' = trait de séparation
    // (au-dessus : l'emplacement fixe de l'ordinateur ; dessous : le contenu).
    startMenu: [
        { id: 'docs', label: 'Mes documents', image: 'icone-documents.svg' },
        'sep',
        { id: 'projects', label: 'Projets', image: 'icone-projet.png' },
        { id: 'techno', label: 'Technologies', image: 'icone-techno.png' },
        { id: 'parcours', label: 'Parcours', image: 'icone-parcours.svg' },
        { id: 'cv', label: 'CV', image: 'icone-cv.png' },
        { id: 'contact', label: 'Contact', image: 'icone-contact.png' }
    ]
};

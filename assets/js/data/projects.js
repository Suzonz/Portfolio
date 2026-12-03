// ============================================================
//  PROJETS
//  Les dossiers de la fenêtre « Projets » (et du sous-dossier « Projets Ri7 »).
//  Les technos citées sont les identifiants de data/technos.js.
//  Les textes peuvent garder leurs accents : ils sont retirés
//  automatiquement là où la police pixel ne sait pas les dessiner.
// ============================================================
// ---------- PROJETS (dossiers de la fenêtre "Projets") ----------
// images : captures dans assets/images/projets/ (la 1re est affichée en grand)
// phone  : true si les captures sont des écrans de téléphone (en hauteur)
// points : ce que montre le projet (liste à puces)
// github : lien du dépôt  |  demo : lien du site en ligne (optionnel)
// exe    : si présent, le projet se lance dans une fenêtre du portfolio
//          { file: nom affiché, url: page à charger, note: conseil d'utilisation }
// technos: identifiants de data/technos.js
// pitch  : une phrase qui résume le projet (affichée quand on sélectionne son dossier)
// ri7    : true pour un projet de la formation (rangé dans « Projets Ri7 »)
portfolioConfig.projects = [
    {
        id: 'proximity',
        name: 'Proximity',
        pitch: 'Une application mobile qui relie les habitants aux commerces de leur quartier.',
        description: 'Une application mobile en ligne sur l\'App Store et Google Play, qui remet le commerce local au centre. Les habitants trouvent les boutiques, artisans et prestataires près de chez eux, sur une liste ou sur une carte. Les commerçants y créent leur vitrine et gèrent leur catalogue de produits ou de services.',
        points: [
            'Application iOS et Android avec React Native et Expo, publiée sur les stores avec EAS Build',
            'API Node.js / Express avec Prisma et PostgreSQL, connexion par JWT, Google ou Apple',
            'Carte interactive et géolocalisation des commerces, SIRET vérifié avec l\'API Sirene',
            'Paiements et abonnements des commerçants avec Stripe, notifications push',
            'Projet en équipe, plus de 300 fichiers de tests (Jest et Vitest)'
        ],
        technos: ['react-native', 'expo', 'tailwind', 'nodejs', 'express', 'prisma', 'mysql', 'postgresql', 'supabase', 'jest', 'vitest', 'git', 'github-actions', 'docker', 'figma', 'kanban', 'merise', 'uml'],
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
        pitch: 'Des listes de Noël partagées, sans jamais gâcher la surprise.',
        description: 'Des listes de Noël partagées. Chacun note ses envies et les range dans des groupes (Famille, Amis, Collègues…). Les membres d\'un groupe réservent un cadeau, cotisent ensemble ou proposent un cadeau hors liste. Et personne ne voit jamais ce qu\'on lui prépare.',
        points: [
            'Confidentialité garantie côté serveur : les règles Row Level Security de PostgreSQL décident ce que chaque personne reçoit',
            'Connexion sans mot de passe, par lien magique envoyé par e-mail (Supabase)',
            'Secret Santa avec tirage au sort côté serveur et exclusions, réservations mises à jour en direct',
            'Enfants sans compte gérés par plusieurs parents, récapitulatif quotidien par e-mail',
            'Tests des règles de la base (PGlite) et tests d\'interface (Playwright), relancés par GitHub Actions'
        ],
        technos: ['nextjs', 'react', 'typescript', 'sql', 'postgresql', 'supabase', 'playwright', 'github-actions', 'git'],
        github: 'https://github.com/Suzonz/la-hotte',
        demo: 'https://la-hotte-alpha.vercel.app',
        images: ['la-hotte/ma-liste.png', 'la-hotte/liste-d-alice.png', 'la-hotte/ce-que-j-offre.png', 'la-hotte/secret-santa.png'],
        icon: 'projets/la-hotte/icon.svg'
    },
    {
        id: 'cat-invader',
        name: 'Cat Invader',
        pitch: 'Un jeu d\'arcade en pixel art où l\'on nourrit des chats affamés à coups de poissons.',
        description: 'Un jeu d\'arcade en pixel art inspiré de Space Invaders (1978)… avec des chats. Des vagues de chats affamés descendent vers toi : lance-leur des poissons avant qu\'ils ne t\'atteignent !',
        points: [
            '10 vagues, 2 boss et 6 bonus (tir triple, chats gelés, bouclier…)',
            'Sprites en pixel art et sons 8-bit générés directement dans le code (Canvas, Web Audio API)',
            'Les 5 meilleurs scores sont sauvegardés dans le navigateur'
        ],
        technos: ['html', 'css', 'javascript', 'git'],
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
        pitch: 'Un suivi du temps d\'écran façon arcade, avec son extension Chrome.',
        description: 'Un suivi du temps d\'écran façon arcade. Une extension Chrome mesure ce que tu fais dans ton navigateur, et l\'application montre où est passé ton temps : catégories, sites, productivité, comparaison avec la veille ou la semaine passée. Tout reste sur ton ordinateur.',
        points: [
            'Extension Chrome (Manifest V3) reliée à l\'application en temps réel (Server-Sent Events)',
            'API Next.js validée avec Zod, base de données locale avec Prisma + SQLite',
            'Tests unitaires et d\'intégration avec Jest : 86 % de couverture, vérifiée par la CI GitHub Actions',
            'Lanceur Windows : le bouton ▶ de l\'extension démarre le serveur tout seul'
        ],
        technos: ['nextjs', 'react', 'typescript', 'tailwind', 'prisma', 'jest', 'github-actions', 'git'],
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
        pitch: 'Une application de défis sportifs où chacun enregistre ses résultats.',
        description: 'Une application de défis sportifs : 15 épreuves (pompes, tractions, planche, course…) rangées en trois catégories. Chacun crée son compte, choisit un défi et enregistre son résultat.',
        points: [
            'Entités Doctrine (utilisateurs, défis, catégories, résultats) et migrations',
            'Inscription et connexion avec le composant Security de Symfony, formulaires Symfony',
            'Une commande Symfony qui importe les défis depuis un fichier JSON',
            'Environnement Docker : FrankenPHP et PostgreSQL'
        ],
        technos: ['symfony', 'php', 'twig', 'phpunit', 'postgresql', 'docker', 'git'],
        github: 'https://github.com/Suzonz/40fit'
    },
    {
        id: 'pong', ri7: true,
        name: 'Pong',
        pitch: 'Un site pour trouver des partenaires de ping-pong près de chez soi.',
        description: 'Un site pour trouver des partenaires de ping-pong. On publie une annonce (lieu, date, nombre de places), elle apparaît sur une carte, et les autres joueurs s\'y inscrivent. Projet en équipe.',
        points: [
            'Interface React avec React Router, React Query et Zustand',
            'Carte MapLibre, adresses proposées pendant la saisie',
            'API Express et Prisma (PostgreSQL) : comptes, connexion par JWT, annonces et inscriptions',
            'Tests unitaires, d\'intégration et fonctionnels (Jest, Supertest, Vitest), Docker et GitHub Actions'
        ],
        technos: ['react', 'tailwind', 'nodejs', 'express', 'prisma', 'mysql', 'jest', 'vitest', 'docker', 'github-actions', 'git'],
        github: '',
        links: [
            { label: 'GitHub (interface)', url: 'https://github.com/Suzonz/Pong-front' },
            { label: 'GitHub (serveur)', url: 'https://github.com/Suzonz/Pong-back' }
        ]
    },
    {
        id: 'monobloc', ri7: true,
        name: 'Monobloc',
        pitch: 'Mon premier serveur en JavaScript, avec inscription et connexion.',
        description: 'Mon premier serveur en JavaScript : une application Express avec inscription et connexion, des pages Twig et une base MySQL gérée par Prisma.',
        points: [
            'Organisation en routes, contrôleurs et vues',
            'Mots de passe chiffrés avec bcrypt, grâce à une extension Prisma',
            'Schéma Prisma découpé en modèles (utilisateurs, livres), avec migrations'
        ],
        technos: ['nodejs', 'express', 'prisma', 'twig', 'mysql', 'css', 'git'],
        github: 'https://github.com/Suzonz/Monobloc'
    },
    {
        id: 'potichat', ri7: true,
        name: 'PotiChat',
        pitch: 'Un jeu au tour par tour où l\'on essaie de gagner le cœur d\'un chat sauvage.',
        description: 'Un jeu au tour par tour façon Pokémon : en te promenant dans la forêt, tu croises un PotiChat sauvage. Sauf qu\'ici, on ne le combat pas et on ne le capture pas : on essaie de gagner son cœur. Joue avec lui, caresse-le, donne-lui des friandises… avant que ta santé mentale ne tombe à zéro.',
        points: [
            'Deux jauges mises à jour à chaque action (affection, santé mentale), avec une part de hasard',
            'Le chat agit aussi de lui-même : il t\'ignore, fait sa toilette, crache ou griffe',
            'Musique d\'ambiance, couleurs qui changent selon le tour (toi ou le chat)'
        ],
        technos: ['html', 'css', 'javascript', 'git'],
        github: 'https://github.com/Suzonz/PotiChat',
        demo: 'https://suzonz.github.io/PotiChat/',
        exe: {
            file: 'PotiChat.exe',
            url: 'https://suzonz.github.io/PotiChat/',
            note: 'Choisis une action avec les boutons, puis clique sur « Continuer » pour voir comment réagit PotiChat.'
        },
        icon: 'projets/potichat/icon.png'
    },
    {
        id: 'reseau-social', ri7: true,
        name: 'Catbook',
        pitch: 'Un petit réseau social en PHP pour publier des messages.',
        description: 'Un petit réseau social en PHP : on crée un compte, on se connecte et on publie des messages, qu\'on peut ensuite modifier ou supprimer.',
        points: [
            'Architecture MVC écrite à la main : routeur, contrôleurs, modèles et vues',
            'Requêtes préparées avec PDO, mots de passe chiffrés',
            'Connexion gardée en session'
        ],
        technos: ['php', 'sql', 'mysql', 'html', 'css', 'git'],
        github: 'https://github.com/Suzonz/socialNetwork',
        demo: 'https://suzonz.github.io/socialNetwork/'
    },
    {
        id: 'liste-utilisateurs', ri7: true,
        name: 'Liste d\'utilisateurs',
        pitch: 'Une application pour ajouter, modifier ou supprimer des utilisateurs.',
        description: 'Une application de gestion d\'utilisateurs : ajouter, modifier ou supprimer quelqu\'un, avec son pseudo, son e-mail et son avatar.',
        points: [
            'Les quatre opérations (créer, lire, modifier, supprimer) en PHP, avec PDO et des requêtes préparées',
            'Envoi d\'un avatar, remplacé ou supprimé avec l\'utilisateur',
            'Mots de passe chiffrés'
        ],
        technos: ['php', 'sql', 'mysql', 'html', 'css', 'git'],
        github: 'https://github.com/Suzonz/Liste-Utilisateurs',
        demo: 'https://suzonz.github.io/Liste-Utilisateurs/'
    },
    {
        id: 'morpion', ri7: true,
        name: 'Morpion',
        pitch: 'Le morpion et le puissance 4, sur le thème des chats.',
        description: 'Deux jeux en un, sur le thème des chats : le morpion, à deux ou contre l\'ordinateur, et le puissance 4.',
        points: [
            'Grilles créées en JavaScript',
            'Un adversaire contrôlé par l\'ordinateur',
            'Un miaulement différent pour chaque joueur'
        ],
        technos: ['html', 'css', 'javascript', 'git'],
        github: 'https://github.com/Suzonz/Tic-Tac-Toe',
        demo: 'https://suzonz.github.io/Tic-Tac-Toe/',
        exe: {
            file: 'Morpion.exe',
            url: 'https://suzonz.github.io/Tic-Tac-Toe/',
            note: 'Choisis le morpion ou le puissance 4, puis joue à deux ou contre l\'ordinateur.'
        },
        icon: 'projets/morpion/icon.png'
    },
    {
        id: 'projet-html-css', ri7: true,
        name: 'Projet HTML-CSS',
        pitch: 'Mon tout premier site, qui explique le HTML, le CSS et le JavaScript.',
        description: 'Mon tout premier site : un site pédagogique qui explique le HTML, le CSS et le JavaScript, avec un formulaire de contact.',
        points: [
            'Cinq pages : accueil, HTML, CSS, JavaScript et contact',
            'Mise en page responsive'
        ],
        technos: ['html', 'css', 'git'],
        github: 'https://github.com/Suzonz/Projet-HTML-CSS',
        demo: 'https://suzonz.github.io/Projet-HTML-CSS/'
    }
];

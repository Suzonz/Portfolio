// ============================================================
//  HISTORIQUE : Mises à jour et Parcours
//  Les étapes de l'apprentissage (fenêtre « Mises à jour ») et le
//  parcours (Assistant Parcours), du plus récent au plus ancien.
//  Les textes peuvent garder leurs accents : ils sont retirés
//  automatiquement là où la police pixel ne sait pas les dessiner.
// ============================================================
// ---------- ÉVOLUTION (fenêtre « Mises à jour », du plus récent au plus ancien) ----------
// Présentée comme l'historique des versions d'un logiciel.
// technos : ce qui a été appris (affiché avec les logos) ; la fenêtre
//           « Propriétés » d'une techno en déduit sa ligne « Apprise ».
// notes   : le reste, en une phrase courte.
// projets : { id } = un projet de ce portfolio (ouvre son dossier),
//           { nom, url } = un dépôt GitHub.
portfolioConfig.versions = [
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
];

// ---------- PARCOURS (du plus récent au plus ancien) ----------
portfolioConfig.parcours = [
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
];

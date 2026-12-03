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
// resume  : une phrase qui raconte l'étape (sans répéter les technos,
//           déjà affichées avec leurs logos).
// projets : { id } = un projet de ce portfolio (ouvre son dossier),
//           { nom, url } = un dépôt GitHub.
portfolioConfig.versions = [
    {
        version: '4.3', date: 'novembre 2026', titre: 'Projets personnels',
        technos: ['nextjs', 'typescript', 'playwright'],
        resume: "Des projets menés seule de A à Z : des listes de Noël partagées, un suivi du temps d'écran et un jeu d'arcade.",
        projets: [{ id: 'la-hotte' }, { id: 'chrono-exe' }, { id: 'cat-invader' }]
    },
    {
        version: '4.2', date: 'mai 2026', titre: 'Proximity en production',
        technos: ['supabase'],
        resume: "L'application sort sur l'App Store et Google Play, et sa base de données passe sur PostgreSQL, hébergée chez Supabase. Ma première application en production.",
        projets: [{ id: 'proximity' }]
    },
    {
        version: '4.1', date: 'mars 2026', titre: 'Concevoir avant de coder',
        technos: ['merise', 'uml', 'scrum', 'kanban'],
        resume: "En formation CDA, j'apprends à modéliser une application et ses données, et à organiser un projet en méthode agile."
    },
    {
        version: '4.0', date: 'depuis janvier 2026', titre: 'Proximity, en alternance',
        resume: "En janvier, l'application devient mon alternance : je la conçois et la développe en équipe de deux, sans développeur senior.",
        projets: [{ id: 'proximity' }]
    },
    {
        version: '3.2', date: 'janvier 2026', titre: '40fit',
        technos: ['symfony', 'phpunit', 'postgresql'],
        resume: 'Une application de défis sportifs, avec comptes et résultats enregistrés, qui tourne dans Docker.',
        projets: [{ id: '40fit' }]
    },
    {
        version: '3.1', date: 'décembre 2025', titre: 'Pong',
        technos: ['tailwind', 'jest', 'vitest', 'docker', 'github-actions'],
        resume: 'Un site pour trouver des partenaires de ping-pong, testé et déployé automatiquement.',
        projets: [{ id: 'pong' }]
    },
    {
        version: '3.0', date: 'juillet 2025', titre: 'Proximity, version alpha',
        technos: ['react', 'react-native', 'expo'],
        resume: "Je découvre le mobile avec une première version de l'application : mon projet d'examen pour le titre DWWM.",
        projets: [{ id: 'proximity' }]
    },
    {
        version: '2.1', date: 'juin 2025', titre: 'Monobloc',
        technos: ['nodejs', 'express', 'prisma', 'twig'],
        resume: 'Mon premier serveur en JavaScript, avec inscription et connexion.',
        projets: [{ id: 'monobloc' }]
    },
    {
        version: '2.0', date: 'avril-mai 2025', titre: 'Le back-end',
        technos: ['php', 'sql', 'mysql', 'mongodb', 'mongoose'],
        resume: "J'apprends à enregistrer des données : un petit réseau social, une gestion d'utilisateurs, et un jeu, PotiChat.",
        projets: [{ id: 'reseau-social' }, { id: 'liste-utilisateurs' }, { id: 'potichat' }]
    },
    {
        version: '1.0', date: 'février-mars 2025', titre: 'Premiers pas à Ri7',
        technos: ['html', 'css', 'javascript', 'git', 'bootstrap', 'figma'],
        resume: 'Mon tout premier site, puis mes premiers jeux dans le navigateur.',
        projets: [{ id: 'projet-html-css' }, { id: 'morpion' }]
    }
];

// ---------- PARCOURS (du plus récent au plus ancien) ----------
portfolioConfig.parcours = [
    {
        periode: 'Depuis janvier 2026',
        titre: 'Développeuse web et mobile en alternance',
        lieu: 'Proximity',
        description: "Application mobile publiée sur l'App Store et Google Play, qui relie les habitants aux commerces de leur quartier. Conception et développement en autonomie, avec React Native, Expo, Node.js, Express, Prisma et PostgreSQL."
    },
    {
        periode: '2026',
        titre: "Formation Concepteur Développeur d'Applications (CDA), en alternance",
        lieu: 'École Ri7, Aubagne',
        description: "La suite de la formation, en alternance chez Proximity : conception d'applications, architecture, base de données, tests et mise en production."
    },
    {
        periode: '2025',
        titre: 'Formation Développeur Web et Web Mobile (DWWM)',
        lieu: 'École Ri7, Aubagne',
        description: "Projets réalisés : un site pédagogique responsive et accessible (HTML, CSS), PotiChat, un jeu narratif interactif avec statistiques en temps réel et ambiance sonore (JavaScript), et une application de gestion d'utilisateurs (PHP, MySQL). Projet d'examen : la première version de Proximity (juillet 2025)."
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

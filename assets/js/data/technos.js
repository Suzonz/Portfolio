// ============================================================
//  TECHNOLOGIES ET MÉTHODES
//  La fenêtre « Technologies », rangée par groupe.
//  Les textes peuvent garder leurs accents : ils sont retirés
//  automatiquement là où la police pixel ne sait pas les dessiner.
// ============================================================
// ---------- TECHNOLOGIES (icônes : assets/images/techno/<id>.png, 84 × 84) ----------
// groupe : le cadre où la techno est rangée dans la fenêtre Technologies
//          (les cadres suivent l'ordre de cette liste)
// type   : affiché dans la fenêtre "Propriétés" (double-clic sur une techno)
// Les projets liés sont retrouvés tout seuls à partir de data/projects.js.
portfolioConfig.technos = [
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

    { groupe: 'Bases de données', id: 'postgresql', label: 'PostgreSQL', type: 'Base de données', info: 'Base de données relationnelle, avec ses règles de sécurité par ligne.' },
    { groupe: 'Bases de données', id: 'mysql', label: 'MySQL', type: 'Base de données', info: 'Base de données relationnelle.' },
    { groupe: 'Bases de données', id: 'supabase', label: 'Supabase', type: 'Plateforme (back-end)', info: 'Base PostgreSQL hébergée, avec connexion des utilisateurs et temps réel.' },
    { groupe: 'Bases de données', id: 'mongodb', label: 'Mongo DB', type: 'Base de données', info: 'Base de données NoSQL, orientée documents.' },

    { groupe: 'Mobile', id: 'react-native', label: 'React Native', type: 'Framework (mobile)', info: 'Applications iOS et Android avec React.' },
    { groupe: 'Mobile', id: 'expo', label: 'Expo', type: 'Outil (mobile)', info: 'Développer, tester et publier une app React Native.' },

    { groupe: 'Outils', id: 'git', label: 'Git', type: 'Outil', info: 'Gestion de versions du code, avec GitHub.' },
    { groupe: 'Outils', id: 'github-actions', label: 'GitHub Actions', type: 'Outil (intégration continue)', info: 'Les tests relancés et le site déployé à chaque envoi de code.' },
    { groupe: 'Outils', id: 'docker', label: 'Docker', type: 'Outil (conteneurs)', info: "L'application et sa base qui tournent pareil sur toutes les machines." },
    { groupe: 'Outils', id: 'jest', label: 'Jest', type: 'Outil (tests)', info: 'Tests automatisés en JavaScript.' },
    { groupe: 'Outils', id: 'vitest', label: 'Vitest', type: 'Outil (tests)', info: 'Tests automatisés pour les projets Vite.' },
    { groupe: 'Outils', id: 'phpunit', label: 'PHPUnit', type: 'Outil (tests)', info: 'Tests automatisés en PHP.' },
    { groupe: 'Outils', id: 'playwright', label: 'Playwright', type: 'Outil (tests)', info: "Tests d'interface : un vrai navigateur clique dans l'application." },
    { groupe: 'Outils', id: 'figma', label: 'Figma', type: 'Outil (design)', info: 'Maquettes et prototypes d\'interfaces.' },

    { groupe: 'Méthodes', id: 'scrum', label: 'Scrum', type: 'Méthode agile', info: 'Le travail découpé en sprints courts, avec un point régulier en équipe.' },
    { groupe: 'Méthodes', id: 'kanban', label: 'Kanban', type: 'Méthode agile', info: 'Un tableau de tâches : à faire, en cours, terminé.' },
    { groupe: 'Méthodes', id: 'merise', label: 'Merise', type: 'Méthode de conception', info: 'Modéliser les données (MCD, MLD) avant de créer la base.' },
    { groupe: 'Méthodes', id: 'uml', label: 'UML', type: 'Langage de modélisation', info: 'Des schémas (classes, cas d\'utilisation) pour concevoir une application, avec les design patterns Singleton et MVC.' }
];

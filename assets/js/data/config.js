// ============================================================
//  CONFIGURATION DU PORTFOLIO
//  👉 Pour changer le contenu, il suffit de modifier ces fichiers :
//     data/config.js   : contact, langues, icônes du bureau, menu Démarrer
//     data/projects.js : les projets (dossiers, LISEZMOI, jeux, liens)
//     data/technos.js  : les technologies et méthodes
//     data/history.js  : les Mises à jour et le Parcours
//  Le reste du portfolio s'adapte tout seul.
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
        formspreeId: 'xppraprq',
        email: 'suzonz.dev@gmail.com'
    },

    // ---------- CV ----------
    // La visionneuse affiche la vraie page du CV (texte sélectionnable,
    // liens cliquables), à la taille d'une feuille A4 (794 × 1123 px).
    // Le PDF proposé au téléchargement est produit à partir de cette page.
    cv: {
        page: 'assets/cv/cv.html',
        width: 794,
        height: 1123,
        pdf: 'assets/docs/CV-Suzon-Robin.pdf'
    },

    // ---------- LANGUES ----------
    langues: ['Français : langue maternelle', 'Anglais : courant'],

    // ---------- SITES DU NAVIGATEUR ----------
    // Affichés dans Internet avant les sites des projets (data/projects.js).
    sites: [
        {
            id: 'portfolio-pro',
            name: 'Portfolio pro',
            url: 'https://suzonz.github.io/portfolio-pro/',
            pitch: 'Mon site de présentation, en version plus classique, en français et en anglais.',
            icon: 'icone-site-pro.svg'
        }
    ],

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
            { id: 'internet', label: 'Internet', image: 'icone-internet.svg' },
            { id: 'corbeille', label: 'Corbeille', image: 'icone-corbeille.svg' }
        ],
        shortcuts: [
            { id: 'projects', label: 'Projets', image: 'icone-projet.png' },
            { id: 'parcours', label: 'Parcours', image: 'icone-parcours.svg' },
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

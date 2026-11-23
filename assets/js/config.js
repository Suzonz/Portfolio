// ============================================================
//  CONFIGURATION DU PORTFOLIO
//  👉 C'est ici que tu modifies le contenu (projets, technos,
//     parcours, contact...). Le reste du code s'adapte tout seul.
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
    iconsLeft: [
        { id: 'projects', label: 'Projets', image: 'icone-projet.png' },
        { id: 'techno', label: 'Technologies', image: 'icone-techno.png' },
        { id: 'parcours', label: 'Parcours', image: 'icone-parcours.svg' },
        { id: 'cv', label: 'CV', image: 'icone-cv.png' },
        { id: 'contact', label: 'Contact', image: 'icone-contact.png' }
    ],
    iconsRight: [
        { id: 'hello_world', label: 'Hello_world', image: 'icone-txt.png' },
        { id: 'langues', label: 'Langues', image: 'icone-txt.png' },
        { id: 'profil-pic', label: 'Profil-pic', image: 'icone-img.png' }
    ],

    // Entrées du menu Démarrer (dans l'ordre)
    startMenu: ['projects', 'techno', 'parcours', 'cv', 'contact']
};

// ============================================================
//  OUTILS
// ============================================================
const ICON_FOLDER = `
<svg class="folder-svg" viewBox="0 0 32 26" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="#3E4B4D" d="M2 2h10v2h18v20H2z"/>
    <path fill="#C9A46E" d="M4 4h7v2h17v3H4z"/>
    <path fill="#E9C26E" d="M4 11h24v11H4z"/>
</svg>`;

// Dossier ouvert façon Windows 98 : le fond, le logo du projet qui dépasse,
// puis le rabat de devant par-dessus
// Tout est dessiné sur la même grille de pixels : la feuille est droite,
// et le logo est réduit en pixel art par main.js (pixelateFolderLogos)
function openFolderHTML(image) {
    return `
<svg class="folder-svg" viewBox="0 0 32 26" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="#3E4B4D" d="M2 2h10v2h18v20H2z"/>
    <path fill="#C9A46E" d="M4 4h7v2h17v16H4z"/>
    <path fill="#3E4B4D" d="M9 0h14v14H9z"/>
    <path fill="#FFFFFF" d="M10 1h12v12H10z"/>
    <image class="folder-logo" x="11" y="2" width="10" height="10"
           data-pixel-src="./assets/images/${escapeHTML(image)}" preserveAspectRatio="xMidYMid meet"/>
    <path fill="#3E4B4D" d="M5 12h27l-3 12H2z"/>
    <path fill="#E9C26E" d="M7 14h23l-3 8H4z"/>
</svg>`;
}

function escapeHTML(str) {
    return String(str ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[c]);
}

function technoById(id) {
    return portfolioConfig.technos.find(t => t.id === id);
}

function technoImg(t) {
    return `<img src="./assets/images/techno/${t.id}.${t.svg ? 'svg?v=11' : 'png'}" alt="" loading="lazy">`;
}

// Barre d'outils façon explorateur / navigateur
// Petites icônes en pixel art (grille de 16 x 16) pour les boutons
const pixelIcon = d => `<svg class="px-icon" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`;
const PX = {
    back: pixelIcon('M9 3h1v10H9v-1H8v-1H7v-1H6V9H5V7h1V6h1V5h1V4h1z'),
    forward: pixelIcon('M6 3h1v1h1v1h1v1h1v1h1v2h-1v1H9v1H8v1H7v1H6z'),
    // Flèche qui tourne (Actualiser)
    refresh: pixelIcon('M5 3h4v2H5zM4 4h1v1H4zM3 5h2v2H3zM2 7h2v3H2zM3 10h2v2H3zM5 12h5v2H5zM10 10h2v2h-2zM12 7h2v3h-2zM9 1h1v1h1v1h1v1h1v1h-1v1h-1v1h-1v1H9z'),
    go: pixelIcon('M1 7h9V4h1v1h1v1h1v1h1v2h-1v1h-1v1h-1v1h-1V9H1z')
};

// La barre d'adresse est modifiable : Entrée ou GO emmène à l'adresse tapée (main.js)
function toolbarHTML(address) {
    return `
        <form class="explorer-toolbar" data-address-form>
            <div class="tb-nav">
                <button type="button" class="tb-btn" data-action="back" title="Précédent">${PX.back}</button>
                <button type="button" class="tb-btn" data-action="forward" title="Suivant" disabled>${PX.forward}</button>
                <button type="button" class="tb-btn" data-action="refresh" title="Actualiser">${PX.refresh}</button>
            </div>
            <input class="tb-address" type="text" name="address" value="${escapeHTML(address)}"
                   spellcheck="false" autocomplete="off" aria-label="Adresse">
            <button type="submit" class="tb-go" title="Aller à cette adresse">${PX.go}<span>GO</span></button>
        </form>`;
}

// ============================================================
//  CONTENU DES FENÊTRES
// ============================================================
function projectsContent() {
    const folders = portfolioConfig.projects.map(p => `
        <div class="folder-item" data-nav="${p.id}" data-type="Dossier de fichiers" tabindex="0">
            <span class="item-icon">${p.icon ? openFolderHTML(p.icon) : ICON_FOLDER}</span>
            <span class="item-label">${escapeHTML(p.name)}</span>
        </div>`).join('');
    // Une "vue" pour le dossier Projets, puis une vue par projet :
    // on navigue de l'une à l'autre dans la même fenêtre (flèches ◀ ▶)
    const root = `
        <div class="explorer-view" data-view="root" data-title="Projets" data-address="C:\\Mes Documents\\Projets">
            <div class="explorer-body">
                <aside class="explorer-side">
                    <p class="side-title">Projets</p>
                    <p class="side-text">${portfolioConfig.projects.length} élément(s)</p>
                    <p class="side-text side-selection">Double-clique sur un dossier pour l'ouvrir.</p>
                </aside>
                <div class="explorer-main folder-grid">${folders}</div>
            </div>
        </div>`;
    return toolbarHTML('C:\\Mes Documents\\Projets') + root +
        portfolioConfig.projects.map(projectView).join('');
}

const projectImg = path => `./assets/images/projets/${escapeHTML(path)}`;
const fileName = path => path.split('/').pop();

// Raccourci Internet (.url) : un globe en pixel art avec la petite flèche
const ICON_LINK = `
<svg class="file-icon" viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="#3E4B4D" d="M8 2h8v2h2v2h2v2h2v8h-2v2h-2v2h-2v2H8v-2H6v-2H4v-2H2V8h2V6h2V4h2z"/>
    <path fill="#5F9DB8" d="M8 4h8v2h2v2h2v8h-2v2h-2v2H8v-2H6v-2H4V8h2V6h2z"/>
    <path fill="#8CC46E" d="M8 6h4v2h2v4h-2v2h-2v4H8v-4H6v-4h2zM16 10h2v4h-2z"/>
    <path fill="#3E4B4D" d="M0 14h10v10H0z"/>
    <path fill="#FFFFFF" d="M2 16h6v6H2z"/>
    <path fill="#3E4B4D" d="M5 17h2v2H5zM3 19h2v2H3zM4 18h2v2H4z"/>
</svg>`;

// Les fichiers rangés dans le dossier d'un projet
function projectFiles(p) {
    const links = [
        p.github && { label: 'GitHub', url: p.github },
        p.demo && { label: 'Site en ligne', url: p.demo },
        ...(p.links || [])
    ].filter(Boolean);
    return [
        { name: 'LISEZMOI.txt', type: 'Document texte', open: `txt-${p.id}`,
          icon: `<img class="file-icon" src="./assets/images/icone-txt.png" alt="">` },
        ...(p.exe ? [{ name: p.exe.file, type: 'Application', open: `exe-${p.id}`,
          icon: `<img class="file-icon" src="./assets/images/${escapeHTML(p.icon || 'icone-windows.png')}" alt="">` }] : []),
        ...links.map(l => ({ name: `${l.label}.url`, type: 'Raccourci Internet', href: l.url, icon: ICON_LINK }))
    ];
}

function projectView(p) {
    const files = projectFiles(p);
    const items = files.map(f => `
        <div class="folder-item file-item" tabindex="0" data-type="${escapeHTML(f.type)}"
             ${f.open ? `data-open="${f.open}"` : ''} ${f.href ? `data-href="${escapeHTML(f.href)}"` : ''}>
            <span class="item-icon">${f.icon}</span>
            <span class="item-label">${escapeHTML(f.name)}</span>
        </div>`).join('');
    return `
        <div class="explorer-view" data-view="${p.id}" data-title="${escapeHTML(p.name)}"
             data-address="C:\\Mes Documents\\Projets\\${escapeHTML(p.name)}" hidden>
            <div class="explorer-body">
                <aside class="explorer-side">
                    ${p.icon ? `<img class="side-logo" src="./assets/images/${escapeHTML(p.icon)}" alt="">` : ''}
                    <p class="side-title">${escapeHTML(p.name)}</p>
                    <p class="side-text">${files.length} élément(s)</p>
                    <p class="side-text side-selection">Double-clique sur un fichier pour l'ouvrir.</p>
                </aside>
                <div class="explorer-main folder-grid file-grid">${items}</div>
            </div>
        </div>`;
}

// ---------- BLOC-NOTES ----------
// Menus du Bloc-notes : seulement des actions qui marchent vraiment
const NOTEPAD_MENU = `
        <div class="notepad-menu" role="menubar">
            <div class="menu98">
                <button type="button" class="menu98-title">Fichier</button>
                <div class="menu98-list" role="menu">
                    <button type="button" role="menuitem" data-action="close">Fermer</button>
                </div>
            </div>
            <div class="menu98">
                <button type="button" class="menu98-title">Édition</button>
                <div class="menu98-list" role="menu">
                    <button type="button" role="menuitem" data-np="select">Tout sélectionner</button>
                    <button type="button" role="menuitem" data-np="copy">Copier</button>
                </div>
            </div>
            <div class="menu98">
                <button type="button" class="menu98-title">?</button>
                <div class="menu98-list" role="menu">
                    <button type="button" role="menuitem" data-np="about">À propos du Bloc-notes</button>
                </div>
            </div>
        </div>`;

const notepadContent = inner => `${NOTEPAD_MENU}
        <div class="notepad-page" tabindex="0">${inner}</div>`;

// LISEZMOI.txt d'un projet
function txtContent(p) {
    const technos = (p.technos || []).map(technoById).filter(Boolean);
    const title = `${p.name.toUpperCase()}\n${'='.repeat(p.name.length)}`;
    // Les captures, dans le texte ; un clic les ouvre en grand dans la visionneuse
    const shots = (p.images || []).map((img, i) => `
        <button type="button" class="readme-shot" data-open="img-${p.id}" data-shot="${i}" title="Agrandir ${escapeHTML(fileName(img))}">
            <img src="${projectImg(img)}" alt="Capture ${i + 1} de ${escapeHTML(p.name)}" loading="lazy">
        </button>`).join('');
    const points = (p.points || []).map(pt => `- ${pt}`).join('\n');
    const chips = technos.map(t =>
        `<li class="chip">${technoImg(t)}<span>${escapeHTML(t.label)}</span></li>`).join('');
    return notepadContent(`
            <pre class="notepad-text">${escapeHTML(title)}</pre>
            <p class="notepad-text">${escapeHTML(p.description)}</p>
            ${shots ? `<div class="readme-shots${p.phone ? ' phone' : ''}">${shots}</div>` : ''}
            ${points ? `<pre class="notepad-text">CE QUE MONTRE LE PROJET\n${escapeHTML(points)}</pre>` : ''}
            ${chips ? `<p class="notepad-text">TECHNOS</p><ul class="chips">${chips}</ul>` : ''}`);
}

// ---------- VISIONNEUSE D'IMAGES ----------
// images : [{ src, name }] ; ◀ ▶ si plusieurs images ; zoom − 100 % +
function viewerContent(images, alt) {
    const list = images.map(i => i.src).join('|');
    const names = images.map(i => i.name).join('|');
    return `
        <div class="viewer" data-images="${escapeHTML(list)}" data-names="${escapeHTML(names)}" data-index="0" data-zoom="1"
             ${images.length < 2 ? 'data-single' : ''}>
            <div class="viewer-screen"><img class="viewer-img" src="${escapeHTML(images[0].src)}" alt="${escapeHTML(alt)}"></div>
            <div class="viewer-bar">
                <button type="button" class="btn98 viewer-nav" data-action="prev" title="Image précédente">${PX.back}</button>
                <span class="viewer-name">${escapeHTML(images[0].name)}</span>
                <span class="viewer-count"></span>
                <button type="button" class="btn98 viewer-nav" data-action="next" title="Image suivante">${PX.forward}</button>
                <span class="viewer-zoom">
                    <button type="button" class="btn98" data-zoom="-1" title="Zoom arrière">−</button>
                    <button type="button" class="btn98 viewer-zoom-level" data-zoom="0" title="Taille de la fenêtre">100%</button>
                    <button type="button" class="btn98" data-zoom="1" title="Zoom avant">+</button>
                </span>
            </div>
        </div>`;
}

// Fenêtre "programme" : le projet tourne dans le portfolio
// (l'iframe n'est chargée qu'à l'ouverture, voir main.js)
function exeContent(p) {
    return `
        ${p.exe.note ? `<p class="exe-note">${escapeHTML(p.exe.note)}</p>` : ''}
        <p class="exe-mobile">${escapeHTML(p.exe.file)} se joue au clavier : ouvre le portfolio sur un ordinateur pour y jouer.</p>
        <div class="exe-screen">
            <iframe data-src="${escapeHTML(p.exe.url)}" title="${escapeHTML(p.exe.file)}"
                    allow="autoplay; fullscreen" loading="lazy"></iframe>
        </div>`;
}

function technoContent() {
    const side = portfolioConfig.methodes.map(groupe => `
        <p class="side-title">${escapeHTML(groupe.titre)}</p>
        <ul class="side-list">
            ${groupe.items.map(i => `<li><span class="mini-icon">${escapeHTML(i.glyph)}</span>${escapeHTML(i.label)}</li>`).join('')}
        </ul>`).join('');
    const grid = portfolioConfig.technos.map(t => `
        <div class="techno-item" data-techno="${t.id}" tabindex="0" title="Double-clique pour voir les propriétés"><span class="item-icon">${technoImg(t)}</span><span class="item-label">${escapeHTML(t.label)}</span></div>`).join('');
    return `
        ${toolbarHTML('C:\\Mes Documents\\Technologies')}
        <div class="explorer-body">
            <aside class="explorer-side">${side}</aside>
            <div class="explorer-main techno-grid">${grid}</div>
        </div>`;
}

// Parcours : une étape à la fois, ◀ ▶ pour avancer, frise des dates en haut
function parcoursContent() {
    const steps = portfolioConfig.parcours;
    const dates = steps.map((e, i) => `
        <li><button type="button" class="parcours-step${i === 0 ? ' current' : ''}" data-step="${i}">
            <span class="parcours-dot" aria-hidden="true"></span>${escapeHTML(e.periode)}
        </button></li>`).join('');
    const cards = steps.map((e, i) => `
        <article class="timeline-card parcours-card" data-card="${i}" ${i === 0 ? '' : 'hidden'}>
            <p class="timeline-date">${escapeHTML(e.periode)}</p>
            <h3>${escapeHTML(e.titre)}</h3>
            <p class="timeline-lieu">${escapeHTML(e.lieu)}</p>
            <p>${escapeHTML(e.description)}</p>
        </article>`).join('');
    return `
        ${toolbarHTML('C:\\Mes Documents\\Parcours')}
        <div class="explorer-body">
            <aside class="explorer-side">
                <p class="side-title">Parcours</p>
                <p class="side-text">Formations et expériences</p>
                <p class="side-text">Utilise les flèches ou clique sur une date.</p>
            </aside>
            <div class="explorer-main parcours" data-index="0" tabindex="0">
                <ol class="parcours-steps">${dates}</ol>
                <div class="parcours-stage">
                    <button type="button" class="btn98 parcours-nav" data-move="-1" title="Étape précédente" disabled>${PX.back}</button>
                    <div class="parcours-cards">${cards}</div>
                    <button type="button" class="btn98 parcours-nav" data-move="1" title="Étape suivante">${PX.forward}</button>
                </div>
                <p class="parcours-count">1 / ${steps.length}</p>
            </div>
        </div>`;
}

const contactContent = `
    <form class="contact-form" novalidate>
        <div class="form-top">
            <div class="identifiant-ext">
                <div class="identifiant">
                    <label for="name">Nom :</label>
                    <input type="text" id="name" name="name" autocomplete="name" required>
                    <label for="email">E-mail :</label>
                    <input type="email" id="email" name="email" autocomplete="email" required>
                </div>
            </div>
            <div class="form-btn">
                <button type="submit" class="send">Envoyer</button>
                <button type="button" class="cancel">Annuler</button>
            </div>
        </div>
        <div class="form-message">
            <label for="message">Message :</label>
            <textarea name="message" id="message" class="textarea" required></textarea>
        </div>
    </form>`;

// ============================================================
//  LISTE DE TOUTES LES FENÊTRES
//  icon : petite icône à gauche du titre et dans la barre des tâches
// ============================================================
function buildWindows() {
    const hello = [
        'HELLO WORLD !',
        '=============',
        '',
        'Je suis Suzon, passionnée par l\'informatique (et les chats).',
        '',
        'Développeuse en herbe, je partage ici mon parcours, mes projets et l\'évolution de mes compétences au fil de mon apprentissage.'
    ].join('\n');
    const langues = ['LANGUES', '=======', '', ...portfolioConfig.langues.map(l => `- ${l}`)].join('\n');
    const txt = text => notepadContent(`<pre class="notepad-text">${escapeHTML(text)}</pre>`);

    const windows = [
        { id: 'projects', label: 'Projets', title: 'Projets', size: 'explorer', icon: 'icone-projet.png', content: projectsContent() },
        { id: 'techno', label: 'Technologies', title: 'Technologies apprises', size: 'explorer', icon: 'icone-techno.png', content: technoContent() },
        { id: 'parcours', label: 'Parcours', title: 'Parcours', size: 'explorer', icon: 'icone-parcours.svg', content: parcoursContent() },
        { id: 'cv', label: 'CV.jpg', title: 'CV.jpg - Visionneuse', size: 'cv', icon: 'icone-cv.png',
          content: viewerContent([{ src: './assets/images/CV.jpg', name: 'CV.jpg' }], 'CV de Suzon Robin') },
        { id: 'contact', label: 'Contact', title: 'Contact', size: 'contact', icon: 'icone-contact.png', content: contactContent },
        { id: 'hello_world', label: 'Hello_world.txt', title: 'Hello_world.txt - Bloc-notes', size: 'notepad-small', icon: 'icone-txt.png', content: txt(hello) },
        { id: 'langues', label: 'Langues.txt', title: 'Langues.txt - Bloc-notes', size: 'notepad-small', icon: 'icone-txt.png', content: txt(langues) },
        { id: 'profil-pic', label: 'Profil-pic.jpg', title: 'Profil-pic.jpg - Visionneuse', size: 'pic', icon: 'icone-img.png',
          content: viewerContent([{ src: './assets/images/profil.webp', name: 'Profil-pic.jpg' }], 'Photo de profil') }
    ];

    portfolioConfig.projects.forEach(p => {
        windows.push({
            id: `txt-${p.id}`, label: `LISEZMOI.txt (${p.name})`, title: `LISEZMOI.txt (${p.name}) - Bloc-notes`,
            size: 'notepad', icon: 'icone-txt.png', content: txtContent(p)
        });
        if (p.images && p.images.length) windows.push({
            id: `img-${p.id}`, label: `Captures ${p.name}`, title: `Captures ${p.name} - Visionneuse`, size: p.phone ? 'viewer-phone' : 'viewer', icon: 'icone-img.png',
            content: viewerContent(p.images.map(img => ({ src: projectImg(img), name: fileName(img) })), `Capture de ${p.name}`)
        });
        if (p.exe) windows.push({
            id: `exe-${p.id}`, label: p.exe.file, title: p.exe.file, size: 'exe', icon: p.icon || 'icone-windows.png',
            content: exeContent(p)
        });
    });
    return windows;
}

// ============================================================
//  GÉNÉRATION HTML
// ============================================================
function createIconHTML(data) {
    return `
        <div class="${data.id} icon" data-file="${data.id}" tabindex="0">
            <div class="img-wrapper">
                <img src="./assets/images/${data.image}" alt="">
            </div>
            <p>${escapeHTML(data.label)}</p>
        </div>`;
}

function createWindowHTML(data) {
    return `
        <div class="${data.id}-file ${data.size}-file file hidden" data-file="${data.id}"
             data-label="${escapeHTML(data.label)}" data-icon="./assets/images/${escapeHTML(data.icon)}"
             role="dialog" aria-label="${escapeHTML(data.title)}">
            <div class="windows-bar">
                <img class="title-icon" src="./assets/images/${escapeHTML(data.icon)}" alt="">
                <p class="window-title">${escapeHTML(data.title)}</p>
                <div class="bar-buttons">
                    <button type="button" data-action="minimize" title="Réduire"><img class="bar-button" src="./assets/images/reduce.png" alt="Réduire"></button>
                    <button type="button" data-action="maximize" title="Agrandir">
                        <img class="bar-button btn-enlarge" src="./assets/images/enlarge.png" alt="Agrandir">
                        <img class="bar-button btn-restore" src="./assets/images/restore.png" alt="Restaurer">
                    </button>
                    <button type="button" data-action="close" title="Fermer"><img class="bar-button" src="./assets/images/close.png" alt="Fermer"></button>
                </div>
            </div>
            ${data.content || ''}
        </div>`;
}

// ============================================================
//  INITIALISATION
// ============================================================
function initializePortfolio() {
    const left = document.getElementById('icons-left-container');
    const right = document.getElementById('icons-right-container');
    const windowsContainer = document.getElementById('windows-container');

    left.innerHTML = portfolioConfig.iconsLeft.map(createIconHTML).join('');
    right.innerHTML = portfolioConfig.iconsRight.map(createIconHTML).join('');
    windowsContainer.innerHTML = buildWindows().map(createWindowHTML).join('');
}

function initializePortfolioApp() {
    initializePortfolio();
    document.dispatchEvent(new Event('portfolioReady'));
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializePortfolioApp);
} else {
    initializePortfolioApp();
}

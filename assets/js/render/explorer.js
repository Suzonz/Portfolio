// ============================================================
//  FENÊTRES D'EXPLORATEUR
//  Projets, Technologies, Poste de travail, Mes documents, Corbeille.
//  La navigation (dossiers, historique, adresses) est dans
//  desktop/navigation.js ; la sélection dans desktop/explorer.js.
// ============================================================
Portfolio.renderExplorer = (() => {
    const { escapeHTML, pixel, gesture } = Portfolio.utils;
    const { PX, DRIVES, FOLDER, openFolder, LINK } = Portfolio.assets;
    const { IMAGES, technoImg, menuBar, item } = Portfolio.renderParts;
    const config = portfolioConfig;

    // ---------- Ordre alphabétique (comme « Réorganiser par nom ») ----------
    // Les dossiers d'abord, puis les fichiers ; « Projet 2 » avant « Projet 10 ».
    const collator = new Intl.Collator('fr', { sensitivity: 'base', numeric: true });
    const sortByName = (list, name = x => x.name, isFolder = () => false) => [...list].sort((a, b) =>
        (isFolder(b) - isFolder(a)) || collator.compare(name(a), name(b)));

    // ---------- Barre d'outils de l'explorateur ----------
    function toolbar(address) {
        return `
        <form class="explorer-toolbar" data-address-form>
            <div class="tb-nav">
                <button type="button" class="tb-btn" data-action="back" title="Précédent">${PX.back}</button>
                <button type="button" class="tb-btn" data-action="forward" title="Suivant" disabled>${PX.forward}</button>
                <button type="button" class="tb-btn" data-action="up" title="Dossier parent">${PX.up}</button>
                <button type="button" class="tb-btn" data-action="refresh" title="Actualiser">${PX.refresh}</button>
            </div>
            <input class="tb-address" type="text" name="address" value="${pixel(address)}"
                   spellcheck="false" autocomplete="off" aria-label="Adresse">
            <button type="submit" class="tb-go" title="Aller à cette adresse">${PX.go}<span>GO</span></button>
        </form>`;
    }

    // ---------- Barre de menus et barre d'état ----------
    const FILE_MENU = { title: 'Fichier', items: [{ label: 'Fermer', action: 'close' }] };
    const OTHER_MENUS = [
        { title: 'Édition', items: [{ label: 'Tout sélectionner', cmd: 'explorer-select-all' }] },
        { title: 'Affichage', items: [{ label: 'Actualiser', action: 'refresh' }] },
        { title: 'Aller à', items: [
            { label: 'Précédent', action: 'back' },
            { label: 'Suivant', action: 'forward' },
            { label: 'Dossier parent', action: 'up' },
            'sep',
            { label: 'Poste de travail', cmd: 'explorer-computer' }
        ] },
        { title: '?', items: [{ label: 'À propos de Portfolio 98', cmd: 'about-system' }] }
    ];
    const EXPLORER_MENU = menuBar([FILE_MENU, ...OTHER_MENUS]);
    // Corbeille : son menu Fichier, comme sous Windows 98 (commandes : desktop/trash.js)
    const BIN_MENU = menuBar([{ title: 'Fichier', items: [
        { label: 'Restaurer', cmd: 'trash-restore' },
        { label: 'Supprimer', cmd: 'trash-delete' },
        'sep',
        { label: 'Vider la Corbeille', cmd: 'trash-empty' },
        'sep',
        { label: 'Fermer', action: 'close' }
    ] }, ...OTHER_MENUS]);

    /** Barre d'état : nombre d'objets (rempli par desktop/explorer.js) et emplacement. */
    const STATUS_BAR = `
        <div class="statusbar98">
            <span class="status-count"></span>
            <span class="status-zone"><img src="${IMAGES}icone-poste.svg" alt="">${pixel('Poste de travail')}</span>
        </div>`;

    /** Fenêtre d'explorateur complète : menus, barre d'outils, vues, barre d'état. */
    const explorerWindow = (address, views, menu = EXPLORER_MENU) => menu + toolbar(address) + views + STATUS_BAR;

    /** Une vue de l'explorateur : panneau de gauche + contenu. */
    function explorerView({ view, title, address, side, main, hidden }) {
        return `
        <div class="explorer-view" data-view="${view}" data-title="${escapeHTML(title)}"
             data-address="${escapeHTML(address)}" ${hidden ? 'hidden' : ''}>
            <div class="explorer-body">
                <aside class="explorer-side">${side}</aside>
                <div class="explorer-main ${main.className}">${main.html}</div>
            </div>
        </div>`;
    }

    // ---------- PROJETS (une vue racine + une vue par projet) ----------
    // Les projets de la formation sont rangés dans un sous-dossier
    const PROJECTS_ADDRESS = 'C:\\Mes documents\\Projets';
    const RI7_ADDRESS = `${PROJECTS_ADDRESS}\\Projets Ri7`;

    function projectFiles(p) {
        const links = [
            p.github && { label: 'GitHub', url: p.github },
            p.demo && { label: 'Site en ligne', url: p.demo },
            ...(p.links || [])
        ].filter(Boolean);
        // Le LISEZMOI toujours en premier (c'est par lui qu'on découvre le projet),
        // puis les autres fichiers par ordre alphabétique
        const readme = { name: 'LISEZMOI.txt', type: 'Document texte', open: `txt-${p.id}`,
                         icon: `<img class="file-icon" src="${IMAGES}icone-txt.png" alt="">` };
        return [readme, ...sortByName([
            ...(p.exe ? [{ name: p.exe.file, type: 'Application', open: `exe-${p.id}`,
              icon: `<img class="file-icon" src="${IMAGES}${escapeHTML(p.icon || 'icone-windows.png')}" alt="">` }] : []),
            ...links.map(l => ({ name: `${l.label}.url`, type: 'Raccourci Internet', href: l.url, icon: LINK }))
        ])];
    }

    function projectView(p) {
        const files = projectFiles(p);
        const items = files.map(f => item({
            className: 'folder-item file-item',
            attrs: `data-type="${escapeHTML(f.type)}" ${f.open ? `data-open="${f.open}"` : ''} ${f.href ? `data-href="${escapeHTML(f.href)}"` : ''}`,
            icon: f.icon,
            label: f.name
        })).join('');
        return explorerView({
            view: p.id,
            title: p.name,
            address: `${p.ri7 ? RI7_ADDRESS : PROJECTS_ADDRESS}\\${p.name}`,
            hidden: true,
            side: `
                ${p.icon ? `<img class="side-logo" src="${IMAGES}${escapeHTML(p.icon)}" alt="">` : ''}
                <p class="side-title">${pixel(p.name)}</p>
                <p class="side-text side-selection">${gesture("Double-clique sur un fichier pour l'ouvrir.")}</p>`,
            main: { className: 'folder-grid file-grid', html: items }
        });
    }

    // pitch : phrase affichée à la place du type quand on sélectionne le dossier
    const folderItem = (view, label, icon = FOLDER, pitch = '') => item({
        className: 'folder-item',
        attrs: `data-nav="${view}" data-type="Dossier de fichiers"${pitch ? ` data-pitch="${escapeHTML(pitch)}"` : ''}`,
        icon,
        label
    });
    const projectFolder = p => folderItem(p.id, p.name, p.icon ? openFolder(p.icon) : FOLDER, p.pitch);

    const sortedProjects = list => sortByName(list, p => p.name);

    function projects() {
        // Dossiers des projets et « Projets Ri7 », rangés ensemble par nom
        const folders = sortByName([
            ...config.projects.filter(p => !p.ri7).map(p => ({ name: p.name, html: projectFolder(p) })),
            { name: 'Projets Ri7', html: folderItem('ri7', 'Projets Ri7', FOLDER, "Les projets de ma formation à l'école Ri7.") }
        ]).map(f => f.html).join('');
        // Avant les dossiers : l'historique de ce qui a été appris
        const updates = item({
            className: 'folder-item',
            attrs: 'data-open="versions" data-type="Historique des versions"',
            icon: `<img class="update-icon" src="${IMAGES}icone-windows.png" alt="">`,
            label: 'Mises à jour'
        });
        const root = explorerView({
            view: 'root',
            title: 'Projets',
            address: PROJECTS_ADDRESS,
            side: `
                <p class="side-title">Projets</p>
                <p class="side-text side-selection">${gesture("Double-clique sur un élément pour l'ouvrir.")}</p>`,
            main: { className: 'folder-grid', html: updates + folders }
        });
        const ri7 = explorerView({
            view: 'ri7',
            title: 'Projets Ri7',
            address: RI7_ADDRESS,
            hidden: true,
            side: `
                <p class="side-title">Projets Ri7</p>
                <p class="side-text side-selection">${gesture("Double-clique sur un dossier pour l'ouvrir.")}</p>`,
            main: { className: 'folder-grid', html: sortedProjects(config.projects.filter(p => p.ri7)).map(projectFolder).join('') }
        });
        return explorerWindow(PROJECTS_ADDRESS, root + ri7 + config.projects.map(projectView).join(''));
    }

    // ---------- TECHNOLOGIES (rangées par groupe : un cadre par groupe) ----------
    // Panneau de gauche : la techno sélectionnée (voir apps/techno.js)
    function technologies() {
        const side = `
            <div class="side-techno">
                <p class="side-title">Technologies</p>
                <p class="side-text">${config.technos.length} technologies et méthodes, rangées par famille.</p>
                <p class="side-text">${gesture("Clique sur une icône pour voir ce que j'en ai fait.")}</p>
            </div>`;
        // Groupes dans l'ordre où ils apparaissent dans la config
        const groups = [...new Set(config.technos.map(t => t.groupe))];
        const sections = groups.map(name => `
            <fieldset class="group98 techno-group">
                <legend>${pixel(name)}</legend>
                <div class="techno-grid">${sortByName(config.technos.filter(t => t.groupe === name), t => t.label).map(t => item({
                    className: 'techno-item',
                    attrs: `data-techno="${t.id}" title="${gesture('Double-clique pour voir les propriétés')}"`,
                    icon: technoImg(t),
                    label: t.label
                })).join('')}</div>
            </fieldset>`).join('');
        return explorerWindow('C:\\Mes documents\\Technologies', `
            <div class="explorer-body">
                <aside class="explorer-side">${side}</aside>
                <div class="explorer-main techno-groups">${sections}</div>
            </div>`);
    }

    // ---------- POSTE DE TRAVAIL, MES DOCUMENTS, PROGRAM FILES ----------
    // Comme sous Windows 98 :
    //   Poste de travail → C:, le CD du jeu (D:)
    //   C:\ → Mes documents (les contenus), Program Files (les logiciels), Windows, AUTOEXEC.BAT
    //   C:\Mes documents\Jeux → les jeux jouables dans le portfolio
    // data-go : dossier d'une autre fenêtre, ouvert à la place (avec l'historique) ;
    // data-say : message de Windows (lecteur vide…), voir desktop/explorer.js
    const fileIcon = image => `<img class="file-icon" src="${IMAGES}${image}" alt="">`;

    // Lecteurs et dossiers (pas d'image de fichier) avant les fichiers
    const isFolderEntry = e => !e.image;

    /** `ordered` : garder l'ordre de `entries` tel quel (sinon : dossiers, puis ordre alphabétique). */
    function folderView({ view, title, address, hidden, hint, entries, extra = '', ordered = false }) {
        const list = ordered ? entries : sortByName(entries, e => e.name, isFolderEntry);
        return explorerView({
            view, title, address, hidden,
            side: `
                <p class="side-title">${pixel(title)}</p>
                <p class="side-text side-selection">${escapeHTML(gesture(hint))}</p>${extra}`,
            main: {
                className: 'folder-grid file-grid',
                html: list.map(e => item({
                    className: 'folder-item file-item',
                    attrs: `data-type="${escapeHTML(e.type)}" ${e.attrs}`,
                    icon: e.icon || (e.image ? fileIcon(e.image) : FOLDER),
                    label: e.name
                })).join('')
            }
        });
    }

    // Dans Program Files, les programmes s'affichent sans « .exe »
    // (extensions masquées, comme sous Windows 98)
    const APPS = [
        { name: 'Parcours', type: 'Application', attrs: 'data-open="parcours"', image: 'icone-parcours.svg' },
        { name: 'Messagerie', type: 'Application', attrs: 'data-open="contact"', image: 'icone-contact.png' },
        { name: 'Internet', type: 'Application', attrs: 'data-open="internet"', image: 'icone-internet.svg' }
    ];
    const games = config.projects.filter(p => p.exe);
    const gameEntry = p => ({ name: p.exe.file, type: 'Application', attrs: `data-open="exe-${p.id}"`, image: p.icon || 'icone-windows.png' });
    const programEntry = p => ({ ...gameEntry(p), name: p.exe.file.replace(/\.exe$/i, '') });

    /**
     * Le lecteur de CD, comme quand on y mettait un jeu sous Windows 98 :
     * il prend le nom et l'icône du CD (fichier AUTORUN.INF) et un double-clic
     * lance le jeu tout de suite. Sans jeu, le lecteur est vide.
     */
    const cdDrive = game => game
        ? { name: `${game.name} (D:)`, type: 'CD-ROM (lancement automatique)', attrs: `data-open="exe-${game.id}"`,
            image: game.icon || 'icone-windows.png' }
        : { name: 'CD-ROM (D:)', type: 'Lecteur de CD-ROM', attrs: 'data-say="drive-d"', icon: DRIVES.d };

    function computer() {
        const views = [
            // La machine : ses lecteurs, rien d'autre (comme sous Windows 98)
            folderView({
                view: 'root', title: 'Poste de travail', address: 'Poste de travail',
                hint: "Double-clique sur un lecteur pour l'ouvrir.",
                entries: [
                    { name: 'Disque local (C:)', type: 'Disque local', attrs: 'data-nav="c"', icon: DRIVES.c },
                    cdDrive(games[0])
                ]
            }),
            folderView({
                view: 'c', title: 'Disque local (C:)', address: 'C:\\', hidden: true,
                hint: "Double-clique sur un élément pour l'ouvrir.",
                entries: [
                    { name: 'Program Files', type: 'Dossier de fichiers', attrs: 'data-nav="programs"' },
                    { name: 'Windows', type: 'Dossier système', attrs: 'data-say="windows"' },
                    { name: 'AUTOEXEC.BAT', type: 'Fichier de commandes MS-DOS', attrs: 'data-open="autoexec"', image: 'icone-txt.png' }
                ]
            }),
            folderView({
                view: 'programs', title: 'Program Files', address: 'C:\\Program Files', hidden: true,
                hint: "Double-clique sur un programme pour le lancer.",
                entries: [...APPS, ...games.map(programEntry)]
            })
        ];
        return explorerWindow('Poste de travail', views.join(''));
    }

    function myDocuments() {
        return explorerWindow('C:\\Mes documents', folderView({
            view: 'root', title: 'Mes documents', address: 'C:\\Mes documents',
            hint: "Double-clique sur un élément pour l'ouvrir.",
            // Dans l'ordre voulu (pas alphabétique) : d'abord le mot d'accueil
            ordered: true,
            entries: [
                { name: 'Hello_world.txt', type: 'Document texte', attrs: 'data-open="hello_world"', image: 'icone-txt.png' },
                { name: 'Projets', type: 'Dossier de fichiers', attrs: 'data-go="projects"' },
                { name: 'Technologies', type: 'Dossier de fichiers', attrs: 'data-go="techno"' },
                { name: 'Images', type: 'Dossier de fichiers', attrs: 'data-nav="images"' },
                ...(games.length ? [{ name: 'Jeux', type: 'Dossier de fichiers', attrs: 'data-nav="jeux"' }] : [])
            ]
        }) + folderView({
            view: 'images', title: 'Images', address: 'C:\\Mes documents\\Images', hidden: true,
            hint: "Double-clique sur un fichier pour l'ouvrir.",
            entries: [
                { name: 'CV.pdf', type: 'Document PDF', attrs: 'data-open="cv"', image: 'icone-cv.png' },
                { name: 'Profil-pic.jpg', type: 'Image JPEG', attrs: 'data-open="profil-pic"', image: 'icone-img.png' }
            ]
        }) + folderView({
            view: 'jeux', title: 'Jeux', address: 'C:\\Mes documents\\Jeux', hidden: true,
            hint: 'Double-clique sur un jeu pour y jouer.',
            entries: games.map(gameEntry)
        }));
    }

    // ---------- CORBEILLE (vide au départ ; remplie par desktop/trash.js) ----------
    function recycleBin() {
        return explorerWindow('Corbeille', folderView({
            view: 'root', title: 'Corbeille', address: 'Corbeille',
            hint: 'La Corbeille est vide.',
            entries: [],
            // Le bouton « Vider la Corbeille » de Windows 98
            extra: `
                <p class="side-text"><button type="button" class="btn98 trash-empty" data-trash="empty">${pixel('Vider la Corbeille')}</button></p>`
        }), BIN_MENU);
    }

    return { projects, technologies, computer, myDocuments, recycleBin };
})();

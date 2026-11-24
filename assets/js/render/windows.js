// ============================================================
//  CONTENU HTML DES FENÊTRES ET DES ICÔNES
//  Tout est construit à partir de `portfolioConfig` (data/config.js).
//  Règle : un texte affiché en police pixel passe par `pixel()`
//  (sans accents) ; un texte en police de lecture garde ses accents.
// ============================================================
Portfolio.render = (() => {
    const { escapeHTML, pixel } = Portfolio.utils;
    const { PX, DRIVES, FOLDER, openFolder, LINK } = Portfolio.assets;
    const config = portfolioConfig;

    const IMAGES = './assets/images/';
    const projectImg = path => `${IMAGES}projets/${escapeHTML(path)}`;
    const fileName = path => path.split('/').pop();
    const technoById = id => config.technos.find(t => t.id === id);
    const technoSrc = t => `${IMAGES}techno/${t.id}.${t.svg ? 'svg' : 'png'}`;
    const technoImg = t => `<img src="${technoSrc(t)}" alt="" loading="lazy">`;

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
    /**
     * menus : [{ title, items: [{ label, action | cmd } | 'sep'] }]
     * action : action de fenêtre (close, back, refresh…) ; cmd : commande
     * enregistrée par un module (voir shell/menubar.js).
     */
    function menuBar(menus) {
        const entry = it => it === 'sep'
            ? '<hr class="menu98-sep">'
            : `<button type="button" role="menuitem" ${it.action ? `data-action="${it.action}"` : `data-cmd="${it.cmd}"`}>${pixel(it.label)}</button>`;
        return `
        <div class="menubar98" role="menubar">
            ${menus.map(m => `
            <div class="menu98">
                <button type="button" class="menu98-title">${pixel(m.title)}</button>
                <div class="menu98-list" role="menu">${m.items.map(entry).join('')}</div>
            </div>`).join('')}
        </div>`;
    }

    const EXPLORER_MENU = menuBar([
        { title: 'Fichier', items: [{ label: 'Fermer', action: 'close' }] },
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
    ]);

    /** Barre d'état : nombre d'objets (rempli par desktop/explorer.js) et emplacement. */
    const STATUS_BAR = `
        <div class="statusbar98">
            <span class="status-count"></span>
            <span class="status-zone"><img src="${IMAGES}icone-poste.svg" alt="">${pixel('Poste de travail')}</span>
        </div>`;

    /** Fenêtre d'explorateur complète : menus, barre d'outils, vues, barre d'état. */
    const explorerWindow = (address, views) => EXPLORER_MENU + toolbar(address) + views + STATUS_BAR;

    /** Un élément de dossier (dossier, fichier ou techno) : icône + nom. */
    function item({ className, attrs = '', icon, label }) {
        return `
        <div class="${className}" tabindex="0" ${attrs}>
            <span class="item-icon">${icon}</span>
            <span class="item-label">${pixel(label)}</span>
        </div>`;
    }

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
    function projectFiles(p) {
        const links = [
            p.github && { label: 'GitHub', url: p.github },
            p.demo && { label: 'Site en ligne', url: p.demo },
            ...(p.links || [])
        ].filter(Boolean);
        return [
            { name: 'LISEZMOI.txt', type: 'Document texte', open: `txt-${p.id}`,
              icon: `<img class="file-icon" src="${IMAGES}icone-txt.png" alt="">` },
            ...(p.exe ? [{ name: p.exe.file, type: 'Application', open: `exe-${p.id}`,
              icon: `<img class="file-icon" src="${IMAGES}${escapeHTML(p.icon || 'icone-windows.png')}" alt="">` }] : []),
            ...links.map(l => ({ name: `${l.label}.url`, type: 'Raccourci Internet', href: l.url, icon: LINK }))
        ];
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
            address: `C:\\Mes Documents\\Projets\\${p.name}`,
            hidden: true,
            side: `
                ${p.icon ? `<img class="side-logo" src="${IMAGES}${escapeHTML(p.icon)}" alt="">` : ''}
                <p class="side-title">${pixel(p.name)}</p>
                <p class="side-text side-selection">Double-clique sur un fichier pour l'ouvrir.</p>`,
            main: { className: 'folder-grid file-grid', html: items }
        });
    }

    function projects() {
        const folders = config.projects.map(p => item({
            className: 'folder-item',
            attrs: `data-nav="${p.id}" data-type="Dossier de fichiers"`,
            icon: p.icon ? openFolder(p.icon) : FOLDER,
            label: p.name
        })).join('');
        const root = explorerView({
            view: 'root',
            title: 'Projets',
            address: 'C:\\Mes Documents\\Projets',
            side: `
                <p class="side-title">Projets</p>
                <p class="side-text side-selection">Double-clique sur un dossier pour l'ouvrir.</p>`,
            main: { className: 'folder-grid', html: folders }
        });
        return explorerWindow('C:\\Mes Documents\\Projets', root + config.projects.map(projectView).join(''));
    }

    // ---------- TECHNOLOGIES ----------
    function technologies() {
        const side = config.methodes.map(groupe => `
            <p class="side-title">${pixel(groupe.titre)}</p>
            <ul class="side-list">
                ${groupe.items.map(i => `<li><span class="mini-icon">${pixel(i.glyph)}</span>${pixel(i.label)}</li>`).join('')}
            </ul>`).join('');
        const grid = config.technos.map(t => item({
            className: 'techno-item',
            attrs: `data-techno="${t.id}" title="Double-clique pour voir les propriétés"`,
            icon: technoImg(t),
            label: t.label
        })).join('');
        return explorerWindow('C:\\Mes Documents\\Technologies', `
            <div class="explorer-body">
                <aside class="explorer-side">${side}</aside>
                <div class="explorer-main techno-grid">${grid}</div>
            </div>`);
    }

    // ---------- POSTE DE TRAVAIL (lecteurs → C:\ → Mes Documents) ----------
    // data-go : dossier d'une autre fenêtre, ouvert à la place (avec l'historique) ;
    // data-say : message de Windows (lecteur vide…), voir desktop/explorer.js
    const MY_DOCUMENTS = [
        { name: 'Projets', type: 'Dossier de fichiers', attrs: 'data-go="projects"' },
        { name: 'Technologies', type: 'Dossier de fichiers', attrs: 'data-go="techno"' },
        { name: 'Parcours.exe', type: 'Application', attrs: 'data-open="parcours"', image: 'icone-parcours.svg' },
        { name: 'CV.jpg', type: 'Image JPEG', attrs: 'data-open="cv"', image: 'icone-cv.png' },
        { name: 'Contact', type: 'Raccourci vers la messagerie', attrs: 'data-open="contact"', image: 'icone-contact.png' }
    ];

    const fileIcon = image => `<img class="file-icon" src="${IMAGES}${image}" alt="">`;

    function folderView({ view, title, address, hidden, hint, entries }) {
        return explorerView({
            view, title, address, hidden,
            side: `
                <p class="side-title">${pixel(title)}</p>
                <p class="side-text side-selection">${escapeHTML(hint)}</p>`,
            main: {
                className: 'folder-grid file-grid',
                html: entries.map(e => item({
                    className: 'folder-item file-item',
                    attrs: `data-type="${escapeHTML(e.type)}" ${e.attrs}`,
                    icon: e.icon || (e.image ? fileIcon(e.image) : FOLDER),
                    label: e.name
                })).join('')
            }
        });
    }

    function computer() {
        const views = [
            folderView({
                view: 'root', title: 'Poste de travail', address: 'Poste de travail',
                hint: "Double-clique sur un lecteur pour l'ouvrir.",
                entries: [
                    { name: 'Disquette 3,5 (A:)', type: 'Lecteur de disquettes', attrs: 'data-say="drive-a"', icon: DRIVES.a },
                    { name: 'Disque local (C:)', type: 'Disque local', attrs: 'data-nav="c"', icon: DRIVES.c },
                    { name: 'CD-ROM (D:)', type: 'Lecteur de CD-ROM', attrs: 'data-say="drive-d"', icon: DRIVES.d }
                ]
            }),
            folderView({
                view: 'c', title: 'Disque local (C:)', address: 'C:\\', hidden: true,
                hint: "Double-clique sur un dossier pour l'ouvrir.",
                entries: [
                    { name: 'Mes Documents', type: 'Dossier de fichiers', attrs: 'data-nav="docs"' },
                    { name: 'Windows', type: 'Dossier système', attrs: 'data-say="windows"' }
                ]
            }),
            folderView({
                view: 'docs', title: 'Mes Documents', address: 'C:\\Mes Documents', hidden: true,
                hint: "Double-clique sur un élément pour l'ouvrir.",
                entries: MY_DOCUMENTS
            })
        ];
        return explorerWindow('Poste de travail', views.join(''));
    }

    // ---------- CORBEILLE (vide : tout a déjà été recyclé) ----------
    function recycleBin() {
        return explorerWindow('Corbeille', folderView({
            view: 'root', title: 'Corbeille', address: 'Corbeille',
            hint: 'La Corbeille est vide.',
            entries: []
        }));
    }

    // ---------- BLOC-NOTES ----------
    // Menus : seulement des actions qui marchent vraiment (voir apps/notepad.js)
    const NOTEPAD_MENU = menuBar([
        { title: 'Fichier', items: [{ label: 'Fermer', action: 'close' }] },
        { title: 'Édition', items: [
            { label: 'Tout sélectionner', cmd: 'notepad-select' },
            { label: 'Copier', cmd: 'notepad-copy' }
        ] },
        { title: '?', items: [{ label: 'À propos du Bloc-notes', cmd: 'notepad-about' }] }
    ]);

    const notepad = inner => `${NOTEPAD_MENU}
        <div class="notepad-page" tabindex="0">${inner}</div>`;

    const textFile = text => notepad(`<pre class="notepad-text">${escapeHTML(text)}</pre>`);

    /** LISEZMOI.txt d'un projet : description, captures, points forts, technos. */
    function readme(p) {
        const title = `${p.name.toUpperCase()}\n${'='.repeat(p.name.length)}`;
        const shots = (p.images || []).map((img, i) => `
            <button type="button" class="readme-shot" data-open="img-${p.id}" data-shot="${i}" title="Agrandir ${escapeHTML(fileName(img))}">
                <img src="${projectImg(img)}" alt="Capture ${i + 1} de ${escapeHTML(p.name)}" loading="lazy">
            </button>`).join('');
        const points = (p.points || []).map(pt => `- ${pt}`).join('\n');
        const chips = (p.technos || []).map(technoById).filter(Boolean)
            .map(t => `<li class="chip">${technoImg(t)}<span>${pixel(t.label)}</span></li>`).join('');
        return notepad(`
            <pre class="notepad-text">${escapeHTML(title)}</pre>
            <p class="notepad-text">${escapeHTML(p.description)}</p>
            ${shots ? `<div class="readme-shots${p.phone ? ' phone' : ''}">${shots}</div>` : ''}
            ${points ? `<pre class="notepad-text">CE QUE MONTRE LE PROJET\n${escapeHTML(points)}</pre>` : ''}
            ${chips ? `<p class="notepad-text">TECHNOS</p><ul class="chips">${chips}</ul>` : ''}`);
    }

    // ---------- VISIONNEUSE D'IMAGES ----------
    /** images : [{ src, name }]. ◀ ▶ s'il y en a plusieurs ; zoom − 100 % +. */
    function viewer(images, alt) {
        return `
        <div class="viewer" data-images="${escapeHTML(images.map(i => i.src).join('|'))}"
             data-names="${escapeHTML(images.map(i => i.name).join('|'))}" data-index="0" data-scale="1"
             ${images.length < 2 ? 'data-single' : ''}>
            <div class="viewer-screen"><img class="viewer-img" src="${escapeHTML(images[0].src)}" alt="${escapeHTML(alt)}"></div>
            <div class="viewer-bar">
                <button type="button" class="btn98 viewer-nav" data-step="-1" title="Image précédente">${PX.back}</button>
                <span class="viewer-name">${pixel(images[0].name)}</span>
                <span class="viewer-count"></span>
                <button type="button" class="btn98 viewer-nav" data-step="1" title="Image suivante">${PX.forward}</button>
                <span class="viewer-zoom">
                    <button type="button" class="btn98" data-zoom="-1" title="Zoom arrière">-</button>
                    <button type="button" class="btn98 viewer-zoom-level" data-zoom="0" title="Taille de la fenêtre">100%</button>
                    <button type="button" class="btn98" data-zoom="1" title="Zoom avant">+</button>
                </span>
            </div>
        </div>`;
    }

    // ---------- PROGRAMME (.exe) ----------
    // L'iframe n'est chargée qu'à l'ouverture (voir desktop/windows.js)
    function program(p) {
        return `
        ${p.exe.note ? `<p class="exe-note">${escapeHTML(p.exe.note)}</p>` : ''}
        <p class="exe-mobile">${escapeHTML(p.exe.file)} se joue au clavier : ouvre le portfolio sur un ordinateur pour y jouer.</p>
        <div class="exe-screen">
            <iframe data-src="${escapeHTML(p.exe.url)}" title="${escapeHTML(p.exe.file)}"
                    allow="autoplay; fullscreen" loading="lazy"></iframe>
        </div>`;
    }

    // ---------- ASSISTANT PARCOURS ----------
    // Comme les assistants de Windows 98 : une page d'accueil, puis une étape
    // à la fois (voir apps/wizard.js), avec la liste des dates à gauche.
    function parcoursWizard() {
        const steps = config.parcours;
        const dates = steps.map((e, i) => `
            <li><button type="button" class="parcours-step" data-step="${i + 1}">
                <span class="parcours-dot" aria-hidden="true"></span><span>${pixel(e.periode)}</span>
            </button></li>`).join('');
        const cards = steps.map((e, i) => `
            <article class="parcours-card" data-card="${i + 1}" hidden>
                <p class="timeline-date">${pixel(e.periode)}</p>
                <h3>${pixel(e.titre)}</h3>
                <p class="timeline-lieu">${escapeHTML(e.lieu)}</p>
                <p>${escapeHTML(e.description)}</p>
            </article>`).join('');
        return `
        <div class="wizard parcours" data-index="0" tabindex="0">
            <div class="wizard-body">
                <aside class="wizard-side">
                    <img class="wizard-art" src="${IMAGES}icone-parcours.svg" alt="">
                    <ol class="parcours-steps">${dates}</ol>
                </aside>
                <div class="wizard-main">
                    <div class="parcours-cards">
                        <article class="parcours-card wizard-welcome" data-card="0">
                            <h3>${pixel("Bienvenue dans l'Assistant Parcours")}</h3>
                            <p>Cet assistant vous guide, étape par étape, de mes débuts à aujourd'hui : expériences, formation et alternance.</p>
                            <p>Vous pouvez aussi cliquer directement sur une date, à gauche.</p>
                            <p>Cliquez sur Suivant pour continuer.</p>
                        </article>
                        ${cards}
                    </div>
                    <p class="parcours-count"></p>
                </div>
            </div>
            <div class="wizard-buttons">
                <button type="button" class="btn98" data-move="-1" disabled>&lt; Precedent</button>
                <button type="button" class="btn98 wizard-next" data-move="1">Suivant &gt;</button>
            </div>
        </div>`;
    }

    // ---------- CONTACT ----------
    const contactForm = `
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
    //  icon    : petite icône du titre et de l'onglet de la barre des tâches
    //  address : adresse d'un programme (taper son nom dans une barre d'adresse le lance)
    // ============================================================
    function windowList() {
        const hello = [
            'HELLO WORLD !',
            '=============',
            '',
            "Je suis Suzon, passionnée par l'informatique (et les chats).",
            '',
            "Développeuse en herbe, je partage ici mon parcours, mes projets et l'évolution de mes compétences au fil de mon apprentissage."
        ].join('\n');
        const langues = ['LANGUES', '=======', '', ...config.langues.map(l => `- ${l}`)].join('\n');

        const list = [
            { id: 'poste', label: 'Poste de travail', title: 'Poste de travail', size: 'explorer', icon: 'icone-poste.svg', content: computer() },
            { id: 'corbeille', label: 'Corbeille', title: 'Corbeille', size: 'explorer', icon: 'icone-corbeille.svg', content: recycleBin() },
            { id: 'projects', label: 'Projets', title: 'Projets', size: 'explorer', icon: 'icone-projet.png', content: projects() },
            { id: 'techno', label: 'Technologies', title: 'Technologies', size: 'explorer', icon: 'icone-techno.png', content: technologies() },
            { id: 'parcours', label: 'Assistant Parcours', title: 'Assistant Parcours', size: 'wizard', icon: 'icone-parcours.svg',
              address: 'C:\\Mes Documents\\Parcours.exe', content: parcoursWizard() },
            { id: 'cv', label: 'CV.jpg', title: 'CV.jpg - Visionneuse', size: 'cv', icon: 'icone-cv.png',
              content: viewer([{ src: `${IMAGES}CV.jpg`, name: 'CV.jpg' }], 'CV de Suzon Robin') },
            { id: 'contact', label: 'Contact', title: 'Contact', size: 'contact', icon: 'icone-contact.png',
              address: 'C:\\Mes Documents\\Contact', content: contactForm },
            { id: 'hello_world', label: 'Hello_world.txt', title: 'Hello_world.txt - Bloc-notes', size: 'notepad-small', icon: 'icone-txt.png', content: textFile(hello) },
            { id: 'langues', label: 'Langues.txt', title: 'Langues.txt - Bloc-notes', size: 'notepad-small', icon: 'icone-txt.png', content: textFile(langues) },
            { id: 'profil-pic', label: 'Profil-pic.jpg', title: 'Profil-pic.jpg - Visionneuse', size: 'pic', icon: 'icone-img.png',
              content: viewer([{ src: `${IMAGES}profil.webp`, name: 'Profil-pic.jpg' }], 'Photo de profil') }
        ];

        config.projects.forEach(p => {
            list.push({ id: `txt-${p.id}`, label: `LISEZMOI.txt (${p.name})`, title: `LISEZMOI.txt (${p.name}) - Bloc-notes`,
                        size: 'notepad', icon: 'icone-txt.png', content: readme(p) });
            if (p.images?.length) {
                list.push({ id: `img-${p.id}`, label: `Captures ${p.name}`, title: `Captures ${p.name} - Visionneuse`,
                            size: p.phone ? 'viewer-phone' : 'viewer', icon: 'icone-img.png',
                            content: viewer(p.images.map(img => ({ src: projectImg(img), name: fileName(img) })), `Capture de ${p.name}`) });
            }
            if (p.exe) {
                list.push({ id: `exe-${p.id}`, label: p.exe.file, title: p.exe.file, size: 'exe',
                            icon: p.icon || 'icone-windows.png', content: program(p) });
            }
        });
        return list;
    }

    // ---------- Gabarits communs ----------
    function windowHTML(w) {
        const icon = `${IMAGES}${escapeHTML(w.icon)}`;
        return `
        <div class="${w.id}-file ${w.size}-file file hidden" data-file="${w.id}" data-label="${pixel(w.label)}"
             data-icon="${icon}" ${w.address ? `data-address="${escapeHTML(w.address)}"` : ''}
             role="dialog" aria-label="${escapeHTML(w.title)}">
            <div class="windows-bar">
                <img class="title-icon" src="${icon}" alt="">
                <p class="window-title">${pixel(w.title)}</p>
                <div class="bar-buttons">
                    <button type="button" data-action="minimize" title="Réduire"><img class="bar-button" src="${IMAGES}reduce.png" alt="Réduire"></button>
                    <button type="button" data-action="maximize" title="Agrandir">
                        <img class="bar-button btn-enlarge" src="${IMAGES}enlarge.png" alt="Agrandir">
                        <img class="bar-button btn-restore" src="${IMAGES}restore.png" alt="Restaurer">
                    </button>
                    <button type="button" data-action="close" title="Fermer"><img class="bar-button" src="${IMAGES}close.png" alt="Fermer"></button>
                </div>
            </div>
            ${w.content}
        </div>`;
    }

    function iconHTML(icon) {
        return `
        <div class="${icon.id} icon" data-file="${icon.id}" tabindex="0">
            <div class="img-wrapper">
                <img src="${IMAGES}${escapeHTML(icon.image)}" alt="" draggable="false">
            </div>
            <p>${pixel(icon.label)}</p>
        </div>`;
    }

    /** Construit le bureau : icônes et fenêtres (toutes cachées au départ). */
    function renderDesktop() {
        document.getElementById('icons-left-container').innerHTML = config.iconsLeft.map(iconHTML).join('');
        document.getElementById('icons-right-container').innerHTML = config.iconsRight.map(iconHTML).join('');
        document.getElementById('icons-corner-container').innerHTML = config.iconsCorner.map(iconHTML).join('');
        document.getElementById('windows-container').innerHTML = windowList().map(windowHTML).join('');
    }

    return { renderDesktop, technoById, technoSrc };
})();

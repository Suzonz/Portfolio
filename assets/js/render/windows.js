// ============================================================
//  LE BUREAU : ses icônes et toutes ses fenêtres
//  Tout est construit à partir de `portfolioConfig` (data/).
//  Le contenu des fenêtres vient de render/explorer.js (dossiers)
//  et de render/documents.js (documents et programmes).
// ============================================================
Portfolio.render = (() => {
    const { escapeHTML, pixel } = Portfolio.utils;
    const { IMAGES, technoById, technoSrc } = Portfolio.renderParts;
    const explorer = Portfolio.renderExplorer;
    const docs = Portfolio.renderDocuments;
    const config = portfolioConfig;

    // ============================================================
    //  LISTE DE TOUTES LES FENÊTRES
    //  size    : la taille de la fenêtre (classe .<size>-file, voir css/)
    //  icon    : petite icône du titre et de l'onglet de la barre des tâches
    //  address : adresse d'un programme (taper son nom dans une barre d'adresse le lance)
    // ============================================================
    function windowList() {
        const list = [
            { id: 'poste', label: 'Poste de travail', title: 'Poste de travail', size: 'explorer', icon: 'icone-poste.svg', content: explorer.computer() },
            { id: 'docs', label: 'Mes documents', title: 'Mes documents', size: 'explorer', icon: 'icone-documents.svg', content: explorer.myDocuments() },
            { id: 'corbeille', label: 'Corbeille', title: 'Corbeille', size: 'explorer', icon: 'icone-corbeille.svg', content: explorer.recycleBin() },
            { id: 'projects', label: 'Projets', title: 'Projets', size: 'explorer', icon: 'icone-dossier.svg', content: explorer.projects() },
            { id: 'techno', label: 'Technologies', title: 'Technologies', size: 'explorer', icon: 'icone-techno.png', content: explorer.technologies() },
            { id: 'parcours', label: 'Assistant Parcours', title: 'Assistant Parcours', size: 'wizard', icon: 'icone-parcours.svg',
              address: 'C:\\Program Files\\Parcours.exe', content: docs.parcoursWizard() },
            { id: 'cv', label: 'CV.pdf', title: 'CV.pdf - Visionneuse', size: 'cv', icon: 'icone-cv.png',
              content: docs.viewer([{ src: portfolioConfig.cv.page, name: 'CV.pdf' }], 'CV de Suzon Robin',
                  { page: portfolioConfig.cv, download: portfolioConfig.cv.pdf }) },
            { id: 'contact', label: 'Contact', title: 'Contact', size: 'contact', icon: 'icone-contact.png',
              address: 'C:\\Program Files\\Messagerie.exe', content: docs.contactForm() },
            { id: 'internet', label: 'Internet', title: 'Page de démarrage - Internet', size: 'browser', icon: 'icone-internet.svg',
              address: 'C:\\Program Files\\Internet.exe', content: Portfolio.renderBrowser.page() },
            { id: 'hello_world', label: 'Hello_world.txt', title: 'Hello_world.txt - Bloc-notes', size: 'notepad-small', icon: 'icone-txt.png', content: docs.hello() },
            { id: 'versions', label: 'Mises à jour', title: 'Mises à jour', size: 'updates', icon: 'icone-windows.png', content: docs.versionHistory() },
            { id: 'autoexec', label: 'AUTOEXEC.BAT', title: 'AUTOEXEC.BAT - Bloc-notes', size: 'notepad-small', icon: 'icone-txt.png', content: docs.autoexec() },
            { id: 'profil-pic', label: 'Profil-pic.jpg', title: 'Profil-pic.jpg - Visionneuse', size: 'pic', icon: 'icone-img.png',
              content: docs.viewer([{ src: `${IMAGES}profil.webp`, name: 'Profil-pic.jpg' }], 'Photo de profil') }
        ];

        // Chaque projet : son LISEZMOI, ses captures et son jeu éventuel
        config.projects.forEach(p => {
            list.push({ id: `txt-${p.id}`, label: `LISEZMOI.txt (${p.name})`, title: `LISEZMOI.txt (${p.name}) - Bloc-notes`,
                        size: 'notepad', icon: 'icone-txt.png', content: docs.readme(p) });
            if (p.images?.length) {
                list.push({ id: `img-${p.id}`, label: `Captures ${p.name}`, title: `Captures ${p.name} - Visionneuse`,
                            size: p.phone ? 'viewer-phone' : 'viewer', icon: 'icone-img.png', content: docs.projectShots(p) });
            }
            if (p.exe) {
                list.push({ id: `exe-${p.id}`, label: p.exe.file, title: p.exe.file, size: 'exe',
                            icon: p.icon || 'icone-windows.png', address: `C:\\Program Files\\${p.exe.file}`, content: docs.program(p) });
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

    /** Icône du bureau ; un raccourci porte la petite flèche de Windows. */
    function iconHTML(icon) {
        return `
        <div class="${icon.id} icon" data-file="${icon.id}" ${icon.shortcut ? 'data-shortcut' : ''} tabindex="0">
            <div class="img-wrapper">
                <img src="${IMAGES}${escapeHTML(icon.image)}" alt="" draggable="false">
                ${icon.shortcut ? `<img class="shortcut-arrow" src="${IMAGES}raccourci.svg" alt="" draggable="false">` : ''}
            </div>
            <p>${pixel(icon.label)}</p>
        </div>`;
    }

    /** Construit le bureau : icônes et fenêtres (toutes cachées au départ). */
    function renderDesktop() {
        document.getElementById('icons-system-container').innerHTML = config.desktop.system.map(iconHTML).join('');
        document.getElementById('icons-shortcuts-container').innerHTML =
            config.desktop.shortcuts.map(i => iconHTML({ ...i, shortcut: true })).join('');
        document.getElementById('windows-container').innerHTML = windowList().map(windowHTML).join('');
    }

    return { renderDesktop, technoById, technoSrc };
})();

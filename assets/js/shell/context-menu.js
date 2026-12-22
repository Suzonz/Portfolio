// ============================================================
//  MENUS CONTEXTUELS
//  - clic droit sur le bureau ou une icône
//  - show(items, x, y) : utilisé aussi par le menu système des fenêtres
//  + « Propriétés » des icônes et du bureau (avec quelques clins d'œil)
// ============================================================
Portfolio.contextMenu = (() => {
    const { escapeHTML, plain, closest } = Portfolio.utils;
    let menu;

    // ---------- Propriétés ----------
    function desktopProperties() {
        Portfolio.dialogs.properties({
            name: 'Système',
            icon: './assets/images/icone-poste.svg',
            rows: [
                ['Système', 'Portfolio 98'],
                ['Enregistré au nom de', 'Suzon Robin'],
                ['Processeur', 'Thé, double cœur (et un chat)'],
                ['Mémoire', '640 Ko, ça devrait suffire'],
                ["Fond d'écran", Portfolio.tray.isNight() ? 'Nuit' : 'Jour'],
                ['Bugs connus', 'Aucun. Ce sont des fonctionnalités.']
            ]
        });
    }

    function iconProperties(icon) {
        if (icon.dataset.file === 'poste') return desktopProperties();
        const cfg = portfolioConfig;
        const where = ['Emplacement', 'C:\\WINDOWS\\Bureau'];
        const rows = {
            docs: [['Type', 'Dossier système'], ['Cible', 'C:\\Mes documents'],
                   ['Remarque', 'Les projets, le CV… tout est rangé ici. Enfin, presque tout.']],
            internet: [['Type', 'Application'], ['Cible', 'C:\\Program Files\\Internet.exe'],
                       ['Favoris', `${Portfolio.renderBrowser.sites().length} sites`], ['Remarque', 'Ne fait pas de bruit de modem. Promis.']],
            corbeille: Portfolio.trash.count()
                ? [['Type', 'Corbeille'], ['Contenu', `${Portfolio.trash.count()} élément(s)`], where,
                   ['Remarque', 'Rien ne se perd : il suffit de recharger la page.']]
                : [['Type', 'Corbeille'], ['Contenu', '0 octet'], where, ['Remarque', 'Tout a déjà été recyclé.']],
            projects: [['Type', 'Raccourci vers un dossier'], ['Cible', 'C:\\Mes documents\\Projets'],
                       ['Contenu', `${cfg.projects.length} projets`], ['Remarque', 'Tous faits main. Aucun copier-coller (enfin… presque).']],
            parcours: [['Type', 'Raccourci vers une application'], ['Cible', 'C:\\Program Files\\Parcours.exe'],
                       ['Contenu', `${cfg.parcours.length} étapes`], ['Remarque', 'Suivant, Suivant, Suivant… Terminer.']],
            cv: [['Type', 'Raccourci vers un document PDF'], ['Cible', 'C:\\Mes documents\\Images\\CV.pdf'],
                 ['Taille', '90 Ko'], ['Remarque', 'À imprimer sans modération.']],
            contact: [['Type', 'Raccourci vers une application'], ['Cible', 'C:\\Program Files\\Messagerie.exe'],
                      ['Adresse', cfg.contact.email], ['Remarque', "Réponse plus rapide qu'un fax. Promis."]]
        }[icon.dataset.file]
            // Raccourci glissé depuis un dossier
            || (icon.dataset.target && [['Type', 'Raccourci'], ['Cible', Portfolio.shortcuts.address(icon)], where])
            || [['Type', 'Fichier'], where];

        // (un raccourci vers un dossier a un dessin, pas d'image : on montre le dossier)
        const image = icon.querySelector('.img-wrapper > img:not(.shortcut-arrow)')?.src || './assets/images/icone-dossier.svg';
        Portfolio.dialogs.properties({ name: icon.querySelector('p').textContent, icon: image, rows });
    }

    // ---------- Menu ----------
    /**
     * items : [{ label, action, disabled, isDefault (en gras), hint (raccourci) }
     *          | { separator: true }]
     */
    function show(items, x, y) {
        menu.innerHTML = '';
        items.forEach(it => {
            const el = document.createElement('div');
            if (it.separator) {
                el.className = 'context-sep';
            } else {
                el.className = `context-item${it.disabled ? ' disabled' : ''}${it.isDefault ? ' default' : ''}`;
                el.innerHTML = `<span>${escapeHTML(plain(it.label))}</span>${it.hint ? `<span class="context-hint">${escapeHTML(it.hint)}</span>` : ''}`;
                if (!it.disabled) el.addEventListener('click', () => { hide(); it.action(); });
            }
            menu.appendChild(el);
        });
        menu.classList.remove('hidden');
        menu.style.left = `${Math.max(0, Math.min(x, window.innerWidth - menu.offsetWidth - 2))}px`;
        menu.style.top = `${Math.max(0, Math.min(y, window.innerHeight - menu.offsetHeight - 2))}px`;
    }

    const hide = () => menu.classList.add('hidden');

    function iconMenu(icon) {
        const id = icon.dataset.file;
        return [
            { label: 'Ouvrir', isDefault: true, action: () => Portfolio.icons.open(icon) },
            ...(id === 'corbeille' ? [{ label: 'Vider la Corbeille', disabled: !Portfolio.trash.count(), action: () => Portfolio.trash.empty() }] : []),
            { separator: true },
            ...(!['corbeille', 'poste', 'docs', 'internet'].includes(id) ?[{ label: 'Supprimer', action: () => Portfolio.trash.put(Portfolio.icons.selectionWith(icon)) }] : []),
            { label: 'Propriétés', action: () => iconProperties(icon) }
        ];
    }

    /** Fichier d'un dossier (ou de la Corbeille) : le menu de Windows 98, en plus court. */
    function folderItemMenu(item) {
        const selection = item.classList.contains('selected')
            ? [...item.closest('.explorer-view').querySelectorAll('.folder-item.selected')] : [item];
        if (!item.classList.contains('selected')) Portfolio.explorer.select(item); // clic droit = sélection, comme sous Windows
        if (item.dataset.restore) {
            const keys = selection.map(i => i.dataset.restore);
            return [
                { label: 'Restaurer', isDefault: true, action: () => Portfolio.trash.restore(keys) },
                { separator: true },
                { label: 'Supprimer', action: () => Portfolio.trash.destroy(keys) }
            ];
        }
        if (!Portfolio.trash.isDeletableFile(item)) return null;
        return [
            { label: 'Ouvrir', isDefault: true, action: () => Portfolio.explorer.openItem(item) },
            { separator: true },
            { label: 'Supprimer', action: () => Portfolio.trash.put(selection.filter(Portfolio.trash.isDeletableFile)) }
        ];
    }

    /** Le menu d'un élément, sans clic droit (appui dans la Corbeille sur téléphone). */
    const showForItem = (item, x, y) => show(folderItemMenu(item), x, y);

    const desktopMenu = () => [
        { label: 'Réorganiser les icônes', action: () => Portfolio.icons.arrange() },
        { label: 'Actualiser', action: () => Portfolio.icons.refresh() },
        { label: Portfolio.tray.isNight() ? "Fond d'écran : jour" : "Fond d'écran : nuit", action: () => Portfolio.tray.toggleTheme() },
        { separator: true },
        { label: 'Propriétés', action: desktopProperties }
    ];

    function init() {
        menu = document.createElement('div');
        menu.className = 'context-menu hidden';
        menu.setAttribute('role', 'menu');
        document.body.appendChild(menu);

        document.addEventListener('contextmenu', e => {
            if (e.defaultPrevented) return; // déjà pris en charge (menu système d'une fenêtre)
            const fileItem = closest(e.target, '.file .folder-item');
            const itemMenu = fileItem && folderItemMenu(fileItem);
            if (itemMenu) {
                e.preventDefault();
                return show(itemMenu, e.clientX, e.clientY);
            }
            if (closest(e.target, '.file, .taskbar, .start-menu, .dialog-overlay')) return hide();
            e.preventDefault();
            const icon = closest(e.target, '.icon');
            show(icon ? iconMenu(icon) : desktopMenu(), e.clientX, e.clientY);
        });

        // Appuyer en dehors du menu le ferme (phase de capture : avant tout le reste)
        const hideIfOutside = e => { if (!menu.contains(e.target)) hide(); };
        document.addEventListener('mousedown', hideIfOutside, true);
        document.addEventListener('touchstart', hideIfOutside, { capture: true, passive: true });
        document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
        window.addEventListener('blur', hide);
    }

    return { init, show, showForItem, hide };
})();

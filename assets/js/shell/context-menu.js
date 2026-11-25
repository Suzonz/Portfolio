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
            corbeille: [['Type', 'Corbeille'], ['Contenu', '0 octet'], where, ['Remarque', 'Tout a déjà été recyclé.']],
            projects: [['Type', 'Raccourci vers un dossier'], ['Cible', 'C:\\Mes documents\\Projets'],
                       ['Contenu', `${cfg.projects.length} projets`], ['Remarque', 'Tous faits main. Aucun copier-coller (enfin… presque).']],
            cv: [['Type', 'Raccourci vers une image JPEG'], ['Cible', 'C:\\Mes documents\\CV.jpg'],
                 ['Taille', '366 Ko'], ['Remarque', 'À imprimer sans modération.']],
            contact: [['Type', 'Raccourci vers une application'], ['Cible', 'C:\\Program Files\\Messagerie.exe'],
                      ['Adresse', cfg.contact.email], ['Remarque', "Réponse plus rapide qu'un fax. Promis."]]
        }[icon.dataset.file] || [['Type', 'Fichier'], where];

        Portfolio.dialogs.properties({ name: icon.querySelector('p').textContent, icon: icon.querySelector('img').src, rows });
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
            { label: 'Ouvrir', isDefault: true, action: () => Portfolio.windows.open(id) },
            ...(id === 'corbeille' ? [{ label: 'Vider la Corbeille', disabled: true }] : []),
            { separator: true },
            { label: 'Propriétés', action: () => iconProperties(icon) }
        ];
    }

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

    return { init, show, hide };
})();

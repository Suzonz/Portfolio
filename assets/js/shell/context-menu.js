// ============================================================
//  MENU CONTEXTUEL (clic droit sur le bureau ou une icône)
//  + « Propriétés » des icônes et du bureau (avec quelques clins d'œil)
// ============================================================
Portfolio.contextMenu = (() => {
    const { plain } = Portfolio.utils;
    let menu;

    // ---------- Propriétés ----------
    function iconProperties(icon) {
        const cfg = portfolioConfig;
        const where = ['Emplacement', 'C:\\WINDOWS\\Bureau'];
        const rows = {
            projects: [['Type', 'Dossier de fichiers'], ['Contenu', `${cfg.projects.length} projets`], where,
                       ['Remarque', 'Tous faits main. Aucun copier-coller (enfin… presque).']],
            techno: [['Type', 'Dossier de fichiers'], ['Contenu', `${cfg.technos.length} technologies`], where,
                     ['Remarque', 'Attention : ce dossier grossit tout seul.']],
            parcours: [['Type', 'Application'], ['Contenu', `Assistant en ${cfg.parcours.length} étapes`], where,
                       ['Remarque', 'De la réception au code : un joli changement de poste.']],
            cv: [['Type', 'Image JPEG'], ['Taille', '310 Ko'], where, ['Remarque', 'À imprimer sans modération.']],
            contact: [['Type', 'Raccourci vers la messagerie'], ['Cible', cfg.contact.email], where,
                      ['Remarque', "Réponse plus rapide qu'un fax. Promis."]],
            hello_world: [['Type', 'Document texte'], ['Taille', '1 Ko'], where,
                          ['Remarque', 'Le tout premier programme de chaque développeur.']],
            langues: [['Type', 'Document texte'], ['Taille', '1 Ko'], where, ['Remarque', 'Hello ! Bonjour ! (Et miaou.)']],
            'profil-pic': [['Type', 'Image JPEG'], ['Taille', '23 Ko'], where, ['Remarque', 'Photo non retouchée.']]
        }[icon.dataset.file] || [['Type', 'Fichier'], where];

        Portfolio.dialogs.properties({ name: icon.querySelector('p').textContent, icon: icon.querySelector('img').src, rows });
    }

    function desktopProperties() {
        Portfolio.dialogs.properties({
            name: 'Système',
            icon: './assets/images/icone-windows.png',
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

    // ---------- Menu ----------
    function build(items) {
        menu.innerHTML = '';
        items.forEach(it => {
            const el = document.createElement('div');
            if (it.separator) {
                el.className = 'context-sep';
            } else {
                el.className = 'context-item';
                el.textContent = plain(it.label);
                el.addEventListener('click', () => { hide(); it.action(); });
            }
            menu.appendChild(el);
        });
    }

    function show(x, y) {
        menu.classList.remove('hidden');
        menu.style.left = `${Math.min(x, window.innerWidth - menu.offsetWidth - 2)}px`;
        menu.style.top = `${Math.min(y, window.innerHeight - menu.offsetHeight - 2)}px`;
    }

    const hide = () => menu.classList.add('hidden');

    function init() {
        menu = document.createElement('div');
        menu.className = 'context-menu hidden';
        document.body.appendChild(menu);

        document.addEventListener('contextmenu', e => {
            if (e.target.closest('.file, .taskbar, .start-menu, .dialog-overlay')) return hide();
            e.preventDefault();
            const icon = e.target.closest('.icon');
            build(icon ? [
                { label: 'Ouvrir', action: () => Portfolio.windows.open(icon.dataset.file) },
                { separator: true },
                { label: 'Propriétés', action: () => iconProperties(icon) }
            ] : [
                { label: 'Réorganiser les icônes', action: () => Portfolio.icons.arrange() },
                { label: 'Actualiser', action: () => Portfolio.icons.refresh() },
                { label: Portfolio.tray.isNight() ? "Fond d'écran : jour" : "Fond d'écran : nuit", action: () => Portfolio.tray.toggleTheme() },
                { separator: true },
                { label: 'Propriétés', action: desktopProperties }
            ]);
            show(e.clientX, e.clientY);
        });
        document.addEventListener('click', hide);
        document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
    }

    return { init };
})();

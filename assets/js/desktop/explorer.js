// ============================================================
//  EXPLORATEUR (Poste de travail, Mes documents, Projets,
//  Technologies, Corbeille)
//  - sélection (clic, Ctrl + clic, Ctrl + A, flèches), panneau de gauche
//    et barre d'état
//  - ouverture des éléments (dossier, fenêtre, lien, message de Windows)
//  - clavier
//  Les dossiers, l'historique et la barre d'adresse sont dans
//  desktop/navigation.js.
// ============================================================
Portfolio.explorer = (() => {
    const { plain, isTouch, isArrow, nearestInDirection } = Portfolio.utils;
    const win = Portfolio.windows;
    const nav = Portfolio.navigation;

    const ITEMS = '.folder-item, .techno-item';

    // Boîtes de Windows pour les éléments qui ne s'ouvrent pas comme un dossier (data-say).
    // retry : « Réessayer », qui ne sert à rien
    const MESSAGES = {
        'drive-d': { title: 'D:\\', icon: 'error', text: 'Insérez un disque dans le lecteur D:.', retry: true },
        windows: { title: 'Windows', icon: 'warning',
                   text: "Ce dossier contient les fichiers qui font marcher l'ordinateur (et la sieste du chat). Mieux vaut ne pas y toucher." }
    };

    // ============================================================
    //  SÉLECTION ET BARRE D'ÉTAT
    // ============================================================
    const itemsOf = file => [...nav.scopeOf(file).querySelectorAll(ITEMS)];

    /** « 4 objet(s) » ou « 1 objet(s) sélectionné(s) », comme sous Windows 98. */
    function updateStatus(file) {
        const status = file?.querySelector('.status-count');
        if (!status) return;
        const items = itemsOf(file);
        const selected = items.filter(i => i.classList.contains('selected')).length;
        status.textContent = plain(selected ? `${selected} objet(s) sélectionné(s)` : `${items.length} objet(s)`);
    }

    /** Le panneau de gauche décrit la sélection (nom et type), comme Windows 98. */
    function describeSelection(scope) {
        const selected = [...scope.querySelectorAll(`${ITEMS.split(', ').map(s => `${s}.selected`).join(', ')}`)];
        const technoPanel = scope.querySelector('.side-techno');
        if (technoPanel) return Portfolio.techno.describe(technoPanel, selected);
        const info = scope.querySelector('.side-selection');
        if (!info) return;
        if (selected.length === 1 && selected[0].dataset.type) {
            info.textContent = `${selected[0].querySelector('.item-label').textContent} : ${selected[0].dataset.type}`;
        } else if (selected.length > 1) {
            info.textContent = `${selected.length} objets sélectionnés.`;
        } else {
            info.textContent = info.dataset.default;
        }
    }

    function refreshSelectionInfo(file) {
        describeSelection(nav.scopeOf(file));
        updateStatus(file);
    }

    function clearSelection(file) {
        nav.scopeOf(file).querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
        refreshSelectionInfo(file);
    }

    /** Sélectionne un élément ; avec `add` (Ctrl + clic), l'ajoute ou le retire. */
    function select(item, { add = false } = {}) {
        const file = item.closest('.file');
        if (add) item.classList.toggle('selected');
        else {
            // Tout le dossier : les technos sont réparties dans plusieurs cadres
            (file ? nav.scopeOf(file) : item.parentElement).querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
            item.classList.add('selected');
        }
        refreshSelectionInfo(file);
    }

    function selectAll(file) {
        itemsOf(file).forEach(i => i.classList.add('selected'));
        refreshSelectionInfo(file);
    }

    // ============================================================
    //  OUVRIR UN ÉLÉMENT
    //  data-nav : sous-dossier ; data-go : dossier d'une autre fenêtre ;
    //  data-href : lien ; data-say : message ; data-open : fenêtre
    //  (+ data-shot : image précise de la visionneuse)
    // ============================================================
    async function say(id) {
        const m = MESSAGES[id];
        const buttons = m.retry
            ? [{ label: 'Réessayer', value: 'retry', isDefault: true }, { label: 'Annuler' }]
            : [{ label: 'OK', value: 'ok' }];
        // « Réessayer » : comme sous Windows, le lecteur est toujours vide…
        while (await Portfolio.dialogs.box({ title: m.title, icon: m.icon, text: m.text, buttons }) === 'retry');
    }

    function openItem(item) {
        const file = item.closest('.file');
        if (item.dataset.nav) return nav.navigate(file, item.dataset.nav);
        if (item.dataset.go) return nav.goTo(file, { kind: item.dataset.go, view: nav.homeViewOf(item.dataset.go) });
        if (item.dataset.href) return window.open(item.dataset.href, '_blank', 'noopener');
        if (item.dataset.say) return say(item.dataset.say);
        if (item.dataset.shot !== undefined) {
            const viewer = win.get(item.dataset.open)?.querySelector('.viewer');
            if (viewer) Portfolio.viewer.show(viewer, Number(item.dataset.shot));
        }
        win.open(item.dataset.open);
    }

    /** Ouvre la fenêtre Projets directement sur le dossier d'un projet. */
    function openProject(id) {
        const file = win.open('projects');
        nav.navigate(file, id);
    }

    // ============================================================
    //  CLAVIER : Entrée, flèches, Ctrl + A, Retour arrière, Échap
    // ============================================================
    function onKeydown(e) {
        const file = e.target.closest('.file');
        if (!file || !nav.isExplorer(file)) return;
        const item = e.target.closest(ITEMS);

        if (item && isArrow(e.key)) {
            e.preventDefault();
            const next = nearestInDirection(item, itemsOf(file), e.key);
            if (next) { next.focus(); select(next); }
            return;
        }
        if (item?.matches('.folder-item') && e.key === 'Enter') return openItem(item);
        if (e.ctrlKey && e.key.toLowerCase() === 'a' && !e.target.matches('input, textarea')) {
            e.preventDefault();
            return selectAll(file);
        }
        // Retour arrière = dossier précédent (comme dans l'explorateur)
        if (e.key === 'Backspace' && !e.target.matches('input, textarea')) {
            e.preventDefault();
            return nav.goHistory(file, -1);
        }
        if (e.key === 'Escape' && e.target.matches('.tb-address')) {
            nav.resetAddress(file);
            e.target.blur();
        }
    }

    // ============================================================
    //  INITIALISATION
    // ============================================================
    function init() {
        const container = document.getElementById('windows-container');

        // Texte de départ du panneau de gauche (remis quand rien n'est sélectionné)
        document.querySelectorAll('.side-selection').forEach(p => { p.dataset.default = p.textContent; });
        nav.init();
        Portfolio.folderLogos.init();

        // Sélection, ouverture (double-clic, Entrée, ou simple tap sur écran tactile)
        container.addEventListener('click', e => {
            const item = e.target.closest(ITEMS);
            if (item) {
                select(item, { add: e.ctrlKey });
                if (isTouch() && item.matches('.folder-item')) openItem(item);
                return;
            }
            // Clic dans le vide d'un dossier : on désélectionne
            const file = e.target.closest('.file');
            if (file && nav.isExplorer(file) && e.target.closest('.explorer-main')) clearSelection(file);
        });
        container.addEventListener('dblclick', e => {
            const item = e.target.closest('.folder-item');
            if (item) openItem(item);
        });
        container.addEventListener('click', e => {
            const shot = e.target.closest('.readme-shot'); // capture dans un LISEZMOI
            if (shot) openItem(shot);
            const project = e.target.closest('.update-project[data-project]'); // fenêtre Mises à jour
            if (project) openProject(project.dataset.project);
        });
        container.addEventListener('keydown', onKeydown);

        // Menus des fenêtres
        const { on } = Portfolio.menubar;
        on('explorer-select-all', (item, file) => selectAll(file));
        on('about-system', () => Portfolio.dialogs.message('À propos de Portfolio 98',
            'Portfolio 98, version Suzon. Construit en HTML, CSS et JavaScript, sans framework (et sans écran bleu).'));
    }

    return { init, openProject, openItem, clearSelection };
})();

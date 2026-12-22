// ============================================================
//  EXPLORATEUR (Poste de travail, Mes documents, Projets,
//  Technologies, Corbeille)
//  - sélection (clic, Ctrl + clic, Ctrl + A, flèches), panneau de gauche
//    et barre d'état
//  - ouverture des éléments (dossier, fenêtre, lien, message de Windows,
//    élément de la Corbeille remis sur le bureau)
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
    // (sans les fichiers partis à la Corbeille)
    const itemsOf = file => [...nav.scopeOf(file).querySelectorAll(ITEMS)].filter(i => !i.classList.contains("in-trash"));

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
            // Un dossier de projet se présente par sa seule phrase, sans nom ni type
            const { pitch, type } = selected[0].dataset;
            info.textContent = pitch || `${selected[0].querySelector('.item-label').textContent} : ${type}`;
        } else if (selected.length > 1) {
            info.textContent = `${selected.length} objets sélectionnés.`;
        } else {
            info.textContent = info.dataset.default;
        }
    }

    /** Panneau de gauche et barre d'état ; prévient aussi la fenêtre (« explorer:selection »). */
    function refreshSelectionInfo(file) {
        if (!file) return;
        describeSelection(nav.scopeOf(file));
        updateStatus(file);
        file.dispatchEvent(new CustomEvent('explorer:selection', { bubbles: true }));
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
    //  LASSO : rester cliqué dans le vide d'un dossier et englober
    //  des éléments pour les sélectionner (Ctrl : ajoute ou retire)
    // ============================================================
    let lassoJustEnded = false; // le clic qui termine un lasso ne doit pas tout désélectionner

    function startLasso(e, file, main) {
        const x0 = e.clientX, y0 = e.clientY;
        const add = e.ctrlKey;
        const items = itemsOf(file);
        const before = new Set(items.filter(i => i.classList.contains('selected')));
        const rect = document.createElement('div');
        rect.className = 'selection-rect folder-lasso';
        let moved = false;

        function onMove(ev) {
            if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 4) return;
            if (!moved) { moved = true; document.body.appendChild(rect); document.body.style.userSelect = 'none'; }
            // Le cadre reste dans la zone des fichiers, comme sous Windows
            const m = main.getBoundingClientRect();
            const cx = Math.max(m.left, Math.min(m.right, ev.clientX)), cy = Math.max(m.top, Math.min(m.bottom, ev.clientY));
            const left = Math.min(x0, cx), top = Math.min(y0, cy), right = Math.max(x0, cx), bottom = Math.max(y0, cy);
            Object.assign(rect.style, { display: 'block', left: `${left}px`, top: `${top}px`, width: `${right - left}px`, height: `${bottom - top}px` });
            items.forEach(item => {
                const r = item.getBoundingClientRect();
                const hit = !(r.left > right || r.right < left || r.top > bottom || r.bottom < top);
                item.classList.toggle('selected', add ? before.has(item) !== hit : hit);
            });
            refreshSelectionInfo(file);
        }
        function onUp() {
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseup', onUp);
            if (!moved) return;
            rect.remove();
            document.body.style.userSelect = '';
            lassoJustEnded = true;
            setTimeout(() => { lassoJustEnded = false; });
        }
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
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
        if (item.dataset.href) return Portfolio.browser.openLink(item.dataset.href); // site d'un projet : dans le Navigateur
        if (item.dataset.say) return say(item.dataset.say);
        if (item.dataset.restore) return Portfolio.trash.restore([item.dataset.restore]); // Corbeille
        if (item.dataset.shot !== undefined) {
            const viewer = win.get(item.dataset.open)?.querySelector('.viewer');
            if (viewer) Portfolio.viewer.show(viewer, Number(item.dataset.shot));
        }
        win.open(item.dataset.open);
    }

    /** Ouvre le dossier d'un projet dans une nouvelle fenêtre Projets. */
    const openProject = id => nav.openNew('projects', id);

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
        container.addEventListener('mousedown', e => {
            const main = e.target.closest('.explorer-main');
            const file = main?.closest('.file');
            if (e.button !== 0 || isTouch() || !main || !nav.isExplorer(file) || e.target.closest(ITEMS)) return;
            // Pas sur la barre de défilement
            if (e.clientX - main.getBoundingClientRect().left > main.clientLeft + main.clientWidth) return;
            startLasso(e, file, main);
        });
        container.addEventListener('click', e => {
            if (lassoJustEnded) return;
            const item = e.target.closest(ITEMS);
            if (item) {
                select(item, { add: e.ctrlKey });
                if (!isTouch() || !item.matches('.folder-item')) return;
                // Corbeille : un appui propose Restaurer ou Supprimer, au lieu de restaurer tout de suite
                if (item.dataset.restore) Portfolio.contextMenu.showForItem(item, e.clientX, e.clientY);
                else openItem(item);
                return;
            }
            // Clic dans le vide d'un dossier : on désélectionne
            const file = e.target.closest('.file');
            if (file && nav.isExplorer(file) && e.target.closest('.explorer-main')) clearSelection(file);
        });
        container.addEventListener('dblclick', e => {
            const item = e.target.closest('.folder-item');
            if (item && !isTouch()) openItem(item); // au toucher, le premier appui a déjà suffi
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

    return { init, openProject, openItem, select, clearSelection, refresh: refreshSelectionInfo };
})();

// ============================================================
//  NAVIGATION DANS L'EXPLORATEUR
//  - dossiers et sous-dossiers dans la même fenêtre (vues)
//  - historique ◀ ▶ et dossier parent, qui suivent le passage d'une
//    fenêtre à l'autre (Poste de travail → Mes documents → Projets…)
//  - barre d'adresse modifiable
//  - plusieurs fenêtres du même dossier (copies), comme sous Windows
//  La sélection et l'ouverture des éléments sont dans desktop/explorer.js.
// ============================================================
Portfolio.navigation = (() => {
    const { plain, closest } = Portfolio.utils;
    const win = Portfolio.windows;

    const COMPUTER = 'poste de travail';
    // Adresses sans lecteur, et leur dossier parent
    const ROOT_PARENTS = { [COMPUTER]: null, corbeille: null };
    const isRoot = key => key in ROOT_PARENTS;
    // Un nom seul (« projets », « parcours ») est cherché dans ces dossiers
    const SEARCH_PATH = ['c:\\mes documents', 'c:\\program files', 'c:'];

    let container;
    const templates = new Map(); // type de fenêtre → fenêtre d'origine
    const copies = {};           // type → nombre de copies créées
    const histories = new Map(); // fenêtre → { stack: [{ kind, view }], index }
    const routes = new Map();    // adresse normalisée → destination

    const hasToolbar = file => !!file.querySelector('.explorer-toolbar');
    const homeView = file => (file.querySelector('.explorer-view') ? 'root' : null);
    const freshHistory = file => ({ stack: [{ kind: file.dataset.kind, view: homeView(file) }], index: 0 });

    /** Une fenêtre d'explorateur (avec historique) ? */
    const isExplorer = file => histories.has(file);
    /** Dossier d'arrivée d'un type de fenêtre (« root », ou rien). */
    const homeViewOf = kind => homeView(templates.get(kind));
    /** Partie visible d'une fenêtre : son dossier affiché (ou toute la fenêtre). */
    const scopeOf = file => file.querySelector('.explorer-view:not([hidden])') || file;

    // ============================================================
    //  VUES ET HISTORIQUE
    // ============================================================
    /** Une fenêtre fermée de ce type, ou sinon une nouvelle copie de l'originale. */
    function instanceFor(kind) {
        // Une fenêtre fermée se réutilise, pas une fenêtre réduite (encore dans la barre des tâches)
        const free = [...document.querySelectorAll(`.file[data-kind="${kind}"].hidden`)]
            .find(f => !document.querySelector(`.minimized-tab[data-file="${f.dataset.file}"]`));
        if (free) return free;
        copies[kind] = (copies[kind] || 1) + 1;
        const copy = templates.get(kind).cloneNode(true);
        copy.dataset.file = `${kind}~${copies[kind]}`;
        copy.classList.remove('active', 'fullscreen');
        copy.classList.add('hidden');
        copy.removeAttribute('style');
        delete copy.dataset.placed;
        container.appendChild(copy);
        histories.set(copy, freshHistory(copy));
        showView(copy, homeView(copy));
        return copy;
    }

    const currentAddress = file => {
        const view = file.querySelector('.explorer-view:not([hidden])');
        return view ? view.dataset.address : file.querySelector('.tb-address').defaultValue;
    };

    function updateNavButtons(file) {
        const h = histories.get(file);
        if (!h) return;
        // Boutons de la barre d'outils et du menu « Aller à »
        const disable = (action, off) => file.querySelectorAll(`[data-action="${action}"]`).forEach(b => { b.disabled = off; });
        disable('back', h.index === 0);
        disable('forward', h.index === h.stack.length - 1);
        disable('up', !parentRoute(file));
    }

    function showView(file, viewId) {
        if (viewId) {
            const view = file.querySelector(`.explorer-view[data-view="${viewId}"]`);
            if (!view) return;
            file.querySelectorAll('.explorer-view').forEach(v => { v.hidden = v !== view; });
            file.querySelector('.tb-address').value = plain(view.dataset.address);
            file.querySelector('.window-title').textContent = plain(view.dataset.title);
            win.setLabel(file, plain(view.dataset.title));
        }
        Portfolio.explorer.clearSelection(file); // on arrive dans un dossier : rien n'est sélectionné
        updateNavButtons(file);
        Portfolio.labels.fitIn(file);            // cadres des noms sur deux lignes
    }

    /** Ajoute un emplacement (on efface ce qui était « en avant »). */
    function pushHistory(h, entry) {
        const cur = h.stack[h.index];
        if (cur && cur.kind === entry.kind && cur.view === entry.view) return;
        h.stack = h.stack.slice(0, h.index + 1).concat(entry);
        h.index = h.stack.length - 1;
    }

    function navigate(file, viewId) {
        if (!file?.querySelector('.explorer-view')) return;
        pushHistory(histories.get(file), { kind: file.dataset.kind, view: viewId });
        showView(file, viewId);
    }

    /**
     * Affiche un emplacement qui peut être d'un autre type de fenêtre :
     * une fenêtre de ce type prend alors la place de l'actuelle, avec son
     * historique. Renvoie la fenêtre affichée.
     */
    function showEntry(file, entry, h) {
        if (entry.kind === file.dataset.kind) {
            showView(file, entry.view);
            return file;
        }
        const target = instanceFor(entry.kind);
        resetAddress(file);
        win.replace(file, target);
        histories.set(target, h);
        showView(target, entry.view);
        return target;
    }

    function goHistory(file, step) {
        const h = histories.get(file);
        if (!h?.stack[h.index + step]) return;
        h.index += step;
        showEntry(file, h.stack[h.index], h);
    }

    /**
     * Ouvre un dossier dans une nouvelle fenêtre (comme un double-clic sous
     * Windows) : celles déjà ouvertes gardent ce qu'elles affichent.
     * ◀ ramène au dossier de départ de cette fenêtre.
     */
    function openNew(kind, viewId) {
        const file = instanceFor(kind);
        win.open(file.dataset.file);
        if (viewId) navigate(file, viewId);
        return file;
    }

    /** Va à un emplacement (dans cette fenêtre ou une autre) et l'ajoute à l'historique. */
    function goTo(file, route) {
        const h = histories.get(file);
        pushHistory(h, { kind: route.kind, view: route.view });
        return showEntry(file, h.stack[h.index], h);
    }

    // ============================================================
    //  ADRESSES
    //  C:\Mes documents\Projets\Cat Invader, …\Cat Invader\LISEZMOI.txt,
    //  « parcours », « Poste de travail », un lien https://…
    // ============================================================
    /** Clé de comparaison : sans accents ni majuscules, avec des \. */
    const addressKey = text => plain(text).toLowerCase().trim()
        .replace(/\//g, '\\').replace(/\s*\\\s*/g, '\\').replace(/\s+/g, ' ').replace(/\\+$/, '');

    /** Destination d'une adresse tapée : chemin complet, dossier spécial, ou nom seul. */
    function findRoute(text) {
        const key = addressKey(text);
        if (/^[a-z]:/.test(key) || isRoot(key)) return routes.get(key);
        const name = key.replace(/^\\/, '');
        return SEARCH_PATH.map(dir => routes.get(`${dir}\\${name}`)).find(Boolean);
    }

    /** Dossier parent : C:\Mes documents\Projets → C:\Mes documents → C: → Poste de travail. */
    function parentRoute(file) {
        const key = addressKey(currentAddress(file));
        if (isRoot(key)) return routes.get(ROOT_PARENTS[key]) || null;
        const parent = /^[a-z]:$/.test(key) ? COMPUTER : key.slice(0, key.lastIndexOf('\\'));
        return routes.get(parent) || null;
    }

    function goUp(file) {
        const route = parentRoute(file);
        if (route) goTo(file, route);
    }

    function buildRoutes() {
        templates.forEach((file, kind) => {
            const views = file.querySelectorAll('.explorer-view');
            views.forEach(view => {
                routes.set(addressKey(view.dataset.address), { kind, view: view.dataset.view });
                view.querySelectorAll('.folder-item').forEach((item, index) => {
                    const name = item.querySelector('.item-label').textContent;
                    routes.set(addressKey(`${view.dataset.address}\\${name}`), { kind, view: view.dataset.view, item: index });
                });
            });
            if (!views.length && hasToolbar(file)) {
                routes.set(addressKey(file.querySelector('.tb-address').value), { kind, view: null });
            }
            // Programme : son adresse le lance à côté ; son nom sans « .exe » aussi
            // (comme « notepad » sous Windows)
            if (file.dataset.address) {
                routes.set(addressKey(file.dataset.address), { kind, program: true });
                routes.set(addressKey(file.dataset.address.replace(/\.exe$/i, '')), { kind, program: true });
            }
        });
    }

    function resetAddress(file) {
        file.querySelector('.tb-address').value = plain(currentAddress(file));
    }

    function goToAddress(file, text) {
        const input = file.querySelector('.tb-address');
        const raw = text.trim();
        input.blur();

        if (/^(https?:\/\/|www\.)/i.test(raw)) {
            window.open(/^www\./i.test(raw) ? `https://${raw}` : raw, '_blank', 'noopener');
            return resetAddress(file);
        }
        const route = findRoute(raw);
        if (!route) {
            resetAddress(file);
            return Portfolio.dialogs.message('Adresse', `Impossible de trouver « ${raw} ». Vérifiez l'orthographe et réessayez.`, { icon: 'error' });
        }
        if (route.program) {
            resetAddress(file);
            return win.open(route.kind);
        }
        const shown = goTo(file, route);
        if (route.item !== undefined) {
            const items = shown.querySelectorAll(`.explorer-view[data-view="${route.view}"] .folder-item`);
            if (items[route.item]) Portfolio.explorer.openItem(items[route.item]);
        }
    }

    // ============================================================
    //  INITIALISATION
    // ============================================================
    function init() {
        container = document.getElementById('windows-container');

        document.querySelectorAll('.tb-address').forEach(input => { input.defaultValue = input.value; });
        document.querySelectorAll('.file').forEach(file => {
            file.dataset.kind = file.dataset.file;
            templates.set(file.dataset.kind, file);
        });
        buildRoutes();
        templates.forEach(file => {
            if (!hasToolbar(file)) return;
            histories.set(file, freshHistory(file));
            showView(file, homeView(file));
        });

        // ◀ ▶ ↑ ↻ (boutons et menu « Aller à »)
        container.addEventListener('click', e => {
            const btn = e.target.closest('[data-action="back"], [data-action="forward"], [data-action="up"], [data-action="refresh"]');
            const file = btn?.closest('.file');
            if (!file || !histories.has(file)) return;
            const action = btn.dataset.action;
            if (action === 'back') goHistory(file, -1);
            else if (action === 'forward') goHistory(file, 1);
            else if (action === 'up') goUp(file);
            else {
                const body = scopeOf(file).querySelector('.explorer-body');
                if (!body) return;
                body.style.visibility = 'hidden';
                setTimeout(() => { body.style.visibility = ''; }, 120);
            }
        });

        // Barre d'adresse
        container.addEventListener('submit', e => {
            const form = e.target.closest('[data-address-form]');
            if (!form) return;
            e.preventDefault();
            goToAddress(form.closest('.file'), form.elements.address.value);
        });
        // Un clic dans l'adresse la sélectionne en entier
        container.addEventListener('focusin', e => {
            if (e.target.matches('.tb-address')) e.target.select();
        });
        // Cliquer sur GO ne doit pas faire perdre le texte tapé
        container.addEventListener('mousedown', e => {
            if (e.target.closest('.tb-go') && document.activeElement?.matches('.tb-address')) e.preventDefault();
        });
        // Texte tapé puis abandonné (clic ailleurs) : on remet l'adresse actuelle
        container.addEventListener('focusout', e => {
            if (e.target.matches('.tb-address') && !closest(e.relatedTarget, '.tb-go')) resetAddress(e.target.closest('.file'));
        });

        // À la fermeture, la fenêtre revient à son dossier de départ
        container.addEventListener('window:close', e => {
            const file = e.target;
            if (!hasToolbar(file)) return;
            histories.set(file, freshHistory(file));
            showView(file, homeView(file));
            resetAddress(file);
        }, true);

        // Menu « Aller à → Poste de travail »
        Portfolio.menubar.on('explorer-computer', (item, file) => goTo(file, routes.get(COMPUTER)));
    }

    return { init, isExplorer, homeViewOf, scopeOf, navigate, openNew, goTo, goHistory, resetAddress };
})();

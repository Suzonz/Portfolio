// ============================================================
//  EXPLORATEUR (Poste de travail, Mes documents, Projets,
//  Technologies, Corbeille)
//  - dossiers et sous-dossiers dans la même fenêtre (vues)
//  - historique ◀ ▶ et dossier parent, qui suivent le passage d'une
//    fenêtre à l'autre (Poste de travail → Mes documents → Projets…)
//  - barre d'adresse modifiable
//  - plusieurs fenêtres du même dossier (copies), comme sous Windows
//  - sélection (clic, Ctrl + clic, Ctrl + A, flèches), panneau de gauche
//    et barre d'état
// ============================================================
Portfolio.explorer = (() => {
    const { plain, isTouch, closest, isArrow, nearestInDirection } = Portfolio.utils;
    const win = Portfolio.windows;

    const ITEMS = '.folder-item, .techno-item';
    const COMPUTER = 'poste de travail';
    // Adresses sans lecteur, et leur dossier parent
    const ROOT_PARENTS = { [COMPUTER]: null, corbeille: null, imprimantes: COMPUTER };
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

    // Boîtes de Windows pour les éléments qui ne s'ouvrent pas comme un dossier (data-say).
    // retry : « Réessayer » qui ne sert à rien ; onOk : action si on clique sur le premier bouton.
    const MESSAGES = {
        'drive-d': { title: 'D:\\', icon: 'error', text: 'Insérez un disque dans le lecteur D:.', retry: true },
        windows: { title: 'Windows', icon: 'warning',
                   text: "Ce dossier contient les fichiers qui font marcher l'ordinateur (et la sieste du chat). Mieux vaut ne pas y toucher." },
        'add-printer': { title: "Ajout d'imprimante", icon: 'info',
                         text: "Une imprimante suffit : elle imprime déjà le CV. (La deuxième place est prise par le chat, qui dort dans le bac à papier.)" },
        'print-cv': { title: 'Imprimante laser', icon: 'question', text: 'Imprimer CV.jpg ?',
                      buttons: ['Imprimer', 'Annuler'], onOk: () => printImage('./assets/images/CV.jpg') }
    };

    /** Imprime une image seule (via un cadre invisible). */
    function printImage(src) {
        const frame = document.createElement('iframe');
        frame.style.cssText = 'position: fixed; width: 0; height: 0; border: 0;';
        frame.srcdoc = `<img src="${src}" style="width: 100%" onload="print()">`;
        document.body.appendChild(frame);
        setTimeout(() => frame.remove(), 60000);
    }

    // ============================================================
    //  LOGOS DES DOSSIERS EN PIXEL ART
    //  Le logo est recadré (marges unies retirées), réduit à LOGO_PIXELS
    //  pixels, puis affiché sans lissage : ses pixels ont la taille de
    //  ceux du dossier.
    // ============================================================
    const LOGO_PIXELS = 20;
    const WORK_SIZE = 128;

    function pixelateLogo(el) {
        const img = new Image();
        img.onload = () => {
            const big = document.createElement('canvas');
            big.width = big.height = WORK_SIZE;
            const bctx = big.getContext('2d', { willReadFrequently: true });
            bctx.drawImage(img, 0, 0, WORK_SIZE, WORK_SIZE);
            const data = bctx.getImageData(0, 0, WORK_SIZE, WORK_SIZE).data;
            const bg = data.slice(0, 4); // couleur du coin = couleur de fond
            const diff = i => Math.abs(data[i] - bg[0]) + Math.abs(data[i + 1] - bg[1]) + Math.abs(data[i + 2] - bg[2]);
            const isBackground = i => data[i + 3] < 40 || (bg[3] > 200 && diff(i) < 40);

            // Cadre du dessin (sans les marges)
            let x0 = WORK_SIZE, y0 = WORK_SIZE, x1 = 0, y1 = 0;
            for (let y = 0; y < WORK_SIZE; y++) {
                for (let x = 0; x < WORK_SIZE; x++) {
                    if (isBackground((y * WORK_SIZE + x) * 4)) continue;
                    x0 = Math.min(x0, x); y0 = Math.min(y0, y);
                    x1 = Math.max(x1, x); y1 = Math.max(y1, y);
                }
            }
            if (x1 < x0) { x0 = y0 = 0; x1 = y1 = WORK_SIZE - 1; }
            const size = Math.max(x1 - x0, y1 - y0) + 1;
            const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;

            const small = document.createElement('canvas');
            small.width = small.height = LOGO_PIXELS;
            const sctx = small.getContext('2d');
            sctx.imageSmoothingQuality = 'high';
            sctx.drawImage(big, cx - size / 2, cy - size / 2, size, size, 0, 0, LOGO_PIXELS, LOGO_PIXELS);

            // Pixels nets : chaque pixel est plein ou transparent
            const out = sctx.getImageData(0, 0, LOGO_PIXELS, LOGO_PIXELS);
            for (let i = 0; i < out.data.length; i += 4) {
                const close = Math.abs(out.data[i] - bg[0]) + Math.abs(out.data[i + 1] - bg[1]) + Math.abs(out.data[i + 2] - bg[2]) < 60;
                out.data[i + 3] = out.data[i + 3] < 110 || (bg[3] > 200 && close) ? 0 : 255;
            }
            sctx.putImageData(out, 0, 0);
            el.setAttribute('href', small.toDataURL());
        };
        img.src = el.dataset.pixelSrc;
    }

    // ============================================================
    //  SÉLECTION ET BARRE D'ÉTAT
    // ============================================================
    /** Partie visible d'une fenêtre : son dossier affiché (ou toute la fenêtre). */
    const scopeOf = file => file.querySelector('.explorer-view:not([hidden])') || file;
    const itemsOf = file => [...scopeOf(file).querySelectorAll(ITEMS)];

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
        const info = scope.querySelector('.side-selection');
        if (!info) return;
        const selected = [...scope.querySelectorAll(`${ITEMS.split(', ').map(s => `${s}.selected`).join(', ')}`)];
        if (selected.length === 1 && selected[0].dataset.type) {
            info.textContent = `${selected[0].querySelector('.item-label').textContent} : ${selected[0].dataset.type}`;
        } else if (selected.length > 1) {
            info.textContent = `${selected.length} objets sélectionnés.`;
        } else {
            info.textContent = info.dataset.default;
        }
    }

    function refreshSelectionInfo(file) {
        describeSelection(scopeOf(file));
        updateStatus(file);
    }

    function clearSelection(file) {
        scopeOf(file).querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
        refreshSelectionInfo(file);
    }

    /** Sélectionne un élément ; avec `add` (Ctrl + clic), l'ajoute ou le retire. */
    function select(item, { add = false } = {}) {
        const file = item.closest('.file');
        if (add) item.classList.toggle('selected');
        else {
            item.parentElement.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
            item.classList.add('selected');
        }
        refreshSelectionInfo(file);
    }

    function selectAll(file) {
        itemsOf(file).forEach(i => i.classList.add('selected'));
        refreshSelectionInfo(file);
    }

    // ============================================================
    //  VUES ET HISTORIQUE
    // ============================================================
    /** Une fenêtre fermée de ce type, ou sinon une nouvelle copie de l'originale. */
    function instanceFor(kind) {
        const free = document.querySelector(`.file[data-kind="${kind}"].hidden`);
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
        clearSelection(file); // on arrive dans un dossier : rien n'est sélectionné
        updateNavButtons(file);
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
            if (items[route.item]) openItem(items[route.item]);
        }
    }

    // ============================================================
    //  OUVRIR UN ÉLÉMENT
    //  data-nav : sous-dossier ; data-go : dossier d'une autre fenêtre ;
    //  data-href : lien ; data-say : message ; data-open : fenêtre
    //  (+ data-shot : image précise de la visionneuse)
    // ============================================================
    async function say(id) {
        const m = MESSAGES[id];
        const [ok, cancel] = m.retry ? ['Réessayer', 'Annuler'] : m.buttons || ['OK'];
        const buttons = [{ label: ok, value: 'ok', isDefault: true }, ...(cancel ? [{ label: cancel }] : [])];
        let answer;
        // « Réessayer » : comme sous Windows, le lecteur est toujours vide…
        do answer = await Portfolio.dialogs.box({ title: m.title, icon: m.icon, text: m.text, buttons });
        while (m.retry && answer === 'ok');
        if (answer === 'ok') m.onOk?.();
    }

    function openItem(item) {
        const file = item.closest('.file');
        if (item.dataset.nav) return navigate(file, item.dataset.nav);
        if (item.dataset.go) return goTo(file, { kind: item.dataset.go, view: homeView(templates.get(item.dataset.go)) });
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
        navigate(file, id);
    }

    // ============================================================
    //  CLAVIER : Entrée, flèches, Ctrl + A, Retour arrière, Échap
    // ============================================================
    function onKeydown(e) {
        const file = e.target.closest('.file');
        if (!file || !histories.has(file)) return;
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
            return goHistory(file, -1);
        }
        if (e.key === 'Escape' && e.target.matches('.tb-address')) {
            resetAddress(file);
            e.target.blur();
        }
    }

    // ============================================================
    //  INITIALISATION
    // ============================================================
    function init() {
        container = document.getElementById('windows-container');

        document.querySelectorAll('.side-selection').forEach(p => { p.dataset.default = p.textContent; });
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
        document.querySelectorAll('[data-pixel-src]').forEach(pixelateLogo);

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
            if (file && histories.has(file) && e.target.closest('.explorer-main')) clearSelection(file);
        });
        container.addEventListener('dblclick', e => {
            const item = e.target.closest('.folder-item');
            if (item) openItem(item);
        });
        container.addEventListener('click', e => {
            const shot = e.target.closest('.readme-shot'); // capture dans un LISEZMOI
            if (shot) openItem(shot);
        });
        container.addEventListener('keydown', onKeydown);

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

        // Menus des fenêtres
        const { on } = Portfolio.menubar;
        on('explorer-select-all', (item, file) => selectAll(file));
        on('explorer-computer', (item, file) => goTo(file, routes.get(COMPUTER)));
        on('about-system', () => Portfolio.dialogs.message('À propos de Portfolio 98',
            'Portfolio 98, version Suzon. Construit en HTML, CSS et JavaScript, sans framework (et sans écran bleu).'));
    }

    return { init, openProject };
})();

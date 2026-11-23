// ============================================================
//  EXPLORATEUR (Projets, Technologies)
//  - dossiers et sous-dossiers dans la même fenêtre (vues)
//  - historique ◀ ▶ qui suit le passage d'une fenêtre à l'autre
//  - barre d'adresse modifiable
//  - plusieurs fenêtres du même dossier (copies), comme sous Windows
//  - sélection des éléments et panneau de gauche
// ============================================================
Portfolio.explorer = (() => {
    const { plain, isTouch, closest } = Portfolio.utils;
    const win = Portfolio.windows;

    let container;
    const templates = new Map(); // type de fenêtre → fenêtre d'origine
    const copies = {};           // type → nombre de copies créées
    const histories = new Map(); // fenêtre → { stack: [{ kind, view }], index }
    const routes = new Map();    // adresse normalisée → destination

    const hasToolbar = file => !!file.querySelector('.explorer-toolbar');
    const homeView = file => (file.querySelector('.explorer-view') ? 'root' : null);
    const freshHistory = file => ({ stack: [{ kind: file.dataset.kind, view: homeView(file) }], index: 0 });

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
    //  SÉLECTION
    // ============================================================
    function clearSelection(scope) {
        scope.querySelectorAll('.folder-item.selected, .techno-item.selected').forEach(el => el.classList.remove('selected'));
        scope.querySelectorAll('.side-selection').forEach(p => { p.textContent = p.dataset.default; });
    }

    /** Sélectionne un élément ; le panneau de gauche décrit son type (comme Windows 98). */
    function select(item) {
        item.parentElement.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
        item.classList.add('selected');
        const info = item.closest('.explorer-body')?.querySelector('.side-selection');
        if (info && item.dataset.type) {
            info.textContent = `${item.querySelector('.item-label').textContent} : ${item.dataset.type}`;
        }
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

    function updateNavButtons(file) {
        const h = histories.get(file);
        if (!h) return;
        file.querySelector('[data-action="back"]').disabled = h.index === 0;
        file.querySelector('[data-action="forward"]').disabled = h.index === h.stack.length - 1;
    }

    function showView(file, viewId) {
        if (viewId) {
            const view = file.querySelector(`.explorer-view[data-view="${viewId}"]`);
            if (!view) return;
            file.querySelectorAll('.explorer-view').forEach(v => { v.hidden = v !== view; });
            file.querySelector('.tb-address').value = plain(view.dataset.address);
            file.querySelector('.window-title').textContent = plain(view.dataset.title);
            win.setLabel(file, plain(view.dataset.title));
            clearSelection(view); // on arrive dans un dossier : rien n'est sélectionné
        }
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

    // ============================================================
    //  BARRE D'ADRESSE
    //  C:\Mes Documents\Projets\Cat Invader, …\Cat Invader\LISEZMOI.txt,
    //  « parcours », un lien https://… : Entrée ou GO pour y aller.
    // ============================================================
    /** Clé de comparaison : sans accents ni majuscules, avec des \, chemin complet. */
    function addressKey(text) {
        let key = plain(text).toLowerCase().trim()
            .replace(/\//g, '\\').replace(/\s*\\\s*/g, '\\').replace(/\s+/g, ' ').replace(/\\+$/, '');
        if (!/^[a-z]:/.test(key)) key = `c:\\mes documents\\${key.replace(/^\\/, '')}`;
        return key;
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
        const input = file.querySelector('.tb-address');
        const view = file.querySelector('.explorer-view:not([hidden])');
        input.value = plain(view ? view.dataset.address : input.defaultValue);
    }

    function goToAddress(file, text) {
        const input = file.querySelector('.tb-address');
        const raw = text.trim();
        input.blur();

        if (/^(https?:\/\/|www\.)/i.test(raw)) {
            window.open(/^www\./i.test(raw) ? `https://${raw}` : raw, '_blank', 'noopener');
            return resetAddress(file);
        }
        const route = routes.get(addressKey(raw));
        if (!route) {
            Portfolio.dialogs.message('Adresse', `Impossible de trouver « ${raw} ». Vérifiez l'orthographe et réessayez.`);
            return resetAddress(file);
        }
        if (route.program) {
            resetAddress(file);
            return win.open(route.kind);
        }
        const h = histories.get(file);
        pushHistory(h, { kind: route.kind, view: route.view });
        const shown = showEntry(file, h.stack[h.index], h);
        if (route.item !== undefined) {
            const items = shown.querySelectorAll(`.explorer-view[data-view="${route.view}"] .folder-item`);
            if (items[route.item]) openItem(items[route.item]);
        }
    }

    // ============================================================
    //  OUVRIR UN ÉLÉMENT
    //  data-nav : sous-dossier ; data-href : lien ; data-open : fenêtre
    //  (+ data-shot : image précise de la visionneuse)
    // ============================================================
    function openItem(item) {
        if (item.dataset.nav) return navigate(item.closest('.file'), item.dataset.nav);
        if (item.dataset.href) return window.open(item.dataset.href, '_blank', 'noopener');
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
    //  INITIALISATION
    // ============================================================
    function init() {
        container = document.getElementById('windows-container');

        document.querySelectorAll('.file').forEach(file => {
            file.dataset.kind = file.dataset.file;
            templates.set(file.dataset.kind, file);
            if (hasToolbar(file)) {
                histories.set(file, freshHistory(file));
                showView(file, homeView(file));
            }
        });
        document.querySelectorAll('.side-selection').forEach(p => { p.dataset.default = p.textContent; });
        document.querySelectorAll('.tb-address').forEach(input => { input.defaultValue = input.value; });
        document.querySelectorAll('[data-pixel-src]').forEach(pixelateLogo);
        buildRoutes();

        // ◀ ▶ ↻
        container.addEventListener('click', e => {
            const btn = e.target.closest('[data-action="back"], [data-action="forward"], [data-action="refresh"]');
            const file = btn?.closest('.file');
            if (!file) return;
            if (btn.dataset.action === 'back') goHistory(file, -1);
            else if (btn.dataset.action === 'forward') goHistory(file, 1);
            else {
                const body = file.querySelector('.explorer-view:not([hidden]) .explorer-body, :scope > .explorer-body');
                if (!body) return;
                body.style.visibility = 'hidden';
                setTimeout(() => { body.style.visibility = ''; }, 120);
            }
        });

        // Sélection, ouverture (double-clic, Entrée, ou simple tap sur écran tactile)
        container.addEventListener('click', e => {
            const item = e.target.closest('.folder-item');
            if (item) {
                select(item);
                if (isTouch()) openItem(item);
                return;
            }
            // Clic dans le vide d'une fenêtre : on désélectionne
            const file = e.target.closest('.file');
            if (file && !e.target.closest('.techno-item, button, a, input, textarea')) clearSelection(file);
        });
        container.addEventListener('dblclick', e => {
            const item = e.target.closest('.folder-item');
            if (item) openItem(item);
        });
        container.addEventListener('click', e => {
            const shot = e.target.closest('.readme-shot'); // capture dans un LISEZMOI
            if (shot) openItem(shot);
        });
        container.addEventListener('keydown', e => {
            const item = e.target.closest('.folder-item');
            if (item && e.key === 'Enter') openItem(item);
            // Retour arrière = dossier précédent (comme dans l'explorateur)
            if (e.key === 'Backspace' && !e.target.matches('input, textarea')) {
                const file = e.target.closest('.file');
                if (file && histories.has(file)) { e.preventDefault(); goHistory(file, -1); }
            }
            if (e.key === 'Escape' && e.target.matches('.tb-address')) {
                resetAddress(e.target.closest('.file'));
                e.target.blur();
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
            resetAddress(file);
            histories.set(file, freshHistory(file));
            showView(file, homeView(file));
        }, true);
    }

    return { init, openProject };
})();

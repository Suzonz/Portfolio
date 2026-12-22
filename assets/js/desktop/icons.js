// ============================================================
//  ICÔNES DU BUREAU
//  Sélection (clic, Ctrl + clic, lasso, flèches), ouverture,
//  déplacement sur une grille invisible (comme Windows 98 avec
//  « Aligner sur la grille ») : une icône posée sur une autre échange
//  sa place avec elle, posée sur la Corbeille elle y part.
//  Places retenues dans le navigateur ; « Réorganiser les icônes ».
// ============================================================
Portfolio.icons = (() => {
    const { isSmallScreen, isTouch, isArrow, nearestInDirection, storage } = Portfolio.utils;
    const win = Portfolio.windows;

    const STORAGE_KEY = 'portfolio-icons-grid';
    const OLD_STORAGE_KEY = 'portfolio-icons'; // anciennes positions libres, en pixels
    const DRAG_THRESHOLD = 5; // px avant qu'un clic devienne un déplacement
    const BOTTOM_MARGIN = 10; // entre la dernière ligne et la barre des tâches
    const GAP = 20;           // écart entre deux cases (le même que dans icons.css)

    let grid, icons, homes;
    // Grille : origine et pas, mesurés sur les colonnes de départ
    let cellGrid = { x0: 0, y0: 0, sx: 200, sy: 130 };
    let measured = false;
    const cells = new Map(); // icône → [colonne, ligne]

    const isFree = () => grid.classList.contains('free');
    const inTrash = icon => icon.classList.contains('in-trash');
    const shown = () => icons.filter(i => !inTrash(i));

    // ---------- Sélection ----------
    function clearSelection() {
        document.querySelectorAll('.img-wrapper.selected, .icon p.selected').forEach(el => el.classList.remove('selected'));
    }
    function setSelected(icon, on) {
        icon.querySelector('.img-wrapper').classList.toggle('selected', on);
        icon.querySelector('p').classList.toggle('selected', on);
    }
    const isSelected = icon => icon.querySelector('p').classList.contains('selected');

    // ============================================================
    //  GRILLE
    // ============================================================
    /** Mesure la grille sur la colonne de départ (icônes encore rangées). */
    function measure() {
        if (!icons[0]) return;
        measured = true;
        const g = grid.getBoundingClientRect(), r = icons[0].getBoundingClientRect();
        cellGrid = { x0: r.left - g.left, y0: r.top - g.top, sx: r.width + GAP, sy: r.height + GAP };
    }

    /**
     * Une ligne (ou colonne) de la grille, comme sous Windows 98 : un pas
     * fixe depuis le coin en haut à gauche, autant de cases que l'écran en
     * contient. Avec `spread`, le pas grandit juste ce qu'il faut pour que
     * la dernière case touche le bord d'en face (sans quoi le bord droit
     * de l'écran resterait inutilisable).
     */
    function track(space, start, end, item, step, spread = false) {
        const room = space - start - end - item; // du coin de la 1re case à celui de la dernière possible
        const count = Math.max(1, Math.floor(room / step) + 1);
        return { count, start, step: spread && count > 1 ? room / (count - 1) : step };
    }

    /** Colonnes (jusqu'au bord droit) et lignes (au-dessus de la barre des tâches) qui tiennent à l'écran. */
    function layout() {
        const g = grid.getBoundingClientRect();
        const w = icons[0].offsetWidth, h = icons[0].offsetHeight;
        const x = track(g.width, cellGrid.x0, cellGrid.x0, w, cellGrid.sx, true);
        const y = track(g.height, cellGrid.y0, BOTTOM_MARGIN, h, cellGrid.sy);
        // Écran trop petit : des lignes en plus (sous l'écran) plutôt que des icônes les unes sur les autres
        return { cols: x.count, rows: Math.max(y.count, Math.ceil(icons.length / x.count)), x, y };
    }

    const clampCell = ([c, r], { cols, rows } = layout()) =>
        [Math.max(0, Math.min(cols - 1, c)), Math.max(0, Math.min(rows - 1, r))];

    /** Case la plus proche d'une position en pixels (dans la grille). */
    function cellAt(left, top) {
        const l = layout();
        return clampCell([Math.round((left - l.x.start) / l.x.step), Math.round((top - l.y.start) / l.y.step)], l);
    }

    function place(icon, cell) {
        const { x, y } = layout();
        cells.set(icon, cell);
        icon.style.left = `${Math.round(x.start + cell[0] * x.step)}px`;
        icon.style.top = `${Math.round(y.start + cell[1] * y.step)}px`;
    }

    const sameCell = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];
    const occupant = (cell, except) => shown().find(i => i !== except && sameCell(cells.get(i), cell));

    /** Case libre la plus proche (en colonnes, puis lignes, comme Windows). */
    function nearestFree(cell, except) {
        const { cols, rows } = layout();
        let best = null, bestDist = Infinity;
        for (let c = 0; c < cols; c++) {
            for (let r = 0; r < rows; r++) {
                if (occupant([c, r], except)) continue;
                const d = Math.hypot(c - cell[0], r - cell[1]);
                if (d < bestDist) { best = [c, r]; bestDist = d; }
            }
        }
        return best || cell;
    }

    /** Chaque icône visible sur une case de l'écran, sans en chevaucher une autre. */
    function fit() {
        const placed = new Set();
        shown().forEach(icon => {
            let cell = clampCell(cells.get(icon) || cellAt(parseInt(icon.style.left) || 0, parseInt(icon.style.top) || 0));
            if ([...placed].some(other => sameCell(cells.get(other), cell))) {
                cells.delete(icon);
                cell = nearestFree(cell, icon);
            }
            place(icon, cell);
            placed.add(icon);
        });
    }

    /** Passe les icônes sur la grille, chacune dans la case où elle se trouve. */
    function freeIcons() {
        if (isFree()) return;
        if (!measured) measure();
        const g = grid.getBoundingClientRect();
        const positions = shown().map(i => { const r = i.getBoundingClientRect(); return [i, r.left - g.left, r.top - g.top]; });
        grid.classList.add('free');
        icons.forEach(icon => grid.appendChild(icon));
        positions.forEach(([icon, left, top]) => cells.set(icon, cellAt(left, top)));
        fit();
    }

    function save() {
        storage.set(STORAGE_KEY, Object.fromEntries([...cells].map(([icon, cell]) => [icon.dataset.file, cell])));
    }

    /**
     * Disposition de départ, comptée en cases de l'écran : le système à gauche
     * (sous une case vide), les raccourcis en haut au milieu, la Corbeille en bas à droite.
     */
    function defaultCells() {
        const { cols, rows } = layout(), m = Math.max(1, Math.min(cols - 3, Math.floor(cols / 2) + 1)); // juste à droite du milieu
        return { docs: [0, 1], internet: [0, 2], poste: [0, 3], projects: [m, 0], cv: [m + 1, 0],
                 parcours: [m, 1], contact: [m + 1, 1], corbeille: [cols - 1, rows - 1] };
    }

    /** Places retenues dans le navigateur, sinon la disposition de départ. */
    function restore() {
        storage.remove(OLD_STORAGE_KEY);
        if (isSmallScreen()) return;
        freeIcons();
        const saved = storage.get(STORAGE_KEY) || defaultCells();
        icons.forEach(icon => {
            const cell = saved[icon.dataset.file];
            if (Array.isArray(cell)) cells.set(icon, cell);
        });
        fit();
    }

    /**
     * « Réorganiser les icônes » : oublie les places et revient à la disposition de départ.
     * `forget: false` (petit écran) : icônes en colonnes, places gardées pour plus tard.
     */
    function arrange({ forget = true } = {}) {
        grid.classList.remove('free');
        homes.forEach(([icon, home]) => {
            icon.style.left = icon.style.top = '';
            home.appendChild(icon);
        });
        if (!forget) return;
        cells.clear();
        storage.remove(STORAGE_KEY);
        restore();
    }

    // ============================================================
    //  DÉPLACER UNE ICÔNE (ou toute la sélection, qui garde sa forme)
    //  Lâchée sur le bureau : elle va dans la case la plus proche (et
    //  échange sa place si la case est prise). Lâchée sur la Corbeille
    //  (son icône ou sa fenêtre) : elle y part, avec les autres icônes
    //  sélectionnées. Lâchée ailleurs (autre fenêtre, barre des tâches,
    //  hors de l'écran) ou Échap : elle revient à sa place.
    // ============================================================
    const binIcon = () => icons.find(i => i.dataset.file === 'corbeille' && !inTrash(i));

    /**
     * Ce qu'il y a sous le pointeur : 'trash' (icône ou fenêtre de la Corbeille),
     * 'desktop' (le fond du bureau ou une icône), 'other' (fenêtre, barre des tâches…)
     * ou null (hors de l'écran). Les éléments en cours de glissement laissent passer le pointeur.
     */
    function dropTarget(x, y, except) {
        const taskbarTop = document.querySelector('.taskbar').getBoundingClientRect().top;
        if (x < 0 || x > window.innerWidth || y < 0 || y >= taskbarTop) return null;
        const el = document.elementFromPoint(x, y);
        if (!el) return null;
        const icon = el.closest('.icon');
        if (icon && icon === binIcon() && icon !== except) return 'trash';
        if (el.closest('.file[data-kind="corbeille"]')) return 'trash';
        if (el.closest('.file, .taskbar, .start-menu, .dialog-overlay, .context-menu')) return 'other';
        return 'desktop';
    }

    /** Met la Corbeille du bureau en surbrillance pendant un glissement au-dessus d'elle. */
    function highlightBin(x, y, except) {
        const bin = binIcon();
        if (!bin || bin === except) return;
        // Seulement si elle est visible sous le pointeur (pas cachée par une fenêtre)
        setSelected(bin, document.elementFromPoint(x, y)?.closest('.icon') === bin);
    }

    function startDrag(e, icon) {
        const sx = e.clientX, sy = e.clientY;
        let moving = false, group, starts;

        // Toutes les icônes du groupe reviennent à leur case de départ
        const putBack = () => group.forEach(i => place(i, starts.get(i).cell));

        function onMove(ev) {
            if (ev.buttons === 0) return finish(null); // relâchement perdu : on annule
            if (!moving) {
                if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < DRAG_THRESHOLD) return;
                moving = true;
                freeIcons();
                // Icône déjà sélectionnée : elle emmène toute la sélection
                if (!isSelected(icon)) { clearSelection(); setSelected(icon, true); }
                group = shown().filter(isSelected);
                starts = new Map(group.map(i => [i, { left: parseInt(i.style.left), top: parseInt(i.style.top), cell: cells.get(i) }]));
                group.forEach(i => i.classList.add('moving'));
                document.body.style.userSelect = 'none';
            }
            group.forEach(i => {
                const s = starts.get(i);
                i.style.left = `${s.left + ev.clientX - sx}px`;
                i.style.top = `${s.top + ev.clientY - sy}px`;
            });
            highlightBin(ev.clientX, ev.clientY, icon);
        }
        const onUp = ev => finish(ev);
        const onKey = ev => { if (ev.key === 'Escape') finish(null); };

        /** Le groupe se décale d'autant de cases que l'icône tenue ; une case prise → la libre la plus proche. */
        function moveGroup() {
            const from = starts.get(icon).cell;
            const to = cellAt(parseInt(icon.style.left), parseInt(icon.style.top));
            if (group.length === 1) {
                const other = occupant(to, icon);
                if (other) place(other, from); // échange de places
                return place(icon, to);
            }
            group.forEach(i => cells.delete(i));
            group.forEach(i => {
                const s = starts.get(i).cell;
                const cell = clampCell([s[0] + to[0] - from[0], s[1] + to[1] - from[1]]);
                place(i, occupant(cell, i) ? nearestFree(cell, i) : cell);
            });
        }

        function finish(drop) {
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseup', onUp);
            document.removeEventListener('keydown', onKey);
            if (!moving) return;
            moving = false;
            const target = drop && dropTarget(drop.clientX, drop.clientY, icon);
            group.forEach(i => i.classList.remove('moving'));
            document.body.style.userSelect = '';
            const bin = binIcon();
            if (bin && !group.includes(bin)) setSelected(bin, false);

            if (target === 'trash') {
                putBack();
                Portfolio.trash.put(group.filter(i => i !== bin));
            } else if (target === 'desktop') {
                moveGroup();
            } else {
                putBack();
            }
            save();
        }
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
        document.addEventListener('keydown', onKey);
    }

    // ---------- Corbeille : retirer / remettre une icône ----------
    function hide(icon) {
        setSelected(icon, false);
        icon.classList.add('in-trash');
    }

    /**
     * L'icône revient sur le bureau : à sa place, ou là où on l'a lâchée
     * (`at` : point de l'écran), dans la case libre la plus proche.
     */
    function show(icon, at) {
        icon.classList.remove('in-trash');
        if (at) freeIcons();
        if (!isFree()) return;
        let cell = cells.get(icon) || [0, 0];
        if (at) {
            const g = grid.getBoundingClientRect();
            cell = cellAt(at.x - g.left - icon.offsetWidth / 2, at.y - g.top - icon.offsetHeight / 2);
        }
        place(icon, occupant(cell, icon) ? nearestFree(cell, icon) : clampCell(cell));
        save();
    }

    /** Icônes sélectionnées sur le bureau (ou seulement `icon` si elle ne l'est pas). */
    const selectionWith = icon => (isSelected(icon) ? shown().filter(isSelected) : [icon]);

    /** « Actualiser » : petit clignotement du bureau, sélection effacée. */
    function refresh() {
        clearSelection();
        grid.style.opacity = '0.3';
        setTimeout(() => { grid.style.opacity = ''; }, 90);
    }

    // ---------- Icônes ajoutées (raccourcis glissés depuis un dossier) ----------
    /** Ouvre une icône : sa fenêtre, ou la cible d'un raccourci créé à la volée. */
    const open = icon => (icon.dataset.target ? Portfolio.shortcuts.open(icon) : win.open(icon.dataset.file));

    /**
     * Ajoute une icône au bureau (déjà dans le DOM). `at` : point de l'écran où
     * elle a été lâchée ; sans `at`, elle reprend sa case enregistrée.
     */
    function add(icon, at) {
        icons.push(icon);
        homes.push([icon, icon.parentElement]);
        wire(icon);
        if (isSmallScreen()) return;
        if (at) return show(icon, at);
        const saved = storage.get(STORAGE_KEY)?.[icon.dataset.file];
        if (!Array.isArray(saved)) return;
        freeIcons();
        cells.set(icon, saved);
        fit();
    }

    /** Retire pour de bon une icône ajoutée. */
    function remove(icon) {
        icons = icons.filter(i => i !== icon);
        homes = homes.filter(([i]) => i !== icon);
        cells.delete(icon);
        icon.remove();
        save();
    }

    // ---------- Initialisation ----------
    function wire(icon) {
        icon.addEventListener('click', e => {
            e.stopPropagation();
            if (e.ctrlKey) setSelected(icon, !isSelected(icon));
            else { clearSelection(); setSelected(icon, true); }
            if (isTouch()) open(icon);
        });
        icon.addEventListener('dblclick', () => open(icon));
        icon.addEventListener('keydown', e => {
            if (e.key === 'Enter') return open(icon);
            if (e.key === 'Delete') return Portfolio.trash.put(selectionWith(icon));
            if (!isArrow(e.key)) return;
            // Flèches : l'icône voisine dans cette direction est sélectionnée
            e.preventDefault();
            const next = nearestInDirection(icon, shown(), e.key);
            if (!next) return;
            clearSelection();
            setSelected(next, true);
            next.focus();
        });
        icon.addEventListener('focus', () => {
            if (!document.querySelector('.icon p.selected')) setSelected(icon, true);
        });
        icon.addEventListener('mousedown', e => {
            if (e.button === 0 && !isTouch() && !isSmallScreen()) startDrag(e, icon);
        });
    }

    function init() {
        grid = document.querySelector('.icon-grid');
        icons = [...document.querySelectorAll('.icon')];
        homes = icons.map(icon => [icon, icon.parentElement]);
        icons.forEach(wire);

        document.addEventListener('click', clearSelection); // clic dans le vide
        Portfolio.lasso.init({ shown, setSelected });
        if (!isSmallScreen()) measure();
        restore();

        // Sur petit écran, les icônes reviennent en colonnes (places gardées pour plus tard)
        window.addEventListener('resize', () => {
            if (isSmallScreen()) arrange({ forget: false });
            // Disposition de départ : recalculée pour la nouvelle taille (Corbeille dans le coin)
            else if (!isFree() || !storage.get(STORAGE_KEY)) restore();
            else fit();
        });
    }

    return { init, arrange, refresh, hide, show, add, remove, open, selectionWith, dropTarget, highlightBin };
})();

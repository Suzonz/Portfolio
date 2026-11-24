// ============================================================
//  ICÔNES DU BUREAU
//  Sélection (clic, Ctrl + clic, lasso, flèches), ouverture, déplacement libre
//  (positions retenues dans le navigateur), « Réorganiser les icônes ».
// ============================================================
Portfolio.icons = (() => {
    const { isSmallScreen, isTouch, isArrow, nearestInDirection, storage } = Portfolio.utils;
    const win = Portfolio.windows;

    const STORAGE_KEY = 'portfolio-icons';
    const DRAG_THRESHOLD = 5; // px avant qu'un clic devienne un déplacement

    let grid, icons, homes;

    // ---------- Sélection ----------
    function clearSelection() {
        document.querySelectorAll('.img-wrapper.selected, .icon p.selected').forEach(el => el.classList.remove('selected'));
    }
    function setSelected(icon, on) {
        icon.querySelector('.img-wrapper').classList.toggle('selected', on);
        icon.querySelector('p').classList.toggle('selected', on);
    }
    const isSelected = icon => icon.querySelector('p').classList.contains('selected');

    // ---------- Positions libres ----------
    /** Passe les icônes en position libre (elles quittent leurs colonnes, sans bouger). */
    function freeIcons() {
        if (grid.classList.contains('free')) return;
        const g = grid.getBoundingClientRect();
        const positions = icons.map(i => { const r = i.getBoundingClientRect(); return [i, r.left - g.left, r.top - g.top]; });
        grid.classList.add('free');
        positions.forEach(([icon, left, top]) => {
            grid.appendChild(icon);
            icon.style.left = `${left}px`;
            icon.style.top = `${top}px`;
        });
    }

    /** Garde chaque icône entièrement visible, au-dessus de la barre des tâches. */
    function clampIcons() {
        const g = grid.getBoundingClientRect();
        icons.forEach(icon => {
            icon.style.left = `${Math.max(0, Math.min(g.width - icon.offsetWidth, parseInt(icon.style.left) || 0))}px`;
            icon.style.top = `${Math.max(0, Math.min(g.height - icon.offsetHeight - 44, parseInt(icon.style.top) || 0))}px`;
        });
    }

    function save() {
        storage.set(STORAGE_KEY, Object.fromEntries(icons.map(i => [i.dataset.file, [parseInt(i.style.left), parseInt(i.style.top)]])));
    }

    function restore() {
        const saved = storage.get(STORAGE_KEY);
        if (!saved || isSmallScreen()) return;
        freeIcons();
        icons.forEach(icon => {
            const pos = saved[icon.dataset.file];
            if (pos) { icon.style.left = `${pos[0]}px`; icon.style.top = `${pos[1]}px`; }
        });
        clampIcons();
    }

    /** Remet les icônes dans leurs colonnes d'origine (et oublie leurs positions, sauf `forget: false`). */
    function arrange({ forget = true } = {}) {
        grid.classList.remove('free');
        homes.forEach(([icon, home]) => {
            icon.style.left = icon.style.top = '';
            home.appendChild(icon);
        });
        if (forget) storage.remove(STORAGE_KEY);
    }

    // ---------- Déplacer une icône ----------
    // Lâchée sur le bureau : elle est posée. Lâchée ailleurs (hors de l'écran,
    // sur la barre des tâches) ou Échap : elle revient à sa place.
    function startDrag(e, icon) {
        const sx = e.clientX, sy = e.clientY;
        let moving = false, start, wasFree;

        function onMove(ev) {
            if (ev.buttons === 0) return finish(false); // relâchement perdu : on annule
            if (!moving) {
                if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < DRAG_THRESHOLD) return;
                moving = true;
                wasFree = grid.classList.contains('free');
                freeIcons();
                start = [parseInt(icon.style.left), parseInt(icon.style.top)];
                icon.classList.add('moving');
                document.body.style.userSelect = 'none';
                clearSelection();
                setSelected(icon, true);
            }
            icon.style.left = `${start[0] + ev.clientX - sx}px`;
            icon.style.top = `${start[1] + ev.clientY - sy}px`;
        }
        function onUp(ev) {
            const taskbarTop = document.querySelector('.taskbar').getBoundingClientRect().top;
            finish(ev.clientX >= 0 && ev.clientX <= window.innerWidth && ev.clientY >= 0 && ev.clientY < taskbarTop);
        }
        const onKey = ev => { if (ev.key === 'Escape') finish(false); };

        function finish(keep) {
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseup', onUp);
            document.removeEventListener('keydown', onKey);
            if (!moving) return;
            moving = false;
            icon.classList.remove('moving');
            document.body.style.userSelect = '';
            if (keep) {
                clampIcons();
                save();
            } else if (!wasFree) {
                arrange(); // elles étaient en colonnes : on les y remet
            } else {
                icon.style.left = `${start[0]}px`;
                icon.style.top = `${start[1]}px`;
            }
        }
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
        document.addEventListener('keydown', onKey);
    }

    // ---------- Lasso (glisser sur le bureau pour sélectionner) ----------
    function initLasso() {
        const rect = document.createElement('div');
        rect.className = 'selection-rect';
        document.body.appendChild(rect);
        let selecting = false, moved = false, keepSelection = false, x0 = 0, y0 = 0;

        document.querySelector('main').addEventListener('mousedown', e => {
            if (e.button !== 0 || e.target.closest('.icon, .file, .taskbar')) return;
            selecting = true;
            moved = false;
            x0 = e.clientX;
            y0 = e.clientY;
        });
        document.addEventListener('mousemove', e => {
            if (!selecting) return;
            moved = true;
            const x = Math.min(e.clientX, x0), y = Math.min(e.clientY, y0);
            const w = Math.abs(e.clientX - x0), h = Math.abs(e.clientY - y0);
            Object.assign(rect.style, { display: 'block', left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
            icons.forEach(icon => {
                const r = icon.getBoundingClientRect();
                setSelected(icon, !(r.left > x + w || r.right < x || r.top > y + h || r.bottom < y));
            });
        });
        document.addEventListener('mouseup', () => {
            if (!selecting) return;
            selecting = false;
            rect.style.display = 'none';
            if (moved) keepSelection = true;
        });
        // Le clic qui termine un lasso ne doit pas tout désélectionner
        document.addEventListener('click', e => {
            if (!keepSelection) return;
            e.stopImmediatePropagation();
            keepSelection = false;
        }, true);
    }

    /** « Actualiser » : petit clignotement du bureau, sélection effacée. */
    function refresh() {
        clearSelection();
        grid.style.opacity = '0.3';
        setTimeout(() => { grid.style.opacity = ''; }, 90);
    }

    // ---------- Initialisation ----------
    function init() {
        grid = document.querySelector('.icon-grid');
        icons = [...document.querySelectorAll('.icon')];
        homes = icons.map(icon => [icon, icon.parentElement]);

        icons.forEach(icon => {
            icon.addEventListener('click', e => {
                e.stopPropagation();
                if (e.ctrlKey) setSelected(icon, !isSelected(icon));
                else { clearSelection(); setSelected(icon, true); }
                if (isTouch()) win.open(icon.dataset.file);
            });
            icon.addEventListener('dblclick', () => win.open(icon.dataset.file));
            icon.addEventListener('keydown', e => {
                if (e.key === 'Enter') return win.open(icon.dataset.file);
                if (!isArrow(e.key)) return;
                // Flèches : l'icône voisine dans cette direction est sélectionnée
                e.preventDefault();
                const next = nearestInDirection(icon, icons, e.key);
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
        });

        document.addEventListener('click', clearSelection); // clic dans le vide
        initLasso();
        restore();

        // Sur petit écran, les icônes reviennent en grille (positions gardées pour plus tard)
        window.addEventListener('resize', () => {
            if (isSmallScreen()) arrange({ forget: false });
            else if (grid.classList.contains('free')) clampIcons();
        });
    }

    return { init, arrange, refresh };
})();

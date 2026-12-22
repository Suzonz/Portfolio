// ============================================================
//  GESTIONNAIRE DE FENÊTRES
//  Ouvrir, fermer, réduire, agrandir, mettre au premier plan,
//  déplacer, redimensionner ; onglets de la barre des tâches ;
//  menu système (Restaurer, Réduire, Agrandir, Fermer).
//
//  Événements émis :
//   - "window:opened" sur document (detail = la fenêtre)
//   - "window:close"  sur la fenêtre qui se ferme
// ============================================================
Portfolio.windows = (() => {
    const { isSmallScreen, isTouch, closest } = Portfolio.utils;

    const TASKBAR_HEIGHT = 44;
    const MIN_WIDTH = 240;
    const MIN_HEIGHT = 140;
    const RESIZE_DIRS = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];

    let container, tabsBar;
    let topZ = 100;

    const get = id => document.querySelector(`.file[data-file="${id}"]`);
    const getTab = id => tabsBar.querySelector(`.minimized-tab[data-file="${id}"]`);
    const isOpen = file => !file.classList.contains('hidden');

    // ---------- Premier plan / fenêtre active ----------
    function deactivateAll() {
        document.querySelectorAll('.file.active, .minimized-tab.active').forEach(el => el.classList.remove('active'));
    }

    /** La fenêtre visible la plus haute devient active (barre bleue, onglet enfoncé). */
    function updateActive() {
        deactivateAll();
        const visibles = [...document.querySelectorAll('.file:not(.hidden)')];
        if (!visibles.length) return;
        const top = visibles.reduce((a, b) => (Number(b.style.zIndex) || 0) > (Number(a.style.zIndex) || 0) ? b : a);
        top.classList.add('active');
        getTab(top.dataset.file)?.classList.add('active');
    }

    function bringToFront(file) {
        file.style.zIndex = ++topZ;
        updateActive();
    }

    // ---------- Agrandir / restaurer ----------
    function setFullscreen(file, on) {
        file.classList.toggle('fullscreen', on);
        const btn = file.querySelector(':scope > .windows-bar [data-action="maximize"]');
        if (btn) btn.title = on ? 'Restaurer' : 'Agrandir';
    }

    function toggleMaximize(file) {
        setFullscreen(file, !file.classList.contains('fullscreen'));
        bringToFront(file);
    }

    // ---------- Menu système ----------
    // Icône du titre (clic), clic droit sur la barre de titre ou sur l'onglet,
    // Alt + Espace. Double-clic sur l'icône du titre : ferme, comme sous Windows 98.
    function show(file, { fullscreen } = {}) {
        file.classList.remove('hidden');
        if (fullscreen !== undefined) setFullscreen(file, fullscreen);
        bringToFront(file);
    }

    function systemMenu(file, x, y) {
        const visible = isOpen(file);
        const full = file.classList.contains('fullscreen');
        const locked = isSmallScreen(); // sur téléphone, toujours plein écran
        Portfolio.contextMenu.show([
            { label: 'Restaurer', disabled: visible && (!full || locked), action: () => show(file, visible ? { fullscreen: false } : {}) },
            { label: 'Réduire', disabled: !visible, action: () => minimize(file) },
            { label: 'Agrandir', disabled: (visible && full) || locked, action: () => show(file, { fullscreen: true }) },
            { separator: true },
            { label: 'Fermer', hint: 'Alt+F4', isDefault: true, action: () => close(file) }
        ], x, y);
    }

    function systemMenuAtIcon(file) {
        const r = file.querySelector(':scope > .windows-bar .title-icon').getBoundingClientRect();
        systemMenu(file, r.left, r.bottom);
    }

    // ---------- Onglets de la barre des tâches ----------
    function createTab(file) {
        const tab = document.createElement('button');
        tab.type = 'button';
        tab.className = 'minimized-tab';
        tab.dataset.file = file.dataset.file;
        tab.innerHTML = '<img class="tab-icon" alt=""><span class="tab-label"></span>';
        tab.querySelector('.tab-icon').src = file.dataset.icon || '';
        tabsBar.appendChild(tab);
        setLabel(file, file.dataset.label || file.dataset.file);
        return tab;
    }

    /** Change le nom affiché dans l'onglet (ex. : l'explorateur change de dossier). */
    function setLabel(file, text) {
        const tab = getTab(file.dataset.file);
        if (!tab) return;
        tab.querySelector('.tab-label').textContent = text;
        tab.title = text;
    }

    // ---------- Ouvrir / fermer / réduire ----------
    /**
     * En cascade, comme sous Windows 98 : la fenêtre qui s'ouvre se pose un
     * cran (une barre de titre) en bas à droite de celle de devant, jamais
     * pile sur une autre. Au bord de l'écran, la cascade repart d'en haut à
     * gauche. Seule à l'écran, une fenêtre garde sa place (au centre la
     * première fois).
     */
    const STEP = 30;
    function cascade(file) {
        if (isSmallScreen()) return;
        if (file.dataset.placed) return delete file.dataset.placed; // déjà posée par replace()
        const others = [...document.querySelectorAll('.file:not(.hidden):not(.fullscreen)')].filter(f => f !== file);
        if (!others.length) return;
        const front = others.reduce((a, b) => (Number(b.style.zIndex) || 0) > (Number(a.style.zIndex) || 0) ? b : a);
        if (file.dataset.shrunk) { // rétrécie par une cascade précédente : taille normale d'abord
            file.style.width = file.style.height = '';
            delete file.dataset.shrunk;
        }
        const { width: w, height: h } = file.getBoundingClientRect();
        const screenH = window.innerHeight - TASKBAR_HEIGHT;
        // Une grande fenêtre peut rétrécir (d'un quart au plus) pour se décaler et rester entière
        const maxX = window.innerWidth - Math.max(MIN_WIDTH, Math.round(w * 0.75));
        const maxY = screenH - Math.max(MIN_HEIGHT, Math.round(h * 0.75));
        const taken = others.map(f => f.getBoundingClientRect());
        const free = (x, y) => !taken.some(r => Math.abs(r.left - x) < STEP / 2 && Math.abs(r.top - y) < STEP / 2);

        const f = front.getBoundingClientRect();
        let x = f.left + STEP, y = f.top + STEP, round = 0;
        for (let tries = 0; tries < 40; tries++) {
            // Bord de l'écran : nouvelle cascade, un peu plus à droite que la précédente
            if (x > maxX || y > maxY) { round++; x = round * STEP; y = 0; }
            if (x <= maxX && y <= maxY && free(x, y)) break;
            x += STEP; y += STEP;
        }
        x = Math.max(0, Math.min(x, maxX));
        y = Math.max(0, Math.min(y, maxY));
        Object.assign(file.style, { transform: 'none', left: `${x}px`, top: `${y}px` });
        if (x + w > window.innerWidth || y + h > screenH) {
            Object.assign(file.style, { width: `${Math.min(w, window.innerWidth - x)}px`, height: `${Math.min(h, screenH - y)}px` });
            file.dataset.shrunk = '1';
        }
    }

    function open(id) {
        const file = get(id);
        if (!file) return null;
        const reopening = !isOpen(file) && !getTab(id); // fermée (pas seulement réduite)
        file.classList.remove('hidden');
        if (reopening) cascade(file);
        if (isSmallScreen()) setFullscreen(file, true);

        // Programme (.exe) : chargé seulement à l'ouverture. Sur écran tactile, un
        // jeu qui se joue au clavier n'est pas chargé (un message l'explique)
        const frame = file.querySelector('iframe[data-src]');
        if (frame && !frame.getAttribute('src') && !(isTouch() && frame.closest('.keyboard-only'))) {
            frame.src = frame.dataset.src;
            frame.addEventListener('load', () => frame.focus(), { once: true });
        }

        if (!getTab(id)) createTab(file);
        bringToFront(file);
        document.dispatchEvent(new CustomEvent('window:opened', { detail: file }));
        return file;
    }

    function close(file) {
        file.classList.add('hidden');
        setFullscreen(file, false);
        file.dispatchEvent(new Event('window:close'));
        // Fermer un programme l'arrête vraiment (plus de son en fond)
        file.querySelector('iframe[data-src]')?.removeAttribute('src');
        getTab(file.dataset.file)?.remove();
        updateActive();
    }

    function minimize(file) {
        file.classList.add('hidden');
        updateActive();
    }

    /**
     * Ouvre `target` à la place de `from` (même endroit, même taille, même
     * plein écran, même place dans la barre des tâches), puis ferme `from`.
     * Sert quand l'explorateur « change de dossier » vers une autre fenêtre.
     */
    function replace(from, target) {
        const wasFullscreen = from.classList.contains('fullscreen');
        if (!isSmallScreen()) {
            const r = from.getBoundingClientRect();
            Object.assign(target.style, wasFullscreen
                ? { transform: from.style.left ? 'none' : '', left: from.style.left, top: from.style.top,
                    width: from.style.width, height: from.style.height }
                : { transform: 'none', left: `${Math.max(0, r.left)}px`, top: `${Math.max(0, r.top)}px`,
                    width: `${r.width}px`, height: `${r.height}px` });
            target.dataset.placed = '1';
        }
        setFullscreen(target, wasFullscreen || isSmallScreen());
        const nextTab = getTab(from.dataset.file)?.nextSibling || null;
        close(from);
        open(target.dataset.file);
        const tab = getTab(target.dataset.file);
        if (tab) tabsBar.insertBefore(tab, nextTab);
    }

    // ---------- Déplacer une fenêtre (par sa barre de titre) ----------
    function startMove(e, file) {
        const rect = file.getBoundingClientRect();
        // On remplace le centrage (transform) par une position fixe
        Object.assign(file.style, {
            transform: 'none', left: `${rect.left}px`, top: `${rect.top}px`,
            width: `${rect.width}px`, height: `${rect.height}px`
        });
        const startX = e.clientX, startY = e.clientY;
        dragSession(ev => {
            // On garde toujours un bout de la barre de titre visible
            const maxTop = window.innerHeight - TASKBAR_HEIGHT - 30;
            file.style.left = `${Math.min(window.innerWidth - 60, Math.max(60 - rect.width, rect.left + ev.clientX - startX))}px`;
            file.style.top = `${Math.min(maxTop, Math.max(0, rect.top + ev.clientY - startY))}px`;
        });
    }

    // ---------- Redimensionner une fenêtre (par ses bords) ----------
    function startResize(e, file, dir) {
        if (file.classList.contains('fullscreen')) return;
        e.preventDefault();
        const rect = file.getBoundingClientRect();
        Object.assign(file.style, {
            transform: 'none', left: `${rect.left}px`, top: `${rect.top}px`,
            width: `${rect.width}px`, height: `${rect.height}px`, maxWidth: 'none', maxHeight: 'none'
        });
        const sx = e.clientX, sy = e.clientY;
        dragSession(ev => {
            let { width: w, height: h, left: l, top: t } = rect;
            const dx = ev.clientX - sx, dy = ev.clientY - sy;
            if (dir.includes('e')) w = Math.max(MIN_WIDTH, rect.width + dx);
            if (dir.includes('s')) h = Math.max(MIN_HEIGHT, rect.height + dy);
            if (dir.includes('w')) { w = Math.max(MIN_WIDTH, rect.width - dx); l = rect.left + rect.width - w; }
            if (dir.includes('n')) { h = Math.max(MIN_HEIGHT, rect.height - dy); t = rect.top + rect.height - h; }
            Object.assign(file.style, { width: `${w}px`, height: `${h}px`, left: `${l}px`, top: `${t}px` });
        });
    }

    /** Suit la souris jusqu'au relâchement (sans sélectionner de texte). */
    function dragSession(onMove) {
        document.body.style.userSelect = 'none';
        document.body.classList.add('dragging'); // l'iframe d'un programme ne « vole » pas la souris
        const onUp = () => {
            document.body.style.userSelect = '';
            document.body.classList.remove('dragging');
            document.removeEventListener('mousemove', move);
            document.removeEventListener('mouseup', onUp);
        };
        const move = ev => (ev.buttons === 0 ? onUp() : onMove(ev));
        document.addEventListener('mousemove', move);
        document.addEventListener('mouseup', onUp);
    }

    // ---------- Le navigateur change de taille ----------
    // Aucune fenêtre ne doit sortir de l'écran : on la ramène (et on la
    // rétrécit si elle est devenue plus grande que l'écran).
    function keepInScreen() {
        if (isSmallScreen()) return;
        const maxH = window.innerHeight - TASKBAR_HEIGHT;
        document.querySelectorAll('.file:not(.hidden):not(.fullscreen)').forEach(file => {
            const r = file.getBoundingClientRect();
            if (r.width > window.innerWidth) file.style.width = `${window.innerWidth}px`;
            if (r.height > maxH) file.style.height = `${maxH}px`;
            if (file.style.transform !== 'none') return; // encore centrée : le CSS s'en charge
            const { width, height } = file.getBoundingClientRect();
            file.style.left = `${Math.min(Math.max(0, r.left), Math.max(0, window.innerWidth - width))}px`;
            file.style.top = `${Math.min(Math.max(0, r.top), Math.max(0, maxH - height))}px`;
        });
    }

    // ---------- Écouteurs ----------
    function init() {
        container = document.getElementById('windows-container');
        tabsBar = document.querySelector('.minimized-windows');

        // Poignées de redimensionnement sur chaque fenêtre
        document.querySelectorAll('.file').forEach(file => RESIZE_DIRS.forEach(dir => {
            const handle = document.createElement('div');
            handle.className = `resize-handle ${dir}`;
            handle.dataset.dir = dir;
            file.appendChild(handle);
        }));

        // Boutons de la barre de titre
        container.addEventListener('click', e => {
            const btn = e.target.closest('[data-action]');
            const file = e.target.closest('.file');
            if (!btn || !file) return;
            if (btn.dataset.action === 'close') close(file);
            else if (btn.dataset.action === 'minimize') minimize(file);
            else if (btn.dataset.action === 'maximize') toggleMaximize(file);
        });

        // Double-clic sur la barre de titre = agrandir / restaurer ;
        // sur l'icône du titre = fermer
        container.addEventListener('dblclick', e => {
            const bar = e.target.closest('.windows-bar');
            if (!bar || e.target.closest('.bar-buttons')) return;
            if (e.target.closest('.title-icon')) {
                Portfolio.contextMenu.hide();
                return close(bar.closest('.file'));
            }
            toggleMaximize(bar.closest('.file'));
        });

        // Menu système
        container.addEventListener('contextmenu', e => {
            const bar = e.target.closest('.windows-bar');
            if (!bar || e.target.closest('.bar-buttons')) return;
            e.preventDefault();
            systemMenu(bar.closest('.file'), e.clientX, e.clientY);
        });
        tabsBar.addEventListener('contextmenu', e => {
            const tab = e.target.closest('.minimized-tab');
            const file = tab && get(tab.dataset.file);
            if (!file) return;
            e.preventDefault();
            systemMenu(file, e.clientX, e.clientY);
        });

        // Appuyer dans une fenêtre la met devant ; sur sa barre, on la déplace ;
        // sur un bord, on la redimensionne
        container.addEventListener('mousedown', e => {
            const file = e.target.closest('.file');
            if (!file) return;
            bringToFront(file);
            if (e.button !== 0) return;
            if (e.target.closest('.windows-bar .title-icon')) {
                e.preventDefault();
                return systemMenuAtIcon(file);
            }
            const handle = e.target.closest('.resize-handle');
            if (handle) return startResize(e, file, handle.dataset.dir);
            const bar = e.target.closest('.windows-bar');
            if (bar && !e.target.closest('.bar-buttons') && !file.classList.contains('fullscreen')) startMove(e, file);
        });

        // Clic sur le bureau : c'est le bureau qui a la main, plus aucune fenêtre
        // n'est active (comme sous Windows 98)
        document.addEventListener('mousedown', e => {
            if (!closest(e.target, '.file, .taskbar, .start-menu, .context-menu, .dialog-overlay')) deactivateAll();
        });

        // Onglet : restaure / met devant, ou réduit si la fenêtre est déjà devant
        tabsBar.addEventListener('click', e => {
            const tab = e.target.closest('.minimized-tab');
            const file = tab && get(tab.dataset.file);
            if (!file) return;
            if (isOpen(file) && file.classList.contains('active')) return minimize(file);
            file.classList.remove('hidden');
            bringToFront(file);
        });

        // Le glisser-déposer natif du navigateur (images, liens) se battait avec
        // nos propres déplacements : on le coupe dans tout le bureau
        document.addEventListener('dragstart', e => {
            if (closest(e.target, '.icon, .file, .taskbar, .start-menu')) e.preventDefault();
        });

        // Alt + F4 : ferme la fenêtre active ; Alt + Espace : son menu système
        document.addEventListener('keydown', e => {
            if (!e.altKey || (e.key !== 'F4' && e.code !== 'Space')) return;
            const active = document.querySelector('.file.active:not(.hidden)');
            if (!active) return;
            e.preventDefault();
            if (e.key === 'F4') close(active);
            else systemMenuAtIcon(active);
        });

        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(keepInScreen, 100);
        });
    }

    return { init, get, open, close, minimize, replace, bringToFront, setLabel, isOpen };
})();

// ============================================================
//  GESTIONNAIRE DE FENÊTRES (façon Windows 98)
//  Ouvrir / fermer / réduire / agrandir / déplacer les fenêtres,
//  onglets de la barre des tâches, sélection des icônes.
//  Expose window.Desktop pour windows98.js.
// ============================================================
document.addEventListener('portfolioReady', () => {
    const windowsContainer = document.getElementById('windows-container');
    const tabsBar = document.querySelector('.minimized-windows');
    let topZ = 100;

    // Sur mobile / écran tactile : un simple tap ouvre, fenêtres plein écran
    const isSmallScreen = () => window.matchMedia('(max-width: 768px)').matches;
    const isTouch = () => window.matchMedia('(hover: none)').matches;

    const getWindow = id => document.querySelector(`.file[data-file="${id}"]`);
    const getTab = id => tabsBar.querySelector(`.minimized-tab[data-file="${id}"]`);

    // ---------- PREMIER PLAN ----------
    function bringToFront(file) {
        topZ++;
        file.style.zIndex = topZ;
        updateActive();
    }

    function updateActive() {
        const visibles = [...document.querySelectorAll('.file:not(.hidden)')];
        document.querySelectorAll('.file.active, .minimized-tab.active')
            .forEach(el => el.classList.remove('active'));
        if (!visibles.length) return;
        const top = visibles.reduce((a, b) =>
            (parseInt(b.style.zIndex) || 0) > (parseInt(a.style.zIndex) || 0) ? b : a);
        top.classList.add('active');
        const tab = getTab(top.dataset.file);
        if (tab) tab.classList.add('active');
    }

    // ---------- OUVRIR / FERMER / RÉDUIRE ----------
    function openWindow(id) {
        // "projet-xxx" = le dossier d'un projet, à l'intérieur de la fenêtre Projets
        if (id.startsWith('projet-') && !getWindow(id)) {
            openWindow('projects');
            navigate(getWindow('projects'), id.slice('projet-'.length));
            return;
        }
        const file = getWindow(id);
        if (!file) return;
        // Première ouverture : on décale en cascade par rapport aux fenêtres déjà ouvertes
        if (!file.dataset.placed && !isSmallScreen() && file.classList.contains('hidden')) {
            const n = document.querySelectorAll('.file:not(.hidden)').length;
            if (n && file.style.transform !== 'none') {
                file.style.left = `calc(50% + ${n * 32}px)`;
                file.style.top = `calc(50% + ${n * 28}px)`;
            }
            file.dataset.placed = '1';
        }
        file.classList.remove('hidden');
        // La cascade ne doit jamais pousser la fenêtre sous la barre des tâches
        if (file.style.left.startsWith('calc')) {
            const r = file.getBoundingClientRect();
            if (r.bottom > window.innerHeight - 44 || r.right > window.innerWidth) {
                file.style.left = '';
                file.style.top = '';
            }
        }
        if (isSmallScreen()) file.classList.add('fullscreen');

        // Programme (.exe) : on charge le projet seulement à l'ouverture
        const frame = file.querySelector('iframe[data-src]');
        if (frame && !frame.getAttribute('src')) {
            frame.src = frame.dataset.src;
            frame.addEventListener('load', () => frame.focus(), { once: true });
        }

        if (!getTab(id)) {
            const tab = document.createElement('button');
            tab.type = 'button';
            tab.className = 'minimized-tab';
            tab.dataset.file = id;
            tab.textContent = file.dataset.label || id;
            tab.title = file.dataset.label || id;
            tabsBar.appendChild(tab);
        }
        bringToFront(file);
    }

    function closeWindow(file) {
        file.classList.add('hidden');
        file.classList.remove('fullscreen');
        file.dispatchEvent(new Event('window:close'));
        // Fermer un programme l'arrête vraiment (plus de son en fond)
        const frame = file.querySelector('iframe[data-src]');
        if (frame) frame.removeAttribute('src');
        const tab = getTab(file.dataset.file);
        if (tab) tab.remove();
        updateActive();
    }

    function minimizeWindow(file) {
        file.classList.add('hidden');
        updateActive();
    }

    function toggleMaximize(file) {
        file.classList.toggle('fullscreen');
        bringToFront(file);
    }

    // Clic sur un onglet : restaure, met devant, ou réduit si déjà devant
    tabsBar.addEventListener('click', e => {
        const tab = e.target.closest('.minimized-tab');
        if (!tab) return;
        const file = getWindow(tab.dataset.file);
        if (!file) return;
        if (!file.classList.contains('hidden') && file.classList.contains('active')) {
            minimizeWindow(file);
        } else {
            file.classList.remove('hidden');
            bringToFront(file);
        }
    });

    // ---------- BOUTONS DANS LES FENÊTRES (délégation) ----------
    windowsContainer.addEventListener('click', e => {
        const file = e.target.closest('.file');
        if (!file) return;
        const btn = e.target.closest('[data-action]');
        if (!btn) return;

        switch (btn.dataset.action) {
            case 'close': closeWindow(file); break;
            case 'minimize': minimizeWindow(file); break;
            case 'maximize': toggleMaximize(file); break;
            case 'back': goHistory(file, -1); break;
            case 'forward': goHistory(file, +1); break;
            case 'refresh': {
                const body = file.querySelector('.explorer-body');
                if (body) {
                    body.style.visibility = 'hidden';
                    setTimeout(() => { body.style.visibility = ''; }, 120);
                }
                break;
            }
        }
    });

    // Double-clic sur la barre de titre = agrandir
    windowsContainer.addEventListener('dblclick', e => {
        const bar = e.target.closest('.windows-bar');
        if (bar && !e.target.closest('.bar-buttons')) toggleMaximize(bar.closest('.file'));
    });

    // Clic n'importe où dans une fenêtre : elle passe devant
    windowsContainer.addEventListener('mousedown', e => {
        const file = e.target.closest('.file');
        if (file) bringToFront(file);
    });

    // ---------- LOGOS DES DOSSIERS EN PIXEL ART ----------
    // Le logo est recadré (on enlève les marges unies), réduit à quelques
    // pixels, puis agrandi sans lissage pour avoir des pixels aussi gros
    // que ceux du dossier.
    const LOGO_PIXELS = 20;
    function pixelateLogo(el) {
        const img = new Image();
        img.onload = () => {
            const big = document.createElement('canvas');
            big.width = big.height = 128;
            const bctx = big.getContext('2d', { willReadFrequently: true });
            bctx.drawImage(img, 0, 0, 128, 128);
            const data = bctx.getImageData(0, 0, 128, 128).data;
            const bg = data.slice(0, 4);
            const isBg = i => data[i + 3] < 40 ||
                (Math.abs(data[i] - bg[0]) + Math.abs(data[i + 1] - bg[1]) + Math.abs(data[i + 2] - bg[2]) < 40 && bg[3] > 200);
            let x0 = 128, y0 = 128, x1 = 0, y1 = 0;
            for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
                if (!isBg((y * 128 + x) * 4)) {
                    x0 = Math.min(x0, x); y0 = Math.min(y0, y);
                    x1 = Math.max(x1, x); y1 = Math.max(y1, y);
                }
            }
            if (x1 < x0) { x0 = y0 = 0; x1 = y1 = 127; }
            const size = Math.max(x1 - x0, y1 - y0) + 1;
            const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;

            const small = document.createElement('canvas');
            small.width = small.height = LOGO_PIXELS;
            const sctx = small.getContext('2d');
            sctx.imageSmoothingQuality = 'high';
            sctx.drawImage(big, cx - size / 2, cy - size / 2, size, size, 0, 0, LOGO_PIXELS, LOGO_PIXELS);
            // Pixels nets : chaque pixel est soit plein, soit transparent
            const out = sctx.getImageData(0, 0, LOGO_PIXELS, LOGO_PIXELS);
            for (let i = 0; i < out.data.length; i += 4) {
                const r = out.data[i], g = out.data[i + 1], b = out.data[i + 2];
                const whiteish = bg[3] > 200 && Math.abs(r - bg[0]) + Math.abs(g - bg[1]) + Math.abs(b - bg[2]) < 60;
                out.data[i + 3] = out.data[i + 3] < 110 || whiteish ? 0 : 255;
            }
            sctx.putImageData(out, 0, 0);
            el.setAttribute('href', small.toDataURL());
        };
        img.src = el.dataset.pixelSrc;
    }
    document.querySelectorAll('[data-pixel-src]').forEach(pixelateLogo);

    // ---------- NAVIGATION DANS UNE FENÊTRE (dossier → sous-dossier) ----------
    // Chaque fenêtre à "vues" garde son historique, comme l'explorateur Windows
    const histories = new Map();

    function showView(file, viewId) {
        const view = file.querySelector(`.explorer-view[data-view="${viewId}"]`);
        if (!view) return false;
        file.querySelectorAll('.explorer-view').forEach(v => { v.hidden = v !== view; });
        file.querySelector('.tb-address').textContent = view.dataset.address;
        file.querySelector('.window-title').textContent = view.dataset.title;
        const tab = getTab(file.dataset.file);
        if (tab) tab.textContent = tab.title = view.dataset.title;
        const h = histories.get(file);
        file.querySelector('[data-action="back"]').disabled = h.index === 0;
        file.querySelector('[data-action="forward"]').disabled = h.index === h.stack.length - 1;
        view.querySelector('.folder-item')?.focus({ preventScroll: true });
        return true;
    }

    function navigate(file, viewId) {
        if (!file || !file.querySelector('.explorer-view')) return;
        const h = histories.get(file) || { stack: ['root'], index: 0 };
        histories.set(file, h);
        if (h.stack[h.index] === viewId) return showView(file, viewId);
        h.stack = h.stack.slice(0, h.index + 1).concat(viewId);
        h.index = h.stack.length - 1;
        showView(file, viewId);
    }

    function goHistory(file, step) {
        const h = histories.get(file);
        if (!h || !h.stack[h.index + step]) return;
        h.index += step;
        showView(file, h.stack[h.index]);
    }

    // À la fermeture, la fenêtre revient à son dossier de départ
    windowsContainer.addEventListener('window:close', e => {
        const file = e.target;
        if (!file.querySelector?.('.explorer-view')) return;
        histories.set(file, { stack: ['root'], index: 0 });
        showView(file, 'root');
    }, true);
    document.querySelectorAll('.file').forEach(file => {
        if (file.querySelector('.explorer-view')) {
            histories.set(file, { stack: ['root'], index: 0 });
            showView(file, 'root');
        }
    });

    // ---------- DOSSIERS ET FICHIERS DANS LES FENÊTRES ----------
    // Un élément peut ouvrir une fenêtre (data-open), un lien (data-href),
    // ou une capture précise dans la visionneuse (data-shot)
    function openItem(item) {
        if (item.dataset.nav) {
            navigate(item.closest('.file'), item.dataset.nav);
            return;
        }
        if (item.dataset.href) {
            window.open(item.dataset.href, '_blank', 'noopener');
            return;
        }
        if (item.dataset.shot !== undefined) {
            const viewer = getWindow(item.dataset.open)?.querySelector('.viewer');
            if (viewer) showShot(viewer, Number(item.dataset.shot));
        }
        openWindow(item.dataset.open);
    }

    function selectOnly(el, scope) {
        scope.querySelectorAll('.folder-item.selected').forEach(f => f.classList.remove('selected'));
        el.classList.add('selected');
        // Le panneau de gauche décrit le fichier sélectionné (comme sous Windows 98)
        const info = el.closest('.explorer-body')?.querySelector('.side-selection');
        if (info && el.dataset.type) {
            info.textContent = `${el.querySelector(':scope > span:last-child').textContent} : ${el.dataset.type}`;
        }
    }
    windowsContainer.addEventListener('click', e => {
        const item = e.target.closest('.folder-item');
        if (!item) {
            // Clic dans le vide d'une fenêtre : on désélectionne (dossiers, fichiers, technos)
            const file = e.target.closest('.file');
            if (file && !e.target.closest('.techno-item, button, a, input, textarea')) {
                file.querySelectorAll('.folder-item.selected, .techno-item.selected')
                    .forEach(el => el.classList.remove('selected'));
            }
            return;
        }
        selectOnly(item, item.parentElement);
        if (isTouch()) openItem(item);
    });
    windowsContainer.addEventListener('dblclick', e => {
        const item = e.target.closest('.folder-item');
        if (item) openItem(item);
    });
    windowsContainer.addEventListener('keydown', e => {
        const item = e.target.closest('.folder-item');
        if (item && e.key === 'Enter') openItem(item);
        // Retour arrière = dossier précédent (comme dans l'explorateur)
        if (e.key === 'Backspace' && !e.target.matches('input, textarea')) {
            const file = e.target.closest('.file');
            if (file && histories.has(file)) { e.preventDefault(); goHistory(file, -1); }
        }
    });

    // Captures dans le LISEZMOI : un clic les ouvre dans la visionneuse
    windowsContainer.addEventListener('click', e => {
        const shot = e.target.closest('.readme-shot');
        if (shot) openItem(shot);
    });

    // ---------- VISIONNEUSE D'IMAGES ----------
    function showShot(viewer, index) {
        const list = viewer.dataset.images.split('|');
        const i = (index + list.length) % list.length;
        viewer.dataset.index = i;
        viewer.querySelector('.viewer-img').src = list[i];
        viewer.querySelector('.viewer-name').textContent = list[i].split('/').pop();
        viewer.querySelector('.viewer-count').textContent = `${i + 1} / ${list.length}`;
    }
    windowsContainer.addEventListener('click', e => {
        const btn = e.target.closest('.viewer [data-action]');
        if (!btn) return;
        const viewer = btn.closest('.viewer');
        showShot(viewer, Number(viewer.dataset.index) + (btn.dataset.action === 'next' ? 1 : -1));
    });
    windowsContainer.addEventListener('keydown', e => {
        const viewer = e.target.closest('.file')?.querySelector('.viewer');
        if (!viewer || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
        showShot(viewer, Number(viewer.dataset.index) + (e.key === 'ArrowRight' ? 1 : -1));
    });
    document.querySelectorAll('.viewer').forEach(v => showShot(v, 0));

    // ---------- ICÔNES DU BUREAU ----------
    const icons = document.querySelectorAll('.icon');

    function clearIconSelection() {
        document.querySelectorAll('.img-wrapper.selected, .icon p.selected')
            .forEach(el => el.classList.remove('selected'));
    }
    function setIconSelected(icon, on) {
        icon.querySelector('.img-wrapper').classList.toggle('selected', on);
        icon.querySelector('p').classList.toggle('selected', on);
    }

    icons.forEach(icon => {
        icon.addEventListener('click', e => {
            e.stopPropagation();
            if (e.ctrlKey) {
                setIconSelected(icon, !icon.querySelector('p').classList.contains('selected'));
            } else {
                clearIconSelection();
                setIconSelected(icon, true);
            }
            if (isTouch()) openWindow(icon.dataset.file);
        });
        icon.addEventListener('dblclick', () => openWindow(icon.dataset.file));
        icon.addEventListener('keydown', e => {
            if (e.key === 'Enter') openWindow(icon.dataset.file);
        });
    });

    // Clic dans le vide : on désélectionne tout
    document.addEventListener('click', clearIconSelection);

    // ---------- DÉPLACEMENT DES FENÊTRES ----------
    windowsContainer.addEventListener('mousedown', e => {
        const bar = e.target.closest('.windows-bar');
        if (!bar || e.button !== 0 || e.target.closest('.bar-buttons')) return;
        const file = bar.closest('.file');
        if (file.classList.contains('fullscreen')) return;

        const rect = file.getBoundingClientRect();
        // On remplace le centrage (transform) par une position fixe
        file.style.transform = 'none';
        file.style.left = rect.left + 'px';
        file.style.top = rect.top + 'px';
        file.style.width = rect.width + 'px';
        file.style.height = rect.height + 'px';

        const startX = e.clientX, startY = e.clientY;
        const startLeft = rect.left, startTop = rect.top;
        document.body.style.userSelect = 'none';
        document.body.classList.add('dragging'); // l'iframe d'un programme ne "vole" pas la souris

        function onMove(ev) {
            // On garde toujours un bout de la barre de titre visible
            const maxTop = window.innerHeight - 40 - 30;
            const left = Math.min(window.innerWidth - 60, Math.max(60 - rect.width, startLeft + ev.clientX - startX));
            const top = Math.min(maxTop, Math.max(0, startTop + ev.clientY - startY));
            file.style.left = left + 'px';
            file.style.top = top + 'px';
        }
        function onUp() {
            document.body.style.userSelect = '';
            document.body.classList.remove('dragging');
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseup', onUp);
        }
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
    });

    // ---------- FENÊTRE CV : largeur adaptée à l'image ----------
    const cvImg = document.querySelector('.cv-file .file-content img');
    if (cvImg) {
        const fit = () => {
            const win = cvImg.closest('.file');
            win.style.width = `${Math.min(cvImg.naturalWidth, window.innerWidth * 0.9, 900)}px`;
        };
        cvImg.complete ? fit() : cvImg.addEventListener('load', fit);
    }

    // ---------- FENÊTRES OUVERTES AU DÉMARRAGE ----------
    // Placement inspiré de la maquette (en % de l'écran)
    const startupLayout = {
        hello_world: { left: 30, top: 15 },
        langues: { left: 35, top: 62 },
        'profil-pic': { left: 63, top: 57 }
    };
    if (!isSmallScreen() && window.innerWidth > 1000) {
        portfolioConfig.startupWindows.forEach(id => {
            const file = getWindow(id);
            const pos = startupLayout[id];
            if (!file) return;
            if (pos) {
                file.style.transform = 'none';
                file.style.left = pos.left + 'vw';
                file.style.top = pos.top + 'vh';
            }
            openWindow(id);
        });
    }

    // ---------- API PARTAGÉE ----------
    window.Desktop = { openWindow, closeWindow, bringToFront, getWindow };
    document.dispatchEvent(new Event('desktopReady'));
});

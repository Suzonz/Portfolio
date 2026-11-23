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
        // (pas sur écran tactile : le jeu se joue au clavier, un message l'explique)
        const frame = file.querySelector('iframe[data-src]');
        if (frame && !frame.getAttribute('src') && !isTouch()) {
            frame.src = frame.dataset.src;
            frame.addEventListener('load', () => frame.focus(), { once: true });
        }

        if (!getTab(id)) {
            const tab = document.createElement('button');
            tab.type = 'button';
            tab.className = 'minimized-tab';
            tab.dataset.file = id;
            tab.innerHTML = `<img class="tab-icon" src="${file.dataset.icon || ''}" alt=""><span class="tab-label"></span>`;
            tab.querySelector('.tab-label').textContent = file.dataset.label || id;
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

    // Agrandir ⇄ Restaurer (le bouton change d'icône en CSS avec .fullscreen)
    function toggleMaximize(file) {
        file.classList.toggle('fullscreen');
        bringToFront(file);
    }
    new MutationObserver(mutations => mutations.forEach(m => {
        const btn = m.target.querySelector?.(':scope > .windows-bar [data-action="maximize"]');
        if (btn) btn.title = m.target.classList.contains('fullscreen') ? 'Restaurer' : 'Agrandir';
    })).observe(windowsContainer, { attributes: true, attributeFilter: ['class'], subtree: true });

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

    // ---------- SÉLECTION DANS LES FENÊTRES ----------
    // Le panneau de gauche retrouve son texte d'origine quand plus rien n'est sélectionné
    document.querySelectorAll('.side-selection').forEach(p => { p.dataset.default = p.textContent; });
    function clearSelection(scope) {
        scope.querySelectorAll('.folder-item.selected, .techno-item.selected')
            .forEach(el => el.classList.remove('selected'));
        scope.querySelectorAll('.side-selection').forEach(p => { p.textContent = p.dataset.default; });
    }

    // ---------- HISTORIQUE ◀ ▶ (comme l'explorateur Windows) ----------
    // Chaque fenêtre avec une barre d'outils a son historique : une liste
    // d'emplacements { fenêtre, vue }. Quand une adresse fait passer à une
    // autre fenêtre (ex. Technologies → Projets), l'historique la suit :
    // ◀ ramène alors à Technologies.
    // Un emplacement = { kind : le type de fenêtre (projects, techno…), view }.
    // On peut avoir plusieurs fenêtres du même type (deux fenêtres Projets),
    // comme dans Windows : ce sont des copies de la fenêtre d'origine.
    const histories = new Map();
    const hasToolbar = file => !!file.querySelector('.explorer-toolbar');
    const homeView = file => (file.querySelector('.explorer-view') ? 'root' : null);
    const freshHistory = file => ({ stack: [{ kind: file.dataset.kind, view: homeView(file) }], index: 0 });

    const templates = new Map();
    document.querySelectorAll('.file').forEach(file => {
        file.dataset.kind = file.dataset.file;
        templates.set(file.dataset.kind, file);
    });
    const copies = {};

    // Une fenêtre de ce type qui est fermée, ou sinon une nouvelle copie
    function instanceFor(kind) {
        const free = [...document.querySelectorAll(`.file[data-kind="${kind}"].hidden`)][0];
        if (free) return free;
        copies[kind] = (copies[kind] || 1) + 1;
        const copy = templates.get(kind).cloneNode(true);
        copy.dataset.file = `${kind}~${copies[kind]}`;
        copy.className = copy.className.replace(/\b(active|fullscreen)\b/g, '').trim();
        copy.classList.add('hidden');
        copy.removeAttribute('style');
        delete copy.dataset.placed;
        copy.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
        windowsContainer.appendChild(copy);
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
            if (!view) return false;
            file.querySelectorAll('.explorer-view').forEach(v => { v.hidden = v !== view; });
            file.querySelector('.tb-address').value = plainAddress(view.dataset.address);
            file.querySelector('.window-title').textContent = view.dataset.title;
            const tab = getTab(file.dataset.file);
            if (tab) { tab.querySelector(".tab-label").textContent = view.dataset.title; tab.title = view.dataset.title; }
            // On arrive dans un dossier : rien n'est sélectionné
            clearSelection(view);
        }
        updateNavButtons(file);
        return true;
    }

    // Ajoute un emplacement à l'historique (on efface ce qui était "en avant")
    function pushHistory(h, entry) {
        const cur = h.stack[h.index];
        if (cur && cur.kind === entry.kind && cur.view === entry.view) return;
        h.stack = h.stack.slice(0, h.index + 1).concat(entry);
        h.index = h.stack.length - 1;
    }

    function navigate(file, viewId) {
        if (!file || !file.querySelector('.explorer-view')) return;
        if (!histories.has(file)) histories.set(file, freshHistory(file));
        pushHistory(histories.get(file), { kind: file.dataset.kind, view: viewId });
        showView(file, viewId);
    }

    // Va à un emplacement qui peut être d'un autre type de fenêtre :
    // une fenêtre de ce type prend alors la place de l'actuelle, avec son
    // historique (une copie si ce type est déjà ouvert ailleurs).
    // Renvoie la fenêtre affichée.
    function showEntry(file, entry, h) {
        if (entry.kind === file.dataset.kind) {
            showView(file, entry.view);
            return file;
        }
        const target = instanceFor(entry.kind);
        moveTo(file, target);
        histories.set(target, h);
        showView(target, entry.view);
        return target;
    }

    function goHistory(file, step) {
        const h = histories.get(file);
        if (!h || !h.stack[h.index + step]) return;
        h.index += step;
        showEntry(file, h.stack[h.index], h);
    }

    // À la fermeture, la fenêtre revient à son dossier de départ
    windowsContainer.addEventListener('window:close', e => {
        const file = e.target;
        if (!hasToolbar(file)) return;
        histories.set(file, freshHistory(file));
        showView(file, homeView(file));
    }, true);
    document.querySelectorAll('.file').forEach(file => {
        if (!hasToolbar(file)) return;
        histories.set(file, freshHistory(file));
        showView(file, homeView(file));
    });

    // ---------- BARRE D'ADRESSE ----------
    // On peut taper une adresse (C:\Mes Documents\Projets\Cat Invader,
    // …\Technologies, …\Cat Invader\LISEZMOI.txt, ou un lien https://)
    // puis Entrée ou GO : on y va, comme dans l'explorateur Windows.

    // Les polices pixel n'ont pas les lettres accentuées : adresse sans accents
    function plainAddress(text) {
        return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }
    // Clé de comparaison : sans accents, sans majuscules, avec des \
    function addressKey(text) {
        let k = plainAddress(text).toLowerCase().trim()
            .replace(/\//g, '\\').replace(/\s*\\\s*/g, '\\').replace(/\s+/g, ' ').replace(/\\+$/, '');
        if (!/^[a-z]:/.test(k)) k = 'c:\\mes documents\\' + k.replace(/^\\/, '');
        return k;
    }

    // Toutes les adresses connues, construites à partir des fenêtres
    const routes = new Map();
    templates.forEach((file, kind) => {
        const views = file.querySelectorAll('.explorer-view');
        if (views.length) {
            views.forEach(view => {
                routes.set(addressKey(view.dataset.address), { kind, view: view.dataset.view });
                // Les fichiers de ce dossier : …\Cat Invader\LISEZMOI.txt
                view.querySelectorAll('.folder-item').forEach((item, index) => {
                    const name = item.querySelector('.item-label')?.textContent;
                    if (name) routes.set(addressKey(`${view.dataset.address}\\${name}`),
                        { kind, view: view.dataset.view, item: index });
                });
            });
        } else {
            const input = file.querySelector('.tb-address');
            if (input) routes.set(addressKey(input.value), { kind, view: null });
        }
    });

    function goToAddress(file, text) {
        const input = file.querySelector('.tb-address');
        const raw = text.trim();
        if (/^(https?:\/\/|www\.)/i.test(raw)) {
            window.open(/^www\./i.test(raw) ? `https://${raw}` : raw, '_blank', 'noopener');
            return resetAddress(file);
        }
        const route = routes.get(addressKey(raw));
        if (!route) {
            window.Desktop.showDialog?.('Adresse',
                `Impossible de trouver « ${raw} ». Vérifiez l'orthographe et réessayez.`);
            return resetAddress(file);
        }
        // Emplacement à atteindre (pour un fichier : le dossier qui le contient)
        const h = histories.get(file);
        pushHistory(h, { kind: route.kind, view: route.view });
        input.blur();
        const shown = showEntry(file, h.stack[h.index], h);
        if (route.item !== undefined) {
            const items = shown.querySelectorAll(`.explorer-view[data-view="${route.view}"] .folder-item`);
            if (items[route.item]) openItem(items[route.item]);
        }
    }

    // Ouvre "target" à l'endroit où était "from", puis ferme "from"
    // On fait comme si c'était la même fenêtre : même place, même taille,
    // même état plein écran, même position dans la barre des tâches
    function moveTo(from, target) {
        const wasFullscreen = from.classList.contains('fullscreen');
        if (!isSmallScreen()) {
            const r = from.getBoundingClientRect();
            target.style.transform = 'none';
            target.style.left = `${Math.max(0, r.left)}px`;
            target.style.top = `${Math.max(0, r.top)}px`;
            target.style.width = `${r.width}px`;
            target.style.height = `${r.height}px`;
            target.dataset.placed = '1';
            if (wasFullscreen) {
                // Taille d'avant le plein écran, pour quand on le quitte
                target.style.left = from.style.left;
                target.style.top = from.style.top;
                target.style.width = from.style.width;
                target.style.height = from.style.height;
                if (!from.style.left) target.style.transform = '';
            }
        }
        target.classList.toggle('fullscreen', wasFullscreen || isSmallScreen());
        const nextTab = getTab(from.dataset.file)?.nextSibling || null;
        resetAddress(from);
        closeWindow(from);
        openWindow(target.dataset.file);
        const tab = getTab(target.dataset.file);
        if (tab) tabsBar.insertBefore(tab, nextTab);
    }

    function resetAddress(file) {
        const input = file.querySelector('.tb-address');
        const view = file.querySelector('.explorer-view:not([hidden])');
        input.value = plainAddress(view ? view.dataset.address : input.defaultValue);
    }

    windowsContainer.addEventListener('submit', e => {
        const form = e.target.closest('[data-address-form]');
        if (!form) return;
        e.preventDefault();
        goToAddress(form.closest('.file'), form.elements.address.value);
    });
    windowsContainer.addEventListener('keydown', e => {
        if (e.key === 'Escape' && e.target.matches('.tb-address')) {
            resetAddress(e.target.closest('.file'));
            e.target.blur();
        }
    });
    // Un clic dans l'adresse la sélectionne en entier, prête à être remplacée
    windowsContainer.addEventListener('focusin', e => {
        if (e.target.matches('.tb-address')) e.target.select();
    });
    // Cliquer sur GO ne doit pas faire perdre le texte tapé (Safari notamment)
    windowsContainer.addEventListener('mousedown', e => {
        if (e.target.closest('.tb-go') && document.activeElement?.matches('.tb-address')) e.preventDefault();
    });
    // Texte tapé puis abandonné (clic ailleurs) : on remet l'adresse actuelle
    windowsContainer.addEventListener('focusout', e => {
        // (sauf si on vient de cliquer sur GO : l'adresse tapée doit être utilisée)
        if (e.target.matches('.tb-address') && !e.relatedTarget?.matches('.tb-go')) {
            resetAddress(e.target.closest('.file'));
        }
    });
    document.querySelectorAll('.tb-address').forEach(input => {
        input.defaultValue = input.value = plainAddress(input.value);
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
            if (file && !e.target.closest('.techno-item, button, a, input, textarea')) clearSelection(file);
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
    // ◀ ▶ (ou flèches du clavier) pour changer d'image, − 100 % + pour zoomer
    const ZOOMS = [1, 1.5, 2, 3];
    function showShot(viewer, index) {
        const list = viewer.dataset.images.split('|');
        const names = (viewer.dataset.names || '').split('|');
        const i = (index + list.length) % list.length;
        viewer.dataset.index = i;
        viewer.querySelector('.viewer-img').src = list[i];
        viewer.querySelector('.viewer-name').textContent = names[i] || list[i].split('/').pop();
        viewer.querySelector('.viewer-count').textContent = list.length > 1 ? `${i + 1} / ${list.length}` : '';
        setZoom(viewer, 1);
    }
    function setZoom(viewer, zoom) {
        viewer.dataset.zoom = zoom;
        const img = viewer.querySelector('.viewer-img');
        const screen = viewer.querySelector('.viewer-screen');
        viewer.classList.toggle('zoomed', zoom > 1);
        // 100 % = l'image entière dans la fenêtre ; au-delà, on la grossit et on peut défiler
        img.style.width = zoom > 1 ? `${Math.round(screen.clientWidth * zoom)}px` : '';
        viewer.querySelector('.viewer-zoom-level').textContent = `${Math.round(zoom * 100)}%`;
    }
    windowsContainer.addEventListener('click', e => {
        const viewer = e.target.closest('.viewer');
        if (!viewer) return;
        const nav = e.target.closest('[data-action="prev"], [data-action="next"]');
        if (nav) showShot(viewer, Number(viewer.dataset.index) + (nav.dataset.action === 'next' ? 1 : -1));
        const zoomBtn = e.target.closest('[data-zoom]');
        if (zoomBtn && zoomBtn !== viewer) {
            const step = Number(zoomBtn.dataset.zoom);
            const cur = ZOOMS.indexOf(Number(viewer.dataset.zoom));
            setZoom(viewer, step === 0 ? 1 : ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, cur + step))]);
        }
    });
    windowsContainer.addEventListener('keydown', e => {
        const viewer = e.target.closest('.file')?.querySelector('.viewer');
        if (!viewer || viewer.hasAttribute('data-single') || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
        showShot(viewer, Number(viewer.dataset.index) + (e.key === 'ArrowRight' ? 1 : -1));
    });
    // À la fermeture, la visionneuse revient à 100 %
    windowsContainer.addEventListener('window:close', e => {
        const viewer = e.target.querySelector?.('.viewer');
        if (viewer) setZoom(viewer, 1);
    }, true);
    document.querySelectorAll('.viewer').forEach(v => showShot(v, 0));

    // ---------- PARCOURS : une étape à la fois ----------
    function showStep(box, index) {
        const cards = box.querySelectorAll('.parcours-card');
        const i = Math.max(0, Math.min(cards.length - 1, index));
        box.dataset.index = i;
        cards.forEach((c, k) => { c.hidden = k !== i; });
        box.querySelectorAll('.parcours-step').forEach((s, k) => s.classList.toggle('current', k === i));
        box.querySelector('[data-move="-1"]').disabled = i === 0;
        box.querySelector('[data-move="1"]').disabled = i === cards.length - 1;
        box.querySelector('.parcours-count').textContent = `${i + 1} / ${cards.length}`;
    }
    windowsContainer.addEventListener('click', e => {
        const box = e.target.closest('.parcours');
        if (!box) return;
        const move = e.target.closest('[data-move]');
        const step = e.target.closest('[data-step]');
        if (move) showStep(box, Number(box.dataset.index) + Number(move.dataset.move));
        else if (step) showStep(box, Number(step.dataset.step));
    });
    windowsContainer.addEventListener('keydown', e => {
        const box = e.target.closest('.file')?.querySelector('.parcours');
        if (!box || e.target.matches('input, textarea') || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
        e.preventDefault();
        showStep(box, Number(box.dataset.index) + (e.key === 'ArrowRight' ? 1 : -1));
    });
    // À la fermeture, le Parcours revient à la première étape
    windowsContainer.addEventListener('window:close', e => {
        const box = e.target.querySelector?.('.parcours');
        if (box) showStep(box, 0);
    }, true);

    // ---------- MENUS DU BLOC-NOTES ----------
    // Clic sur "Fichier", "Édition", "?" : ouvre la liste ; un clic ailleurs la ferme
    function closeMenus(except) {
        document.querySelectorAll('.menu98.open').forEach(m => { if (m !== except) m.classList.remove('open'); });
    }
    document.addEventListener('click', e => {
        const title = (e.target instanceof Element && e.target.closest('.menu98-title'));
        if (title) {
            const menu = title.parentElement;
            closeMenus(menu);
            menu.classList.toggle('open');
            return;
        }
        // Survoler un autre menu quand l'un est ouvert l'ouvre à sa place (comme Windows)
        const item = e.target instanceof Element && e.target.closest('.menu98-list button');
        closeMenus();
        if (!item) return;
        const page = item.closest('.file').querySelector('.notepad-page');
        switch (item.dataset.np) {
            case 'select': {
                const range = document.createRange();
                range.selectNodeContents(page);
                const sel = window.getSelection();
                sel.removeAllRanges();
                sel.addRange(range);
                break;
            }
            case 'copy': {
                const text = window.getSelection().toString() || page.innerText;
                navigator.clipboard?.writeText(text).catch(() => {});
                break;
            }
            case 'about':
                window.Desktop.showDialog?.('À propos du Bloc-notes',
                    'Bloc-notes pour Portfolio 98. Écrit avec beaucoup de thé et sous la haute surveillance d\'un chat.');
                break;
        }
    });
    document.addEventListener('mouseover', e => {
        const title = (e.target instanceof Element && e.target.closest('.menu98-title'));
        const open = document.querySelector('.menu98.open');
        if (title && open && open !== title.parentElement && open.parentElement === title.parentElement.parentElement) {
            open.classList.remove('open');
            title.parentElement.classList.add('open');
        }
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenus(); });

    // ---------- ALT + F4 : ferme la fenêtre active ----------
    document.addEventListener('keydown', e => {
        if (e.altKey && e.key === 'F4') {
            const active = document.querySelector('.file.active:not(.hidden)');
            if (active) { e.preventDefault(); closeWindow(active); }
        }
    });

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

    // ---------- DÉPLACER LES ICÔNES DU BUREAU ----------
    // Glisser une icône la pose où on veut (comme sous Windows). Les positions
    // sont retenues dans ce navigateur ; "Réorganiser les icônes" (clic droit
    // sur le bureau) les remet en colonnes.
    const grid = document.querySelector('.icon-grid');
    const ICONS_KEY = 'portfolio-icons';
    const homes = [...icons].map(icon => [icon, icon.parentElement]);

    function freeIcons() {
        if (grid.classList.contains('free')) return;
        const g = grid.getBoundingClientRect();
        const pos = [...icons].map(i => { const r = i.getBoundingClientRect(); return [i, r.left - g.left, r.top - g.top]; });
        grid.classList.add('free');
        pos.forEach(([i, l, t]) => { grid.appendChild(i); i.style.left = `${l}px`; i.style.top = `${t}px`; });
    }
    function clampIcons() {
        const g = grid.getBoundingClientRect();
        icons.forEach(i => {
            const l = Math.max(0, Math.min(g.width - i.offsetWidth, parseInt(i.style.left) || 0));
            const t = Math.max(0, Math.min(g.height - i.offsetHeight - 44, parseInt(i.style.top) || 0));
            i.style.left = `${l}px`;
            i.style.top = `${t}px`;
        });
    }
    function saveIcons() {
        try {
            const data = Object.fromEntries([...icons].map(i => [i.dataset.file, [parseInt(i.style.left), parseInt(i.style.top)]]));
            localStorage.setItem(ICONS_KEY, JSON.stringify(data));
        } catch { /* stockage indisponible : tant pis, on ne retient pas */ }
    }
    function arrangeIcons() {
        grid.classList.remove('free');
        homes.forEach(([icon, home]) => { icon.style.left = icon.style.top = ''; home.appendChild(icon); });
        try { localStorage.removeItem(ICONS_KEY); } catch { /* rien */ }
    }
    (function restoreIcons() {
        if (isSmallScreen()) return;
        let saved = null;
        try { saved = JSON.parse(localStorage.getItem(ICONS_KEY)); } catch { /* rien */ }
        if (!saved) return;
        freeIcons();
        icons.forEach(i => {
            const p = saved[i.dataset.file];
            if (p) { i.style.left = `${p[0]}px`; i.style.top = `${p[1]}px`; }
        });
        clampIcons();
    })();

    icons.forEach(icon => icon.addEventListener('mousedown', e => {
        if (e.button !== 0 || isTouch() || isSmallScreen()) return;
        const sx = e.clientX, sy = e.clientY;
        let moving = false, start;
        function onMove(ev) {
            if (!moving) {
                if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5) return; // un simple clic
                moving = true;
                freeIcons();
                start = [parseInt(icon.style.left), parseInt(icon.style.top)];
                icon.classList.add('moving');
                document.body.style.userSelect = 'none';
                clearIconSelection();
                setIconSelected(icon, true);
            }
            icon.style.left = `${start[0] + ev.clientX - sx}px`;
            icon.style.top = `${start[1] + ev.clientY - sy}px`;
        }
        function onUp() {
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseup', onUp);
            if (!moving) return;
            icon.classList.remove('moving');
            document.body.style.userSelect = '';
            clampIcons();
            saveIcons();
        }
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
    }));
    window.addEventListener('resize', () => {
        if (isSmallScreen()) arrangeIcons();
        else if (grid.classList.contains('free')) clampIcons();
    });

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

    // ---------- LE NAVIGATEUR CHANGE DE TAILLE ----------
    // Aucune fenêtre ne doit se retrouver hors de l'écran : on la ramène,
    // et on la rétrécit si elle est devenue plus grande que l'écran.
    function keepInScreen() {
        if (isSmallScreen()) return;
        const maxH = window.innerHeight - 44; // au-dessus de la barre des tâches
        document.querySelectorAll('.file:not(.hidden):not(.fullscreen)').forEach(file => {
            const r = file.getBoundingClientRect();
            if (r.width > window.innerWidth) file.style.width = `${window.innerWidth}px`;
            if (r.height > maxH) file.style.height = `${maxH}px`;
            if (file.style.transform !== 'none') return; // encore centrée : le CSS s'en charge
            const { width: w, height: h } = file.getBoundingClientRect();
            const left = Math.min(Math.max(0, r.left), Math.max(0, window.innerWidth - w));
            const top = Math.min(Math.max(0, r.top), Math.max(0, maxH - h));
            file.style.left = `${left}px`;
            file.style.top = `${top}px`;
        });
    }
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(keepInScreen, 100);
    });

    // ---------- API PARTAGÉE ----------
    window.Desktop = { openWindow, closeWindow, bringToFront, getWindow, arrangeIcons };
    document.dispatchEvent(new Event('desktopReady'));
});

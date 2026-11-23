// ============================================================
//  RÉACTIONS WINDOWS 98
//  Menu Démarrer, clic droit, sélection au lasso, redimensionnement,
//  horloge, jour/nuit, formulaire de contact, boîtes de dialogue.
// ============================================================
document.addEventListener('desktopReady', () => {
    const { openWindow, closeWindow } = window.Desktop;
    const desktop = document.querySelector('main');
    const iconGrid = document.querySelector('.icon-grid');
    const startBtn = document.querySelector('.windows-button');
    const icons = [...document.querySelectorAll('.icon')];

    // ==========================================================
    // 1. BOÎTE DE DIALOGUE (message façon Win98)
    // ==========================================================
    // Disponible aussi pour main.js (ex. : adresse introuvable)
    window.Desktop.showDialog = (title, message) => showDialog(title, message);

    function showDialog(title, message) {
        const overlay = document.createElement('div');
        overlay.className = 'dialog-overlay';
        overlay.innerHTML = `
            <div class="dialog98" role="alertdialog" aria-modal="true" aria-label="${escapeHTML(title)}">
                <div class="windows-bar"><p class="window-title">${escapeHTML(title)}</p></div>
                <div class="dialog-body">
                    <span class="dialog-icon" aria-hidden="true">i</span>
                    <p>${escapeHTML(message)}</p>
                </div>
                <div class="dialog-actions"><button type="button" class="btn98">OK</button></div>
            </div>`;
        const ok = overlay.querySelector('button');
        const close = () => overlay.remove();
        ok.addEventListener('click', close);
        overlay.addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'Enter') close(); });
        document.body.appendChild(overlay);
        ok.focus();
    }

    // ----------------------------------------------------------
    // Fenêtre "Propriétés" d'une techno (double-clic dans Technologies)
    // Les projets qui l'utilisent sont retrouvés dans portfolioConfig.projects
    // ----------------------------------------------------------
    function showTechnoProperties(id) {
        const t = portfolioConfig.technos.find(x => x.id === id);
        if (!t) return;
        const projects = portfolioConfig.projects.filter(p => (p.technos || []).includes(id));
        const used = projects.length
            ? `<ul class="props-projects">${projects.map(p => `
                <li><button type="button" class="props-link" data-project="${p.id}">${escapeHTML(p.name)}</button></li>`).join('')}</ul>`
            : `<p class="props-value">Pas encore de projet dans ce portfolio.</p>`;
        showProperties({
            name: t.label,
            icon: `./assets/images/techno/${t.id}.${t.svg ? 'svg?v=11' : 'png'}`,
            rows: [['Type', t.type], ['Description', t.info]],
            extra: `<p class="props-label">Utilisé dans ${projects.length ? `${projects.length} projet(s) ` : ''}:</p>${used}`
        });
    }

    // Fenêtre "Propriétés" générique, façon Windows 98
    // { name, icon, rows: [[intitulé, valeur]], extra: HTML en plus }
    function showProperties({ name, icon, rows, extra = '' }) {
        const overlay = document.createElement('div');
        overlay.className = 'dialog-overlay';
        overlay.innerHTML = `
            <div class="dialog98 props98" role="dialog" aria-modal="true" aria-label="Propriétés de ${escapeHTML(name)}">
                <div class="windows-bar">
                    <p class="window-title">Propriétés de ${escapeHTML(name)}</p>
                    <div class="bar-buttons">
                        <button type="button" data-close title="Fermer"><img class="bar-button" src="./assets/images/close.png" alt="Fermer"></button>
                    </div>
                </div>
                <div class="props-tabs"><span class="props-tab">Général</span></div>
                <div class="props-panel">
                    <div class="props-head">
                        <img src="${escapeHTML(icon)}" alt="">
                        <p class="props-name">${escapeHTML(name)}</p>
                    </div>
                    <hr class="props-sep">
                    <dl class="props-rows">
                        ${rows.map(([k, v]) => `<dt>${escapeHTML(k)} :</dt><dd>${escapeHTML(v || '')}</dd>`).join('')}
                    </dl>
                    ${extra ? `<hr class="props-sep">${extra}` : ''}
                </div>
                <div class="dialog-actions">
                    <button type="button" class="btn98" data-close>OK</button>
                    <button type="button" class="btn98" data-close>Annuler</button>
                </div>
            </div>`;
        const close = () => overlay.remove();
        overlay.addEventListener('click', e => {
            if (e.target === overlay || e.target.closest('[data-close]')) close();
            const link = e.target.closest('[data-project]');
            if (link) {
                close();
                window.Desktop.openWindow(`projet-${link.dataset.project}`);
            }
        });
        overlay.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
        document.body.appendChild(overlay);
        overlay.querySelector('.dialog-actions [data-close]').focus();
    }

    // Écoute globale : marche aussi dans une 2e fenêtre Technologies
    {
        const isTouch = () => window.matchMedia('(hover: none)').matches;
        const itemOf = e => (e.target instanceof Element ? e.target.closest('.techno-grid .techno-item') : null);
        document.addEventListener('click', e => {
            const item = itemOf(e);
            if (!item) return;
            item.parentElement.querySelectorAll('.techno-item.selected').forEach(i => i.classList.remove('selected'));
            item.classList.add('selected');
            if (isTouch()) showTechnoProperties(item.dataset.techno);
        });
        document.addEventListener('dblclick', e => {
            const item = itemOf(e);
            if (item) showTechnoProperties(item.dataset.techno);
        });
        document.addEventListener('keydown', e => {
            const item = itemOf(e);
            if (item && e.key === 'Enter') showTechnoProperties(item.dataset.techno);
        });
    }

    // ==========================================================
    // 2. MENU DÉMARRER
    // ==========================================================
    const startMenu = document.createElement('nav');
    startMenu.className = 'start-menu hidden';
    startMenu.setAttribute('aria-label', 'Menu Démarrer');

    const allIcons = [...portfolioConfig.iconsLeft, ...portfolioConfig.iconsRight];
    const entries = portfolioConfig.startMenu
        .map(id => allIcons.find(i => i.id === id))
        .filter(Boolean)
        .map(i => `
            <button type="button" class="start-menu-item" data-open="${i.id}">
                <img src="./assets/images/${i.image}" alt=""><span>${escapeHTML(i.label)}</span>
            </button>`).join('');

    startMenu.innerHTML = `
        <div class="start-menu-banner"><span>Portfolio.${new Date().getFullYear()}</span></div>
        <div class="start-menu-list">
            ${entries}
            <div class="start-menu-spacer"></div>
            <div class="start-menu-sep"></div>
            <button type="button" class="start-menu-item" data-quit>
                <span class="quit-icon" aria-hidden="true"></span><span>Quitter</span>
            </button>
        </div>`;
    document.body.appendChild(startMenu);

    function openStart() { startMenu.classList.remove('hidden'); startBtn.classList.add('active'); }
    function closeStart() { startMenu.classList.add('hidden'); startBtn.classList.remove('active'); }

    startBtn.addEventListener('click', e => {
        e.stopPropagation();
        startMenu.classList.contains('hidden') ? openStart() : closeStart();
    });
    startMenu.addEventListener('click', e => {
        const item = e.target.closest('.start-menu-item');
        if (!item) return;
        closeStart();
        if (item.hasAttribute('data-quit')) showShutdown();
        else openWindow(item.dataset.open);
    });
    document.addEventListener('click', e => {
        if (!startMenu.contains(e.target) && !startBtn.contains(e.target)) closeStart();
    });

    // Écran "Quitter"
    let shutScreen = null;
    function showShutdown() {
        if (!shutScreen) {
            shutScreen = document.createElement('div');
            shutScreen.className = 'shutdown-screen';
            shutScreen.innerHTML =
                '<div>Vous pouvez maintenant éteindre<br>votre ordinateur en toute sécurité.' +
                '<br><br><small>(clique pour revenir)</small></div>';
            shutScreen.addEventListener('click', () => shutScreen.classList.add('hidden'));
            document.body.appendChild(shutScreen);
        }
        shutScreen.classList.remove('hidden');
    }

    // ==========================================================
    // 3. JOUR / NUIT
    // ==========================================================
    const THEME_KEY = 'portfolio-theme';
    function readTheme() {
        try { return localStorage.getItem(THEME_KEY); } catch { return null; }
    }
    function saveTheme(value) {
        try { localStorage.setItem(THEME_KEY, value); } catch { /* navigation privée */ }
    }
    function autoTheme() {
        const h = new Date().getHours();
        return (h >= 7 && h < 20) ? 'jour' : 'nuit';
    }
    function applyTheme(theme) {
        document.body.classList.toggle('nuit', theme === 'nuit');
    }
    applyTheme(readTheme() || autoTheme());

    function toggleTheme() {
        const next = document.body.classList.contains('nuit') ? 'jour' : 'nuit';
        applyTheme(next);
        saveTheme(next);
    }

    // ==========================================================
    // 4. HORLOGE + SON (zone de notification)
    // ==========================================================
    const clock = document.querySelector('.tray-clock');
    function tick() {
        const now = new Date();
        clock.textContent = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
        clock.title = now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    }
    tick();
    setInterval(tick, 10000);

    const soundBtn = document.querySelector('.tray-sound');
    soundBtn.addEventListener('click', () => {
        const muted = soundBtn.classList.toggle('muted');
        soundBtn.setAttribute('aria-pressed', String(muted));
        soundBtn.title = muted ? 'Son coupé' : 'Son activé';
    });

    // ==========================================================
    // 5. MENU CONTEXTUEL (clic droit)
    // ==========================================================
    const ctxMenu = document.createElement('div');
    ctxMenu.className = 'context-menu hidden';
    document.body.appendChild(ctxMenu);

    function buildCtx(items) {
        ctxMenu.innerHTML = '';
        items.forEach(it => {
            const el = document.createElement('div');
            if (it.sep) {
                el.className = 'context-sep';
            } else {
                el.className = 'context-item' + (it.disabled ? ' disabled' : '');
                el.textContent = it.label;
                if (!it.disabled) el.addEventListener('click', () => { hideCtx(); it.action(); });
            }
            ctxMenu.appendChild(el);
        });
    }
    function showCtx(x, y) {
        ctxMenu.classList.remove('hidden');
        const w = ctxMenu.offsetWidth, h = ctxMenu.offsetHeight;
        ctxMenu.style.left = Math.min(x, window.innerWidth - w - 2) + 'px';
        ctxMenu.style.top = Math.min(y, window.innerHeight - h - 2) + 'px';
    }
    function hideCtx() { ctxMenu.classList.add('hidden'); }

    document.addEventListener('contextmenu', e => {
        if (e.target.closest('.file, .taskbar, .start-menu, .dialog-overlay')) { hideCtx(); return; }
        e.preventDefault();
        const icon = e.target.closest('.icon');
        const nuit = document.body.classList.contains('nuit');
        buildCtx(icon ? [
            { label: 'Ouvrir', action: () => openWindow(icon.dataset.file) },
            { sep: true },
            { label: 'Propriétés', action: () => showIconProperties(icon) }
        ] : [
            { label: 'Réorganiser les icônes', action: () => window.Desktop.arrangeIcons() },
            { label: 'Actualiser', action: refreshDesktop },
            { label: nuit ? 'Fond d\'écran : jour' : 'Fond d\'écran : nuit', action: toggleTheme },
            { sep: true },
            { label: 'Propriétés', action: showDesktopProperties }
        ]);
        showCtx(e.clientX, e.clientY);
    });
    document.addEventListener('click', hideCtx);
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') { hideCtx(); closeStart(); }
    });

    // Propriétés d'une icône du bureau : de vraies infos… et un petit clin d'œil
    function showIconProperties(icon) {
        const cfg = portfolioConfig;
        const where = ['Emplacement', 'C:\\WINDOWS\\Bureau'];
        const info = {
            projects: [['Type', 'Dossier de fichiers'], ['Contenu', `${cfg.projects.length} projets`], where,
                       ['Remarque', 'Tous faits main. Aucun copier-coller (enfin… presque).']],
            techno: [['Type', 'Dossier de fichiers'], ['Contenu', `${cfg.technos.length} technologies`], where,
                     ['Remarque', 'Attention : ce dossier grossit tout seul.']],
            parcours: [['Type', 'Dossier de fichiers'], ['Contenu', `${cfg.parcours.length} étapes`], where,
                       ['Remarque', 'De la réception au code : un joli changement de poste.']],
            cv: [['Type', 'Image JPEG'], ['Taille', '310 Ko'], where, ['Remarque', 'À imprimer sans modération.']],
            contact: [['Type', 'Raccourci vers la messagerie'], ['Cible', cfg.contact.email], where,
                      ['Remarque', 'Réponse plus rapide qu\'un fax. Promis.']],
            hello_world: [['Type', 'Document texte'], ['Taille', '1 Ko'], where,
                          ['Remarque', 'Le tout premier programme de chaque développeur.']],
            langues: [['Type', 'Document texte'], ['Taille', '1 Ko'], where, ['Remarque', 'Hello ! Bonjour ! (Et miaou.)']],
            'profil-pic': [['Type', 'Image JPEG'], ['Taille', '23 Ko'], where, ['Remarque', 'Photo non retouchée.']]
        }[icon.dataset.file] || [['Type', 'Fichier'], where];
        showProperties({
            name: icon.querySelector('p').textContent,
            icon: icon.querySelector('img').src,
            rows: info
        });
    }

    // Propriétés du bureau (easter egg)
    function showDesktopProperties() {
        showProperties({
            name: 'Système',
            icon: './assets/images/icone-windows.png',
            rows: [
                ['Système', 'Portfolio 98'],
                ['Enregistré au nom de', 'Suzon Robin'],
                ['Processeur', 'Café, double cœur (et un chat)'],
                ['Mémoire', '640 Ko, ça devrait suffire'],
                ['Fond d\'écran', document.body.classList.contains('nuit') ? 'Nuit' : 'Jour'],
                ['Bugs connus', 'Aucun. Ce sont des fonctionnalités.']
            ]
        });
    }

    function refreshDesktop() {
        document.querySelectorAll('.img-wrapper.selected, .icon p.selected')
            .forEach(el => el.classList.remove('selected'));
        iconGrid.style.opacity = '0.3';
        setTimeout(() => { iconGrid.style.opacity = ''; }, 90);
    }

    // ==========================================================
    // 6. RECTANGLE DE SÉLECTION (glisser sur le bureau)
    // ==========================================================
    const selRect = document.createElement('div');
    selRect.className = 'selection-rect';
    document.body.appendChild(selRect);

    let selecting = false, moved = false, preventDeselect = false;
    let selStartX = 0, selStartY = 0;

    desktop.addEventListener('mousedown', e => {
        if (e.button !== 0 || e.target.closest('.icon, .file, .taskbar')) return;
        selecting = true;
        moved = false;
        selStartX = e.clientX;
        selStartY = e.clientY;
    });

    document.addEventListener('mousemove', e => {
        if (!selecting) return;
        moved = true;
        const x = Math.min(e.clientX, selStartX), y = Math.min(e.clientY, selStartY);
        const w = Math.abs(e.clientX - selStartX), h = Math.abs(e.clientY - selStartY);
        Object.assign(selRect.style, { display: 'block', left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });

        icons.forEach(icon => {
            const r = icon.getBoundingClientRect();
            const hit = !(r.left > x + w || r.right < x || r.top > y + h || r.bottom < y);
            icon.querySelector('.img-wrapper').classList.toggle('selected', hit);
            icon.querySelector('p').classList.toggle('selected', hit);
        });
    });

    document.addEventListener('mouseup', () => {
        if (!selecting) return;
        selecting = false;
        selRect.style.display = 'none';
        if (moved) preventDeselect = true; // garde la sélection après le lasso
    });

    // Empêche le clic qui suit le lasso de tout désélectionner
    document.addEventListener('click', e => {
        if (preventDeselect) {
            e.stopImmediatePropagation();
            preventDeselect = false;
        }
    }, true);

    // ==========================================================
    // 7. REDIMENSIONNEMENT DES FENÊTRES
    // ==========================================================
    const DIRS = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];
    const MIN_W = 240, MIN_H = 140;

    document.querySelectorAll('.file').forEach(file => {
        DIRS.forEach(dir => {
            const h = document.createElement('div');
            h.className = 'resize-handle ' + dir;
            h.dataset.dir = dir;
            file.appendChild(h);
        });
    });
    // Écoute globale : marche aussi pour les fenêtres copiées (2e fenêtre Projets…)
    document.addEventListener('mousedown', e => {
        const h = e.target instanceof Element && e.target.closest('.resize-handle');
        if (h) startResize(e, h.closest('.file'), h.dataset.dir);
    });

    function startResize(e, file, dir) {
        if (file.classList.contains('fullscreen') || e.button !== 0) return;
        e.preventDefault();

        const rect = file.getBoundingClientRect();
        Object.assign(file.style, {
            transform: 'none', left: rect.left + 'px', top: rect.top + 'px',
            width: rect.width + 'px', height: rect.height + 'px', maxWidth: 'none', maxHeight: 'none'
        });

        const sx = e.clientX, sy = e.clientY;
        document.body.style.userSelect = 'none';
        document.body.classList.add('dragging');

        function onMove(ev) {
            let w = rect.width, h = rect.height, l = rect.left, t = rect.top;
            const dx = ev.clientX - sx, dy = ev.clientY - sy;
            if (dir.includes('e')) w = Math.max(MIN_W, rect.width + dx);
            if (dir.includes('s')) h = Math.max(MIN_H, rect.height + dy);
            if (dir.includes('w')) { w = Math.max(MIN_W, rect.width - dx); l = rect.left + (rect.width - w); }
            if (dir.includes('n')) { h = Math.max(MIN_H, rect.height - dy); t = rect.top + (rect.height - h); }
            Object.assign(file.style, { width: w + 'px', height: h + 'px', left: l + 'px', top: t + 'px' });
        }
        function onUp() {
            document.body.style.userSelect = '';
            document.body.classList.remove('dragging');
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseup', onUp);
        }
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
    }

    // ==========================================================
    // 8. FORMULAIRE DE CONTACT
    // ==========================================================
    const form = document.querySelector('.contact-form');
    if (form) {
        const contactWindow = form.closest('.file');
        const sendBtn = form.querySelector('.send');

        form.querySelector('.cancel').addEventListener('click', () => {
            form.reset();
            closeWindow(contactWindow);
        });

        form.addEventListener('submit', async e => {
            e.preventDefault();
            const name = form.querySelector('#name').value.trim();
            const email = form.querySelector('#email').value.trim();
            const message = form.querySelector('#message').value.trim();

            if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                showDialog('Contact', 'Merci de remplir ton nom, une adresse e-mail valide et ton message.');
                return;
            }

            const { formspreeId, email: myEmail } = portfolioConfig.contact;

            if (formspreeId) {
                sendBtn.disabled = true;
                sendBtn.textContent = 'Envoi…';
                try {
                    const res = await fetch(`https://formspree.io/f/${encodeURIComponent(formspreeId)}`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                        body: JSON.stringify({ name, email, message })
                    });
                    if (!res.ok) throw new Error(res.status);
                    form.reset();
                    closeWindow(contactWindow);
                    showDialog('Message envoyé', 'Merci ! Ton message a bien été envoyé, je te réponds vite.');
                } catch {
                    showDialog('Erreur', 'Le message n\'a pas pu être envoyé. Réessaie dans un instant.');
                } finally {
                    sendBtn.disabled = false;
                    sendBtn.textContent = 'Envoyer';
                }
            } else if (myEmail) {
                const subject = encodeURIComponent(`Portfolio : message de ${name}`);
                const body = encodeURIComponent(`${message}\n\n${name} (${email})`);
                window.location.href = `mailto:${myEmail}?subject=${subject}&body=${body}`;
            } else {
                showDialog('Contact', 'Le formulaire n\'est pas encore configuré (voir portfolioConfig.contact dans config.js).');
            }
        });
    }
});

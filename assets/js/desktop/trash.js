// ============================================================
//  CORBEILLE
//  Y envoyer : glisser sur la Corbeille (son icône ou sa fenêtre), Suppr,
//  ou clic droit → Supprimer. Ça marche pour les icônes du bureau et
//  pour les fichiers de Mes documents et de Projets (pas pour Program
//  Files, C:, Technologies… : Windows refuse).
//  Dans la Corbeille, comme sous Windows 98 : menu Fichier (Restaurer,
//  Supprimer, Vider la Corbeille), clic droit, bouton « Vider la Corbeille »
//  du panneau de gauche ; double-clic ou glisser vers le bureau = restaurer.
//  Sur téléphone, un appui affiche le menu Restaurer / Supprimer.
//  Rien n'est retenu : en rechargeant la page, tout revient (sauf un
//  raccourci ajouté puis supprimé pour de bon : desktop/shortcuts.js).
//  Le glisser sert aussi à poser un raccourci d'un dossier sur le bureau.
// ============================================================
Portfolio.trash = (() => {
    const { escapeHTML, isTouch, isSmallScreen } = Portfolio.utils;
    const { item } = Portfolio.renderParts;
    const config = portfolioConfig;

    const DRAG_THRESHOLD = 5;
    // Fenêtres dont les fichiers peuvent partir à la Corbeille
    const DELETABLE = ['docs', 'projects'];
    const HINT_EMPTY = 'La Corbeille est vide.';
    const HINT_FULL = 'Sélectionnez un élément pour afficher sa description.';
    // Ce que Windows refuse de jeter
    const KEEP = {
        poste: "Impossible de supprimer Poste de travail : sans lui, plus d'ordinateur (et plus de portfolio).",
        docs: "Impossible de supprimer Mes documents : tout le portfolio est rangé dedans.",
        internet: "Impossible de supprimer Internet : il fait partie de Windows. Si, si.",
        corbeille: 'La Corbeille ne peut pas aller dans la Corbeille. On a essayé, ça fait des nœuds.'
    };

    /**
     * Contenu, dans l'ordre d'arrivée :
     * { key, label, src, type, origin, icon (icône du bureau) | where: { kind, view, label } (fichier) }
     */
    const content = [];
    const bins = () => document.querySelectorAll('.file[data-kind="corbeille"]');
    const count = () => content.length;
    const byKey = key => content.find(e => e.key === key);

    // ============================================================
    //  CE QUI PEUT PARTIR À LA CORBEILLE
    // ============================================================
    const desktopLabel = icon => [...config.desktop.system, ...config.desktop.shortcuts]
        .find(i => i.id === icon.dataset.file)?.label || icon.querySelector('p').textContent;

    function iconEntry(icon) {
        return {
            key: `icon:${icon.dataset.file}`,
            label: desktopLabel(icon),
            src: icon.querySelector('.img-wrapper > img:not(.shortcut-arrow)')?.getAttribute('src') || '',
            // Un raccourci vers un dossier est un dessin, pas une image : on reprend le même
            art: icon.querySelector('.img-wrapper > svg')?.outerHTML || '',
            type: icon.hasAttribute('data-shortcut') ? 'Raccourci' : 'Dossier système',
            shortcut: icon.hasAttribute('data-shortcut'),
            origin: 'Bureau',
            icon
        };
    }

    /** Un fichier (pas un dossier) d'une fenêtre où l'on peut supprimer. */
    const isDeletableFile = el => el.matches('.folder-item')
        && !el.dataset.nav && !el.dataset.go && !el.dataset.restore
        && DELETABLE.includes(el.closest('.file')?.dataset.kind);

    function fileEntry(el) {
        const view = el.closest('.explorer-view');
        const where = { kind: el.closest('.file').dataset.kind, view: view.dataset.view, label: el.querySelector('.item-label').textContent };
        return {
            key: `file:${where.kind}:${where.view}:${where.label}`,
            label: where.label,
            src: el.querySelector('img')?.getAttribute('src') || '',
            type: el.dataset.type || 'Fichier',
            origin: view.dataset.address,
            where
        };
    }

    /** Le fichier dans chaque fenêtre de ce type (l'originale et ses copies). */
    const fileCopies = ({ kind, view, label }) =>
        [...document.querySelectorAll(`.file[data-kind="${kind}"] .explorer-view[data-view="${view}"] .folder-item`)]
            .filter(el => el.querySelector('.item-label').textContent === label);

    function setHidden(entry, hidden) {
        if (entry.icon) return hidden ? Portfolio.icons.hide(entry.icon) : null;
        fileCopies(entry.where).forEach(el => { el.classList.toggle('in-trash', hidden); el.classList.remove('selected'); });
    }

    // ============================================================
    //  AFFICHAGE DE LA CORBEILLE
    // ============================================================
    function render() {
        // Un raccourci garde sa petite flèche, comme sur le bureau
        const arrow = '<img class="shortcut-arrow" src="./assets/images/raccourci.svg" alt="">';
        const html = content.map(e => item({
            className: 'folder-item file-item',
            attrs: `data-restore="${escapeHTML(e.key)}" data-type="${escapeHTML(`${e.type} (emplacement d'origine : ${e.origin})`)}"`,
            icon: `<span class="item-shortcut">${e.art || `<img class="file-icon" src="${escapeHTML(e.src)}" alt="">`}${e.shortcut ? arrow : ''}</span>`,
            label: e.label
        })).join('');
        bins().forEach(file => {
            const view = file.querySelector('.explorer-view[data-view="root"]');
            view.querySelector('.explorer-main').innerHTML = html;
            view.querySelector('.side-selection').dataset.default = count() ? HINT_FULL : HINT_EMPTY;
            Portfolio.explorer.clearSelection(file); // panneau de gauche et barre d'état
            syncButtons(file);
        });
        // Les autres dossiers ouverts : barre d'état à jour
        DELETABLE.forEach(kind => document.querySelectorAll(`.file[data-kind="${kind}"]`).forEach(f => Portfolio.explorer.refresh(f)));
    }

    const selectedKeys = file => [...file.querySelectorAll('.folder-item.selected[data-restore]')].map(el => el.dataset.restore);

    /** Menu Fichier : Restaurer / Supprimer grisés sans sélection, Vider la Corbeille quand elle est vide. */
    function syncButtons(file) {
        const selected = selectedKeys(file).length;
        file.querySelectorAll('[data-cmd="trash-restore"], [data-cmd="trash-delete"]').forEach(b => { b.disabled = !selected; });
        file.querySelectorAll('[data-cmd="trash-empty"]').forEach(b => { b.disabled = !count(); });
        file.querySelectorAll('button[data-trash="empty"]').forEach(b => { b.disabled = !count(); });
    }

    // ============================================================
    //  ACTIONS
    // ============================================================
    /** Envoie à la Corbeille des icônes du bureau et/ou des fichiers de dossiers. */
    function put(targets) {
        const list = [].concat(targets).filter(Boolean);
        const refused = list.find(t => t.matches('.icon') && KEEP[t.dataset.file]);
        if (refused && list.length === 1) {
            return Portfolio.dialogs.message('Erreur lors de la suppression', KEEP[refused.dataset.file], { icon: 'error' });
        }
        list.forEach(t => {
            if (t.matches('.icon') && KEEP[t.dataset.file]) return;
            if (!t.matches('.icon') && !isDeletableFile(t)) return;
            const entry = t.matches('.icon') ? iconEntry(t) : fileEntry(t);
            if (byKey(entry.key)) return;
            setHidden(entry, true);
            content.push(entry);
        });
        render();
    }

    /** Remet des éléments à leur place (`at` : point du bureau où une icône a été lâchée). */
    function restore(keys, at) {
        content.filter(e => !keys || keys.includes(e.key)).forEach(e => {
            content.splice(content.indexOf(e), 1);
            if (e.icon) Portfolio.icons.show(e.icon, at);
            else setHidden(e, false);
        });
        render();
    }

    async function confirmDelete(entries) {
        const text = entries.length === 1
            ? `Voulez-vous vraiment supprimer « ${entries[0].label} » ?`
            : `Voulez-vous vraiment supprimer ces ${entries.length} éléments ?`;
        return await Portfolio.dialogs.box({
            title: 'Confirmation de la suppression', icon: 'question', text,
            buttons: [{ label: 'Oui', value: 'yes', isDefault: true }, { label: 'Non' }]
        }) === 'yes';
    }

    /** Supprime pour de bon (jusqu'au prochain chargement de la page). */
    async function destroy(keys) {
        const entries = content.filter(e => !keys || keys.includes(e.key));
        if (!entries.length || !await confirmDelete(entries)) return;
        entries.forEach(e => {
            content.splice(content.indexOf(e), 1);
            if (e.icon?.dataset.target) Portfolio.shortcuts.forget(e.icon); // raccourci ajouté : ne revient plus
        });
        render();
    }

    const empty = () => destroy();

    // ============================================================
    //  GLISSER UN FICHIER (d'un dossier vers la Corbeille,
    //  ou de la Corbeille vers le bureau)
    // ============================================================
    function startDrag(e, el) {
        const fromBin = !!el.dataset.restore;
        const sx = e.clientX, sy = e.clientY;
        let ghost = null, group = [];

        function onMove(ev) {
            if (ev.buttons === 0) return finish(null);
            if (!ghost) {
                if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < DRAG_THRESHOLD) return;
                // Élément déjà sélectionné : il emmène toute la sélection du dossier
                const scope = el.closest('.explorer-view');
                group = el.classList.contains('selected') ? [...scope.querySelectorAll('.folder-item.selected')] : [el];
                if (!fromBin) group = group.filter(g => isDeletableFile(g) || Portfolio.shortcuts.canLink(g));
                ghost = el.cloneNode(true);
                ghost.classList.add('drag-ghost');
                ghost.classList.remove('selected');
                if (group.length > 1) ghost.dataset.count = group.length;
                document.body.appendChild(ghost);
                document.body.style.userSelect = 'none';
            }
            const r = ghost.getBoundingClientRect();
            ghost.style.left = `${ev.clientX - r.width / 2}px`;
            ghost.style.top = `${ev.clientY - r.height / 2}px`;
            if (!fromBin) Portfolio.icons.highlightBin(ev.clientX, ev.clientY);
        }
        const onUp = ev => finish(ev);
        const onKey = ev => { if (ev.key === 'Escape') finish(null); };

        function finish(drop) {
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseup', onUp);
            document.removeEventListener('keydown', onKey);
            if (!ghost) return;
            ghost.remove();
            ghost = null;
            document.body.style.userSelect = '';
            Portfolio.icons.highlightBin(-1, -1);
            const target = drop && Portfolio.icons.dropTarget(drop.clientX, drop.clientY);
            const at = drop && { x: drop.clientX, y: drop.clientY };
            if (fromBin && target === 'desktop') restore(group.map(g => g.dataset.restore), at);
            else if (!fromBin && target === 'trash') put(group);
            // D'un dossier vers le bureau : un raccourci (l'original reste dans le dossier)
            else if (!fromBin && target === 'desktop') group.forEach(g => Portfolio.shortcuts.add(g, at));
        }
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
        document.addEventListener('keydown', onKey);
    }

    // ============================================================
    //  INITIALISATION
    // ============================================================
    function init() {
        const container = document.getElementById('windows-container');

        // Bouton « Vider la Corbeille » du panneau de gauche
        container.addEventListener('click', e => {
            if (e.target.closest('button[data-trash="empty"]')) empty();
        });
        // Menu Fichier de la Corbeille
        const { on } = Portfolio.menubar;
        on('trash-restore', (it, file) => restore(selectedKeys(file)));
        on('trash-delete', (it, file) => destroy(selectedKeys(file)));
        on('trash-empty', () => empty());
        bins().forEach(syncButtons); // au départ : Corbeille vide, tout est grisé
        // La sélection a changé (clic, lasso, clavier) : boutons à jour
        container.addEventListener('explorer:selection', e => {
            if (e.target.matches('.file[data-kind="corbeille"]')) syncButtons(e.target);
        });

        container.addEventListener('mousedown', e => {
            if (e.button !== 0 || isTouch() || isSmallScreen()) return;
            const el = e.target.closest('.folder-item');
            if (el && (el.dataset.restore || isDeletableFile(el) || Portfolio.shortcuts.canLink(el))) startDrag(e, el);
        });

        // Suppr : dans un dossier, à la Corbeille ; dans la Corbeille, pour de bon
        // (dans la fenêtre au premier plan, même si rien n'a le focus, après un lasso par exemple)
        document.addEventListener('keydown', e => {
            if (e.key !== 'Delete' || e.target.closest('input, textarea, .icon')) return;
            const file = e.target.closest('.file') || document.querySelector('.file.active:not(.hidden)');
            if (!file) return;
            const selected = [...file.querySelectorAll('.explorer-view:not([hidden]) .folder-item.selected')];
            if (file.dataset.kind === 'corbeille') destroy(selectedKeys(file));
            else if (selected.some(isDeletableFile)) put(selected);
        });
    }

    return { init, put, restore, destroy, empty, count, isDeletableFile };
})();

// ============================================================
//  TECHNOLOGIES : fenêtre « Propriétés »
//  (double-clic, Entrée, ou simple tap sur écran tactile)
//  Les projets qui utilisent la techno, et quand elle a été apprise
//  (historique des versions), sont retrouvés dans la config.
// ============================================================
Portfolio.techno = (() => {
    const { escapeHTML, pixel, isTouch, closest, gesture } = Portfolio.utils;

    /** « décembre 2025, Pong » : la plus ancienne version qui l'a apportée. */
    function learned(id) {
        const v = [...portfolioConfig.versions].reverse().find(v => (v.technos || []).includes(id));
        return v ? `${v.date}, ${v.titre}` : null;
    }

    /**
     * Panneau de gauche de la fenêtre Technologies, comme l'explorateur de
     * Windows 98 : un aperçu de la techno sélectionnée (le détail, date et
     * projets, est dans ses Propriétés), sinon le texte d'accueil.
     */
    function describe(panel, selected) {
        panel.dataset.default ??= panel.innerHTML;
        const t = selected.length === 1 && Portfolio.render.technoById(selected[0].dataset.techno);
        if (!t) {
            panel.innerHTML = selected.length > 1
                ? `<p class="side-title">Technologies</p><p class="side-text">${selected.length} objets sélectionnés.</p>`
                : panel.dataset.default;
            return;
        }
        panel.innerHTML = `
            <img class="side-logo" src="${Portfolio.render.technoSrc(t)}" alt="">
            <p class="side-title">${pixel(t.label)}</p>
            <p class="side-text side-type">${escapeHTML(t.type)}</p>
            <hr class="side-rule">
            <p class="side-text">${escapeHTML(t.info)}</p>
            <p class="side-text side-hint">${gesture('Double-clique pour voir ses propriétés.')}</p>`;
    }

    function showProperties(id) {
        const t = Portfolio.render.technoById(id);
        if (!t) return;
        const since = learned(id);
        const projects = portfolioConfig.projects.filter(p => (p.technos || []).includes(id));
        const used = projects.length
            ? `<ul class="props-projects">${projects.map(p =>
                `<li><button type="button" class="props-link" data-project="${p.id}">${escapeHTML(p.name)}</button></li>`).join('')}</ul>`
            : '<p class="props-value">Pas encore de projet dans ce portfolio.</p>';

        Portfolio.dialogs.properties({
            name: t.label,
            icon: Portfolio.render.technoSrc(t),
            rows: [['Type', t.type], ['Description', t.info], ...(since ? [['Apprise', since]] : [])],
            extra: `<p class="props-label">Utilisé dans ${projects.length ? `${projects.length} projet(s) ` : ''}:</p>${used}`,
            onClick(e, close) {
                const link = e.target.closest('[data-project]');
                if (!link) return;
                close();
                Portfolio.explorer.openProject(link.dataset.project);
            }
        });
    }

    function init() {
        // Écoute globale : marche aussi dans une 2e fenêtre Technologies
        const itemOf = e => closest(e.target, '.techno-grid .techno-item');

        // (la sélection elle-même est gérée par desktop/explorer.js)
        document.addEventListener('click', e => {
            const item = itemOf(e);
            if (item && isTouch()) showProperties(item.dataset.techno);
        });
        document.addEventListener('dblclick', e => {
            const item = itemOf(e);
            if (item) showProperties(item.dataset.techno);
        });
        document.addEventListener('keydown', e => {
            const item = itemOf(e);
            if (item && e.key === 'Enter') showProperties(item.dataset.techno);
        });
    }

    return { init, describe };
})();

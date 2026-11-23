// ============================================================
//  TECHNOLOGIES : sélection et fenêtre « Propriétés »
//  (double-clic, Entrée, ou simple tap sur écran tactile)
//  Les projets qui utilisent la techno sont retrouvés dans la config.
// ============================================================
Portfolio.techno = (() => {
    const { escapeHTML, isTouch, closest } = Portfolio.utils;

    function showProperties(id) {
        const t = Portfolio.render.technoById(id);
        if (!t) return;
        const projects = portfolioConfig.projects.filter(p => (p.technos || []).includes(id));
        const used = projects.length
            ? `<ul class="props-projects">${projects.map(p =>
                `<li><button type="button" class="props-link" data-project="${p.id}">${escapeHTML(p.name)}</button></li>`).join('')}</ul>`
            : '<p class="props-value">Pas encore de projet dans ce portfolio.</p>';

        Portfolio.dialogs.properties({
            name: t.label,
            icon: Portfolio.render.technoSrc(t),
            rows: [['Type', t.type], ['Description', t.info]],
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

        document.addEventListener('click', e => {
            const item = itemOf(e);
            if (!item) return;
            item.parentElement.querySelectorAll('.techno-item.selected').forEach(i => i.classList.remove('selected'));
            item.classList.add('selected');
            if (isTouch()) showProperties(item.dataset.techno);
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

    return { init };
})();

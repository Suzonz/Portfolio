// ============================================================
//  VISIONNEUSE D'IMAGES (CV, photo, captures des projets)
//  ◀ ▶ ou flèches du clavier pour changer d'image ; zoom − 100 % +.
// ============================================================
Portfolio.viewer = (() => {
    const { plain } = Portfolio.utils;
    const SCALES = [1, 1.5, 2, 3];

    /** Affiche l'image n° `index` (en boucle) et revient à 100 %. */
    function show(viewer, index) {
        const list = viewer.dataset.images.split('|');
        const names = viewer.dataset.names.split('|');
        const i = (index + list.length) % list.length;
        viewer.dataset.index = i;
        viewer.querySelector('.viewer-img').src = list[i];
        viewer.querySelector('.viewer-name').textContent = plain(names[i]);
        viewer.querySelector('.viewer-count').textContent = list.length > 1 ? `${i + 1} / ${list.length}` : '';
        setScale(viewer, 1);
    }

    /**
     * 100 % = l'image entière dans la fenêtre. Au-delà, on part de la taille
     * réellement affichée à 100 % (mesurée avant le zoom, sans barres de
     * défilement) : 150 % = 1,5 fois cette taille.
     */
    function setScale(viewer, scale) {
        const img = viewer.querySelector('.viewer-img');
        const screen = viewer.querySelector('.viewer-screen');
        if (!viewer.classList.contains('zoomed')) {
            const { naturalWidth: nw, naturalHeight: nh } = img;
            viewer.dataset.fit = nw && nh
                ? Math.min(screen.clientWidth / nw, screen.clientHeight / nh, 1) * nw
                : screen.clientWidth;
        }
        viewer.dataset.scale = scale;
        viewer.classList.toggle('zoomed', scale > 1);
        img.style.width = scale > 1 ? `${Math.round(Number(viewer.dataset.fit) * scale)}px` : '';
        viewer.querySelector('.viewer-zoom-level').textContent = `${Math.round(scale * 100)}%`;
    }

    /** -1 / +1 : cran de zoom précédent / suivant ; 0 : retour à 100 %. */
    function zoom(viewer, direction) {
        if (direction === 0) return setScale(viewer, 1);
        const current = SCALES.indexOf(Number(viewer.dataset.scale));
        setScale(viewer, SCALES[Math.max(0, Math.min(SCALES.length - 1, current + direction))]);
    }

    function init() {
        const container = document.getElementById('windows-container');

        container.addEventListener('click', e => {
            const viewer = e.target.closest('.viewer');
            if (!viewer) return;
            const nav = e.target.closest('.viewer-nav');
            if (nav) show(viewer, Number(viewer.dataset.index) + Number(nav.dataset.step));
            const zoomBtn = e.target.closest('.viewer-zoom [data-zoom]');
            if (zoomBtn) zoom(viewer, Number(zoomBtn.dataset.zoom));
        });

        container.addEventListener('keydown', e => {
            const viewer = e.target.closest('.file')?.querySelector('.viewer');
            if (!viewer || viewer.hasAttribute('data-single') || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
            show(viewer, Number(viewer.dataset.index) + (e.key === 'ArrowRight' ? 1 : -1));
        });

        // À la fermeture, retour à 100 %
        container.addEventListener('window:close', e => {
            const viewer = e.target.querySelector('.viewer');
            if (viewer) setScale(viewer, 1);
        }, true);

        document.querySelectorAll('.viewer').forEach(v => show(v, 0));
    }

    return { init, show };
})();

// ============================================================
//  VISIONNEUSE D'IMAGES (CV, photo, captures des projets)
//  ◀ ▶ ou flèches du clavier pour changer d'image ; zoom − 100 % +.
// ============================================================
Portfolio.viewer = (() => {
    const { plain } = Portfolio.utils;
    const SCALES = [1, 1.5, 2, 3];
    const PAGE_MARGIN = 12; // px de fond gris autour d'une feuille (même valeur dans viewer.css)

    /** Affiche l'image n° `index` (en boucle) et revient à 100 %. */
    function show(viewer, index) {
        const list = viewer.dataset.images.split('|');
        const names = viewer.dataset.names.split('|');
        const i = (index + list.length) % list.length;
        viewer.dataset.index = i;
        const img = viewer.querySelector('.viewer-img');
        if (img.getAttribute('src') !== list[i]) img.src = list[i];
        viewer.querySelector('.viewer-name').textContent = plain(names[i]);
        viewer.querySelector('.viewer-count').textContent = list.length > 1 ? `${i + 1} / ${list.length}` : '';
        setScale(viewer, 1);
    }

    /** Taille réelle de ce qu'on affiche : l'image, ou la feuille (page web du CV). */
    function naturalSize(viewer, img) {
        const { pageWidth, pageHeight } = viewer.dataset;
        return pageWidth ? [Number(pageWidth), Number(pageHeight)] : [img.naturalWidth, img.naturalHeight];
    }

    /**
     * 100 % = l'image entière dans la fenêtre. Au-delà, on part de cette
     * taille : 150 % = 1,5 fois. La taille est posée en pixels ; tant que la
     * fenêtre est cachée, on ne peut pas la mesurer : l'image garde sa
     * taille naturelle. Une feuille (iframe) est réduite avec un zoom CSS,
     * pour que sa mise en page reste celle d'une page A4.
     */
    function setScale(viewer, scale) {
        const img = viewer.querySelector('.viewer-img');
        const screen = viewer.querySelector('.viewer-screen');
        const [nw, nh] = naturalSize(viewer, img);
        // Une feuille garde une marge grise tout autour (voir viewer.css)
        const margin = viewer.dataset.pageWidth ? 2 * PAGE_MARGIN : 0;
        const w = screen.clientWidth - margin, h = screen.clientHeight - margin;
        if (scale === 1) {
            viewer.dataset.fit = nw && nh && w > 0
                // (téléphone couché : une feuille prend la largeur et on la fait défiler)
                ? Math.min(w / nw, margin && h < 250 ? 1 : h / nh, 1) * nw
                : '';
        }
        viewer.dataset.scale = scale;
        viewer.classList.toggle('zoomed', scale > 1);
        const width = Math.floor(Number(viewer.dataset.fit) * scale) || nw;
        if (viewer.dataset.pageWidth) {
            const ratio = width / nw;
            img.style.transform = `scale(${ratio})`;
            const page = viewer.querySelector('.viewer-page');
            page.style.width = `${width}px`;
            page.style.height = `${Math.floor(nh * ratio)}px`;
        } else {
            img.style.width = viewer.dataset.fit ? `${width}px` : '';
        }
        viewer.querySelector('.viewer-zoom-level').textContent = `${Math.round(scale * 100)}%`;
    }

    /** À 100 %, l'image suit la taille de la fenêtre (ouverture, agrandir, redimensionner). */
    function refit(viewer) {
        if (Number(viewer.dataset.scale) === 1) setScale(viewer, 1);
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

        const resized = new ResizeObserver(entries => entries.forEach(en => refit(en.target.closest('.viewer'))));
        document.querySelectorAll('.viewer').forEach(v => {
            v.querySelector('.viewer-img').addEventListener('load', () => refit(v));
            resized.observe(v.querySelector('.viewer-screen'));
            show(v, 0);
        });
    }

    return { init, show };
})();

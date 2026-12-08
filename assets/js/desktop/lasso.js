// ============================================================
//  LASSO DU BUREAU
//  Glisser sur le fond du bureau trace un rectangle : les icônes
//  qu'il touche sont sélectionnées (comme sous Windows 98).
//  init(icons) : icons = { shown, setSelected } de Portfolio.icons
// ============================================================
Portfolio.lasso = (() => {
    function init({ shown, setSelected }) {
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
            shown().forEach(icon => {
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

    return { init };
})();

// ============================================================
//  MISES À JOUR : une page à la fois
//  Page 1 : l'explication ; puis une version par page, dans l'ordre
//  chronologique. ◀ ▶ (boutons ou flèches du clavier) changent de page,
//  « 3 / 8 » indique où l'on en est. On rouvre toujours sur la page 1.
// ============================================================
Portfolio.updates = (() => {
    const { closest } = Portfolio.utils;

    function show(root, index) {
        const versions = root.querySelectorAll('[data-version]');
        const i = Math.max(0, Math.min(versions.length - 1, index));
        root.dataset.index = i;
        versions.forEach((v, n) => { v.hidden = n !== i; });
        root.querySelector('.updates-count').textContent = `${i + 1} / ${versions.length}`;
        root.querySelector('[data-step="-1"]').disabled = i === 0;
        root.querySelector('[data-step="1"]').disabled = i === versions.length - 1;
        root.querySelector('.updates-page').scrollTop = 0;
    }

    const move = (root, step) => show(root, Number(root.dataset.index) + step);

    function init() {
        document.querySelectorAll('.updates98').forEach(root => show(root, Number(root.dataset.index)));

        document.addEventListener('click', e => {
            const btn = closest(e.target, '.updates98 [data-step]');
            if (btn) move(btn.closest('.updates98'), Number(btn.dataset.step));
        });
        document.addEventListener('keydown', e => {
            const root = closest(e.target, '.updates98');
            if (!root || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
            e.preventDefault();
            move(root, e.key === 'ArrowLeft' ? -1 : 1);
        });
        // Fenêtre fermée : à la prochaine ouverture, on repart de la page 1
        document.addEventListener('window:close', e => {
            const root = e.target.querySelector?.('.updates98');
            if (root) show(root, 0);
        }, true);
    }

    return { init };
})();

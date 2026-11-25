// ============================================================
//  BARRES DE MENUS DES FENÊTRES (Fichier, Édition, Affichage…)
//  Un clic ouvre un menu ; survoler un autre titre l'ouvre à sa place
//  (comme sous Windows) ; un clic ailleurs ou Échap les referme.
//
//  Chaque élément de menu porte :
//   - data-action : action de fenêtre (close, back, refresh…), gérée par
//     desktop/windows.js et desktop/navigation.js ;
//   - ou data-cmd : commande enregistrée ici par un module avec on().
// ============================================================
Portfolio.menubar = (() => {
    const { closest } = Portfolio.utils;
    const commands = new Map();

    /** Enregistre une commande : handler(élément de menu, fenêtre). */
    const on = (cmd, handler) => commands.set(cmd, handler);

    function closeMenus(except) {
        document.querySelectorAll('.menu98.open').forEach(m => { if (m !== except) m.classList.remove('open'); });
    }

    function init() {
        document.addEventListener('click', e => {
            const title = closest(e.target, '.menu98-title');
            if (title) {
                closeMenus(title.parentElement);
                title.parentElement.classList.toggle('open');
                return;
            }
            const item = closest(e.target, '.menu98-list button');
            closeMenus();
            if (item?.dataset.cmd) commands.get(item.dataset.cmd)?.(item, item.closest('.file'));
        });

        document.addEventListener('mouseover', e => {
            const title = closest(e.target, '.menu98-title');
            const open = document.querySelector('.menu98.open');
            if (title && open && open !== title.parentElement && open.parentElement === title.parentElement.parentElement) {
                open.classList.remove('open');
                title.parentElement.classList.add('open');
            }
        });

        // Un menu ouvert se ferme dès qu'on appuie ailleurs (même sur le bureau)
        document.addEventListener('mousedown', e => {
            if (!closest(e.target, '.menu98')) closeMenus();
        }, true);
        document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenus(); });
    }

    return { init, on };
})();

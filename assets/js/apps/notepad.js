// ============================================================
//  BLOC-NOTES : menus Fichier / Édition / ?
//  Un clic ouvre un menu ; survoler un autre titre l'ouvre à sa place
//  (comme sous Windows) ; un clic ailleurs ou Échap les referme.
//  « Fichier > Fermer » utilise data-action="close" (desktop/windows.js).
// ============================================================
Portfolio.notepad = (() => {
    const { closest } = Portfolio.utils;

    function closeMenus(except) {
        document.querySelectorAll('.menu98.open').forEach(m => { if (m !== except) m.classList.remove('open'); });
    }

    function selectAll(page) {
        const range = document.createRange();
        range.selectNodeContents(page);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
    }

    function copy(page) {
        const text = window.getSelection().toString() || page.innerText;
        navigator.clipboard?.writeText(text).catch(() => { /* copie refusée : rien à faire */ });
    }

    function runCommand(item) {
        const page = item.closest('.file').querySelector('.notepad-page');
        switch (item.dataset.np) {
            case 'select': return selectAll(page);
            case 'copy': return copy(page);
            case 'about':
                return Portfolio.dialogs.message('À propos du Bloc-notes',
                    "Bloc-notes pour Portfolio 98. Écrit avec beaucoup de thé et sous la haute surveillance d'un chat.");
        }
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
            if (item) runCommand(item);
        });

        document.addEventListener('mouseover', e => {
            const title = closest(e.target, '.menu98-title');
            const open = document.querySelector('.menu98.open');
            if (title && open && open !== title.parentElement && open.parentElement === title.parentElement.parentElement) {
                open.classList.remove('open');
                title.parentElement.classList.add('open');
            }
        });

        document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenus(); });
    }

    return { init };
})();

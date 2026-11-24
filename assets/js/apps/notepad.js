// ============================================================
//  BLOC-NOTES : commandes des menus Édition et ?
//  (« Fichier > Fermer » est une action de fenêtre : desktop/windows.js ;
//  l'ouverture des menus : shell/menubar.js)
// ============================================================
Portfolio.notepad = (() => {
    const pageOf = file => file.querySelector('.notepad-page');

    function selectAll(file) {
        const range = document.createRange();
        range.selectNodeContents(pageOf(file));
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
    }

    function copy(file) {
        const text = window.getSelection().toString() || pageOf(file).innerText;
        navigator.clipboard?.writeText(text).catch(() => { /* copie refusée : rien à faire */ });
    }

    function init() {
        const { on } = Portfolio.menubar;
        on('notepad-select', (item, file) => selectAll(file));
        on('notepad-copy', (item, file) => copy(file));
        on('notepad-about', () => Portfolio.dialogs.message('À propos du Bloc-notes',
            "Bloc-notes pour Portfolio 98. Écrit avec beaucoup de thé et sous la haute surveillance d'un chat."));
    }

    return { init };
})();

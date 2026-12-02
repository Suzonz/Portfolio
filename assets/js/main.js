// ============================================================
//  DÉMARRAGE DU PORTFOLIO
//  1. construit le bureau à partir de data/ (config, projets, technos, historique)
//  2. branche chaque module, dans l'ordre où ils dépendent les uns des autres
// ============================================================
(() => {
    function start() {
        Portfolio.render.renderDesktop();
        Portfolio.labels.init();      // cadres des noms sur deux lignes, ajustés au texte

        Portfolio.tray.init();        // thème jour / nuit avant tout affichage
        Portfolio.sound.init();
        Portfolio.menubar.init();     // menus Fichier / Édition… (avant les modules qui y ajoutent leurs commandes)
        Portfolio.windows.init();     // fenêtres, onglets, déplacement
        Portfolio.explorer.init();    // dossiers, historique, adresse
        Portfolio.icons.init();       // icônes du bureau
        Portfolio.shortcuts.init();   // raccourcis glissés depuis un dossier (visites précédentes)
        Portfolio.trash.init();       // Corbeille
        Portfolio.viewer.init();
        Portfolio.notepad.init();
        Portfolio.wizard.init();
        Portfolio.techno.init();
        Portfolio.updates.init();
        Portfolio.contact.init();
        Portfolio.browser.init();
        Portfolio.startMenu.init();
        Portfolio.contextMenu.init();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})();

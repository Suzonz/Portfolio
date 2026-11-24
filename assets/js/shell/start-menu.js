// ============================================================
//  MENU DÉMARRER (+ boîte « Arrêt de Windows » et écran d'arrêt)
//  Comme sous Windows 98 : pendant que le menu est ouvert, plus aucune
//  fenêtre n'est active ; n'importe quel clic ailleurs le ferme.
// ============================================================
Portfolio.startMenu = (() => {
    const { escapeHTML, pixel } = Portfolio.utils;
    let menu, button, shutdownScreen;

    const isOpen = () => !menu.classList.contains('hidden');

    function open() {
        menu.classList.remove('hidden');
        button.classList.add('active');
        document.body.classList.add('start-open');
    }
    function close() {
        menu.classList.add('hidden');
        button.classList.remove('active');
        document.body.classList.remove('start-open');
    }

    // ---------- Quitter ----------
    function showScreen(html, { onClick } = {}) {
        if (!shutdownScreen) {
            shutdownScreen = document.createElement('div');
            shutdownScreen.className = 'shutdown-screen hidden';
            document.body.appendChild(shutdownScreen);
        }
        shutdownScreen.innerHTML = `<div>${html}</div>`;
        shutdownScreen.onclick = onClick || null;
        shutdownScreen.classList.remove('hidden');
    }

    function shutdown() {
        Portfolio.sound.play('shutdown');
        showScreen(pixel("Patientez pendant l'arrêt de votre ordinateur..."));
        setTimeout(() => showScreen(
            `${pixel('Vous pouvez maintenant éteindre')}<br>${pixel('votre ordinateur en toute sécurité.')}<br><br><small>(clique pour revenir)</small>`,
            { onClick: () => shutdownScreen.classList.add('hidden') }
        ), 1800);
    }

    function restart() {
        Portfolio.sound.play('shutdown');
        showScreen(pixel('Redémarrage en cours...'));
        setTimeout(() => window.location.reload(), 1500);
    }

    /** La boîte « Arrêt de Windows » : que voulez-vous faire ? */
    async function askShutdown() {
        let choice = 'shutdown';
        const option = (value, label, checked) => `
            <label class="radio98"><input type="radio" name="shutdown-choice" value="${value}" ${checked ? 'checked' : ''}>${escapeHTML(label)}</label>`;
        const answer = await Portfolio.dialogs.box({
            title: 'Arrêt de Windows',
            icon: 'question',
            html: `<p>Que voulez-vous faire ?</p>
                ${option('shutdown', "Arrêter l'ordinateur", true)}
                ${option('restart', "Redémarrer l'ordinateur")}`,
            buttons: [{ label: 'OK', value: 'ok', isDefault: true }, { label: 'Annuler' }],
            onClick: e => { if (e.target.name === 'shutdown-choice') choice = e.target.value; }
        });
        if (answer !== 'ok') return;
        if (choice === 'restart') restart();
        else shutdown();
    }

    function build() {
        const icons = [...portfolioConfig.iconsLeft, ...portfolioConfig.iconsRight];
        // Comme sous Windows, le menu n'affiche pas les extensions (.exe…)
        const entries = portfolioConfig.startMenu
            .map(id => icons.find(i => i.id === id))
            .filter(Boolean)
            .map(i => `
                <button type="button" class="start-menu-item" data-open="${i.id}">
                    <img src="./assets/images/${escapeHTML(i.image)}" alt=""><span>${pixel(i.label.replace(/\.(exe|txt|jpg)$/i, ''))}</span>
                </button>`).join('');

        menu = document.createElement('nav');
        menu.className = 'start-menu hidden';
        menu.setAttribute('aria-label', 'Menu Démarrer');
        menu.innerHTML = `
            <div class="start-menu-banner"><span>Portfolio.${new Date().getFullYear()}</span></div>
            <div class="start-menu-list">
                ${entries}
                <div class="start-menu-spacer"></div>
                <div class="start-menu-sep"></div>
                <button type="button" class="start-menu-item" data-quit>
                    <span class="quit-icon" aria-hidden="true"></span><span>${pixel('Arrêter...')}</span>
                </button>
            </div>`;
        document.body.appendChild(menu);
    }

    function init() {
        button = document.querySelector('.windows-button');
        build();

        button.addEventListener('click', e => {
            e.stopPropagation();
            isOpen() ? close() : open();
        });
        menu.addEventListener('click', e => {
            const item = e.target.closest('.start-menu-item');
            if (!item) return;
            close();
            if (item.hasAttribute('data-quit')) askShutdown();
            else Portfolio.windows.open(item.dataset.open);
        });

        // N'importe quel appui en dehors du menu le ferme. Phase de capture :
        // ça marche même sur une icône qui arrête la propagation du clic.
        const closeIfOutside = e => {
            if (isOpen() && !menu.contains(e.target) && !button.contains(e.target)) close();
        };
        document.addEventListener('mousedown', closeIfOutside, true);
        document.addEventListener('touchstart', closeIfOutside, { capture: true, passive: true });
        document.addEventListener('window:opened', close); // une fenêtre s'ouvre (souris ou clavier)
        document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    }

    return { init };
})();

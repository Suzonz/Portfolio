// ============================================================
//  ZONE DE NOTIFICATION ET FOND D'ÉCRAN
//  Horloge, bouton du son, thème jour / nuit (selon l'heure, ou le
//  choix du visiteur retenu dans le navigateur).
// ============================================================
Portfolio.tray = (() => {
    const { storage } = Portfolio.utils;
    const THEME_KEY = 'portfolio-theme';
    const DAY_START = 7, NIGHT_START = 20;

    const isNight = () => document.body.classList.contains('nuit');
    const themeForNow = () => {
        const h = new Date().getHours();
        return h >= DAY_START && h < NIGHT_START ? 'jour' : 'nuit';
    };
    const applyTheme = theme => document.body.classList.toggle('nuit', theme === 'nuit');

    function toggleTheme() {
        const next = isNight() ? 'jour' : 'nuit';
        applyTheme(next);
        storage.set(THEME_KEY, next);
    }

    function startClock() {
        const clock = document.querySelector('.tray-clock');
        const tick = () => {
            const now = new Date();
            clock.textContent = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
            clock.title = now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        };
        tick();
        setInterval(tick, 10_000);
    }

    function initSound() {
        const button = document.querySelector('.tray-sound');
        button.addEventListener('click', () => {
            const muted = button.classList.toggle('muted');
            button.setAttribute('aria-pressed', String(muted));
            button.title = muted ? 'Son coupé' : 'Son activé';
        });
    }

    function init() {
        applyTheme(storage.get(THEME_KEY) || themeForNow());
        startClock();
        initSound();
    }

    return { init, isNight, toggleTheme };
})();

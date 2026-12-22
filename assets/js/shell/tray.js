// ============================================================
//  ZONE DE NOTIFICATION ET FOND D'ÉCRAN
//  Horloge (clic : régler l'heure) et thème jour / nuit (selon
//  l'heure de l'horloge, ou le choix du visiteur retenu dans le
//  navigateur). Le bouton du son : shell/sound.js
// ============================================================
Portfolio.tray = (() => {
    const { storage, pixel, gesture } = Portfolio.utils;
    const THEME_KEY = 'portfolio-theme';
    const OFFSET_KEY = 'portfolio-clock-offset'; // écart (minutes) entre l'heure réglée et la vraie
    const DAY_START = 7, NIGHT_START = 20;

    // L'heure de l'horloge : la vraie, ou celle réglée par le visiteur (clic sur l'horloge)
    const now = () => new Date(Date.now() + (storage.get(OFFSET_KEY) || 0) * 60_000);
    const isNight = () => document.body.classList.contains('nuit');
    const themeForNow = () => {
        const h = now().getHours();
        return h >= DAY_START && h < NIGHT_START ? 'jour' : 'nuit';
    };
    const applyTheme = theme => document.body.classList.toggle('nuit', theme === 'nuit');

    function toggleTheme() {
        const next = isNight() ? 'jour' : 'nuit';
        applyTheme(next);
        storage.set(THEME_KEY, next);
    }

    const clock = () => document.querySelector('.tray-clock');
    function tick() {
        const t = now();
        clock().textContent = t.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
        clock().title = t.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        // Sans choix du visiteur, le fond d'écran suit l'horloge (nuit à 20 h, jour à 7 h)
        if (!storage.get(THEME_KEY)) applyTheme(themeForNow());
    }

    // ---------- Régler l'heure : petite fenêtre juste au-dessus de l'horloge ----------
    let popup;
    const isPopupOpen = () => popup && !popup.classList.contains('hidden');
    const closePopup = () => popup?.classList.add('hidden');

    function buildPopup() {
        popup = document.createElement('div');
        popup.className = 'clock-popup hidden';
        popup.setAttribute('role', 'dialog');
        popup.setAttribute('aria-label', "Régler l'heure");
        popup.innerHTML = `
            <p class="clock-popup-date"></p>
            <label class="clock-popup-field">${pixel('Heure')}
                <input type="time" class="clock-input" aria-label="Heure">
            </label>
            <p class="clock-popup-note">Nuit de ${NIGHT_START} h à ${DAY_START} h</p>
            <div class="clock-popup-actions">
                <button type="button" class="btn98" data-time="set">OK</button>
                <button type="button" class="btn98" data-time="real">${pixel('Heure réelle')}</button>
            </div>`;
        document.body.appendChild(popup);
        popup.addEventListener('click', e => {
            const btn = e.target.closest('[data-time]');
            if (btn) applyTime(btn.dataset.time === 'real' ? null : popup.querySelector('.clock-input').value);
        });
        popup.querySelector('.clock-input').addEventListener('keydown', e => {
            if (e.key === 'Enter') applyTime(e.target.value);
        });
        // Appuyer ailleurs (sauf sur l'horloge, qui ouvre et ferme) ou Échap la ferme
        const closeIfOutside = e => { if (!popup.contains(e.target) && e.target !== clock()) closePopup(); };
        document.addEventListener('mousedown', closeIfOutside, true);
        document.addEventListener('touchstart', closeIfOutside, { capture: true, passive: true });
        document.addEventListener('keydown', e => { if (e.key === 'Escape' && isPopupOpen()) { closePopup(); clock().focus(); } });
    }

    function togglePopup() {
        if (isPopupOpen()) return closePopup();
        const t = now();
        popup.querySelector('.clock-popup-date').innerHTML = pixel(t.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }));
        popup.querySelector('.clock-input').value = clock().textContent;
        popup.classList.remove('hidden');
        popup.querySelector('.clock-input').focus();
    }

    /** `value` « HH:MM » : l'horloge passe à cette heure ; null : l'heure réelle. Le fond d'écran suit. */
    function applyTime(value) {
        const [h, m] = (value || '').split(':').map(Number);
        const real = new Date();
        const offset = value && !Number.isNaN(h) ? (h * 60 + (m || 0)) - (real.getHours() * 60 + real.getMinutes()) : 0;
        storage.set(OFFSET_KEY, offset);
        storage.remove(THEME_KEY);
        tick();
        closePopup();
    }

    function startClock() {
        const el = clock();
        el.tabIndex = 0;
        el.setAttribute('role', 'button');
        el.setAttribute('aria-label', gesture("Horloge : clique pour régler l'heure"));
        buildPopup();
        el.addEventListener('click', togglePopup);
        el.addEventListener('keydown', e => { if (e.key === 'Enter') togglePopup(); });
        tick();
        setInterval(tick, 10_000);
    }

    function init() {
        applyTheme(storage.get(THEME_KEY) || themeForNow());
        startClock();
    }

    return { init, isNight, toggleTheme };
})();

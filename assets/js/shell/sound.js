// ============================================================
//  SONS DU SYSTÈME (Web Audio API)
//  Fichiers de assets/sounds/ : l'erreur (boîtes de dialogue, clic à côté
//  d'une boîte) et l'arrêt de l'ordinateur. Aucun son au démarrage.
//  Le bouton haut-parleur de la barre des tâches coupe / remet le son,
//  aussi celui des jeux ouverts ; le choix est retenu dans le navigateur.
//
//  Les navigateurs interdisent le son avant la première action du
//  visiteur : les fichiers sont chargés, sans bruit, à son premier appui,
//  pour être prêts tout de suite.
// ============================================================
Portfolio.sound = (() => {
    const { storage } = Portfolio.utils;
    const MUTE_KEY = 'portfolio-muted';

    // offset : début du son dans le fichier (on saute le silence du début)
    // end : fin du son, atteinte par un fondu (la fin du fichier d'erreur fait un « poc »)
    const FILES = {
        erreur: { src: './assets/sounds/erreur.mp3', offset: 0.55, end: 0.98 },
        arret: { src: './assets/sounds/arret.mp3', offset: 0.2 }
    };

    // Nom utilisé par les autres modules → fichier joué
    const SOUNDS = {
        ding: 'erreur',     // boîte d'information, clic à côté d'une boîte
        error: 'erreur',    // boîte d'avertissement ou d'erreur
        shutdown: 'arret'   // arrêt et redémarrage de l'ordinateur
    };

    let ctx = null;
    let muted = false;
    const buffers = {}; // fichier → promesse de son décodé

    /** Le contexte audio n'est créé qu'après une action du visiteur. */
    function audio() {
        if (!ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return null;
            ctx = new AudioContext();
        }
        if (ctx.state === 'suspended') ctx.resume();
        return ctx;
    }

    /** Charge et décode un fichier (une seule fois). */
    function load(ac, key) {
        buffers[key] ??= fetch(FILES[key].src)
            .then(r => r.arrayBuffer())
            .then(data => ac.decodeAudioData(data));
        return buffers[key];
    }

    function play(name) {
        const key = SOUNDS[name];
        if (muted || !key) return;
        const ac = audio();
        if (!ac) return;
        load(ac, key).then(buffer => {
            const source = ac.createBufferSource();
            source.buffer = buffer;
            const { offset, end } = FILES[key];
            if (!end) {
                source.connect(ac.destination);
                return source.start(0, offset);
            }
            const FADE = 0.12;
            const gain = ac.createGain();
            const stop = ac.currentTime + end - offset;
            gain.gain.setValueAtTime(1, stop - FADE);
            gain.gain.linearRampToValueAtTime(0, stop);
            source.connect(gain).connect(ac.destination);
            source.start(0, offset, end - offset);
        }).catch(() => { delete buffers[key]; }); // fichier introuvable : silence, on réessaiera
    }

    // ---------- Les jeux (.exe) ----------
    // Un jeu vient d'un autre site (GitHub Pages) : le portfolio ne peut pas
    // toucher à son son. Il lui envoie donc un message, que le jeu écoute
    // (Cat Invader, PotiChat et Morpion ont les quelques lignes pour ça).
    const tellGame = frame => frame.contentWindow?.postMessage({ type: 'portfolio98:mute', muted }, '*');
    const tellGames = () => document.querySelectorAll('.file iframe[src]').forEach(tellGame);

    function setMuted(button, value) {
        muted = value;
        button.classList.toggle('muted', muted);
        button.setAttribute('aria-pressed', String(muted));
        button.title = muted ? 'Son coupé' : 'Son activé';
        storage.set(MUTE_KEY, muted);
        tellGames();
    }

    function init() {
        const button = document.querySelector('.tray-sound');
        setMuted(button, storage.get(MUTE_KEY) === true);
        button.addEventListener('click', () => setMuted(button, !muted));

        // Un jeu vient de se charger : il apprend tout de suite si le son est coupé
        document.addEventListener('load', e => {
            if (e.target.tagName === 'IFRAME') tellGame(e.target);
        }, true);

        // Premier appui du visiteur : les fichiers se chargent, sans bruit
        document.addEventListener('pointerdown', () => {
            const ac = audio();
            if (ac) Object.keys(FILES).forEach(key => load(ac, key));
        }, { once: true, capture: true });
    }

    return { init, play };
})();

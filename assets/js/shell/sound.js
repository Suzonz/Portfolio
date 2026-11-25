// ============================================================
//  SONS DU SYSTÈME (Web Audio API)
//  Fichiers de assets/sounds/ : l'erreur (boîtes de dialogue, clic à côté
//  d'une boîte) et l'arrêt de l'ordinateur. Aucun son au démarrage.
//  Le bouton haut-parleur de la barre des tâches coupe / remet le son ;
//  le choix est retenu dans le navigateur.
//
//  Les navigateurs interdisent le son avant la première action du
//  visiteur : les fichiers sont chargés, sans bruit, à son premier appui,
//  pour être prêts tout de suite.
// ============================================================
Portfolio.sound = (() => {
    const { storage } = Portfolio.utils;
    const MUTE_KEY = 'portfolio-muted';

    // offset : début du son dans le fichier (on saute le silence du début)
    const FILES = {
        erreur: { src: './assets/sounds/erreur.mp3', offset: 0.55 },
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
            source.connect(ac.destination);
            source.start(0, FILES[key].offset);
        }).catch(() => { delete buffers[key]; }); // fichier introuvable : silence, on réessaiera
    }

    function setMuted(button, value) {
        muted = value;
        button.classList.toggle('muted', muted);
        button.setAttribute('aria-pressed', String(muted));
        button.title = muted ? 'Son coupé' : 'Son activé';
        storage.set(MUTE_KEY, muted);
    }

    function init() {
        const button = document.querySelector('.tray-sound');
        setMuted(button, storage.get(MUTE_KEY) === true);
        button.addEventListener('click', () => {
            setMuted(button, !muted);
            play('ding'); // on entend tout de suite que le son revient
        });

        // Premier appui du visiteur : les fichiers se chargent, sans bruit
        document.addEventListener('pointerdown', () => {
            const ac = audio();
            if (ac) Object.keys(FILES).forEach(key => load(ac, key));
        }, { once: true, capture: true });
    }

    return { init, play };
})();

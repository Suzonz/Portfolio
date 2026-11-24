// ============================================================
//  SONS DU SYSTÈME
//  Démarrage, information, erreur, arrêt : de petits sons synthétisés
//  (Web Audio API), sans aucun fichier à charger.
//  Le bouton haut-parleur de la barre des tâches coupe / remet le son ;
//  le choix est retenu dans le navigateur.
//
//  Les navigateurs interdisent le son avant la première action du
//  visiteur : le son de démarrage joue donc à son premier clic.
// ============================================================
Portfolio.sound = (() => {
    const { storage } = Portfolio.utils;
    const MUTE_KEY = 'portfolio-muted';

    let ctx = null;
    let muted = false;

    /** Le contexte audio n'est créé qu'au premier son (après une action du visiteur). */
    function audio() {
        if (!ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return null;
            ctx = new AudioContext();
        }
        if (ctx.state === 'suspended') ctx.resume();
        return ctx;
    }

    /** Une note : fréquence (Hz), début et durée (s), forme d'onde, volume. */
    function note(ac, { freq, start = 0, duration = 0.4, type = 'sine', volume = 0.15 }) {
        const t = ac.currentTime + start;
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(volume, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
        osc.connect(gain).connect(ac.destination);
        osc.start(t);
        osc.stop(t + duration + 0.05);
    }

    // Fréquences des notes utilisées
    const C4 = 261.63, E4 = 329.63, G4 = 392, A4 = 440, C5 = 523.25, E5 = 659.25, G5 = 783.99, C6 = 1046.5;

    const SOUNDS = {
        // Arpège montant avec une nappe douce
        startup: ac => {
            [C4, E4, G4, C5, E5].forEach((freq, i) => note(ac, { freq, start: i * 0.14, duration: 1.6 - i * 0.12, volume: 0.09 }));
            [C4, G4].forEach(freq => note(ac, { freq: freq / 2, start: 0.1, duration: 2.2, type: 'triangle', volume: 0.06 }));
            note(ac, { freq: G5, start: 0.75, duration: 1.2, volume: 0.05 });
        },
        // Petite cloche : boîte d'information
        ding: ac => {
            note(ac, { freq: C6, duration: 0.7, volume: 0.12 });
            note(ac, { freq: C6 * 2.76, duration: 0.25, volume: 0.03 });
        },
        // Accord court et grave : erreur
        error: ac => {
            [A4, C5, E5].forEach(freq => note(ac, { freq, duration: 0.5, type: 'triangle', volume: 0.08 }));
            note(ac, { freq: A4 / 2, duration: 0.5, type: 'square', volume: 0.03 });
        },
        // Arpège descendant : arrêt de l'ordinateur
        shutdown: ac => {
            [C5, G4, E4, C4].forEach((freq, i) => note(ac, { freq, start: i * 0.18, duration: 1.1, volume: 0.09 }));
        }
    };

    function play(name) {
        if (muted || !SOUNDS[name]) return;
        const ac = audio();
        if (ac) SOUNDS[name](ac);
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

        // Son de démarrage au premier appui du visiteur
        const welcome = () => play('startup');
        document.addEventListener('pointerdown', welcome, { once: true, capture: true });
    }

    return { init, play };
})();

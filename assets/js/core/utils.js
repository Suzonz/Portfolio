// ============================================================
//  OUTILS COMMUNS
//  Espace de noms unique `Portfolio` : chaque fichier y range son module.
// ============================================================
window.Portfolio = window.Portfolio || {};

Portfolio.utils = (() => {
    const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

    /** Échappe un texte pour l'insérer dans du HTML. */
    function escapeHTML(value) {
        return String(value ?? '').replace(/[&<>"']/g, c => HTML_ESCAPES[c]);
    }

    // Caractères que les polices pixel (Silkscreen, Pixeled) ne savent pas dessiner
    const SPECIAL_CHARS = { 'œ': 'oe', 'Œ': 'OE', 'æ': 'ae', 'Æ': 'AE', '’': "'", '«': '"', '»': '"', '…': '...', '–': '-', '—': '-' };

    /** Retire les accents et les caractères spéciaux (« Propriétés » → « Proprietes »). */
    function plain(value) {
        return String(value ?? '')
            .replace(/[œŒæÆ’«»…–—]/g, c => SPECIAL_CHARS[c])
            .normalize('NFD').replace(/[̀-ͯ]/g, '');
    }

    /** Texte affiché en police pixel : sans accents, puis échappé pour le HTML. */
    const pixel = value => escapeHTML(plain(value));

    // Téléphone debout, ou couché (large mais très bas) : mêmes conditions que dans mobile.css
    const isSmallScreen = () => window.matchMedia('(max-width: 768px), (hover: none) and (max-height: 500px)').matches;
    const isTouch = () => window.matchMedia('(hover: none)').matches;

    // Au doigt (téléphone, tablette), un seul appui ouvre : les consignes le disent
    const TAP_WORDS = [[/double-clique/g, 'appuie'], [/Double-clique/g, 'Appuie'], [/cliqu(?=e|er|ez)/g, 'appuy'], [/Cliqu(?=e|er|ez)/g, 'Appuy'], [/ppuye\b/g, 'ppuie']];
    /** Une consigne écrite pour la souris, adaptée à l'écran : « Double-clique » devient « Appuie ». */
    const gesture = text => (isTouch() ? TAP_WORDS.reduce((t, [from, to]) => t.replace(from, to), text) : text);

    /** `element.closest()` protégé : la cible d'un événement n'est pas toujours un élément. */
    const closest = (target, selector) => (target instanceof Element ? target.closest(selector) : null);

    const ARROWS = {
        ArrowRight: (dx, dy) => [dx, dy],
        ArrowLeft: (dx, dy) => [-dx, dy],
        ArrowDown: (dx, dy) => [dy, dx],
        ArrowUp: (dx, dy) => [-dy, dx]
    };
    const isArrow = key => key in ARROWS;

    /**
     * Flèches du clavier dans une grille d'icônes : l'élément le plus proche
     * de `from` dans la direction de la flèche (null s'il n'y en a pas).
     */
    function nearestInDirection(from, candidates, key) {
        const a = from.getBoundingClientRect();
        let best = null, bestScore = Infinity;
        candidates.forEach(el => {
            if (el === from) return;
            const r = el.getBoundingClientRect();
            const [ahead, aside] = ARROWS[key](r.left + r.width / 2 - (a.left + a.width / 2), r.top + r.height / 2 - (a.top + a.height / 2));
            if (ahead < 1) return;
            const score = ahead + Math.abs(aside) * 3; // on préfère rester sur la même ligne / colonne
            if (score < bestScore) { best = el; bestScore = score; }
        });
        return best;
    }

    /** Stockage du navigateur, sans planter en navigation privée ou si c'est bloqué. */
    const storage = {
        get(key) {
            try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
        },
        set(key, value) {
            try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* indisponible */ }
        },
        remove(key) {
            try { localStorage.removeItem(key); } catch { /* indisponible */ }
        }
    };

    return { escapeHTML, plain, pixel, isSmallScreen, isTouch, gesture, closest, isArrow, nearestInDirection, storage };
})();

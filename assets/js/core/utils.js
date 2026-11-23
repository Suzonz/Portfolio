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

    const isSmallScreen = () => window.matchMedia('(max-width: 768px)').matches;
    const isTouch = () => window.matchMedia('(hover: none)').matches;

    /** `element.closest()` protégé : la cible d'un événement n'est pas toujours un élément. */
    const closest = (target, selector) => (target instanceof Element ? target.closest(selector) : null);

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

    return { escapeHTML, plain, pixel, isSmallScreen, isTouch, closest, storage };
})();

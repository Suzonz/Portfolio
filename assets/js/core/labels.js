// ============================================================
//  NOMS SUR DEUX LIGNES
//  Un nom trop long passe à la ligne (« Reseau / social »). Le navigateur
//  donne alors à son cadre toute la largeur de la case ; sous Windows 98,
//  le cadre bleu de la sélection épousait la ligne la plus longue.
//  On mesure donc les lignes et on resserre le cadre des noms affichés :
//  au chargement des polices, à l'ouverture d'une fenêtre, à l'affichage
//  d'un dossier (desktop/navigation.js) et quand l'écran change de taille.
//  (Un nom dans une fenêtre fermée ne se mesure pas.)
// ============================================================
Portfolio.labels = (() => {
    const SELECTOR = '.icon p, .item-label';

    /** Largeur de la ligne la plus longue d'un texte qui passe à la ligne (0 s'il tient sur une ligne). */
    function longestLine(el) {
        const range = document.createRange();
        range.selectNodeContents(el);
        const lines = new Map(); // haut de la ligne → [gauche, droite]
        for (const r of range.getClientRects()) {
            if (!r.width) continue;
            const key = Math.round(r.top);
            const [left, right] = lines.get(key) || [Infinity, -Infinity];
            lines.set(key, [Math.min(left, r.left), Math.max(right, r.right)]);
        }
        return lines.size > 1 ? Math.max(...[...lines.values()].map(([l, r]) => r - l)) : 0;
    }

    function fit(el) {
        el.style.width = '';
        const line = longestLine(el);
        if (!line) return;
        const cs = getComputedStyle(el);
        const extra = cs.boxSizing === 'border-box'
            ? parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth)
            : 0;
        el.style.width = `${Math.ceil(line + extra) + 1}px`;
    }

    /** Ajuste les noms visibles dans `root` (une fenêtre, un dossier, toute la page). */
    function fitIn(root = document) {
        root.querySelectorAll(SELECTOR).forEach(el => { if (el.offsetParent) fit(el); });
    }

    function init() {
        // Après le chargement des polices : leur largeur change tout
        document.fonts.ready.then(() => fitIn());
        document.addEventListener('window:opened', e => fitIn(e.detail));
        window.addEventListener('resize', () => fitIn());
    }

    return { init, fit, fitIn };
})();

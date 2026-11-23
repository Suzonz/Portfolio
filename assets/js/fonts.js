// ============================================================
//  LETTRES ABSENTES DES POLICES PIXEL
//  Silkscreen n'a aucune lettre accentuée, et Pixeled n'en a que
//  quelques-unes : le navigateur les dessinait alors avec une autre
//  police. Dans les textes affichés avec ces polices, on remplace
//  ces lettres par leur version simple (É → E, Ç → C, Œ → OE…).
//  Les textes en LowresPixel gardent leurs accents.
// ============================================================
(() => {
    const SPECIAL = { 'œ': 'oe', 'Œ': 'OE', '’': "'", '«': '"', '»': '"', '…': '...', '–': '-', '—': '-' };
    // Lettres que chaque police sait dessiner (en plus de l'ASCII)
    const SUPPORTED = { Silkscreen: '', Pixeled: 'ÉÈÊËÀÂÄÎÏÇéèçäï' };

    const simplify = (text, keep) => text.replace(/[^\x00-\x7F]/g, ch => {
        if (keep.includes(ch)) return ch;
        if (SPECIAL[ch]) return SPECIAL[ch];
        return ch.normalize('NFD').replace(/[̀-ͯ]/g, '');
    });

    function fix(node) {
        if (node.nodeType !== Node.TEXT_NODE || !/[^\x00-\x7F]/.test(node.data)) return;
        const parent = node.parentElement;
        if (!parent) return;
        const family = getComputedStyle(parent).fontFamily.replace(/["']/g, '').split(',')[0].trim();
        if (!(family in SUPPORTED)) return;
        const fixed = simplify(node.data, SUPPORTED[family]);
        if (fixed !== node.data) node.data = fixed;
    }

    function fixAll(root) {
        if (root.nodeType === Node.TEXT_NODE) return fix(root);
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) fix(walker.currentNode);
    }

    function start() {
        fixAll(document.body);
        // Les fenêtres, menus et boîtes de dialogue créés ensuite
        new MutationObserver(mutations => {
            for (const m of mutations) {
                if (m.type === 'characterData') fix(m.target);
                else m.addedNodes.forEach(fixAll);
            }
        }).observe(document.body, { childList: true, subtree: true, characterData: true });
    }

    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start);
})();

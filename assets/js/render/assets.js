// ============================================================
//  PETITS DESSINS EN PIXEL ART (SVG)
//  Flèches des boutons, lecteurs, imprimantes, dossiers, raccourci Internet.
// ============================================================
Portfolio.assets = (() => {
    const { escapeHTML } = Portfolio.utils;

    /** Icône 16 × 16 de la couleur du texte (boutons ◀ ▶ ↻ GO). */
    const pixelIcon = d =>
        `<svg class="px-icon" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`;

    const PX = {
        back: pixelIcon('M9 3h1v10H9v-1H8v-1H7v-1H6V9H5V7h1V6h1V5h1V4h1z'),
        forward: pixelIcon('M6 3h1v1h1v1h1v1h1v1h1v2h-1v1H9v1H8v1H7v1H6z'),
        refresh: pixelIcon('M5 3h4v2H5zM4 4h1v1H4zM3 5h2v2H3zM2 7h2v3H2zM3 10h2v2H3zM5 12h5v2H5zM10 10h2v2h-2zM12 7h2v3h-2zM9 1h1v1h1v1h1v1h1v1h-1v1h-1v1h-1v1H9z'),
        up: pixelIcon('M7 3h2v1h1v1h1v1h1v1h1v2h-3v4H6V9H3V7h1V6h1V5h1V4h1z'),
        go: pixelIcon('M1 7h9V4h1v1h1v1h1v1h1v2h-1v1h-1v1h-1v1h-1V9H1z')
    };

    /**
     * Petites icônes dessinées dans le style des icônes du bureau :
     * gros pixels, contour épais #424A54 aux coins coupés, couleurs à plat.
     */
    const OUTLINE = '#424A54';
    const icon20 = body =>
        `<svg class="file-icon" viewBox="0 0 20 20" shape-rendering="crispEdges" aria-hidden="true">${body}</svg>`;
    // Boîtier de lecteur (dessiné par-dessus ce qui y est inséré)
    const driveBox = `
    <path fill="${OUTLINE}" d="M2 8h16v1h1v8h-1v1H2v-1H1V9h1z"/>
    <rect x="3" y="10" width="14" height="6" fill="#D9D9D9"/>`;

    /** Lecteurs du Poste de travail : disque dur (C:), CD-ROM vide (D:). */
    const DRIVES = {
        c: icon20(`
    ${driveBox}
    <rect x="5" y="12" width="7" height="2" fill="${OUTLINE}"/>
    <rect x="14" y="13" width="2" height="1" fill="#73963C"/>`),
        d: icon20(`
    <path fill="${OUTLINE}" d="M7 1h6v1h1v1h1v5H5V3h1V2h1z"/>
    <path fill="#AFD9F4" d="M7 2h6v1h1v5H6V3h1z"/>
    <rect x="9" y="4" width="2" height="2" fill="${OUTLINE}"/>
    ${driveBox}
    <rect x="4" y="12" width="10" height="1" fill="${OUTLINE}"/>
    <rect x="15" y="12" width="1" height="2" fill="${OUTLINE}"/>`)
    };

    /** Imprimante (avec une feuille qui sort) et l'assistant « Ajout d'imprimante ». */
    const PRINTER = icon20(`
    <rect x="5" y="1" width="10" height="7" fill="${OUTLINE}"/>
    <rect x="6" y="2" width="8" height="6" fill="#EBECF0"/>
    <path fill="${OUTLINE}" d="M2 6h16v1h1v8h-1v1H2v-1H1V7h1z"/>
    <rect x="3" y="8" width="14" height="6" fill="#9E9E9E"/>
    <rect x="14" y="9" width="2" height="1" fill="#73963C"/>
    <rect x="5" y="13" width="10" height="6" fill="${OUTLINE}"/>
    <rect x="6" y="14" width="8" height="5" fill="#EBECF0"/>
    <rect x="7" y="15" width="6" height="1" fill="${OUTLINE}"/>
    <rect x="7" y="17" width="4" height="1" fill="${OUTLINE}"/>`);

    const ADD_PRINTER = icon20(`
    <path fill="${OUTLINE}" d="M2 6h16v1h1v8h-1v1H2v-1H1V7h1z"/>
    <rect x="3" y="8" width="14" height="6" fill="#9E9E9E"/>
    <rect x="5" y="13" width="10" height="2" fill="${OUTLINE}"/>
    <path fill="${OUTLINE}" d="M12 0h4v3h3v4h-3v3h-4V7H9V3h3z"/>
    <path fill="#F2C24F" d="M13 1h2v3h3v2h-3v3h-2V6h-3V4h3z"/>`);

    /** Dossier fermé. */
    const FOLDER = `
<svg class="folder-svg" viewBox="0 0 32 26" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="#3E4B4D" d="M2 2h10v2h18v20H2z"/>
    <path fill="#C9A46E" d="M4 4h7v2h17v3H4z"/>
    <path fill="#E9C26E" d="M4 11h24v11H4z"/>
</svg>`;

    /**
     * Dossier ouvert avec le logo du projet sur une feuille qui dépasse.
     * Le logo est pixelisé à la même échelle que le dossier par `desktop/explorer.js`.
     */
    const openFolder = image => `
<svg class="folder-svg" viewBox="0 0 32 26" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="#3E4B4D" d="M2 2h10v2h18v20H2z"/>
    <path fill="#C9A46E" d="M4 4h7v2h17v16H4z"/>
    <path fill="#3E4B4D" d="M9 0h14v14H9z"/>
    <path fill="#FFFFFF" d="M10 1h12v12H10z"/>
    <image class="folder-logo" x="11" y="2" width="10" height="10"
           data-pixel-src="./assets/images/${escapeHTML(image)}" preserveAspectRatio="xMidYMid meet"/>
    <path fill="#3E4B4D" d="M5 12h27l-3 12H2z"/>
    <path fill="#E9C26E" d="M7 14h23l-3 8H4z"/>
</svg>`;

    /** Raccourci Internet (.url) : un globe avec la petite flèche des raccourcis. */
    const LINK = `
<svg class="file-icon" viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="#3E4B4D" d="M8 2h8v2h2v2h2v2h2v8h-2v2h-2v2h-2v2H8v-2H6v-2H4v-2H2V8h2V6h2V4h2z"/>
    <path fill="#5F9DB8" d="M8 4h8v2h2v2h2v8h-2v2h-2v2H8v-2H6v-2H4V8h2V6h2z"/>
    <path fill="#8CC46E" d="M8 6h4v2h2v4h-2v2h-2v4H8v-4H6v-4h2zM16 10h2v4h-2z"/>
    <path fill="#3E4B4D" d="M0 14h10v10H0z"/>
    <path fill="#FFFFFF" d="M2 16h6v6H2z"/>
    <path fill="#3E4B4D" d="M5 17h2v2H5zM3 19h2v2H3zM4 18h2v2H4z"/>
</svg>`;

    return { PX, DRIVES, PRINTER, ADD_PRINTER, FOLDER, openFolder, LINK };
})();

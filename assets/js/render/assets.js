// ============================================================
//  PETITS DESSINS EN PIXEL ART (SVG)
//  Flèches des boutons, lecteurs, dossiers, raccourci Internet.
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

    /** Lecteurs du Poste de travail : disquette (A:), disque dur (C:), CD-ROM (D:). */
    const DRIVES = {
        a: `
<svg class="file-icon" viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="#3E4B4D" d="M3 3h16l2 2v16H3z"/>
    <path fill="#5A6E8C" d="M4 4h14l2 2v14H4z"/>
    <path fill="#3E4B4D" d="M7 4h9v6H7z"/>
    <path fill="#C9CACD" d="M8 4h7v5H8z"/>
    <path fill="#3E4B4D" d="M12 5h2v3h-2z"/>
    <path fill="#FFFFFF" d="M6 13h12v7H6z"/>
    <path fill="#8A8F96" d="M7 15h10v1H7zM7 17h8v1H7z"/>
</svg>`,
        c: `
<svg class="file-icon" viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="#3E4B4D" d="M1 8h22v10H1z"/>
    <path fill="#D9DADC" d="M2 9h20v8H2z"/>
    <path fill="#A9ABAE" d="M2 15h20v2H2z"/>
    <path fill="#3E4B4D" d="M4 11h9v2H4z"/>
    <path fill="#5FBF5F" d="M18 12h2v1h-2z"/>
</svg>`,
        d: `
<svg class="file-icon" viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="#3E4B4D" d="M1 8h22v10H1z"/>
    <path fill="#D9DADC" d="M2 9h20v8H2z"/>
    <path fill="#3E4B4D" d="M4 12h12v2H4z"/>
    <path fill="#A9ABAE" d="M5 13h10v1H5z"/>
    <path fill="#3E4B4D" d="M18 12h2v2h-2z"/>
</svg>`
    };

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

    return { PX, DRIVES, FOLDER, openFolder, LINK };
})();

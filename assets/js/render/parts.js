// ============================================================
//  BRIQUES COMMUNES DES FENÊTRES
//  Chemins des images, technos, barre de menus, élément de dossier.
//  Règle : un texte affiché en police pixel passe par `pixel()`
//  (sans accents) ; un texte en police de lecture garde ses accents.
// ============================================================
Portfolio.renderParts = (() => {
    const { escapeHTML, pixel } = Portfolio.utils;
    const config = portfolioConfig;

    const IMAGES = './assets/images/';
    const projectImg = path => `${IMAGES}projets/${escapeHTML(path)}`;
    const fileName = path => path.split('/').pop();
    const technoById = id => config.technos.find(t => t.id === id);
    const technoSrc = t => `${IMAGES}techno/${t.id}.png`;
    const technoImg = t => `<img src="${technoSrc(t)}" alt="" loading="lazy">`;

    /** Étiquettes des technos (logo + nom), pour une liste d'identifiants. */
    const chips = ids => (ids || []).map(technoById).filter(Boolean)
        .map(t => `<li class="chip">${technoImg(t)}<span>${pixel(t.label)}</span></li>`).join('');

    // ---------- Barre de menus ----------
    /**
     * menus : [{ title, items: [{ label, action | cmd } | 'sep'] }]
     * action : action de fenêtre (close, back, refresh…) ; cmd : commande
     * enregistrée par un module (voir shell/menubar.js).
     */
    function menuBar(menus) {
        const entry = it => it === 'sep'
            ? '<hr class="menu98-sep">'
            : `<button type="button" role="menuitem" ${it.action ? `data-action="${it.action}"` : `data-cmd="${it.cmd}"`}>${pixel(it.label)}</button>`;
        return `
        <div class="menubar98" role="menubar">
            ${menus.map(m => `
            <div class="menu98">
                <button type="button" class="menu98-title">${pixel(m.title)}</button>
                <div class="menu98-list" role="menu">${m.items.map(entry).join('')}</div>
            </div>`).join('')}
        </div>`;
    }

    /**
     * Un élément de dossier (dossier, fichier ou techno) : icône + nom.
     * Un nom trop long passe à la ligne avant son extension ou après un « _ »
     * (« Cat_Invader / .exe ») plutôt qu'au milieu d'un mot ; jamais après
     * un trait d'union (« Projet / HTML-CSS », pas « Projet HTML- / CSS »).
     */
    function item({ className, attrs = '', icon, label }) {
        const name = pixel(label)
            .replace(/\S*-\S*/g, word => `<span class="nowrap">${word}</span>`)
            .replace(/_/g, '_<wbr>').replace(/\.(?=[^.\s]+$)/, '<wbr>.');
        return `
        <div class="${className}" tabindex="0" ${attrs}>
            <span class="item-icon">${icon}</span>
            <span class="item-label">${name}</span>
        </div>`;
    }

    return { IMAGES, projectImg, fileName, technoById, technoSrc, technoImg, chips, menuBar, item };
})();

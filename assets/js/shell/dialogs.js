// ============================================================
//  BOÎTES DE DIALOGUE FAÇON WINDOWS 98
//  - message()    : un message avec un bouton OK
//  - properties() : la fenêtre « Propriétés de … » (onglet Général)
// ============================================================
Portfolio.dialogs = (() => {
    const { escapeHTML, pixel } = Portfolio.utils;
    const CLOSE_ICON = './assets/images/close.png';

    /** Affiche une boîte par-dessus tout ; se ferme avec Échap ou un bouton [data-close]. */
    function open(html, { onClick } = {}) {
        const overlay = document.createElement('div');
        overlay.className = 'dialog-overlay';
        overlay.innerHTML = html;
        const close = () => overlay.remove();
        overlay.addEventListener('click', e => {
            if (e.target === overlay || e.target.closest('[data-close]')) return close();
            onClick?.(e, close);
        });
        overlay.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
        document.body.appendChild(overlay);
        overlay.querySelector('.dialog-actions .btn98')?.focus();
        return close;
    }

    function message(title, text) {
        open(`
            <div class="dialog98" role="alertdialog" aria-modal="true" aria-label="${escapeHTML(title)}">
                <div class="windows-bar"><p class="window-title">${pixel(title)}</p></div>
                <div class="dialog-body">
                    <span class="dialog-icon" aria-hidden="true">i</span>
                    <p>${escapeHTML(text)}</p>
                </div>
                <div class="dialog-actions"><button type="button" class="btn98" data-close>OK</button></div>
            </div>`);
    }

    /**
     * { name, icon, rows: [[intitulé, valeur]], extra: HTML en plus, onClick }
     * `onClick(event, close)` permet de réagir aux liens ajoutés dans `extra`.
     */
    function properties({ name, icon, rows, extra = '', onClick }) {
        open(`
            <div class="dialog98 props98" role="dialog" aria-modal="true" aria-label="Propriétés de ${escapeHTML(name)}">
                <div class="windows-bar">
                    <p class="window-title">${pixel(`Propriétés de ${name}`)}</p>
                    <div class="bar-buttons">
                        <button type="button" data-close title="Fermer"><img class="bar-button" src="${CLOSE_ICON}" alt="Fermer"></button>
                    </div>
                </div>
                <div class="props-tabs"><span class="props-tab">Général</span></div>
                <div class="props-panel">
                    <div class="props-head">
                        <img src="${escapeHTML(icon)}" alt="">
                        <p class="props-name">${escapeHTML(name)}</p>
                    </div>
                    <hr class="props-sep">
                    <dl class="props-rows">
                        ${rows.map(([k, v]) => `<dt>${escapeHTML(k)} :</dt><dd>${escapeHTML(v ?? '')}</dd>`).join('')}
                    </dl>
                    ${extra ? `<hr class="props-sep">${extra}` : ''}
                </div>
                <div class="dialog-actions">
                    <button type="button" class="btn98" data-close>OK</button>
                    <button type="button" class="btn98" data-close>Annuler</button>
                </div>
            </div>`, { onClick });
    }

    return { message, properties };
})();

// ============================================================
//  BOÎTES DE DIALOGUE FAÇON WINDOWS 98
//  - box()        : boîte générique (icône, texte ou HTML, boutons) → Promise
//  - message()    : un message avec un bouton OK (information ou erreur)
//  - properties() : la fenêtre « Propriétés de … » (onglet Général)
//
//  Comme sous Windows 98, une boîte est « modale » : le fond n'est pas
//  grisé, mais cliquer à côté ne fait rien d'autre que le « Ding » et
//  le clignotement de sa barre de titre. Échap = Annuler.
// ============================================================
Portfolio.dialogs = (() => {
    const { escapeHTML, pixel } = Portfolio.utils;
    const CLOSE_ICON = './assets/images/close.png';

    // Icône et son de chaque type de boîte
    const KINDS = {
        info: { glyph: 'i', sound: 'ding' },
        question: { glyph: '?', sound: 'ding' },
        warning: { glyph: '!', sound: 'error' },
        error: { glyph: 'X', sound: 'error' }
    };

    const titleBar = title => `
        <div class="windows-bar">
            <p class="window-title">${pixel(title)}</p>
            <div class="bar-buttons">
                <button type="button" data-close title="Fermer"><img class="bar-button" src="${CLOSE_ICON}" alt="Fermer"></button>
            </div>
        </div>`;

    /** Clic à côté de la boîte : le « Ding » de Windows et la barre de titre qui clignote. */
    function refuseClick(dialog) {
        Portfolio.sound.play('ding');
        if (dialog.dataset.flashing) return;
        dialog.dataset.flashing = 'true';
        let blinks = 0;
        const timer = setInterval(() => {
            dialog.classList.toggle('flash');
            if (++blinks === 6) {
                clearInterval(timer);
                delete dialog.dataset.flashing;
            }
        }, 80);
    }

    /**
     * Affiche une boîte par-dessus tout. `onClick(event, close)` reçoit les clics
     * à l'intérieur ; `close(value)` ferme et renvoie `value` à la promesse.
     */
    function open(html, { onClick } = {}) {
        return new Promise(resolve => {
            const overlay = document.createElement('div');
            overlay.className = 'dialog-overlay';
            overlay.innerHTML = html;
            const previousFocus = document.activeElement;

            const close = value => {
                overlay.remove();
                previousFocus?.focus?.({ preventScroll: true });
                resolve(value);
            };
            overlay.addEventListener('click', e => {
                if (e.target === overlay) return refuseClick(overlay.querySelector('.dialog98'));
                const btn = e.target.closest('[data-value], [data-close]');
                if (btn) return close(btn.hasAttribute('data-close') ? null : btn.dataset.value);
                onClick?.(e, close);
            });
            overlay.addEventListener('keydown', e => {
                if (e.key === 'Escape') { e.stopPropagation(); close(null); }
            });
            document.body.appendChild(overlay);
            (overlay.querySelector('[data-default]') || overlay.querySelector('.dialog-actions .btn98'))?.focus();
        });
    }

    /**
     * { title, icon: 'info' | 'question' | 'warning' | 'error', text | html,
     *   buttons: [{ label, value, isDefault }], onClick }
     * Renvoie la valeur du bouton choisi (null si Annuler, Échap ou ✕).
     */
    function box({ title, icon = 'info', text = '', html = '', buttons = [{ label: 'OK', value: 'ok' }], onClick }) {
        const kind = KINDS[icon] || KINDS.info;
        Portfolio.sound.play(kind.sound);
        const actions = buttons.map(b => b.value == null
            ? `<button type="button" class="btn98" data-close>${pixel(b.label)}</button>`
            : `<button type="button" class="btn98" data-value="${escapeHTML(b.value)}" ${b.isDefault ? 'data-default' : ''}>${pixel(b.label)}</button>`
        ).join('');
        return open(`
            <div class="dialog98" role="alertdialog" aria-modal="true" aria-label="${escapeHTML(title)}">
                ${titleBar(title)}
                <div class="dialog-body">
                    <span class="dialog-icon dialog-icon-${icon}" aria-hidden="true">${kind.glyph}</span>
                    <div class="dialog-content">${text ? `<p>${escapeHTML(text)}</p>` : html}</div>
                </div>
                <div class="dialog-actions">${actions}</div>
            </div>`, { onClick });
    }

    const message = (title, text, { icon = 'info' } = {}) => box({ title, icon, text });

    /**
     * { name, icon, rows: [[intitulé, valeur]], extra: HTML en plus, onClick }
     * `onClick(event, close)` permet de réagir aux liens ajoutés dans `extra`.
     */
    function properties({ name, icon, rows, extra = '', onClick }) {
        return open(`
            <div class="dialog98 props98" role="dialog" aria-modal="true" aria-label="Propriétés de ${escapeHTML(name)}">
                ${titleBar(`Propriétés de ${name}`)}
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

    return { box, message, properties };
})();

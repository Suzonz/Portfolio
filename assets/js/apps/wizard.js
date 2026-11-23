// ============================================================
//  ASSISTANT PARCOURS
//  Page 0 = accueil, puis une page par étape du parcours.
//  « Suivant > » devient « Terminer » à la dernière étape (et ferme).
// ============================================================
Portfolio.wizard = (() => {
    const { plain } = Portfolio.utils;

    function showStep(box, index) {
        const cards = box.querySelectorAll('.parcours-card');
        const i = Math.max(0, Math.min(cards.length - 1, index));
        const isLast = i === cards.length - 1;
        box.dataset.index = i;
        cards.forEach((card, k) => { card.hidden = k !== i; });
        // À l'accueil (page 0), aucune date n'est mise en avant
        box.querySelectorAll('.parcours-step').forEach(s => s.classList.toggle('current', Number(s.dataset.step) === i));
        box.querySelector('[data-move="-1"]').disabled = i === 0;
        const next = box.querySelector('.wizard-next');
        next.textContent = isLast ? 'Terminer' : 'Suivant >';
        next.dataset.finish = isLast ? '1' : '';
        box.querySelector('.parcours-count').textContent = i === 0 ? '' : plain(`Étape ${i} sur ${cards.length - 1}`);
    }

    function init() {
        const container = document.getElementById('windows-container');

        container.addEventListener('click', e => {
            const box = e.target.closest('.parcours');
            if (!box) return;
            const move = e.target.closest('[data-move]');
            const step = e.target.closest('[data-step]');
            if (move?.dataset.finish) Portfolio.windows.close(box.closest('.file'));
            else if (move) showStep(box, Number(box.dataset.index) + Number(move.dataset.move));
            else if (step) showStep(box, Number(step.dataset.step));
        });

        container.addEventListener('keydown', e => {
            const box = e.target.closest('.file')?.querySelector('.parcours');
            if (!box || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
            e.preventDefault();
            showStep(box, Number(box.dataset.index) + (e.key === 'ArrowRight' ? 1 : -1));
        });

        // À la fermeture, retour à l'accueil
        container.addEventListener('window:close', e => {
            const box = e.target.querySelector('.parcours');
            if (box) showStep(box, 0);
        }, true);
    }

    return { init };
})();

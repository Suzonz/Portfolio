// ============================================================
//  FORMULAIRE DE CONTACT
//  Avec un identifiant Formspree : envoi direct.
//  Sinon : ouvre la messagerie du visiteur vers l'adresse de la config.
// ============================================================
Portfolio.contact = (() => {
    const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const { message: showMessage } = Portfolio.dialogs;

    async function sendWithFormspree(formspreeId, data) {
        const res = await fetch(`https://formspree.io/f/${encodeURIComponent(formspreeId)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error(`Formspree : ${res.status}`);
    }

    function openMailClient(to, { name, email, message }) {
        const subject = encodeURIComponent(`Portfolio : message de ${name}`);
        const body = encodeURIComponent(`${message}\n\n${name} (${email})`);
        window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
    }

    function init() {
        const form = document.querySelector('.contact-form');
        if (!form) return;
        const contactWindow = form.closest('.file');
        const sendBtn = form.querySelector('.send');

        form.querySelector('.cancel').addEventListener('click', () => {
            form.reset();
            Portfolio.windows.close(contactWindow);
        });

        form.addEventListener('submit', async e => {
            e.preventDefault();
            const data = {
                name: form.querySelector('#name').value.trim(),
                email: form.querySelector('#email').value.trim(),
                message: form.querySelector('#message').value.trim()
            };
            if (!data.name || !data.message || !EMAIL_PATTERN.test(data.email)) {
                return showMessage('Contact', 'Merci de remplir ton nom, une adresse e-mail valide et ton message.', { icon: 'warning' });
            }

            const { formspreeId, email } = portfolioConfig.contact;
            if (formspreeId) {
                sendBtn.disabled = true;
                sendBtn.textContent = 'Envoi...';
                try {
                    await sendWithFormspree(formspreeId, data);
                    form.reset();
                    Portfolio.windows.close(contactWindow);
                    showMessage('Message envoyé', 'Merci ! Ton message a bien été envoyé, je te réponds vite.');
                } catch {
                    showMessage('Erreur', "Le message n'a pas pu être envoyé. Réessaie dans un instant.", { icon: 'error' });
                } finally {
                    sendBtn.disabled = false;
                    sendBtn.textContent = 'Envoyer';
                }
            } else if (email) {
                openMailClient(email, data);
                // Sans logiciel de messagerie (webmail seulement), rien ne s'ouvre :
                // le message est copié pour pouvoir le coller dans un e-mail.
                const copied = await navigator.clipboard?.writeText(`${data.message}\n\n${data.name} (${data.email})`)
                    .then(() => true, () => false);
                showMessage('Contact', `Ta messagerie va s'ouvrir avec le message prêt à envoyer. Si rien ne s'ouvre, écris-moi à ${email}${copied ? ' : ton message est déjà copié, il suffit de le coller.' : '.'}`);
            } else {
                showMessage('Contact', "Le formulaire n'est pas encore configuré (voir contact dans data/config.js).");
            }
        });
    }

    return { init };
})();

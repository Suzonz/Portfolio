// ============================================================
//  NAVIGATEUR INTERNET : précédente / suivante, adresse, favoris
//  Seuls les sites des projets s'ouvrent (les autres sites refusent
//  souvent d'être affichés dans une page) ; une autre adresse donne
//  la page « Impossible d'afficher la page », comme à l'époque.
//  Le HTML est dans render/browser.js.
// ============================================================
Portfolio.browser = (() => {
    const { HOME, sites } = Portfolio.renderBrowser;
    const ID = 'internet';
    let file, frame, address, status;
    let history = [HOME];
    let index = 0;

    // ---------- Adresses ----------
    /** « https://Site.io/page/ » et « site.io/page » désignent la même page. */
    const normalize = url => url.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/+$/, '');

    /** Le site correspondant à ce qu'on a tapé : son adresse ou son nom. */
    function find(text) {
        const wanted = normalize(text);
        if (!wanted) return null;
        return sites().find(s => normalize(s.url) === wanted || s.name.toLowerCase() === wanted
            || s.id === wanted || wanted.startsWith(`${normalize(s.url)}/`)) || null;
    }

    /** Un lien qu'on peut afficher ici plutôt que dans un nouvel onglet ? */
    const canShow = url => !!find(url);

    // ---------- Affichage ----------
    function setStatus(text) { status.textContent = text; }

    function setTitle(name) {
        // Le titre est en police pixel : sans accents (comme l'explorateur)
        const title = Portfolio.utils.plain(`${name} - Internet`);
        file.querySelector('.window-title').textContent = title;
        file.dataset.label = title; // l'onglet de la barre des tâches, s'il est créé plus tard
        Portfolio.windows.setLabel(file, title);
    }

    function show(url) {
        const site = url === HOME ? null : find(url);
        const home = file.querySelector('.web-home');
        const error = file.querySelector('.web-error');
        home.hidden = url !== HOME;
        error.hidden = url === HOME || !!site;
        frame.hidden = !site;
        address.value = url;
        file.querySelectorAll('.web-favorite').forEach(b => b.classList.toggle('current', !!site && b.dataset.site === site.url));

        if (site) {
            setTitle(site.name);
            setStatus(`Ouverture de la page ${site.url}...`);
            frame.src = site.url;
        } else {
            frame.removeAttribute('src'); // plus de son ni de jeu en fond
            if (url === HOME) {
                setTitle('Page de démarrage');
                setStatus('Terminé');
            } else {
                file.querySelector('.web-error-address').textContent = url;
                setTitle("Impossible d'afficher la page");
                setStatus('Page introuvable');
            }
        }
        updateButtons();
    }

    function updateButtons() {
        file.querySelectorAll('[data-web="back"]').forEach(b => { b.disabled = index === 0; });
        file.querySelectorAll('[data-web="forward"]').forEach(b => { b.disabled = index >= history.length - 1; });
    }

    // ---------- Navigation ----------
    /** Va à une adresse (nouvelle page dans l'historique). */
    function navigate(url) {
        const site = url === HOME ? null : find(url);
        const target = site ? site.url : url.trim() || HOME;
        if (history[index] !== target) {
            history = history.slice(0, index + 1).concat(target);
            index = history.length - 1;
        }
        show(target);
    }

    function step(delta) {
        const next = index + delta;
        if (next < 0 || next >= history.length) return;
        index = next;
        show(history[index]);
    }

    function stop() {
        if (frame.hidden) return;
        frame.removeAttribute('src');
        setStatus('Chargement interrompu');
    }

    function refresh() {
        show(history[index]);
    }

    /** Ouvre le navigateur sur un site. */
    function open(url) {
        Portfolio.windows.open(ID);
        navigate(url);
    }

    /** Un lien : le site d'un projet s'ouvre ici, les autres (GitHub…) dans un onglet. */
    function openLink(url) {
        if (canShow(url)) return open(url);
        window.open(url, '_blank', 'noopener');
    }

    function openForReal() {
        const site = find(history[index]);
        window.open(site ? site.url : sites()[0]?.url, '_blank', 'noopener');
    }

    // ---------- Branchements ----------
    function init() {
        file = Portfolio.windows.get(ID);
        if (!file) return;
        frame = file.querySelector('.web-frame');
        address = file.querySelector('.web-address');
        status = file.querySelector('.web-status');

        frame.addEventListener('load', () => { if (frame.getAttribute('src')) setStatus('Terminé'); });

        file.addEventListener('click', e => {
            const site = e.target.closest('[data-site]');
            if (site) {
                e.preventDefault();
                return navigate(site.dataset.site);
            }
            const btn = e.target.closest('[data-web]');
            if (!btn) return;
            e.preventDefault();
            ({ back: () => step(-1), forward: () => step(1), stop, refresh, home: () => navigate(HOME) })[btn.dataset.web]?.();
        });

        file.querySelector('.web-address-bar').addEventListener('submit', e => {
            e.preventDefault();
            navigate(address.value);
            address.blur();
        });
        address.addEventListener('focus', () => address.select());

        // Fermer le navigateur : on repart de la page de démarrage
        file.addEventListener('window:close', () => {
            history = [HOME];
            index = 0;
            show(HOME);
        });

        const { on } = Portfolio.menubar;
        on('browser-back', () => step(-1));
        on('browser-forward', () => step(1));
        on('browser-stop', stop);
        on('browser-refresh', refresh);
        on('browser-home', () => navigate(HOME));
        on('browser-real', openForReal);
        on('browser-about', () => Portfolio.dialogs.message('À propos du Navigateur',
            "Navigateur Internet pour Portfolio 98. Connexion 56k non fournie : les pages se chargent quand même."));

        show(HOME);
    }

    return { init, open, openLink };
})();

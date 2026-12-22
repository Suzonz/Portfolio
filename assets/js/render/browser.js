// ============================================================
//  NAVIGATEUR INTERNET (façon fin des années 90)
//  Il n'ouvre que les sites qu'on peut montrer : ceux de `sites`
//  (data/config.js), puis ceux des projets
//  qui ont un `demo` (data/projects.js), sauf les jeux, qui se lancent
//  par leur .exe. Le comportement est dans
//  apps/browser.js.
// ============================================================
Portfolio.renderBrowser = (() => {
    const { escapeHTML, pixel, gesture } = Portfolio.utils;
    const { IMAGES, menuBar } = Portfolio.renderParts;
    const { PX } = Portfolio.assets;

    const HOME = 'about:accueil';

    /** Les sites qu'on peut ouvrir : le site pro, puis un par projet en ligne, sauf les jeux (ils ont leur .exe). */
    const sites = () => [
        ...(portfolioConfig.sites || []),
        ...portfolioConfig.projects
            .filter(p => p.demo && !p.exe)
            .map(p => ({ id: p.id, name: p.name, url: p.demo, pitch: p.pitch || '', icon: p.icon }))
    ];

    const siteIcon = s => `<img src="${IMAGES}${escapeHTML(s.icon || 'icone-internet.svg')}" alt="">`;

    const MENU = menuBar([
        { title: 'Fichier', items: [
            { label: 'Ouvrir dans une vraie fenêtre', cmd: 'browser-real' },
            'sep',
            { label: 'Fermer', action: 'close' }
        ] },
        { title: 'Affichage', items: [
            { label: 'Arrêter', cmd: 'browser-stop' },
            { label: 'Actualiser', cmd: 'browser-refresh' }
        ] },
        { title: 'Aller à', items: [
            { label: 'Précédente', cmd: 'browser-back' },
            { label: 'Suivante', cmd: 'browser-forward' },
            'sep',
            { label: 'Page de démarrage', cmd: 'browser-home' }
        ] },
        { title: '?', items: [{ label: 'À propos du Navigateur', cmd: 'browser-about' }] }
    ]);

    // Les gros boutons de la barre d'outils, avec leur nom dessous
    const STOP = '<svg class="px-icon" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M5 2h6v1h1v1h1v1h1v6h-1v1h-1v1h-1v1H5v-1H4v-1H3v-1H2V5h1V4h1V3h1zM5 5v1h1v1h1v2H6v1H5v1h1v-1h1V9h2v1h1v1h1v-1h-1V9H9V7h1V6h1V5h-1v1H9v1H7V6H6V5z"/></svg>';
    const HOUSE = '<svg class="px-icon" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M7 2h2v1h1v1h1v1h1v1h1v1h1v2h-2v5H9v-4H7v4H3V9H1V7h1V6h1V5h1V4h1V3h2z"/></svg>';
    const button = (web, icon, label) =>
        `<button type="button" class="web-btn" data-web="${web}" title="${escapeHTML(label)}">${icon}<span>${pixel(label)}</span></button>`;

    /** La page de démarrage : une page perso, comme on en faisait à l'époque. */
    function homePage() {
        const list = sites().map(s => `
            <li>
                <a href="${escapeHTML(s.url)}" data-site="${escapeHTML(s.url)}">${siteIcon(s)}<span>${escapeHTML(s.name)}</span></a>
                ${s.pitch ? `<p>${escapeHTML(s.pitch)}</p>` : ''}
            </li>`).join('');
        return `
        <div class="web-home">
            <h1>Bienvenue sur mon coin du Web&nbsp;!</h1>
            <p class="web-marquee"><span>~ Nouveau : tous mes projets en ligne, à visiter sans rien installer ~</span></p>
            <hr>
            <h2>Mes sites en ligne</h2>
            <ul class="web-sites">${list}</ul>
            <hr>
            <p class="web-small">${gesture("Clique sur un site pour l'ouvrir ici.")} Les autres adresses ne sont pas disponibles hors connexion.</p>
            <p class="web-small">Page optimisée pour un affichage en 800 × 600.</p>
        </div>`;
    }

    /** La page d'erreur, quand l'adresse n'est pas un site qu'on peut montrer. */
    function errorPage() {
        return `
        <div class="web-error" hidden>
            <h1>Impossible d'afficher la page</h1>
            <p>La page que vous recherchez n'est pas disponible dans ce navigateur.</p>
            <hr>
            <p>Essayez l'une des solutions suivantes :</p>
            <ul>
                <li>Vérifiez que l'adresse <b class="web-error-address"></b> est correctement orthographiée.</li>
                <li>Ouvrez la <a href="#" data-web="home">page de démarrage</a> pour voir les sites disponibles.</li>
            </ul>
        </div>`;
    }

    function page() {
        const favorites = sites().map(s => `
            <button type="button" class="web-favorite" data-site="${escapeHTML(s.url)}" title="${escapeHTML(s.url)}">
                ${siteIcon(s)}<span>${escapeHTML(s.name)}</span>
            </button>`).join('');
        return `
        ${MENU}
        <form class="web-address-bar">
            <div class="web-toolbar">
                ${button('back', PX.back, 'Précédente')}
                ${button('forward', PX.forward, 'Suivante')}
                ${button('stop', STOP, 'Arrêter')}
                ${button('refresh', PX.refresh, 'Actualiser')}
                ${button('home', HOUSE, 'Démarrage')}
            </div>
            <label for="web-address">${pixel('Adresse')}</label>
            <input id="web-address" class="tb-address web-address" type="text" name="address" value="${HOME}"
                   spellcheck="false" autocomplete="off">
            <button type="submit" class="tb-go" title="Aller à cette adresse">${PX.go}<span>OK</span></button>
        </form>
        <div class="web-body">
            <aside class="web-favorites">
                <p class="web-favorites-title">${pixel('Favoris')}</p>
                ${favorites}
            </aside>
            <div class="web-screen">
                ${homePage()}
                ${errorPage()}
                <iframe class="web-frame" title="Page web" hidden></iframe>
            </div>
        </div>
        <div class="statusbar98">
            <span class="web-status">Terminé</span>
            <span class="status-zone"><img src="${IMAGES}icone-internet.svg" alt="">${pixel('Internet')}</span>
        </div>`;
    }

    return { page, sites, HOME };
})();

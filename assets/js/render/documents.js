// ============================================================
//  DOCUMENTS ET PROGRAMMES
//  Bloc-notes (LISEZMOI, Hello_world, AUTOEXEC.BAT),
//  Mises à jour, visionneuse, jeux (.exe), Assistant Parcours, Messagerie.
//  Leur comportement est dans apps/ (notepad.js, updates.js, viewer.js…).
// ============================================================
Portfolio.renderDocuments = (() => {
    const { escapeHTML, pixel, gesture } = Portfolio.utils;
    const { PX } = Portfolio.assets;
    const { IMAGES, projectImg, fileName, technoById, chips, menuBar } = Portfolio.renderParts;
    const config = portfolioConfig;

    // ---------- BLOC-NOTES ----------
    // Menus : seulement des actions qui marchent vraiment (voir apps/notepad.js)
    const NOTEPAD_MENU = menuBar([
        { title: 'Fichier', items: [{ label: 'Fermer', action: 'close' }] },
        { title: 'Édition', items: [
            { label: 'Tout sélectionner', cmd: 'notepad-select' },
            { label: 'Copier', cmd: 'notepad-copy' }
        ] },
        { title: '?', items: [{ label: 'À propos du Bloc-notes', cmd: 'notepad-about' }] }
    ]);

    const notepad = inner => `${NOTEPAD_MENU}
        <div class="notepad-page" tabindex="0">${inner}</div>`;

    const textFile = text => notepad(`<pre class="notepad-text">${escapeHTML(text)}</pre>`);

    /** LISEZMOI.txt d'un projet : description, captures, points forts, technos. */
    function readme(p) {
        const title = `${p.name.toUpperCase()}\n${'='.repeat(p.name.length)}`;
        const shots = (p.images || []).map((img, i) => `
            <button type="button" class="readme-shot" data-open="img-${p.id}" data-shot="${i}" title="Agrandir ${escapeHTML(fileName(img))}">
                <img src="${projectImg(img)}" alt="Capture ${i + 1} de ${escapeHTML(p.name)}" loading="lazy">
            </button>`).join('');
        const points = (p.points || []).map(pt => `- ${pt}`).join('\n');
        const technos = chips(p.technos);
        return notepad(`
            <pre class="notepad-text">${escapeHTML(title)}</pre>
            <p class="notepad-text">${escapeHTML(p.description)}</p>
            ${shots ? `<div class="readme-shots${p.phone ? ' phone' : ''}">${shots}</div>` : ''}
            ${points ? `<pre class="notepad-text">CE QUE MONTRE LE PROJET\n${escapeHTML(points)}</pre>` : ''}
            ${technos ? `<p class="notepad-text">TECHNOS</p><ul class="chips">${technos}</ul>` : ''}`);
    }

    // ---------- Les petits fichiers texte de Mes documents et de C:\ ----------
    const hello = () => textFile([
        'HELLO WORLD !',
        '=============',
        '',
        "Je suis Suzon, passionnée par l'informatique (et les chats).",
        '',
        "Développeuse en herbe, je partage ici mon parcours, mes projets et l'évolution de mes compétences au fil de mon apprentissage.",
    ].join('\n'));


    /** Ce que l'ordinateur lance au démarrage… version Suzon */
    function autoexec() {
        const now = config.parcours[0];
        return textFile([
            '@ECHO OFF',
            'REM Démarrage du portfolio',
            '',
            'SET NOM=Suzon Robin',
            'SET METIER=Développeuse web et mobile',
            `SET POSTE=${now.titre} (${now.lieu})`,
            `SET LANGUES=${config.langues.map(l => l.split(' ')[0]).join(', ')}`,
            '',
            // Les technos du projet le plus récent
            `PATH=${config.projects[0].technos.slice(0, 6).map(technoById).filter(Boolean)
                .map(t => `C:\\${t.label.toUpperCase().replace(/[^A-Z0-9]/g, '')}`).join(';')}`,
            '',
            'LH C:\\BOISSON\\THE.COM',
            'LH C:\\CHAT\\RONRON.COM',
            '',
            'ECHO Prête à coder !'
        ].join('\n'));
    }

    // ---------- MISES À JOUR (l'évolution des compétences) ----------
    // Comme l'historique des versions d'un logiciel : un cadre par version
    // (cadre à titre de Windows 98), avec les logos des technos apprises.
    // Un projet du portfolio ouvre son dossier (« Dans ce portfolio ») ;
    // les autres, leur dépôt (« Liens GitHub »).
    function projectLinks(refs = []) {
        const inPortfolio = refs.map(r => r.id && config.projects.find(p => p.id === r.id)).filter(Boolean)
            .map(p => `<button type="button" class="btn98 update-project" data-project="${p.id}">${pixel(p.name)}</button>`);
        const github = refs.filter(r => r.url)
            .map(r => `<a class="btn98 update-project" href="${escapeHTML(r.url)}" target="_blank" rel="noopener">${pixel(r.nom)} ${PX.go}</a>`);
        const row = (label, buttons) => buttons.length
            ? `<p class="update-label">${label} :</p><div class="update-projects">${buttons.join('')}</div>` : '';
        return row('Dans ce portfolio', inPortfolio) + row('Liens GitHub', github);
    }

    /**
     * Page 1 : un petit texte d'explication ; puis une version par page, de la
     * plus ancienne à la plus récente. ◀ ▶ pour passer de l'une à l'autre
     * (voir apps/updates.js), et la fenêtre rouvre toujours sur la page 1.
     */
    function versionHistory() {
        const intro = `
            <section class="update-intro" data-version="0">
                <p class="update-title">Bienvenue dans les Mises à jour</p>
                <p>Comme un logiciel, j'ai évolué version après version : chaque page raconte une étape de mon apprentissage, avec les technologies découvertes et les projets réalisés.</p>
                <p>De la version 1.0, mes premières lignes de HTML, à la version ${escapeHTML(config.versions[0].version)}, aujourd'hui.</p>
            </section>`;
        const groups = [...config.versions].reverse().map((v, i) => {
            const technos = chips(v.technos);
            return `
            <fieldset class="group98" data-version="${i + 1}" hidden>
                <legend>${pixel(`Version ${v.version}`)}<span class="update-date">${escapeHTML(v.date)}</span></legend>
                <p class="update-title">${escapeHTML(v.titre)}</p>
                ${v.resume ? `<p class="update-note">${escapeHTML(v.resume)}</p>` : ''}
                ${technos ? `<ul class="chips">${technos}</ul>` : ''}
                ${projectLinks(v.projets)}
            </fieldset>`;
        }).join('');
        return `
        <div class="updates98" data-index="0" tabindex="0">
            <div class="updates-page">
                ${intro}
                ${groups}
            </div>
            <div class="updates-nav">
                <button type="button" class="btn98" data-step="-1" title="Page précédente">${PX.back}</button>
                <span class="updates-count"></span>
                <button type="button" class="btn98" data-step="1" title="Page suivante">${PX.forward}</button>
            </div>
        </div>`;
    }

    // ---------- VISIONNEUSE D'IMAGES ----------
    /**
     * images : [{ src, name }]. ◀ ▶ s'il y en a plusieurs ; zoom − 100 % +.
     * options.page : { width, height } si `src` est une page web à afficher
     *   comme une feuille (le CV : texte sélectionnable, liens cliquables).
     * options.download : un fichier à télécharger (bouton PDF dans la barre).
     */
    function viewer(images, alt, options = {}) {
        const { page } = options;
        const screen = page
            ? `<iframe class="viewer-img viewer-doc" src="${escapeHTML(images[0].src)}" title="${escapeHTML(alt)}"
                       width="${page.width}" height="${page.height}" scrolling="no"></iframe>`
            : `<img class="viewer-img" src="${escapeHTML(images[0].src)}" alt="${escapeHTML(alt)}">`;
        return `
        <div class="viewer" data-images="${escapeHTML(images.map(i => i.src).join('|'))}"
             data-names="${escapeHTML(images.map(i => i.name).join('|'))}" data-index="0" data-scale="1"
             ${page ? `data-page-width="${page.width}" data-page-height="${page.height}"` : ''}
             ${images.length < 2 ? 'data-single' : ''}>
            <div class="viewer-screen"><div class="viewer-page">${screen}</div></div>
            <div class="viewer-bar">
                <button type="button" class="btn98 viewer-nav" data-step="-1" title="Image précédente">${PX.back}</button>
                <span class="viewer-name">${pixel(images[0].name)}</span>
                <span class="viewer-count"></span>
                <button type="button" class="btn98 viewer-nav" data-step="1" title="Image suivante">${PX.forward}</button>
                <span class="viewer-zoom">
                    <button type="button" class="btn98" data-zoom="-1" title="Zoom arrière">-</button>
                    <button type="button" class="btn98 viewer-zoom-level" data-zoom="0" title="Taille de la fenêtre">100%</button>
                    <button type="button" class="btn98" data-zoom="1" title="Zoom avant">+</button>
                </span>
                ${options.download ? `<a class="btn98 viewer-download" href="${escapeHTML(options.download)}" download title="Télécharger en PDF">PDF</a>` : ''}
            </div>
        </div>`;
    }

    /** Les captures d'un projet, dans la visionneuse. */
    const projectShots = p => viewer(p.images.map(img => ({ src: projectImg(img), name: fileName(img) })), `Capture de ${p.name}`);

    // ---------- PROGRAMME (.exe) ----------
    // L'iframe n'est chargée qu'à l'ouverture (voir desktop/windows.js).
    // Un jeu au clavier (exe.keyboard) est remplacé par un message sur écran tactile.
    function program(p) {
        const keyboard = p.exe.keyboard ? ' keyboard-only' : '';
        return `
        ${p.exe.note ? `<p class="exe-note${keyboard}">${escapeHTML(gesture(p.exe.note))}</p>` : ''}
        ${keyboard ? `<p class="exe-mobile">${escapeHTML(p.exe.file)} se joue au clavier : ouvre le portfolio sur un ordinateur pour y jouer.</p>` : ''}
        ${keyboard ? '' : '<p class="exe-rotate">Tourne ton téléphone : ce jeu se joue debout.</p>'}
        <div class="exe-screen${keyboard}">
            <iframe data-src="${escapeHTML(p.exe.url)}" title="${escapeHTML(p.exe.file)}"
                    allow="autoplay; fullscreen" loading="lazy"></iframe>
        </div>`;
    }

    // ---------- ASSISTANT PARCOURS ----------
    // Comme les assistants de Windows 98 : une page d'accueil, puis une étape
    // à la fois (voir apps/wizard.js), avec la liste des dates à gauche.
    // Des débuts à aujourd'hui : chaque « Suivant » rapproche du présent.
    function parcoursWizard() {
        const steps = [...config.parcours].reverse();
        const dates = steps.map((e, i) => `
            <li><button type="button" class="parcours-step" data-step="${i + 1}">
                <span class="parcours-dot" aria-hidden="true"></span><span>${pixel(e.periode)}</span>
            </button></li>`).join('');
        const cards = steps.map((e, i) => `
            <article class="parcours-card" data-card="${i + 1}" hidden>
                <p class="timeline-date">${pixel(e.periode)}</p>
                <h3>${pixel(e.titre)}</h3>
                <p class="timeline-lieu">${escapeHTML(e.lieu)}</p>
                <p>${escapeHTML(e.description)}</p>
            </article>`).join('');
        return `
        <div class="wizard parcours" data-index="0" tabindex="0">
            <div class="wizard-body">
                <aside class="wizard-side">
                    <img class="wizard-art" src="${IMAGES}icone-parcours.svg" alt="">
                    <ol class="parcours-steps">${dates}</ol>
                </aside>
                <div class="wizard-main">
                    <div class="parcours-cards">
                        <article class="parcours-card wizard-welcome" data-card="0">
                            <h3>${pixel("Bienvenue dans l'Assistant Parcours")}</h3>
                            <p>Cet assistant vous guide, étape par étape, de mes débuts à aujourd'hui : expériences, formation et alternance.</p>
                            <p>${gesture('Vous pouvez aussi cliquer directement sur une date.')}</p>
                            <p>${gesture('Cliquez sur Suivant pour continuer.')}</p>
                        </article>
                        ${cards}
                    </div>
                    <p class="parcours-count"></p>
                </div>
            </div>
            <div class="wizard-buttons">
                <button type="button" class="btn98" data-move="-1" disabled>&lt; Precedent</button>
                <button type="button" class="btn98 wizard-next" data-move="1">Suivant &gt;</button>
            </div>
        </div>`;
    }

    // ---------- MESSAGERIE (formulaire de contact, voir apps/contact.js) ----------
    const contactForm = () => `
        <form class="contact-form" novalidate>
            <div class="form-top">
                <div class="identifiant-ext">
                    <div class="identifiant">
                        <label for="name">Nom :</label>
                        <input type="text" id="name" name="name" autocomplete="name" required>
                        <label for="email">E-mail :</label>
                        <input type="email" id="email" name="email" autocomplete="email" required>
                    </div>
                </div>
                <div class="form-btn">
                    <button type="submit" class="send">Envoyer</button>
                    <button type="button" class="cancel">Annuler</button>
                </div>
            </div>
            <div class="form-message">
                <label for="message">Message :</label>
                <textarea name="message" id="message" class="textarea" required></textarea>
            </div>
        </form>`;

    return { readme, hello, autoexec, versionHistory, viewer, projectShots, program, parcoursWizard, contactForm };
})();

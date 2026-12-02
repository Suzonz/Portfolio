// ============================================================
//  RACCOURCIS GLISSÉS SUR LE BUREAU
//  Comme sous Windows 98 : un élément d'un dossier (programme, fichier,
//  dossier, lien) lâché sur le bureau y crée un raccourci, avec la petite
//  flèche ; l'original reste dans son dossier. Le raccourci ouvre la même
//  chose, se range sur la grille du bureau et part à la Corbeille comme
//  les autres icônes. La liste est retenue dans le navigateur.
// ============================================================
Portfolio.shortcuts = (() => {
    const { pixel, storage } = Portfolio.utils;
    const STORAGE_KEY = 'portfolio-shortcuts';
    const ARROW = '<img class="shortcut-arrow" src="./assets/images/raccourci.svg" alt="" draggable="false">';

    const saved = () => storage.get(STORAGE_KEY) || [];
    const container = () => document.getElementById('icons-shortcuts-container');
    const idOf = ({ kind, view, label }) =>
        `lnk-${`${kind}-${view}-${label}`.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

    /** Un élément d'un dossier peut-il devenir un raccourci ? (pas la Corbeille, ni les messages) */
    const canLink = el => !!el.closest('.explorer-view') && !el.dataset.say && !el.dataset.restore
        && el.closest('.file')?.dataset.kind !== 'corbeille';

    /** Où est l'élément : fenêtre, dossier, nom (de quoi le retrouver au prochain chargement). */
    function describe(el) {
        const view = el.closest('.explorer-view');
        return { kind: el.closest('.file').dataset.kind, view: view.dataset.view, label: el.querySelector('.item-label').textContent };
    }

    /** L'élément d'origine (dans la fenêtre modèle, pas une copie). */
    const source = ({ kind, view, label }) =>
        [...document.querySelectorAll(`.file[data-file="${kind}"] .explorer-view[data-view="${view}"] .folder-item`)]
            .find(el => el.querySelector('.item-label').textContent === label);

    /** Ce que le raccourci ouvre, et son adresse (pour ses Propriétés). */
    function targetOf(el, ref) {
        const { nav, go, open, href } = el.dataset;
        const address = `${el.closest('.explorer-view').dataset.address}\\${ref.label}`;
        return { kind: ref.kind, nav, go, open, href, address };
    }

    function build(el, ref) {
        const icon = document.createElement('div');
        icon.className = 'icon';
        icon.tabIndex = 0;
        icon.dataset.file = idOf(ref);
        icon.dataset.shortcut = '';
        icon.dataset.target = JSON.stringify(targetOf(el, ref));
        icon.innerHTML = `
            <div class="img-wrapper">${el.querySelector('.item-icon').innerHTML}${ARROW}</div>
            <p>${pixel(ref.label)}</p>`;
        // Logo d'un dossier de projet : redessiné en pixels dans la copie
        icon.querySelectorAll('[data-pixel-src]').forEach(Portfolio.folderLogos.pixelate);
        return icon;
    }

    function insert(el, ref, at) {
        const icon = build(el, ref);
        container().appendChild(icon);
        Portfolio.icons.add(icon, at);
        Portfolio.labels.fit(icon.querySelector('p'));
        return icon;
    }

    /** Lâché sur le bureau (`at` : point de l'écran) : crée le raccourci, ou déplace celui qui existe. */
    function add(el, at) {
        if (!canLink(el)) return;
        const ref = describe(el);
        const existing = document.querySelector(`.icon[data-file="${idOf(ref)}"]`);
        if (existing) {
            if (existing.classList.contains('in-trash')) return Portfolio.trash.restore([`icon:${existing.dataset.file}`], at);
            return Portfolio.icons.show(existing, at);
        }
        storage.set(STORAGE_KEY, [...saved(), ref]);
        insert(el, ref, at);
    }

    /** Supprimé pour de bon (vidé de la Corbeille) : il ne reviendra plus. */
    function forget(icon) {
        storage.set(STORAGE_KEY, saved().filter(ref => idOf(ref) !== icon.dataset.file));
        Portfolio.icons.remove(icon);
    }

    function open(icon) {
        const t = JSON.parse(icon.dataset.target);
        if (t.href) return Portfolio.browser.openLink(t.href); // site d'un projet : dans le Navigateur
        if (t.nav) return Portfolio.navigation.openNew(t.kind, t.nav);
        Portfolio.windows.open(t.go || t.open);
    }

    const address = icon => JSON.parse(icon.dataset.target).address;

    /** Au chargement : les raccourcis créés lors des visites précédentes. */
    function init() {
        saved().forEach(ref => {
            const el = source(ref);
            if (el) insert(el, ref);
        });
    }

    return { init, add, forget, open, canLink, address };
})();

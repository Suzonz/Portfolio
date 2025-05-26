document.addEventListener('DOMContentLoaded', () => {
    // Sélection et gestion des icônes du bureau
    document.querySelectorAll('.icon').forEach(icon => {
        const imgWrapper = icon.querySelector('.img-wrapper');
        const p = icon.querySelector('p');

        icon.addEventListener('click', (e) => {
            e.stopPropagation();
            const allImgWrappers = document.querySelectorAll('.img-wrapper');
            const allPs = document.querySelectorAll('.icon p');

            if (e.ctrlKey) {
                imgWrapper.classList.toggle('selected');
                p.classList.toggle('selected');
            } else {
                allImgWrappers.forEach(iw => iw.classList.remove('selected'));
                allPs.forEach(t => t.classList.remove('selected'));
                imgWrapper.classList.add('selected');
                p.classList.add('selected');
            }
        });
    });

    // Désélectionner tout si clic hors icônes
    document.addEventListener('click', () => {
        const allImgWrappers = document.querySelectorAll('.img-wrapper');
        const allPs = document.querySelectorAll('.icon p');
        allImgWrappers.forEach(iw => iw.classList.remove('selected'));
        allPs.forEach(t => t.classList.remove('selected'));
    });

    // Gestion des fenêtres façon Windows
    const icons = document.querySelectorAll('.icon');
    const minimizedWindowsBar = document.querySelector('.minimized-windows');
    let topZ = 100;

    function bringToFront(file) {
        topZ++;
        file.style.zIndex = topZ;
    }

    function updateActiveTab() {
        const visibles = Array.from(document.querySelectorAll('.file:not(.hidden)'));
        // Retire .active de toutes les fenêtres et tous les onglets
        document.querySelectorAll('.file').forEach(f => f.classList.remove('active'));
        document.querySelectorAll('.minimized-tab').forEach(tab => tab.classList.remove('active'));
        if (visibles.length === 0) return;
        // Cherche celle qui a le plus gros z-index (ou la seule, si une seule)
        let topFile = visibles[0];
        let maxZ = parseInt(topFile.style.zIndex) || 0;
        for (let i = 1; i < visibles.length; i++) {
            const z = parseInt(visibles[i].style.zIndex) || 0;
            if (z > maxZ) {
                maxZ = z;
                topFile = visibles[i];
            }
        }
        // Ajoute .active à la fenêtre au premier plan
        topFile.classList.add('active');
        // Ajoute .active à l'onglet correspondant
        const fileName = topFile.dataset.file;
        const tab = document.querySelector(`.minimized-tab[data-file="${fileName}"]`);
        if (tab) tab.classList.add('active');
    }

    // Double-clic sur une icône : ouvrir la fenêtre et créer l'onglet barre des tâches
    icons.forEach(icon => {
        icon.addEventListener('dblclick', () => {
            const fileName = icon.dataset.file;
            const file = document.querySelector(`.file[data-file="${fileName}"]`);
            if (file) {
                file.classList.remove('hidden');
                bringToFront(file);
                if (!document.querySelector(`.minimized-tab[data-file="${fileName}"]`)) {
                    const tab = document.createElement('div');
                    tab.className = 'minimized-tab';
                    tab.dataset.file = fileName;
                    tab.textContent = file.querySelector('.windows-bar p').textContent || fileName;

                    tab.addEventListener('click', () => {
                        file.classList.remove('hidden');
                        bringToFront(file);
                        updateActiveTab();
                    });

                    minimizedWindowsBar.appendChild(tab);
                    updateActiveTab();
                } else {
                    updateActiveTab();
                }
            }
        });
    });

    // Clique sur l’onglet barre des tâches (restaure la fenêtre et la met devant)
    minimizedWindowsBar.addEventListener('click', (e) => {
        if (e.target.classList.contains('minimized-tab')) {
            const fileName = e.target.dataset.file;
            const file = document.querySelector(`.file[data-file="${fileName}"]`);
            if (file) {
                file.classList.remove('hidden');
                bringToFront(file);
                updateActiveTab();
            }
        }
    });

    // Clique sur une fenêtre déjà ouverte : elle passe devant
    document.querySelectorAll('.file').forEach(file => {
        file.addEventListener('mousedown', () => {
            bringToFront(file);
            updateActiveTab();
        });
    });

    // Boutons "fermer"
    document.querySelectorAll('.bar-button.close').forEach(img => {
        img.parentElement.addEventListener('click', () => {
            const windowFile = img.closest('.file');
            if (windowFile) {
                windowFile.classList.add('hidden');
                windowFile.classList.remove('fullscreen');
                const fileName = windowFile.dataset.file;
                const tab = document.querySelector(`.minimized-tab[data-file="${fileName}"]`);
                if (tab) tab.remove();
                updateActiveTab();
            }
        });
    });

    // Boutons "agrandir"
    document.querySelectorAll('.enlarge-btn').forEach(button => {
        button.addEventListener('click', () => {
            const windowFile = button.closest('.file');
            if (windowFile) {
                windowFile.classList.toggle('fullscreen');
                bringToFront(windowFile);
                updateActiveTab();
            }
        });
    });

    // Boutons "réduire"
    document.querySelectorAll('.bar-button.reduce').forEach(img => {
        img.parentElement.addEventListener('click', () => {
            const windowFile = img.closest('.file');
            if (windowFile) {
                windowFile.classList.add('hidden');
                windowFile.classList.remove('fullscreen');
                updateActiveTab();
            }
        });
    });

    // Gestion du formulaire de contact
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        // Bouton "Annuler"
        const cancelBtn = contactForm.querySelector('button.close');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', function () {
                const file = contactForm.closest('.file');
                if (file) file.classList.add('hidden');
                contactForm.reset();
                updateActiveTab();
            });
        }

        // Bouton "Envoyer"
        const sendBtn = contactForm.querySelector('button.send');
        if (sendBtn) {
            sendBtn.addEventListener('click', function (e) {
                e.preventDefault();
                const file = contactForm.closest('.file');
                if (file) file.classList.add('hidden');
                contactForm.reset();
                updateActiveTab();
            });
        }
    }

    // --- DRAG & DROP WINDOWS-LIKE CORRIGÉ ---
    document.querySelectorAll('.file').forEach(file => {
        const bar = file.querySelector('.windows-bar');
        if (!bar) return;

        let isDragging = false;
        let startX = 0, startY = 0, startLeft = 0, startTop = 0;

        bar.addEventListener('mousedown', function (e) {
            if (e.target.closest('.bar-buttons')) return;

            const rect = file.getBoundingClientRect();

            // Important : annuler transform AVANT tout changement
            if (getComputedStyle(file).transform !== 'none') {
                file.style.transform = 'none';
                file.style.left = rect.left + window.scrollX + 'px';
                file.style.top = rect.top + window.scrollY + 'px';
            }

            // Important : figer la largeur exacte, SANS forcer la hauteur
            file.style.width = rect.width + 'px';

            // Lancer le drag
            isDragging = true;
            bringToFront(file);
            updateActiveTab();

            startX = e.clientX;
            startY = e.clientY;
            startLeft = parseInt(file.style.left, 10) || 0;
            startTop = parseInt(file.style.top, 10) || 0;

            document.body.style.userSelect = 'none';

            function onMouseMove(ev) {
                if (!isDragging) return;
                const dx = ev.clientX - startX;
                const dy = ev.clientY - startY;
                file.style.position = 'absolute';
                file.style.left = (startLeft + dx) + 'px';
                file.style.top = (startTop + dy) + 'px';
            }

            function onMouseUp() {
                isDragging = false;
                document.body.style.userSelect = '';
                document.removeEventListener('mousemove', onMouseMove);
                document.removeEventListener('mouseup', onMouseUp);
            }

            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
        });

    });

});

document.querySelectorAll('.icon').forEach(icon => {
    let isDragging = false;
    let startX, startY, origX, origY;
    const gridSizeX = 200;
    const gridSizeY = 115;
    const iconWidth = 180;
    const iconHeight = 110;
    const offsetX = 0;
    const offsetY = 0

    icon.style.position = 'relative';

    icon.addEventListener('mousedown', (e) => {
        e.preventDefault();

        isDragging = true;

        startX = e.clientX;
        startY = e.clientY;

        const style = window.getComputedStyle(icon);
        // On enlève l'offset ici pour avoir la position "snappable"
        origX = (parseInt(style.left) || 0) - offsetX;
        origY = (parseInt(style.top) || 0) - offsetY;

        document.body.style.userSelect = 'none';

        function onMouseMove(ev) {
            if (!isDragging) return;
            const dx = ev.clientX - startX;
            const dy = ev.clientY - startY;
            icon.style.left = (origX + dx + offsetX) + 'px';
            icon.style.top = (origY + dy + offsetY) + 'px';
        }

        function onMouseUp() {
            if (!isDragging) return;
            isDragging = false;

            let left = parseInt(icon.style.left) || 0;
            let top = parseInt(icon.style.top) || 0;

            // On enlève le offset avant le snap
            left = left - offsetX;
            top = top - offsetY;

            // Snap sur la grille
            left = Math.round(left / gridSizeX) * gridSizeX;
            top = Math.round(top / gridSizeY) * gridSizeY;

            // On remet le offset après le snap
            left = left + offsetX;
            top = top + offsetY;

            icon.style.left = left + 'px';
            icon.style.top = top + 'px';

            document.body.style.userSelect = '';
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        }

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    });
});

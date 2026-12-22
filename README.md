# Portfolio 98

Le portfolio de Suzon Robin, développeuse web et mobile, présenté comme un bureau Windows 98 : on ouvre des dossiers, on double-clique sur des fichiers, on lance des programmes.

## Ce qu'on y trouve

Le bureau montre, comme sous Windows 98, le **Poste de travail**, **Mes documents**, **Internet** et la **Corbeille**, plus quatre raccourcis : **Projets**, **Parcours**, **CV** et **Contact**. Tout est rangé comme sur un vrai disque :

- `C:\Mes documents` : **Projets** (un dossier par projet, avec un `LISEZMOI.txt`, les captures, les liens et parfois le programme `.exe` à lancer ; un sous-dossier **Projets Ri7** pour ceux de la formation ; et **Mises à jour**, l'évolution des compétences version après version, avec ◀ ▶ et un lien vers chaque projet), **Technologies** (un double-clic ouvre leurs *Propriétés* : quand elles ont été apprises, et les projets où elles servent), le **CV** et quelques fichiers personnels.
- `C:\Program Files` : les logiciels, **Parcours.exe** (un assistant qui déroule le parcours étape par étape), **Messagerie.exe**, **Internet.exe** (un navigateur de l'époque, qui ouvre mon portfolio pro et les sites des projets en ligne) et les jeux.
- **Poste de travail** : les lecteurs, le disque C: et le **CD du jeu** en D: : comme un CD à lancement automatique, il porte le nom et l'icône du jeu, et un double-clic le démarre.
- **Menu Démarrer** : tout l'essentiel d'un coup d'œil (Mes documents, Projets, Technologies, Parcours, CV, Contact), puis *Arrêter…*
- Et quelques clins d'œil à trouver (`AUTOEXEC.BAT`, clic droit > *Propriétés*…).

## Comme un vrai Windows 98

- Fenêtres ouvertes en cascade, déplaçables, redimensionnables, réduites dans la barre des tâches, agrandies par un double-clic sur leur barre de titre.
- Menu système : clic sur l'icône du titre, clic droit sur la barre de titre ou sur l'onglet, `Alt + Espace`. Un double-clic sur l'icône ferme la fenêtre, `Alt + F4` aussi.
- Explorateur avec barre de menus, historique (◀ ▶), dossier parent, barre d'adresse modifiable (`C:\Mes documents\Projets`, `parcours`, `technologies`…) et barre d'état.
- Icônes du bureau déplaçables (positions retenues), sélection au lasso, `Ctrl + clic`, flèches du clavier et `Entrée`.
- Boîtes de dialogue modales avec leurs sons, boîte *Arrêt de Windows*, thème jour / nuit.
- Sur téléphone, les fenêtres s'ouvrent en plein écran et un simple appui suffit.

## Technique

HTML, CSS et JavaScript, sans framework ni étape de compilation. Les sons passent par la Web Audio API (fichiers de `assets/sounds/`, venant de Pixabay), les petites icônes sont dessinées en SVG pixel par pixel.

```
index.html
assets/
  css/
    style.css            bureau, polices, fond d'écran jour / nuit
    icons.css            icônes du bureau
    windows.css          cadre des fenêtres
    windows98.css        éléments Windows 98 (barres de défilement, menus, pointeur…)
    explorer.css         explorateur : barre d'outils, panneau, dossiers, sélection
    taskbar.css          barre des tâches et zone de notification
    window-bars.css      barre de titre, Agrandir / Restaurer, fenêtre inactive
    apps/                une feuille par application (Bloc-notes, visionneuse,
                         Mises à jour, programmes, Assistant, Technologies,
                         Navigateur, boîtes de dialogue)
    mobile.css           téléphones et petites tablettes
  js/
    data/                le contenu (les seuls fichiers à modifier)
      config.js            contact, langues, bureau, menu Démarrer
      projects.js          les projets
      technos.js           les technologies et méthodes
      history.js           les Mises à jour et le Parcours
    core/utils.js        outils communs
    render/              le HTML : briques communes (parts), dossiers (explorer),
                         documents et programmes (documents), Navigateur (browser),
                         bureau (windows),
                         dessins pixel (assets)
    desktop/             fenêtres, explorateur (sélection), navigation (historique,
                         adresses), logos des dossiers, icônes du bureau
    apps/                visionneuse, Bloc-notes, Assistant, Technologies,
                         Mises à jour, Contact, Navigateur
    shell/               sons, boîtes de dialogue, menus, menu Démarrer, barre des tâches
    main.js              démarrage
  images/  font/  cursor/  sounds/
```

Pour changer le contenu, il suffit de modifier les fichiers de `assets/js/data/` : chacun explique en tête ce qu'il contient.

## Lancer en local

Le site est statique : n'importe quel petit serveur suffit, par exemple :

```bash
npx serve .
```

puis ouvrir l'adresse affichée.

Le formulaire de contact ouvre la messagerie du visiteur. Pour un envoi direct, renseigner un identifiant [Formspree](https://formspree.io) dans `contact.formspreeId` (fichier `assets/js/data/config.js`).

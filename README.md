# Portfolio 98

Le portfolio de Suzon Robin, développeuse web et mobile, présenté comme un bureau Windows 98 : on ouvre des dossiers, on double-clique sur des fichiers, on lance des programmes.

## Ce qu'on y trouve

Le bureau montre, comme sous Windows 98, le **Poste de travail**, **Mes documents** et la **Corbeille**, plus trois raccourcis : **Projets**, **CV** et **Contact**. Tout est rangé comme sur un vrai disque :

- `C:\Mes documents` : **Projets** (un dossier par projet, avec un `LISEZMOI.txt`, les captures, les liens et parfois le programme `.exe` à lancer ; et **Mises à jour**, l'évolution des compétences version après version, avec ◀ ▶ et les liens GitHub), **Technologies** (un double-clic ouvre leurs *Propriétés* : quand elles ont été apprises, et les projets où elles servent), le **CV** et quelques fichiers personnels.
- `C:\Program Files` : les logiciels, **Parcours.exe** (un assistant qui déroule le parcours étape par étape), **Messagerie.exe** et les jeux.
- **Poste de travail** : les lecteurs, le disque C: et le **CD du jeu** en D: : comme un CD à lancement automatique, il porte le nom et l'icône du jeu, et un double-clic le démarre.
- **Menu Démarrer** : tout l'essentiel d'un coup d'œil (Mes documents, Projets, Technologies, Parcours, CV, Contact), puis *Arrêter…*
- Et quelques clins d'œil à trouver (`AUTOEXEC.BAT`, clic droit > *Propriétés*…).

## Comme un vrai Windows 98

- Fenêtres déplaçables, redimensionnables, réduites dans la barre des tâches, agrandies par un double-clic sur leur barre de titre.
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
  css/                 styles (bureau, fenêtres, explorateur, mobile)
  js/
    data/config.js     tout le contenu : projets, technos, parcours, contact
    core/utils.js      outils communs
    render/            HTML des fenêtres et dessins pixel
    desktop/           fenêtres, explorateur, icônes du bureau
    apps/              visionneuse, Bloc-notes, Assistant, Technologies, Contact
    shell/             sons, boîtes de dialogue, menus, menu Démarrer, barre des tâches
    main.js            démarrage
  images/  font/  cursor/  sounds/
```

Pour changer le contenu, il suffit de modifier `assets/js/data/config.js`.

## Lancer en local

Le site est statique : n'importe quel petit serveur suffit, par exemple :

```bash
npx serve .
```

puis ouvrir l'adresse affichée.

Le formulaire de contact ouvre la messagerie du visiteur. Pour un envoi direct, renseigner un identifiant [Formspree](https://formspree.io) dans `contact.formspreeId` (fichier `config.js`).

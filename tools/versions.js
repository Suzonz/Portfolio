// ============================================================
//  EMPREINTES DES FICHIERS (contre le cache des navigateurs)
//  Ajoute à chaque CSS et JS de index.html une empreinte de son
//  contenu : style.css?v=3f2a91c0. Quand un fichier change, son
//  empreinte change, et les navigateurs le téléchargent à nouveau
//  au lieu de garder l'ancienne copie.
//
//  À lancer avant chaque commit qui modifie un CSS ou un JS :
//      node tools/versions.js
// ============================================================
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.join(__dirname, '..');
const indexFile = path.join(root, 'index.html');
const html = fs.readFileSync(indexFile, 'utf8');

const updated = html.replace(/((?:src|href)="\.\/(assets\/[^"?]+\.(?:js|css)))(?:\?v=[^"]*)?"/g, (match, attr, file) => {
    const full = path.join(root, file);
    if (!fs.existsSync(full)) return match;
    const hash = crypto.createHash('md5').update(fs.readFileSync(full)).digest('hex').slice(0, 8);
    return `${attr}?v=${hash}"`;
});

if (updated !== html) {
    fs.writeFileSync(indexFile, updated);
    console.log('index.html : empreintes mises à jour');
}

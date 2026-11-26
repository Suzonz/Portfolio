// ============================================================
//  LOGOS DES DOSSIERS EN PIXEL ART
//  Le logo est recadré (marges unies retirées), réduit à LOGO_PIXELS
//  pixels, puis affiché sans lissage : ses pixels ont la taille de
//  ceux du dossier (voir render/assets.js, openFolder).
// ============================================================
Portfolio.folderLogos = (() => {
    const LOGO_PIXELS = 20;
    const WORK_SIZE = 128;

    function pixelateLogo(el) {
        const img = new Image();
        img.onload = () => {
            const big = document.createElement('canvas');
            big.width = big.height = WORK_SIZE;
            const bctx = big.getContext('2d', { willReadFrequently: true });
            bctx.drawImage(img, 0, 0, WORK_SIZE, WORK_SIZE);
            const data = bctx.getImageData(0, 0, WORK_SIZE, WORK_SIZE).data;
            const bg = data.slice(0, 4); // couleur du coin = couleur de fond
            const diff = i => Math.abs(data[i] - bg[0]) + Math.abs(data[i + 1] - bg[1]) + Math.abs(data[i + 2] - bg[2]);
            const isBackground = i => data[i + 3] < 40 || (bg[3] > 200 && diff(i) < 40);

            // Cadre du dessin (sans les marges)
            let x0 = WORK_SIZE, y0 = WORK_SIZE, x1 = 0, y1 = 0;
            for (let y = 0; y < WORK_SIZE; y++) {
                for (let x = 0; x < WORK_SIZE; x++) {
                    if (isBackground((y * WORK_SIZE + x) * 4)) continue;
                    x0 = Math.min(x0, x); y0 = Math.min(y0, y);
                    x1 = Math.max(x1, x); y1 = Math.max(y1, y);
                }
            }
            if (x1 < x0) { x0 = y0 = 0; x1 = y1 = WORK_SIZE - 1; }
            const size = Math.max(x1 - x0, y1 - y0) + 1;
            const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;

            const small = document.createElement('canvas');
            small.width = small.height = LOGO_PIXELS;
            const sctx = small.getContext('2d');
            sctx.imageSmoothingQuality = 'high';
            sctx.drawImage(big, cx - size / 2, cy - size / 2, size, size, 0, 0, LOGO_PIXELS, LOGO_PIXELS);

            // Pixels nets : chaque pixel est plein ou transparent
            const out = sctx.getImageData(0, 0, LOGO_PIXELS, LOGO_PIXELS);
            for (let i = 0; i < out.data.length; i += 4) {
                const close = Math.abs(out.data[i] - bg[0]) + Math.abs(out.data[i + 1] - bg[1]) + Math.abs(out.data[i + 2] - bg[2]) < 60;
                out.data[i + 3] = out.data[i + 3] < 110 || (bg[3] > 200 && close) ? 0 : 255;
            }
            sctx.putImageData(out, 0, 0);
            el.setAttribute('href', small.toDataURL());
        };
        img.src = el.dataset.pixelSrc;
    }

    function init() {
        document.querySelectorAll('[data-pixel-src]').forEach(pixelateLogo);
    }

    return { init, pixelate: pixelateLogo };
})();

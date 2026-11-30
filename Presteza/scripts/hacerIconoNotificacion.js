const path = require('path');
const sharp = require('sharp');

const assets = path.join(__dirname, '..', 'assets');
const outSmall = path.join(assets, 'notification-icon.png');
const outLarge = path.join(assets, 'notification-large-icon.png');
const iconApp = path.join(assets, 'icon.png');

// Silueta blanca rellena (ala + P), transparente. Legible en status bar.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <g fill="#FFFFFF">
    <path d="M14 36c12-22 30-30 44-32 0 8-4 16-10 24-9 10-20 15-30 17 0-3-2-6-4-9z"/>
    <path d="M18 48c14-6 24-2 30 8-1 8-6 14-14 16-10 2-20-2-26-8 4-5 7-11 10-16z"/>
    <path d="M44 16h22c13 0 22 9 22 20s-9 20-22 20H55v24H44V16zm13 11v18h8c7 0 11-4 11-9s-4-9-11-9h-8z"/>
    <path d="M36 68c9 11 22 14 34 7 2 3 1 7-2 9-15 9-32 5-40-10 3-2 5-4 8-6z"/>
  </g>
</svg>`;

async function main() {
  await sharp(Buffer.from(svg)).png().toFile(outSmall);

  // Icono grande a color (bandeja expandida): círculo del logo.
  await sharp(iconApp)
    .extract({ left: 128, top: 128, width: 768, height: 768 })
    .resize(192, 192)
    .png()
    .toFile(outLarge);

  const meta = await sharp(outSmall).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let opaque = 0;
  for (let i = 3; i < meta.data.length; i += 4) {
    if (meta.data[i] > 0) opaque += 1;
  }
  console.log('OK', {
    small: outSmall,
    large: outLarge,
    opaquePixels: opaque,
    total: meta.info.width * meta.info.height,
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

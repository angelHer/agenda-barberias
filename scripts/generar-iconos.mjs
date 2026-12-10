// Generates the PWA icons in public/icons from one SVG (run: node scripts/generar-iconos.mjs).
import sharp from "sharp";

const tijeras = (escala) => `
  <g transform="translate(256 256) scale(${escala}) translate(-12 -12)" fill="none" stroke="#e9a55b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/>
  </g>`;
const svg = (radio, escala) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" rx="${radio}" fill="#16181d"/>${tijeras(escala)}</svg>`);

const salidas = [
  { archivo: "icon-192.png", tamano: 192, radio: 96, escala: 13 },
  { archivo: "icon-512.png", tamano: 512, radio: 96, escala: 13 },
  { archivo: "icon-maskable-512.png", tamano: 512, radio: 0, escala: 9 },
  { archivo: "apple-touch-icon.png", tamano: 180, radio: 0, escala: 12 },
];
for (const s of salidas) await sharp(svg(s.radio, s.escala)).resize(s.tamano, s.tamano).png().toFile(`public/icons/${s.archivo}`);
console.log("Íconos generados en public/icons");

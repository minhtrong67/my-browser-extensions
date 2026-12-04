// Renders the extension icons (16/32/48/128 + 512) in a Material 3 Expressive style:
// a flat 9-lobe "cookie" container, capture-frame corners and a layered photo card. No gradients or shadows.
// Run: npm run build:icons
import sharp from "sharp";
import { writeFileSync, mkdirSync } from "node:fs";

// Color roles (seed #0F6CBD, vibrant scheme)
const C = { primary: "#0060AB", container: "#D3E3FF", tonal: "#A3C9FF", sun: "#FFC94D" };

// Smooth scalloped container: r(theta) = R0 + A * cos(n * theta)
function cookie(n = 9, r0 = 59.5, a = 3.2, c = 64) {
  const pts = [];
  for (let i = 0; i < 360; i++) {
    const th = (2 * Math.PI * i) / 360 - Math.PI / 2;
    const r = r0 + a * Math.cos(n * th + (n * Math.PI) / 2);
    pts.push(`${(c + r * Math.cos(th)).toFixed(2)} ${(c + r * Math.sin(th)).toFixed(2)}`);
  }
  return "M" + pts.join(" L") + "Z";
}
const shape = cookie();

// Full mark (>= 48px)
const full = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <title>SmartShot</title>
  <path d="${shape}" fill="${C.primary}"/>
  <g fill="none" stroke="${C.tonal}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
    <path d="M46 28H38a8 8 0 0 0-8 8v8"/>
    <path d="M82 28h8a8 8 0 0 1 8 8v8"/>
    <path d="M46 100h-8a8 8 0 0 1-8-8v-8"/>
    <path d="M82 100h8a8 8 0 0 0 8-8v-8"/>
  </g>
  <rect x="38" y="52" width="52" height="40" rx="11" fill="${C.tonal}"/>
  <rect x="38" y="44" width="52" height="40" rx="11" fill="${C.container}"/>
  <clipPath id="c"><rect x="38" y="44" width="52" height="40" rx="11"/></clipPath>
  <g clip-path="url(#c)">
    <circle cx="75" cy="57" r="5.5" fill="${C.sun}"/>
    <path d="M36 86 55 62a3 3 0 0 1 4.8 0L73 79l5-5.5a3 3 0 0 1 4.6 0L92 86z" fill="${C.primary}"/>
  </g>
</svg>`;

// Simplified for tiny sizes: thicker frame, one flat card
const small = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <path d="${shape}" fill="${C.primary}"/>
  <g fill="none" stroke="${C.container}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round">
    <path d="M48 26H38a10 10 0 0 0-10 10v10"/>
    <path d="M80 26h10a10 10 0 0 1 10 10v10"/>
    <path d="M48 102H38a10 10 0 0 1-10-10V82"/>
    <path d="M80 102h10a10 10 0 0 0 10-10V82"/>
  </g>
  <rect x="42" y="46" width="44" height="38" rx="9" fill="${C.container}"/>
  <circle cx="73" cy="58" r="5" fill="${C.sun}"/>
  <path d="M42 84 58 64l10 12 6-6 12 14z" fill="${C.primary}"/>
</svg>`;

mkdirSync("icons", { recursive: true });
writeFileSync("icons/icon.svg", full);
for (const size of [16, 32, 48, 128]) {
  const src = size <= 32 ? small : full;
  await sharp(Buffer.from(src), { density: Math.max(72, (size / 128) * 72 * 8) })
    .resize(size, size).png({ compressionLevel: 9 }).toFile(`icons/icon${size}.png`);
}
// Larger raster for the Web Store listing / social previews.
await sharp(Buffer.from(full), { density: 600 }).resize(512, 512).png().toFile("icons/icon512.png");
console.log("icons written");

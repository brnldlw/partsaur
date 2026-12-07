// Generates the app icon, Android adaptive icon layers, splash and notification icons
// from the Partsaur "P" logo (same as app/icon.svg on the website).
// Run from the repo root (uses the website's sharp): node mobile/scripts/make-icons.mjs
import sharp from "sharp";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "assets");
const ORANGE = "#ec6a0c";

// Bold "P" drawn as a shape (no font needed), centered on a 1024 canvas.
const P = (fill, scale = 1) =>
  `<path transform="translate(512 512) scale(${scale}) translate(-545 -515)" fill="${fill}" fill-rule="evenodd"
    d="M330 230 H570 A190 190 0 0 1 570 610 H490 V800 H330 Z M490 370 H560 A50 50 0 0 1 560 470 H490 Z"/>`;
const svg = (body, bg) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">` +
      `${bg ? `<rect width="1024" height="1024" fill="${bg}"/>` : ""}${body}</svg>`,
  );
const write = (buf, name, size) =>
  (size ? sharp(buf).resize(size, size) : sharp(buf)).png().toFile(join(OUT, name));

await write(svg(P("#ffffff"), ORANGE), "icon.png");
await write(svg(P("#ffffff"), ORANGE), "favicon.png", 48);
// Android adaptive icon: logo inside the center safe zone, orange background layer.
await write(svg(P("#ffffff", 0.62)), "android-icon-foreground.png");
await write(svg("", ORANGE), "android-icon-background.png");
await write(svg(P("#ffffff", 0.62)), "android-icon-monochrome.png");
// Splash: white P on the orange splash background.
await write(svg(P("#ffffff")), "splash-icon.png");
// Android status-bar notification icon: white on transparent.
await write(svg(P("#ffffff", 0.9)), "notification-icon.png", 96);
console.log("Icons written to", OUT);

// Runs after `cap add android` (in GitHub Actions). It:
// 1. copies the Firebase SDK and fonts into www/ so the app starts without internet,
// 2. adds the camera permission for delivery photos,
// 3. signs every build with the same fixed key, so updates install over the old app,
// 4. draws the app icons and splash screens, and puts the logo inside the app.
//    If assets/ holds an image named icon.png / icon.jpg / icon.jpeg / icon.webp, that image is used.
//    Otherwise the drawn logo in assets/logo.svg is used.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const copy = (from, to) => { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); };

for (const f of ['firebase-app-compat.js', 'firebase-firestore-compat.js']) copy(`node_modules/firebase/${f}`, `www/vendor/${f}`);
for (const [pkg, file, weights] of [['outfit', 'outfit', [500, 600, 700]], ['nunito-sans', 'nunito-sans', [400, 600, 700]]])
  for (const w of weights) copy(`node_modules/@fontsource/${pkg}/files/${file}-latin-${w}-normal.woff2`, `www/fonts/${file}-latin-${w}-normal.woff2`);

const manifest = 'android/app/src/main/AndroidManifest.xml';
let xml = fs.readFileSync(manifest, 'utf8');
if (!xml.includes('android.permission.CAMERA')) {
  xml = xml.replace('<uses-permission android:name="android.permission.INTERNET" />',
    '<uses-permission android:name="android.permission.INTERNET" />\n    <uses-permission android:name="android.permission.CAMERA" />\n    <uses-feature android:name="android.hardware.camera" android:required="false" />');
  fs.writeFileSync(manifest, xml);
}

// Sign every build with the same key (assets/debug-keystore.b64), so a new APK installs over the old one.
// Without this, each cloud build makes a fresh key and Android refuses the update ("package conflicts").
fs.writeFileSync('android/app/hobbyloop-debug.keystore', Buffer.from(fs.readFileSync('assets/debug-keystore.b64', 'utf8').replace(/\s+/g, ''), 'base64'));
const gradle = 'android/app/build.gradle';
let g = fs.readFileSync(gradle, 'utf8');
if (!g.includes('hobbyloop-debug.keystore')) {
  g = g.replace(/^android \{/m, "android {\n    signingConfigs {\n        debug {\n            storeFile file('hobbyloop-debug.keystore')\n            storePassword 'android'\n            keyAlias 'androiddebugkey'\n            keyPassword 'android'\n        }\n    }");
  fs.writeFileSync(gradle, g);
}

// Pick the logo: an uploaded picture wins over the drawn SVG.
const custom = fs.readdirSync('assets').find(f => /^icon\.(png|jpe?g|webp)$/i.test(f));
const source = custom ? fs.readFileSync(path.join('assets', custom)) : fs.readFileSync('assets/logo.svg');
const logoPng = (px) => sharp(source, custom ? {} : { density: 600 }).resize(px, px, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: custom ? 1 : 0 } }).png().toBuffer();
console.log(`Hobby Loop: using ${custom ? 'assets/' + custom : 'assets/logo.svg'} for the icon`);

// Shares of the canvas the logo fills. A photo-style logo has its own white ground, so it can fill more.
const share = custom ? { square: 0.94, round: 0.94, foreground: 0.62, splash: 0.55 } : { square: 0.74, round: 0.74, foreground: 0.58, splash: 0.32 };
const res = 'android/app/src/main/res';
async function draw(file, kind) {
  const { width: w, height: h } = await sharp(file).metadata();
  const size = Math.round(Math.min(w, h) * share[kind]);
  const bg = kind === 'foreground' && !custom ? { r: 0, g: 0, b: 0, alpha: 0 } : { r: 255, g: 255, b: 255, alpha: 1 };
  const layers = [{ input: await logoPng(size), left: Math.round((w - size) / 2), top: Math.round((h - size) / 2) }];
  if (kind === 'round') layers.push({ input: Buffer.from(`<svg width="${w}" height="${h}"><circle cx="${w / 2}" cy="${h / 2}" r="${w / 2}" fill="#fff"/></svg>`), blend: 'dest-in' });
  fs.writeFileSync(file, await sharp({ create: { width: w, height: h, channels: 4, background: bg } }).composite(layers).png().toBuffer());
}
for (const dir of fs.readdirSync(res)) {
  for (const name of ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png', 'splash.png']) {
    const file = path.join(res, dir, name);
    if (!fs.existsSync(file)) continue;
    await draw(file, name === 'splash.png' ? 'splash' : name === 'ic_launcher_foreground.png' ? 'foreground' : name === 'ic_launcher_round.png' ? 'round' : 'square');
  }
}
fs.writeFileSync(path.join(res, 'values', 'ic_launcher_background.xml'), '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#FFFFFF</color>\n</resources>\n');

// Put the uploaded logo inside the app too (opening screen, splash, sidebar, lock screen).
if (custom) {
  fs.writeFileSync('www/icon.png', await logoPng(384));
  const core = 'www/js/core.js';
  fs.writeFileSync(core, fs.readFileSync(core, 'utf8').replace(/const LOGO=`<svg[\s\S]*?<\/svg>`;/,
    "const LOGO='<img src=\"icon.png\" alt=\"Hobby Loop\" style=\"max-width:100%;max-height:100%;object-fit:contain;display:block\">';"));
  const page = 'www/index.html';
  fs.writeFileSync(page, fs.readFileSync(page, 'utf8').replace('.logo svg{width:96px;height:96px}', '.logo svg,.logo img{width:128px;height:128px}'));
}
console.log('Hobby Loop: assets, camera permission and icons ready');

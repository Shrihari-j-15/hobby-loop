// Runs after `cap add android` (in GitHub Actions). It:
// 1. copies the Firebase SDK and fonts into www/ so the app starts without internet,
// 2. adds the camera permission for delivery photos,
// 3. draws the Hobby Loop app icons and splash screens from assets/logo.svg.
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

const logo = fs.readFileSync('assets/logo.svg');
const res = 'android/app/src/main/res';
const logoPng = (px) => sharp(logo, { density: 600 }).resize(px, px).png().toBuffer();
async function draw(file, kind) {
  const { width: w, height: h } = await sharp(file).metadata();
  const side = Math.min(w, h);
  const size = Math.round(side * (kind === 'foreground' ? 0.58 : kind === 'splash' ? 0.32 : 0.74));
  const bg = kind === 'foreground' ? { r: 0, g: 0, b: 0, alpha: 0 } : { r: 255, g: 255, b: 255, alpha: 1 };
  const layers = [{ input: await logoPng(size), left: Math.round((w - size) / 2), top: Math.round((h - size) / 2) }];
  if (kind === 'round') layers.push({ input: Buffer.from(`<svg width="${w}" height="${h}"><circle cx="${w / 2}" cy="${h / 2}" r="${w / 2}" fill="#fff"/></svg>`), blend: 'dest-in' });
  const out = await sharp({ create: { width: w, height: h, channels: 4, background: bg } }).composite(layers).png().toBuffer();
  fs.writeFileSync(file, out);
}
for (const dir of fs.readdirSync(res)) {
  for (const name of ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png', 'splash.png']) {
    const file = path.join(res, dir, name);
    if (!fs.existsSync(file)) continue;
    await draw(file, name === 'splash.png' ? 'splash' : name === 'ic_launcher_foreground.png' ? 'foreground' : name === 'ic_launcher_round.png' ? 'round' : 'square');
  }
}
console.log('Hobby Loop: assets, camera permission and icons ready');

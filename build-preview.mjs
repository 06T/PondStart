// Package the exact extension modules and assets for a double-clickable file:// preview.
// No server or build dependencies are needed.
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const root = new URL('./extension/', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
async function data(path, mime) {
 const bytes = await readFile(new URL(path, root));
 return 'data:' + mime + ';base64,' + bytes.toString('base64');
}

let page = await read('newtab.html');
for (const path of ['styles.css']) {
 const css = await read(path);
 page = page.replace('<link rel="stylesheet" href="' + path + '">', () => '<style>' + css + '</style>');
}
for (const path of ['assets/pondstart48.png', 'assets/pondstart.png']) {
 page = page.replace(path, await data(path, 'image/png'));
}

// Data URLs have no relative base. Map each dependency once so every module
// (including the pond) uses the same live store in the standalone preview.
const modules = {};
for (const path of ['habitat.mjs','environment.mjs','pond-files.mjs','current.mjs','weather-data.mjs', 'effects.mjs', 'weather.mjs', 'sky.mjs', 'core.mjs', 'store.mjs', 'settings.mjs', 'presets.mjs', 'shuffle.mjs', 'pondstart.mjs', 'logo.mjs', 'wildlife.mjs', 'creatures.mjs', 'pond.mjs', 'app.mjs']) {
 let js = (await read(path)).replace(/from '\.\/([\w-]+\.mjs)'/g, "from '$1'");
 for (const icon of new Set(js.match(/assets\/icons\/[\w-]+\.svg/g))) {
  js = js.replaceAll(icon, await data(icon, 'image/svg+xml'));
 }
 modules[path] = 'data:text/javascript;base64,' + Buffer.from(js).toString('base64');
}
const imports = JSON.stringify({imports: modules});
page = page.replace('<meta charset="utf-8">', () => '<meta charset="utf-8"><script type="importmap">' + imports + '</script>');
page = page.replace(/<script type="module" src="([^"]+)"><\/script>/g, (_, path) =>
 '<script type="module">import "' + path + '";</script>');
if (/<(?:link|img|script)\b[^>]*\s(?:href|src)="(?!data:)/i.test(page)) {
 throw Error('Unbundled asset in the preview');
}
// The preview embeds all scripts and styles. Hash the exact inline text so
// only the generated bootstrap, import map and stylesheet can run inline.
const digest = source => "'sha256-" + createHash('sha256').update(source.replace(/\r\n?/g, '\n')).digest('base64') + "'";
const hashes = tag => Array.from(page.matchAll(new RegExp('<'+tag+'\\b[^>]*>([\\s\\S]*?)</'+tag+'>','gi')), m=>digest(m[1])).join(' ');
const policy = JSON.parse(await read('manifest.json')).content_security_policy.extension_pages
 .replace("script-src 'self'", 'script-src data: ' + hashes('script'))
 .replace("style-src 'self'", 'style-src ' + hashes('style'))
 .replace("img-src 'self'", 'img-src');
page = page.replace('<meta charset="utf-8">', () => '<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="' + policy + '">');
await writeFile(new URL('PondStart-Preview.html', import.meta.url), page);

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { access, readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { builtInPonds, defaults, sceneSettings, validateBackup } from './extension/core.mjs';
import { importPond } from './extension/pond-files.mjs';

const path = name => new URL(name, import.meta.url);
const text = name => readFile(path(name), 'utf8');
const json = async name => JSON.parse(await text(name));

const manifest = await json('extension/manifest.json');
assert.equal(manifest.version, (await json('package.json')).version);
assert.equal(await text('extension/LICENSE'), await text('LICENSE'));
for (const asset of [manifest.chrome_url_overrides.newtab, ...Object.values(manifest.icons)]) {
  await access(path('extension/' + asset));
}

const modules = (await readdir(path('extension/'))).filter(name => name.endsWith('.mjs'));
for (const name of modules) {
  execFileSync(process.execPath, ['--check', fileURLToPath(path('extension/' + name))], {stdio:'inherit'});
}

const settings = validateBackup(defaults);
for (const pond of builtInPonds) {
  validateBackup({...settings, ...sceneSettings(settings, pond)});
}
const examples = (await readdir(path('examples/'))).filter(name => name.endsWith('.pond.json'));
for (const name of examples) importPond(await json('examples/' + name), []);

console.log('PondStart', manifest.version, 'verified', modules.length, 'modules,', builtInPonds.length, 'ponds and', examples.length, 'example files.');

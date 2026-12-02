import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sourcePath = resolve(root, 'honglingjin-baoliao.main.js');
const manifestPath = resolve(root, 'honglingjin-baoliao.manifest.json');
const bundlePath = resolve(root, 'honglingjin-baoliao.idjplugin');

const source = readFileSync(sourcePath, 'utf8');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const hash = 'sha256-' + createHash('sha256').update(source, 'utf8').digest('base64');

manifest.update = {
  ...(manifest.update ?? {}),
  url: 'https://my-name-is-alan.github.io/idj-plugins/packages/honglingjin-baoliao.idjplugin',
};
manifest.integrity = {
  ...(manifest.integrity ?? {}),
  files: { [manifest.entry]: hash },
};

writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
writeFileSync(
  bundlePath,
  JSON.stringify({ manifest, files: { [manifest.entry]: source } }, null, 2) + '\n',
);

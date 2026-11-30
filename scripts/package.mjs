// Packages the plug-in as etalii-adp-<version>.vsix, the name every ADP host gives its download; a pre-release
// (scripts/pre-release.mjs) as a pre-release.
import { spawnSync } from 'node:child_process';
import { readFileSync, rmSync, readdirSync } from 'node:fs';
import { isPreRelease } from './pre-release.mjs';

const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
for (const file of readdirSync('.')) {
  if (file.endsWith('.vsix')) rmSync(file);
}
const file = `etalii-adp-${version}.vsix`;
// A pre-release is packaged as one: the stores then offer it only to those who chose pre-releases.
const result = spawnSync('npx', ['vsce', 'package', '--no-dependencies', ...(isPreRelease(version) ? ['--pre-release'] : []), '--out', file], { stdio: 'inherit', shell: true });
process.exit(result.status ?? 1);
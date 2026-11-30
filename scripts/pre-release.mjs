// Whether a version of the plug-in is a pre-release. From 0.3.0 on, a version whose minor number is odd is one:
// the Visual Studio Marketplace takes a pre-release and a release as versions of one sequence, and recommends
// major.EVEN.patch for a release and major.ODD.patch for a pre-release, so that somebody who chose pre-releases is
// given the newest of either. The versions before 0.3.0 were all releases.
//
//   node scripts/pre-release.mjs            prints true or false for the version in package.json
//   node scripts/pre-release.mjs 0.3.1      for the version given
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export function isPreRelease(version) {
  const [major, minor] = version.split('.').map(Number);
  if (!Number.isInteger(major) || !Number.isInteger(minor)) return false;
  return (major > 0 || minor >= 3) && minor % 2 === 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(String(isPreRelease(process.argv[2] ?? JSON.parse(readFileSync('package.json', 'utf8')).version)));
}

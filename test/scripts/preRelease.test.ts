import { describe, expect, it } from 'vitest';
// @ts-expect-error a script, without types
import { isPreRelease } from '../../scripts/pre-release.mjs';

// Which versions of the plug-in are pre-releases (docs/development.md, "Pre-releases"): from 0.3.0 on, those whose
// minor number is odd. The stores hold both kinds in one sequence of versions, and this is how they are told apart.
describe('a pre-release', () => {
  it('is a version with an odd minor number, from 0.3.0 on', () => {
    for (const version of ['0.3.0', '0.3.12', '0.5.1', '1.1.0', '2.7.3']) expect(isPreRelease(version), version).toBe(true);
  });

  it('is no version with an even minor number, and none of the releases before 0.3.0', () => {
    for (const version of ['0.1.0', '0.1.2', '0.2.7', '0.4.0', '1.0.0', '1.2.9', 'nonsense']) expect(isPreRelease(version), version).toBe(false);
  });
});

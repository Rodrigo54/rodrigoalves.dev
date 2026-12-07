// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { measureCodeContrast, measureContrast } from './contrast.ts';

const codeContrast = { light: await measureCodeContrast('light'), dark: await measureCodeContrast('dark') };

describe.each(['light', 'dark'] as const)('contraste do tema no esquema %s', (scheme) => {
  it.each(measureContrast(scheme))('$name atinge o mínimo de $minRatio:1', ({ ratio, minRatio }) => {
    expect(ratio).toBeGreaterThanOrEqual(minRatio);
  });

  it.each(codeContrast[scheme])('$name atinge o mínimo de $minRatio:1', ({ ratio, minRatio }) => {
    expect(ratio).toBeGreaterThanOrEqual(minRatio);
  });
});

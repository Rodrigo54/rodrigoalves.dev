import { describe, expect, it } from 'vitest';

import { measureContrast } from './contrast.ts';

describe.each(['light', 'dark'] as const)('contraste do tema no esquema %s', (scheme) => {
  it.each(measureContrast(scheme))('$name atinge o mínimo de $minRatio:1', ({ ratio, minRatio }) => {
    expect(ratio).toBeGreaterThanOrEqual(minRatio);
  });
});

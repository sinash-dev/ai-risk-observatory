import { describe, expect, it } from 'vitest';
import { FRAMEWORKS } from '../../data/frameworks';
import { frameworkToc } from '../Frameworks';

describe('guide contents (T-15)', () => {
  it('has at most 10 items and no truncated label for every guide', () => {
    for (const f of FRAMEWORKS) {
      const toc = frameworkToc(f);
      expect(toc.length, f.id).toBeLessThanOrEqual(10);
      for (const t of toc) expect(t.label, f.id).not.toMatch(/…|\.\.\./);
    }
  });
  it('lists an extra section by its full title when there is room', () => {
    const f = FRAMEWORKS.find((x) => (x.extras?.length ?? 0) === 1);
    if (!f) return;
    expect(frameworkToc(f).some((t) => t.label === f.extras![0].title)).toBe(true);
  });
  it('every extra section stays reachable: listed itself or through the first one', () => {
    for (const f of FRAMEWORKS) {
      const ids = frameworkToc(f).map((t) => t.id);
      if ((f.extras?.length ?? 0) > 0) expect(ids, f.id).toContain('more-0');
    }
  });
});

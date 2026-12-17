import { describe, it, expect } from 'vitest';
import {
  distributeIncreases,
  compressSequence,
  generatePattern,
  normalizeParams,
  toQuery,
  fromQuery,
} from '../src/js/generator/pattern.js';

describe('distributeIncreases', () => {
  it('returns exact length prev and exact count k of increases for multiple combinations', () => {
    const cases = [
      [6, 6, 0],
      [12, 6, 0],
      [18, 6, 1],
      [24, 6, 2],
      [10, 4, 0],
      [10, 4, 2],
      [14, 5, 1],
      [16, 7, 3],
      [8, 8, 2],
    ];

    for (const [prev, k, offset] of cases) {
      const seq = distributeIncreases(prev, k, offset);
      expect(seq).toHaveLength(prev);
      const incCount = seq.filter((item) => item === 'inc').length;
      expect(incCount).toBe(k);
    }
  });
});

describe('generatePattern', () => {
  it('computes classic 6-base single crochet totals (6, 12, 18, 24...)', () => {
    const pattern = generatePattern({
      rounds: 6,
      stitch: 'sc',
      baseCount: 6,
      increasesPerRound: 6,
      staggered: false,
      terms: 'es',
    });

    expect(pattern.rounds.map((r) => r.total)).toEqual([6, 12, 18, 24, 30, 36]);
    expect(pattern.rounds[2].text).toContain('*1 pb, aum* ×6');
    expect(pattern.rounds[4].text).toContain('*3 pb, aum* ×6');
  });

  it('keeps exact round stitch totals when staggered increases are enabled', () => {
    const pattern = generatePattern({
      rounds: 8,
      stitch: 'sc',
      baseCount: 6,
      increasesPerRound: 6,
      staggered: true,
      terms: 'es',
    });

    expect(pattern.rounds.map((r) => r.total)).toEqual([6, 12, 18, 24, 30, 36, 42, 48]);
    // Round 4 (even, prev=18, k=6, offset=1) staggers increases symmetrically
    expect(pattern.rounds[3].text).toContain('*1 pb, aum, 1 pb* ×6 (24)');
    // Verify every round's sequence sums to round.total
    for (let i = 1; i < pattern.rounds.length; i++) {
      const r = pattern.rounds[i];
      const computed = r.seq.reduce((acc, item) => acc + (item === 'inc' ? 2 : 1), 0);
      expect(computed).toBe(r.total);
    }
  });

  it('supports US terminology and color change annotations', () => {
    const pattern = generatePattern({
      rounds: 4,
      stitch: 'dc',
      baseCount: 12,
      increasesPerRound: 12,
      staggered: false,
      palette: ['#111111', '#7A1F2B'],
      colorEvery: 2,
      terms: 'us',
    });

    expect(pattern.rounds[0].text).toContain('12 dc in MR (12)');
    expect(pattern.rounds[2].text).toContain('Switch to color B.');
  });
});

describe('compressSequence', () => {
  it('formats staggered 24-stitch periodic round cleanly', () => {
    const seq = distributeIncreases(24, 6, 2);
    expect(compressSequence(seq, 'pb', 'aum')).toBe('*1 pb, aum, 2 pb* ×6');
  });

  it('compresses non-periodic sequence with leading/trailing partial and middle repeat', () => {
    const seq = [
      'st', 'inc',
      'st', 'st', 'st', 'inc',
      'st', 'st', 'st', 'inc',
      'st',
    ];
    expect(compressSequence(seq, 'pb', 'aum')).toBe('1 pb, aum, *3 pb, aum* ×2, 1 pb');
  });
});

describe('normalizeParams and URL query serialization', () => {
  it('clamps out-of-range parameters safely', () => {
    const norm = normalizeParams({
      rounds: 999,
      stitch: 'invalid',
      baseCount: 1,
      increasesPerRound: 100,
      colorEvery: -4,
      palette: ['not-a-hex', '#7a1f2b'],
      terms: 'fr',
    });

    expect(norm.rounds).toBe(40);
    expect(norm.stitch).toBe('sc');
    expect(norm.baseCount).toBe(4);
    expect(norm.increasesPerRound).toBe(24);
    expect(norm.colorEvery).toBe(1);
    expect(norm.palette).toEqual(['#7A1F2B']);
    expect(norm.terms).toBe('es');
  });

  it('round-trips params via toQuery and fromQuery', () => {
    const original = normalizeParams({
      rounds: 14,
      stitch: 'hdc',
      baseCount: 8,
      increasesPerRound: 8,
      staggered: false,
      palette: ['#7A1F2B', '#C9A87C', '#111111'],
      colorEvery: 3,
      terms: 'us',
    });

    const query = toQuery(original);
    const parsed = fromQuery(query);
    expect(parsed).toEqual(original);
  });
});

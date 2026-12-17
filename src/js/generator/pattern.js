/**
 * Pure circular crochet pattern generator (no DOM dependencies).
 */

export const STITCHES = {
  sc: {
    id: 'sc',
    es: 'pb',
    us: 'sc',
    nameEs: 'Punto bajo',
    nameUs: 'Single crochet',
    base: 6,
    heightCm: 0.5,
    closingChains: 1,
  },
  hdc: {
    id: 'hdc',
    es: 'mpa',
    us: 'hdc',
    nameEs: 'Medio punto alto',
    nameUs: 'Half double crochet',
    base: 8,
    heightCm: 0.75,
    closingChains: 2,
  },
  dc: {
    id: 'dc',
    es: 'pa',
    us: 'dc',
    nameEs: 'Punto alto',
    nameUs: 'Double crochet',
    base: 12,
    heightCm: 1.0,
    closingChains: 3,
  },
};

export const DEFAULT_PALETTE = ['#7A1F2B', '#111111', '#C9A87C'];

export const PALETTE_PRESETS = [
  { name: 'Estudio', colors: ['#7A1F2B', '#111111', '#C9A87C'] },
  { name: 'Monocromo', colors: ['#111111', '#5A5650', '#B5AFA6'] },
  { name: 'Terracota', colors: ['#8C3B2B', '#C97B4B', '#E3C598', '#2C2825'] },
  { name: 'Botánico', colors: ['#283D34', '#6E8575', '#D6CEBF'] },
];

const HEX_RE = /^#[0-9A-Fa-f]{6}$/;

export function sanitizeHex(color, fallback = '#111111') {
  if (typeof color !== 'string') return fallback;
  const trimmed = color.trim();
  if (HEX_RE.test(trimmed)) return trimmed.toUpperCase();
  if (/^[0-9A-Fa-f]{6}$/.test(trimmed)) return `#${trimmed.toUpperCase()}`;
  return fallback;
}

function clampInt(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

export function normalizeParams(raw = {}) {
  const stitch = Object.hasOwn(STITCHES, raw.stitch) ? raw.stitch : 'sc';
  const stitchMeta = STITCHES[stitch];

  const rounds = clampInt(raw.rounds, 1, 40, 8);
  const baseCount = clampInt(raw.baseCount, 4, 16, stitchMeta.base);
  const increasesPerRound = clampInt(raw.increasesPerRound, 1, 24, baseCount);
  const staggered = raw.staggered !== undefined ? Boolean(raw.staggered) : true;
  const colorEvery = clampInt(raw.colorEvery, 1, 10, 2);
  const terms = raw.terms === 'us' ? 'us' : 'es';

  let palette = Array.isArray(raw.palette)
    ? raw.palette.map((c) => sanitizeHex(c, '')).filter(Boolean)
    : DEFAULT_PALETTE.slice();

  if (palette.length === 0) {
    palette = DEFAULT_PALETTE.slice();
  }
  if (palette.length > 6) {
    palette = palette.slice(0, 6);
  }

  return {
    rounds,
    stitch,
    baseCount,
    increasesPerRound,
    staggered,
    palette,
    colorEvery,
    terms,
  };
}

/**
 * Distributes `k` increases evenly across `prev` stitches using Bresenham-style spacing,
 * shifted left by `offset` positions mod `prev` so staggered rounds avoid stacked corners.
 */
export function distributeIncreases(prev, k, offset = 0) {
  if (prev <= 0) return [];
  const safeK = Math.min(Math.max(0, Math.round(k)), prev);
  const seq = Array(prev).fill('st');
  if (safeK === 0) return seq;

  const normOffset = ((Math.round(offset) % prev) + prev) % prev;
  for (let i = 0; i < safeK; i++) {
    const baseIdx = Math.floor(((i + 1) * prev) / safeK) - 1;
    const shifted = ((baseIdx - normOffset) % prev + prev) % prev;
    seq[shifted] = 'inc';
  }
  return seq;
}

function formatRuns(slice, stLabel, incLabel) {
  if (slice.length === 0) return '';
  const parts = [];
  let current = slice[0];
  let count = 1;

  for (let i = 1; i <= slice.length; i++) {
    if (i < slice.length && slice[i] === current) {
      count += 1;
    } else {
      const label = current === 'inc' ? incLabel : stLabel;
      if (current === 'inc' && count === 1) {
        parts.push(incLabel);
      } else {
        parts.push(`${count} ${label}`);
      }
      if (i < slice.length) {
        current = slice[i];
        count = 1;
      }
    }
  }
  return parts.join(', ');
}

function arraysEqual(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

/**
 * Compresses a round sequence of 'st' | 'inc' into concise crochet notation.
 */
export function compressSequence(seq, stLabel, incLabel) {
  const n = seq.length;
  if (n === 0) return '';
  if (seq.every((x) => x === 'st')) return `${n} ${stLabel}`;
  if (seq.every((x) => x === 'inc')) return `${n} ${incLabel}`;

  // 1. Check exact full-round periodic repetition
  for (let L = 1; L <= Math.floor(n / 2); L++) {
    if (n % L !== 0) continue;
    const unit = seq.slice(0, L);
    let matches = true;
    for (let pos = L; pos < n; pos += L) {
      if (!arraysEqual(unit, seq.slice(pos, pos + L))) {
        matches = false;
        break;
      }
    }
    if (matches) {
      return `*${formatRuns(unit, stLabel, incLabel)}* ×${n / L}`;
    }
  }

  // 2. Check for leading partial + *unit* ×m + trailing partial
  //    Prefer starts at 0 or right after an 'inc' so stitch runs aren't split awkwardly.
  let best = null;
  for (let start = 0; start < n - 1; start++) {
    if (start > 0 && seq[start - 1] !== 'inc') continue;
    for (let L = 2; L <= Math.floor((n - start) / 2); L++) {
      if (seq[start + L - 1] !== 'inc') continue;
      const unit = seq.slice(start, start + L);
      let m = 1;
      while (start + (m + 1) * L <= n) {
        if (arraysEqual(unit, seq.slice(start + m * L, start + (m + 1) * L))) {
          m += 1;
        } else {
          break;
        }
      }
      if (m >= 2) {
        const covered = m * L;
        if (!best || covered > best.covered || (covered === best.covered && L < best.L)) {
          best = { start, L, m, covered, unit };
        }
      }
    }
  }

  if (best) {
    const segments = [];
    if (best.start > 0) {
      segments.push(formatRuns(seq.slice(0, best.start), stLabel, incLabel));
    }
    segments.push(`*${formatRuns(best.unit, stLabel, incLabel)}* ×${best.m}`);
    const tailStart = best.start + best.covered;
    if (tailStart < n) {
      segments.push(formatRuns(seq.slice(tailStart), stLabel, incLabel));
    }
    return segments.join(', ');
  }

  return formatRuns(seq, stLabel, incLabel);
}

export function generatePattern(rawParams = {}) {
  const params = normalizeParams(rawParams);
  const stitchMeta = STITCHES[params.stitch];
  const stLabel = stitchMeta[params.terms];
  const incLabel = params.terms === 'es' ? 'aum' : 'inc';
  const mrLabel = params.terms === 'es' ? 'anillo mágico' : 'MR';
  const slLabel = params.terms === 'es' ? 'pd' : 'sl st';
  const chLabel = params.terms === 'es' ? 'cad' : 'ch';

  const rounds = [];
  let prevTotal = 0;
  let totalStitches = 0;
  let prevColorIdx = -1;

  for (let r = 1; r <= params.rounds; r++) {
    const colorIdx = Math.floor((r - 1) / params.colorEvery) % params.palette.length;
    const color = params.palette[colorIdx];
    const colorChanged = r > 1 && colorIdx !== prevColorIdx;
    const colorLetter = String.fromCharCode(65 + colorIdx);
    prevColorIdx = colorIdx;

    if (r === 1) {
      const seq = Array(params.baseCount).fill('st');
      prevTotal = params.baseCount;
      totalStitches += prevTotal;
      const text =
        params.terms === 'es'
          ? `${params.baseCount} ${stLabel} en ${mrLabel} (${prevTotal})`
          : `${params.baseCount} ${stLabel} in ${mrLabel} (${prevTotal})`;
      rounds.push({
        n: 1,
        total: prevTotal,
        increases: 0,
        seq,
        color,
        colorIndex: colorIdx,
        colorLetter,
        colorChanged: false,
        text,
      });
      continue;
    }

    const roundIncreases = Math.min(params.increasesPerRound, prevTotal);
    const gap = roundIncreases > 0 ? Math.floor(prevTotal / roundIncreases) : 0;
    const offset = params.staggered && r % 2 === 0 ? Math.floor(gap / 2) : 0;
    const seq = distributeIncreases(prevTotal, roundIncreases, offset);
    const roundTotal = prevTotal + roundIncreases;
    const body = compressSequence(seq, stLabel, incLabel);
    const colorNote = colorChanged
      ? params.terms === 'es'
        ? `Cambia a color ${colorLetter}. `
        : `Switch to color ${colorLetter}. `
      : '';

    rounds.push({
      n: r,
      total: roundTotal,
      increases: roundIncreases,
      seq,
      color,
      colorIndex: colorIdx,
      colorLetter,
      colorChanged,
      text: `${colorNote}${body} (${roundTotal})`,
    });

    prevTotal = roundTotal;
    totalStitches += roundTotal;
  }

  const closingNote =
    params.terms === 'es'
      ? `Cierra cada vuelta con 1 ${slLabel} en el primer punto y sube con ${stitchMeta.closingChains} ${chLabel} (no cuentan como punto).`
      : `Join each round with 1 ${slLabel} into the first stitch and chain ${stitchMeta.closingChains} ${chLabel} (does not count as a stitch).`;

  const legend =
    params.terms === 'es'
      ? `Abreviaturas: ${stLabel} = ${stitchMeta.nameEs.toLowerCase()} · aum = aumento (2 ${stLabel} en el mismo punto) · pd = punto deslizado · cad = cadeneta.`
      : `Abbreviations: ${stLabel} = ${stitchMeta.nameUs.toLowerCase()} · inc = increase (2 ${stLabel} in same st) · sl st = slip stitch · ch = chain · MR = magic ring.`;

  const estDiameterCm = Number((2 * params.rounds * stitchMeta.heightCm).toFixed(1));

  return {
    params,
    stitchMeta,
    rounds,
    totalStitches,
    estDiameterCm,
    legend,
    closingNote,
  };
}

export function toQuery(rawParams) {
  const p = normalizeParams(rawParams);
  const qs = new URLSearchParams();
  qs.set('r', String(p.rounds));
  qs.set('s', p.stitch);
  qs.set('b', String(p.baseCount));
  qs.set('i', String(p.increasesPerRound));
  qs.set('stg', p.staggered ? '1' : '0');
  qs.set('pal', p.palette.map((c) => c.slice(1)).join('-'));
  qs.set('ce', String(p.colorEvery));
  qs.set('t', p.terms);
  return `?${qs.toString()}`;
}

export function fromQuery(search) {
  if (!search) return normalizeParams();
  const qs = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const stitch = qs.get('s') || undefined;
  const palRaw = qs.get('pal');
  const palette = palRaw
    ? palRaw
        .split('-')
        .map((c) => sanitizeHex(c, ''))
        .filter(Boolean)
    : undefined;

  return normalizeParams({
    rounds: qs.get('r') ?? undefined,
    stitch,
    baseCount: qs.get('b') ?? undefined,
    increasesPerRound: qs.get('i') ?? undefined,
    staggered: qs.has('stg') ? qs.get('stg') !== '0' : undefined,
    palette,
    colorEvery: qs.get('ce') ?? undefined,
    terms: qs.get('t') ?? undefined,
  });
}

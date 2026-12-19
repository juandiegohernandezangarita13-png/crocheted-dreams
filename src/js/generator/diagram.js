import { sanitizeHex } from './pattern.js';

function round2(n) {
  return Math.round(n * 100) / 100;
}

function polar(cx, cy, r, theta) {
  return [round2(cx + r * Math.cos(theta)), round2(cy + r * Math.sin(theta))];
}

/**
 * Draws one stitch arm from (x0, y0) to (x1, y1) according to stitch type.
 */
function stitchArmPaths(stitch, x0, y0, x1, y1, headSize) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  // Perpendicular unit vector
  const px = -uy;
  const py = ux;

  if (stitch === 'sc') {
    // '×' symbol centered around 60% outward along the arm
    const mx = x0 + dx * 0.56;
    const my = y0 + dy * 0.56;
    const r = Math.min(headSize, len * 0.42);
    const a1x = round2(mx - ux * r - px * r);
    const a1y = round2(my - uy * r - py * r);
    const a2x = round2(mx + ux * r + px * r);
    const a2y = round2(my + uy * r + py * r);
    const b1x = round2(mx - ux * r + px * r);
    const b1y = round2(my - uy * r + py * r);
    const b2x = round2(mx + ux * r - px * r);
    const b2y = round2(my + uy * r - py * r);
    return `<path d="M${a1x} ${a1y}L${a2x} ${a2y}M${b1x} ${b1y}L${b2x} ${b2y}"/>`;
  }

  // Stem for hdc ('T') and dc ('T' + crossbar)
  const cap = Math.min(headSize * 0.95, len * 0.42);
  const c1x = round2(x1 - px * cap);
  const c1y = round2(y1 - py * cap);
  const c2x = round2(x1 + px * cap);
  const c2y = round2(y1 + py * cap);

  let d = `M${round2(x0)} ${round2(y0)}L${round2(x1)} ${round2(y1)}M${c1x} ${c1y}L${c2x} ${c2y}`;

  if (stitch === 'dc') {
    const mx = x0 + dx * 0.54;
    const my = y0 + dy * 0.54;
    const s = cap * 0.85;
    const s1x = round2(mx - px * s - ux * s * 0.45);
    const s1y = round2(my - py * s - uy * s * 0.45);
    const s2x = round2(mx + px * s + ux * s * 0.45);
    const s2y = round2(my + py * s + uy * s * 0.45);
    d += `M${s1x} ${s1y}L${s2x} ${s2y}`;
  }

  return `<path d="${d}"/>`;
}

/**
 * Builds a complete, standalone SVG string for the circular crochet pattern.
 */
export function buildSVG(pattern, options = {}) {
  const size = Number(options.size) || 800;
  const showNumbers = options.showNumbers !== false;
  const includeBackground = options.includeBackground !== false;

  const { rounds, params } = pattern;
  const totalRounds = rounds.length;
  const cx = size / 2;
  const cy = size / 2;
  const margin = 32;
  const mrRadius = Math.max(10, Math.min(24, (size / 2 - margin) / (totalRounds + 1.5)));
  const ringWidth = (size / 2 - margin - mrRadius) / Math.max(1, totalRounds);
  const strokeWidth = Math.max(0.85, Math.min(2.1, ringWidth * 0.085));
  const headSize = Math.max(2.6, Math.min(8.5, ringWidth * 0.24));
  const pad = Math.max(1.5, ringWidth * 0.14);

  const ariaLabel =
    params.terms === 'es'
      ? `Diagrama radial de crochet de ${totalRounds} vueltas`
      : `Radial crochet diagram with ${totalRounds} rounds`;

  const chunks = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${ariaLabel}">`,
  ];

  if (includeBackground) {
    chunks.push(`<rect width="${size}" height="${size}" fill="#FFFFFF"/>`);
  }

  // Guide rings
  chunks.push('<g fill="none" stroke="#111111" stroke-opacity="0.1" stroke-dasharray="2 3">');
  for (let r = 1; r <= totalRounds; r++) {
    const rOuter = round2(mrRadius + r * ringWidth);
    chunks.push(`<circle cx="${cx}" cy="${cy}" r="${rOuter}" stroke-width="0.8"/>`);
  }
  chunks.push('</g>');

  // Magic ring center
  const firstColor = sanitizeHex(rounds[0]?.color, '#111111');
  chunks.push(
    `<circle cx="${cx}" cy="${cy}" r="${round2(mrRadius)}" fill="none" stroke="${firstColor}" stroke-width="${round2(strokeWidth * 1.15)}"/>`
  );
  chunks.push(
    `<circle cx="${cx}" cy="${cy}" r="${round2(Math.max(2.5, mrRadius * 0.28))}" fill="${firstColor}" fill-opacity="0.2"/>`
  );

  // Stitches per round
  for (let idx = 0; idx < totalRounds; idx++) {
    const round = rounds[idx];
    const rInner = mrRadius + idx * ringWidth + pad;
    const rOuter = mrRadius + (idx + 1) * ringWidth - pad;
    const color = sanitizeHex(round.color, '#111111');
    const totalSlots = round.total;

    const roundPaths = [];
    let slot = 0;

    for (let i = 0; i < round.seq.length; i++) {
      const item = round.seq[i];
      if (item === 'inc') {
        const theta1 = -Math.PI / 2 + ((slot + 0.5) / totalSlots) * Math.PI * 2;
        const theta2 = -Math.PI / 2 + ((slot + 1.5) / totalSlots) * Math.PI * 2;
        const thetaMid = (theta1 + theta2) / 2;
        slot += 2;

        const [x0, y0] = polar(cx, cy, rInner, thetaMid);
        const [x1, y1] = polar(cx, cy, rOuter, theta1);
        const [x2, y2] = polar(cx, cy, rOuter, theta2);

        if (params.stitch === 'sc') {
          // V base + two '×' heads
          roundPaths.push(
            `<path d="M${x0} ${y0}L${x1} ${y1}M${x0} ${y0}L${x2} ${y2}" stroke-opacity="0.32"/>`
          );
          roundPaths.push(stitchArmPaths('sc', x0, y0, x1, y1, headSize * 0.88));
          roundPaths.push(stitchArmPaths('sc', x0, y0, x2, y2, headSize * 0.88));
        } else {
          roundPaths.push(stitchArmPaths(params.stitch, x0, y0, x1, y1, headSize * 0.9));
          roundPaths.push(stitchArmPaths(params.stitch, x0, y0, x2, y2, headSize * 0.9));
        }
      } else {
        const theta = -Math.PI / 2 + ((slot + 0.5) / totalSlots) * Math.PI * 2;
        slot += 1;
        const [x0, y0] = polar(cx, cy, rInner, theta);
        const [x1, y1] = polar(cx, cy, rOuter, theta);
        roundPaths.push(stitchArmPaths(params.stitch, x0, y0, x1, y1, headSize));
      }
    }

    chunks.push(
      `<g fill="none" stroke="${color}" stroke-width="${round2(strokeWidth)}" stroke-linecap="round" stroke-linejoin="round">${roundPaths.join('')}</g>`
    );
  }

  // Optional round numbers along 12 o'clock axis
  if (showNumbers) {
    const fontSize = Math.max(7.5, Math.min(11, ringWidth * 0.34));
    chunks.push(
      `<g font-family="system-ui, -apple-system, sans-serif" font-size="${round2(fontSize)}" font-weight="600" text-anchor="middle" dominant-baseline="central">`
    );
    for (let idx = 0; idx < totalRounds; idx++) {
      const rMid = round2(mrRadius + (idx + 0.5) * ringWidth);
      const yPos = round2(cy - rMid);
      const pillR = round2(fontSize * 0.72);
      chunks.push(
        `<circle cx="${cx}" cy="${yPos}" r="${pillR}" fill="#FFFFFF" fill-opacity="0.92" stroke="#111111" stroke-opacity="0.2" stroke-width="0.6"/>`
      );
      chunks.push(`<text x="${cx}" y="${yPos}" fill="#111111">${idx + 1}</text>`);
    }
    chunks.push('</g>');
  }

  chunks.push('</svg>');
  return chunks.join('');
}

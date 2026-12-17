import { SITE_CONFIG } from '../config.js';

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function formatPlainText(pattern) {
  const { params, stitchMeta, rounds, totalStitches, estDiameterCm, legend, closingNote } =
    pattern;
  const isEs = params.terms === 'es';
  const lines = [
    `${SITE_CONFIG.brandName} — ${isEs ? 'Patrón de Crochet Circular' : 'Circular Crochet Pattern'}`,
    '============================================================',
    `${isEs ? 'Punto base' : 'Base stitch'}: ${isEs ? stitchMeta.nameEs : stitchMeta.nameUs} (${stitchMeta[params.terms]})`,
    `${isEs ? 'Vueltas' : 'Rounds'}: ${params.rounds} · ${isEs ? 'Puntos totales' : 'Total stitches'}: ${totalStitches} · ${isEs ? 'Diámetro est.' : 'Est. diameter'}: ~${estDiameterCm} cm`,
    `${isEs ? 'Paleta' : 'Palette'}: ${params.palette.map((c, idx) => `${String.fromCharCode(65 + idx)}=${c}`).join(' · ')}`,
    '',
    legend,
    closingNote,
    '',
    isEs ? 'INSTRUCCIONES VUELTA A VUELTA:' : 'ROUND-BY-ROUND INSTRUCTIONS:',
    ...rounds.map(
      (r) =>
        `${isEs ? 'Vuelta' : 'Round'} ${r.n} [${isEs ? 'Color' : 'Color'} ${r.colorLetter}]: ${r.text}`
    ),
    '',
    `${SITE_CONFIG.SITE_URL}/generator.html`,
  ];
  return lines.join('\n');
}

export function downloadSVG(svgString, filename = 'crocheted-dreams-patron.svg') {
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  triggerDownload(blob, filename);
}

function svgToRasterBlob(svgString, { scale = 2, mime = 'image/png', quality = 0.92 } = {}) {
  return new Promise((resolve, reject) => {
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();

    img.onload = () => {
      try {
        const w = (img.naturalWidth || 800) * scale;
        const h = (img.naturalHeight || 800) * scale;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        canvas.toBlob(
          (blob) => {
            if (blob) resolve(blob);
            else reject(new Error('No se pudo generar la imagen'));
          },
          mime,
          quality
        );
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Error al renderizar el SVG'));
    };

    img.src = url;
  });
}

export async function downloadPNG(svgString, filename = 'crocheted-dreams-diagrama.png') {
  const pngBlob = await svgToRasterBlob(svgString, { scale: 2, mime: 'image/png' });
  triggerDownload(pngBlob, filename);
}

function blobToDataURL(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function downloadPDF(
  pattern,
  svgString,
  filename = 'crocheted-dreams-patron.pdf'
) {
  const [{ jsPDF }, jpegBlob] = await Promise.all([
    import('jspdf'),
    svgToRasterBlob(svgString, { scale: 2, mime: 'image/jpeg', quality: 0.92 }),
  ]);
  const jpegDataUrl = await blobToDataURL(jpegBlob);

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const maxWidth = pageWidth - margin * 2;
  const isEs = pattern.params.terms === 'es';

  let y = 18;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text(SITE_CONFIG.brandName, margin, y);

  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(90, 86, 80);
  doc.text(
    isEs ? 'Patrón de Crochet Circular (Generado 100% en navegador)' : 'Circular Crochet Pattern',
    margin,
    y
  );

  y += 8;
  doc.setTextColor(17, 17, 17);
  doc.setFontSize(9.5);
  const summary = `${isEs ? 'Punto' : 'Stitch'}: ${isEs ? pattern.stitchMeta.nameEs : pattern.stitchMeta.nameUs} (${pattern.stitchMeta[pattern.params.terms]})  |  ${isEs ? 'Vueltas' : 'Rounds'}: ${pattern.params.rounds}  |  ${isEs ? 'Puntos totales' : 'Total sts'}: ${pattern.totalStitches}  |  ${isEs ? 'Diámetro aprox.' : 'Est. diameter'}: ~${pattern.estDiameterCm} cm`;
  doc.text(summary, margin, y);

  // Diagram image
  y += 6;
  const imgSize = 112;
  const imgX = (pageWidth - imgSize) / 2;
  doc.addImage(jpegDataUrl, 'JPEG', imgX, y, imgSize, imgSize, undefined, 'FAST');
  y += imgSize + 8;

  // Legend & closing note
  doc.setFontSize(8.5);
  doc.setTextColor(80, 80, 80);
  for (const note of [pattern.legend, pattern.closingNote]) {
    const wrapped = doc.splitTextToSize(note, maxWidth);
    doc.text(wrapped, margin, y);
    y += wrapped.length * 4.2 + 2;
  }

  y += 3;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(17, 17, 17);
  doc.text(isEs ? 'Instrucciones vuelta a vuelta' : 'Round-by-round instructions', margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  for (const r of pattern.rounds) {
    const line = `${isEs ? 'V' : 'R'}${r.n} [${r.colorLetter}]: ${r.text}`;
    const wrapped = doc.splitTextToSize(line, maxWidth);
    if (y + wrapped.length * 4.5 > pageHeight - 18) {
      doc.addPage();
      y = 18;
    }
    doc.text(wrapped, margin, y);
    y += wrapped.length * 4.5 + 1.8;
  }

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text(`${SITE_CONFIG.brandName} · ${SITE_CONFIG.SITE_URL}`, margin, pageHeight - 9);
    doc.text(`${p} / ${totalPages}`, pageWidth - margin, pageHeight - 9, { align: 'right' });
  }

  doc.save(filename);
}

export async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  textarea.remove();
}

import * as THREE from 'three';
import { formatSalaryRange } from '../../utils/format';
import type { CorridorPosterItem } from './types';

function configureColorTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(Math.max(1, maxAnisotropy), 8);
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return [''];

  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (lines.length === maxLines - 1) {
        current = word;
        break;
      }
      current = word;
    }
  }
  if (current) lines.push(current);

  if (lines.length > maxLines) {
    lines.length = maxLines;
  }

  // Clamp last line with ellipsis if overflowing
  const lastIdx = lines.length - 1;
  if (lastIdx >= 0 && ctx.measureText(lines[lastIdx]).width > maxWidth) {
    let trimmed = lines[lastIdx];
    while (trimmed.length > 3 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
      trimmed = trimmed.slice(0, -1);
    }
    lines[lastIdx] = `${trimmed}…`;
  } else if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length + 2) {
    let trimmed = lines[lastIdx];
    while (trimmed.length > 3 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
      trimmed = trimmed.slice(0, -1);
    }
    lines[lastIdx] = `${trimmed}…`;
  }

  return lines;
}

function drawBuildingIcon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const pad = size * 0.24;
  const bx = x + pad;
  const by = y + pad * 0.9;
  const bw = size - pad * 2;
  const bh = size - pad * 1.7;

  // Main building body
  ctx.strokeRect(bx, by, bw, bh);
  // Subtle windows grid
  const cols = 2;
  const rows = 3;
  const winW = bw * 0.19;
  const winH = bh * 0.13;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const wx = bx + bw * (0.2 + c * 0.41);
      const wy = by + bh * (0.14 + r * 0.21);
      ctx.fillRect(wx, wy, winW, winH);
    }
  }
  // Entrance door
  ctx.fillRect(bx + bw * 0.4, by + bh * 0.78, bw * 0.2, bh * 0.22);
  ctx.restore();
}

function drawPosterLogo(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  accentColor: string,
  image: HTMLImageElement | null
) {
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, x, y, size, size, 16);
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Clip rounded square so logo never bleeds past corners
  drawRoundedRect(ctx, x + 6, y + 6, size - 12, size - 12, 11);
  ctx.clip();

  if (image && image.naturalWidth > 0 && image.naturalHeight > 0) {
    const inner = size - 16;
    const scale = Math.min(inner / image.naturalWidth, inner / image.naturalHeight);
    const drawW = image.naturalWidth * scale;
    const drawH = image.naturalHeight * scale;
    const drawX = x + (size - drawW) / 2;
    const drawY = y + (size - drawH) / 2;
    ctx.drawImage(image, drawX, drawY, drawW, drawH);
  } else {
    drawBuildingIcon(ctx, x, y, size, accentColor);
  }
  ctx.restore();
}

function paintJobPoster(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  item: CorridorPosterItem,
  logoImage: HTMLImageElement | null
) {
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);

  const job = item.job!;
  const isRemote = job.workSystem === 'WFH';
  const topColor = isRemote ? '#059669' : '#1D4ED8';

  // Top accent ribbon
  ctx.fillStyle = topColor;
  ctx.fillRect(0, 0, w, 14);

  // Real company logo container (zero letter initials)
  drawPosterLogo(ctx, 36, 46, 86, topColor, logoImage);

  // Company Name + CKWI Badge
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#334155';
  ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
  const compLines = wrapTextLines(ctx, job.companyName, w - 172, 2);
  compLines.forEach((line, idx) => {
    ctx.fillText(line, 140, 76 + idx * 28);
  });

  const ckwiY = compLines.length > 1 ? 128 : 106;
  if (job.companyId && job.companyId.trim()) {
    ctx.fillStyle = '#EFF6FF';
    const badgeLabel = job.companyId.trim();
    ctx.font = '700 18px "Plus Jakarta Sans", system-ui, sans-serif';
    const bw = Math.min(ctx.measureText(badgeLabel).width + 24, w - 176);
    drawRoundedRect(ctx, 140, ckwiY - 19, bw, 30, 8);
    ctx.fill();
    ctx.strokeStyle = '#BFDBFE';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#1D4ED8';
    ctx.fillText(badgeLabel, 152, ckwiY + 2);
  }

  // Divider
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(36, 158, w - 72, 2);

  // Bold Job Title
  ctx.fillStyle = '#0F172A';
  ctx.font = '800 36px "Plus Jakarta Sans", system-ui, sans-serif';
  const titleLines = wrapTextLines(ctx, job.title || job.position, w - 72, 3);
  titleLines.forEach((line, idx) => {
    ctx.fillText(line, 36, 214 + idx * 45);
  });

  // Location & Work System line
  const afterTitleY = 214 + titleLines.length * 45 + 14;
  ctx.fillStyle = '#475569';
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  const locText = `${job.city || job.province || 'Indonesia'} · ${job.workSystem || 'WFO'}`;
  const locLines = wrapTextLines(ctx, locText, w - 72, 1);
  ctx.fillText(locLines[0], 36, afterTitleY);

  // Attribute tags (Job Type, Education, Category)
  const pills = [job.jobType, job.minEducation, job.category].filter(Boolean).slice(0, 3);
  let px = 36;
  const py = afterTitleY + 26;
  ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
  for (const label of pills) {
    const cleanLabel = String(label).length > 18 ? `${String(label).slice(0, 17)}…` : String(label);
    const pw = ctx.measureText(cleanLabel).width + 26;
    if (px + pw > w - 36) break;
    ctx.fillStyle = '#F1F5F9';
    drawRoundedRect(ctx, px, py, pw, 36, 8);
    ctx.fill();
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#334155';
    ctx.fillText(cleanLabel, px + 13, py + 24);
    px += pw + 10;
  }

  // Footer salary & crisp button without arrows
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 488, w, 152);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(0, 488, w, 2);

  const salaryStr = formatSalaryRange(job.salaryMin, job.salaryMax, job.hideSalary);
  ctx.fillStyle = '#059669';
  ctx.font = '800 28px "Plus Jakarta Sans", system-ui, sans-serif';
  const salaryLines = wrapTextLines(ctx, salaryStr, w - 72, 1);
  ctx.fillText(salaryLines[0], 36, 536);

  ctx.fillStyle = topColor;
  drawRoundedRect(ctx, 36, 558, w - 72, 54, 12);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Lihat Detail', w / 2, 593);
}

export function createFloorTexture(
  maxAnisotropy: number,
  corridorWidth: number,
  corridorLength: number
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  ctx.fillStyle = '#F1F5F9';
  ctx.fillRect(0, 0, size, size);

  const tile = size / 2;
  ctx.fillStyle = '#EDF2F7';
  ctx.fillRect(0, 0, tile, tile);
  ctx.fillRect(tile, tile, tile, tile);

  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 650; i += 1) {
    const px = rand() * size;
    const py = rand() * size;
    const r = 0.8 + rand() * 1.4;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(148,163,184,0.22)' : 'rgba(255,255,255,0.55)';
    ctx.fillRect(px, py, r, r);
  }

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.34)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(size, 0);
  ctx.moveTo(0, tile);
  ctx.lineTo(size, tile);
  ctx.moveTo(0, 0);
  ctx.lineTo(0, size);
  ctx.moveTo(tile, 0);
  ctx.lineTo(tile, size);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(203, 213, 225, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, tile / 2);
  ctx.lineTo(size, tile / 2);
  ctx.moveTo(0, tile * 1.5);
  ctx.lineTo(size, tile * 1.5);
  ctx.moveTo(tile / 2, 0);
  ctx.lineTo(tile / 2, size);
  ctx.moveTo(tile * 1.5, 0);
  ctx.lineTo(tile * 1.5, size);
  ctx.stroke();

  return configureColorTexture(
    canvas,
    maxAnisotropy,
    Math.max(1, corridorWidth / 2.5),
    Math.max(1, corridorLength / 2.5)
  );
}

export function createWallTexture(
  maxAnisotropy: number,
  corridorLength: number
): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#F8FAFC');
  grad.addColorStop(0.68, '#FFFFFF');
  grad.addColorStop(0.69, '#F1F5F9');
  grad.addColorStop(0.95, '#E8EEF5');
  grad.addColorStop(1, '#CBD5E1');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= w; x += 256) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(0, h * 0.685, w, 6);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(0, h * 0.685 + 6, w, 2);

  return configureColorTexture(canvas, maxAnisotropy, Math.max(1, corridorLength / 6), 1);
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.06,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.36)');
    grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.14)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function createOverheadSignTexture(
  title: string,
  subtitle: string,
  maxAnisotropy: number,
  bgStart = '#0F172A',
  bgEnd = '#1D4ED8'
): THREE.CanvasTexture {
  const w = 1024;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, bgStart);
  grad.addColorStop(1, bgEnd);
  ctx.fillStyle = grad;
  drawRoundedRect(ctx, 8, 8, w - 16, h - 16, 28);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 18, 18, w - 36, h - 36, 22);
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 68px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
  ctx.fillText(title, w / 2, h * 0.43);

  ctx.fillStyle = '#BFDBFE';
  ctx.font = '600 32px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
  ctx.fillText(subtitle, w / 2, h * 0.72);

  return configureColorTexture(canvas, maxAnisotropy);
}

export function createPosterTexture(
  item: CorridorPosterItem,
  maxAnisotropy: number
): {
  texture: THREE.CanvasTexture;
  applyLogo: (image: HTMLImageElement) => void;
} {
  const w = 512;
  const h = 640;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      texture: new THREE.CanvasTexture(canvas),
      applyLogo: () => undefined,
    };
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);

  if (item.kind === 'post_slot') {
    const headerGrad = ctx.createLinearGradient(0, 0, w, 240);
    headerGrad.addColorStop(0, '#1E3A8A');
    headerGrad.addColorStop(1, '#1D4ED8');
    ctx.fillStyle = headerGrad;
    ctx.fillRect(0, 0, w, 230);

    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.arc(w - 50, 40, 110, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.arc(w / 2, 115, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w / 2 - 22, 115);
    ctx.lineTo(w / 2 + 22, 115);
    ctx.moveTo(w / 2, 115 - 22);
    ctx.lineTo(w / 2, 115 + 22);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#0F172A';
    ctx.font = '800 38px "Plus Jakarta Sans", system-ui, sans-serif';
    const titleLines = wrapTextLines(ctx, item.title, w - 64, 2);
    titleLines.forEach((line, idx) => {
      ctx.fillText(line, w / 2, 305 + idx * 48);
    });

    ctx.fillStyle = '#1D4ED8';
    ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(item.subtitle, w / 2, 415);

    ctx.fillStyle = '#64748B';
    ctx.font = '500 21px "Plus Jakarta Sans", system-ui, sans-serif';
    const descLines = wrapTextLines(
      ctx,
      'Terbitkan lowongan resmi dengan ID perusahaan CKWI di CariKerjaan.web.id',
      w - 76,
      2
    );
    descLines.forEach((line, idx) => {
      ctx.fillText(line, w / 2, 468 + idx * 30);
    });

    ctx.fillStyle = '#1D4ED8';
    drawRoundedRect(ctx, 76, 542, w - 152, 60, 12);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Pasang Loker Sekarang', w / 2, 581);

    return {
      texture: configureColorTexture(canvas, maxAnisotropy),
      applyLogo: () => undefined,
    };
  }

  if (item.kind === 'whatsapp_group') {
    const headerGrad = ctx.createLinearGradient(0, 0, w, 240);
    headerGrad.addColorStop(0, '#047857');
    headerGrad.addColorStop(1, '#059669');
    ctx.fillStyle = headerGrad;
    ctx.fillRect(0, 0, w, 230);

    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.arc(60, 200, 100, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(w / 2, 108, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w / 2 - 22, 146);
    ctx.lineTo(w / 2 - 42, 166);
    ctx.lineTo(w / 2 - 4, 152);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#059669';
    ctx.fillRect(w / 2 - 20, 96, 40, 8);
    ctx.fillRect(w / 2 - 20, 112, 28, 8);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#0F172A';
    ctx.font = '800 38px "Plus Jakarta Sans", system-ui, sans-serif';
    const titleLines = wrapTextLines(ctx, item.title, w - 64, 2);
    titleLines.forEach((line, idx) => {
      ctx.fillText(line, w / 2, 305 + idx * 48);
    });

    ctx.fillStyle = '#059669';
    ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(item.subtitle, w / 2, 412);

    ctx.fillStyle = '#64748B';
    ctx.font = '500 21px "Plus Jakarta Sans", system-ui, sans-serif';
    const descLines = wrapTextLines(
      ctx,
      'Dapatkan update info loker terbaru setiap hari langsung dari grup resmi kami',
      w - 76,
      2
    );
    descLines.forEach((line, idx) => {
      ctx.fillText(line, w / 2, 466 + idx * 30);
    });

    ctx.fillStyle = '#059669';
    drawRoundedRect(ctx, 76, 542, w - 152, 60, 12);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Gabung Grup Gratis', w / 2, 581);

    return {
      texture: configureColorTexture(canvas, maxAnisotropy),
      applyLogo: () => undefined,
    };
  }

  paintJobPoster(ctx, w, h, item, null);
  const texture = configureColorTexture(canvas, maxAnisotropy);

  return {
    texture,
    applyLogo: (image: HTMLImageElement) => {
      paintJobPoster(ctx, w, h, item, image);
      texture.needsUpdate = true;
    },
  };
}

const SAMPLE_SIZE = 16;
const SEEK_TIMEOUT_MS = 3000;
const MAX_LIGHTNESS = 0.92;
const MIN_ACCENT_LIGHTNESS = 0.42;
const MAX_ACCENT_LIGHTNESS = 0.7;
const MIN_ACCENT_SATURATION = 0.45;
const MAX_ACCENT_SATURATION = 0.92;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  const l = (max + min) / 2;

  if (delta === 0) return { h: 0, s: 0, l };

  const s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
  let h;
  if (max === rn) h = ((gn - bn) / delta + (gn < bn ? 6 : 0)) * 60;
  else if (max === gn) h = ((bn - rn) / delta + 2) * 60;
  else h = ((rn - gn) / delta + 4) * 60;

  return { h, s, l };
}

export function hslToHex(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  const m = l - c / 2;

  let rgb;
  if (hp < 1) rgb = [c, x, 0];
  else if (hp < 2) rgb = [x, c, 0];
  else if (hp < 3) rgb = [0, c, x];
  else if (hp < 4) rgb = [0, x, c];
  else if (hp < 5) rgb = [x, 0, c];
  else rgb = [c, 0, x];

  return `#${rgb
    .map((v) => Math.round((v + m) * 255).toString(16).padStart(2, '0'))
    .join('')}`;
}

export function pickAccent(data, { minLightness }) {
  let best = null;

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;

    const { h, s, l } = rgbToHsl(data[i], data[i + 1], data[i + 2]);
    if (l < minLightness || l > MAX_LIGHTNESS || s < 0.18) continue;

    if (!best || s > best.s || (s === best.s && l > best.l)) {
      best = { h, s, l };
    }
  }

  return best;
}

function hslToRgb(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  const m = l - c / 2;
  let rgb;
  if (hp < 1) rgb = [c, x, 0];
  else if (hp < 2) rgb = [x, c, 0];
  else if (hp < 3) rgb = [0, c, x];
  else if (hp < 4) rgb = [0, x, c];
  else if (hp < 5) rgb = [x, 0, c];
  else rgb = [c, 0, x];
  return rgb.map((v) => Math.round((v + m) * 255));
}

export function accentDerivatives(accent) {
  const value = accent.replace('#', '');
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  const { h, s, l } = rgbToHsl(r, g, b);
  const shifted = clamp(l + 0.1, 0, 1);
  const [nr, ng, nb] = hslToRgb(h, s, shifted);
  return {
    glow: `rgb(${nr} ${ng} ${nb} / 45%)`,
    soft: `rgb(${r} ${g} ${b} / 12%)`,
    border: `rgb(${r} ${g} ${b} / 28%)`,
  };
}

function applyAccent(accent) {
  const root = document.documentElement;
  const derivatives = accentDerivatives(accent);
  root.style.setProperty('--accent', accent);
  root.style.setProperty('--accent-glow', derivatives.glow);
  root.style.setProperty('--accent-soft', derivatives.soft);
  root.style.setProperty('--accent-border', derivatives.border);
}

function seekVideo(video, time) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      video.removeEventListener('seeked', onSeeked);
      resolve(ok);
    };
    const onSeeked = () => finish(true);
    const timer = setTimeout(() => finish(false), SEEK_TIMEOUT_MS);

    video.addEventListener('seeked', onSeeked);
    try {
      video.currentTime = time;
    } catch {
      finish(false);
    }
  });
}

function waitForMetadata(video) {
  if (video.readyState >= 1) return Promise.resolve();
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, SEEK_TIMEOUT_MS);
    video.addEventListener(
      'loadedmetadata',
      () => {
        clearTimeout(timer);
        resolve();
      },
      { once: true },
    );
  });
}

export async function initTheme(video, opts = {}) {
  const defaultAccent = opts.defaultAccent ?? '#7C8CE8';
  const sampleTimes = opts.sampleTimes ?? [0.5, 3, 6.5];
  const minLightness = opts.minLightness ?? 0.28;

  applyAccent(defaultAccent);
  if (!video) return { accent: defaultAccent };

  try {
    await waitForMetadata(video);
    const canvas = document.createElement('canvas');
    canvas.width = SAMPLE_SIZE;
    canvas.height = SAMPLE_SIZE;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return { accent: defaultAccent };

    const picks = [];
    for (const time of sampleTimes) {
      if (!(await seekVideo(video, time))) continue;
      ctx.drawImage(video, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
      const pick = pickAccent(ctx.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE).data, { minLightness });
      if (pick) picks.push(pick);
    }

    if (!picks.length) return { accent: defaultAccent };

    const avgH = picks.reduce((sum, pick) => sum + pick.h, 0) / picks.length;
    const avgS = picks.reduce((sum, pick) => sum + pick.s, 0) / picks.length;
    const avgL = picks.reduce((sum, pick) => sum + pick.l, 0) / picks.length;
    const accent = hslToHex(
      avgH,
      clamp(avgS, MIN_ACCENT_SATURATION, MAX_ACCENT_SATURATION),
      clamp(avgL, MIN_ACCENT_LIGHTNESS, MAX_ACCENT_LIGHTNESS),
    );

    applyAccent(accent);
    return { accent };
  } catch {
    applyAccent(defaultAccent);
    return { accent: defaultAccent };
  }
}

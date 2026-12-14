// 픽셀아트용 작은 도구 모음
const Pixel = {
  canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return [c, ctx];
  },
  rect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  },
  // 결정적 난수 (배경이 매번 같게 그려지도록)
  rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  },
};

// 4x4 베이어 행렬: 픽셀아트식 그라데이션(디더링)에 사용
Pixel.BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
Pixel.hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// 여러 색을 단계적으로 섞는 디더링 그라데이션. dir: 'v'(위→아래) 또는 'h'(왼→오른)
Pixel.dither = function (ctx, x, y, w, h, colors, dir = 'v', sharp = 2.5) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  if (w <= 0 || h <= 0) return;
  const cols = colors.map(Pixel.hex), n = cols.length - 1;
  const img = ctx.getImageData(x, y, w, h), d = img.data;
  const len = dir === 'v' ? h : w;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const t = ((dir === 'v' ? j : i) / Math.max(1, len - 1)) * n;
    const k = Math.min(n - 1, Math.floor(t));
    // sharp > 1 이면 색 사이에 단색 구간이 생기고 경계에만 점무늬가 남는다 (픽셀아트식 띠)
    const f = Math.max(0, Math.min(1, (t - k - 0.5) * sharp + 0.5));
    const c = f > Pixel.BAYER[((y + j) & 3) * 4 + ((x + i) & 3)] ? cols[Math.min(n, k + 1)] : cols[k];
    const o = (j * w + i) * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }
  ctx.putImageData(img, x, y);
};

// 부드러운 반투명 레이어를 몇 단계 알파로 끊어 디더링 (빛 번짐, 비네트용)
Pixel.ditherAlpha = function (canvas, levels = 4) {
  const ctx = canvas.getContext('2d');
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height), d = img.data, w = canvas.width;
  for (let p = 0; p < d.length; p += 4) {
    const i = (p / 4) % w, j = Math.floor(p / 4 / w);
    const t = (d[p + 3] / 255) * levels, k = Math.floor(t);
    const a = (t - k > Pixel.BAYER[(j & 3) * 4 + (i & 3)] ? k + 1 : k) / levels;
    d[p + 3] = Math.round(Math.min(1, a) * 255);
  }
  ctx.putImageData(img, 0, 0);
};

// 정수 좌표 선 (깨진 유리 금 그리기용)
Pixel.line = function (ctx, x0, y0, x1, y1, color, clip) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  ctx.fillStyle = color;
  for (;;) {
    if (!clip || (x0 >= clip.x && x0 < clip.x + clip.w && y0 >= clip.y && y0 < clip.y + clip.h)) ctx.fillRect(x0, y0, 1, 1);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
};

// 스테이지 1: 지하철 3호선 열차 안
// 배경은 세 겹으로 나뉘어 서로 다른 속도로 움직인다 (시차 스크롤).
//   1) 터널   : 창문 너머로 보이는 바깥. 가장 멀어서 느리게 + 열차 주행으로 흐름
//   2) 객실   : 캐릭터가 서 있는 층. 카메라와 같은 속도
//   3) 전경   : 화면 위쪽에 걸린 손잡이 그림자. 카메라보다 빠르게
const VIEW_W = 640;
const VIEW_H = 360;
const FLOOR_Y = 330;          // 캐릭터 발이 닿는 높이
const LINE3 = '#ef7c1c';      // 3호선 주황

const Y = {
  ceil: 36, ad: 40, adEnd: 70, rail: 76,
  winTop: 88, winBot: 176, stripe: 184,
  seatBack: 204, seatTop: 250, seatFront: 266, underSeat: 278, floor: 298,
  doorTop: 62, doorWinTop: 96, doorWinBot: 178,
};

// 객차 한 칸의 구성 (왼쪽에서 오른쪽으로)
const CAR_LAYOUT = [
  ['end', 48], ['seat', 144, 3], ['door', 72], ['seat', 280, 7], ['door', 72],
  ['seat', 280, 7], ['door', 72], ['seat', 280, 7], ['door', 72], ['seat', 144, 3], ['end', 48],
];
const CAR_W = CAR_LAYOUT.reduce((s, p) => s + p[1], 0);
const CAR_COUNT = 3;          // 스테이지 하나당 객차 수

// 스테이지 목록. 2스테이지는 1스테이지 끝 연결문 너머의 다음 객차들이다.
// 뒤로 갈수록 꺼진 형광등과 깨진 창이 늘어난다.
const STAGES = [
  { name: '스테이지 1', title: '3807번 칸', cars: '1~3호차', seed: 303, crack: 0.16, hole: 0.27, lightOff: 0.10 },
  { name: '스테이지 2', title: '멸망한 세계에서 살아남는 세 가지 방법', cars: '4~6호차', seed: 606, crack: 0.20, hole: 0.40, lightOff: 0.30, exit: true },
];
let CUR = STAGES[0];   // 지금 그리고 있는 스테이지 설정

// 출구가 있는 마지막 객차: 마지막 긴 좌석 다음이 바로 열리고 부서진 문 (맵 끝)
const EXIT_LAYOUT = [...CAR_LAYOUT.slice(0, 8), ['exit', 104]];
function stageLayouts(cfg) {
  return Array.from({ length: CAR_COUNT }, (_, i) => (cfg.exit && i === CAR_COUNT - 1 ? EXIT_LAYOUT : CAR_LAYOUT));
}

// 밤 지하철 팔레트: 채도 낮은 푸른 회색, 어두운 남색 좌석, 차가운 형광등
const P = {
  ceil: '#141823', ceilEdge: '#232a3a', tube: '#e2f6ff', tubeEdge: '#9fd0ea', tubeOff: '#2a3242',
  wall: '#4b576d', wallHi: '#5b677e', wallLo: '#3a4457',
  frame: '#76839a', frameHi: '#93a0b6',
  ad: '#353f53', adInk: ['#56637c', '#62708a', '#4b5870', '#6b6070'],
  stripe: '#9a5a2e', stripeLo: '#6e3f22',
  seat: '#25304a', seatHi: '#33425f', seatLo: '#19213a', seatFront: '#3b4558', under: '#0f121a', grille: '#1b202b',
  pole: '#8592a7', poleHi: '#bac6d8', poleLo: '#525d74',
  belt: '#1c222e', handle: '#a4afc2', handleLo: '#6f7a8f',
  door: '#56627b', doorHi: '#6b7791', gap: '#161a24',
  end: '#424d62', floor: '#222734', floorLine: '#191d28', speck: '#2b3141',
};

function drawPole(ctx, x, top, bot) {
  Pixel.rect(ctx, x, top, 6, bot - top, P.pole);
  Pixel.rect(ctx, x + 1, top, 2, bot - top, P.poleHi);
  Pixel.rect(ctx, x + 5, top, 1, bot - top, P.poleLo);
  Pixel.rect(ctx, x - 2, bot - 4, 10, 4, P.poleLo);
}

// 삼각형 손잡이
function drawStrap(ctx, x, len) {
  Pixel.rect(ctx, x + 5, Y.rail + 2, 2, len, P.belt);
  const y = Y.rail + 2 + len;
  for (let i = 0; i < 11; i++) {
    const half = Math.floor(i / 2);
    Pixel.rect(ctx, x + 5 - half, y + i, 2, 1, P.handle);
    Pixel.rect(ctx, x + 5 + half, y + i, 2, 1, P.handle);
  }
  Pixel.rect(ctx, x, y + 11, 12, 2, P.handle);
  Pixel.rect(ctx, x + 1, y + 13, 10, 1, P.handleLo);
}

const shardSpots = [];  // 깨진 창 아래 바닥에 떨어진 유리 조각 위치

function drawWindowPane(ctx, x, y, w, h, rnd) {
  Pixel.rect(ctx, x - 4, y - 4, w + 8, h + 8, P.frame);
  Pixel.rect(ctx, x - 4, y - 4, w + 8, 2, P.frameHi);
  ctx.clearRect(x, y, w, h); // 유리: 뚫어서 바깥이 보이게
  // 푸른 유리 (위가 조금 더 밝은 디더링 그라데이션)
  const [g, gctx] = Pixel.canvas(w, h);
  Pixel.dither(gctx, 0, 0, w, h, ['#a8c0e2', '#86a2cc', '#6f8bb8']);
  ctx.globalAlpha = 0.42; ctx.drawImage(g, x, y); ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(220,235,255,0.16)';
  for (let i = 0; i < Math.min(22, h / 3); i++) {
    ctx.fillRect(x + 10 + i, y + h - 6 - i * 3, 4, 3);
    ctx.fillRect(x + 26 + i, y + h - 6 - i * 3, 1, 3);
  }
  if (!rnd) return;
  const roll = rnd();
  if (roll < CUR.crack) crackGlass(ctx, x, y, w, h, rnd, false);
  else if (roll < CUR.hole) crackGlass(ctx, x, y, w, h, rnd, true);
}

// 금 간 유리 / 뚫린 유리
function crackGlass(ctx, x, y, w, h, rnd, hole) {
  const clip = { x, y, w, h };
  const cx = x + 8 + rnd() * (w - 16), cy = y + 8 + rnd() * (h - 16);
  const rays = 7 + Math.floor(rnd() * 4);
  const angles = Array.from({ length: rays }, (_, i) => (i / rays) * Math.PI * 2 + rnd() * 0.5);
  const holeR = hole ? 10 + rnd() * 10 : 0;
  if (hole) {
    // 들쭉날쭉한 구멍: 유리를 완전히 지워 바깥이 그대로 보이게
    // 둥글게 보이지 않도록 꼭짓점을 많이, 길이를 들쭉날쭉하게
    const pts = Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2).map((a, i) => {
      const r = holeR * (i % 2 ? 0.35 + rnd() * 0.35 : 0.8 + rnd() * 0.7);
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.9];
    });
    const inside = (px, py) => {
      let c = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) c = !c;
      }
      return c;
    };
    for (let py = Math.floor(cy - holeR * 1.4); py < cy + holeR * 1.4; py++)
      for (let px = Math.floor(cx - holeR * 1.4); px < cx + holeR * 1.4; px++)
        if (px >= x && px < x + w && py >= y && py < y + h && inside(px + 0.5, py + 0.5)) ctx.clearRect(px, py, 1, 1);
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
      Pixel.line(ctx, ax, ay, bx, by, 'rgba(225,240,255,0.9)', clip);
    }
    shardSpots.push([cx, 7 + Math.floor(rnd() * 5)]);
  }
  const ends = [];
  for (const a of angles) {
    const len = (hole ? holeR : 2) + 14 + rnd() * Math.max(w, h) * 0.55;
    // 금은 조금씩 꺾이면서 뻗어 나감
    let px = cx + Math.cos(a) * holeR, py = cy + Math.sin(a) * holeR, ang = a;
    const pts = [[px, py]];
    for (let s = 0; s < 3; s++) {
      ang += (rnd() - 0.5) * 0.5;
      px += Math.cos(ang) * len / 3; py += Math.sin(ang) * len / 3;
      pts.push([px, py]);
    }
    for (let i = 0; i < pts.length - 1; i++) Pixel.line(ctx, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 'rgba(220,236,255,0.8)', clip);
    ends.push(pts);
  }
  // 거미줄처럼 이어지는 고리 금
  for (const ring of [1, 2]) {
    for (let i = 0; i < ends.length; i++) {
      if (rnd() < 0.3) continue;
      const a = ends[i][ring], b = ends[(i + 1) % ends.length][ring];
      Pixel.line(ctx, a[0], a[1], b[0], b[1], 'rgba(200,222,250,0.55)', clip);
    }
  }
  if (!hole) { ctx.fillStyle = 'rgba(240,248,255,0.95)'; ctx.fillRect(Math.round(cx) - 1, Math.round(cy) - 1, 3, 3); }
}

function drawSeat(ctx, x, w, people, rnd) {
  const panes = Math.max(1, Math.round((w - 32) / 112));
  const paneW = Math.floor((w - 32 - (panes - 1) * 10) / panes);
  for (let i = 0; i < panes; i++) {
    drawWindowPane(ctx, x + 16 + i * (paneW + 10), Y.winTop, paneW, Y.winBot - Y.winTop, rnd);
  }
  // 광고판 (어둡고 흐릿하게)
  const ads = Math.max(1, Math.floor(w / 92));
  const adW = Math.floor((w - 16 - (ads - 1) * 6) / ads);
  for (let i = 0; i < ads; i++) {
    const ax = x + 8 + i * (adW + 6);
    const ink = P.adInk[Math.floor(rnd() * P.adInk.length)];
    Pixel.rect(ctx, ax - 2, Y.ad - 2, adW + 4, Y.adEnd - Y.ad + 4, P.wallLo);
    Pixel.rect(ctx, ax, Y.ad, adW, Y.adEnd - Y.ad, P.ad);
    Pixel.rect(ctx, ax + 4, Y.ad + 5, Math.floor(adW * (0.3 + rnd() * 0.3)), 4, ink);
    Pixel.rect(ctx, ax + 4, Y.ad + 13, Math.floor(adW * 0.45), 2, P.wallLo);
    Pixel.rect(ctx, ax + adW - 20, Y.ad + 6, 14, 18, ink);
  }
  Pixel.rect(ctx, x, Y.stripe, w, 3, P.stripe);
  Pixel.rect(ctx, x, Y.stripe + 3, w, 1, P.stripeLo);

  // 좌석 (한 줄로 이어진 남색 벤치)
  const sx = x + 10, sw = w - 20;
  const seatW = sw / people;
  Pixel.dither(ctx, sx, Y.seatBack, sw, Y.seatTop - Y.seatBack, ['#33425f', '#25304a', '#1b2440']);
  for (let i = 0; i < people; i++) {
    const px = sx + i * seatW;
    Pixel.rect(ctx, px + 3, Y.seatBack + 3, seatW - 6, 2, P.seatHi);
    Pixel.rect(ctx, px, Y.seatBack, 1, Y.seatTop - Y.seatBack, P.seatLo);
    Pixel.rect(ctx, px, Y.seatTop, 1, Y.seatFront - Y.seatTop, P.seatLo);
  }
  Pixel.dither(ctx, sx, Y.seatTop, sw, Y.seatFront - Y.seatTop, ['#3c4c6c', '#33425f', '#2a3755']);
  for (let i = 1; i < people; i++) Pixel.rect(ctx, sx + i * seatW, Y.seatTop, 1, Y.seatFront - Y.seatTop, P.seatLo);
  Pixel.rect(ctx, sx, Y.seatTop - 3, sw, 3, P.seatLo);
  Pixel.rect(ctx, sx, Y.seatFront - 3, sw, 3, P.seat);
  Pixel.rect(ctx, sx, Y.seatFront, sw, Y.underSeat - Y.seatFront, P.seatFront);
  Pixel.dither(ctx, sx, Y.underSeat, sw, Y.floor - Y.underSeat, ['#161a25', '#0f121a', '#090b10']);
  for (let gx = sx + 6; gx < sx + sw - 6; gx += 6) Pixel.rect(ctx, gx, Y.underSeat + 6, 3, 10, P.grille);
  for (const ex of [x + 2, x + w - 10]) {
    Pixel.rect(ctx, ex, 150, 8, Y.underSeat - 150, P.frame);
    Pixel.rect(ctx, ex + 2, 154, 4, Y.underSeat - 158, P.frameHi);
  }
  Pixel.rect(ctx, x, Y.rail, w, 3, P.poleHi);
  Pixel.rect(ctx, x, Y.rail + 3, w, 1, P.poleLo);
  for (let tx = x + 16; tx < x + w - 16; tx += 26) drawStrap(ctx, tx, 10 + Math.floor(rnd() * 3));
  drawPole(ctx, x + 4, Y.ceil, Y.floor);
  drawPole(ctx, x + w - 10, Y.ceil, Y.floor);
  if (people === 7) drawPole(ctx, x + Math.floor(w / 2) - 3, Y.rail, Y.seatBack);
}

function drawDoor(ctx, x, w, rnd) {
  Pixel.rect(ctx, x, Y.doorTop - 6, w, Y.floor - Y.doorTop + 6, P.wallLo);
  const leaf = (w - 8) / 2;
  for (let i = 0; i < 2; i++) {
    const lx = x + 4 + i * leaf;
    Pixel.dither(ctx, lx, Y.doorTop, leaf, Y.floor - Y.doorTop, ['#6b7791', '#56627b', '#4a556d', '#3c4659']);
    Pixel.rect(ctx, lx + 2, Y.doorTop + 2, leaf - 4, 2, P.doorHi);
    drawWindowPane(ctx, lx + 7, Y.doorWinTop, leaf - 14, Y.doorWinBot - Y.doorWinTop, rnd);
    Pixel.rect(ctx, lx, Y.stripe, leaf, 3, P.stripe);
  }
  Pixel.rect(ctx, x + w / 2 - 1, Y.doorTop, 2, Y.floor - Y.doorTop, P.gap);
  Pixel.rect(ctx, x + 4, Y.ad, w - 8, 14, '#0a0c11');
  for (let lx = x + 8; lx < x + w - 8; lx += 3) {
    if ((lx * 7) % 5 < 3) Pixel.rect(ctx, lx, Y.ad + 5, 2, 2, '#c8642a');
  }
  Pixel.rect(ctx, x + 4, Y.floor + 4, w - 8, 2, '#5a5130');
}

function drawEnd(ctx, x, w, leftSide) {
  Pixel.dither(ctx, x, Y.ceil, w, Y.floor - Y.ceil, ['#38425a', '#424d62', '#3a4457', '#2c3446']);
  const dx = leftSide ? x + 8 : x + 6;
  Pixel.rect(ctx, dx, Y.doorTop, 34, Y.floor - Y.doorTop, P.wallLo);
  Pixel.rect(ctx, dx + 3, Y.doorTop + 3, 28, Y.floor - Y.doorTop - 3, P.door);
  Pixel.rect(ctx, dx + 8, Y.doorWinTop, 18, 60, '#0d1018');
  Pixel.rect(ctx, dx + 9, Y.doorWinTop + 2, 3, 20, '#1f2533');
  Pixel.rect(ctx, leftSide ? dx + 26 : dx + 4, 196, 4, 14, P.gap);
  Pixel.rect(ctx, leftSide ? x + 2 : x + w - 8, 230, 6, 30, '#6e2a2a');
}

// 색이 크게 바뀌는 경계에 어두운 선을 그어 웹툰 같은 외곽선 느낌을 낸다
function inkOutline(ctx, w, h) {
  const img = ctx.getImageData(0, 0, w, h), d = img.data;
  const lum = new Float32Array(w * h), alpha = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    lum[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11;
    alpha[i] = d[i * 4 + 3];
  }
  const mark = new Uint8Array(w * h);
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
    const i = y * w + x;
    for (const j of [i + 1, i + w]) {
      const da = Math.abs(alpha[i] - alpha[j]);
      if (da > 120) { mark[alpha[i] > alpha[j] ? i : j] = 1; continue; }
      if (alpha[i] > 200 && alpha[j] > 200 && Math.abs(lum[i] - lum[j]) > 34) mark[lum[i] < lum[j] ? i : j] = 1;
    }
  }
  for (let i = 0; i < w * h; i++) if (mark[i]) { d[i * 4] = 14; d[i * 4 + 1] = 17; d[i * 4 + 2] = 26; d[i * 4 + 3] = 255; }
  ctx.putImageData(img, 0, 0);
}

// 맵 끝 출구: 왼쪽 문짝은 열려 있고 오른쪽 문짝은 찌그러져 떨어져 나간 문
// 문 너머는 어두운 터널. 다음 스테이지로 나가는 곳.
function drawExit(ctx, x, w, rnd) {
  const ox = x + 14, ow = 72, top = Y.doorTop, bot = Y.floor, h = bot - top;
  Pixel.rect(ctx, ox - 6, top - 6, ow + 12, h + 6, P.wallLo);
  // 문 너머: 뚫어서 창밖 석양이 그대로 보이게
  ctx.clearRect(ox, top, ow, h);
  // 바닥 쪽 잔해 실루엣
  for (let i = 0; i < ow; i++) {
    const rh = 6 + Math.floor(Math.abs(Math.sin(i * 0.35) * 8 + Math.sin(i * 1.7) * 3));
    Pixel.rect(ctx, ox + i, bot - rh, 1, rh, '#140e1f');
  }
  Pixel.rect(ctx, ox, bot - 2, ow, 2, '#3a4457');   // 문턱

  // 왼쪽 문짝: 벽 속으로 거의 다 열림 (끝부분만 보임)
  Pixel.dither(ctx, ox, top, 6, h, ['#6b7791', '#56627b', '#3c4659']);
  Pixel.rect(ctx, ox + 6, top, 2, h, '#1a1f2a');      // 고무 패킹

  // 오른쪽 문짝: 가운데 쪽 모서리가 허리 높이에서 오른쪽으로 푹 찌그러짐
  const lw = 34;
  const [leaf, lctx] = Pixel.canvas(lw, h);
  Pixel.dither(lctx, 0, 0, lw, h, ['#6b7791', '#56627b', '#4a556d', '#3c4659']);
  Pixel.rect(lctx, 0, 0, 2, h, '#1a1f2a');
  Pixel.rect(lctx, 6, Y.doorWinTop - top - 4, lw - 12, Y.doorWinBot - Y.doorWinTop + 8, P.frame);
  lctx.clearRect(10, Y.doorWinTop - top, lw - 20, Y.doorWinBot - Y.doorWinTop);  // 유리 깨져 없음
  for (let i = 0; i < 6; i++) Pixel.line(lctx, 10 + i * 2, Y.doorWinTop - top, 9 + i * 3, Y.doorWinTop - top + 6 + (i % 3) * 4, '#a8bedd');
  Pixel.rect(lctx, 0, Y.stripe - top, lw, 3, P.stripe);
  // 뜯겨 나간 오른쪽 위 귀퉁이
  for (let r = 0; r < 30; r++) lctx.clearRect(lw - Math.max(0, 10 - Math.floor(r / 3) - (r % 4 === 0 ? 2 : 0)), r, 20, 1);
  const kink = Math.round(h * 0.55), depth = 20;
  for (let r = 0; r < h; r++) {
    // V자로 접힌 모양: 접힌 줄(kink)에서 가장 깊고, 위아래로 갈수록 원래 자리
    const t = r < kink ? r / kink : (h - r) / (h - kink);
    const bend = Math.round(depth * Math.pow(t, 1.4)) + (r % 7 === 0 ? 1 : 0);
    ctx.drawImage(leaf, 0, r, lw, 1, ox + ow - lw + bend, top + r, lw - bend, 1);
    if (Math.abs(r - kink) < 2) Pixel.rect(ctx, ox + ow - lw + bend, top + r, lw - bend, 1, '#2a3142'); // 접힌 자국
  }
  // 접힌 곳에서 퍼지는 주름
  const kx = ox + ow - lw + depth, ky = top + kink;
  for (const [dx, dy] of [[12, -30], [14, 26], [10, -14], [13, 12]]) Pixel.line(ctx, kx, ky, kx + dx, ky + dy, '#2a3142');
  Pixel.line(ctx, kx + 1, ky - 1, kx + 10, ky - 22, '#8a96ac');
  // 늘어진 전선
  for (let i = 0; i < 16; i++) Pixel.rect(ctx, ox + 50 + Math.round(Math.sin(i * 0.6) * 2), top + i * 2, 1, 2, '#c9a24a');
  Pixel.rect(ctx, ox + 49, top + 32, 3, 2, '#ffe08a');
  // 바닥에 떨어진 파편
  for (let i = 0; i < 40; i++) {
    const px = Math.round(ox - 30 + rnd() * (ow + 30)), py = Math.round(Y.floor + 6 + rnd() * 44);
    const big = rnd() < 0.25;
    Pixel.rect(ctx, px, py, big ? 4 + Math.floor(rnd() * 4) : 1 + Math.floor(rnd() * 2), big ? 2 : 1, big ? '#56627b' : (rnd() < 0.5 ? '#b9cde8' : '#7d93b8'));
  }
  // 문 오른쪽 남은 벽
  Pixel.dither(ctx, ox + ow + 6, Y.ceil, w - (ox + ow + 6 - x), Y.floor - Y.ceil, ['#2c3446', '#3a4457', '#2c3446']);
  drawExit.rect = { x: ox, y: top, w: ow, h };
  return ox + ow / 2;
}

function buildInterior() {
  const layouts = stageLayouts(CUR);
  const widths = layouts.map(l => l.reduce((s, p) => s + p[1], 0));
  const W = widths.reduce((a, b) => a + b, 0);
  const [c, ctx] = Pixel.canvas(W, VIEW_H);
  const rnd = Pixel.rng(CUR.seed);
  shardSpots.length = 0;
  const lights = [];
  let exitX = null;
  for (let car = 0, ox = 0; car < CAR_COUNT; ox += widths[car], car++) {
    const CAR_W = widths[car];
    Pixel.dither(ctx, ox, 0, CAR_W, Y.ceil, ['#0b0e15', '#141823', '#1d2331']);
    Pixel.rect(ctx, ox, Y.ceil - 4, CAR_W, 4, P.ceilEdge);
    // 길게 이어진 형광등
    for (let lx = ox + 56; lx < ox + CAR_W - 56; lx += 112) {
      const broken = rnd() < CUR.lightOff;
      Pixel.rect(ctx, lx - 2, 10, 104, 12, '#0c0f16');
      Pixel.rect(ctx, lx, 12, 100, 8, broken ? P.tubeOff : P.tube);
      if (!broken) { Pixel.rect(ctx, lx, 18, 100, 2, P.tubeEdge); lights.push(lx + 50); }
    }
    Pixel.dither(ctx, ox, Y.ceil, CAR_W, Y.floor - Y.ceil, ['#323b4d', '#45516a', '#55627a', '#4b576d', '#3a4457']);
    Pixel.rect(ctx, ox, Y.ceil, CAR_W, 4, P.wallLo);
    Pixel.dither(ctx, ox, Y.floor, CAR_W, VIEW_H - Y.floor, ['#2f3646', '#232836', '#191d28', '#0e1118']);
    Pixel.rect(ctx, ox, Y.floor + 22, CAR_W, 1, P.floorLine);
    for (let i = 0; i < CAR_W / 6; i++) {
      Pixel.rect(ctx, ox + Math.floor(rnd() * CAR_W), Y.floor + 4 + Math.floor(rnd() * 58), 2, 1, rnd() < 0.5 ? P.speck : P.floorLine);
    }
    let x = ox;
    layouts[car].forEach(([type, w, people], idx) => {
      if (type === 'seat') drawSeat(ctx, x, w, people, rnd);
      else if (type === 'door') drawDoor(ctx, x, w, rnd);
      else if (type === 'exit') exitX = drawExit(ctx, x, w, rnd);
      else drawEnd(ctx, x, w, idx === 0);
      x += w;
    });
  }
  // 깨진 창 아래 흩어진 유리 조각
  for (const [sx, n] of shardSpots) {
    for (let i = 0; i < n * 3; i++) {
      const px = Math.round(sx + (rnd() - 0.5) * 60), py = Math.round(Y.floor + 8 + rnd() * 40);
      Pixel.rect(ctx, px, py, rnd() < 0.3 ? 2 : 1, 1, rnd() < 0.5 ? '#b9cde8' : '#7d93b8');
    }
  }
  inkOutline(ctx, W, VIEW_H);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, Y.floor + 3, W, 10);
  return { canvas: c, lights, widths, exitX };
}

// 형광등 빛 번짐 (가산 합성으로 위에 얹음)
function buildGlow(lights, W) {
  const [c, ctx] = Pixel.canvas(W, VIEW_H);
  for (const lx of lights) {
    const g = ctx.createRadialGradient(lx, 18, 4, lx, 18, 150);
    g.addColorStop(0, 'rgba(150,215,255,0.38)');
    g.addColorStop(0.4, 'rgba(90,150,210,0.12)');
    g.addColorStop(1, 'rgba(60,100,160,0)');
    ctx.fillStyle = g; ctx.fillRect(lx - 160, 0, 320, 200);
    ctx.fillStyle = 'rgba(200,240,255,0.35)';
    ctx.fillRect(lx - 54, 8, 108, 16);
  }
  Pixel.ditherAlpha(c, 5);
  return c;
}

// 출구 문 너머: 해가 진 직후의 석양 하늘 (해는 없음) + 지나가는 도시 실루엣 + 다리 철골
// 세 겹이 서로 다른 속도로 움직인다.
const SKY_COLORS = ['#231c44', '#3b2659', '#6a3368', '#a8445f', '#df6a4c', '#f39a54', '#f8c27a'];
function buildSky() {
  const [sky, sctx] = Pixel.canvas(VIEW_W, VIEW_H);
  // 하늘은 창 위쪽(62)부터 지평선(176)까지, 그 아래는 어두운 강물
  Pixel.dither(sctx, 0, 0, VIEW_W, 62, ['#1a1535', '#231c44']);
  Pixel.dither(sctx, 0, 62, VIEW_W, 176 - 62, SKY_COLORS, 'v', 2);
  Pixel.dither(sctx, 0, 176, VIEW_W, VIEW_H - 176, ['#5a2d4a', '#3a2040', '#211630', '#140e1f']);
  // 물에 비친 노을 줄무늬
  const rnd = Pixel.rng(77);
  for (let i = 0; i < 90; i++) {
    const y = 180 + Math.floor(rnd() * 110), x = Math.floor(rnd() * VIEW_W);
    Pixel.rect(sctx, x, y, 4 + Math.floor(rnd() * 14), 1, y < 220 ? '#f39a54' : '#a8445f');
  }
  // 얇은 구름 띠
  for (let i = 0; i < 7; i++) {
    const y = 80 + Math.floor(rnd() * 70), x = Math.floor(rnd() * VIEW_W), w = 30 + Math.floor(rnd() * 80);
    Pixel.rect(sctx, x, y, w, 2, y > 130 ? '#f7b070' : '#b4507a');
    Pixel.rect(sctx, x + 6, y + 2, w - 14, 1, y > 130 ? '#e07c55' : '#7d3a6a');
  }

  // 먼 도시 실루엣 (가로 960 반복)
  const FW = 960;
  const [far, fctx] = Pixel.canvas(FW, VIEW_H);
  for (let x = 0; x < FW;) {
    const bw = 14 + Math.floor(rnd() * 30), bh = 10 + Math.floor(rnd() * 34);
    Pixel.rect(fctx, x, 178 - bh, bw, bh + 4, '#4a2a52');
    for (let wy = 178 - bh + 4; wy < 174; wy += 5)
      for (let wx = x + 3; wx < x + bw - 3; wx += 4)
        if (rnd() < 0.12) Pixel.rect(fctx, wx, wy, 1, 2, '#f2b46a');
    if (rnd() < 0.15) Pixel.rect(fctx, x + Math.floor(bw / 2), 178 - bh - 8, 1, 8, '#4a2a52'); // 안테나
    x += bw + Math.floor(rnd() * 4);
  }
  Pixel.dither(fctx, 0, 174, FW, 6, ['#4a2a52', '#3a2040']);

  // 가까운 다리 철골 (가로 400 반복): 기둥 + 대각선 트러스
  const NW = 400;
  const [near, nctx] = Pixel.canvas(NW, VIEW_H);
  const col = '#1d1428';
  for (const bx of [0, 200]) {
    Pixel.rect(nctx, bx, 60, 10, 240, col);
    Pixel.rect(nctx, bx + 2, 60, 2, 240, '#3a2442');
    Pixel.line(nctx, bx + 10, 70, bx + 200, 160, col);
    Pixel.line(nctx, bx + 10, 71, bx + 200, 161, col);
    Pixel.line(nctx, bx + 10, 160, bx + 200, 70, col);
    Pixel.line(nctx, bx + 10, 161, bx + 200, 71, col);
  }
  Pixel.rect(nctx, 0, 64, NW, 6, col);
  Pixel.rect(nctx, 0, 182, NW, 6, col);   // 다리 상판
  return { sky, far, near };
}

// 창밖 터널 (가로 640 반복)
function buildTunnel() {
  const W = 640;
  const [c, ctx] = Pixel.canvas(W, VIEW_H);
  const rnd = Pixel.rng(33);
  Pixel.dither(ctx, 0, 0, W, VIEW_H, ['#10151f', '#1a2232', '#26304a', '#1e2738', '#10151f']);
  for (let x = 0; x < W; x += 64) {
    Pixel.rect(ctx, x, 0, 3, VIEW_H, '#151b28');
    Pixel.rect(ctx, x + 3, 0, 1, VIEW_H, '#2a3448');
  }
  for (let i = 0; i < 140; i++) Pixel.rect(ctx, rnd() * W, 80 + rnd() * 110, 2, 2, '#252f42');
  for (const [y, col] of [[104, '#2e384c'], [110, '#333e53'], [158, '#2a3346']]) Pixel.rect(ctx, 0, y, W, 2, col);
  for (let x = 0; x < W; x += 160) Pixel.rect(ctx, x + 20, 100, 6, 14, '#39445a');
  for (const lx of [80, 400]) {
    const g = ctx.createRadialGradient(lx + 10, 132, 2, lx + 10, 132, 80);
    g.addColorStop(0, 'rgba(190,230,255,0.5)');
    g.addColorStop(1, 'rgba(190,230,255,0)');
    const [gc, gx] = Pixel.canvas(180, 170);
    gx.fillStyle = g; gx.translate(-(lx - 80), -50); gx.fillRect(lx - 80, 50, 180, 170);
    Pixel.ditherAlpha(gc, 4);
    ctx.drawImage(gc, lx - 80, 50);
    Pixel.rect(ctx, lx, 128, 20, 6, '#e6f6ff');
  }
  return c;
}

function buildForeground() {
  const W = 900;
  const [c, ctx] = Pixel.canvas(W, 80);
  ctx.fillStyle = 'rgba(6,8,12,0.92)';
  ctx.fillRect(0, 0, W, 6);
  for (let x = 30; x < W; x += 70) {
    if (x > 380 && x < 560) continue;
    const len = 22 + (x % 3) * 4, y = 6 + len;
    ctx.fillRect(x + 7, 6, 4, len);
    for (let i = 0; i < 18; i++) {
      const half = Math.floor(i / 2);
      ctx.fillRect(x + 7 - half, y + i, 4, 1);
      ctx.fillRect(x + 7 + half, y + i, 4, 1);
    }
    ctx.fillRect(x - 2, y + 18, 22, 4);
  }
  return c;
}

class SubwayBackground {
  constructor(stageIndex = 0) {
    this.stage = STAGES[stageIndex];
    CUR = this.stage;
    const built = buildInterior();
    this.interior = built.canvas;
    this.carWidths = built.widths;     // 미니맵용
    this.exitX = built.exitX;          // 출구 문 가운데 (없으면 null)
    this.exitRect = built.exitX !== null ? drawExit.rect : null;  // 노을이 보이는 문 구멍
    this.glow = buildGlow(built.lights, this.interior.width);
    this.particles = Array.from({ length: 90 }, (_, i) => ({
      x: Math.random() * VIEW_W, y: Math.random() * VIEW_H, z: 0.6 + Math.random() * 0.8,
      s: Math.random() < 0.2 ? 2 : 1, ph: Math.random() * 6.28, vy: 4 + Math.random() * 10,
    }));
    this.dread = 0;   // 열차가 멈춘 정도 (조명 깜빡임용)
    const [v, vctx] = Pixel.canvas(VIEW_W, VIEW_H);
    const g = vctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, 140, VIEW_W / 2, VIEW_H / 2, 400);
    g.addColorStop(0, 'rgba(4,6,14,0)');
    g.addColorStop(1, 'rgba(4,6,14,0.8)');
    vctx.fillStyle = g; vctx.fillRect(0, 0, VIEW_W, VIEW_H);
    Pixel.ditherAlpha(v, 4);
    this.vignette = v;
    this.tunnel = buildTunnel();
    this.sky = buildSky();
    [this.mask, this.maskCtx] = Pixel.canvas(VIEW_W, VIEW_H);
    [this.room, this.roomCtx] = Pixel.canvas(VIEW_W, VIEW_H);
    this.fore = buildForeground();
    this.worldW = this.interior.width;
    this.tunnelScroll = 0;
    this.trainSpeed = 900;   // 터널이 흘러가는 속도 (px/s)
    this.running = true;
    this.time = 0;
  }

  toggleTrain() { this.running = !this.running; }

  update(dt) {
    this.time += dt;
    const target = this.running ? 900 : 0;
    this.trainSpeed += (target - this.trainSpeed) * Math.min(1, dt * (this.running ? 0.6 : 1.2));
    this.tunnelScroll += this.trainSpeed * dt;
    this.dread += ((this.running ? 0 : 1) - this.dread) * Math.min(1, dt * 0.8);
    for (const p of this.particles) {
      p.y -= p.vy * dt * (0.4 + this.dread);
      p.x += Math.sin(this.time * 0.7 + p.ph) * 6 * dt;
      if (p.y < -4) { p.y = VIEW_H + 4; p.x = Math.random() * VIEW_W; }
    }
  }

  // 터널 + 객실 + 조명 (캐릭터 뒤)
  drawBack(ctx, camX) {
    // 1) 맨 뒤: 석양 (출구 문 구멍으로만 보인다)
    if (this.exitRect) {
      ctx.drawImage(this.sky.sky, 0, 0);
      const layer = (img, k, train) => {
        const w = img.width, off = ((camX * k + this.tunnelScroll * train) % w + w) % w;
        for (let x = -Math.floor(off); x < VIEW_W; x += w) ctx.drawImage(img, x, 0);
      };
      layer(this.sky.near, 0.5, 0);
    }

    // 2) 창밖 터널 + 객실을 따로 그린 뒤 푸른 밤 톤으로 색보정
    const r = this.roomCtx;
    r.globalCompositeOperation = 'copy';
    const tw = this.tunnel.width;
    const off = ((camX * 0.4 + this.tunnelScroll) % tw + tw) % tw;
    r.drawImage(this.tunnel, -Math.floor(off), 0);
    r.globalCompositeOperation = 'source-over';
    for (let x = -Math.floor(off) + tw; x < VIEW_W; x += tw) r.drawImage(this.tunnel, x, 0);
    if (this.exitRect) { const e = this.exitRect; r.clearRect(e.x - camX, e.y, e.w, e.h); }
    r.drawImage(this.interior, camX, 0, VIEW_W, VIEW_H, 0, 0, VIEW_W, VIEW_H);
    const m = this.maskCtx;                          // 색보정 전 투명도 저장
    m.globalCompositeOperation = 'copy'; m.drawImage(this.room, 0, 0);
    r.globalCompositeOperation = 'multiply';
    r.fillStyle = 'rgb(150,172,215)'; r.fillRect(0, 0, VIEW_W, VIEW_H);
    r.globalCompositeOperation = 'screen';
    r.fillStyle = 'rgba(30,45,70,0.35)'; r.fillRect(0, 0, VIEW_W, VIEW_H);
    r.globalCompositeOperation = 'destination-in';  // 문 구멍은 다시 투명하게
    r.drawImage(this.mask, 0, 0);
    r.globalCompositeOperation = 'source-over';
    ctx.drawImage(this.room, 0, 0);

    // 형광등 밝기: 평소엔 거의 안정, 열차가 서면 불안하게 깜빡임
    let light = 1;
    if (this.dread > 0.3) {
      const t = this.time;
      if (Math.sin(t * 23) > 0.75 || Math.sin(t * 5.1 + 1) > 0.92) light = 0.25;
    } else if (Math.random() < 0.006) light = 0.5;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = light;
    ctx.drawImage(this.glow, camX, 0, VIEW_W, VIEW_H, 0, 0, VIEW_W, VIEW_H);
    ctx.restore();
  }

  // 전경 + 색보정 + 입자 (캐릭터 앞)
  drawFront(ctx, camX, vignette = true) {
    const fw = this.fore.width;
    const off = ((camX * 1.35) % fw + fw) % fw;
    for (let x = -Math.floor(off); x < VIEW_W; x += fw) ctx.drawImage(this.fore, x, 0);

    ctx.save();
    // 떠다니는 청록 먼지 입자
    ctx.globalCompositeOperation = 'lighter';
    for (const p of this.particles) {
      const a = (0.35 + 0.65 * Math.abs(Math.sin(this.time * 2 + p.ph))) * 0.3;
      const x = (((p.x - camX * p.z * 0.6) % VIEW_W) + VIEW_W) % VIEW_W;
      ctx.fillStyle = `rgba(90,230,220,${a.toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(p.y), p.s, p.s);
    }
    ctx.restore();

    if (vignette) ctx.drawImage(this.vignette, 0, 0);  // 디더링된 비네트
  }
}

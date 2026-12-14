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
const CAR_COUNT = 3;
const WORLD_W = CAR_W * CAR_COUNT;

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

function drawWindowPane(ctx, x, y, w, h) {
  Pixel.rect(ctx, x - 4, y - 4, w + 8, h + 8, P.frame);
  Pixel.rect(ctx, x - 4, y - 4, w + 8, 2, P.frameHi);
  ctx.clearRect(x, y, w, h); // 유리: 뚫어서 바깥이 보이게
  ctx.fillStyle = 'rgba(130,160,205,0.42)';  // 푸른 유리
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(220,235,255,0.16)';
  for (let i = 0; i < 22; i++) {
    ctx.fillRect(x + 10 + i, y + h - 6 - i * 3, 4, 3);
    ctx.fillRect(x + 26 + i, y + h - 6 - i * 3, 1, 3);
  }
}

function drawSeat(ctx, x, w, people, rnd) {
  const panes = Math.max(1, Math.round((w - 32) / 112));
  const paneW = Math.floor((w - 32 - (panes - 1) * 10) / panes);
  for (let i = 0; i < panes; i++) {
    drawWindowPane(ctx, x + 16 + i * (paneW + 10), Y.winTop, paneW, Y.winBot - Y.winTop);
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
  Pixel.rect(ctx, sx, Y.seatBack, sw, Y.seatTop - Y.seatBack, P.seat);
  for (let i = 0; i < people; i++) {
    const px = sx + i * seatW;
    Pixel.rect(ctx, px + 3, Y.seatBack + 3, seatW - 6, 2, P.seatHi);
    Pixel.rect(ctx, px, Y.seatBack, 1, Y.seatTop - Y.seatBack, P.seatLo);
    Pixel.rect(ctx, px, Y.seatTop, seatW, Y.seatFront - Y.seatTop, P.seatHi);
    Pixel.rect(ctx, px, Y.seatTop, 1, Y.seatFront - Y.seatTop, P.seatLo);
  }
  Pixel.rect(ctx, sx, Y.seatTop - 3, sw, 3, P.seatLo);
  Pixel.rect(ctx, sx, Y.seatFront - 3, sw, 3, P.seat);
  Pixel.rect(ctx, sx, Y.seatFront, sw, Y.underSeat - Y.seatFront, P.seatFront);
  Pixel.rect(ctx, sx, Y.underSeat, sw, Y.floor - Y.underSeat, P.under);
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

function drawDoor(ctx, x, w) {
  Pixel.rect(ctx, x, Y.doorTop - 6, w, Y.floor - Y.doorTop + 6, P.wallLo);
  const leaf = (w - 8) / 2;
  for (let i = 0; i < 2; i++) {
    const lx = x + 4 + i * leaf;
    Pixel.rect(ctx, lx, Y.doorTop, leaf, Y.floor - Y.doorTop, P.door);
    Pixel.rect(ctx, lx + 2, Y.doorTop + 2, leaf - 4, 2, P.doorHi);
    drawWindowPane(ctx, lx + 7, Y.doorWinTop, leaf - 14, Y.doorWinBot - Y.doorWinTop);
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
  Pixel.rect(ctx, x, Y.ceil, w, Y.floor - Y.ceil, P.end);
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

function buildInterior() {
  const [c, ctx] = Pixel.canvas(WORLD_W, VIEW_H);
  const rnd = Pixel.rng(303);
  const lights = [];
  for (let car = 0; car < CAR_COUNT; car++) {
    const ox = car * CAR_W;
    Pixel.rect(ctx, ox, 0, CAR_W, Y.ceil, P.ceil);
    Pixel.rect(ctx, ox, Y.ceil - 4, CAR_W, 4, P.ceilEdge);
    // 길게 이어진 형광등
    for (let lx = ox + 56; lx < ox + CAR_W - 56; lx += 112) {
      const broken = rnd() < 0.1;
      Pixel.rect(ctx, lx - 2, 10, 104, 12, '#0c0f16');
      Pixel.rect(ctx, lx, 12, 100, 8, broken ? P.tubeOff : P.tube);
      if (!broken) { Pixel.rect(ctx, lx, 18, 100, 2, P.tubeEdge); lights.push(lx + 50); }
    }
    Pixel.rect(ctx, ox, Y.ceil, CAR_W, Y.floor - Y.ceil, P.wall);
    Pixel.rect(ctx, ox, Y.ceil, CAR_W, 4, P.wallLo);
    Pixel.rect(ctx, ox, Y.floor, CAR_W, VIEW_H - Y.floor, P.floor);
    Pixel.rect(ctx, ox, Y.floor + 22, CAR_W, 1, P.floorLine);
    for (let i = 0; i < CAR_W / 6; i++) {
      Pixel.rect(ctx, ox + Math.floor(rnd() * CAR_W), Y.floor + 4 + Math.floor(rnd() * 58), 2, 1, rnd() < 0.5 ? P.speck : P.floorLine);
    }
    let x = ox;
    CAR_LAYOUT.forEach(([type, w, people], idx) => {
      if (type === 'seat') drawSeat(ctx, x, w, people, rnd);
      else if (type === 'door') drawDoor(ctx, x, w);
      else drawEnd(ctx, x, w, idx === 0);
      x += w;
    });
  }
  inkOutline(ctx, WORLD_W, VIEW_H);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, Y.floor + 3, WORLD_W, 10);
  return [c, lights];
}

// 형광등 빛 번짐 (가산 합성으로 위에 얹음)
function buildGlow(lights) {
  const [c, ctx] = Pixel.canvas(WORLD_W, VIEW_H);
  for (const lx of lights) {
    const g = ctx.createRadialGradient(lx, 18, 4, lx, 18, 150);
    g.addColorStop(0, 'rgba(150,215,255,0.38)');
    g.addColorStop(0.4, 'rgba(90,150,210,0.12)');
    g.addColorStop(1, 'rgba(60,100,160,0)');
    ctx.fillStyle = g; ctx.fillRect(lx - 160, 0, 320, 200);
    ctx.fillStyle = 'rgba(200,240,255,0.35)';
    ctx.fillRect(lx - 54, 8, 108, 16);
  }
  return c;
}

function buildTunnel() {
  const W = 640;
  const [c, ctx] = Pixel.canvas(W, VIEW_H);
  const rnd = Pixel.rng(33);
  Pixel.rect(ctx, 0, 0, W, VIEW_H, '#1e2738');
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
    ctx.fillStyle = g; ctx.fillRect(lx - 80, 50, 180, 170);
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
  constructor() {
    [this.interior, this.lights] = buildInterior();
    this.glow = buildGlow(this.lights);
    this.particles = Array.from({ length: 90 }, (_, i) => ({
      x: Math.random() * VIEW_W, y: Math.random() * VIEW_H, z: 0.6 + Math.random() * 0.8,
      s: Math.random() < 0.2 ? 2 : 1, ph: Math.random() * 6.28, vy: 4 + Math.random() * 10,
    }));
    this.dread = 0;   // 0: 평범한 퇴근길, 1: 시나리오 시작 (붉은 톤)
    this.tunnel = buildTunnel();
    this.fore = buildForeground();
    this.worldW = WORLD_W;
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
    const tw = this.tunnel.width;
    const off = ((camX * 0.4 + this.tunnelScroll) % tw + tw) % tw;
    for (let x = -Math.floor(off); x < VIEW_W; x += tw) ctx.drawImage(this.tunnel, x, 0);
    ctx.drawImage(this.interior, camX, 0, VIEW_W, VIEW_H, 0, 0, VIEW_W, VIEW_H);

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
  drawFront(ctx, camX) {
    const fw = this.fore.width;
    const off = ((camX * 1.35) % fw + fw) % fw;
    for (let x = -Math.floor(off); x < VIEW_W; x += fw) ctx.drawImage(this.fore, x, 0);

    // 색보정: 차가운 남색 → 열차가 멈추면 검붉은 톤
    const d = this.dread;
    const mix = (a, b) => Math.round(a + (b - a) * d);
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = `rgb(${mix(150, 190)},${mix(172, 120)},${mix(215, 140)})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = `rgba(${mix(30, 60)},${mix(45, 20)},${mix(70, 35)},0.35)`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    // 떠다니는 청록 입자 (시나리오가 시작되면 많아지고 밝아짐)
    ctx.globalCompositeOperation = 'lighter';
    const tw = 0.25 + d * 0.75;
    for (const p of this.particles) {
      const a = (0.35 + 0.65 * Math.abs(Math.sin(this.time * 2 + p.ph))) * tw;
      const x = (((p.x - camX * p.z * 0.6) % VIEW_W) + VIEW_W) % VIEW_W;
      ctx.fillStyle = `rgba(90,230,220,${a.toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(p.y), p.s, p.s);
    }
    ctx.restore();

    // 비네트
    const g = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, 140, VIEW_W / 2, VIEW_H / 2, 400);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, `rgba(${mix(4, 20)},${mix(6, 2)},${mix(14, 6)},0.75)`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}

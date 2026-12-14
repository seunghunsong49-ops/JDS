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

function drawPole(ctx, x, top, bot) {
  Pixel.rect(ctx, x, top, 6, bot - top, '#aeb3ba');
  Pixel.rect(ctx, x + 1, top, 2, bot - top, '#e4e8ee');
  Pixel.rect(ctx, x + 5, top, 1, bot - top, '#7d838c');
  Pixel.rect(ctx, x - 2, bot - 4, 10, 4, '#6d727a');
}

function drawStrap(ctx, x, len) {
  Pixel.rect(ctx, x + 3, Y.rail + 2, 2, len, '#3b3f46');
  // 삼각 손잡이
  const y = Y.rail + 2 + len;
  Pixel.rect(ctx, x, y, 8, 2, '#f0d9b5');
  Pixel.rect(ctx, x, y, 2, 8, '#f0d9b5');
  Pixel.rect(ctx, x + 6, y, 2, 8, '#f0d9b5');
  Pixel.rect(ctx, x, y + 8, 8, 2, '#d9bd92');
}

function drawWindowPane(ctx, x, y, w, h) {
  Pixel.rect(ctx, x - 4, y - 4, w + 8, h + 8, '#6c7078');
  Pixel.rect(ctx, x - 4, y - 4, w + 8, 2, '#8d929a');
  ctx.clearRect(x, y, w, h); // 유리: 뚫어서 터널이 보이게
  // 유리 반사
  ctx.fillStyle = 'rgba(200,220,255,0.10)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  for (let i = 0; i < 18; i++) {
    ctx.fillRect(x + 10 + i, y + h - 6 - i * 4, 3, 4);
    ctx.fillRect(x + 22 + i, y + h - 6 - i * 4, 1, 4);
  }
}

function drawSeat(ctx, x, w, people, rnd, carIndex) {
  // 벽 + 창문
  const panes = Math.max(1, Math.round((w - 32) / 112));
  const paneW = Math.floor((w - 32 - (panes - 1) * 10) / panes);
  for (let i = 0; i < panes; i++) {
    drawWindowPane(ctx, x + 16 + i * (paneW + 10), Y.winTop, paneW, Y.winBot - Y.winTop);
  }
  // 광고판
  const ads = Math.max(1, Math.floor(w / 92));
  const adW = Math.floor((w - 16 - (ads - 1) * 6) / ads);
  const adColors = [
    ['#f4e7c8', '#d3543c'], ['#d9eef5', '#2f6f9e'], ['#f7f2ea', '#3a9b6b'],
    ['#2c2c3a', '#f2c84b'], ['#fbe3ea', '#b0466d'], ['#e9e9e9', '#555b66'],
  ];
  for (let i = 0; i < ads; i++) {
    const ax = x + 8 + i * (adW + 6);
    const [bg, fg] = adColors[Math.floor(rnd() * adColors.length)];
    Pixel.rect(ctx, ax - 2, Y.ad - 2, adW + 4, Y.adEnd - Y.ad + 4, '#565a62');
    Pixel.rect(ctx, ax, Y.ad, adW, Y.adEnd - Y.ad, bg);
    // 글자 대신 추상적인 블록
    Pixel.rect(ctx, ax + 4, Y.ad + 4, Math.floor(adW * (0.3 + rnd() * 0.4)), 5, fg);
    Pixel.rect(ctx, ax + 4, Y.ad + 12, Math.floor(adW * 0.5), 2, '#8a8f98');
    Pixel.rect(ctx, ax + 4, Y.ad + 16, Math.floor(adW * 0.4), 2, '#8a8f98');
    Pixel.rect(ctx, ax + adW - 22, Y.ad + 6, 16, 18, fg);
  }
  // 주황 띠
  Pixel.rect(ctx, x, Y.stripe, w, 6, LINE3);
  Pixel.rect(ctx, x, Y.stripe + 6, w, 2, '#b85a12');

  // 좌석
  const sx = x + 10, sw = w - 20;
  const seatW = sw / people;
  for (let i = 0; i < people; i++) {
    const px = sx + i * seatW;
    let base = '#3f5f97', hi = '#5a7cb8', lo = '#2c4471';
    if (people === 3) { base = '#b43b3b'; hi = '#d35a5a'; lo = '#842626'; }       // 노약자석
    if (people === 7 && i === 3 && carIndex !== 1) { base = '#d66f9b'; hi = '#ec93b8'; lo = '#a24a72'; } // 임산부 배려석
    Pixel.rect(ctx, px + 1, Y.seatBack, seatW - 2, Y.seatTop - Y.seatBack, base);
    Pixel.rect(ctx, px + 3, Y.seatBack + 2, seatW - 6, 3, hi);
    Pixel.rect(ctx, px + 1, Y.seatTop - 4, seatW - 2, 4, lo);
    Pixel.rect(ctx, px, Y.seatTop, seatW, Y.seatFront - Y.seatTop, hi);
    Pixel.rect(ctx, px, Y.seatFront - 3, seatW, 3, base);
  }
  Pixel.rect(ctx, sx, Y.seatFront, sw, Y.underSeat - Y.seatFront, '#8f949c');
  Pixel.rect(ctx, sx, Y.underSeat, sw, Y.floor - Y.underSeat, '#26282e');
  for (let gx = sx + 6; gx < sx + sw - 6; gx += 6) Pixel.rect(ctx, gx, Y.underSeat + 6, 3, 10, '#3a3d44'); // 히터 그릴
  // 좌석 끝 칸막이
  for (const ex of [x + 2, x + w - 10]) {
    Pixel.rect(ctx, ex, 150, 8, Y.underSeat - 150, '#a7acb3');
    Pixel.rect(ctx, ex + 2, 154, 4, Y.underSeat - 158, '#c9ced5');
  }
  // 손잡이 봉과 손잡이
  Pixel.rect(ctx, x, Y.rail, w, 3, '#c4c9cf');
  for (let tx = x + 18; tx < x + w - 14; tx += 26) drawStrap(ctx, tx, 14 + Math.floor(rnd() * 3));
  // 기둥 (긴 좌석은 가운데에도)
  drawPole(ctx, x + 4, Y.ceil, Y.floor);
  drawPole(ctx, x + w - 10, Y.ceil, Y.floor);
  if (people === 7) drawPole(ctx, x + Math.floor(w / 2) - 3, Y.rail, Y.seatBack);
}

function drawDoor(ctx, x, w) {
  Pixel.rect(ctx, x, Y.doorTop - 6, w, Y.floor - Y.doorTop + 6, '#7b8089');
  const leaf = (w - 8) / 2;
  for (let i = 0; i < 2; i++) {
    const lx = x + 4 + i * leaf;
    Pixel.rect(ctx, lx, Y.doorTop, leaf, Y.floor - Y.doorTop, '#c3c7cd');
    Pixel.rect(ctx, lx + 2, Y.doorTop + 2, leaf - 4, 2, '#dde1e6');
    drawWindowPane(ctx, lx + 7, Y.doorWinTop, leaf - 14, Y.doorWinBot - Y.doorWinTop);
    Pixel.rect(ctx, lx, Y.stripe, leaf, 6, LINE3);
    // 손 끼임 주의 스티커 (노랑)
    Pixel.rect(ctx, lx + leaf / 2 - 5, 220, 10, 10, '#f2c84b');
    Pixel.rect(ctx, lx + leaf / 2 - 2, 223, 4, 4, '#3a3a3a');
  }
  Pixel.rect(ctx, x + w / 2 - 1, Y.doorTop, 2, Y.floor - Y.doorTop, '#4b4f57'); // 문 틈
  // 문 위 LED 안내판
  Pixel.rect(ctx, x + 4, Y.ad, w - 8, 14, '#111216');
  for (let lx = x + 8; lx < x + w - 8; lx += 3) {
    if ((lx * 7) % 5 < 3) Pixel.rect(ctx, lx, Y.ad + 5, 2, 2, '#ff8a2a');
  }
  // 바닥 승차 위치 표시
  Pixel.rect(ctx, x + 4, Y.floor + 4, w - 8, 3, '#d8b23a');
}

function drawEnd(ctx, x, w, leftSide) {
  Pixel.rect(ctx, x, Y.ceil, w, Y.floor - Y.ceil, '#8a8f97');
  const dx = leftSide ? x + 8 : x + 6;
  Pixel.rect(ctx, dx, Y.doorTop, 34, Y.floor - Y.doorTop, '#6a6f77');
  Pixel.rect(ctx, dx + 3, Y.doorTop + 3, 28, Y.floor - Y.doorTop - 3, '#9aa0a8');
  Pixel.rect(ctx, dx + 8, Y.doorWinTop, 18, 60, '#16181e'); // 연결 통로 창 (어두움)
  Pixel.rect(ctx, dx + 9, Y.doorWinTop + 2, 3, 20, '#2b2f38');
  Pixel.rect(ctx, leftSide ? dx + 26 : dx + 4, 196, 4, 14, '#4b4f57'); // 손잡이
  // 소화기 보관함
  Pixel.rect(ctx, leftSide ? x + 2 : x + w - 8, 230, 6, 30, '#c0392b');
}

function buildInterior() {
  const [c, ctx] = Pixel.canvas(WORLD_W, VIEW_H);
  const rnd = Pixel.rng(303);
  for (let car = 0; car < CAR_COUNT; car++) {
    const ox = car * CAR_W;
    // 천장
    Pixel.rect(ctx, ox, 0, CAR_W, Y.ceil, '#2f3138');
    Pixel.rect(ctx, ox, Y.ceil - 4, CAR_W, 4, '#4a4d55');
    for (let lx = ox + 60; lx < ox + CAR_W - 60; lx += 96) {
      const broken = rnd() < 0.12;
      Pixel.rect(ctx, lx - 2, 8, 84, 16, '#1c1d22');
      Pixel.rect(ctx, lx, 10, 80, 12, broken ? '#4a4c50' : '#f3f7ea');
      if (!broken) Pixel.rect(ctx, lx, 20, 80, 2, '#cfd8c2');
    }
    // 벽 기본색
    Pixel.rect(ctx, ox, Y.ceil, CAR_W, Y.floor - Y.ceil, '#c2c5c9');
    Pixel.rect(ctx, ox, Y.ceil, CAR_W, 4, '#a3a7ad');
    // 바닥
    Pixel.rect(ctx, ox, Y.floor, CAR_W, VIEW_H - Y.floor, '#5d6067');
    Pixel.rect(ctx, ox, Y.floor, CAR_W, 3, '#3e4046');
    Pixel.rect(ctx, ox, Y.floor + 22, CAR_W, 1, '#53565d');
    for (let i = 0; i < CAR_W / 6; i++) {
      Pixel.rect(ctx, ox + Math.floor(rnd() * CAR_W), Y.floor + 4 + Math.floor(rnd() * 58), 2, 1, rnd() < 0.5 ? '#686b72' : '#52555b');
    }
    // 부품 배치
    let x = ox;
    CAR_LAYOUT.forEach(([type, w, people], idx) => {
      if (type === 'seat') drawSeat(ctx, x, w, people, rnd, car);
      else if (type === 'door') drawDoor(ctx, x, w);
      else drawEnd(ctx, x, w, idx === 0);
      x += w;
    });
    // 객차 번호판 (3호선 원 마크)
    const mx = ox + 48 + 144 + 72 + 140;
    ctx.fillStyle = LINE3;
    ctx.beginPath(); ctx.arc(mx, Y.stripe - 12, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    // 숫자 3을 픽셀로
    [[0,0,5,1],[4,0,1,9],[1,4,4,1],[0,8,5,1]].forEach(([a,b,w2,h2]) =>
      ctx.fillRect(mx - 2 + a, Y.stripe - 16 + b, w2, h2));
  }
  // 바닥 그림자 (좌석 아래 쪽)
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, Y.floor + 3, WORLD_W, 8);
  return c;
}

function buildTunnel() {
  // 반복되는 터널 타일 (가로 640)
  const W = 640;
  const [c, ctx] = Pixel.canvas(W, VIEW_H);
  const rnd = Pixel.rng(33);
  Pixel.rect(ctx, 0, 0, W, VIEW_H, '#14161b');
  for (let x = 0; x < W; x += 64) {             // 콘크리트 이음매
    Pixel.rect(ctx, x, 0, 3, VIEW_H, '#0d0e12');
    Pixel.rect(ctx, x + 3, 0, 1, VIEW_H, '#1d2027');
  }
  for (let i = 0; i < 140; i++) Pixel.rect(ctx, rnd() * W, 80 + rnd() * 110, 2, 2, '#1b1e24');
  for (const [y, col] of [[104, '#26292f'], [110, '#2b2f36'], [158, '#22252b']]) Pixel.rect(ctx, 0, y, W, 2, col); // 케이블
  for (let x = 0; x < W; x += 160) Pixel.rect(ctx, x + 20, 100, 6, 14, '#30343c');          // 케이블 받침
  // 터널 조명 (지나가면서 번쩍)
  for (const lx of [80, 400]) {
    const g = ctx.createRadialGradient(lx + 10, 132, 2, lx + 10, 132, 70);
    g.addColorStop(0, 'rgba(255,214,140,0.55)');
    g.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = g; ctx.fillRect(lx - 70, 60, 160, 150);
    Pixel.rect(ctx, lx, 128, 20, 8, '#ffe2a0');
    Pixel.rect(ctx, lx + 2, 130, 16, 4, '#fff6d8');
  }
  return c;
}

function buildForeground() {
  // 카메라 쪽에 가까운 손잡이 실루엣 (가로 900 반복)
  const W = 900;
  const [c, ctx] = Pixel.canvas(W, 70);
  ctx.fillStyle = 'rgba(8,9,12,0.9)';
  ctx.fillRect(0, 0, W, 6);
  for (let x = 30; x < W; x += 70) {
    if (x > 380 && x < 560) continue;
    const len = 22 + (x % 3) * 4;
    ctx.fillRect(x + 4, 6, 4, len);
    ctx.fillRect(x, 6 + len, 12, 4);
    ctx.fillRect(x, 6 + len, 4, 14);
    ctx.fillRect(x + 8, 6 + len, 4, 14);
    ctx.fillRect(x, 6 + len + 12, 12, 4);
  }
  return c;
}

class SubwayBackground {
  constructor() {
    this.interior = buildInterior();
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
  }

  // 터널 + 객실 (캐릭터 뒤에 그려지는 부분)
  drawBack(ctx, camX) {
    const tw = this.tunnel.width;
    const off = ((camX * 0.4 + this.tunnelScroll) % tw + tw) % tw;
    for (let x = -Math.floor(off); x < VIEW_W; x += tw) ctx.drawImage(this.tunnel, x, 0);
    ctx.drawImage(this.interior, Math.floor(camX), 0, VIEW_W, VIEW_H, 0, 0, VIEW_W, VIEW_H);
    // 열차 흔들림에 따른 천장 조명 깜빡임
    const stopped = this.trainSpeed < 50;
    const flicker = stopped
      ? (Math.sin(this.time * 23) > 0.7 || Math.sin(this.time * 7.3) > 0.85 ? 0.35 : 0.12)
      : (Math.random() < 0.01 ? 0.12 : 0.0);
    if (flicker > 0) { ctx.fillStyle = `rgba(5,5,15,${flicker})`; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
  }

  // 전경 (캐릭터 앞)
  drawFront(ctx, camX) {
    const fw = this.fore.width;
    const off = ((camX * 1.35) % fw + fw) % fw;
    for (let x = -Math.floor(off); x < VIEW_W; x += fw) ctx.drawImage(this.fore, x, 0);
    // 가장자리 비네트
    const g = ctx.createLinearGradient(0, 0, VIEW_W, 0);
    g.addColorStop(0, 'rgba(0,0,0,0.35)'); g.addColorStop(0.12, 'rgba(0,0,0,0)');
    g.addColorStop(0.88, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}

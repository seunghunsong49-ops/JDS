// 화면은 2560x1440. 배경과 UI 는 640x360 으로 그려 4배로 키우고, 캐릭터만 256px 로 세밀하게 그린다.
const ZOOM = 4;
const canvas = document.getElementById('game');
const screenCtx = canvas.getContext('2d');
screenCtx.imageSmoothingEnabled = false;
const [low, ctx] = Pixel.canvas(VIEW_W, VIEW_H);   // 배경/UI 용 저해상도 캔버스

// 스테이지는 미리 만들어 두고 오갈 때 바꿔 끼운다
const stages = STAGES.map((_, i) => new SubwayBackground(i));
let stageIndex = 0;
let bg = stages[0];
const camera = new Camera(VIEW_W, bg.worldW);

// 주인공 (움직임은 player.js, 그림은 character.js)
const actor = new Player(200);
// 주인공 (3등신 확정)
const heroSprite = new Sprite('hero', 0, 4);   // 256px
camera.snap(actor.x);

const input = { left: false, right: false };
let debug = false;
const keys = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
const JUMP_KEYS = ['Space', 'ArrowUp', 'KeyW', 'KeyZ'], DASH_KEYS = ['ShiftLeft', 'ShiftRight', 'KeyX', 'KeyK'];
addEventListener('keydown', e => {
  if (keys[e.code]) { input[keys[e.code]] = true; e.preventDefault(); }
  if (JUMP_KEYS.includes(e.code)) { if (!e.repeat && !fade.dir) actor.pressJump(); e.preventDefault(); }
  if (DASH_KEYS.includes(e.code)) { if (!e.repeat && !fade.dir) actor.pressDash(); e.preventDefault(); }
  if (e.code === 'KeyH') enterExit();
  if (e.code === 'KeyJ') actor.swingBag();   // 가방 휘두르기 테스트
  if (e.code === 'KeyT') stages.forEach(s => s.toggleTrain());
  if (e.code === 'F1') { debug = !debug; e.preventDefault(); }
});
addEventListener('keyup', e => {
  if (keys[e.code]) input[keys[e.code]] = false;
  if (JUMP_KEYS.includes(e.code)) actor.releaseJump();
});

// 창 크기에 맞춰 정수 배율로 키운다 (픽셀이 뭉개지지 않게).
// 끝 여백은 실제 화면에서 1cm(= CSS 37.8px)가 되도록 배율에 맞춰 게임 픽셀로 환산한다.
const CSS_PX_PER_CM = 96 / 2.54;
function resize() {
  const s = Math.max(1, Math.floor(Math.min(innerWidth / VIEW_W, innerHeight / VIEW_H)));
  canvas.style.width = VIEW_W * s + 'px';
  canvas.style.height = VIEW_H * s + 'px';
  // 실제 화면 픽셀이 4배보다 작으면(예: 1920 모니터) 줄일 때 부드럽게, 크면 또렷하게
  canvas.style.imageRendering = s * devicePixelRatio >= ZOOM ? 'pixelated' : 'auto';
  camera.endPad = Math.round(CSS_PX_PER_CM / s);
}
addEventListener('resize', resize); resize();

function drawMinimap() {
  const mw = 160, mh = 6, mx = VIEW_W - mw - 10, my = 10;
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(mx - 2, my - 2, mw + 4, mh + 4);
  let cx = 0;
  for (const cw of bg.carWidths) {
    ctx.fillStyle = '#5a5e66';
    ctx.fillRect(mx + Math.round(cx / bg.worldW * mw) + 1, my, Math.round(cw / bg.worldW * mw) - 2, mh);
    cx += cw;
  }
  ctx.strokeStyle = '#fff';
  ctx.strokeRect(mx + Math.round(camera.x / bg.worldW * mw) + 0.5, my - 1.5, Math.round(VIEW_W / bg.worldW * mw), mh + 3);
  ctx.fillStyle = '#5ae6dc';
  ctx.fillRect(mx + Math.round(actor.x / bg.worldW * mw) - 1, my + 1, 3, mh - 2);
}

// 맵 끝 연결문에 붙은 채로 계속 걸으면 다음(이전) 스테이지로 넘어간다
const fade = { t: 0, dir: 0, next: 0, enterX: 0 };
let banner = 3;   // 스테이지 제목 표시 시간 (3초 후 사라짐, 마지막 0.5초 동안 흐려짐)
let bannerMsg = null;

// 원고지 제목: 한 글자씩 네모 칸에 넣고, 위아래로 원고지 특유의 좁은 띠를 둔다. 선과 글자는 같은 색.
function manuscriptSprite(text, color = '#eef6ff') {
  const key = 'ms' + text + color;
  if (titleCache[key]) return titleCache[key];
  const chars = [...text], n = chars.length, band = 5;
  const cell = Math.min(28, Math.floor((VIEW_W - 30) / n));   // 긴 제목은 칸을 줄여 화면에 맞춘다
  const W = n * cell + 1, H = cell + band * 2 + 1;
  const [m, mctx] = Pixel.canvas(W, H);
  mctx.fillStyle = color;
  // 가로줄: 위 띠, 칸 위, 칸 아래, 아래 띠
  for (const y of [0, band, band + cell, H - 1]) mctx.fillRect(0, y, W, 1);
  // 세로줄: 칸 경계 (띠 구간은 바깥 테두리만)
  for (let i = 0; i <= n; i++) mctx.fillRect(i * cell, band, 1, cell);
  mctx.fillRect(0, 0, 1, H); mctx.fillRect(W - 1, 0, 1, H);
  // 글자: 칸 가운데
  mctx.font = `bold ${Math.round(cell * 0.72)}px sans-serif`; mctx.textAlign = 'center'; mctx.textBaseline = 'middle';
  chars.forEach((ch, i) => { if (ch.trim()) mctx.fillText(ch, i * cell + cell / 2 + 0.5, band + cell / 2 + 1.5); });
  const img = mctx.getImageData(0, 0, W, H), d = img.data;
  for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 120 ? 255 : 0;
  mctx.putImageData(img, 0, 0);
  // 어두운 테두리
  const [o, octx] = Pixel.canvas(W, H);
  octx.drawImage(m, 0, 0); octx.globalCompositeOperation = 'source-in';
  octx.fillStyle = '#05070c'; octx.fillRect(0, 0, W, H);
  const [c, cctx] = Pixel.canvas(W + 2, H + 3);
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [1, -1], [-1, -1], [0, 2], [1, 2]]) cctx.drawImage(o, 1 + dx, 1 + dy);
  cctx.drawImage(m, 1, 1);
  return (titleCache[key] = c);
}

// 제목 글자: 번지지 않게 알파를 0/1 로 자르고 어두운 테두리를 두른다 (한 번 만들면 재사용)
const titleCache = {};
function titleSprite(text, font, color = '#eef6ff') {
  const key = text + font + color;
  if (titleCache[key]) return titleCache[key];
  const [m, mctx] = Pixel.canvas(8, 8);
  mctx.font = font;
  const w = Math.ceil(mctx.measureText(text).width) + 4, h = Math.ceil(parseInt(font.match(/(\d+)px/)[1]) * 1.4) + 4;
  m.width = w; m.height = h;
  mctx.font = font; mctx.textBaseline = 'middle'; mctx.fillStyle = color;
  mctx.fillText(text, 2, h / 2);
  const img = mctx.getImageData(0, 0, w, h), d = img.data;
  for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 120 ? 255 : 0;
  mctx.putImageData(img, 0, 0);
  const [o, octx] = Pixel.canvas(w, h);
  octx.drawImage(m, 0, 0); octx.globalCompositeOperation = 'source-in';
  octx.fillStyle = '#05070c'; octx.fillRect(0, 0, w, h);
  const [c, cctx] = Pixel.canvas(w + 2, h + 3);
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [1, -1], [-1, -1], [0, 2], [1, 2]]) cctx.drawImage(o, 1 + dx, 1 + dy);
  cctx.drawImage(m, 1, 1);
  return (titleCache[key] = c);
}
// 출구가 있는 스테이지는 출구 문 가운데까지만 걸어갈 수 있다
const actorMaxX = () => (bg.exitX !== null ? bg.exitX : bg.worldW - actor.w / 2);
function checkStageExit(dir) {
  if (fade.dir) return;
  const atRight = actor.x >= actorMaxX() - 0.5, atLeft = actor.x <= actor.w / 2 + 0.5;
  if (dir > 0 && atRight && stageIndex < stages.length - 1) Object.assign(fade, { dir: 1, next: stageIndex + 1, enterX: 60 });
  if (dir < 0 && atLeft && stageIndex > 0) Object.assign(fade, { dir: 1, next: stageIndex - 1, enterX: stages[stageIndex - 1].worldW - 60 });
}
// 출구 문 앞에 서면 "H를 눌러 들어가기" 안내가 뜨고, H 를 누르면 다음 스테이지로
const nearExit = () => !fade.dir && bg.exitX !== null && actor.onGround && Math.abs(actor.x - bg.exitX) < 28;
function enterExit() {
  if (!nearExit()) return;
  // 다음 스테이지가 아직 없으므로 안내만 띄우고 문 앞으로 돌려보낸다
  Object.assign(fade, { dir: 1, next: stageIndex, enterX: bg.exitX - 120, msg: '다음 스테이지 준비 중' });
}
// 안내 스프라이트: 동그란 흰 H 버튼 + "들어가기" (한 번만 만들어 둔다)
// 글자는 폰트 대신 한 칸씩 직접 찍은 픽셀 글자라 번지지 않는다.
const GLYPHS = {
  H: ['##...##', '##...##', '##...##', '#######', '##...##', '##...##', '##...##'],
  '들': ['#########.', '#.........', '#.........', '#########.', '..........', '##########', '..........',
        '#########.', '........#.', '#########.', '#.........', '#########.'],
  '어': ['........#.', '........#.', '.####...#.', '#....#..#.', '#....#..#.', '#....#.##.',
        '#....#..#.', '#....#..#.', '.####...#.', '........#.', '........#.', '........#.'],
  '가': ['.......#..', '.......#..', '#####..#..', '....#..#..', '....#..#..', '....#..###',
        '...#...#..', '...#...#..', '..#....#..', '.#.....#..', '#......#..', '.......#..'],
  '기': ['.......#..', '.......#..', '#####..#..', '....#..#..', '....#..#..', '....#..#..',
        '...#...#..', '...#...#..', '..#....#..', '.#.....#..', '#......#..', '.......#..'],
};
// 픽셀 글자를 찍는다. bold 면 가로로 한 칸 두껍게.
function drawGlyph(c, rows, x, y, color, bold) {
  c.fillStyle = color;
  rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '#') c.fillRect(x + i, y + j, bold ? 2 : 1, 1);
  }));
}
function glyphText(text, color, outline) {
  const gap = 2, h = 12;
  const w = [...text].reduce((s, ch) => s + GLYPHS[ch][0].length + 1 + gap, -gap);
  const [c, ctx2] = Pixel.canvas(w + 2, h + 2);
  let x = 1;
  for (const ch of text) {   // 어두운 테두리 먼저
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [1, -1], [-1, -1]])
      drawGlyph(ctx2, GLYPHS[ch], x + dx, 1 + dy, outline, true);
    x += GLYPHS[ch][0].length + 1 + gap;
  }
  x = 1;
  for (const ch of text) { drawGlyph(ctx2, GLYPHS[ch], x, 1, color, true); x += GLYPHS[ch][0].length + 1 + gap; }
  return c;
}
function buildPrompt() {
  const R = 9, S = R * 2 + 1;     // 지름 19 (홀수라 정중앙이 한 픽셀)
  const [btn, b] = Pixel.canvas(S + 2, S + 2);
  const [g, gx] = Pixel.canvas(S + 2, S + 2);
  // 위가 밝고 아래로 갈수록 회색이 도는 디더링 그라데이션
  Pixel.dither(gx, 0, 0, S + 2, S + 2, ['#ffffff', '#eef3fa', '#cdd6e4', '#a9b5c8']);
  const cx = (S + 2) / 2, cy = (S + 2) / 2;
  for (let y = 0; y < S + 2; y++) for (let x = 0; x < S + 2; x++) {
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
    if (d < R - 0.4) b.drawImage(g, x, y, 1, 1, x, y, 1, 1);
    else if (d < R + 0.7) { b.fillStyle = '#0b0d14'; b.fillRect(x, y, 1, 1); }
  }
  b.fillStyle = '#ffffff'; b.fillRect(Math.floor(cx) - 4, 3, 3, 1);  // 반짝임
  // H 는 7x7, 버튼(21x21) 정중앙에
  drawGlyph(b, GLYPHS.H, (S + 2 - 7) / 2, (S + 2 - 7) / 2, '#141824', false);
  const label = glyphText('들어가기', '#ffffff', '#0b0d14');
  const [c, ctx2] = Pixel.canvas(btn.width + 4 + label.width, Math.max(btn.height, label.height));
  ctx2.drawImage(btn, 0, Math.round((c.height - btn.height) / 2));
  ctx2.drawImage(label, btn.width + 4, Math.round((c.height - label.height) / 2));
  return c;
}
const promptSprite = buildPrompt();

function drawExitPrompt() {
  if (!nearExit()) return;
  const bob = Math.round(Math.sin(performance.now() / 250) * 1.5);
  const sx = Math.round(actor.x - camera.x - promptSprite.width / 2);
  const x = Math.max(4, Math.min(VIEW_W - promptSprite.width - 4, sx));
  ctx.drawImage(promptSprite, x, FLOOR_Y - actor.h - 34 + bob);
}

function updateFade(dt) {
  if (!fade.dir) return;
  fade.t += fade.dir * dt / 0.35;
  if (fade.t >= 1) {             // 완전히 어두워졌을 때 스테이지 교체
    fade.t = 1; fade.dir = -1;
    stageIndex = fade.next; bg = stages[stageIndex];
    camera.worldW = bg.worldW;
    actor.x = fade.enterX; actor.vx = 0; actor.dashT = 0; actor.trail = [];
    camera.snap(actor.x);
    banner = fade.msg ? 2 : 3; bannerMsg = fade.msg || null; fade.msg = null;
  } else if (fade.t <= 0) { fade.t = 0; fade.dir = 0; }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const dir = fade.dir ? 0 : (input.right ? 1 : 0) - (input.left ? 1 : 0);
  actor.update(dt, dir, actor.w / 2, actorMaxX());   // 맵 끝까지 붙을 수 있음
  checkStageExit((input.right ? 1 : 0) - (input.left ? 1 : 0));
  updateFade(dt);
  banner = Math.max(0, banner - dt);
  if (banner === 0) bannerMsg = null;
  camera.follow(actor.x, dt);
  bg.update(dt);

  const camX = Math.round(camera.x);
  bg.drawBack(ctx, camX);
  ctx.drawImage(bg.vignette, 0, 0);   // 비네트는 캐릭터 밑에 (256px 얼굴이 점무늬에 가리지 않게)
  screenCtx.drawImage(low, 0, 0, VIEW_W * ZOOM, VIEW_H * ZOOM);
  actor.draw(screenCtx, camX, heroSprite, ZOOM);
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  bg.drawFront(ctx, camX, false);
  // 맵 바깥은 검게
  ctx.fillStyle = '#000';
  if (camX < 0) ctx.fillRect(0, 0, -camX, VIEW_H);
  const right = bg.worldW - camX;
  if (right < VIEW_W) ctx.fillRect(right, 0, VIEW_W - right, VIEW_H);
  drawExitPrompt();
  drawMinimap();
  if (banner > 0) {
    ctx.globalAlpha = Math.min(1, banner / 0.5);
    if (bannerMsg) {
      const m = titleSprite(bannerMsg, 'bold 16px sans-serif');
      ctx.drawImage(m, Math.round((VIEW_W - m.width) / 2), 48);
    } else {
      // 위: 작은 "스테이지 1", 아래: 원고지 칸에 넣은 "3807번 칸"
      const small = titleSprite(bg.stage.name, 'bold 12px sans-serif', '#9fb4d8');
      const big = manuscriptSprite(bg.stage.title);
      ctx.drawImage(small, Math.round((VIEW_W - small.width) / 2), 40);
      ctx.drawImage(big, Math.round((VIEW_W - big.width) / 2), 40 + small.height + 2);
    }
    ctx.globalAlpha = 1;
  }
  if (fade.t > 0) { ctx.fillStyle = `rgba(0,0,0,${fade.t})`; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
  if (debug) {
    ctx.fillStyle = '#fff'; ctx.font = '10px monospace';
    ctx.fillText(`cam ${camX}  x ${Math.round(actor.x)}  world ${bg.worldW}  pad ${camera.endPad}`, 8, 350);
  }
  screenCtx.drawImage(low, 0, 0, VIEW_W * ZOOM, VIEW_H * ZOOM);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__game = { heroSprite, get bg() { return bg; }, camera, actor, stages, get stageIndex() { return stageIndex; } };

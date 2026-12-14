const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

// 스테이지는 미리 만들어 두고 오갈 때 바꿔 끼운다
const stages = STAGES.map((_, i) => new SubwayBackground(i));
let stageIndex = 0;
let bg = stages[0];
const camera = new Camera(VIEW_W, bg.worldW);

// 캐릭터 자리 표시 (그림은 없고 위치/크기만). 나중에 진짜 캐릭터로 교체.
const actor = { x: 200, w: 28, h: 64, vx: 0 };
camera.snap(actor.x);

const input = { left: false, right: false };
let debug = false;
const keys = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
addEventListener('keydown', e => {
  if (keys[e.code]) { input[keys[e.code]] = true; e.preventDefault(); }
  if (e.code === 'KeyH') enterExit();
  if (e.code === 'KeyT') stages.forEach(s => s.toggleTrain());
  if (e.code === 'F1') { debug = !debug; e.preventDefault(); }
});
addEventListener('keyup', e => { if (keys[e.code]) input[keys[e.code]] = false; });

// 창 크기에 맞춰 정수 배율로 키운다 (픽셀이 뭉개지지 않게).
// 끝 여백은 실제 화면에서 1cm(= CSS 37.8px)가 되도록 배율에 맞춰 게임 픽셀로 환산한다.
const CSS_PX_PER_CM = 96 / 2.54;
function resize() {
  const s = Math.max(1, Math.floor(Math.min(innerWidth / VIEW_W, innerHeight / VIEW_H)));
  canvas.style.width = VIEW_W * s + 'px';
  canvas.style.height = VIEW_H * s + 'px';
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
let banner = 1.5;   // 스테이지 이름 표시 시간
let bannerMsg = null;
// 출구가 있는 스테이지는 출구 문 가운데까지만 걸어갈 수 있다
const actorMaxX = () => (bg.exitX !== null ? bg.exitX : bg.worldW - actor.w / 2);
function checkStageExit(dir) {
  if (fade.dir) return;
  const atRight = actor.x >= actorMaxX() - 0.5, atLeft = actor.x <= actor.w / 2 + 0.5;
  if (dir > 0 && atRight && stageIndex < stages.length - 1) Object.assign(fade, { dir: 1, next: stageIndex + 1, enterX: 60 });
  if (dir < 0 && atLeft && stageIndex > 0) Object.assign(fade, { dir: 1, next: stageIndex - 1, enterX: stages[stageIndex - 1].worldW - 60 });
}
// 출구 문 앞에 서면 "H를 눌러 들어가기" 안내가 뜨고, H 를 누르면 다음 스테이지로
const nearExit = () => !fade.dir && bg.exitX !== null && Math.abs(actor.x - bg.exitX) < 28;
function enterExit() {
  if (!nearExit()) return;
  // 다음 스테이지가 아직 없으므로 안내만 띄우고 문 앞으로 돌려보낸다
  Object.assign(fade, { dir: 1, next: stageIndex, enterX: bg.exitX - 120, msg: '다음 스테이지 준비 중' });
}
function drawExitPrompt() {
  if (!nearExit()) return;
  const text = 'H를 눌러 들어가기';
  const bob = Math.round(Math.sin(performance.now() / 250) * 1.5);
  const cx = Math.round(actor.x - camera.x), y = FLOOR_Y - actor.h - 22 + bob;
  ctx.font = '10px monospace';
  const tw = Math.ceil(ctx.measureText(text).width) + 22;
  ctx.fillStyle = 'rgba(8,10,16,0.85)'; ctx.fillRect(cx - tw / 2, y - 9, tw, 16);
  ctx.strokeStyle = '#e2f6ff'; ctx.strokeRect(cx - tw / 2 + 0.5, y - 8.5, tw - 1, 15);
  // 키 모양 H
  ctx.fillStyle = '#e2f6ff'; ctx.fillRect(cx - tw / 2 + 4, y - 6, 11, 11);
  ctx.fillStyle = '#0b0d14'; ctx.fillText('H', cx - tw / 2 + 6, y + 3);
  ctx.fillStyle = '#e2f6ff'; ctx.fillText(text, cx - tw / 2 + 18, y + 3);
}

function updateFade(dt) {
  if (!fade.dir) return;
  fade.t += fade.dir * dt / 0.35;
  if (fade.t >= 1) {             // 완전히 어두워졌을 때 스테이지 교체
    fade.t = 1; fade.dir = -1;
    stageIndex = fade.next; bg = stages[stageIndex];
    camera.worldW = bg.worldW;
    actor.x = fade.enterX; actor.vx = 0;
    camera.snap(actor.x);
    banner = fade.msg ? 2 : 1.5; bannerMsg = fade.msg || null; fade.msg = null;
  } else if (fade.t <= 0) { fade.t = 0; fade.dir = 0; }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const dir = fade.dir ? 0 : (input.right ? 1 : 0) - (input.left ? 1 : 0);
  actor.vx += (dir * 200 - actor.vx) * Math.min(1, dt * 10);
  actor.x = Math.max(actor.w / 2, Math.min(actorMaxX(), actor.x + actor.vx * dt)); // 맵 끝까지 붙을 수 있음
  checkStageExit((input.right ? 1 : 0) - (input.left ? 1 : 0));
  updateFade(dt);
  banner = Math.max(0, banner - dt);
  if (banner === 0) bannerMsg = null;
  camera.follow(actor.x, dt);
  bg.update(dt);

  const camX = Math.round(camera.x);
  bg.drawBack(ctx, camX);
  // 캐릭터 자리 표시
  ctx.strokeStyle = 'rgba(90,230,220,0.8)';
  ctx.strokeRect(Math.round(actor.x - actor.w / 2 - camX) + 0.5, FLOOR_Y - actor.h + 0.5, actor.w - 1, actor.h - 1);
  bg.drawFront(ctx, camX);
  // 맵 바깥은 검게
  ctx.fillStyle = '#000';
  if (camX < 0) ctx.fillRect(0, 0, -camX, VIEW_H);
  const right = bg.worldW - camX;
  if (right < VIEW_W) ctx.fillRect(right, 0, VIEW_W - right, VIEW_H);
  drawExitPrompt();
  drawMinimap();
  if (banner > 0) {
    ctx.globalAlpha = Math.min(1, banner / 0.5);
    ctx.font = 'bold 16px monospace'; ctx.textAlign = 'center';
    ctx.fillStyle = '#000'; ctx.fillText(bannerMsg || bg.stage.name, VIEW_W / 2 + 1, 61);
    ctx.fillStyle = '#e2f6ff'; ctx.fillText(bannerMsg || bg.stage.name, VIEW_W / 2, 60);
    ctx.font = '10px monospace'; ctx.fillStyle = '#9fb4d8'; if (!bannerMsg) ctx.fillText('지하철 3호선 · ' + bg.stage.cars, VIEW_W / 2, 76);
    ctx.textAlign = 'left'; ctx.globalAlpha = 1;
  }
  if (fade.t > 0) { ctx.fillStyle = `rgba(0,0,0,${fade.t})`; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
  if (debug) {
    ctx.fillStyle = '#fff'; ctx.font = '10px monospace';
    ctx.fillText(`cam ${camX}  x ${Math.round(actor.x)}  world ${bg.worldW}  pad ${camera.endPad}`, 8, 350);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__game = { get bg() { return bg; }, camera, actor, stages, get stageIndex() { return stageIndex; } };

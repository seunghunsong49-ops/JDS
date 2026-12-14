const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const bg = new SubwayBackground();
const camera = new Camera(VIEW_W, bg.worldW);

// 캐릭터 자리 표시 (그림은 없고 위치/크기만). 나중에 진짜 캐릭터로 교체.
const actor = { x: 200, w: 28, h: 64, vx: 0 };
camera.snap(actor.x);

const input = { left: false, right: false };
let debug = false;
const keys = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
addEventListener('keydown', e => {
  if (keys[e.code]) { input[keys[e.code]] = true; e.preventDefault(); }
  if (e.code === 'KeyT') bg.toggleTrain();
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
  for (let i = 0; i < CAR_COUNT; i++) {
    ctx.fillStyle = '#5a5e66';
    ctx.fillRect(mx + Math.round(i * CAR_W / bg.worldW * mw) + 1, my, Math.round(CAR_W / bg.worldW * mw) - 2, mh);
  }
  ctx.strokeStyle = '#fff';
  ctx.strokeRect(mx + Math.round(camera.x / bg.worldW * mw) + 0.5, my - 1.5, Math.round(VIEW_W / bg.worldW * mw), mh + 3);
  ctx.fillStyle = '#5ae6dc';
  ctx.fillRect(mx + Math.round(actor.x / bg.worldW * mw) - 1, my + 1, 3, mh - 2);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  actor.vx += (dir * 200 - actor.vx) * Math.min(1, dt * 10);
  actor.x = Math.max(actor.w / 2, Math.min(bg.worldW - actor.w / 2, actor.x + actor.vx * dt)); // 맵 끝까지 붙을 수 있음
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
  drawMinimap();
  if (debug) {
    ctx.fillStyle = '#fff'; ctx.font = '10px monospace';
    ctx.fillText(`cam ${camX}  x ${Math.round(actor.x)}  world ${bg.worldW}  pad ${camera.endPad}`, 8, 350);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__game = { bg, camera, actor };

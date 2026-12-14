const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const bg = new SubwayBackground();
const player = new Player(200);
const camera = new Camera(VIEW_W, bg.worldW);
camera.snap(player);

const input = { left: false, right: false, jump: false };
let debug = false;
const keys = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump' };
addEventListener('keydown', e => {
  if (keys[e.code]) { input[keys[e.code]] = true; e.preventDefault(); }
  if (e.code === 'KeyT') bg.toggleTrain();
  if (e.code === 'F1') { debug = !debug; e.preventDefault(); }
});
addEventListener('keyup', e => { if (keys[e.code]) input[keys[e.code]] = false; });

// 창 크기에 맞춰 정수 배율로 키운다 (픽셀이 뭉개지지 않게)
function resize() {
  const s = Math.max(1, Math.floor(Math.min(innerWidth / VIEW_W, innerHeight / VIEW_H)));
  canvas.style.width = VIEW_W * s + 'px';
  canvas.style.height = VIEW_H * s + 'px';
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
  ctx.fillRect(mx + Math.round(player.x / bg.worldW * mw) - 1, my + 1, 3, mh - 2);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  player.update(dt, input, bg.worldW);
  camera.follow(player, dt);
  bg.update(dt);

  const camX = Math.round(camera.x);
  bg.drawBack(ctx, camX);
  player.draw(ctx, camX);
  bg.drawFront(ctx, camX);
  drawMinimap();
  if (debug) {
    ctx.fillStyle = '#fff'; ctx.font = '10px monospace';
    ctx.fillText(`cam ${camX}  player ${Math.round(player.x)}  world ${bg.worldW}`, 8, 350);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// 테스트/스크린샷용
window.__game = { bg, player, camera };

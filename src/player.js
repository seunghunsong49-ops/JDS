// 스크롤 확인용 임시 캐릭터 (64px 높이). 나중에 진짜 스프라이트로 교체.
class Player {
  constructor(x) {
    this.x = x; this.y = FLOOR_Y;   // 발 위치 기준
    this.vx = 0; this.vy = 0;
    this.w = 28; this.h = 64;
    this.facing = 1; this.walk = 0; this.onGround = true;
  }

  update(dt, input, worldW) {
    const speed = 180;
    let dir = 0;
    if (input.left) dir -= 1;
    if (input.right) dir += 1;
    this.vx = dir * speed;
    if (dir) this.facing = dir;
    if (input.jump && this.onGround) { this.vy = -430; this.onGround = false; }
    this.vy += 1300 * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.y >= FLOOR_Y) { this.y = FLOOR_Y; this.vy = 0; this.onGround = true; }
    this.x = Math.max(this.w / 2 + 8, Math.min(worldW - this.w / 2 - 8, this.x));
    this.walk = dir && this.onGround ? this.walk + dt * 10 : 0;
  }

  draw(ctx, camX) {
    const sx = Math.round(this.x - camX), top = Math.round(this.y - this.h);
    const r = (x, y, w, h, c) => {
      // facing 이 -1 이면 좌우 반전
      const fx = this.facing > 0 ? sx - 14 + x : sx + 14 - x - w;
      Pixel.rect(ctx, fx, top + y, w, h, c);
    };
    const step = Math.sin(this.walk);
    const legA = Math.round(step * 4), legB = -legA;
    // 그림자
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(sx - 14, FLOOR_Y - 2, 28, 4);
    // 다리
    r(8 + legA, 44, 6, 18, '#23262d'); r(7 + legA, 61, 8, 3, '#111');
    r(15 + legB, 44, 6, 18, '#2b2f37'); r(14 + legB, 61, 8, 3, '#111');
    // 몸통 (셔츠 + 코트)
    r(6, 20, 17, 26, '#e9ecf0');
    r(5, 20, 5, 26, '#3a3f4a'); r(19, 20, 5, 26, '#3a3f4a');
    r(13, 22, 3, 12, '#5b2333');               // 넥타이
    // 팔
    r(20 - legA / 2, 22, 5, 18, '#3a3f4a'); r(20 - legA / 2, 39, 5, 4, '#f1c9a5');
    // 머리
    r(8, 4, 14, 16, '#f1c9a5');
    r(7, 1, 16, 6, '#1d1e24'); r(7, 1, 4, 12, '#1d1e24'); r(19, 3, 4, 4, '#1d1e24');
    r(17, 10, 2, 3, '#1d1e24');                // 눈
    r(14, 16, 4, 1, '#c99a7c');
  }
}

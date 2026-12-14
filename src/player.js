// 주인공 움직임과 애니메이션 상태
//  걷기 / 점프(오름 → 정점 → 낙하 → 착지) / 대쉬(잔상). 지상과 공중 모두 대쉬 가능 (공중은 착지 전 1번).
const MOVE = {
  walkSpeed: 200, accel: 14,
  gravity: 1500, jumpVel: 500, maxFall: 720, jumpCut: 0.45,   // 점프 키를 일찍 떼면 낮게 뜀
  coyote: 0.08, jumpBuffer: 0.1,
  dashSpeed: 560, dashTime: 0.16, dashCooldown: 0.4,
};

class Player {
  constructor(x) {
    this.x = x; this.y = FLOOR_Y; this.vx = 0; this.vy = 0;
    this.w = 28; this.h = 64; this.facing = 1;
    this.onGround = true; this.airTime = 0; this.coyoteT = 0; this.jumpBufT = 0;
    this.dashT = 0; this.dashCd = 0; this.airDashUsed = false;
    this.landT = 0; this.animT = 0; this.anim = 'idle';
    this.trail = []; this.trailT = 0;
    this.bagSwingT = 0; this.bagAng = 0;
  }

  pressJump() { this.jumpBufT = MOVE.jumpBuffer; }
  releaseJump() { if (this.vy < 0) this.vy *= MOVE.jumpCut; }
  pressDash() {
    if (this.dashCd > 0 || this.dashT > 0 || (!this.onGround && this.airDashUsed)) return;
    this.dashT = MOVE.dashTime; this.dashCd = MOVE.dashCooldown;
    if (!this.onGround) this.airDashUsed = true;
  }

  update(dt, dir, minX, maxX) {
    this.dashCd = Math.max(0, this.dashCd - dt);
    this.bagSwingT = Math.max(0, this.bagSwingT - dt);
    this.jumpBufT = Math.max(0, this.jumpBufT - dt);
    this.coyoteT = this.onGround ? MOVE.coyote : Math.max(0, this.coyoteT - dt);

    if (this.dashT > 0) {                       // 대쉬 중: 수평으로 쭉, 중력 없음
      this.dashT -= dt;
      this.vx = this.facing * MOVE.dashSpeed; this.vy = 0;
      this.trailT -= dt;
      if (this.trailT <= 0) { this.trailT = 0.025; this.trail.push({ x: this.x, y: this.y, f: this.facing, a: 0.6, img: null }); }
    } else {
      if (dir) this.facing = dir;
      this.vx += (dir * MOVE.walkSpeed - this.vx) * Math.min(1, dt * MOVE.accel);
      if (this.jumpBufT > 0 && this.coyoteT > 0) {
        this.vy = -MOVE.jumpVel; this.onGround = false; this.coyoteT = 0; this.jumpBufT = 0;
      }
      this.vy = Math.min(MOVE.maxFall, this.vy + MOVE.gravity * dt);
    }
    this.x = Math.max(minX, Math.min(maxX, this.x + this.vx * dt));
    this.y += this.vy * dt;
    if (this.y >= FLOOR_Y) {
      if (!this.onGround && this.airTime > 0.15) this.landT = 0.1;   // 착지 자세
      this.y = FLOOR_Y; this.vy = 0; this.onGround = true; this.airTime = 0; this.airDashUsed = false;
    } else { this.onGround = false; this.airTime += dt; }
    this.landT = Math.max(0, this.landT - dt);
    for (const t of this.trail) t.a -= dt * 3;
    this.trail = this.trail.filter(t => t.a > 0);

    // 애니메이션 고르기
    let anim, speed = 0;
    if (this.dashT > 0) { anim = 'dash'; speed = 20; }
    else if (!this.onGround) anim = this.vy < -150 ? 'jumpUp' : this.vy < 150 ? 'apex' : 'fall';
    else if (this.landT > 0) anim = 'land';
    else if (Math.abs(this.vx) > 30) { anim = 'walk'; speed = 11; }
    else { anim = 'idle'; speed = 2.5; }
    if (anim !== this.anim) { this.anim = anim; this.animT = 0; }
    this.animT += dt * speed;
  }

  // 가방 휘두르기 (스킬용 테스트). 가방은 몸과 따로 움직이는 부품이다.
  swingBag() { if (this.bagSwingT <= 0) this.bagSwingT = BAG.swingTime; }

  // Z = 월드 1픽셀이 화면 몇 픽셀인지 (배경 640x360 을 1280x720 에 그리면 2)
  draw(ctx, camX, sprite, Z = 1) {
    const S = sprite.S, fx = (this.x - camX) * Z, fy = this.y * Z;
    // 발밑 그림자 (높이 뜰수록 작아짐)
    const lift = Math.min(1, (FLOOR_Y - this.y) / 120), sw = Math.round(24 * Z * (1 - lift * 0.6));
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(Math.round(fx - sw / 2), FLOOR_Y * Z - Z, sw, 3 * Z);
    // 대쉬 잔상
    for (const t of this.trail) {
      const g = sprite.ghost || (sprite.ghost = tintSprite(sprite.frame('dash', 0), '#5ae6dc'));
      sprite.drawImg(ctx, g, (t.x - camX) * Z, t.y * Z, t.f, t.a * 0.7);
    }
    sprite.drawImg(ctx, sprite.frame(this.anim, this.animT), fx, fy, this.facing);
    this.drawBag(ctx, sprite, fx, fy, S);
  }

  drawBag(ctx, sprite, fx, fy, S) {
    const an = sprite.anchor(this.anim, this.animT), f = this.facing;
    const ox = fx - 20 * S, oy = fy - 65 * S;
    const P = a => ({ x: f > 0 ? ox + a.x * S : ox + 40 * S - a.x * S, y: oy + a.y * S });
    const sh = P(an.shoulder), hip = P(an.hip);
    let bx, by, ang;
    if (this.bagSwingT > 0) {
      // 어깨를 축으로 뒤 아래 → 머리 위 → 앞으로 크게 돌림
      const u = 1 - this.bagSwingT / BAG.swingTime, e = 1 - (1 - u) ** 3;
      const th = (150 + 210 * e) * Math.PI / 180, len = BAG.reach * S;
      bx = sh.x + Math.cos(th) * len * f; by = sh.y + Math.sin(th) * len;
      ang = (th - Math.PI / 2) * f;
    } else {
      // 허리에 매달려 흔들림: 움직임 반대로 기울고, 걸을 때 살짝 출렁
      this.bagAng += ((-this.vx * 0.0016 + Math.sin(this.animT * Math.PI) * 0.08 * (this.anim === 'walk')) - this.bagAng) * 0.25;
      bx = hip.x; by = hip.y; ang = this.bagAng;
    }
    // 끈 (어깨 → 가방 위)
    limb(ctx, sh.x, sh.y, bx, by, Math.max(1, Math.round(1.5 * S)), sprite.strapColor);
    // 가방 (위 가운데를 축으로 회전)
    const img = sprite.bag;
    ctx.save(); ctx.translate(Math.round(bx), Math.round(by)); ctx.rotate(ang); if (f < 0) ctx.scale(-1, 1);
    ctx.drawImage(img, -Math.round(img.width / 2), -S); ctx.restore();
  }
}

const BAG = { swingTime: 0.38, reach: 30 };

function tintSprite(img, color) {
  const [c, g] = Pixel.canvas(img.width, img.height);
  g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
  return c;
}

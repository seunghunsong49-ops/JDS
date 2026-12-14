// 화면(640px)은 맵 전체의 일부만 보여준다. 지금은 캐릭터 없이 방향키로 카메라를 움직인다.
class Camera {
  constructor(viewW, worldW) { this.viewW = viewW; this.worldW = worldW; this.x = 0; this.vx = 0; }

  update(dt, dir) {
    const speed = 220;
    this.vx += (dir * speed - this.vx) * Math.min(1, dt * 6);   // 부드럽게 가속/감속
    this.x = Math.max(0, Math.min(this.worldW - this.viewW, this.x + this.vx * dt));
  }
}

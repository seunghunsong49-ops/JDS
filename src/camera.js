// 화면(640px)은 맵 전체의 일부만 보여주고, 캐릭터를 따라간다.
// 맵 끝에 다다르면 화면은 멈추고 캐릭터만 끝까지 걸어간다.
// 화면 양 끝에는 실제 화면 기준 약 1cm 의 검은 여백이 보인다 (endPad).
class Camera {
  constructor(viewW, worldW) { this.viewW = viewW; this.worldW = worldW; this.x = 0; this.endPad = 20; }

  get minX() { return -this.endPad; }
  get maxX() { return this.worldW - this.viewW + this.endPad; }

  follow(targetX, dt) {
    const want = Math.max(this.minX, Math.min(this.maxX, targetX - this.viewW / 2));
    this.x += (want - this.x) * Math.min(1, dt * 8);
  }

  snap(targetX) { this.x = Math.max(this.minX, Math.min(this.maxX, targetX - this.viewW / 2)); }
}

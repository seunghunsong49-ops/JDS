// 캐릭터를 부드럽게 따라가는 카메라. 화면(640px)은 맵 전체의 일부만 보여준다.
class Camera {
  constructor(viewW, worldW) { this.viewW = viewW; this.worldW = worldW; this.x = 0; this.look = 0; }

  follow(player, dt) {
    // 바라보는 방향으로 화면을 조금 더 열어준다
    this.look += (player.facing * 70 - this.look) * Math.min(1, dt * 2.5);
    const target = player.x - this.viewW / 2 + this.look;
    this.x += (target - this.x) * Math.min(1, dt * 6);
    this.x = Math.max(0, Math.min(this.worldW - this.viewW, this.x));
  }

  snap(player) {
    this.x = Math.max(0, Math.min(this.worldW - this.viewW, player.x - this.viewW / 2));
  }
}

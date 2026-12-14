// 주인공 스프라이트 (64px 높이, 무기 없음). 오른쪽을 보는 모습으로 그리고 왼쪽은 좌우 반전.
// 각성하면 외모가 바뀌므로 캐릭터마다 forms(각성 단계) 목록을 두고 단계별로 그리는 함수를 바꿔 낀다.
// 지금은 기본 모습 하나를 3등신 / 2등신 두 가지 비율로 그려 비교한다.
const CHAR_PAL = {
  ol: '#0b0d12',                                  // 외곽선
  hair: '#15161c', hairHi: '#2e3344',
  skin: '#f2cfb0', skinLo: '#d9a98a', eye: '#14161d', eyeHi: '#ffffff', mouth: '#b9826a',
  shirt: '#e9eef5', shirtLo: '#b9c3d3',
  jacket: '#3a3f4a', jacketLo: '#2a2e37', jacketHi: '#50566a',
  tie: '#3d5a8c', tieLo: '#2c4470',
  pants: '#23262e', pantsLo: '#1a1c22', shoe: '#111318', shoeHi: '#30343e',
};

// 걷기: frame 0 = 서 있기, 1/2 = 다리 교차
function legOffsets(frame) { return frame === 1 ? [-2, 2] : frame === 2 ? [2, -2] : [0, 0]; }

function drawHero3(r, frame) {   // 3등신: 머리 약 21px
  const P = CHAR_PAL, [la, lb] = legOffsets(frame), bob = frame ? 1 : 0;
  // 다리
  r(10 + la, 43, 6, 17, P.pantsLo); r(17 + lb, 43, 6, 17, P.pants);
  r(9 + la, 59, 8, 4, P.shoe); r(16 + lb, 59, 9, 4, P.shoe); r(18 + lb, 59, 5, 1, P.shoeHi);
  const y = bob;   // 걸을 때 상체가 살짝 오르내림
  // 뒤쪽 팔
  r(7, 23 + y, 4, 16, P.jacketLo); r(7, 38 + y, 4, 3, P.skinLo);
  // 몸통 (재킷 + 셔츠 + 넥타이)
  r(9, 22 + y, 15, 22, P.jacket); r(9, 22 + y, 2, 22, P.jacketLo);
  r(14, 22 + y, 6, 9, P.shirt); r(14, 22 + y, 1, 9, P.shirtLo);
  r(16, 23 + y, 2, 9, P.tie); r(16, 31 + y, 2, 1, P.tieLo);
  r(13, 24 + y, 1, 8, P.jacketHi); r(20, 24 + y, 1, 8, P.jacketHi);   // 옷깃
  r(9, 42 + y, 15, 2, P.jacketLo);
  // 앞쪽 팔
  r(21, 23 + y, 4, 16, P.jacket); r(24, 23 + y, 1, 16, P.jacketLo); r(21, 38 + y, 4, 3, P.skin);
  // 목 + 얼굴
  r(15, 19 + y, 5, 3, P.skinLo);
  r(10, 7 + y, 14, 13, P.skin); r(10, 18 + y, 14, 2, P.skinLo); r(9, 12 + y, 2, 4, P.skinLo);
  r(19, 13 + y, 2, 3, P.eye); r(14, 13 + y, 2, 3, P.eye); r(19, 13 + y, 1, 1, P.eyeHi);
  r(18, 17 + y, 3, 1, P.mouth);
  // 머리카락 (부스스한 검은 머리, 앞머리가 눈썹을 덮음)
  r(8, 1 + y, 17, 8, P.hair); r(7, 3 + y, 2, 10, P.hair); r(24, 3 + y, 2, 6, P.hair);
  r(10, 0 + y, 3, 1, P.hair); r(16, 0 + y, 4, 1, P.hair); r(22, 1 + y, 3, 1, P.hair);
  r(10, 8 + y, 14, 3, P.hair); r(11, 11 + y, 2, 1, P.hair); r(15, 11 + y, 3, 1, P.hair); r(21, 11 + y, 2, 1, P.hair);
  r(8, 9 + y, 3, 5, P.hair);
  r(12, 2 + y, 6, 1, P.hairHi); r(19, 3 + y, 3, 1, P.hairHi);
}

function drawHero2(r, frame) {   // 2등신: 머리 약 30px
  const P = CHAR_PAL, [la, lb] = legOffsets(frame), bob = frame ? 1 : 0;
  r(10 + la, 48, 5, 12, P.pantsLo); r(17 + lb, 48, 5, 12, P.pants);
  r(9 + la, 59, 7, 4, P.shoe); r(16 + lb, 59, 8, 4, P.shoe); r(18 + lb, 59, 4, 1, P.shoeHi);
  const y = bob;
  r(6, 31 + y, 4, 13, P.jacketLo); r(6, 43 + y, 4, 3, P.skinLo);
  r(9, 29 + y, 14, 20, P.jacket); r(9, 29 + y, 2, 20, P.jacketLo);
  r(13, 29 + y, 6, 7, P.shirt); r(13, 29 + y, 1, 7, P.shirtLo);
  r(15, 30 + y, 2, 7, P.tie); r(15, 37 + y, 2, 1, P.tieLo);
  r(12, 31 + y, 1, 6, P.jacketHi); r(19, 31 + y, 1, 6, P.jacketHi);
  r(9, 47 + y, 14, 2, P.jacketLo);
  r(21, 31 + y, 4, 13, P.jacket); r(24, 31 + y, 1, 13, P.jacketLo); r(21, 43 + y, 4, 3, P.skin);
  // 큰 얼굴
  r(6, 9 + y, 21, 19, P.skin); r(6, 25 + y, 21, 3, P.skinLo); r(5, 15 + y, 2, 6, P.skinLo);
  r(20, 15 + y, 3, 5, P.eye); r(12, 15 + y, 3, 5, P.eye); r(20, 15 + y, 1, 2, P.eyeHi); r(12, 15 + y, 1, 2, P.eyeHi);
  r(18, 23 + y, 4, 1, P.mouth);
  // 머리카락
  r(4, 1 + y, 25, 11, P.hair); r(3, 4 + y, 3, 14, P.hair); r(27, 4 + y, 3, 8, P.hair);
  r(7, 0 + y, 4, 1, P.hair); r(14, 0 + y, 5, 1, P.hair); r(23, 0 + y, 3, 1, P.hair);
  r(7, 12 + y, 3, 2, P.hair); r(12, 12 + y, 4, 2, P.hair); r(18, 12 + y, 3, 1, P.hair); r(23, 12 + y, 3, 2, P.hair);
  r(4, 12 + y, 3, 7, P.hair);
  r(9, 2 + y, 8, 1, P.hairHi); r(19, 3 + y, 5, 1, P.hairHi);
}

// 캐릭터 정의: 각성 단계(forms)마다 비율별 그리기 함수
const CHARACTERS = {
  hero: {
    name: '주인공',
    forms: [
      { name: '기본', draw: { 3: drawHero3, 2: drawHero2 } },
      // 각성 단계는 웹툰 진행에 맞춰 여기에 추가
    ],
  },
};

// 그리기 함수를 실제 스프라이트(바깥 외곽선 포함)로 굽는다. 캔버스 34x66, 발끝이 맨 아래.
function bakeSprite(drawFn, frame) {
  const W = 34, H = 66;
  const [body, b] = Pixel.canvas(W, H);
  drawFn((x, y, w, h, c) => Pixel.rect(b, x + 1, y + 2, w, h, c), frame);
  const [out, o] = Pixel.canvas(W, H);
  const [sil, s] = Pixel.canvas(W, H);
  s.drawImage(body, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = CHAR_PAL.ol; s.fillRect(0, 0, W, H);
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) o.drawImage(sil, dx, dy);
  o.drawImage(body, 0, 0);
  return out;
}

class Sprite {
  constructor(charId, formIndex, ratio) {
    const form = CHARACTERS[charId].forms[formIndex];
    this.frames = [0, 1, 0, 2].map(f => bakeSprite(form.draw[ratio], f));
  }
  draw(ctx, footX, footY, facing, walkT) {
    const img = this.frames[walkT ? Math.floor(walkT) % 4 : 0];
    const x = Math.round(footX - img.width / 2), y = Math.round(footY - img.height + 1);
    if (facing < 0) {
      ctx.save(); ctx.translate(x + img.width, y); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0); ctx.restore();
    } else ctx.drawImage(img, x, y);
  }
}

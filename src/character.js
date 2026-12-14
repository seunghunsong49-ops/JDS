// 캐릭터 스프라이트 (64px 높이, 3등신, 무기 없음)
//
// 구조
//  - look  : 생김새. 팔레트 + 머리(얼굴/머리카락) 그리기 + 옷 그리기. 웹툰 자료가 오면 이것만 바꾸면 된다.
//  - pose  : 자세. 발/손 위치, 상체 기울기, 숨쉬기, 머리카락 흔들림, 웅크림 같은 숫자 묶음.
//  - rig   : look 과 pose 를 받아 한 장을 그린다. 다리/팔은 관절(무릎/팔꿈치)을 계산해서 자연스럽게 굽힌다.
//  - 각성하면 외모가 바뀌므로 캐릭터마다 forms(각성 단계)마다 look 을 하나씩 둔다.
//
// 좌표: 오른쪽을 보는 모습, 가로 0~32, 발바닥 y=63. 엉덩이 y≈43, 어깨 y≈23, 머리 0~21.

const HERO_LOOK_BASIC = {
  pal: {
    ol: '#0b0d12',
    hair: '#15161c', hairMid: '#22252f', hairHi: '#3a4054',
    skin: '#f4d2b4', skinMid: '#e8bd9b', skinLo: '#cf9f80', eye: '#14161d', eyeHi: '#ffffff', brow: '#1b1c22', mouth: '#b9826a',
    shirt: '#eef2f8', shirtLo: '#bcc6d6',
    jacket: ['#5a6175', '#474d5e', '#393e4c', '#2c303b'],   // 위(빛) → 아래(그늘) 그라데이션
    jacketEdge: '#23262f', lapel: '#646c82',
    tie: ['#5a7fc0', '#3d5a8c', '#2c4470'],
    pants: ['#33373f', '#272a31', '#1d1f25'], shoe: '#121419', shoeHi: '#3a3f4b',
  },

  // 머리: 얼굴 + 머리카락. hairDx/hairDy 는 움직일 때 머리카락이 늦게 따라오는 양.
  head(g, P, x, y, pose) {
    const r = (a, b, w, h, c) => Pixel.rect(g, x + a, y + b, w, h, c);
    // 얼굴 (위 밝음 → 턱 쪽 그늘)
    const [f, fx] = Pixel.canvas(14, 13);
    Pixel.dither(fx, 0, 0, 14, 13, [P.skin, P.skin, P.skinMid, P.skinLo]);
    g.drawImage(f, x + 10, y + 7);
    r(9, 12, 2, 4, P.skinLo);                       // 귀
    r(10, 19, 14, 1, P.skinLo); r(12, 20, 10, 1, P.skinLo);   // 턱선
    // 눈 (깜빡임 지원)
    if (pose.blink) { r(14, 14, 2, 1, P.eye); r(19, 14, 2, 1, P.eye); }
    else { r(14, 13, 2, 3, P.eye); r(19, 13, 2, 3, P.eye); r(20, 13, 1, 1, P.eyeHi); r(15, 13, 1, 1, P.eyeHi); }
    r(13, 12, 3, 1, P.brow); r(18, 12, 4, 1, P.brow);
    r(18, 17, 3, 1, P.mouth);
    // 머리카락 (부스스한 검은 머리). 흔들림만큼 밀어서 그림
    const hx = x + (pose.hairDx || 0), hy = y + (pose.hairDy || 0);
    const h = (a, b, w, hh, c) => Pixel.rect(g, hx + a, hy + b, w, hh, c);
    h(8, 1, 17, 8, P.hair); h(7, 3, 2, 10, P.hair); h(24, 3, 2, 6, P.hair);
    h(10, 0, 3, 1, P.hair); h(16, 0, 4, 1, P.hair); h(22, 1, 3, 1, P.hair); h(5, 5, 2, 3, P.hair); h(26, 4, 1, 3, P.hair);
    h(10, 8, 14, 3, P.hair); h(11, 11, 2, 1, P.hair); h(15, 11, 3, 1, P.hair); h(21, 11, 2, 1, P.hair);
    h(8, 9, 3, 5, P.hair);
    h(9, 3, 15, 2, P.hairMid); h(11, 2, 7, 1, P.hairHi); h(19, 3, 3, 1, P.hairHi); h(13, 6, 4, 1, P.hairMid);
  },

  // 몸통: 16x22 캔버스에 그려서 돌려준다 (기울기는 rig 가 처리)
  torso(P) {
    const [t, g] = Pixel.canvas(16, 22);
    Pixel.dither(g, 0, 0, 16, 22, P.jacket);
    Pixel.rect(g, 0, 0, 2, 22, P.jacketEdge);           // 등 쪽 그늘
    Pixel.rect(g, 5, 0, 6, 9, P.shirt); Pixel.rect(g, 5, 0, 1, 9, P.shirtLo);
    Pixel.dither(g, 7, 1, 2, 9, P.tie);
    Pixel.rect(g, 4, 1, 1, 9, P.lapel); Pixel.rect(g, 11, 1, 1, 9, P.lapel);   // 옷깃
    Pixel.rect(g, 5, 9, 1, 1, P.lapel); Pixel.rect(g, 10, 9, 1, 1, P.lapel);
    Pixel.rect(g, 9, 13, 1, 1, P.jacketEdge); Pixel.rect(g, 9, 17, 1, 1, P.jacketEdge);  // 단추
    Pixel.rect(g, 0, 20, 16, 2, P.jacketEdge);           // 밑단
    return t;
  },
};

// 두께 있는 선 (팔다리)
function limb(g, x0, y0, x1, y1, w, color) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  g.fillStyle = color;
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    g.fillRect(Math.round(x - w / 2), Math.round(y - w / 2), w, w);
  }
}
// 2관절 위치 계산: 시작점-끝점 사이에서 관절이 bend 방향(+1 앞, -1 뒤)으로 튀어나오게
function joint(x0, y0, x1, y1, len, bend) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0;
  const d = Math.hypot(dx, dy) || 1, off = Math.sqrt(Math.max(0, (len / 2) ** 2 - (d / 2) ** 2));
  let px = -dy / d, py = dx / d;
  if (px * bend < 0) { px = -px; py = -py; }
  return [mx + px * off, my + py * off];
}

// look + pose → 한 장
function drawRig(g, look, pose) {
  const P = look.pal, sq = pose.squash || 0, bob = (pose.bob || 0) + sq, lean = pose.lean || 0;
  const hipY = 43 + sq, shY = 23 + bob, hipX = 16;
  const leg = (foot, front) => {
    const hx = hipX + (front ? 2 : -2);
    const [kx, ky] = joint(hx, hipY, foot.x, foot.y - 2, 18.5, 1);   // 다리 길이 ≈ 서 있을 때 엉덩이~발 거리라 서면 곧게 펴짐
    const col = front ? P.pants[1] : P.pants[2];
    limb(g, hx, hipY, kx, ky, 5, col); limb(g, kx, ky, foot.x, foot.y - 2, 5, col);
    if (front) limb(g, hx + 1, hipY, kx + 1, ky, 1, P.pants[0]);   // 앞다리 빛
    Pixel.rect(g, Math.round(foot.x) - 3, Math.round(foot.y) - 3, 8, 3, P.shoe);
    Pixel.rect(g, Math.round(foot.x) + 1, Math.round(foot.y) - 3, 3, 1, P.shoeHi);
  };
  const arm = (hand, front) => {
    const sx = 16 + lean + (front ? 5 : -5), sy = shY + 2;
    const hx = sx + hand.x, hy = sy + hand.y;
    const [ex, ey] = joint(sx, sy, hx, hy, 17, -1);
    const col = front ? P.jacket[1] : P.jacket[3];
    limb(g, sx, sy, ex, ey, 4, col); limb(g, ex, ey, hx, hy, 4, col);
    if (front) limb(g, sx + 1, sy, ex + 1, ey, 1, P.jacket[0]);
    Pixel.rect(g, Math.round(hx) - 1, Math.round(hy) - 1, 3, 3, front ? P.skin : P.skinLo);
  };
  // 뒤 → 앞 순서
  leg(pose.footB, false);
  arm(pose.handB, false);
  leg(pose.footF, true);
  // 몸통 (위로 갈수록 lean 만큼 앞으로 밀림)
  const t = look._torso || (look._torso = look.torso(P));
  const th = hipY - shY + 1;
  for (let row = 0; row < th; row++) {
    const k = 1 - row / th, src = Math.min(21, Math.floor(row * 22 / th));
    g.drawImage(t, 0, src, 16, 1, 8 + Math.round(lean * k), shY + row, 16, 1);
  }
  Pixel.rect(g, 14 + lean, shY - 3, 5, 3, P.skinLo);   // 목
  look.head(g, P, Math.round(lean * 1.1), bob + (pose.headDy || 0), pose);
  arm(pose.handF, true);
}

// ---- 자세 모음 ----
const STAND = { footB: { x: 13, y: 63 }, footF: { x: 19, y: 63 }, handB: { x: -2, y: 15 }, handF: { x: 2, y: 15 } };
const POSES = {
  idle: i => ({ ...STAND, bob: i >= 2 ? 1 : 0, hairDy: i >= 2 ? 1 : 0, blink: i === 3 }),
  walk: i => {
    const p = (i / 6) * Math.PI * 2, s = Math.sin(p), c = Math.cos(p);
    return {
      footF: { x: 16 + s * 7, y: 63 - Math.max(0, c) * 3 },
      footB: { x: 16 - s * 7, y: 63 - Math.max(0, -c) * 3 },
      handF: { x: 1 - s * 5, y: 14 }, handB: { x: -1 + s * 5, y: 14 },
      bob: Math.abs(s) > 0.8 ? 1 : 0, lean: 1, hairDy: Math.abs(s) > 0.8 ? 1 : 0, hairDx: -1,
    };
  },
  jumpUp: () => ({ footF: { x: 21, y: 59 }, footB: { x: 12, y: 61 }, handF: { x: 6, y: 4 }, handB: { x: -6, y: 6 }, hairDy: 1, lean: 1 }),
  apex:   () => ({ footF: { x: 20, y: 58 }, footB: { x: 13, y: 59 }, handF: { x: 7, y: 8 }, handB: { x: -7, y: 8 }, hairDy: -1 }),
  fall:   () => ({ footF: { x: 19, y: 63 }, footB: { x: 12, y: 62 }, handF: { x: 6, y: 2 }, handB: { x: -6, y: 1 }, hairDy: -2 }),
  land:   () => ({ footF: { x: 21, y: 63 }, footB: { x: 10, y: 63 }, handF: { x: 5, y: 13 }, handB: { x: -5, y: 13 }, squash: 3, hairDy: 2, lean: 1 }),
  dash:   i => ({ footF: { x: 25, y: 61 }, footB: { x: 3, y: 63 - i }, handF: { x: -3, y: 13 }, handB: { x: -9, y: 10 },
                  lean: 5, bob: 2, hairDx: -3 - i, hairDy: 0 }),
};
const ANIMS = { idle: 4, walk: 6, jumpUp: 1, apex: 1, fall: 1, land: 1, dash: 2 };

// 바깥 외곽선 포함해서 굽기. 캔버스 40x68, 발바닥이 y=65
function bakeFrame(look, pose) {
  const W = 40, H = 68;
  const [body, b] = Pixel.canvas(W, H);
  b.translate(4, 2); drawRig(b, look, pose); b.setTransform(1, 0, 0, 1, 0, 0);
  const [sil, s] = Pixel.canvas(W, H);
  s.drawImage(body, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = look.pal.ol; s.fillRect(0, 0, W, H);
  const [out, o] = Pixel.canvas(W, H);
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) o.drawImage(sil, dx, dy);
  o.drawImage(body, 0, 0);
  return out;
}

// 캐릭터 정의: 각성 단계(forms)마다 생김새 하나
const CHARACTERS = {
  hero: {
    name: '주인공',
    forms: [
      { name: '기본', look: HERO_LOOK_BASIC },
      // 각성 단계는 웹툰 진행에 맞춰 여기에 추가 ({ name, look })
    ],
  },
};

class Sprite {
  constructor(charId, formIndex = 0) {
    const look = CHARACTERS[charId].forms[formIndex].look;
    this.anims = {};
    for (const [name, n] of Object.entries(ANIMS))
      this.anims[name] = Array.from({ length: n }, (_, i) => bakeFrame(look, POSES[name](i)));
  }
  frame(anim, t) { const a = this.anims[anim]; return a[Math.floor(t) % a.length]; }
  // footX/footY: 발바닥 위치
  drawImg(ctx, img, footX, footY, facing, alpha = 1) {
    const x = Math.round(footX - 20), y = Math.round(footY - 65);
    ctx.save(); ctx.globalAlpha = alpha;
    if (facing < 0) { ctx.translate(x + 40, y); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0); }
    else ctx.drawImage(img, x, y);
    ctx.restore();
  }
}

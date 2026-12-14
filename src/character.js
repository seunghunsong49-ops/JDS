// 캐릭터 스프라이트 (64px 높이, 3등신, 무기 없음)
//
// 구조
//  - look  : 생김새. 팔레트 + 머리(얼굴/머리카락) 그리기 + 옷 그리기. 웹툰 자료가 오면 이것만 바꾸면 된다.
//  - pose  : 자세. 발/손 위치, 상체 기울기, 숨쉬기, 머리카락 흔들림, 웅크림 같은 숫자 묶음.
//  - rig   : look 과 pose 를 받아 한 장을 그린다. 다리/팔은 관절(무릎/팔꿈치)을 계산해서 자연스럽게 굽힌다.
//  - 각성하면 외모가 바뀌므로 캐릭터마다 forms(각성 단계)마다 look 을 하나씩 둔다.
//
// 좌표: 오른쪽을 보는 모습, 가로 0~32, 발바닥 y=63. 엉덩이 y≈43, 어깨 y≈23, 머리 0~21.

// 주인공 머리 (64px 기준 18x21 픽셀, 오른쪽을 보는 3/4 각도)
// 무거운 일자 앞머리가 눈썹을 덮는 단정한 검은 머리, 창백한 피부, 회색 눈, 귀가 살짝 보임.
// K/H/L 머리카락(어둠/중간/빛)  S/M/D 피부(밝음/중간/그늘)  E 눈선  G 회색 눈동자  W 눈 반사광  N 코 그늘  R 입
const HERO_HEAD_64 = [
  '.....KKKKKKKK.....',
  '...KKKKKKKKKKKK...',
  '..KKKHHHHHHHKKKK..',
  '.KKKHLLLLLLLHHKKK.',
  '.KKHHHHHHHHHHHHKK.',
  'KKKHHHHHHHHHHHHKKK',
  'KKKKHHHHHHHHHHHKKK',
  'KKKKKKKKKKKKKKKKKK',
  'KKKKKKKKKKKKKKKKKK',
  'KKKKKKKSKKKKKSKKKK',
  '.KKKKKSSSKSKKSSSKK',
  '.KKKMSEEESSSEEEESK',
  '.KKMDSSGESSSSWGESS',
  '.KKMDSSSSSSSSSSSSS',
  '..KKMSSSSSSSSSSSSS',
  '..KKKMSSSSSSSSSSS.',
  '...KKMSSSSSSSSSS..',
  '....KMMSSSSSSRSS..',
  '.....DMMSSSSSSS...',
  '.......DMMSSSS....',
  '.........DDD......',
];

// 정면 얼굴 (서 있을 때)
const HERO_HEAD_FRONT_64 = [
  '.....KKKKKKKK.....',
  '...KKKKKKKKKKKK...',
  '..KKKHHHHHHHHKKK..',
  '.KKKHLLLLLLLLHKKK.',
  '.KKHHHHHHHHHHHHKK.',
  'KKKHHHHHHHHHHHHKKK',
  'KKKKHHHHHHHHHHKKKK',
  'KKKKKKKKKKKKKKKKKK',
  'KKKKKKKKKKKKKKKKKK',
  'KKKKKSKKSKKKSKKKKK',
  'KKKSSSKSSSSKSSSKKK',
  'KKSEEESSSSSSEEESKK',
  'KMSSGWESSSSEWGSSMK',
  'KMSSSSSSSSSSSSSSMK',
  '.KSSSSSSSSSSSSSSK.',
  '.KSSSSSSSSSSSSSSK.',
  '..KSSSSSSSSSSSSK..',
  '..KMSSSSSRSSSSMK..',
  '...DMSSSSSSSSMD...',
  '.....DMMSSMMD.....',
  '.......DDDD.......',
];

// 128px 전용 정면 얼굴 (36x42). 보내 준 얼굴 클로즈업 한 장에서 눈/코/입/귀/턱 위치를 재서 옮김.
// 머리가 살짝 기울어 오른쪽 눈이 높고, 긴 콧날 그늘, 긴 V 턱, 왼쪽 눈을 덮는 앞머리 가닥, 오른쪽 귀.
// 다시 만들 때는 tools/face_front_128.py 를 고쳐 돌리면 된다.
const HERO_HEAD_FRONT_128 = [
  '............KKKKKKKKKKKK............',
  '.........KKKKKKKKKKKKKKKKKK.........',
  '........KKKKKKKKKKKKKKKKKKKK........',
  '......KKKKKKKKKKKKKKKKKKKKKKKK......',
  '.....KKKKKKKKKKKKKKLKKKKKKKKKKKK....',
  '....KKKKKKKKLLHKKKKLKKKKKKKKKKKKK...',
  '...KKKKKKKKKLKHKKKKLKKKKHLKKKKKKKK..',
  '..KKKKKKKKHKLKHKKKKLKKKKKHLKKKKKKK..',
  '..KKKKKKKKHKLHKKKKKHKKKKKHLKKKKKKK..',
  '.KKKKKKKKHKKKHKKKKKHKKKKKHLKKKKKKKK.',
  '.KKKKKKKKHKKKHKKKKKHKKKKKHKKKKKKKKKK',
  'KKKKKKKKKHKKKKKKKKKKKKKKKKHKKKKKKKKK',
  '.KKKKKKKHKKKKKKKKKKKKKKKKKKHKKKKKKK.',
  '.KKKKKKKHKKKHKKKKHKKKKHKKKKHKKKKKKK.',
  '.KKKKKKKKKKKHKKKKHKKKKHKKKKHKKKKKKK.',
  '.KKKKKKKKKKKHKKKKHKKKKHKKKKHKKKKKKK.',
  '.KKKKKKKKKKHHKKKKHKKKKHBKBBSKKKKKKK.',
  '.KKKKKKKKKKHKKKKKHKKBKSSBSSSBKKKKKK.',
  '.KKKKKKKKBKSKKKKKSBBSBSSSSSSSBKKKK..',
  '.KKKKKKKKSKSBKBKKSSSSSSSSSSSSSKKKK..',
  '.KKKKKBKKSBSSKSBKSSSSSJEEEEESMKKK...',
  '.KKKKKSKBSSISBEEKSSEEEEEEESSEMMMM...',
  '.KKKKKSEEEEEEESEBSSSVIJJJVSSSMMMMM..',
  '.KKKKKSBEEWJJVSNSSSSVIIJIVSSSMMMOD..',
  '.KKKKKDSSIIJISSNSSSSSSIISSSSSMMMOM..',
  '.KKKKKDSSVIIISSNSSSSSSMMMMSSMMMOOM..',
  '.KKKKKKDSSMMMMSNSSSSSSSSSSSSMMMMOM..',
  '...KKK.DSSSSSSSNSSSSSSSSSSSSSMMMOM..',
  '....K..DSSSSSSSNSSSSSSSSSSSSSDMMM...',
  '.......DSSSSSSSNSSSSSSSSSSSSSDMM....',
  '........DSSSSSSNNMSSSSSSSSSSSD......',
  '........DSSSSSSSSSSSSSSSSSSSSD......',
  '.........DSSSSSSSSSSSSSSSSSSD.......',
  '..........DSSSSSRRRRRSSSSSSD........',
  '...........DSSSMSSQSSSSSSSD.........',
  '............DSSSSSSSSSSSSD..........',
  '.............DSSSSSSSSSSD...........',
  '...............DSSSSSSSD............',
  '................DSSSSSD.............',
  '.................DSSSD..............',
  '...................DD...............',
  '....................................',
];

// 128px 정면 얼굴 (44x45): 보내 준 픽셀 머리 그림을 이 크기로 줄이고 색을 정리한 뒤 눈/코/입을 또렷하게 다시 찍음.
// 원본 축소본은 tools/ref/hero_head_front_128.png
const HERO_HEAD_FRONT_128_IMG = {
  pal: { a: '#241f25', b: '#1c171e', c: '#1b161c', d: '#110d11', e: '#181318', f: '#141015', g: '#090608', h: '#0e0a0d', i: '#000000', j: '#0d090c', k: '#433b3e', l: '#afa09c', m: '#140e14', n: '#ece8ec', o: '#ffffff', p: '#1e1a20', q: '#5c5a62', r: '#edded7', s: '#fdede4', t: '#fdefe7', u: '#967876', v: '#dec8c2', w: '#8c6464' },
  rows: [
    '..............aaaabccccd.efdd...............',
    '.............bgghhhebbccddeccccc............',
    '...........afigeffccbeffefhhfcbaa...........',
    '..........chdebcbccbbbbejdhhjecbaag.........',
    '.........cfabbbbbcfffeeejjhhhebaaka.........',
    '........eakacbbbedhfeedhhhhhhffaaaace.......',
    '......aaaaaacbbbffebedffcedhfcccbabccac.....',
    '....eaehfeaabbbbbbbbecbbbbefhfefdecccaka....',
    '...aa..bacaaaabbbbbbccbbbbbcehdchjdccbkke...',
    '..ab..aacccaaabbbbbbefbbeebbcfjefjhfaaaaa...',
    '.ab..akbcbbbbbkbbaaffcbcdhebbbeecdeahabceb..',
    '.e..akacbbbcfcaaaacdabadjjfbbbbbcadaehefhc..',
    'a...kacfcbbfecbbafjebbcjhjhbaabbfaajjjdcddc.',
    '...akcddccedcbbcdjfcccfjdedaaaacdfahjjjffge.',
    '...kahjfccdfcbcfjhccebhjdcehaecefhejjjjjegfb',
    '..kadjhccfdcfcfjjjefefhjdecddefcdjhfjjjgdfjc',
    '..kejjdcehdcfehjjhchfhhjhfefjfhefjjgjjjgjcec',
    '.kaf.jdcfjdeddjjjhfjfhhjjfhfjhhjddjgjjjggfed',
    '.af.ajfejjfejjjgjjhjfjjjjhhdjjjjhhjgjjjjghed',
    '.a..ajfegjfejjjgjjjjdjgjgjhjjjjjjgjgjggjggec',
    'a..cajfegjdejjjghjjjhjjggjjjgjjjjjgggggjggh.',
    'a..kajfhjjhfgjbafjjjgjhggbhhggjhjjhjghgjggh.',
    'k..aajdjhjhfjhakfgjjggdghkhdhjedggdfjdgggif.',
    '..kaahhjfjjdkdakdghhjedhfkkhfjkdaghedjhgjg..',
    '..k.abjgdjjbkaalcghfhkddkalkjjakgjjdbjjggf..',
    '..k..ajgjhgkdkdkbgjffkkfkaklkjklkkdjdfgggf..',
    '.....cjghdjlklkkkckhhblcllakajjdbakjgddig.a.',
    '....acjggfglaaadfhlkaellkmmmmmmmmmajgdjggg..',
    '....a.gcgddemmmmmmmmmkkllmnnopqnnmlgghkfgj..',
    '...a..bh.dalmnnopqnnmlrlstnnqpqnnsljgbll.g..',
    '......c.l.llsnnqpqnnussssssvvvvvsslaklkl....',
    '........rlksssvvvvvkusssssssssssssrkllll....',
    '........rlklssssssrlussssssssssssslrllll....',
    '........rrlkssssssrlusssssssssssssrslkkr....',
    '.........rlkrsssssslussssssssssrrsslakl.....',
    '..........rllssssssrussssssssssllsrrrr......',
    '.............rssssssssssssssssslrslrr.......',
    '.............lsssssssssssssssssssl.g........',
    '..............rsssssllrrlrssssssl...........',
    '..............lssssswwwwwwsssssr............',
    '...............lsssssrrrssssssr.............',
    '.................rssssssssssrl..............',
    '..................rsssssssrl................',
    '...................rrssssr..................',
    '.....................rrr....................',
  ],
};

const HERO_LOOK_BASIC = {
  pal: {
    ol: '#0b0a0f',
    K: '#141019', H: '#241c2b', L: '#3b3047',
    S: '#f3e6df', M: '#e0cbc3', D: '#bfa29a', E: '#1a1720', G: '#767a88', W: '#ffffff', N: '#b89a92', R: '#b08780',
    B: '#a98c86', V: '#ece6e8', I: '#7a7173', J: '#3e383c', Q: '#8f6d68', O: '#c9a79e',
    shirt: '#f2f4f8', shirtLo: '#c3c9d6',
    jacket: ['#5a5e6b', '#474a56', '#373a44', '#2a2c34'],   // 어깨(빛) → 밑단(그늘)
    jacketEdge: '#202228', lapel: '#6b7080',
    tie: ['#7488b0', '#5a6e98', '#475a80', '#36466a'],
    pants: ['#3a3d47', '#2b2d35', '#202228'], shoe: '#121216', shoeHi: '#3a3c46',
    bag: ['#9a5650', '#7a423d', '#5a2f2d'], strap: '#6e3a36', skinHand: '#f3e6df', skinHandLo: '#d6bdb4',
  },
  head: HERO_HEAD_64,          // 옆얼굴 (움직일 때)
  headFront: HERO_HEAD_FRONT_64,   // 정면 (서 있을 때)
  headFront128: HERO_HEAD_FRONT_128, // (이전 버전, 안 씀)
  headFront128Img: HERO_HEAD_FRONT_128_IMG, // 128px 정면은 보내 준 그림
  // 가방: 몸과 따로 그리는 부품 (스킬에서 휘두를 수 있게)
  bag(P, S) {
    const [c, g] = Pixel.canvas(9 * S, 9 * S);
    Pixel.dither(g, S, S, 7 * S, 7 * S, P.bag);
    Pixel.rect(g, S, 3 * S, 7 * S, S, P.bag[2]);
    Pixel.rect(g, 6 * S, 4 * S, S, 2 * S, '#d8d2c8');
    if (S > 1) Pixel.rect(g, 2 * S, 2 * S, 5 * S, 1, P.bag[0]);
    return outlined(c, P.ol);
  },

  // 몸통: (14S x 22S) 캔버스. 셔츠 깃 끝이 뾰족하고 넥타이가 허리까지 길게 내려옴
  torso(P, S) {
    const W = 14 * S, H = 22 * S;
    const [t, g] = Pixel.canvas(W, H);
    const r = (x, y, w, h, c) => Pixel.rect(g, x * S, y * S, w * S, h * S, c);
    Pixel.dither(g, 0, 0, W, H, P.jacket);
    r(0, 0, 2, 22, P.jacketEdge);
    // 셔츠 V (위가 넓고 아래로 좁아짐)
    for (let y = 0; y < 11; y++) { const half = Math.max(0, 3 - Math.floor(y / 4)); r(7 - half, y, half * 2 + 1, 1, P.shirt); }
    r(4, 0, 2, 2, P.shirt); r(8, 0, 2, 2, P.shirt); r(4, 2, 1, 1, P.shirtLo); r(9, 2, 1, 1, P.shirtLo);   // 깃 끝
    // 넥타이 (매듭 → 길게, 그라데이션)
    Pixel.rect(g, 6 * S, 1 * S, 2 * S, S, P.tie[0]);
    Pixel.dither(g, 6 * S, 2 * S, 2 * S, 13 * S, P.tie);
    r(6, 15, 2, 1, P.tie[3]);
    // 옷깃(라펠): 셔츠 V 옆 밝은 선
    for (let y = 0; y < 12; y++) { const half = Math.max(0, 3 - Math.floor(y / 4)) + 1; r(7 - half, y, 1, 1, P.lapel); r(7 + half, y, 1, 1, P.lapel); }
    r(4, 12, 1, 1, P.jacketEdge); r(9, 15, 1, 1, P.jacketEdge); r(9, 18, 1, 1, P.jacketEdge);   // 단추 / 주름
    r(0, 20, 14, 2, P.jacketEdge);
    if (S > 1) {   // 128px: 주름과 빛 몇 줄 더
      Pixel.rect(g, 3 * S, 6 * S, 1, 6 * S, P.jacket[0]);
      Pixel.rect(g, 11 * S + 1, 4 * S, 1, 8 * S, P.jacket[0]);
      Pixel.rect(g, 2 * S, 16 * S, 4 * S, 1, P.jacketEdge);
    }
    return t;
  },
};

// 픽셀 문자 지도 → 캔버스
function gridCanvas(rows, pal) {
  const [c, g] = Pixel.canvas(rows[0].length, rows.length);
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') Pixel.rect(g, x, y, 1, 1, pal[ch]); }));
  return c;
}
// EPX(Scale2x): 픽셀아트를 2배로 키우면서 계단을 매끄럽게
function scale2x(src) {
  const w = src.width, h = src.height, sd = src.getContext('2d').getImageData(0, 0, w, h).data;
  const [c, g] = Pixel.canvas(w * 2, h * 2), out = g.createImageData(w * 2, h * 2), od = out.data;
  const px = (x, y) => { x = Math.max(0, Math.min(w - 1, x)); y = Math.max(0, Math.min(h - 1, y)); const i = (y * w + x) * 4; return (sd[i] << 24 | sd[i + 1] << 16 | sd[i + 2] << 8 | sd[i + 3]) >>> 0; };
  const put = (x, y, v) => { const i = (y * w * 2 + x) * 4; od[i] = v >>> 24; od[i + 1] = (v >>> 16) & 255; od[i + 2] = (v >>> 8) & 255; od[i + 3] = v & 255; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const P = px(x, y), A = px(x, y - 1), B = px(x + 1, y), C = px(x - 1, y), D = px(x, y + 1);
    put(2 * x, 2 * y, C === A && C !== D && A !== B ? A : P);
    put(2 * x + 1, 2 * y, A === B && A !== C && B !== D ? B : P);
    put(2 * x, 2 * y + 1, D === C && D !== B && C !== A ? C : P);
    put(2 * x + 1, 2 * y + 1, B === D && B !== A && D !== C ? D : P);
  }
  g.putImageData(out, 0, 0);
  return c;
}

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

// look + pose → 한 장. S = 배율 (1: 64px, 2: 128px). 모든 좌표는 64px 기준으로 쓰고 S 배 한다.
function drawRig(g, look, pose, S = 1) {
  const P = look.pal, sq = pose.squash || 0, bob = (pose.bob || 0) + sq, lean = pose.lean || 0;
  const hipY = 43 + sq, shY = 23 + bob, hipX = 16;
  const L = (x0, y0, x1, y1, w, c) => limb(g, x0 * S, y0 * S, x1 * S, y1 * S, w * S, c);
  const R = (x, y, w, h, c) => Pixel.rect(g, Math.round(x * S), Math.round(y * S), w * S, h * S, c);
  const leg = (foot, front) => {
    const hx = hipX + (front ? 2 : -2);
    const [kx, ky] = joint(hx, hipY, foot.x, foot.y - 2, 18.5, 1);   // 서면 곧게 펴지는 길이
    const col = front ? P.pants[1] : P.pants[2];
    L(hx, hipY, kx, ky, 4, col); L(kx, ky, foot.x, foot.y - 2, 4, col);
    if (front) limb(g, (hx + 1) * S, hipY * S, (kx + 1) * S, ky * S, S, P.pants[0]);
    R(Math.round(foot.x) - 3, Math.round(foot.y) - 3, 8, 3, P.shoe);
    R(Math.round(foot.x) + 1, Math.round(foot.y) - 3, 3, 1, P.shoeHi);
  };
  const arm = (hand, front) => {
    const sx = 16 + lean + (front ? 4 : -4), sy = shY + 2;
    const hx = sx + hand.x, hy = sy + hand.y;
    const [ex, ey] = joint(sx, sy, hx, hy, 17, -1);
    const col = front ? P.jacket[1] : P.jacket[3];
    L(sx, sy, ex, ey, 4, col); L(ex, ey, hx, hy, 4, col);
    if (front) limb(g, (sx + 1) * S, sy * S, (ex + 1) * S, ey * S, S, P.jacket[0]);
    R(Math.round(hx) - 1, Math.round(hy) + 1, 3, 1, P.shirt);   // 소매 끝 셔츠
    R(Math.round(hx) - 1, Math.round(hy) + 2, 3, 3, front ? P.skinHand : P.skinHandLo);
  };
  // 뒤 → 앞 순서
  leg(pose.footB, false);
  arm(pose.handB, false);
  leg(pose.footF, true);
  // 몸통 (위로 갈수록 lean 만큼 앞으로)
  const key = '_torso' + S, t = look[key] || (look[key] = look.torso(P, S));
  const th = (hipY - shY + 1) * S;
  for (let row = 0; row < th; row++) {
    const k = 1 - row / th, src = Math.min(22 * S - 1, Math.floor(row * 22 * S / th));
    g.drawImage(t, 0, src, 14 * S, 1, Math.round((9 + lean * k) * S), shY * S + row, 14 * S, 1);
  }
  // 가방과 끈은 Player 가 따로 그린다 (rigAnchors 참고)
  R(14 + lean, shY - 3, 4, 3, P.D);   // 목
  // 머리 (+ 휘날리는 머리카락)
  const hx = 7 + Math.round(lean * 1.1), hy = bob + (pose.headDy || 0) - 1;
  const hk = (pose.front ? '_headF' : '_head') + S, grid = pose.front ? look.headFront : look.head;
  const useImg = S > 1 && pose.front && look.headFront128Img;
  const head = look[hk] || (look[hk] = S === 1 ? gridCanvas(grid, P)
    : useImg ? gridCanvas(look.headFront128Img.rows, look.headFront128Img.pal) : scale2x(gridCanvas(grid, P)));
  const fly = pose.hairFly || 0;
  if (fly) {   // 뒤로 흩날리는 머리카락 몇 가닥
    for (let i = 0; i < fly; i++) {
      R(hx - 1 - i, hy + 3 + i * 2, 1 + (i % 2), 1, P.K);
      R(hx - i, hy + 6 + i, 2, 1, P.H);
    }
    R(hx + 2, hy - 1, 3, 1, P.K);
  }
  if (pose.hairUp) R(hx + 5, hy - 1, 2, 1, P.K), R(hx + 10, hy - 1, 2, 1, P.K);   // 떨어질 때 정수리 머리가 살짝 뜸
  // 128px 정면 얼굴은 턱이 짧아서 2칸 내려 목에 붙인다
  if (useImg) g.drawImage(head, hx * S - 4, (hy + 1) * S - 3);   // 44x45: 가운데와 턱끝을 맞춤
  else g.drawImage(head, hx * S, hy * S);
  if (S > 1 && !pose.front) R(hx + 4.5, hy + 12, 0.5, 1.5, P.D);   // 128px: 귀 안쪽

  arm(pose.handF, true);
}

// 가방 끈이 걸리는 어깨와 가방이 매달리는 앞 허리 위치 (64px 기준, 스프라이트 캔버스 좌표)
function rigAnchors(pose) {
  const sq = pose.squash || 0, bob = (pose.bob || 0) + sq, lean = pose.lean || 0;
  return {
    shoulder: { x: 4 + 11 + lean, y: 2 + 23 + bob },
    hip: { x: 4 + 15 + lean * 0.3 + 3.5, y: 2 + 39 + sq },
  };
}

// 외곽선 두르기
function outlined(src, color) {
  const W = src.width, H = src.height;
  const [sil, s] = Pixel.canvas(W, H);
  s.drawImage(src, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = color; s.fillRect(0, 0, W, H);
  const [out, o] = Pixel.canvas(W, H);
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) o.drawImage(sil, dx, dy);
  o.drawImage(src, 0, 0);
  return out;
}

// ---- 자세 모음 ----
const STAND = { footB: { x: 13, y: 63 }, footF: { x: 19, y: 63 }, handB: { x: -2, y: 15 }, handF: { x: 2, y: 15 } };
const POSES = {
  idle: i => ({ ...STAND, bob: i >= 2 ? 1 : 0, blink: i === 3, front: true }),
  walk: i => {
    const p = (i / 6) * Math.PI * 2, s = Math.sin(p), c = Math.cos(p);
    return {
      footF: { x: 16 + s * 7, y: 63 - Math.max(0, c) * 3 },
      footB: { x: 16 - s * 7, y: 63 - Math.max(0, -c) * 3 },
      handF: { x: 1 - s * 5, y: 14 }, handB: { x: -1 + s * 5, y: 14 },
      bob: Math.abs(s) > 0.8 ? 1 : 0, lean: 1, bagSwing: Math.round(s),
    };
  },
  jumpUp: () => ({ footF: { x: 21, y: 59 }, footB: { x: 12, y: 61 }, handF: { x: 6, y: 4 }, handB: { x: -6, y: 6 }, lean: 1, bagSwing: -1 }),
  apex:   () => ({ footF: { x: 20, y: 58 }, footB: { x: 13, y: 59 }, handF: { x: 7, y: 8 }, handB: { x: -7, y: 8 }, hairUp: true }),
  fall:   () => ({ footF: { x: 19, y: 63 }, footB: { x: 12, y: 62 }, handF: { x: 6, y: 2 }, handB: { x: -6, y: 1 }, hairUp: true, bagSwing: 1 }),
  land:   () => ({ footF: { x: 21, y: 63 }, footB: { x: 10, y: 63 }, handF: { x: 5, y: 13 }, handB: { x: -5, y: 13 }, squash: 3, lean: 1 }),
  dash:   i => ({ footF: { x: 25, y: 61 }, footB: { x: 3, y: 63 - i }, handF: { x: -3, y: 13 }, handB: { x: -9, y: 10 },
                  lean: 5, bob: 2, hairFly: 2 + i, bagSwing: 3 }),
};
const ANIMS = { idle: 4, walk: 6, jumpUp: 1, apex: 1, fall: 1, land: 1, dash: 2 };

// 바깥 외곽선 포함해서 굽기. 캔버스 (40S x 68S), 발바닥이 y = 65S
function bakeFrame(look, pose, S = 1) {
  const W = 40 * S, H = 68 * S;
  const [body, b] = Pixel.canvas(W, H);
  b.translate(4 * S, 2 * S); drawRig(b, look, pose, S); b.setTransform(1, 0, 0, 1, 0, 0);
  if (pose.blink) {   // 눈 깜빡임 (정면 얼굴): 눈 자리를 피부로 덮고 감은 눈 선
    const hx = (4 + 7) * S, hy = (2 + (pose.bob || 0) - 1 + (S > 1 ? 1 : 0)) * S;
    if (S > 1) {   // 128px 정면 그림: 머리 원점 기준 눈 상자 (왼쪽 12~20 / 27~31, 오른쪽 25~33 / 26~30)
      const ox = (4 + 7) * S - 4, oy = (2 + (pose.bob || 0)) * S - 3;
      for (const [ex, ey] of [[12, 28], [25, 27]]) {
        Pixel.rect(b, ox + ex, oy + ey, 9, 3, '#f4e6e0');
        Pixel.rect(b, ox + ex, oy + ey + 1, 9, 1, '#1a1418');
      }
    } else for (const ex of [2, 11]) {
      Pixel.rect(b, hx + ex * S, hy + 11 * S, 5 * S, 2 * S, look.pal.S);
      Pixel.rect(b, hx + (ex + 1) * S, hy + 12 * S, 3 * S, S, look.pal.E);
    }
  }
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
  // S = 1: 64px, S = 2: 128px
  constructor(charId, formIndex = 0, S = 1) {
    const look = CHARACTERS[charId].forms[formIndex].look;
    this.S = S; this.anims = {}; this.anchors = {};
    for (const [name, n] of Object.entries(ANIMS)) {
      this.anims[name] = Array.from({ length: n }, (_, i) => bakeFrame(look, POSES[name](i), S));
      this.anchors[name] = Array.from({ length: n }, (_, i) => rigAnchors(POSES[name](i)));
    }
    this.bag = look.bag(look.pal, S);
    this.strapColor = look.pal.strap;
  }
  anchor(anim, t) { const a = this.anchors[anim]; return a[Math.floor(t) % a.length]; }
  frame(anim, t) { const a = this.anims[anim]; return a[Math.floor(t) % a.length]; }
  // footX/footY: 발바닥 위치
  drawImg(ctx, img, footX, footY, facing, alpha = 1) {
    const S = this.S, x = Math.round(footX - 20 * S), y = Math.round(footY - 65 * S);
    ctx.save(); ctx.globalAlpha = alpha;
    if (facing < 0) { ctx.translate(x + 40 * S, y); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0); }
    else ctx.drawImage(img, x, y);
    ctx.restore();
  }
}

// 大葉楠（qazavay, Machilus japonica var. kusanoi）花序 → 開花 → 結果 動畫
//
// 形態依據《臺灣植物誌》第二版（Liao 1996，經 tai2.ntu.edu.tw）：
//   - 聚繖狀圓錐花序，頂生或近頂生，無毛；總花梗長約 15 cm；小花梗長約 7 mm
//   - 花黃綠色，直徑約 7 mm；花被片 6 枚
//   - 果實扁球形，直徑約 1.2 cm，基部有宿存、反捲、增大的花被片
//   - 嫩葉與苞片帶紅色；花期 1–4 月，果熟 8–9 月
// 另參考 iNaturalist 野外照片：數支細長花序從枝端紅色芽鱗間抽出、花序稀疏；
// 結果後果梗變粗，一個花序只結少數果實，果實成熟時間不一，熟果藍黑色帶白粉。
//
// 尺寸以「辨識圖寬 = 1 單位」換算：圖中一片葉長約 0.46 單位 ≈ 實際 20 cm，
// 所以 1 cm ≈ 0.023 單位。全部畫在 canvas 上，再當貼圖貼在枝條頂端。

export const PLANE_W = 0.9, PLANE_H = 0.6;     // 貼圖在辨識圖座標中的大小
const CW = 1536, CH = 1024;                     // canvas 像素
const K = CW / PLANE_W;                         // 每單位多少像素
const CM = 0.023 * K;                           // 1 cm 多少像素（約 39 px）
export const BASE_PX = { x: CW / 2, y: CH - 40 }; // 花序基部（枝條頂端）在 canvas 的位置
export const SIZE_BOOST = 1.0;                  // 花果放大倍率（1 = 實際比例）

function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = t => { t = clamp(t); return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const prog = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (c1, c2, t) => c1.map((v, i) => Math.round(lerp(v, c2[i], t)));
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
function qpt(p0, p1, p2, t) {
  const u = 1 - t;
  return { x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x, y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y };
}
const polar = (p, ang, len) => ({ x: p.x + Math.cos(ang) * len, y: p.y + Math.sin(ang) * len });
const UP = -Math.PI / 2;

// 顏色
const C = {
  stalk: [150, 178, 82], stalkDark: [88, 102, 46],
  bract: [196, 118, 98], bractDark: [130, 70, 58],
  tepal: [212, 222, 132], tepalDark: [120, 136, 58],
  anther: [232, 190, 70], ovary: [140, 176, 70],
  bud: [196, 210, 118],
  fruitGreen: [120, 156, 66], fruitPurple: [92, 66, 104], fruitBlack: [46, 44, 64], bloom: [160, 170, 205],
};

// ---- 建立花序結構 ----
function build() {
  const r = rng(11);
  const B = BASE_PX;
  const segs = [], flowers = [], bracts = [];

  // 枝端紅色芽鱗（苞片）
  for (let i = 0; i < 6; i++) {
    const a = UP + (i - 2.5) * 0.42;
    bracts.push({ a, len: (0.9 + r() * 0.5) * CM, w: 0.32 * CM });
  }

  // 3 支主要花序 + 1 支較短的，從枝端放射抽出
  const panicles = [
    { ang: UP - 0.62, len: 13, start: 0.4, curve: -0.25 },
    { ang: UP - 0.08, len: 15.5, start: 0.0, curve: 0.12 },
    { ang: UP + 0.55, len: 12.5, start: 0.7, curve: 0.3 },
    { ang: UP + 0.18, len: 8.5, start: 1.3, curve: -0.2 },
  ];
  panicles.forEach((P, pi) => {
    const pedLen = P.len * CM;                       // 總花梗（下段光滑無分枝）
    const end = polar(B, P.ang, pedLen);
    const ctrl = polar(polar(B, P.ang, pedLen * 0.55), P.ang + Math.PI / 2, P.curve * pedLen * 0.35);
    const growEnd = P.start + 2.4;
    segs.push({ p0: B, p1: ctrl, p2: end, w0: 0.22 * CM, w1: 0.12 * CM, start: P.start, end: growEnd, pi });

    // 上段 40% 長出側枝，每側枝末端一個三花聚繖
    const nLat = 3 + Math.floor(r() * 2);
    const cymes = [];
    for (let k = 0; k < nLat; k++) {
      const tt = 0.58 + (k / nLat) * 0.38;
      const o = qpt(B, ctrl, end, tt);
      const side = k % 2 ? 1 : -1;
      const dir = P.ang + side * (0.75 + r() * 0.35);
      const L = (1.0 + r() * 1.4) * CM * (1 - tt * 0.4);
      const e = polar(o, dir, L);
      const st = P.start + tt * 2.4;
      segs.push({ p0: o, p1: polar(o, dir - side * 0.25, L * 0.5), p2: e, w0: 0.1 * CM, w1: 0.08 * CM, start: st, end: st + 0.9, pi });
      cymes.push({ at: e, dir, start: st + 0.7, pos: tt });
    }
    cymes.push({ at: end, dir: P.ang, start: growEnd - 0.2, pos: 1 });

    cymes.forEach((cy, ci) => {
      // 聚繖：中央花先開，兩側花較晚
      const pedicel = 0.7 * CM;
      [0, -1, 1].forEach(rank => {
        if (rank !== 0 && r() < 0.12) return;     // 偶爾少一朵
        const dir = cy.dir + rank * (0.7 + r() * 0.3);
        const base = rank === 0 ? cy.at : polar(cy.at, cy.dir + Math.PI, 0.18 * CM);
        const tip = polar(base, dir, pedicel * (rank === 0 ? 1 : 0.85));
        const st = cy.start + Math.abs(rank) * 0.25;
        const pedSeg = { p0: base, p1: polar(base, dir, pedicel * 0.5), p2: tip, w0: 0.07 * CM, w1: 0.06 * CM, start: st, end: st + 0.5, pi, fruitThicken: true };
        segs.push(pedSeg);
        flowers.push({
          x: tip.x, y: tip.y, dir, pi, rank, pedSeg,
          budAt: st + 0.35,
          // 開花時間：各花序錯開，同一聚繖中央花先開，再加一點隨機 → 有花苞、開花、結果同時並存
          bloomAt: 3.2 + pi * 1.2 + (1 - cy.pos) * 1.2 + Math.abs(rank) * 1.8 + r() * 1.6,
          rnd: r(),
          petals: Array.from({ length: 6 }, (_, i) => ({ a: i * Math.PI / 3 + r() * 0.3, vx: (r() - .5) * 40, vy: 30 + r() * 40, vr: (r() - .5) * 5 })),
        });
      });
    });
  });

  // 結實：一個花序只結少數果實（大約 3 成），偏向先開的中央花
  flowers.forEach(f => {
    const p = f.rank === 0 ? 0.4 : 0.12;
    f.fruit = f.rnd < p;
    f.openDur = 2.0 + f.rnd * 0.6;
    f.fruitAt = f.bloomAt + f.openDur;                  // 花被宿存，子房開始膨大
    // 依物候（花期 1–4 月、果熟 8–9 月）：所有花謝完之後，果實才開始轉色
    f.ripeAt = RIPEN_START + ((f.rnd * 7.3) % 1) * 3.0; // 成熟時間不一
  });
  return { segs, flowers, bracts };
}

export const TIMELINE = [
  { t: 0, text: '枝端紅色芽鱗打開，抽出細長的圓錐花序' },
  { t: 3.6, text: '黃綠色小花陸續開放（花被片 6 枚）' },
  { t: 6.4, text: '先開的花結出綠色小果，晚開的花還在開' },
  { t: 10.0, text: '晚開的花與綠色幼果並存' },
  { t: 14.6, text: '花期結束，綠色果實慢慢長大' },
  { t: 15.6, text: '數個月後（8–9 月），果實陸續成熟，由綠轉為黑紫色' },
];
// 最晚的花約在 14.6 秒謝完；果實從這之後才開始轉色
const RIPEN_START = 15.6;
export const DURATION = 21.5;

export function createBloom() {
  const canvas = document.createElement('canvas');
  canvas.width = CW; canvas.height = CH;
  const ctx = canvas.getContext('2d');
  const { segs, flowers, bracts } = build();
  const S = SIZE_BOOST;

  function stroke(pts, w0, w1, col, dark) {
    for (const [c, extra] of [[dark, 2], [col, 0]]) {
      ctx.strokeStyle = rgb(c); ctx.lineCap = 'round';
      for (let i = 0; i < pts.length - 1; i++) {
        ctx.lineWidth = lerp(w0, w1, i / (pts.length - 1)) + extra;
        ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[i + 1].x, pts[i + 1].y); ctx.stroke();
      }
    }
  }
  function drawSeg(s, g, extraW, redTint = 0) {
    if (g <= 0) return;
    const N = 16, pts = [];
    for (let i = 0; i <= N; i++) pts.push(qpt(s.p0, s.p1, s.p2, (i / N) * g));
    // 結果後的果梗變粗、略帶紅色（參考野外照片）
    stroke(pts, s.w0 + extraW, s.w1 + extraW, mix(C.stalk, [176, 104, 84], redTint), C.stalkDark);
  }

  function drawBracts(t) {
    const open = easeOut(prog(t, 0, 1.4)), fade = 1 - ease(prog(t, 3, 5));
    if (fade <= 0) return;
    ctx.save(); ctx.globalAlpha = fade; ctx.translate(BASE_PX.x, BASE_PX.y);
    bracts.forEach(b => {
      const a = lerp(UP + (b.a - UP) * 0.15, b.a, open);
      ctx.save(); ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = rgb(C.bract); ctx.strokeStyle = rgb(C.bractDark); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(0, -b.len / 2, b.w, b.len / 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }

  // 花：6 枚黃綠色花被片、黃色花藥、綠色子房
  function drawFlower(f, open, wilt, persist) {
    const R = 0.35 * CM * S;                 // 半徑（直徑約 7 mm）
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.dir + Math.PI / 2);
    // 花被片：從合攏的花苞張開 → 結果時宿存並反捲
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + (i % 2) * 0.1;
      const spread = lerp(0.15, 1, open) * (persist ? lerp(1, 0.75, persist) : 1);
      const len = R * lerp(0.55, 1, open) * (persist ? lerp(1, 1.25, persist) : 1);
      ctx.save(); ctx.rotate(a * spread);
      ctx.globalAlpha = 1 - wilt;
      ctx.fillStyle = rgb(persist ? mix(C.tepal, C.stalk, persist) : C.tepal);
      ctx.strokeStyle = rgb(C.tepalDark); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(0, -len * 0.55, len * 0.3, len * 0.55, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    if (open > 0.5 && !persist) {
      ctx.globalAlpha = (1 - wilt) * prog(open, 0.5, 1);
      ctx.fillStyle = rgb(C.anther);
      for (let i = 0; i < 9; i++) { const a = i * 2 * Math.PI / 9; ctx.beginPath(); ctx.arc(Math.cos(a) * R * .42, Math.sin(a) * R * .42, R * .13, 0, 7); ctx.fill(); }
      ctx.fillStyle = rgb(C.ovary); ctx.beginPath(); ctx.arc(0, 0, R * .2, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  function drawBud(f, s) {
    if (s <= 0) return;
    const R = 0.17 * CM * S * s;
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.dir + Math.PI / 2);
    ctx.fillStyle = rgb(C.bud); ctx.strokeStyle = rgb(C.tepalDark); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(0, -R * .6, R * .85, R, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // 果實：扁球形，直徑約 1.2 cm；綠 → 紫 → 黑紫，熟果帶白粉
  function drawFruit(f, grow, ripe) {
    if (grow <= 0) return;
    const D = lerp(0.25, 1.2, grow) * CM * S;
    const col = ripe < .5 ? mix(C.fruitGreen, C.fruitPurple, ripe * 2) : mix(C.fruitPurple, C.fruitBlack, (ripe - .5) * 2);
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.dir + Math.PI / 2);
    const cy = -D * 0.5 - 0.1 * CM;
    const g = ctx.createRadialGradient(-D * .18, cy - D * .15, D * .05, 0, cy, D * .6);
    g.addColorStop(0, rgb(mix(col, [255, 255, 255], .35))); g.addColorStop(1, rgb(col));
    ctx.fillStyle = g; ctx.strokeStyle = rgb(mix(col, [0, 0, 0], .45)); ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(0, cy, D * .5, D * .43, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (ripe > .6) { // 果粉
      ctx.fillStyle = rgb(C.bloom, .35 * prog(ripe, .6, 1));
      ctx.beginPath(); ctx.ellipse(-D * .12, cy - D * .12, D * .2, D * .13, -0.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function draw(t) {
    ctx.clearRect(0, 0, CW, CH);
    ctx.save();
    const sway = Math.sin(t * 1.1) * 0.02 * clamp(t / 2);
    ctx.translate(BASE_PX.x, BASE_PX.y); ctx.rotate(sway); ctx.translate(-BASE_PX.x, -BASE_PX.y);

    drawBracts(t);
    segs.forEach(s => {
      // 結果的花，其小花梗會變粗
      let extra = 0, red = 0;
      if (s.fruitThicken) {
        const f = flowers.find(fl => fl.pedSeg === s);
        if (f && f.fruit) { const k = ease(prog(t, f.fruitAt, f.fruitAt + 2.5)); extra = 0.12 * CM * k; red = 0.45 * k; }
        if (f && !f.fruit) { // 沒結果的小花梗枯萎消失
          const gone = ease(prog(t, f.bloomAt + f.openDur + 0.5, f.bloomAt + f.openDur + 2));
          if (gone >= 1) return;
          ctx.save(); ctx.globalAlpha = 1 - gone; drawSeg(s, ease(prog(t, s.start, s.end)), 0); ctx.restore(); return;
        }
      }
      drawSeg(s, ease(prog(t, s.start, s.end)), extra, red);
    });

    flowers.forEach(f => {
      const budS = easeOut(prog(t, f.budAt, f.budAt + .6));
      const open = easeOut(prog(t, f.bloomAt, f.bloomAt + .8));
      if (open <= 0) { drawBud(f, budS); return; }
      if (!f.fruit) {
        const wilt = ease(prog(t, f.bloomAt + f.openDur, f.bloomAt + f.openDur + .6));
        drawFlower(f, open, wilt, 0);
        const fall = t - (f.bloomAt + f.openDur);
        if (fall > 0 && fall < 2) {   // 花被片飄落
          f.petals.forEach(p => {
            ctx.save(); ctx.globalAlpha = 1 - fall / 2; ctx.fillStyle = rgb(C.tepal); ctx.strokeStyle = rgb(C.tepalDark); ctx.lineWidth = 1;
            ctx.translate(f.x + p.vx * fall + Math.sin(fall * 3 + p.a) * 5, f.y + p.vy * fall + 25 * fall * fall);
            ctx.rotate(p.a + p.vr * fall);
            const L = 0.3 * CM * S;
            ctx.beginPath(); ctx.ellipse(0, 0, L * .3, L * .55, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
          });
        }
      } else {
        const persist = ease(prog(t, f.fruitAt, f.fruitAt + 1.5));
        const grow = ease(prog(t, f.fruitAt + .3, f.fruitAt + 3.2));
        const ripe = ease(prog(t, f.ripeAt, f.ripeAt + 2.2));
        drawFruit(f, grow, ripe);
        drawFlower(f, open, 0, persist);   // 宿存反捲的花被片在果實基部
      }
    });
    ctx.restore();
  }

  return { canvas, draw };
}

// 로딩 화면 실루엣 (2026-11-30 라이언): 루미·토리·도토 절대 기준 이미지(hand-offs/character-canon-26-1127/)에서
// 모양만 따서 어두운 면색으로 칠한 그림 + 그 테두리 바깥으로 넓게 번지는 호박빛 그림을 만든다 → public/splash/<id>.webp · <id>-glow.webp
// 두 그림은 같은 상자(BOX², 실루엣 가운데)라 index.html이 겹쳐 놓는다. 테두리에 붙은 얇은 빛은 실루엣 그림에 CSS로 늘 두고,
// 넓은 빛 그림만 옅고 작게 ↔ 밝고 크게 숨 쉰다(2026-11-30 라이언 "커졌다 작아졌다가 안 드러남" → 빛 폭 약 5px ↔ 약 30px).
// 다시 만들기: npm run art:splash  (창 없는 크롬 캔버스로 굽는다 — 다른 그림은 건드리지 않음)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { openPage } from './lib/chrome.mjs';

const ROOT = new URL('..', import.meta.url);
const CANON = new URL('hand-offs/character-canon-26-1127/', ROOT);
const OUT = new URL('public/splash/', ROOT);
const SRC = { lumi: '1_lumi_concept.png', tori: '2_tori_concept.png', doto: '3_doto_concept.png' };

/** CSS px 상자: 가운데 FIG² 안에 실루엣, 둘레 PAD는 빛이 번질 자리 (index.html .splash__hero와 같은 수) */
const BOX = 216;
const PAD = 40;
/** 세 친구가 비슷한 무게로 보이게 √(폭×높이)를 맞추되 FIG 상자를 넘지 않게 (몹 크기 맞춤과 같은 생각) */
const TARGET = 122;
const SHADE_RES = 3; // 실루엣은 또렷하게(폰 배율 3까지)
const GLOW_RES = 1; // 번짐은 부드러워 1배로도 충분(알파 단계가 많아 2배면 그림이 세 배 무거움)

mkdirSync(OUT, { recursive: true });
const page = await openPage({ width: 600, height: 600, scale: 1 });
try {
  const sizes = {};
  for (const [id, file] of Object.entries(SRC)) {
    const b64 = readFileSync(new URL(file, CANON)).toString('base64');
    const res = await page.evaluate(`(async () => {
      const BOX = ${BOX}, PAD = ${PAD}, TARGET = ${TARGET}, SR = ${SHADE_RES}, GR = ${GLOW_RES};
      const img = new Image();
      img.src = 'data:image/png;base64,${b64}';
      await img.decode();
      const W = img.naturalWidth, H = img.naturalHeight;
      const src = document.createElement('canvas'); src.width = W; src.height = H;
      const sx = src.getContext('2d', { willReadFrequently: true }); sx.drawImage(img, 0, 0);
      const px = sx.getImageData(0, 0, W, H); const d = px.data;
      // 잠긴 친구 실루엣(src/art/lockedShade.ts shadeAlpha)과 같은 문턱: 스티커 테두리 바깥 옅은 번짐(24 이하)은 버리고 경계를 또렷하게
      const shadeA = (a) => Math.round(Math.min(1, Math.max(0, (a - 24) / (180 - 24))) * 255);
      let x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const a = shadeA(d[(y * W + x) * 4 + 3]);
        d[(y * W + x) * 4 + 3] = a;
        if (a > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
      const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
      const FIG = BOX - PAD * 2;
      const s = Math.min(TARGET / Math.sqrt(bw * bh), FIG / bw, FIG / bh); // 원본 px → CSS px
      // 흰 모양(알파만) 캔버스
      for (let i = 0; i < d.length; i += 4) { d[i] = 255; d[i + 1] = 255; d[i + 2] = 255; }
      sx.putImageData(px, 0, 0);
      const place = (ctx, k) => {
        const w = bw * s * k, h = bh * s * k;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(src, x0, y0, bw, bh, (BOX * k - w) / 2, (BOX * k - h) / 2, w, h);
      };

      // 1) 실루엣: 면색 위 #1C1A3A → 아래(70%부터) #0E0D20 (잠긴 친구 칸과 같은 면색)
      const sh = document.createElement('canvas'); sh.width = sh.height = BOX * SR;
      const shx = sh.getContext('2d', { willReadFrequently: true }); place(shx, SR);
      const top = [0x1c, 0x1a, 0x3a], bot = [0x0e, 0x0d, 0x20];
      const fy0 = (BOX * SR - bh * s * SR) / 2, fh = bh * s * SR;
      const si = shx.getImageData(0, 0, sh.width, sh.height); const sd = si.data;
      for (let y = 0; y < sh.height; y++) {
        const t = Math.min(1, Math.max(0, (y - fy0) / fh / 0.7));
        const c = [0, 1, 2].map((j) => Math.round(top[j] + (bot[j] - top[j]) * t));
        for (let x = 0; x < sh.width; x++) { const i = (y * sh.width + x) * 4; sd[i] = c[0]; sd[i + 1] = c[1]; sd[i + 2] = c[2]; }
      }
      shx.putImageData(si, 0, 0);

      // 2) 빛: 테두리에 붙은 좁은 번짐 + 넓은 번짐(호박빛) — 안쪽은 실루엣이 덮는다
      const G = BOX * GR;
      const mask = document.createElement('canvas'); mask.width = mask.height = G;
      place(mask.getContext('2d'), GR);
      const blurOf = (r) => { const c = document.createElement('canvas'); c.width = c.height = G; const x = c.getContext('2d', { willReadFrequently: true }); x.filter = 'blur(' + r * GR + 'px)'; x.drawImage(mask, 0, 0); return x.getImageData(0, 0, G, G).data; };
      const tight = blurOf(5), wide = blurOf(14);
      const gl = document.createElement('canvas'); gl.width = gl.height = G;
      const gx = gl.getContext('2d'); const gi = gx.createImageData(G, G); const gd = gi.data;
      const near = [0xff, 0xe3, 0xa0], far = [0xff, 0xc8, 0x57];
      for (let i = 0; i < gd.length; i += 4) {
        const t = Math.min(1, (tight[i + 3] / 255) * 1.4), w = Math.min(1, (wide[i + 3] / 255) * 1.3);
        const a = 1 - (1 - 0.6 * t) * (1 - 0.6 * w); // 테두리 바로 밖이 가장 밝고(약 0.84) 30px 남짓 넓게 번지며 사라짐
        const k = t / Math.max(1e-3, t + w);
        for (let j = 0; j < 3; j++) gd[i + j] = Math.round(far[j] + (near[j] - far[j]) * k);
        gd[i + 3] = Math.round(a * 255);
      }
      gx.putImageData(gi, 0, 0);
      return { shade: sh.toDataURL('image/webp', 0.92), glow: gl.toDataURL('image/webp', 0.9), fig: [Math.round(bw * s), Math.round(bh * s)] };
    })()`);
    if (!res?.shade) throw new Error(id + ' 굽기 실패: ' + JSON.stringify(page.logs));
    const save = (name, url) => {
      const buf = Buffer.from(url.split(',')[1], 'base64');
      writeFileSync(new URL(name, OUT), buf);
      return Math.round(buf.length / 102.4) / 10;
    };
    sizes[id] = { fig: res.fig, shadeKB: save(`${id}.webp`, res.shade), glowKB: save(`${id}-glow.webp`, res.glow) };
  }
  console.log(JSON.stringify(sizes));
} finally {
  page.close();
}
process.exit(0);

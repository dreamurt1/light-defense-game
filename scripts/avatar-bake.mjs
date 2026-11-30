// 프로필 사진 23종 굽기 (2026-12-01 라이언 — 기획 1201-0750·0754): 루미·토리·도토·노월 4 + 주민 9 + 게스트 동물 10
//  - 얼굴이 둥근 틀 한가운데 오게 그림을 옮기고(cx, cy = 원본의 얼굴 가운데), 틀에 담길 넓이(size)로 조금 확대·축소한다 — 온몸을 다 넣지 않음(라이언)
//  - 결과 = public/assets/avatars/<id>.webp, 192×192(96px 칸 × 2배). 투명 그림(주인공·주민)은 투명 그대로 — 칸의 남색 바탕이 비침,
//    게스트 동물은 원래 파스텔 바탕이 원을 채우고 원본 밖으로 나가는 자리는 그 그림 모서리 색으로 채운다
//  - 원본(512·576·768)은 손대지 않고 내보내지도 않는다. 다시 굽기: npm run art:avatars  (--sheet = 확인용 시트도)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { openPage } from './lib/chrome.mjs';

const ROOT = new URL('..', import.meta.url);
const OUT = new URL('public/assets/avatars/', ROOT);
const SIZE = 192;
const PORT = 'reference/Character_Portraits_512_v1/';
const GUEST = 'reference/Profile_Avatar_Pack/_incoming/vector-animals-26-1201-0007/';

/** id → [원본, 얼굴 가운데 x, y, 틀에 담을 넓이] (원본 px) */
export const AVATAR_CROPS = {
  // 주인공과 친구 · 보스 (게임 초상 576 · 노월 진정 모습 768 = witch 시트 6칸의 원본)
  lumi: ['public/assets/characters/portrait-lumi.webp', 330, 262, 420],
  tori: ['public/assets/characters/portrait-tori.webp', 330, 300, 440],
  doto: ['public/assets/characters/portrait-doto.webp', 420, 285, 400],
  witch: ['reference/Nowol_Pack/witch_calmed.png', 372, 262, 360],
  // 잃어버린 주민 · 패시브 · 호스틸 (기획 1201-0754 — 온몸 그림이라 얼굴 둘레로)
  frog: [PORT + 'pori_frog.png', 256, 165, 330],
  hedgehog: [PORT + 'dongdong_hedgehog.png', 262, 235, 330],
  redpanda: [PORT + 'rubi_red_panda.png', 232, 222, 320],
  owl: [PORT + 'olli_owl.png', 256, 212, 330],
  moth: [PORT + 'momi_moth.png', 345, 300, 280],
  firefly: [PORT + 'bandi_firefly.png', 388, 288, 250],
  bat: [PORT + 'churi_bat.png', 296, 268, 300],
  werewolf: [PORT + 'uru_werewolf.png', 256, 238, 330],
  vampire: [PORT + 'bampi_vampire.png', 372, 226, 320],
  // 게스트 동물 이미지 (512, 파스텔 바탕)
  raccoon: [GUEST + 'avatar_raccoon.png', 212, 196, 320],
  fox: [GUEST + 'avatar_fox.png', 200, 186, 320],
  deer: [GUEST + 'avatar_deer.png', 192, 186, 300],
  lion: [GUEST + 'avatar_lion.png', 288, 216, 330],
  sheep: [GUEST + 'avatar_sheep.png', 250, 216, 320],
  penguin: [GUEST + 'avatar_penguin.png', 254, 176, 330],
  chick: [GUEST + 'avatar_chick.png', 256, 196, 320],
  unicorn: [GUEST + 'avatar_unicorn.png', 162, 208, 290],
  giraffe: [GUEST + 'avatar_giraffe.png', 182, 96, 250],
  turtle: [GUEST + 'avatar_turtle.png', 396, 196, 250],
};

const sheet = process.argv.includes('--sheet');
mkdirSync(OUT, { recursive: true });
const page = await openPage({ width: 600, height: 600, scale: 1 });
const sizes = {};
const shots = [];
try {
  for (const [id, [file, cx, cy, size]] of Object.entries(AVATAR_CROPS)) {
    const mime = file.endsWith('.png') ? 'image/png' : 'image/webp';
    const b64 = readFileSync(new URL(file, ROOT)).toString('base64');
    const url = await page.evaluate(`(async () => {
      const im = new Image(); im.src = 'data:${mime};base64,${b64}'; await im.decode();
      const c = document.createElement('canvas'); c.width = c.height = ${SIZE}; const g = c.getContext('2d');
      // 원본 모서리가 불투명이면(게스트 동물) 그 색으로 먼저 채움 — 원본 밖으로 나간 자리가 비지 않게
      const p = document.createElement('canvas'); p.width = p.height = 1; const pg = p.getContext('2d'); pg.drawImage(im, 0, 0, 1, 1, 0, 0, 1, 1);
      const [r, gg, b, a] = pg.getImageData(0, 0, 1, 1).data;
      if (a > 250) { g.fillStyle = 'rgb(' + r + ',' + gg + ',' + b + ')'; g.fillRect(0, 0, ${SIZE}, ${SIZE}); }
      g.imageSmoothingQuality = 'high';
      const k = ${SIZE} / ${size};
      g.drawImage(im, (${SIZE} / 2) - ${cx} * k, (${SIZE} / 2) - ${cy} * k, im.naturalWidth * k, im.naturalHeight * k);
      return c.toDataURL('image/webp', 0.9);
    })()`);
    const buf = Buffer.from(url.split(',')[1], 'base64');
    writeFileSync(new URL(`${id}.webp`, OUT), buf);
    sizes[id] = Math.round(buf.length / 102.4) / 10;
    if (sheet) shots.push({ id, b64: buf.toString('base64') });
  }
  if (sheet) {
    // 확인용: 남색 칸 위 96px 원(가운데 십자) + 32px·24px 원
    const png = await page.evaluate(`(async () => {
      const S = ${JSON.stringify(shots)}; const cols = 6, cw = 150, ch = 150;
      const c = document.createElement('canvas'); c.width = cols * cw; c.height = Math.ceil(S.length / cols) * ch; const g = c.getContext('2d');
      g.fillStyle = '#14152e'; g.fillRect(0, 0, c.width, c.height);
      for (const [i, s] of S.entries()) {
        const im = new Image(); im.src = 'data:image/webp;base64,' + s.b64; await im.decode();
        const ox = (i % cols) * cw + 10, oy = Math.floor(i / cols) * ch + 8;
        const circle = (x, y, d) => { g.save(); g.beginPath(); g.arc(x + d / 2, y + d / 2, d / 2, 0, Math.PI * 2); g.fillStyle = '#2A2F5A'; g.fill(); g.clip(); g.drawImage(im, x, y, d, d); g.restore(); g.strokeStyle = '#FFC857'; g.lineWidth = 2; g.beginPath(); g.arc(x + d / 2, y + d / 2, d / 2, 0, Math.PI * 2); g.stroke(); };
        circle(ox, oy, 96);
        g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(ox + 48, oy + 40); g.lineTo(ox + 48, oy + 56); g.moveTo(ox + 40, oy + 48); g.lineTo(ox + 56, oy + 48); g.stroke();
        circle(ox + 102, oy + 10, 32);
        circle(ox + 106, oy + 50, 24);
        g.fillStyle = '#F6F1E7'; g.font = '13px sans-serif'; g.fillText(s.id, ox, oy + 116);
      }
      return c.toDataURL('image/png').split(',')[1];
    })()`);
    writeFileSync(new URL('sketches/profile-avatars-26-1201-0015/avatar-sheet.png', ROOT), Buffer.from(png, 'base64'));
  }
  console.log(JSON.stringify({ count: Object.keys(sizes).length, totalKB: Math.round(Object.values(sizes).reduce((a, b) => a + b, 0)), sizes }));
} finally {
  page.close();
}
process.exit(0);

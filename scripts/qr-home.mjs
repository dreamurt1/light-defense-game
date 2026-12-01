// 인쇄용 QR 그림 public/qr-home.png (2026-12-01 라이언 — 기획 order-showcase-flow-export-qr §D): 사이트 주소만(이름·쇼케이스 표시 없음), 1024px.
// 게임 안 QR과 같은 라이브러리(qrcode-generator, MIT) · 남색 칸 + 흰 바탕 · 둘레 4칸 여백. PNG는 node:zlib로 직접 씀(따로 받을 것 없음).
//   node scripts/qr-home.mjs [주소]
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import qrcode from 'qrcode-generator';

const URL_TEXT = process.argv[2] ?? 'https://light-defense-game.web.app/';
const SIZE = 1024;
const OUT = new URL('../public/qr-home.png', import.meta.url);
const DARK = [0x14, 0x15, 0x2e];
const LIGHT = [0xff, 0xff, 0xff];

const qr = qrcode(0, 'M');
qr.addData(URL_TEXT, 'Byte');
qr.make();
const n = qr.getModuleCount();
const cells = n + 8;
// 한 칸 = 정수 px(칸마다 크기가 같게), 남는 px는 둘레에 고르게
const cell = Math.floor(SIZE / cells);
const pad = Math.floor((SIZE - cell * cells) / 2);

// 한 줄 = 필터 바이트 0 + RGB
const raw = Buffer.alloc(SIZE * (1 + SIZE * 3));
for (let y = 0; y < SIZE; y++) {
  const r = Math.floor((y - pad) / cell) - 4;
  const o = y * (1 + SIZE * 3);
  raw[o] = 0;
  for (let x = 0; x < SIZE; x++) {
    const c = Math.floor((x - pad) / cell) - 4;
    const dark = r >= 0 && c >= 0 && r < n && c < n && qr.isDark(r, c);
    const px = dark ? DARK : LIGHT;
    raw.set(px, o + 1 + x * 3);
  }
}

const CRC = new Uint32Array(256).map((_, k) => {
  let c = k;
  for (let i = 0; i < 8; i++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(SIZE, 0);
ihdr.writeUInt32BE(SIZE, 4);
ihdr[8] = 8; // 비트 깊이
ihdr[9] = 2; // RGB
const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
writeFileSync(OUT, png);
console.log(`QR ${n}×${n}칸 → ${OUT.pathname} (${png.length} bytes) · ${URL_TEXT}`);

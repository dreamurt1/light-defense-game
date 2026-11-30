// 새로 그린 팩(_incoming)을 지금 팩과 같은 파일 이름끼리 견준다 (2026-11-30 기획 1130-1338 — 토리를 콘셉트에서 새로 그림).
// 재는 것: 캔버스 크기 · 알파 경계(발끝 y·가운데 x·키·귀 끝 y) · 지금 그림과 실루엣 겹침(IoU, 낮아도 실패로 보지 않고 숫자만) ·
//   방향별 키 차이(가장 큰 키 대비 퍼짐 %, 기준 ≤ 3%) · 떨어진 조각 수(알파 > 10, 넓이 40px 넘는 덩이).
// 눈 덩이·리본 쪽은 scripts/art-check.mjs가 잰다(함께 돌릴 것).
// 사용: node scripts/pack-compare.mjs --new <새 폴더> --old <지금 팩 폴더> [--out <확인용 png>]
//   예) --new reference/Tori_8_Direction_Pack/Tori_Idle_8D_Pack/_incoming --old reference/Tori_8_Direction_Pack/Tori_Idle_8D_Pack
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { openPage } from './lib/chrome.mjs';

const arg = (k, d = null) => {
  const i = process.argv.indexOf(`--${k}`);
  return i > 0 ? process.argv[i + 1] : d;
};
const NEW = arg('new');
const OLD = arg('old');
if (!NEW || !OLD) {
  console.error('사용: node scripts/pack-compare.mjs --new <새 폴더> --old <지금 팩 폴더> [--out x.png]');
  process.exit(1);
}
const OUT = arg('out', join(NEW, '_pack-compare.png'));
const names = readdirSync(NEW).filter((f) => f.toLowerCase().endsWith('.png') && !f.startsWith('_')).sort();
const pairs = names.map((f) => ({
  name: f,
  neu: 'data:image/png;base64,' + readFileSync(join(NEW, f)).toString('base64'),
  old: existsSync(join(OLD, f)) ? 'data:image/png;base64,' + readFileSync(join(OLD, f)).toString('base64') : null,
}));
if (!pairs.length) {
  console.error('PNG가 없습니다:', NEW);
  process.exit(1);
}

const page = await openPage({ width: 1600, height: 1200, scale: 1 });
const res = JSON.parse(
  await page.evaluate(`(async () => {
  const P = ${JSON.stringify(pairs)};
  const load = async (u) => { const i = new Image(); i.src = u; await i.decode(); return i; };
  const alpha = (im) => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); return g.getImageData(0, 0, im.width, im.height).data; };
  const measure = (d, w, h) => {
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    const on = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] > 10) { on[i] = 1; const x = i % w, y = (i / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    // 덩이 세기 (4방향 이웃)
    const seen = new Uint8Array(w * h); let pieces = 0; const big = [];
    for (let i = 0; i < w * h; i++) { if (!on[i] || seen[i]) continue; let n = 0; const st = [i]; seen[i] = 1;
      while (st.length) { const q = st.pop(); n++; const x = q % w; for (const r of [q - 1, q + 1, q - w, q + w]) { if (r < 0 || r >= w * h || Math.abs((r % w) - x) > 1) continue; if (on[r] && !seen[r]) { seen[r] = 1; st.push(r); } } }
      if (n > 40) { pieces++; big.push(n); } }
    return { on, bbox: [x0, y0, x1, y1], feet: y1, top: y0, height: y1 - y0 + 1, cx: Math.round((x0 + x1) / 2), pieces };
  };
  const out = [];
  const S = 240, cols = Math.min(P.length, 4), rows = Math.ceil(P.length / cols);
  const cv = document.createElement('canvas'); cv.width = cols * (2 * S + 24) + 8; cv.height = rows * (S + 40) + 8; const G = cv.getContext('2d');
  G.fillStyle = '#1B1F3B'; G.fillRect(0, 0, cv.width, cv.height); G.font = '13px sans-serif';
  for (const [k, p] of P.entries()) {
    const ni = await load(p.neu); const nd = alpha(ni); const nm = measure(nd, ni.width, ni.height);
    const r = { name: p.name, size: [ni.width, ni.height], feet: nm.feet, top: nm.top, height: nm.height, cx: nm.cx, pieces: nm.pieces };
    let oi = null;
    if (p.old) { oi = await load(p.old); const od = alpha(oi); const om = measure(od, oi.width, oi.height);
      let inter = 0, uni = 0; if (oi.width === ni.width && oi.height === ni.height) for (let i = 0; i < nm.on.length; i++) { if (nm.on[i] && om.on[i]) inter++; if (nm.on[i] || om.on[i]) uni++; }
      r.old = { feet: om.feet, top: om.top, height: om.height, cx: om.cx }; r.iou = uni ? Math.round((inter / uni) * 1000) / 1000 : null; }
    out.push(r);
    const x = 8 + (k % cols) * (2 * S + 24), y = 8 + Math.floor(k / cols) * (S + 40);
    if (oi) G.drawImage(oi, x, y + 20, S, S); G.drawImage(ni, x + S + 8, y + 20, S, S);
    G.fillStyle = '#F6F1E7'; G.fillText(p.name.replace(/\\.png$/, '') + (r.iou != null ? '  IoU ' + r.iou : ''), x, y + 14);
    G.strokeStyle = 'rgba(255,200,87,0.6)'; G.beginPath(); G.moveTo(x, y + 20 + (496 / 512) * S); G.lineTo(x + 2 * S + 8, y + 20 + (496 / 512) * S); G.stroke();
  }
  return JSON.stringify({ out, png: cv.toDataURL('image/png').split(',')[1] });
})()`),
);
page.close();
writeFileSync(OUT, Buffer.from(res.png, 'base64'));
const H = res.out.map((r) => r.height);
const spread = H.length > 1 ? Math.round(((Math.max(...H) - Math.min(...H)) / Math.max(...H)) * 1000) / 10 : 0;
const warn = [];
for (const r of res.out) {
  if (r.size[0] !== 512 || r.size[1] !== 512) warn.push(`${r.name}: 캔버스 ${r.size.join('×')} (512×512 아님)`);
  if (Math.abs(r.feet - 496) > 1 && !/_f03/.test(r.name)) warn.push(`${r.name}: 발끝 y ${r.feet} (496 아님)`);
  if (Math.abs(r.cx - 256) > 6) warn.push(`${r.name}: 가운데 x ${r.cx} (256 ±6 밖)`);
  if (r.pieces !== 1) warn.push(`${r.name}: 덩이 ${r.pieces}개 (떨어진 조각)`);
}
if (spread > 3) warn.push(`방향별 키 퍼짐 ${spread}% (기준 3% 넘음)`);
console.log('파일 | 크기 | 발끝 y | 귀 끝(맨 위) y | 키 | 가운데 x | 덩이 | 지금 그림 키 | IoU');
for (const r of res.out) console.log(`${r.name} | ${r.size.join('×')} | ${r.feet} | ${r.top} | ${r.height} | ${r.cx} | ${r.pieces} | ${r.old?.height ?? '-'} | ${r.iou ?? '-'}`);
console.log(`방향별 키 퍼짐: ${spread}% (기준 ≤ 3%)`);
console.log(warn.length ? '경고:\n- ' + warn.join('\n- ') : '경고 없음');
console.log('확인용 그림:', OUT);
process.exit(0);

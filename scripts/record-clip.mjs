// 게임 화면 녹화 → mp4 (2026-12-01 — 쇼케이스 트레일러용 플레이 컷, 창 없이 헤드리스 크롬 화면 프레임(CDP screencast) + ffmpeg)
//   ffmpeg가 필요해요: FFMPEG 환경 변수에 ffmpeg.exe 경로 (없으면 PATH의 ffmpeg). 받기 예: 빈 폴더에서 npm i ffmpeg-static@5.2.0
//   개발 서버(npm run dev)를 켠 채:
//     node scripts/record-clip.mjs lamp     등불 켜기 · '+빛'이 중앙으로 (밤 1, 루미가 꺼진 등불로 걸어가 켬)
//     node scripts/record-clip.mjs rescue   빛으로 되찾기 (밤 3, 자동 조준으로 주민·박쥐를 돌려보냄)
//     node scripts/record-clip.mjs parade   어둠의 행렬이 지나감 (밤 3, 행렬이 나오면 녹화)
//     node scripts/record-clip.mjs all      셋 다
//   옵션: --sec 10 · --size 1920x1080 · --out <폴더>(기본 hand-offs/showcase-deck-26-1201/clips — 커밋하지 않음)
// 결과: <out>/<장면>.mp4 (H.264, 30fps, yuv420p) + 첫 장면 그림. 프레임이 들쑥날쑥해도 받은 시각대로 이어 붙여 30fps로 맞춘다.
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { openPage, sleep } from './lib/chrome.mjs';

const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`);
  return i > 0 ? process.argv[i + 1] : d;
};
const which = process.argv[2] ?? 'all';
const SEC = Number(arg('sec', '10'));
const [W, H] = arg('size', '1920x1080').split('x').map(Number);
const OUT = resolve(arg('out', 'hand-offs/showcase-deck-26-1201/clips'));
const BASE = arg('base', 'http://localhost:5173/');
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
mkdirSync(OUT, { recursive: true });

/** 장면: 주소 · 녹화를 시작할 때(조건) · 시작 전 기다림 */
//   capture = 녹화 초(길게 찍고), marks = 그 순간 앞뒤만 잘라 냄(window.__marks — 초 단위 시각, 앞 3초·뒤 SEC-3초)
const SCENES = {
  lamp: { url: '?autoplay=120&lamp&night=1&seed=11', ready: `(() => { const s = window.__game?.scene.getScene('Play'); return !!s && document.documentElement.dataset.screen === 'play' && document.querySelector('.night-card')?.hidden !== false; })()`, lead: 600 },
  // 빛으로 되찾기: 잃어버린 주민이 빛을 받아 제 모습으로 돌아가는 순간 앞뒤
  rescue: {
    url: '?autoplay=120&night=1&seed=21',
    setup: `(async () => { const { bus } = await import('/src/core/events.ts'); window.__marks = []; bus.on('enemy:returned', (e) => { if (e.kind === 'lost') window.__marks.push(Date.now() / 1000); }); return 1; })()`,
    ready: `(() => { const s = window.__game?.scene.getScene('Play'); return !!s && document.querySelector('.night-card')?.hidden !== false && (s.clock?.t ?? 0) > 1; })()`,
    lead: 0,
    capture: 45,
    marks: true,
  },
  // 어둠의 행렬: 행렬이 나오면 루미를 그 길목 옆에 세워(가만히) 행렬이 곁을 지나가게
  parade: {
    url: '?autoplay=120&night=2&seed=7&idle',
    setup: `(async () => { const { bus } = await import('/src/core/events.ts'); window.__paradeReady = false; const s = window.__game?.scene.getScene('Play');
      bus.on('parade:enter', () => setTimeout(() => { const ps = s.field.enemies.filter((e) => e.active && e.def?.kind === 'passive' && e.route); const lead = ps[0]; if (lead) { const to = lead.route; const dx = to.x - lead.x, dy = to.y - lead.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L; s.keeper.pos.x = lead.x + ux * 420 - uy * 120; s.keeper.pos.y = lead.y + uy * 420 + ux * 120; } window.__paradeReady = true; }, 1200)); return 1; })()`,
    ready: `window.__paradeReady === true`,
    lead: 300,
  },
};

async function record(name) {
  const sc = SCENES[name];
  const page = await openPage({ width: W, height: H, scale: 1 });
  const frames = [];
  let marks = [];
  const dir = join(OUT, `.frames-${name}`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  try {
    await page.navigate(BASE);
    await sleep(500);
    await page.evaluate(`localStorage.clear(); localStorage.setItem('ld.progress.v2', JSON.stringify({ tutorialDone: true, profileSet: true, avatar: { kind: 'preset', id: 'fox' } })); localStorage.setItem('ld.settings.v1', JSON.stringify({ nickname: '별보는 여우' })); localStorage.setItem('ld.fsHint.v1', '1'); 1`);
    await page.navigate(BASE + sc.url);
    for (let i = 0; i < 300 && !(await page.evaluate(`document.documentElement.dataset.screen === 'play' && !!window.__game?.scene.getScene('Play')`)); i++) await sleep(200);
    if (sc.setup) await page.evaluate(sc.setup);
    let ok = false;
    for (let i = 0; i < 600 && !ok; i++) {
      ok = !!(await page.evaluate(sc.ready));
      if (!ok) await sleep(200);
    }
    if (!ok) throw new Error(`${name}: 장면이 오지 않음`);
    await sleep(sc.lead);
    page.on('Page.screencastFrame', (p) => {
      // 받는 즉시 디스크에 (긴 녹화도 메모리에 쌓이지 않게)
      const file = `r${String(frames.length).padStart(5, '0')}.jpg`;
      writeFileSync(join(dir, file), Buffer.from(p.data, 'base64'));
      frames.push({ t: p.metadata.timestamp, file });
      void page.send('Page.screencastFrameAck', { sessionId: p.sessionId });
    });
    await page.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
    await sleep((sc.capture ?? SEC) * 1000 + 300);
    await page.send('Page.stopScreencast');
    if (sc.marks) marks = (await page.evaluate(`JSON.stringify(window.__marks ?? [])`).then(JSON.parse)) ?? [];
  } finally {
    const errs = page.logs.filter((l) => /^(EXCEPTION|ERROR)/.test(l)).slice(0, 3);
    page.close();
    if (errs.length) console.log(`  콘솔 오류: ${errs.join(' | ')}`);
  }
  if (frames.length < 2) throw new Error(`${name}: 프레임이 너무 적음 (${frames.length})`);
  // 자를 자리: 표시한 순간(marks)이 있으면 그 앞 3초부터, 없으면 처음부터 SEC초
  const first = frames[0].t;
  const mark = marks.find((m) => m - first >= 3 && m - first <= (sc.capture ?? SEC) - (SEC - 3));
  if (sc.marks) console.log(mark ? `  순간 ${marks.length}번 — ${(mark - first).toFixed(1)}초 앞뒤로 자름` : `  순간을 못 찾아 처음부터 ${SEC}초`);
  const start = mark ? mark - 3 : first;
  // 받은 시각대로: 프레임마다 다음 프레임까지의 길이 → ffmpeg concat → 30fps
  const t0 = frames.find((f) => f.t >= start)?.t ?? first;
  const kept = frames.filter((f) => f.t >= t0 && f.t - t0 <= SEC + 0.05);
  let list = 'ffconcat version 1.0\n';
  kept.forEach((f, i) => {
    const next = kept[i + 1]?.t ?? f.t + 1 / 30;
    list += `file '${f.file}'\nduration ${Math.max(0.001, next - f.t).toFixed(4)}\n`;
  });
  list += `file '${kept.at(-1).file}'\n`;
  writeFileSync(join(dir, 'list.txt'), list);
  const out = join(OUT, `${name}.mp4`);
  const r = spawnSync(FFMPEG, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(dir, 'list.txt'), '-vf', `scale=${W}:${H}:flags=lanczos,fps=30,format=yuv420p`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-movflags', '+faststart', out], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`ffmpeg 실패: ${r.stderr || r.error}`);
  copyFileSync(join(dir, kept[0].file), join(OUT, `${name}-first.jpg`));
  rmSync(dir, { recursive: true, force: true });
  const span = kept.at(-1).t - t0;
  console.log(`✓ ${name}: ${out} · 받은 프레임 ${kept.length}장 / ${span.toFixed(1)}초 (평균 ${(kept.length / Math.max(0.1, span)).toFixed(1)}fps → 30fps로)`);
}

for (const name of which === 'all' ? Object.keys(SCENES) : [which]) {
  if (!SCENES[name]) throw new Error(`모르는 장면: ${name} (lamp · rescue · parade · all)`);
  await record(name);
}
process.exit(0);

// 배포판 실제 터치 플레이 점검 (2026-12-01 — 줄인 Phaser 배포판은 개발판과 따로 끝까지 눌러 봐야 함, CLAUDE.md 6절):
//   npm run build && npx vite preview --port 4173 (다른 창)  →  npm run check:prod
//   라이브: npm run check:prod -- https://light-defense-game.web.app/
//   크기: npm run check:prod -- http://localhost:4173/ 390x844,844x390
// 흐름: 처음 온 사람 → 첫 방문 창 좋아요 → 밤 나들이 시작 → 이야기 건너뛰기 → 튜토리얼 판(스틱 끌기·빛 탭) → 멈춤 → 홈
//   → 테스트 → 트라이얼(루미) → 홈 → 테스트 → 밤 3 체험 → 홈 → (튜토리얼 마친 사람) 선택 → 등불을 켜요 → 정식 밤 1 → 홈(이어서 하기)
// 판마다 입력이 들어가는지 · 밤 체험·정식 런은 시계가 흐르는지 · 콘솔 오류 · 사진(sketches/prod-play-YY-MMDD-HHMM/)
import { mkdirSync, writeFileSync } from 'node:fs';
import { openPage, sleep } from './lib/chrome.mjs';

const BASE = process.argv[2] ?? 'http://localhost:4173/';
const SIZES = (process.argv[3] ?? '390x844,844x390').split(',').map((x) => x.split('x').map(Number));
const p2 = (n) => String(n).padStart(2, '0');
const d = new Date();
const OUT = `sketches/prod-play-${String(d.getFullYear()).slice(2)}-${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}`;
mkdirSync(OUT, { recursive: true });

const res = {};
for (const [w, h] of SIZES) {
  const tag = `${w}x${h}`;
  const page = await openPage({ width: w, height: h, scale: 1, phone: w < 1000 });
  const ev = (x) => page.evaluate(x);
  const waitFor = async (expr, ms = 30000) => {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      try {
        if (await ev(expr)) return true;
      } catch {
        // 화면 이동 중
      }
      await sleep(250);
    }
    return false;
  };
  const center = (sel, re) => ev(`JSON.stringify((() => { const e = [...document.querySelectorAll(${JSON.stringify(sel)})].find((x) => x.getBoundingClientRect().width > 0 && !x.closest('[hidden]') && (${re ? `/${re}/.test(x.textContent + (x.getAttribute('aria-label') || ''))` : 'true'})); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })())`).then(JSON.parse);
  const tap = async (sel, re) => {
    const p = await center(sel, re);
    if (!p) return false;
    await page.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p[0], y: p[1] }] });
    await page.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await sleep(500);
    return true;
  };
  /** 왼쪽 스틱을 방향을 바꿔 가며 끌고, 빛 스틱을 탭 */
  const playInput = async (ms) => {
    const m = await center('.stick--move');
    const l = await center('.stick--light');
    if (!m || !l) return false;
    const end = Date.now() + ms;
    for (let k = 0; Date.now() < end; k++) {
      const a = (k * Math.PI) / 3;
      await page.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: m[0], y: m[1], id: 1 }] });
      for (let s = 1; s <= 4; s++) await page.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: m[0] + Math.cos(a) * 12 * s, y: m[1] + Math.sin(a) * 12 * s, id: 1 }] });
      await sleep(500);
      await page.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: l[0], y: l[1], id: 2 }] });
      await page.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await sleep(300);
    }
    return true;
  };
  const clock = () => ev(`document.querySelector('.night-clock__time')?.textContent ?? ''`);
  const playCheck = async (name) => {
    const ok = await waitFor(`document.documentElement.dataset.screen === 'play'`, 40000);
    await sleep(2500); // 밤 시작 카드
    const c0 = await clock();
    const input = await playInput(5000);
    const c1 = await clock();
    writeFileSync(`${OUT}/${name}-${tag}.png`, await page.screenshot());
    return { ok, input, clock: [c0, c1] };
  };
  const toHome = async () => {
    await ev(`history.back(), 1`); // 판 중 뒤로 한 번 = 잠시 쉬어요
    await sleep(700);
    const pause = await ev(`!document.querySelector('.sheet--pause').hidden`);
    await tap('.sheet--pause button', '홈으로');
    return { pause, home: await waitFor(`document.documentElement.dataset.screen === 'home'`, 8000) };
  };
  const r = {};
  try {
    await page.navigate(BASE);
    await sleep(800);
    await ev(`localStorage.clear(); sessionStorage.clear(); 1`);
    await page.navigate(BASE);
    r.firstSheet = await waitFor(`!!document.querySelector('.sheet--first-profile') && !document.querySelector('.sheet--first-profile').hidden`);
    await sleep(900); // 창이 다 떠오른 뒤 (떠오르는 0.5초 동안 누르면 버튼이 움직여 빗나감)
    await tap('.first-profile__actions button', '좋아요');
    await tap('.home__start');
    r.story = await waitFor(`!!document.querySelector('.story') && !document.querySelector('.story').hidden`, 8000);
    await tap('.story__skip');
    r.tutorial = await playCheck('tutorial');
    r.tutorialHome = await toHome();
    await tap('.home-badge', '테스트');
    await tap('.test-who', '루미');
    r.trial = await playCheck('trial');
    r.trialHome = await toHome();
    await tap('.home-badge', '테스트');
    await tap('.stage-card', '밤 3 체험');
    r.night3 = await playCheck('night3');
    r.night3Home = await toHome();
    await ev(`(() => { const p = JSON.parse(localStorage.getItem('ld.progress.v2') || '{}'); p.tutorialDone = true; localStorage.setItem('ld.progress.v2', JSON.stringify(p)); return 1; })()`);
    await page.navigate(BASE);
    await waitFor(`document.documentElement.dataset.screen === 'home' && !document.getElementById('splash')`);
    await tap('.home__start');
    await waitFor(`document.documentElement.dataset.screen === 'select'`, 5000);
    await tap('.select__go');
    r.run = await playCheck('run');
    r.runHome = await toHome();
    r.continueBtn = await ev(`!document.querySelector('.home__continue').hidden`);
  } catch (e) {
    r.crash = String(e?.stack ?? e).slice(0, 600);
  } finally {
    r.errs = page.logs.filter((l) => /^(EXCEPTION|ERROR)/.test(l)).slice(0, 8);
    page.close();
  }
  res[tag] = r;
}

let bad = 0;
for (const [tag, r] of Object.entries(res)) {
  const plays = ['tutorial', 'trial', 'night3', 'run'].map((k) => r[k]?.ok && r[k]?.input);
  const homes = ['tutorialHome', 'trialHome', 'night3Home', 'runHome'].map((k) => r[k]?.pause && r[k]?.home);
  const moving = [r.night3, r.run].map((x) => x && x.clock[0] !== x.clock[1]);
  const pass = r.firstSheet && r.story && plays.every(Boolean) && homes.every(Boolean) && moving.every(Boolean) && r.continueBtn && !r.errs.length && !r.crash;
  if (!pass) bad++;
  console.log(`${pass ? '✓' : '✗'} ${tag} — 첫 방문 ${r.firstSheet} · 이야기 ${r.story} · 판 넷(튜토리얼·트라이얼·밤 3·정식) ${plays.join('/')} · 멈춤→홈 ${homes.join('/')} · 시계(밤 3·정식) ${moving.join('/')} · 이어서 하기 ${r.continueBtn} · 콘솔 오류 ${r.errs.length}${r.crash ? ` · 멈춤 ${r.crash}` : ''}`);
}
writeFileSync(`${OUT}/result.json`, JSON.stringify(res, null, 1));
console.log(`사진·결과: ${OUT}`);
process.exit(bad ? 1 : 0);

// 완료 기준(docs/design/ACCEPTANCE_CRITERIA.md) 헤드리스 점검 (2026-11-19). 창 없는 크롬으로 실제 게임을 돌려 확인한다.
// 단위 테스트(npx vitest run)로 확인하는 항목은 여기서 다시 하지 않는다 — 문서의 각 항목 옆에 근거를 적어 둔다.
// dev 서버(npm run dev, 5173)가 켜져 있어야 한다.
//
// 사용: node scripts/acceptance.mjs [--skip-long] [--out <결과 json>]
//   --skip-long: 한 판 끝까지(약 2분) 도는 F 항목을 건너뛴다.
// 2026-11-23 밤 나들이 v3: 옛 1~4스테이지 대신 밤 런(&night=n)·격자 맵 A1(&map=A1 = 테스트 판), I절 '런' 항목
import { writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { openPage, sleep } from './lib/chrome.mjs';
import { join } from 'node:path';

const BASE = process.env.LD_BASE ?? 'http://localhost:5173/'; // 다른 포트의 dev 서버면 LD_BASE=http://localhost:5174/
const LIVE = 'https://light-defense-game.web.app/';
const skipLong = process.argv.includes('--skip-long');
const outIdx = process.argv.indexOf('--out');
const out = outIdx > 0 ? process.argv[outIdx + 1] : null;

const results = [];
const record = (id, ok, detail) => {
  results.push({ id, ok, detail });
  console.log(`${ok ? '✓' : '✗'} ${id} — ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`);
};
const SC = "window.__game.scene.getScene('Play')";
const errorsOf = (page) => page.logs.filter((l) => /^(EXCEPTION|ERROR)/.test(l));
/** 사방 두 칸(192)이 트인 자리 — 격자 맵 A1의 16열 4행 칸 중심 (이동 점검용, 2026-11-23) */
const SPOT = { x: 1584, y: 432 };
/** 점검용 판: 밤 1 · 맵 A1 · seed 고정 (맵을 고르면 테스트 판 — 기록에 남지 않음) */
const NIGHT1 = 'night=1&map=A1&seed=7';
const place = `s.keeper.pos.x = ${SPOT.x}; s.keeper.pos.y = ${SPOT.y};`;
const wait = 'const wait = (ms) => new Promise((r) => setTimeout(r, ms));';

/** 판 하나 (자동 조작 없이 서 있음) + 이벤트 기록 */
async function playPage(q = NIGHT1, opts = {}) {
  const page = await openPage({ width: 960, height: 540, scale: 1, ...opts });
  await page.navigate(`${BASE}?autoplay=300&${q}&idle`);
  await sleep(4500);
  await page.evaluate(`(async () => { const { bus } = await import('/src/core/events.ts'); window.__bus = bus;
    window.__ev = { cast: 0, last: null, returned: [] };
    bus.on('light:cast', (e) => { window.__ev.cast++; window.__ev.last = e; });
    bus.on('enemy:returned', (e) => window.__ev.returned.push(e.kind)); })()`);
  return page;
}
/** 새 적은 마을 구석에서 나오게 하고, 있던 적도 계속 구석으로 (점검을 방해하지 않게 — 화면 위아래 가장자리는 사거리 안이라 바로 겨눠짐) */
const keepEnemiesAway = `(() => { const s = ${SC}; const f = s.field; const away = (e) => { e.x = 80; e.y = 80; if (e.base) { e.base.x = 80; e.base.y = 80; } }; if (!f.__create) { f.__create = f.create.bind(f); f.create = (id, x, y) => (window.__allowSpawn ? f.__create(id, x, y) : f.__create(id, 80, 80)); }
  clearInterval(window.__away); window.__away = setInterval(() => { for (const e of f.enemies) if (!e.__keep) away(e); }, 100); for (const e of f.enemies) away(e); })()`;

// ── A2 콘솔 오류: 메뉴 화면 넷 + 밤 2 20초 (동시에)
{
  const qs = ['?screen=home', '?screen=select', '?screen=shop', '?screen=ranking', '?autoplay=20&night=2&seed=7'];
  const errs = (
    await Promise.all(
      qs.map(async (q) => {
        const page = await openPage({ width: 960, height: 540, scale: 1 });
        await page.navigate(BASE + q);
        await sleep(q.includes('autoplay') ? 20000 : 3500);
        const e = errorsOf(page).map((x) => `${q} ${x}`);
        page.close();
        return e;
      }),
    )
  ).flat();
  record('A2 콘솔 오류', errs.length === 0, errs.length ? errs.slice(0, 5) : '홈·선택·상점·지난 밤들·밤 2 20초 — 오류 0');
}

// ── A4 가로·세로 화면에서 버튼이 잘리지 않음: 라이언 지정 4종 × 화면 다섯(홈·선택·상점·지난 밤들·판 HUD)
{
  const sizes = [
    ['PC 풀 화면', 1920, 1080, false, 'landscape'],
    ['PC 세로', 1920, 1080, false, 'portrait'],
    ['모바일 세로', 390, 844, true, 'landscape'],
    ['모바일 가로', 844, 390, true, 'landscape'],
  ];
  const screens = ['?screen=home', '?screen=select', '?screen=shop', '?screen=ranking', `?autoplay=300&${NIGHT1}&idle`];
  const clipped = [];
  await Promise.all(
    sizes.map(async ([name, w, h, phone, orient]) => {
      for (const q of screens) {
        const page = await openPage({ width: w, height: h, scale: 1, phone });
        await page.navigate(BASE + '?screen=home');
        await sleep(800);
        await page.evaluate(`localStorage.setItem('ld.settings.v1', JSON.stringify({ orientation: '${orient}' }))`);
        await page.navigate(BASE + q);
        await sleep(q.includes('autoplay') ? 5000 : 3000);
        const bad = await page.evaluate(`(() => {
          const scrolls = (el) => { for (let a = el.parentElement; a; a = a.parentElement) { const s = getComputedStyle(a); if (/(auto|scroll)/.test(s.overflowY + s.overflowX) && (a.scrollHeight > a.clientHeight + 1 || a.scrollWidth > a.clientWidth + 1)) return true; } return false; };
          return [...document.querySelectorAll('button, .pill, a[href]')].filter((el) => { const r = el.getBoundingClientRect(); const st = getComputedStyle(el);
            return r.width > 0 && r.height > 0 && st.visibility !== 'hidden' && el.closest('[hidden]') === null && !scrolls(el); })
            .map((el) => ({ el, r: el.getBoundingClientRect() }))
            .filter(({ r }) => r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1)
            .map(({ el, r }) => (el.getAttribute('aria-label') || el.textContent.trim()).slice(0, 20) + ' ' + [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)].join(','));
        })()`);
        for (const b of bad) clipped.push(`${name} ${q} ${b}`);
        page.close();
      }
    }),
  );
  record('A4 4종 화면에서 버튼 잘림 없음', clipped.length === 0, clipped.length ? clipped.slice(0, 8) : '4종 × 화면 5 — 화면 밖으로 나간 버튼 0');
}

// ── 판 하나로 A3·A5·B·C·E5
{
  const page = await playPage();
  const size = () => page.evaluate(`({ layout: document.documentElement.dataset.layout, w: window.__game.scale.gameSize.width, h: window.__game.scale.gameSize.height })`);
  // A3 창 크기 변경
  const before = await size();
  await page.send('Emulation.setDeviceMetricsOverride', { width: 540, height: 960, deviceScaleFactor: 1, mobile: false });
  await sleep(1200);
  const tall = await size();
  await page.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 540, deviceScaleFactor: 1, mobile: false });
  await sleep(1200);
  const wide = await size();
  await page.send('Emulation.setDeviceMetricsOverride', { width: 960, height: 540, deviceScaleFactor: 1, mobile: false });
  await sleep(1200);
  // 창 모양이 바뀌면 일시정지되므로 다시 이어 간다
  await page.evaluate(`(() => { const s = ${SC}; if (s.paused) window.__bus.emit('ui:pause-toggle'); })()`);
  await sleep(400);
  record('A3 창 크기 변경', before.layout === 'landscape' && tall.layout === 'portrait' && tall.w === 540 && tall.h === 960 && wide.w > before.w, { before, tall, wide });

  // A5 터치 제스처: 페이지가 끌려 스크롤·당겨서 새로고침되지 않게
  const css = await page.evaluate(`({ html: getComputedStyle(document.documentElement).overscrollBehaviorY, body: getComputedStyle(document.body).overscrollBehaviorY,
    stage: getComputedStyle(document.querySelector('.stage')).touchAction, canvas: getComputedStyle(document.querySelector('canvas')).touchAction,
    pullInPlay: document.querySelector('.pull-refresh') ? getComputedStyle(document.querySelector('.pull-refresh')).display : 'none' })`);
  record('A5 터치 제스처 막음', css.html === 'none' && css.body === 'none' && css.stage === 'none', css);

  await page.evaluate(keepEnemiesAway);
  // B1 왼쪽 스틱 360°: 8방향으로 0.6초씩
  const dirs = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const r = await page.evaluate(`(async () => { ${wait} const s = ${SC}; ${place} await wait(60); const x0 = s.keeper.pos.x, y0 = s.keeper.pos.y;
      window.__bus.emit('input:move', { x: ${Math.cos(a)}, y: ${Math.sin(a)} }); await wait(600); window.__bus.emit('input:move', { x: 0, y: 0 }); await wait(60);
      return { dx: s.keeper.pos.x - x0, dy: s.keeper.pos.y - y0 }; })()`);
    const got = Math.atan2(r.dy, r.dx);
    const err = Math.abs(((got - a + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
    dirs.push({ deg: i * 45, got: Math.round((got * 180) / Math.PI), dist: Math.round(Math.hypot(r.dx, r.dy)), err: +((err * 180) / Math.PI).toFixed(1) });
  }
  record('B1 왼쪽 스틱 360° 이동', dirs.every((d) => d.err < 6 && d.dist > 70), dirs);

  // B2 PC 키보드(D) · 마우스 끌어 놓기
  await page.evaluate(`(() => { const s = ${SC}; ${place} })()`);
  const x0 = await page.evaluate(`${SC}.keeper.pos.x`);
  const key = (type) => page.send('Input.dispatchKeyEvent', { type, key: 'd', code: 'KeyD', windowsVirtualKeyCode: 68, nativeVirtualKeyCode: 68 });
  await key('keyDown');
  await sleep(400);
  await key('keyUp');
  await sleep(100);
  const keyDx = Math.round((await page.evaluate(`${SC}.keeper.pos.x`)) - x0);
  // 마우스: 루미 위에서 눌러 오른쪽 아래로 끌었다 놓기 → 끄는 동안 조준 원뿔, 놓으면 그쪽으로 빛
  await page.evaluate(`(() => { const s = ${SC}; ${place} })()`);
  await sleep(300);
  const at = await page.evaluate(`(() => { const s = ${SC}; const cam = s.cameras.main; const r = document.querySelector('canvas').getBoundingClientRect(); const k = r.width / window.__game.scale.gameSize.width;
    return { x: r.left + (s.keeper.pos.x - cam.worldView.x) * cam.zoom * k, y: r.top + (s.keeper.pos.y - cam.worldView.y) * cam.zoom * k }; })()`);
  const cast0 = await page.evaluate('window.__ev.cast');
  const mouse = (type, x, y) => page.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  await mouse('mousePressed', at.x, at.y);
  for (let i = 1; i <= 6; i++) {
    await mouse('mouseMoved', at.x + i * 30, at.y + i * 15);
    await sleep(30);
  }
  await sleep(150);
  const guide = await page.evaluate(`(() => { const g = ${SC}.aimGuide; return { cone: !!g.cone?.visible, range: Math.round(g.drawn.range), ring: !!g.ring?.visible, castsWhileDragging: window.__ev.cast - ${cast0} }; })()`);
  await mouse('mouseReleased', at.x + 180, at.y + 90);
  await sleep(500);
  const mouseCast = await page.evaluate(`({ casts: window.__ev.cast - ${cast0}, angle: window.__ev.last ? Math.round(window.__ev.last.angle * 180 / Math.PI) : null, range: window.__ev.last ? Math.round(window.__ev.last.range) : null })`);
  // 2026-11-30 라이언: 누르는 순간엔 쏘지 않음 — 끄는 동안 0발, 놓으면 끈 방향으로 한 발 (한 번 누름 = 한 발)
  record('B2 PC 키보드·마우스(누르고 끄는 동안 0발 → 놓으면 한 발)', keyDx > 60 && guide.castsWhileDragging === 0 && mouseCast.casts === 1, { keyD: `${keyDx}px 오른쪽`, mouse: mouseCast, whileDragging: guide.castsWhileDragging });
  record('B3 끄는 동안 부채꼴만 표시(사거리 원 없음)', guide.cone && guide.range > 0 && !guide.ring, guide);
  record('B4 놓으면 발사(끈 방향)', mouseCast.casts === 1 && Math.abs(mouseCast.angle - 27) < 8, `${mouseCast.angle}° (끈 방향 약 27°)`);

  // B8 탭·길게 누르기 (2026-11-30 라이언: 가볍게 탭 = 자동 조준 한 발, 길게 눌러도 한 번 누름 = 한 발 — 남발 막기, 늦게 나가는 빛 없음)
  const tapHold = { tap: {}, hold: {} };
  {
    await page.evaluate(`(() => { const s = ${SC}; ${place} })()`);
    await sleep(700);
    const pt = await page.evaluate(`(() => { const s = ${SC}; const cam = s.cameras.main; const r = document.querySelector('canvas').getBoundingClientRect(); const k = r.width / window.__game.scale.gameSize.width;
      return { x: r.left + (s.keeper.pos.x - cam.worldView.x) * cam.zoom * k + 60, y: r.top + (s.keeper.pos.y - cam.worldView.y) * cam.zoom * k - 40 }; })()`);
    const c = () => page.evaluate('window.__ev.cast');
    let c0 = await c();
    await mouse('mousePressed', pt.x, pt.y);
    await sleep(120);
    tapHold.tap.pressed = (await c()) - c0;
    tapHold.tap.ring = await page.evaluate(`!!${SC}.aimGuide.ring?.visible`);
    await mouse('mouseReleased', pt.x, pt.y);
    await sleep(80);
    tapHold.tap.released = (await c()) - c0;
    await sleep(700);
    c0 = await c();
    await mouse('mousePressed', pt.x, pt.y);
    await sleep(1600);
    tapHold.hold.during = (await c()) - c0;
    await mouse('mouseReleased', pt.x, pt.y);
    await sleep(80);
    tapHold.hold.released = (await c()) - c0;
    await sleep(700);
    tapHold.hold.after = (await c()) - c0;
  }
  record('B8 탭 = 떼는 순간 한 발 · 길게 눌러도 한 발(누르는 동안 0발) · 사거리 원 없음', tapHold.tap.pressed === 0 && tapHold.tap.released === 1 && !tapHold.tap.ring && tapHold.hold.during === 0 && tapHold.hold.released === 1 && tapHold.hold.after === 1, tapHold);

  // B5 이동 중 발사
  const moving = await page.evaluate(`(async () => { ${wait} const s = ${SC}; ${place} await wait(450); const c0 = window.__ev.cast;
    window.__bus.emit('input:move', { x: 1, y: 0 }); await wait(200); const xa = s.keeper.pos.x;
    window.__bus.emit('input:fire', { angle: -Math.PI / 2, power: 1 }); await wait(200); const xb = s.keeper.pos.x;
    window.__bus.emit('input:move', { x: 0, y: 0 }); return { casts: window.__ev.cast - c0, keptMoving: Math.round(xb - xa) }; })()`);
  record('B5 이동 중 발사', moving.casts === 1 && moving.keptMoving > 20, moving);

  // B6 대상이 없으면 걷던 쪽으로 (2026-11-27 라이언 — 옛 '안 쏨'): 오른쪽으로 잠깐 걷고 → 빛 스틱 탭(끌지 않고 뗌) 한 번 → 걷던 쪽(0°)으로 한 발
  const noTarget = await page.evaluate(`(async () => { ${wait} const s = ${SC}; ${place} window.__bus.emit('input:move', { x: 1, y: 0 }); await wait(150); window.__bus.emit('input:move', { x: 0, y: 0 }); ${place} await wait(500); const c0 = window.__ev.cast;
    window.__bus.emit('input:fire', { angle: null }); await wait(600); return { casts: window.__ev.cast - c0, angle: window.__ev.last ? Math.round(window.__ev.last.angle * 180 / Math.PI) : null }; })()`);
  record('B6 자동 조준 — 반경 안에 대상 없으면 걷던 쪽으로', noTarget.casts === 1 && Math.abs(noTarget.angle) <= 5, noTarget);

  // B7 프레임이 달라도 같은 빠르기·대기 시간: 그대로 vs 30fps로 묶기 (PlayScene MAX_DT = 1/20초: 20fps 아래로 떨어지면 한 프레임에 너무 멀리 가지 않게 일부러 느려짐)
  // 게임의 상한은 '제한 간격 × LIMIT_SLACK'부터 돌린다(src/core/frameLimit.ts, 2026-11-20 120Hz 바로잡기) → 30fps로 묶으려면 간격을 그만큼 늘린다
  const LIMIT_SLACK = 0.6;
  const measure = (limit) =>
    page.evaluate(`(async () => { ${wait} const g = window.__game; const s = ${SC};
      g.loop.fpsLimit = ${limit}; g.loop.hasFpsLimit = ${limit} > 0; g.loop._limitRate = ${limit} > 0 ? 1000 / ${limit} / ${LIMIT_SLACK} : 0; g.loop.sleep(); g.loop.wake(true); await wait(1200);
      let frames = 0; const tick = () => frames++; s.events.on('postupdate', tick); await wait(1000); s.events.off('postupdate', tick);
      ${place} await wait(100); const x0 = s.keeper.pos.x; let gt = 0; const acc = (_t, d) => (gt += d);
      // 게임 시간(프레임 dt 합)으로 나눈다: 벽시계로 재면 20fps의 프레임 경계 때문에 들쭉날쭉
      // 출발 직후(가속·첫 프레임)는 빼고 걷는 중의 빠르기만
      window.__bus.emit('input:move', { x: 1, y: 0 }); await wait(250); const x1 = s.keeper.pos.x; s.events.on('update', acc); await wait(600); s.events.off('update', acc); const x2 = s.keeper.pos.x; window.__bus.emit('input:move', { x: 0, y: 0 });
      const speed = (x2 - x1) / (gt / 1000);
      await wait(500); const c0 = window.__ev.cast; const iv = setInterval(() => window.__bus.emit('input:fire', { angle: 1.2, power: 1 }), 40);
      await wait(2000); clearInterval(iv);
      return { fps: frames, speed: Math.round(speed), casts: window.__ev.cast - c0 }; })()`);
  const f60 = await measure(0);
  const f30 = await measure(30);
  await measure(0);
  record('B7 프레임과 무관', Math.abs(f60.speed - f30.speed) / f60.speed < 0.05 && Math.abs(f60.casts - f30.casts) <= 1 && f30.fps < 40, { normal: f60, limited30: f30 });

  // C1 일반 피격: HP만 줄고 LP는 그대로
  const hurt = await page.evaluate(`(() => { const s = ${SC}; s.vitals.invulnLeft = 0; const hp0 = s.vitals.hp, lp0 = s.lp.value;
    s.applyHit({ x: s.keeper.pos.x - 30, y: s.keeper.pos.y, def: { id: 'frog', behaviorParams: {} } }, { target: 'player', damage: 12, sourceDamage: 0 });
    return { hp: [hp0, s.vitals.hp], lp: [Math.round(lp0), Math.round(s.lp.value)] }; })()`);
  record('C1 피격 = HP만 줄고 LP 그대로', hurt.hp[1] < hurt.hp[0] && hurt.lp[0] === hurt.lp[1], hurt);

  // C3 하트가 남아 있으면 중앙 광원 곁에서 다시 일어남
  const down = await page.evaluate(`(async () => { ${wait} const s = ${SC}; ${place} s.vitals.invulnLeft = 0; const h0 = s.vitals.hearts;
    s.applyHit({ x: s.keeper.pos.x - 30, y: s.keeper.pos.y, def: { id: 'frog', behaviorParams: {} } }, { target: 'player', damage: 999, sourceDamage: 0 });
    await wait(2200); const c = s.sources.central.pos;
    return { hearts: [h0, s.vitals.hearts], hp: s.vitals.hp, toCentral: Math.round(Math.hypot(s.keeper.pos.x - c.x, s.keeper.pos.y - c.y)) }; })()`);
  record('C3 하트 남으면 중앙 곁에서 다시', down.hearts[1] === down.hearts[0] - 1 && down.toCentral < 260 && down.hp > 0, down);

  // E5 패시브를 맞혀도 점수·아이템 이득 없음
  const passive = await page.evaluate(`(async () => { ${wait} const s = ${SC}; ${place} await wait(900);
    window.__allowSpawn = true; const owl = s.field.spawnAt('owl', s.keeper.pos.x + 110, s.keeper.pos.y + 10); window.__allowSpawn = false; if (owl) owl.__keep = true; await wait(100);
    const score0 = s.score.total, items0 = s.items.ground.length, slots0 = JSON.stringify(s.items.inventory.slots); const r0 = window.__ev.returned.length; const gains = []; const off = window.__bus.on('score:change', (e) => gains.push(e.gained));
    window.__bus.emit('input:fire', { angle: 0, power: 1 }); await wait(900);
    off(); return { score: [score0, s.score.total], gains, returned: window.__ev.returned.slice(r0), ground: [items0, s.items.ground.length], slotsSame: JSON.stringify(s.items.inventory.slots) === slots0, owlUpset: owl ? !!(owl.upset || owl.angry || owl.mood === 'angry') : null }; })()`);
  record('E5 패시브를 맞혀도 이득 없음', passive.score[0] === passive.score[1] && passive.ground[1] <= passive.ground[0] && passive.slotsSame, passive);

  const errs = errorsOf(page);
  record('판 점검 중 콘솔 오류', errs.length === 0, errs.length ? errs.slice(0, 5) : '0');
  page.close();
}

// ── F: 한 판 끝까지 (밤 1 A1 · 밤 10 노월 — 토리·도토가 함께라 반드시 나옴, 동시에)
if (!skipLong) {
  const run = async (stage) => {
    const page = await openPage({ width: 960, height: 540, scale: 1 });
    await page.navigate(`${BASE}?autoplay=160&${stage}&lamp&skill=1`);
    await sleep(3500);
    await page.evaluate(`(async () => { const { bus } = await import('/src/core/events.ts'); window.__end = null; window.__kinds = [];
      bus.on('enemy:returned', (e) => window.__kinds.push(e.kind));
      bus.on('game:clear', (e) => (window.__end = e.result)); bus.on('game:over', (e) => (window.__end = e.result));
      // 노월 판(밤 10)은 실제 런처럼 ★9로 시작(&level=9 — 2026-11-24 다듬기 2차로 레벨이 느려져 ★1 시작이면 100초에 걸림), 중앙 광원·루미를 지켜 둔다 — 이 판은 '노월을 진정시키면 아침' 규칙만 본다
      if (${JSON.stringify(stage)}.includes('friends')) setInterval(() => { const s = window.__game?.scene.getScene('Play'); if (s?.sources) { s.sources.central.state.hp = s.sources.central.state.maxHp; s.vitals.invulnLeft = 9; }
        // 2026-11-24: 자동 플레이가 노월을 겨누는 정도가 판마다 달라 100초에 걸리기도 함 → 노월이 나오면 게임의 맞히기 처리(Hits.boss)로 0.3초마다 빛을 맞힘 — '진정하면 아침' 규칙만 본다
        if (s?.boss?.active && !s.boss.entering) s.hits.boss(900000); }, 300); })()`);
    const t0 = Date.now();
    let end = null;
    while (Date.now() - t0 < 150000 && !(end = await page.evaluate('window.__end'))) await sleep(2000);
    await sleep(2500);
    // 결과 화면에는 런 요약·한 밤 두 묶음이 있어 보이는 것만 읽는다
    const sheet = await page.evaluate(`(() => { const shown = (e) => !!e && e.closest('[hidden]') === null && e.getBoundingClientRect().width > 0; const q = (s) => [...document.querySelectorAll(s)].find(shown)?.textContent?.trim() ?? null;
      const rows = [...document.querySelectorAll('.result__row')].filter(shown).map((r) => [r.querySelector('dt')?.textContent, r.querySelector('dd')?.textContent]);
      return { score: q('.result__score'), rows }; })()`);
    const kinds = await page.evaluate('window.__kinds');
    const errs = errorsOf(page);
    page.close();
    return { stage, end, sheet, kinds, errs };
  };
  const [s1, s4] = await Promise.all([run(NIGHT1), run('night=10&friends&seed=7&level=9')]);
  const e1 = s1.end;
  record('F1 타이머대로 끝남(100초)', !!e1 && e1.reason === 'time' && Math.abs(e1.survivedSec - 100) < 1, e1 ? { reason: e1.reason, sec: e1.survivedSec, outcome: e1.outcome } : '끝나지 않음');
  record('F5 노월 진정 = 아침', !!s4.end && s4.end.reason === 'boss' && s4.end.bossCalmed, s4.end ? { reason: s4.end.reason, calmed: s4.end.bossCalmed, sec: s4.end.survivedSec } : '끝나지 않음');
  const fmt = (n) => Math.round(n).toLocaleString('ko-KR');
  const rowOf = (name) => s1.sheet.rows.find((r) => r[0] === name)?.[1];
  const sheetOk = !!e1 && s1.sheet.score === fmt(e1.score) && rowOf('최대 콤보') === `×${e1.maxCombo}` && (e1.mercy > 0 ? rowOf('자비') === `${e1.mercy}번` : true);
  record('F6 결과 화면 = 실제 점수·콤보·자비', sheetOk, { result: e1 && { score: e1.score, maxCombo: e1.maxCombo, mercy: e1.mercy }, sheet: s1.sheet });
  const lost = s1.kinds.filter((k) => k === 'lost').length;
  const hostile = s1.kinds.filter((k) => k === 'hostile').length;
  record('E1·E2 구출(잃어버린 주민)·돌려보냄(호스틸)', lost > 0 && hostile > 0, { rescued: lost, retreated: hostile });
  record('F 판 중 콘솔 오류', s1.errs.length + s4.errs.length === 0, [...s1.errs, ...s4.errs].slice(0, 5));
}

// ── I: 런 (2026-11-23 밤 나들이 v3, NIGHT_RUN.md) — 두 길 제목·별가루 잔액·준비물 효력·빛 레벨 리셋은 단위 테스트(nightRun·growth·shop·stardust)
{
  const waitFor = async (page, expr, ms = 20000) => {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      if (await page.evaluate(expr)) return true;
      await sleep(200);
    }
    return false;
  };
  const text = (page, sel) => page.evaluate(`(document.querySelector(${JSON.stringify(sel)})?.textContent ?? '').trim()`);
  const shown = (page, sel) => page.evaluate(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); return !!e && !e.closest('[hidden]') && e.getBoundingClientRect().width > 0; })()`);
  const click = (page, sel) => page.evaluate(`(document.querySelector(${JSON.stringify(sel)})?.click(), 1)`);

  // I1~I4 흐름: 밤 2(빛의 마을 끝) → 아침(새 지역 경계의 숲·저장 밤 3·하트 이어짐) → 새로고침 → 이어서 하기 (밤 3) → 밤 3 → 아침 → 집으로 → 결과 → 저장 지움
  const flow = await (async () => {
    const page = await openPage({ width: 960, height: 540, scale: 1 });
    const r = {};
    try {
      await page.navigate(`${BASE}?screen=home`);
      await sleep(800);
      // 첫 방문 프로필 창(2026-12-01)은 이미 마친 사용자로
      await page.evaluate(`localStorage.clear(); localStorage.setItem('ld.progress.v2', JSON.stringify({ tutorialDone: true, profileSet: true })); 1`);
      // 밤 2 정식 런을 아침 직전으로 (&preview=dawn — 서서 버팀)
      await page.navigate(`${BASE}?autoplay=9999&night=2&seed=7&idle&preview=dawn`);
      r.morning1 = await waitFor(page, `document.documentElement.dataset.screen === 'morning'`, 40000);
      await sleep(700);
      r.title1 = await text(page, '#morning-title');
      r.region = (await shown(page, '.morning__region')) ? await text(page, '.morning__region-title') : null;
      const save = await page.evaluate(`JSON.parse(localStorage.getItem('ld.run.v1') || 'null')`);
      r.saveNight = save?.night ?? null;
      r.saveHearts = save?.hearts ?? null;
      await page.navigate(BASE);
      await waitFor(page, `document.documentElement.dataset.screen === 'home'`);
      await sleep(1500);
      r.cont = (await shown(page, '.home__continue')) ? await text(page, '.home__continue') : null;
      await click(page, '.home__continue');
      r.night3 = await waitFor(page, `document.documentElement.dataset.screen === 'play'`, 10000);
      await sleep(1200);
      r.hud3 = await text(page, '.night-clock__label');
      r.hearts3 = await page.evaluate(`window.__game.scene.getScene('Play')?.vitals?.hearts ?? null`);
      // 밤 3을 아침으로: 시계를 끝 가까이 (루미는 무적)
      await page.evaluate(`(() => { const s = window.__game.scene.getScene('Play'); s.vitals.invulnLeft = 9999; s.clock.t = s.stageDef.durationSec - 1; return 1; })()`);
      r.morning2 = await waitFor(page, `document.documentElement.dataset.screen === 'morning'`, 15000);
      await sleep(600);
      // 구조 보강(2026-11-24): 아침 '지금 길' 한 줄 · 다음 밤 미리 보기 · 집으로 귀가 보너스
      r.pathNow = await text(page, '.morning__path-now');
      r.preview = await page.evaluate(`(document.querySelector('.morning__preview')?.textContent ?? '').trim()`);
      r.homeBtn = await text(page, '.morning__home');
      r.dustBefore = await page.evaluate(`JSON.parse(localStorage.getItem('ld.progress.v2') || '{}').dust ?? 0`);
      await click(page, '.morning__home');
      await sleep(900);
      r.result = await text(page, '#result-title');
      r.homeLine = await page.evaluate(`(document.querySelector('.result__home')?.textContent ?? '').trim()`);
      r.dustAfter = await page.evaluate(`JSON.parse(localStorage.getItem('ld.progress.v2') || '{}').dust ?? 0`);
      r.saveCleared = (await page.evaluate(`localStorage.getItem('ld.run.v1')`)) === null;
      r.errs = errorsOf(page).slice(0, 3);
    } finally {
      page.close();
    }
    return r;
  })();
  record('I1 아침 화면 흐름(밤 → 아침 → 다음 밤 → 집으로 → 결과)', flow.morning1 && flow.title1 === '밤 2가 밝았어요' && flow.night3 && flow.hud3 === '밤 3' && flow.morning2 && flow.result === '오늘 밤들은 여기까지', flow);
  record('I2 하트가 밤 사이에 이어짐', flow.saveHearts !== null && flow.hearts3 === flow.saveHearts, { saved: flow.saveHearts, night3: flow.hearts3 });
  record('I3 저장·이어서 하기 (런이 끝나면 지움)', flow.saveNight === 3 && flow.cont === '이어서 하기 (밤 3)' && flow.saveCleared, { saveNight: flow.saveNight, cont: flow.cont, cleared: flow.saveCleared });
  record('I4 새 지역(구간에 처음 닿는 아침)', flow.region === '경계의 숲을 발견했어요', flow.region);
  {
    const m = /^무사히 돌아왔어요 · 별가루 \+(\d+)$/.exec(flow.homeLine ?? '');
    record('I12 집으로 = 별가루 +20%(올림·최소 1)·버튼 문구·결과 한 줄(2026-11-24 구조 보강 ①)', !!m && flow.homeBtn === '집으로 (별가루 +20%)' && flow.dustAfter - flow.dustBefore === Number(m?.[1]) && Number(m?.[1]) >= 1, { homeBtn: flow.homeBtn, homeLine: flow.homeLine, dust: [flow.dustBefore, flow.dustAfter] });
    record('I14 아침 다음 밤 미리 보기(2026-11-24 구조 보강 ①)', /^다음 밤: .+ · 등불 \d+ · (적이 조금 더 거세요|오늘과 비슷해요)$/.test(flow.preview ?? ''), flow.preview);
  }
  record('I13 아침 \'지금 길\' 한 줄(2026-11-24 구조 보강 ②)', /^지금 길: (지키는 길 — 조용한 밤|넓히는 길 — 어둠이 거세져요|사이 — 아직 정하지 않았어요)$/.test(flow.pathNow ?? ''), flow.pathNow);

  // I5·I6 행렬: 밤 2, 28초에 등장 — 피해 0, 세 번 맞히면 돌려보냄(150×)
  const parade = await (async () => {
    const page = await openPage({ width: 960, height: 540, scale: 1 });
    const S = SC;
    const ev = (js) => page.evaluate(`(() => { const s = ${S}; ${js} })()`);
    const r = {};
    try {
      await page.navigate(`${BASE}?autoplay=9999&night=2&map=A1&seed=7&idle`);
      await waitFor(page, `!!${S}?.clock`, 25000);
      await sleep(1200);
      await ev(`window.__hurtBy = []; const orig = s.applyHit.bind(s); s.applyHit = (e, hit) => { if (hit.target === 'player') window.__hurtBy.push(e.def.kind); orig(e, hit); }; s.vitals.invulnLeft = 9999; s.clock.t = 26; return 1;`);
      r.appeared = await waitFor(page, `${S}.field.enemies.some((e) => e.def.kind === 'passive')`, 8000);
      await sleep(1500);
      const before = await ev('return s.score.total;');
      for (let k = 0; k < 3; k++) {
        await ev(`const t = s.field.enemies.find((e) => e.def.kind === 'passive' && e.targetable && !e.leaving && (window.__t === undefined || e.uid === window.__t)); if (!t) return 0; window.__t = t.uid;
          s.keeper.pos.x = t.x - 120; s.keeper.pos.y = t.y; s.keeper.moveTo(t.x - 120, t.y, { x: 0, y: 0 }, 0); s.light.cooldownLeft = 0; s.fire(0, 200); return 1;`);
        await sleep(700);
      }
      r.banish = await ev('return s.rules.banishCount;');
      r.gained = (await ev('return s.score.total;')) - before;
      // 패시브 곁에 10초 서 있기(피해가 있는지)
      await ev(`const t = s.field.enemies.find((e) => e.def.kind === 'passive' && e.targetable); if (t) { s.keeper.pos.x = t.x; s.keeper.pos.y = t.y + 40; } return 1;`);
      await sleep(4000);
      r.hurtBy = await page.evaluate('window.__hurtBy');
      r.errs = errorsOf(page).slice(0, 3);
    } finally {
      page.close();
    }
    return r;
  })();
  record('I5 행렬이 준 피해 0', parade.appeared && !parade.hurtBy.includes('passive'), { appeared: parade.appeared, hurtBy: parade.hurtBy });
  record('I6 세 번 맞히면 돌려보냄(150 × 배율)', parade.banish >= 1 && parade.gained >= 150 * parade.banish, { banish: parade.banish, gained: parade.gained });

  // I7 맵 3장 검사 (npm run check:maps)
  const mc = spawnSync(process.execPath, ['scripts/map-check.mjs'], { encoding: 'utf8' });
  record('I7 격자 맵 검사 통과', mc.status === 0, (mc.stdout + mc.stderr).trim().split('\n').slice(-4).join(' / '));

  // I8 빛 차단 (B1: 집 너머 막힘 · 풀숲 너머·광장은 안 막힘)
  {
    const page = await openPage({ width: 960, height: 540, scale: 1 });
    await page.navigate(`${BASE}?autoplay=9999&night=4&map=B1&seed=5&idle`);
    await waitFor(page, `!!${SC}?.grid`, 25000);
    const blk = await page.evaluate(`(() => { const g = ${SC}.grid; return { house: g.blocked({ x: 2500, y: 912 }, { x: 2950, y: 912 }), bush: g.blocked({ x: 2300, y: 1680 }, { x: 2600, y: 1680 }), plaza: g.blocked({ x: 1600, y: 1030 }, { x: 1600, y: 700 }) }; })()`);
    record('I8 빛 차단(집 너머 막힘 · 풀숲 너머 맞음)', blk.house && !blk.bush && !blk.plaza, blk);
    page.close();
  }

  // I9 구출 천장(밤 3 토리) · I10 노월 두 모습 — 빨리 감기 자동 런
  const rescue = await (async () => {
    const page = await openPage({ width: 960, height: 540, scale: 1 });
    const r = {};
    try {
      await page.navigate(`${BASE}?autoplay=run&night=3&seed=5&skill=1&speed=4&cap=3`);
      await waitFor(page, `!!${SC}?.clock`, 25000);
      r.seenAt = null;
      const end = Date.now() + 40000;
      while (Date.now() < end && r.seenAt === null) {
        r.seenAt = await page.evaluate(`(() => { const s = ${SC}; return s?.field?.enemies?.some((e) => e.def.friend) ? Math.round(s.clock.t) : null; })()`);
        await sleep(150);
      }
      await waitFor(page, 'window.__runLog?.done === true', 90000);
      r.night = await page.evaluate('window.__runLog?.nights?.[0] ?? null');
    } finally {
      page.close();
    }
    return r;
  })();
  record('I9 구출 천장(밤 3에 토리가 진행 30%에 나오고 되찾음)', rescue.seenAt !== null && Math.abs(rescue.seenAt - 30) <= 3 && !!rescue.night?.friends?.includes('tori'), { seenAt: rescue.seenAt, friends: rescue.night?.friends, outcome: rescue.night?.outcome });
  const forms = await Promise.all(
    [
      ['banish=3', 'angry', 250],
      ['mercy=3', 'calm', 150],
    ].map(async ([q, form, hp]) => {
      const page = await openPage({ width: 960, height: 540, scale: 1 });
      try {
        await page.navigate(`${BASE}?autoplay=9999&night=10&friends&${q}&seed=11&idle`);
        await waitFor(page, `${SC}?.boss?.active === true`, 30000);
        await sleep(1500);
        const got = await page.evaluate(`(() => { const b = ${SC}.boss; const bar = document.querySelector('.boss-bar'); return { form: b.form, hp: b.maxHp, tex: b.sprite?.list[1]?.texture?.key, bar: bar?.dataset.form }; })()`);
        return { want: form, ok: got.form === form && got.hp === hp && got.bar === form && got.tex === (form === 'angry' ? 'witch-angry' : 'witch'), ...got };
      } finally {
        page.close();
      }
    }),
  );
  record('I10 노월 두 모습(넓히는 길 = 분노한 노월)', forms.every((f) => f.ok), forms);
  // I11 중앙 광원이 꺼지면 하트 하나 (2026-11-24 → 2026-12-01 라이언: 루미와 같은 규칙, 한 밤 한 번 제한 없음):
  //     하트 3 → 꺼짐 → 2(HP 40%·토스트) → 꺼짐 → 1(다시 40%) → 꺼짐 → 0 = 그 밤 끝(central)
  const revive = await (async () => {
    const page = await openPage({ width: 960, height: 540, scale: 1 });
    try {
      await page.navigate(`${BASE}?autoplay=9999&night=4&map=A1&seed=5&idle`);
      await waitFor(page, `!!${SC}?.sources && ${SC}.clock?.t > 0.5`, 25000);
      await sleep(300);
      await page.evaluate(`(async () => { const { bus } = await import('/src/core/events.ts'); window.__rv = { revived: [], over: null, toasts: [] };
        bus.on('central:revived', (e) => window.__rv.revived.push(e.hearts)); bus.on('game:over', (e) => (window.__rv.over = e.result.reason));
        new MutationObserver(() => { const t = document.querySelector('.toast')?.textContent?.trim(); if (t && !window.__rv.toasts.includes(t)) window.__rv.toasts.push(t); }).observe(document.body, { subtree: true, childList: true, characterData: true }); })()`);
      const h0 = await page.evaluate(`${SC}.vitals.hearts`);
      await page.evaluate(`${SC}.sources.damage('central', 999, 'bat', false), 1`);
      await sleep(700);
      const first = await page.evaluate(`(() => { const s = ${SC}; const c = s.sources.central.state; return { hp: Math.round(c.hp), out: c.out, hearts: s.vitals.hearts, revived: window.__rv.revived.length, toast: window.__rv.toasts.some((t) => t.includes('하트 하나로 광원을 다시 밝혔어요')) }; })()`);
      await sleep(2800); // 무적 2.5초가 지나고
      await page.evaluate(`${SC}.sources.damage('central', 999, 'bat', false), 1`);
      await sleep(700);
      const second = await page.evaluate(`(() => { const s = ${SC}; const c = s.sources.central.state; return { hp: Math.round(c.hp), out: c.out, hearts: s.vitals.hearts, revived: window.__rv.revived.length }; })()`);
      await sleep(2800);
      await page.evaluate(`${SC}.sources.damage('central', 999, 'bat', false), 1`);
      // 오늘은 여기까지 연출(OVER_SEC 1.5초) 뒤에 game:over — 넉넉히 기다림
      await waitFor(page, 'window.__rv?.over != null', 6000);
      const third = await page.evaluate(`({ over: window.__rv.over, revived: window.__rv.revived.length, hearts: ${SC}.vitals.hearts })`);
      return { h0, first, second, third, errs: errorsOf(page) };
    } finally {
      page.close();
    }
  })();
  record(
    'I11 중앙 광원이 꺼지면 하트 하나(3 → 2 → 1 되살림, 한 밤 두 번 · 마지막 하트 → 그 밤 끝 central)',
    revive.h0 === 3 && revive.first.hp === 40 && !revive.first.out && revive.first.hearts === 2 && revive.first.revived === 1 && revive.first.toast &&
      revive.second.hp === 40 && !revive.second.out && revive.second.hearts === 1 && revive.second.revived === 2 &&
      revive.third.over === 'central' && revive.third.revived === 2 && revive.third.hearts === 0 && revive.errs.length === 0,
    revive,
  );
  // I15 적 빛 게이지 · I16 위험 링 (2026-11-24 15:03 기획 세션, 라이언 확정): 게임의 맞히기 처리로 빛을 맞혀 봄
  const gauge = await (async () => {
    const page = await openPage({ width: 960, height: 540, scale: 1 });
    try {
      await page.navigate(`${BASE}?autoplay=9999&night=3&map=A1&seed=11&idle`);
      await waitFor(page, `!!${SC}?.field && !!${SC}.vitals`, 25000);
      await sleep(1500);
      const prep = `(() => { const s = ${SC}; for (const e of [...s.field.active]) e.destroy(); s.field.prune(); s.vitals.invulnLeft = 9999; window.__g = {}; const k = s.keeper.pos;
        for (const [id, dx, dy] of [['werewolf', 150, 0], ['tori-lost', -150, 0], ['owl', 0, 150], ['bat', 0, -150]]) window.__g[id] = s.field.spawnAt(id, k.x + dx, k.y + dy); return 1; })()`;
      await page.evaluate(prep);
      await sleep(300);
      await page.evaluate(`(() => { const s = ${SC}; for (const id of ['werewolf', 'tori-lost', 'owl', 'bat']) s.hits.enemy(window.__g[id]); return 1; })()`);
      await sleep(300);
      const look = (id) => `(() => { const e = window.__g['${id}']; const g = e.gauge; return { hp: e.hp, max: e.def.hp, has: !!g, visible: !!g && g.visible, fill: g ? +g.shownFill.toFixed(3) : null, belowFeet: !!g && g.bg.y > e.y }; })()`;
      const shown = {};
      for (const id of ['werewolf', 'tori-lost', 'owl', 'bat']) shown[id] = await page.evaluate(look(id));
      await sleep(1500);
      const gone = await page.evaluate(`!!window.__g.werewolf.gauge?.visible`);
      // 위험 링: 하트 1 + HP 40% → 켜짐, HP 60% → 꺼짐, 다시 40% + 무적 → 꺼짐
      await page.evaluate(`(() => { const v = ${SC}.vitals; v.invulnLeft = 0; v.hearts = 1; v.hp = v.maxHp * 0.4; return 1; })()`);
      await sleep(800);
      const ringOn = await page.evaluate(`${SC}.dangerRing.shown`);
      await page.evaluate(`(() => { const v = ${SC}.vitals; v.hp = v.maxHp * 0.6; return 1; })()`);
      await sleep(500);
      const ringAbove = await page.evaluate(`${SC}.dangerRing.shown`);
      await page.evaluate(`(() => { const v = ${SC}.vitals; v.hp = v.maxHp * 0.4; v.invulnLeft = 2; return 1; })()`);
      await sleep(500);
      const ringInvuln = await page.evaluate(`${SC}.dangerRing.shown`);
      return { shown, gone, ring: { on: ringOn, above50: ringAbove, invuln: ringInvuln }, errs: errorsOf(page) };
    } finally {
      page.close();
    }
  })();
  {
    const w = gauge.shown.werewolf, t = gauge.shown['tori-lost'], o = gauge.shown.owl, b = gauge.shown.bat;
    record(
      'I15 적 빛 게이지(호스틸·잃어버린 주민만 · HP가 남을 때 발밑에 1 − HP/max로 차오름 · 1.5초 안에 사라짐 · 패시브·HP 0은 없음)',
      w.visible && w.belowFeet && Math.abs(w.fill - (1 - w.hp / w.max)) < 1e-3 && t.visible && t.fill > 0 && !o.has && !b.visible && b.hp <= 0 && !gauge.gone && gauge.errs.length === 0,
      gauge.shown,
    );
    record('I16 마지막 하트 위험 링(하트 1 + HP ≤ 50%에서만 · 무적 중 끔)', gauge.ring.on && !gauge.ring.above50 && !gauge.ring.invuln && gauge.errs.length === 0, gauge.ring);
  }
  // I17 꾸미기 탭 6칸 · I18 달·씨앗 잠김 → 친구를 되찾으면 열림 (2026-11-24 15:58 상점 채우기)
  const decor = await (async () => {
    const read = async (friends) => {
      const page = await openPage({ width: 390, height: 844, scale: 1, phone: true });
      try {
        await page.navigate(`${BASE}?screen=home`);
        await sleep(1200);
        await page.evaluate(`localStorage.clear(); localStorage.setItem('ld.progress.v2', JSON.stringify({ tutorialDone: true, dust: 50, friends: ${JSON.stringify(friends)} })); 1`);
        await page.navigate(`${BASE}?screen=shop`);
        await sleep(2200);
        await page.evaluate(`([...document.querySelectorAll('.screen--shop .tab')].find((b) => b.textContent.trim() === '꾸미기')?.click(), 1)`);
        await sleep(400);
        const out = await page.evaluate(`({ tabs: [...document.querySelectorAll('.screen--shop .tab')].map((b) => b.textContent.trim()), groups: [...document.querySelectorAll('.shop__group-title')].map((e) => e.textContent.trim()), cards: [...document.querySelectorAll('.shop-card--decor')].map((c) => [c.querySelector('strong').textContent, c.querySelector('.shop-card__tag').textContent.replace(/\\s+/g, ' ').trim()]) })`);
        return { ...out, errs: errorsOf(page) };
      } finally {
        page.close();
      }
    };
    return { none: await read([]), tori: await read(['tori']) };
  })();
  {
    const tag = (r, name) => r.cards.find((c) => c[0] === name)?.[1];
    record(
      'I17 꾸미기 탭 6칸(빛 모양 3 · 걸음 빛 3, 첫 칸 기본 쓰는 중) — 옛 스킨 탭',
      decor.none.tabs.join('/') === '빛 색/꾸미기' && decor.none.groups.join('/') === '빛 모양/걸음 빛' && decor.none.cards.map((c) => c[0]).join('/') === '별/달/씨앗/없음/반딧불 가루/별가루 흔적' && tag(decor.none, '별') === '쓰는 중' && tag(decor.none, '없음') === '쓰는 중' && decor.none.errs.length === 0,
      decor.none,
    );
    record(
      'I18 달·씨앗 잠김("토리와 함께한 뒤") → 토리를 되찾으면 달만 "사기 ✦20"',
      tag(decor.none, '달') === '토리와 함께한 뒤' && tag(decor.none, '씨앗') === '도토와 함께한 뒤' && /^사기 ?20$/.test(tag(decor.tori, '달') ?? '') && tag(decor.tori, '씨앗') === '도토와 함께한 뒤' && decor.tori.errs.length === 0,
      { none: decor.none.cards.slice(0, 3), tori: decor.tori.cards.slice(0, 3) },
    );
  }
  // I19 판 중 뒤로 (2026-11-30 라이언 — 모든 판·기기·화면 모드 같게): 한 번 = 멈추고 '잠시 쉬어요'만(12-01 — 설정창이 함께 떠 가리던 것 고침), 한 번 더 = 홈 화면.
  //     '잠시 쉬어요'의 설정 버튼으로 연 설정창 위에서 뒤로 = 홈(11-30 라이언 — 설정창이 떠 있어도 홈으로).
  //     뒤로 = 양옆 당기기 · 시스템 뒤로 · ESC · Backspace · 전체 화면이 저절로 풀림(ui:back). 메뉴에서 당기기 = 뒤로(상점 → 홈)
  const edge = await (async () => {
    const page = await openPage({ width: 390, height: 844, scale: 1, phone: true });
    const touch = (type, x, y) => page.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    const pull = async (fromLeft, y) => {
      const x0 = fromLeft ? 6 : 384;
      await touch('touchStart', x0, y);
      for (let k = 1; k <= 8; k++) {
        await touch('touchMove', x0 + (fromLeft ? 1 : -1) * 14 * k, y);
        await sleep(25);
      }
      await touch('touchEnd');
      await sleep(600);
    };
    const tap = async (re) => {
      const p = await page.evaluate(`(() => { const b = [...document.querySelectorAll('button')].find((x) => ${re}.test(x.textContent) && x.getBoundingClientRect().width > 0); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
      if (!p) return;
      await touch('touchStart', p.x, p.y);
      await touch('touchEnd');
      await sleep(900);
    };
    const key = async (k, code, vk) => {
      await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk });
      await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk });
      await sleep(700);
    };
    const state = () => page.evaluate(`({ paused: !!${SC}?.paused, settings: !document.querySelector('.sheet--settings').hidden, pause: !document.querySelector('.sheet--pause').hidden, screen: document.documentElement.dataset.screen })`);
    // 판에 들어가 한 번 눌러 둔다(첫 입력 뒤에 기록이 쌓임 — 그래야 시스템 뒤로가기가 사이트를 나가지 않음)
    const intoPlay = async () => {
      await page.navigate(`${BASE}?autoplay=9999&${NIGHT1}&idle`);
      await waitFor(page, `!!${SC}?.clock && ${SC}.clock.t > 1`, 25000);
      await sleep(500);
      await touch('touchStart', 195, 300);
      await touch('touchEnd');
      await sleep(700);
    };
    try {
      await page.navigate(`${BASE}?screen=home`);
      await sleep(1200);
      // 첫 방문 프로필 창(2026-12-01)은 이미 마친 사용자로 — 창이 홈을 덮으면 '상점'을 누를 수 없다
      await page.evaluate(`localStorage.setItem('ld.progress.v2', JSON.stringify({ tutorialDone: true, profileSet: true })); 1`);
      await page.navigate(BASE);
      // 2026-11-25: 느린 렌더러(WARP)에선 홈이 늦게 떠 고정 대기로는 '상점'을 놓쳤다 → 홈 버튼이 보일 때까지
      // 2026-11-30: 로딩 화면 최소 1.8초(빛 숨쉬기) — 홈이 먼저 그려져도 로딩 화면이 덮고 있는 동안은 누름이 닿지 않는다 → 로딩 화면이 걷힌 뒤에
      await waitFor(page, `document.documentElement.dataset.screen === 'home' && [...document.querySelectorAll('button')].some((b) => /상점/.test(b.textContent) && b.getBoundingClientRect().width > 0) && (!document.getElementById('splash') || document.getElementById('splash').classList.contains('is-done'))`, 20000);
      await sleep(800);
      await tap('/상점/');
      const before = await page.evaluate(`document.documentElement.dataset.screen`);
      await pull(true, 380);
      const after = await page.evaluate(`document.documentElement.dataset.screen`);
      // 양옆 당기기
      await intoPlay();
      await pull(false, 360);
      const pull1 = await state(); // 멈추고 잠시 쉬어요
      await pull(true, 360);
      const pull2 = await state(); // 홈
      // 시스템 뒤로
      await intoPlay();
      await page.evaluate('history.back(), 1');
      await sleep(700);
      const sys1 = await state();
      await page.evaluate('history.back(), 1');
      await sleep(900);
      const sys2 = await state();
      // ESC → Backspace
      await intoPlay();
      await key('Escape', 'Escape', 27);
      const esc1 = await state();
      await key('Backspace', 'Backspace', 8);
      const esc2 = await state();
      // 전체 화면이 저절로 풀림(모바일 크롬 옆 밀기·PC Esc = ui:back) 두 번
      await intoPlay();
      await page.evaluate(`(async () => { const { bus } = await import('/src/core/events.ts'); bus.emit('ui:back'); return 1; })()`);
      await sleep(600);
      const fs1 = await state();
      await page.evaluate(`(async () => { const { bus } = await import('/src/core/events.ts'); bus.emit('ui:back'); return 1; })()`);
      await sleep(900);
      const fs2 = await state();
      // 잠시 쉬어요의 설정 버튼(직접 누름) → 설정창이 그 위에 → 뒤로 = 홈
      await intoPlay();
      await key('Escape', 'Escape', 27);
      await tap('/설정/');
      const set1 = await state();
      await pull(true, 360);
      const set2 = await state();
      return { before, after, pull1, pull2, sys1, sys2, esc1, esc2, fs1, fs2, set1, set2, errs: errorsOf(page) };
    } finally {
      page.close();
    }
  })();
  const first = (x) => x.paused && x.pause && !x.settings && x.screen === 'play';
  const home = (x) => x.screen === 'home' && !x.settings;
  record(
    'I19 판 중 뒤로(한 번 = 멈추고 「잠시 쉬어요」만, 설정창은 안 뜸 · 한 번 더 = 홈 — 양옆 당기기·시스템 뒤로·ESC→Backspace·전체 화면 풀림 모두 같게) · 메뉴 당기기 = 뒤로(상점 → 홈)',
    edge.before === 'shop' && edge.after === 'home' &&
      first(edge.pull1) && home(edge.pull2) && first(edge.sys1) && home(edge.sys2) && first(edge.esc1) && home(edge.esc2) && first(edge.fs1) && home(edge.fs2) &&
      edge.set1.paused && edge.set1.settings && home(edge.set2) &&
      edge.errs.length === 0,
    edge,
  );
  // I20 빛 층 GPU 버퍼 (2026-11-25): 가벼운 모드 = 화면 절반 크기 버퍼를 2배로 올림, 판 중 세로 → 가로로 돌려도 버퍼가 새 화면 크기
  //     (Phaser 3.90 DynamicTexture는 resize()가 버퍼를 바꾸지 않아 회전 뒤 빛 층이 깨졌었다 → 크기가 바뀌면 새로 만듦)
  const lit = await (async () => {
    const page = await openPage({ width: 390, height: 844, scale: 1, phone: true });
    const rtOf = `(() => { const rt = ${SC}.stage.litTexture; return rt ? [rt.width, rt.height, rt.scaleX, rt.texture.renderTarget.width, rt.texture.renderTarget.height] : null; })()`;
    try {
      await page.navigate(`${BASE}?autoplay=9999&${NIGHT1}&idle&lite`);
      await waitFor(page, `!!${SC}?.clock && ${SC}.clock.t > 1.5`, 25000);
      await sleep(500);
      const game0 = await page.evaluate(`[window.__game.scale.width, window.__game.scale.height]`);
      const portrait = await page.evaluate(rtOf);
      await page.send('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 1, mobile: true, screenOrientation: { type: 'landscapePrimary', angle: 90 } });
      await sleep(1500);
      if (await page.evaluate(`!!${SC}.paused`)) await page.evaluate(`(async () => { const { bus } = await import('/src/core/events.ts'); bus.emit('ui:pause-toggle'); return 1; })()`);
      await sleep(800);
      const game1 = await page.evaluate(`[window.__game.scale.width, window.__game.scale.height]`);
      const landscape = await page.evaluate(rtOf);
      return { game0, portrait, game1, landscape, errs: errorsOf(page) };
    } finally {
      page.close();
    }
  })();
  const half = (g, r) => !!r && r[0] === Math.ceil(g[0] / 2) + (Math.ceil(g[0] / 2) % 2) && r[1] === Math.ceil(g[1] / 2) + (Math.ceil(g[1] / 2) % 2) && r[2] === 2 && r[3] === r[0] && r[4] === r[1];
  record(
    'I20 가벼운 모드 빛 층 = 절반 크기 버퍼 × 2 · 판 중 세로 → 가로 뒤에도 버퍼가 새 화면 크기(회전 뒤 빛 층 깨짐 방지)',
    half(lit.game0, lit.portrait) && half(lit.game1, lit.landscape) && lit.game0[0] !== lit.game1[0] && lit.errs.length === 0,
    lit,
  );
  // I21 하이라이트 컷 (2026-11-27 기획 세션·라이언 확정): 초상 배너 5(첫 행렬은 처음 한 번 · 토리 · 도토 · 노월 · 작은 화해 — 줄 세워 하나씩, 토스트는 비킴)
  //     + 그림 컷(정식 런의 밤 끝 → 런 흐름 → 아침 직전 cut-tori, 2초 전엔 안 넘어감, 한 번 본 것은 seenCuts)
  const hl = await (async () => {
    const page = await openPage({ width: 390, height: 844, scale: 1, phone: true });
    const st = `JSON.stringify({ pline: (() => { const p = document.querySelector('.pline'); return p && !p.hidden ? { id: p.dataset.id, drawn: p.querySelector('canvas')?.dataset.drawn === '1', toast: getComputedStyle(document.querySelector('.toast')).transform !== 'none' } : null; })(), cut: (() => { const c = document.querySelector('.hcut'); return c && !c.hidden ? c.dataset.id : null; })(), screen: document.documentElement.dataset.screen, seen: JSON.parse(localStorage.getItem('ld.progress.v2') || '{}').seenCuts ?? [] })`;
    const emit = (code) => page.evaluate(`(async () => { const { bus } = await import('/src/core/events.ts'); ${code}; return 1; })()`);
    try {
      await page.navigate(`${BASE}?autoplay=9999&night=3&seed=5&idle`);
      await waitFor(page, `!!${SC}?.clock && ${SC}.clock.t > 1.5`, 25000);
      await page.evaluate(`(async () => { const { Progress } = await import('/src/core/Progress.ts'); Progress.reset(); Progress.markTutorial(); window.__pl = []; setInterval(() => { const id = document.querySelector('.pline:not([hidden])')?.dataset.id; if (id && window.__pl[window.__pl.length - 1] !== id) window.__pl.push(id); }, 80); return 1; })()`);
      await emit(`bus.emit('parade:enter', { enemyId: 'owl', group: 0 })`);
      await sleep(600);
      const first = JSON.parse(await page.evaluate(st));
      await sleep(3600);
      await emit(`bus.emit('parade:enter', { enemyId: 'moth', group: 1 })`);
      await sleep(500);
      const again = JSON.parse(await page.evaluate(st)).pline;
      await emit(`bus.emit('friend:rescued', { characterId: 'tori' }); bus.emit('friend:rescued', { characterId: 'doto' }); bus.emit('witch:spawn', { form: 'angry' }); bus.emit('mercy:gain', { enemyId: 'moth', x: 0, y: 0, score: 300 }); bus.emit('run:event', { kind: 'gift', x: 0, y: 0 })`);
      await sleep(14500);
      const order = await page.evaluate('window.__pl');
      await emit(`bus.emit('game:clear', { result: { outcome: 'complete', reason: 'time', stageId: 'night', score: 5000, survivedSec: 100, rescued: 3, retreated: 9, stationsLit: 3, stationsTotal: 3, heartsLeft: 3, maxCombo: 9, characterId: 'lumi', seed: 5, continued: false, mercy: 1, itemsUsed: 0, bossCalmed: false, night: 3, mapId: 'B1', friends: ['tori'], witch: false, banish: 0, dust: 4, xp: 10, level: 3 } })`);
      await sleep(900);
      const cut = JSON.parse(await page.evaluate(st));
      await page.evaluate(`document.querySelector('.hcut')?.click()`);
      await sleep(400);
      const early = JSON.parse(await page.evaluate(st)).cut;
      await sleep(1500);
      await page.evaluate(`document.querySelector('.hcut')?.click()`);
      await sleep(700);
      const after = JSON.parse(await page.evaluate(st));
      return { first, again, order, cut, early, after, errs: errorsOf(page) };
    } finally {
      page.close();
    }
  })();
  record(
    'I21 하이라이트 컷(2026-11-27) — 초상 배너 5(첫 행렬 처음 한 번 · 토리 · 도토 · 노월 · 작은 화해, 줄 세워 하나씩, 토스트 비킴) · 그림 컷(아침 직전 · 2초 전엔 안 넘어감 · 한 번 본 것 기록)',
    hl.first.pline?.id === 'line-parade-first' && hl.first.pline.drawn && hl.first.pline.toast && hl.again === null &&
      ['line-tori', 'line-doto', 'line-witch', 'line-gift'].every((id, i) => hl.order[i + 1] === id) &&
      hl.cut.cut === 'cut-tori' && hl.cut.screen === 'morning' && hl.early === 'cut-tori' && hl.after.cut === null && hl.after.screen === 'morning' &&
      hl.after.seen.includes('cut-tori') && hl.after.seen.includes('line-parade-first') && hl.errs.length === 0,
    hl,
  );
  // I22 밤의 기억 앨범 (2026-11-27 16:33 라이언 확정): 지난 밤들 → '밤의 기억' 탭 10칸 · 본 컷만 열림 · 보기 열고 닫기 · 이야기를 건너뛰면 이야기 카드 6칸이 열림
  const album = await (async () => {
    const page = await openPage({ width: 390, height: 844, scale: 1, phone: true });
    const st = `JSON.stringify({ tab: document.querySelector('.tab[data-section="album"]')?.textContent, cards: document.querySelectorAll('.album-card').length, locked: [...document.querySelectorAll('.album-card.is-locked')].map((c) => c.dataset.id), viewer: (() => { const v = document.querySelector('.hcut--album'); return v && !v.hidden ? v.dataset.id : null; })() })`;
    try {
      await page.navigate(`${BASE}?screen=home`);
      await sleep(1000);
      await page.evaluate(`localStorage.setItem('ld.progress.v2', JSON.stringify({ tutorialDone: true, friends: [], bestNight: 0, bestScore: 0, dust: 0, discovered: [], cosmetics: [], seenCuts: ['cut-tori'] })); 1`);
      await page.navigate(`${BASE}?screen=ranking`);
      await waitFor(page, `document.documentElement.dataset.screen === 'ranking'`, 20000);
      await page.evaluate(`document.querySelector('.tab[data-section="album"]').click(); 1`);
      await sleep(400);
      // 튜토리얼을 마친 옛 저장(storySeen 없음) → 이야기 6칸 + 토리 컷 = 7/10
      const before = JSON.parse(await page.evaluate(st));
      await page.evaluate(`document.querySelector('.album-card[data-id="cut-tori"]').click(); 1`);
      await sleep(500);
      const opened = JSON.parse(await page.evaluate(st)).viewer;
      await page.evaluate(`document.querySelector('.album-view__close').click(); 1`);
      await sleep(300);
      const closed = JSON.parse(await page.evaluate(st)).viewer;
      // 이야기를 건너뛰면 storySeen = true
      await page.evaluate(`localStorage.setItem('ld.progress.v2', JSON.stringify({ tutorialDone: false, friends: [], bestNight: 0, bestScore: 0, dust: 0, discovered: [], cosmetics: [], seenCuts: [] })); 1`);
      await page.navigate(`${BASE}?screen=ranking`);
      await waitFor(page, `document.documentElement.dataset.screen === 'ranking'`, 20000);
      const fresh = await page.evaluate(`(() => { document.querySelector('.tab[data-section="album"]').click(); return document.querySelector('.tab[data-section="album"]').textContent; })()`);
      await page.evaluate(`(async () => { const m = await import('/src/ui/Story.ts'); m.openStory(); await new Promise((r) => setTimeout(r, 300)); document.querySelector('.story__skip').click(); return 1; })()`);
      await sleep(400);
      const seen = await page.evaluate(`JSON.parse(localStorage.getItem('ld.progress.v2')).storySeen === true`);
      return { before, opened, closed, fresh, seen, errs: errorsOf(page) };
    } finally {
      page.close();
    }
  })();
  record(
    'I22 밤의 기억 앨범(2026-11-27) — 지난 밤들 둘째 탭 10칸 · 본 컷만 열림 · 보기 열고 닫기 · 이야기를 건너뛰면 이야기 카드가 열림',
    album.before.cards === 10 && album.before.tab === '밤의 기억 7/10' && album.before.locked.join(',') === 'cut-three,cut-nowol,cut-bright' &&
      album.opened === 'cut-tori' && album.closed === null && album.fresh === '밤의 기억 0/10' && album.seen && album.errs.length === 0,
    album,
  );
  // I23 글꼴 (2026-11-30 16:48 라이언 — 기획 1130-1650): 이야기·제목·대사 = 고운바탕 400, 버튼·숫자 = Pretendard, 732×300에서도 고운바탕 글 15px 이상
  const typo = await (async () => {
    const page = await openPage({ width: 732, height: 300, scale: 1, phone: true });
    const fam = (sel) => `(() => { const e = document.querySelector('${sel}'); if (!e) return null; const cs = getComputedStyle(e); return { family: cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(), weight: cs.fontWeight, size: parseFloat(cs.fontSize) }; })()`;
    try {
      await page.navigate(`${BASE}?screen=home`);
      await waitFor(page, `document.documentElement.dataset.screen === 'home'`, 20000);
      await sleep(1500);
      await page.evaluate(`(async () => { const m = await import('/src/ui/Story.ts'); m.openStory({}); return 1; })()`);
      await sleep(1200);
      const story = await page.evaluate(fam('.story__text p'));
      const button = await page.evaluate(fam('.story__next'));
      const loaded = await page.evaluate(`document.fonts.check('400 16px "Gowun Batang"', '숲 너머에 빛의 마을')`);
      await page.evaluate(`(async () => (await import('/src/ui/Story.ts')).closeStory())()`);
      return { story, button, loaded, errs: errorsOf(page) };
    } finally {
      page.close();
    }
  })();
  record(
    'I23 글꼴(2026-11-30) — 이야기·제목·대사 = 고운바탕 400, 버튼·숫자 = Pretendard, 732×300에서도 글 15px 이상',
    typo.story?.family === 'Gowun Batang' && typo.story.weight === '400' && typo.story.size >= 15 && /Pretendard/.test(typo.button?.family ?? '') && typo.loaded && typo.errs.length === 0,
    typo,
  );
  // I24 밤 시작 카드 (2026-12-01 라이언 — 기획 order-onboarding-tips §1): 정식 런 밤 1 = '밤 1' + 고정 팁 F1, 떠 있는 동안 밤 시계 0·판 멈춤,
  //     1.5초 뒤 저절로 닫히고 시계가 감 · 튜토리얼 = '처음 밤' + 무작위 팁(누르면 바로 닫힘)
  const card = await (async () => {
    const page = await openPage({ width: 390, height: 844, scale: 1, phone: true });
    const st = () => page.evaluate(`JSON.stringify({ open: !document.querySelector('.night-card').hidden && document.querySelector('.night-card').classList.contains('is-in'), title: document.querySelector('.night-card__title').textContent, tip: document.querySelector('.night-card__tip').textContent, held: !!${SC}?.held, t: Math.round((${SC}?.clock?.t ?? -1) * 100) / 100 })`).then(JSON.parse);
    try {
      await page.navigate(`${BASE}?screen=home`);
      await sleep(800);
      await page.evaluate(`localStorage.setItem('ld.progress.v2', JSON.stringify({ tutorialDone: true })); localStorage.removeItem('ld.run.v1'); 1`);
      await page.navigate(`${BASE}?screen=home`);
      await waitFor(page, `document.documentElement.dataset.screen === 'home'`, 20000);
      await page.evaluate(`(async () => { const { bus } = await import('/src/core/events.ts'); bus.emit('ui:start-run'); return 1; })()`);
      await waitFor(page, `!!document.querySelector('.night-card.is-in')`, 20000);
      const during = await st();
      await sleep(400);
      const still = await st();
      await waitFor(page, `document.querySelector('.night-card').hidden && ${SC}.clock.t > 0.3`, 5000);
      const after = await st();
      // 튜토리얼: '처음 밤', 누르면 바로 닫힘
      await page.evaluate(`(async () => { const m = await import('/src/ui/Story.ts'); m.startTutorial(); return 1; })()`);
      await sleep(600);
      await page.evaluate(`document.querySelector('.story__skip')?.click(), 1`);
      await waitFor(page, `!!document.querySelector('.night-card.is-in')`, 20000);
      const tut = await st();
      await page.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 195, y: 420 }] });
      await page.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await sleep(500);
      const tapped = await st();
      return { during, still, after, tut, tapped, errs: errorsOf(page) };
    } finally {
      page.close();
    }
  })();
  record(
    'I24 밤 시작 카드(2026-12-01) — 정식 밤 1 = 「밤 1」+ 고정 팁(등불), 떠 있는 동안 시계 0, 저절로 닫히면 시계가 감 · 튜토리얼 = 「처음 밤」, 누르면 닫힘',
    card.during.open && card.during.title === '밤 1' && card.during.tip.startsWith('등불을 켜야 중앙 빛이 차요') && card.during.held && card.still.t === 0 &&
      !card.after.open && !card.after.held && card.after.t > 0 &&
      card.tut.open && card.tut.title === '처음 밤' && !card.tapped.open && !card.tapped.held && card.errs.length === 0,
    card,
  );
  // I25 첫 방문 프로필 (2026-12-01 09:18 라이언 — 기획 order-first-visit-profile): 처음 온 사람 = 로딩 화면이 걷히면 홈 위에 첫 방문 창,
  //     게스트 동물 사진 ↔ 같은 동물 무작위 이름('{꾸밈말} {동물}'), 루미·이름 없는 등불지기 아님 · 좋아요 → 닫힘 · 다시 열어도 안 뜸
  const firstVisit = await (async () => {
    const page = await openPage({ width: 390, height: 844, scale: 1, phone: true });
    const st = () => page.evaluate(`JSON.stringify({ open: !document.querySelector('.sheet--first-profile').hidden, name: document.querySelector('.first-profile__name').value, face: document.querySelector('.first-profile__face img').getAttribute('src'), chip: document.querySelector('.profile__name').textContent })`).then(JSON.parse);
    try {
      await page.navigate(BASE);
      await sleep(300);
      await page.evaluate(`localStorage.clear(); 1`);
      await page.navigate(BASE);
      await waitFor(page, `!document.querySelector('.sheet--first-profile').hidden`, 20000);
      const first = await st();
      await page.evaluate(`[...document.querySelectorAll('.first-profile__actions button')].find((b) => b.textContent.includes('좋아요')).click(), 1`);
      await sleep(400);
      const closed = await st();
      await page.navigate(BASE);
      await waitFor(page, `document.documentElement.dataset.screen === 'home' && !document.getElementById('splash')`, 20000);
      await sleep(500);
      const again = await st();
      return { first, closed, again, errs: errorsOf(page) };
    } finally {
      page.close();
    }
  })();
  const GUEST = { raccoon: '너구리', fox: '여우', deer: '사슴', lion: '사자', sheep: '양', penguin: '펭귄', chick: '병아리', unicorn: '유니콘', giraffe: '기린', turtle: '거북' };
  const faceId = (firstVisit.first.face.match(/avatars\/(\w+)\.webp/) || [])[1];
  record(
    'I25 첫 방문 프로필(2026-12-01) — 처음 온 사람 = 첫 방문 창, 게스트 동물 사진 ↔ 같은 동물 무작위 이름(루미·이름 없는 등불지기 아님) · 좋아요 → 닫힘 · 다시 열어도 안 뜸',
    firstVisit.first.open && !!GUEST[faceId] && firstVisit.first.name.endsWith(' ' + GUEST[faceId]) && firstVisit.first.chip === firstVisit.first.name &&
      !firstVisit.closed.open && !firstVisit.again.open && firstVisit.again.chip === firstVisit.first.name && firstVisit.errs.length === 0,
    firstVisit,
  );
  // I26 쇼케이스 운영 흐름 (2026-12-01 10:50 라이언 — 기획 order-showcase-flow-export-qr): ?showcase=1 → 켜지고 주소에서 지움 · 홈 '{이름}로 계속해요' + '새 손님이에요'
  //     → 런 끝 '순위판에 올릴까요?' → 올리기 = 줄 + '오늘 1위 / 1명' + QR · 설정 운영자 칸 → ?showcase=0 → 보통 홈 · 운영자 칸 숨음 · 보통 런 끝은 묻지 않고 조용히 남김
  const showcase = await (async () => {
    const page = await openPage({ width: 390, height: 844, scale: 1, phone: true });
    const shownSel = (sel) => page.evaluate(`(() => { const e = document.querySelector('${sel}'); return !!e && !e.closest('[hidden]') && e.getBoundingClientRect().width > 0; })()`);
    const rows = () => page.evaluate(`JSON.parse(localStorage.getItem('ld.ranking.v5') || '[]').length`);
    const toEnd = async () => {
      await page.navigate(`${BASE}?autoplay=9999&night=2&seed=7&idle&preview=dawn`);
      await waitFor(page, `document.documentElement.dataset.screen === 'morning'`, 40000);
      await sleep(700);
      await page.evaluate(`document.querySelector('.morning__home').click(), 1`);
      await sleep(900);
    };
    const r = {};
    try {
      await page.navigate(BASE);
      await sleep(300);
      await page.evaluate(`localStorage.clear(); localStorage.setItem('ld.progress.v2', JSON.stringify({ tutorialDone: true, profileSet: true, avatar: { kind: 'preset', id: 'fox' } })); localStorage.setItem('ld.settings.v1', JSON.stringify({ nickname: '소풍가는 여우' })); 1`);
      await page.navigate(`${BASE}?showcase=1`);
      await waitFor(page, `document.documentElement.dataset.screen === 'home' && !document.getElementById('splash')`, 20000);
      await sleep(500);
      r.on = { search: await page.evaluate('location.search'), start: await text(page, '.home__start'), guest: await shownSel('.home__guest') };
      await toEnd();
      r.prompt = await shownSel('.sheet--record-prompt');
      await page.evaluate(`[...document.querySelectorAll('.record-prompt__actions button')].find((b) => b.textContent.includes('올리기')).click(), 1`);
      await sleep(500);
      r.rankLine = await text(page, '.result__rank-line');
      r.qr = await shownSel('.result__qr');
      r.rows = await rows();
      await page.evaluate(`document.querySelector('.result__rank-btn').click(), 1`);
      await sleep(800);
      r.rankTab = await text(page, '.rank-records .tab.is-on');
      // 같은 화면(새로고침 없이)에서 둘째·셋째 손님도 올리기가 남는다 (2026-12-01 점검 — 둘째부터 조용히 버려지던 것)
      for (const sc of [321, 654]) {
        await page.evaluate(`(async () => { const { bus } = await import('/src/core/events.ts'); bus.emit('run:end', { summary: { outcome: 'over', reason: 'hearts', night: 2, nights: 1, score: ${sc}, lastSurvivedSec: 10, stats: { rescued: 0, retreated: 0, stationsLit: 0, maxCombo: 0, survivedSec: 10, itemsUsed: 0 }, mercy: 0, banish: 0, dust: 0, path: 'mixed', characterId: 'lumi', seed: 1, level: 1, badges: [], calmed: false, completes: 0 }, best: false }); return 1; })()`);
        await sleep(400);
        await page.evaluate(`[...document.querySelectorAll('.record-prompt__actions button')].find((b) => b.textContent.includes('올리기'))?.click(), 1`);
        await sleep(400);
      }
      r.rowsAfterGuests = await rows();
      r.operator = await page.evaluate(`(async () => { const { bus } = await import('/src/core/events.ts'); bus.emit('ui:open-settings'); await new Promise((res) => setTimeout(res, 300)); const e = document.querySelector('.operator'); return !!e && !e.hidden; })()`);
      await page.navigate(`${BASE}?showcase=0`);
      await waitFor(page, `document.documentElement.dataset.screen === 'home' && !document.getElementById('splash')`, 20000);
      await sleep(500);
      r.off = { start: await text(page, '.home__start'), guest: await shownSel('.home__guest'), operator: await page.evaluate(`!document.querySelector('.operator').hidden`) };
      const before = await rows();
      await toEnd();
      r.normal = { prompt: await shownSel('.sheet--record-prompt'), added: (await rows()) - before, qr: await shownSel('.result__qr') };
      r.errs = errorsOf(page).slice(0, 3);
    } finally {
      page.close();
    }
    return r;
  })();
  record(
    'I26 쇼케이스 운영 흐름(2026-12-01) — ?showcase=1 켬(주소에서 지움) · 홈 두 버튼 · 런 끝 순위판에 올릴까요? → 오늘 1위 / 1명 + QR · 운영자 칸 · ?showcase=0 → 보통 홈 · 보통 런 끝은 조용히 남김',
    showcase.on.search === '' && showcase.on.start === '소풍가는 여우로 계속해요' && showcase.on.guest && showcase.prompt && showcase.rankLine === '오늘 1위 / 1명' && showcase.qr && showcase.rows === 1 &&
      showcase.rankTab === '오늘' && showcase.rowsAfterGuests === 3 && showcase.operator && showcase.off.start === '밤 나들이 시작' && !showcase.off.guest && !showcase.off.operator &&
      !showcase.normal.prompt && showcase.normal.added === 1 && !showcase.normal.qr && showcase.errs.length === 0,
    showcase,
  );
  // I27 프로필 창 (2026-12-01 — 기획 1130-1703 §A): 홈 프로필 칸 → 제목 '프로필' · 내 기록 · 최근 기록 · 지난 밤들 보기 → 내 사진 올리기 = 128px JPEG 20KB 이하 → 홈 칸에 그 사진 → 지우기 = 그 전 그림
  const profile = await (async () => {
    const page = await openPage({ width: 390, height: 844, scale: 1, phone: true });
    const r = {};
    try {
      await page.navigate(BASE);
      await sleep(300);
      await page.evaluate(`localStorage.clear(); localStorage.setItem('ld.settings.v1', JSON.stringify({ nickname: '별보는 여우' })); localStorage.setItem('ld.progress.v2', JSON.stringify({ tutorialDone: true, profileSet: true, avatar: { kind: 'preset', id: 'fox' }, runs: 2, nightsKept: 3 })); 1`);
      await page.navigate(BASE);
      await waitFor(page, `document.documentElement.dataset.screen === 'home' && !document.getElementById('splash')`, 20000);
      await sleep(400);
      await page.evaluate(`document.querySelector('.profile').click(), 1`);
      await sleep(400);
      r.title = await text(page, '#avatar-title');
      r.items = await page.evaluate(`document.querySelectorAll('.my-records__item').length`);
      r.more = await page.evaluate(`!!document.querySelector('.my-records__more') && !document.querySelector('.my-records').hidden`);
      const doc = await page.send('DOM.getDocument', {});
      const q = await page.send('DOM.querySelector', { nodeId: doc.result.root.nodeId, selector: '.avatar-sheet__photo input[type=file]' });
      await page.send('DOM.setFileInputFiles', { nodeId: q.result.nodeId, files: [join(process.cwd(), 'public', 'assets', 'backgrounds', 'home-thumb.webp')] });
      await waitFor(page, `JSON.parse(localStorage.getItem('ld.progress.v2')).avatar?.kind === 'photo'`, 8000);
      await sleep(300);
      r.photo = await page.evaluate(`(() => { const u = JSON.parse(localStorage.getItem('ld.progress.v2')).avatar.dataUrl; return { jpeg: u.startsWith('data:image/jpeg'), bytes: Math.floor(u.split(',')[1].length * 3 / 4), chip: document.querySelector('.profile__avatar').src === u }; })()`);
      await page.evaluate(`document.querySelector('.avatar-sheet__photo-clear').click(), 1`);
      await sleep(300);
      r.cleared = await page.evaluate(`JSON.parse(localStorage.getItem('ld.progress.v2')).avatar`);
      r.errs = errorsOf(page).slice(0, 3);
    } finally {
      page.close();
    }
    return r;
  })();
  record(
    "I27 프로필 창(2026-12-01) — 제목 '프로필' · 내 기록 8칸 · 지난 밤들 보기 · 내 사진 = 128px JPEG 20KB 이하·홈 칸에 보임 · 지우기 = 그 전 그림",
    profile.title === '프로필' && profile.items === 8 && profile.more && profile.photo?.jpeg && profile.photo.bytes <= 20480 && profile.photo.chip && profile.cleared?.id === 'fox' && profile.errs.length === 0,
    profile,
  );
  // I28 앱으로 설치 (2026-12-01 라이언 — 브라우저로 들어왔을 때만): 크롬 설치 요청 → 홈 오른쪽 위 버튼 → 누르면 설치 창 → 설치하면 '홈 화면에 추가' 안내 / 설치한 앱(display-mode)으로 열리면 버튼·설정 줄 없음
  const install = await (async () => {
    const r = {};
    for (const app of [false, true]) {
      const page = await openPage({ width: 390, height: 844, scale: 1, phone: true });
      if (app) await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `const mm = window.matchMedia.bind(window); window.matchMedia = (q) => (/display-mode/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} } : mm(q));` });
      const shownSel = (sel) => page.evaluate(`(() => { const e = document.querySelector('${sel}'); return !!e && !e.closest('[hidden]') && e.getBoundingClientRect().width > 0; })()`);
      try {
        await page.navigate(BASE);
        await sleep(300);
        await page.evaluate(`localStorage.clear(); localStorage.setItem('ld.progress.v2', JSON.stringify({ tutorialDone: true, profileSet: true })); localStorage.setItem('ld.fsHint.v1', '1'); 1`);
        await page.navigate(BASE);
        await waitFor(page, `document.documentElement.dataset.screen === 'home' && !document.getElementById('splash')`, 20000);
        await sleep(300);
        await page.evaluate(`(() => { window.__p = 0; const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => { window.__p++; return Promise.resolve(); }; e.userChoice = Promise.resolve({ outcome: 'accepted' }); dispatchEvent(e); return 1; })()`);
        await sleep(300);
        const k = app ? 'app' : 'browser';
        r[k] = { btn: await shownSel('.home__install') };
        if (!app) {
          await page.evaluate(`document.querySelector('.home__install').click(), 1`);
          await sleep(300);
          r[k].prompts = await page.evaluate('window.__p');
          await page.evaluate(`dispatchEvent(new Event('appinstalled')), 1`);
          await sleep(300);
          r[k].note = await shownSel('.home__install-note');
          r[k].btnAfter = await shownSel('.home__install');
        }
        await page.evaluate(`document.querySelector('.home__settings').click(), 1`);
        await sleep(300);
        r[k].row = await shownSel('.settings__install');
        r[k].errs = errorsOf(page).slice(0, 3);
      } finally {
        page.close();
      }
    }
    return r;
  })();
  record(
    "I28 앱으로 설치(2026-12-01) — 브라우저 + 크롬 설치 요청 = 홈 오른쪽 위 버튼 → 설치 창 → '홈 화면에 추가' 안내 · 설치한 앱으로 열리면 버튼·설정 줄 없음",
    install.browser?.btn && install.browser.prompts === 1 && install.browser.note && !install.browser.btnAfter && install.browser.row && !install.app?.btn && !install.app?.row && !install.browser.errs.length && !install.app.errs.length,
    install,
  );
  // I29 운영자 '오늘 순위 (한 줄씩 지우기)' + '처음부터 다시' = 진행 + 이름·사진도 새로 (2026-12-01 — 쇼케이스 대비)
  const opReset = await (async () => {
    const page = await openPage({ width: 844, height: 390, scale: 1, phone: true });
    const r = {};
    try {
      await page.navigate(BASE);
      await sleep(300);
      const now = Date.now();
      const rows = ['좋은 이름', '나쁜 이름'].map((n, i) => ({ recordId: 'r' + i, deviceId: 'd', name: n, avatar: { kind: 'preset', id: 'fox' }, badges: [], score: 900 - i * 100, night: 2, path: 'mixed', survivedSec: 60, ts: now - i * 1000, clientVersion: 't' }));
      await page.evaluate(`localStorage.clear(); localStorage.setItem('ld.progress.v2', JSON.stringify({ tutorialDone: true, profileSet: true, avatar: { kind: 'preset', id: 'fox' }, bestNight: 3 })); localStorage.setItem('ld.settings.v1', JSON.stringify({ nickname: '별보는 여우', showcase: true })); localStorage.setItem('ld.ranking.v5', ${JSON.stringify(JSON.stringify(rows))}); 1`);
      // 저장된 런(밤 4) — 처음부터 다시 뒤 '이어서 하기'가 사라져야 함(2026-12-02 점검)
      await page.evaluate(`(async () => { const { newRunData } = await import('/src/systems/nightRun.ts'); const { saveRun } = await import('/src/core/runSave.ts'); saveRun({ ...newRunData(7, 'lumi', 3), night: 4 }); return 1; })()`);
      await page.navigate(BASE);
      await waitFor(page, `document.documentElement.dataset.screen === 'home' && !document.getElementById('splash')`, 20000);
      await sleep(300);
      r.continueBefore = await page.evaluate(`!document.querySelector('.home__continue').hidden`);
      await page.evaluate(`document.querySelector('.home__settings').click(), 1`);
      await sleep(400);
      r.listBefore = await page.evaluate(`document.querySelectorAll('.operator__row').length`);
      await page.evaluate(`(() => { const row = [...document.querySelectorAll('.operator__row')].find((x) => x.textContent.includes('나쁜 이름')); const b = row.querySelector('.operator__del'); b.click(); b.click(); return 1; })()`);
      await sleep(400);
      r.stored = await page.evaluate(`JSON.parse(localStorage.getItem('ld.ranking.v5')).map((x) => x.name)`);
      await page.evaluate(`(() => { const b = [...document.querySelectorAll('.settings__buttons .pill')].find((x) => x.textContent.includes('처음부터 다시')); b.click(); b.click(); return 1; })()`);
      await sleep(600);
      r.reset = await page.evaluate(`JSON.stringify({ settings: !document.querySelector('.sheet--settings').hidden, first: !document.querySelector('.sheet--first-profile').hidden, name: document.querySelector('.first-profile__name').value, best: JSON.parse(localStorage.getItem('ld.progress.v2')).bestNight ?? 0, run: localStorage.getItem('ld.run.v1'), continue: !document.querySelector('.home__continue').hidden })`).then(JSON.parse);
      r.errs = errorsOf(page).slice(0, 3);
    } finally {
      page.close();
    }
    return r;
  })();
  record(
    "I29 운영자 줄 지우기·처음부터 다시(2026-12-01) — 오늘 순위에서 그 줄만 지움(두 번 눌러) · 처음부터 다시 = 진행·이어서 하기 저장 비우고(홈의 '이어서 하기'도 사라짐) 설정 닫고 새 짝으로 첫 방문 창",
    opReset.continueBefore === true && opReset.reset.run === null && opReset.reset.continue === false && opReset.listBefore === 2 && JSON.stringify(opReset.stored) === JSON.stringify(['좋은 이름']) && !opReset.reset.settings && opReset.reset.first && opReset.reset.name && opReset.reset.name !== '별보는 여우' && opReset.reset.best === 0 && opReset.errs.length === 0,
    opReset,
  );
  record('I 런 점검 중 콘솔 오류', flow.errs.length + parade.errs.length === 0, [...flow.errs, ...parade.errs]);
}

// ── H4 배포 주소: 열고 → 새로고침해도 정상
{
  const page = await openPage({ width: 960, height: 540, scale: 1 });
  await page.navigate(LIVE);
  await sleep(5000);
  const first = await page.evaluate(`({ canvas: !!document.querySelector('canvas'), ui: !!document.querySelector('.stage__ui'), title: document.title })`);
  await page.send('Page.reload', { ignoreCache: true });
  await sleep(5000);
  const again = await page.evaluate(`({ canvas: !!document.querySelector('canvas'), ui: !!document.querySelector('.stage__ui'), screen: document.querySelector('.stage__ui')?.dataset.screen ?? null })`);
  const errs = errorsOf(page);
  record('H4 배포 주소 새로고침', first.canvas && again.canvas && again.ui && errs.length === 0, { first, again, errs: errs.slice(0, 3) });
  page.close();
}

// ── H5 휴대폰 흉내(터치·세로)로 판 15초
{
  const page = await openPage({ width: 390, height: 844, scale: 2, phone: true });
  await page.navigate(`${BASE}?autoplay=15&night=1&seed=7`);
  await sleep(15000);
  const st = await page.evaluate(`({ layout: document.documentElement.dataset.layout, sticks: !!document.querySelector('.sticks, .stick'), screen: document.querySelector('.stage__ui')?.dataset.screen ?? null })`);
  const errs = errorsOf(page);
  record('H5 휴대폰 흉내 판(크롬 엔진)', st.layout === 'portrait' && errs.length === 0, { ...st, errs: errs.slice(0, 3) });
  page.close();
}

const pass = results.filter((r) => r.ok).length;
console.log(`\n${pass}/${results.length} 통과`);
if (out) writeFileSync(out, JSON.stringify({ at: new Date().toISOString(), results }, null, 2));
process.exit(pass === results.length ? 0 : 1);

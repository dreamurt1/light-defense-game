// 창 없는(헤드리스) 크롬을 DevTools 프로토콜로 다루는 작은 도구. 의존성 없음(Node 내장 WebSocket).
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 2026-11-25 라이언: PC 하드웨어·기능에 이상이나 위험이 보이면 바로 알린다.
// 그래픽 드라이버가 멈추면 점검 창의 그래픽 프로세스가 창을 닫아도(부모가 끝나도) 꺼지지 않고 코어 하나씩을 꽉 쓴다
// (11-25 9개 → 노트북 CPU 99%, 강제 종료도 안 됨 — 재부팅이나 윈도우+Ctrl+Shift+B로만 풀림).
// → 띄우기 전에 그런 프로세스를 세어 경고하고, 드라이버를 거치는 보통 모드면 더 쌓이지 않게 멈춘다
//   (WARP·LD_NO_WEBGL은 드라이버를 거치지 않아 경고만, LD_ALLOW_STUCK_GPU=1이면 그래도 띄움).
// 찾은 것은 마지막 코어 하나 + 가장 낮은 우선순위로 몰아넣는다 — 꺼지지는 않아도 CPU 99% → 약 5%(11-25 원격 중 실측).
let stuckChecked = false;
export function countStuckGpu() {
  if (process.platform !== 'win32') return 0;
  const ps = [
    '$live = @{}; Get-Process | ForEach-Object { $live[$_.Id] = 1 };',
    "$all = Get-CimInstance Win32_Process -Filter \"Name='chrome.exe' OR Name='msedge.exe'\";",
    "$stuck = @($all | Where-Object { $_.CommandLine -match '--type=gpu-process' -and $_.CommandLine -match 'ld-chrome-|scoped_dir' -and -not $live[[int]$_.ParentProcessId] });",
    '$last = [IntPtr]([int64]1 -shl ([Environment]::ProcessorCount - 1));',
    "foreach ($s in $stuck) { try { $p = Get-Process -Id $s.ProcessId -ErrorAction Stop; $p.ProcessorAffinity = $last; $p.PriorityClass = 'Idle' } catch {} };",
    '$stuck.Count',
  ].join(' ');
  try {
    return Number(execFileSync('powershell', ['-NoProfile', '-Command', ps], { encoding: 'utf8', timeout: 20000 }).trim()) || 0;
  } catch {
    return 0;
  }
}
function guardStuckGpu() {
  if (stuckChecked) return;
  stuckChecked = true;
  const n = countStuckGpu();
  if (!n) return;
  const bypass = /warp/.test(process.env.LD_CHROME_FLAGS ?? '') || process.env.LD_NO_WEBGL;
  const msg =
    `PC 경고: 꺼지지 않는 점검용 그래픽 프로세스 ${n}개(그래픽 드라이버 멈춤 — 코어 하나로 몰아넣음). ` +
    '라이언에게 바로 알리고 재부팅이나 윈도우+Ctrl+Shift+B를 부탁할 것.';
  console.error(msg);
  if (!bypass && !process.env.LD_ALLOW_STUCK_GPU) {
    throw new Error(`${msg} 드라이버를 거치는 창을 더 띄우면 또 쌓이므로 멈춤 — LD_CHROME_FLAGS="--use-angle=d3d11-warp"로 우회.`);
  }
}

// phone: 휴대폰 흉내(터치 → pointer: coarse, 모바일 화면, 가로·세로 방향) — 휴대폰 가로 화면 확인용 (2026-11-06)
export async function openPage({ width = 390, height = 844, scale = 2, phone = false } = {}) {
  guardStuckGpu();
  // 2026-11-24: 디버그 포트를 9300~9799에서 무작위로 고르면 여러 창을 한꺼번에 열 때 같은 포트가 걸려
  // 두 작업이 한 창을 함께 몰았다(밸런스 측정에서 두 seed가 같은 런·같은 점수, 다섯 창 화면이 겹쳐 찍힘).
  // → 포트 0(크롬이 빈 포트를 고름) + 프로필 폴더의 DevToolsActivePort 첫 줄에서 실제 포트를 읽는다
  const profile = mkdtempSync(join(tmpdir(), 'ld-chrome-'));
  const chrome = spawn(
    CHROME,
    [
      '--headless=new',
      // LD_NO_WEBGL=1 (2026-11-25): 이 PC의 그래픽 드라이버가 멈춰 WebGL 만들기가 영영 돌아오지 않을 때 — 그래픽 없이 캔버스 렌더러로(메뉴·판 규칙 점검용, 빛 층은 그리지 않음)
      ...(process.env.LD_NO_WEBGL ? ['--disable-gpu', '--disable-accelerated-2d-canvas'] : []),
      // LD_CHROME_FLAGS='--use-angle=d3d11-warp' (2026-11-25): 그래픽 드라이버가 멈춰도 WebGL을 마이크로소프트 소프트웨어 렌더러(WARP)로 — 빛 층까지 그림, 칠하기 비용이 CPU로 드러남
      ...(process.env.LD_CHROME_FLAGS ? process.env.LD_CHROME_FLAGS.split(' ').filter(Boolean) : []),
      '--remote-debugging-port=0',
      `--user-data-dir=${profile}`,
      '--no-first-run',
      '--hide-scrollbars',
      '--autoplay-policy=no-user-gesture-required',
      `--window-size=${width},${height}`,
      'about:blank',
    ],
    { stdio: 'ignore' },
  );

  let port = 0;
  const portFile = join(profile, 'DevToolsActivePort');
  // 창을 여러 개 동시에 켜면(밸런스 측정 9창) 10초를 넘길 때가 있다 → 30초까지 (2026-11-24)
  for (let i = 0; i < 300 && !port; i++) {
    try {
      if (existsSync(portFile)) port = Number(readFileSync(portFile, 'utf8').split(/\r?\n/)[0]) || 0;
    } catch {}
    if (!port) await sleep(100);
  }
  let wsUrl = null;
  for (let i = 0; i < 100 && !wsUrl && port; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      wsUrl = list.find((t) => t.type === 'page')?.webSocketDebuggerUrl ?? null;
    } catch {}
    if (!wsUrl) await sleep(200);
  }
  if (!wsUrl) {
    chrome.kill();
    throw new Error('headless chrome did not start');
  }

  const ws = new WebSocket(wsUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 0;
  const pending = new Map();
  const logs = [];
  /** CDP 이벤트 받기 (2026-12-01 — 화면 녹화 scripts/record-clip.mjs의 Page.screencastFrame 등) */
  const listeners = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.method && listeners.has(msg.method)) for (const fn of listeners.get(msg.method)) fn(msg.params);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      logs.push('EXCEPTION ' + (msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text));
    } else if (msg.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(msg.params.type)) {
      logs.push(msg.params.type.toUpperCase() + ' ' + msg.params.args.map((a) => a.value ?? a.description).join(' '));
    }
  });
  const send = (method, params = {}) =>
    new Promise((r) => {
      const n = ++id;
      pending.set(n, r);
      ws.send(JSON.stringify({ id: n, method, params }));
    });

  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: scale,
    mobile: phone || width < 600,
    ...(phone ? { screenOrientation: width > height ? { type: 'landscapePrimary', angle: 90 } : { type: 'portraitPrimary', angle: 0 } } : {}),
  });
  if (phone) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  if (process.env.LD_NO_WEBGL) {
    await send('Page.addScriptToEvaluateOnNewDocument', {
      source: `(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) { return /webgl/.test(t) ? null : g.call(this, t, o); }; })();`,
    });
  }
  // 창이 없어도 rAF가 정상 속도로 돌게 포커스를 준다
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });

  const evaluate = async (expression) => {
    const res = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    return res.result?.result?.value;
  };

  return {
    send,
    evaluate,
    logs,
    navigate: (url) => send('Page.navigate', { url }),
    on: (method, fn) => listeners.set(method, [...(listeners.get(method) ?? []), fn]),
    screenshot: async () => Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).result.data, 'base64'),
    close: () => {
      ws.close();
      chrome.kill();
    },
  };
}

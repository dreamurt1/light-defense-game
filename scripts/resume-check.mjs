// 이어서 하기 점검 (2026-12-01 — 계정·PC가 바뀌어도 바로 이어 가게): `npm run resume`
// 새 세션·새 계정·새 PC에서 처음 한 번 돌려 환경과 상태를 한눈에 본다(아무것도 바꾸지 않음, 비밀값은 출력하지 않음).
//  도구 버전 · npm install · .env.local(키 개수만) · git(가지·앞섬/뒤짐·안 담긴 변경) · Firebase 로그인 · Claude 기억 폴더
//  · 아직 커밋 안 된 받은 편지(= 처리 전일 수 있음) · 공개 보류 문서 · 스킬 zip · 라이브 사이트
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = resolve(new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const ok = (m) => console.log(`  ✓ ${m}`);
const warn = (m) => console.log(`  ! ${m}`);
const sh = (cmd, raw = false) => {
  try {
    const out = execSync(cmd, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString();
    return raw ? out : out.trim();
  } catch {
    return null;
  }
};

console.log(`\n라이트 디펜스 — 이어서 하기 점검 (${new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })})\n폴더: ${ROOT}\n`);

console.log('[도구]');
const nodeMajor = Number(process.versions.node.split('.')[0]);
(nodeMajor >= 24 ? ok : warn)(`Node ${process.versions.node}${nodeMajor >= 24 ? '' : ' — Node 24 이상 권장'}`);
const npmV = sh('npm -v');
npmV ? ok(`npm ${npmV}`) : warn('npm을 찾지 못함');
existsSync(join(ROOT, 'node_modules', 'phaser')) ? ok('npm install 됨') : warn('node_modules 없음 → npm install');

console.log('\n[설정·비밀값 (값은 출력하지 않음)]');
const envPath = join(ROOT, '.env.local');
if (existsSync(envPath)) {
  const keys = readFileSync(envPath, 'utf8').split(/\r?\n/).filter((l) => /^VITE_FIREBASE_\w+=/.test(l)).length;
  (keys > 0 ? ok : warn)(`.env.local 있음 (VITE_FIREBASE_* ${keys}개)`);
} else warn('.env.local 없음 → 바탕화면 백업 claude-settings\\env.local.copy를 .env.local로 복사 (배포·순위 온라인 준비에 필요)');
const fbStore = join(homedir(), '.config', 'configstore', 'firebase-tools.json');
existsSync(fbStore) && /"user"/.test(readFileSync(fbStore, 'utf8')) ? ok('Firebase CLI 로그인됨') : warn('Firebase 로그인 필요 → npx firebase login (라이언 구글 계정)');

console.log('\n[git]');
const branch = sh('git rev-parse --abbrev-ref HEAD');
branch ? ok(`가지 ${branch} · 마지막 커밋 ${sh('git log -1 --format="%h %cd %s" --date=format:"%m-%d %H:%M"')?.slice(0, 90)}`) : warn('git 저장소가 아님?');
sh('git fetch -q');
const ab = sh('git rev-list --left-right --count HEAD...@{u}');
if (ab) {
  const [ahead, behind] = ab.split(/\s+/).map(Number);
  ahead || behind ? warn(`원격과 다름: 앞섬 ${ahead} · 뒤짐 ${behind} (뒤졌으면 git pull)`) : ok('원격(origin)과 같음');
}
// 앞 칸(상태 두 글자)을 지키려고 다듬지 않은 출력으로
const dirty = (sh('git status --short', true) ?? '').split(/\r?\n/).filter(Boolean);
const tracked = dirty.filter((l) => !l.startsWith('??'));
tracked.length ? warn(`담기지 않은 변경 ${tracked.length}개: ${tracked.slice(0, 5).map((l) => l.slice(3)).join(', ')}${tracked.length > 5 ? ' …' : ''} (다른 AI가 고친 것일 수 있음 — 확인 뒤 커밋)`) : ok('추적 파일 변경 없음');

console.log('\n[Claude Code 기억]');
// Claude Code는 폴더 경로의 글자·숫자가 아닌 것(: \ / _ 등)을 모두 - 로 바꿔 기억 폴더 이름으로 쓴다
const projKey = ROOT.replace(/[^A-Za-z0-9]/g, '-');
const memDir = join(homedir(), '.claude', 'projects', projKey, 'memory');
if (existsSync(memDir)) ok(`기억 ${readdirSync(memDir).filter((f) => f.endsWith('.md')).length}개 (${memDir})`);
else warn(`기억 폴더 없음 → 바탕화면 백업 memory\\ 파일들을 ${memDir} 에 복사 (요약: docs/claude-memory-digest-26-1201.md)`);

console.log('\n[받은 편지 request-read/to-ClaudeCode]');
const inbox = join(ROOT, 'request-read', 'to-ClaudeCode');
const fresh = dirty.filter((l) => l.startsWith('??') && l.includes('request-read/to-ClaudeCode/')).map((l) => l.slice(3));
fresh.length ? warn(`아직 커밋 안 된 편지 ${fresh.length}통(처리 전일 수 있음 — 먼저 읽기): ${fresh.join(', ')}`) : ok('커밋 안 된 새 편지 없음');
const latest = readdirSync(inbox).filter((f) => f.endsWith('.md')).sort().slice(-3);
ok(`최근 편지: ${latest.join(' · ')}`);

console.log('\n[로컬 전용 (공개 저장소에 없음 — 이 PC·비공개 백업에만, 2026-12-01 라이언)]');
const privDir = join(ROOT, 'docs', 'private');
existsSync(privDir) ? ok(`docs/private/ 있음 (${readdirSync(privDir).length}개 — 행사·사람·연락처, .gitignore)`) : warn('docs/private/ 없음 → 바탕화면 백업 docs-private\\를 docs\\private\\로 복사');
const notes = 'docs/plan/showcase-presentation-notes-26-1201.md';
existsSync(join(ROOT, notes)) ? ok(`${notes} 있음 (행사 제목이 있어 커밋 보류)`) : warn(`${notes} 없음 → 바탕화면 백업 planning-local-only\\에서 복사`);
existsSync(join(ROOT, 'hand-offs', 'showcase-deck-26-1201')) ? ok('발표 시안 hand-offs/showcase-deck-26-1201/ 있음 (커밋 안 함)') : warn('발표 시안 없음 → 바탕화면 백업 showcase-deck\\에서 복사');

console.log('\n[스킬 zip]');
const zip = join(ROOT, 'docs', 'skill', 'light-defense-game.zip');
if (existsSync(zip)) {
  const zipCommit = sh('git log -1 --format=%cd --date=format:"%m-%d %H:%M" -- docs/skill/light-defense-game.zip');
  ok(`zip 있음 (마지막으로 바뀐 커밋 ${zipCommit ?? '?'}, ${Math.round(statSync(zip).size / 1024)}KB) — 최신 확인: npm run doc:skill 뒤 git status에 zip이 안 보이면 최신`);
} else warn('스킬 zip 없음 → npm run doc:skill');

console.log('\n[라이브]');
try {
  const res = await fetch('https://light-defense-game.web.app/', { cache: 'no-store' });
  (res.ok ? ok : warn)(`https://light-defense-game.web.app/ → HTTP ${res.status}`);
} catch {
  warn('라이브 사이트에 닿지 못함(인터넷 확인)');
}

console.log(`
[다음]
  1. 위의 ! 줄을 먼저 해결
  2. 첫 말: "CLAUDE.md, docs/handoff-26-1201-1416.md, docs/claude-memory-digest-26-1201.md를 읽고, request-read/to-ClaudeCode의 새 편지부터 확인해 줘."
  3. 전체 확인: npm run dev (다른 창) → npm run check:acceptance (완료 기준 52개)
`);

// 글꼴 미리 받기 (2026-11-30 16:48 라이언 — 기획 1130-1650): 이야기·제목·대사 = 고운바탕 400(@fontsource, 글자 범위별 조각), 화면 조작 = Pretendard.
//  - 스플래시가 떠 있는 동안 게임에 나오는 글자 조각을 미리 받아 둔다 → 캔버스 말풍선(Phaser Text)이 처음 그려질 때도 고운바탕
//    (캔버스는 글꼴이 늦게 와도 다시 그리지 않으므로, 데이터 속 모든 한글 글자를 한 번에 요청 — 쓰는 조각만 내려옴)
//  - 스플래시의 영문 로고·슬로건은(한글 제목은 12-01에 없앰) 받을 때까지 감춰 두었다가 보인다(.fonts-text, 늦어도 1.2초) — 글꼴이 바뀌며 번쩍이지 않게
//  - 영문 로고 = 고운바탕 700(2026-11-30 23:29 라이언 — 기획 1130-2331): 1.2초 안에 받으면 .fonts-logo(고운바탕), 못 받으면 Pretendard 700 그대로(늦게 와도 바꾸지 않음)
import { GameData } from '../data';

/** 캔버스 글자(말풍선)에 쓰는 글꼴 이름 */
export const TEXT_FONT = '"Gowun Batang", "Pretendard Variable", Pretendard, "Noto Sans KR", serif';
const FACE = '400 16px "Gowun Batang"';
const LOGO_FACE = '700 44px "Gowun Batang"';
const LOGO = 'LIGHT DEFENSE';
/** 스플래시 글 + 데이터에 없는 화면 문장(이야기 카드·결과·아침 등은 코드에 있음 — 자주 쓰는 글자 조각을 함께) */
const SPLASH = '작은 빛으로, 밤을 지켜요.';
const UI_TEXT =
  '숲 너머에 빛의 마을과 어둠의 마을이 있었어요 자라며 밝은 땅이 조금씩 넓어졌지요 더 멀리 심자는 다람쥐 도토 어둠에도 집이 있다는 토끼 토리 고양이 루미는 아직 정하지 않았어요 ' +
  '광원이 꺼진 밤 마을은 제 모습을 잃어요 주민은 빛 속에서만 지켜요 넓어지자 터전을 잃을까 겁난 외곽 등불을 꺼뜨렸어요 친구들은 단짝 ' +
  '수호 토템 중앙 파편에서 보내는 힘을 얻었어요 아침이 올 때까지 다시 켜요 되찾아 주는 빛이에요 비추면 길 길 잃은 조용히 물러나요 ' +
  '밝았어요 아침이에요 무사해요 지금 다음 오늘은 여기까지 왔어요 노월이 마음을 열었어요 발견했어요 부터 이 로 나가요 흔적은 바깥에 있어요 셋이 모였어요 환해졌어요 숨을 쉬어요';

let warmed = false;

/** 데이터·화면 문장에 나오는 글자들 (중복 없이) */
function gameChars(): string {
  const all = SPLASH + UI_TEXT + JSON.stringify(GameData);
  const set = new Set<string>();
  for (const ch of all) if (ch.charCodeAt(0) >= 0xac00 || /[·…!?~,.'"]/.test(ch)) set.add(ch);
  return [...set].join('');
}

/** 스플래시 동안 고운바탕 조각을 받는다 (한 번만). 받는 동안 화면은 Pretendard로 먼저 그린다 — 글꼴 때문에 늦어지지 않게 */
export function warmTextFont(): void {
  if (warmed || typeof document === 'undefined' || !document.fonts) return;
  warmed = true;
  const root = document.documentElement;
  let revealed = false;
  const reveal = (): void => {
    if (revealed) return;
    revealed = true;
    root.classList.add('fonts-text');
  };
  const fallback = window.setTimeout(reveal, 1200);
  // 로고: 700 글꼴 파일이 실제로 받아졌을 때만 고운바탕으로(400을 굵게 흉내 내지 않게)
  const logo = document.fonts
    .load(LOGO_FACE, LOGO)
    .then((faces) => {
      if (!revealed && faces.some((f) => f.weight === '700' && f.status === 'loaded')) root.classList.add('fonts-logo');
    })
    .catch(() => undefined);
  const tip = document.getElementById('splash-tip')?.textContent ?? '';
  const text = document.fonts.load(FACE, SPLASH + tip).catch(() => undefined);
  void Promise.all([logo, text]).finally(() => {
    window.clearTimeout(fallback);
    reveal();
    // 나머지 게임 글자는 그다음에 (말풍선이 처음 뜨기 전에 끝나면 됨)
    void document.fonts.load(FACE, gameChars()).catch(() => undefined);
  });
}

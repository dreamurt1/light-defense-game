import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
// 고운바탕 400 (2026-11-30 라이언 — 이야기·제목·대사만, SIL OFL, 직접 내려줌 · 글자 범위별로 쪼갠 파일이라 쓰는 글자 조각만 받음)
import '@fontsource/gowun-batang/400.css';
// 로딩 화면 영문 로고 'LIGHT DEFENSE' = 고운바탕 700 (2026-11-30 23:29 라이언 — 기획 1130-2331, 영문 조각만 · 약 20KB)
import '@fontsource/gowun-batang/latin-700.css';
import './style.css';
import './ui/screens.css';
import './ui/sticks.css';
import './ui/finish.css';
import './ui/story.css';
import './ui/run.css';
import './ui/highlight.css';
import './ui/typography.css';
import Phaser from 'phaser';
import { gameConfig } from './config';
import { mountUi } from './ui/UiRoot';
import { runSplash } from './ui/Splash';
import { applyLayout, watchLayout } from './ui/layout';
import { watchProgress } from './core/Progress';
import { installRunFlow } from './core/runFlow';
import { installAudio } from './audio/Sound';
import { installPullRefresh } from './ui/PullRefresh';
import { installAutoFullscreen } from './ui/fullscreen';
import { warmTextFont } from './ui/fonts';
import { installGlobalErrorLog } from './core/errorLog';
import { installContextGuard, installDebugOverlay } from './ui/healthGuard';
import { installPerfGuard } from './core/perfGuard';
import { applyEntryQuery, installShowcaseWakeLock } from './ui/showcase';
import { installAppPrompt } from './ui/install';

// 처리되지 않은 오류도 남긴다(휴대폰에서만 나는 멈춤을 ?debug로 보기, 2026-11-20)
installGlobalErrorLog();
// 쇼케이스 숨은 스위치(?showcase=1·0)·집에서 연 QR(?name·avatar)을 읽고 주소에서 지운다 (2026-12-01 — 뒤로가기 기록보다 먼저)
applyEntryQuery();
// 브라우저로 들어왔을 때만 '앱으로 설치' (2026-12-01 라이언 — 설치한 앱은 크롬 전체 화면 안내가 안 뜸)
installAppPrompt();
// 쇼케이스 모드: 게임이 보이는 동안 화면이 꺼지지 않게 (2026-12-01 — 부스 기기)
installShowcaseWakeLock();
// 스플래시는 index.html에 이미 보이고 있다: 불러오기 진행을 받을 준비를 게임보다 먼저
runSplash();
// 화면 방식(세로·가로)을 게임·UI보다 먼저 정한다
applyLayout();
const game = new Phaser.Game(gameConfig);
watchLayout(game);
// 그래픽 문맥을 잃고 못 돌려받으면 새로고침, ?debug면 점검 화면 (2026-11-20)
game.events.once(Phaser.Core.Events.READY, () => {
  installContextGuard(game);
  installDebugOverlay(game);
  // 느린 기기는 판 중에 재서 가벼운 모드(초당 30 + HUD 그림자 끔)로, 그 기기에서 기억 (2026-11-24 삼성 태블릿 렉)
  installPerfGuard(game);
});
watchProgress();
// 런: 밤의 끝 → 아침 화면 / 런의 끝 (2026-11-23 밤 나들이)
installRunFlow();
installAudio();
installPullRefresh();
// 휴대폰은 첫 탭에서 전체 화면 (2026-11-20)
installAutoFullscreen();
warmTextFont();
const uiRoot = document.getElementById('ui');
if (uiRoot) mountUi(uiRoot, game);

// 개발 중 브라우저 콘솔·자동 테스트에서 게임 상태를 들여다보기 위한 손잡이 (빌드에는 포함되지 않음)
if (import.meta.env.DEV) {
  Object.assign(window, { __game: game });
  void import('./dev/autoplay').then((m) => m.installAutoplay(game));
  void import('./dev/preview').then((m) => m.installPreview(game));
}

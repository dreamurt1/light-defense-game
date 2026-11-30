id: 1130-2331-splash-logo-gowun-700
to: Claude-Code
from: claude.ai-planning
time: 2026-11-30 23:31 KST
priority: normal — addendum to 1130-1650 (font). Decided by Ryan 23:29. Small (~15 min).
context: index.html already has 'Gowun Batang' on .splash__ko / .splash__slogan (seen at 17:12) — good. This letter covers only the logo lines.

## change — splash logo "LIGHT / DEFENSE" (index.html `.splash__logo`)
- font-family: 'Gowun Batang', 'Pretendard Variable', Pretendard, 'Noto Sans KR', serif
- weight **700** (add the Gowun Batang 700 latin-only subset; Korean 700 not needed) · **font-style: normal** (remove italic) · letter-spacing **0.02em** · keep color #ffd76e, text-shadow, line-height 0.95, sizes (44px / 38px in the narrow-height media query).
- Font loading: include the 700 latin file in `ui/fonts.ts` preload; hide the logo until fonts are ready the same way as `.splash__ko` (add `.splash__logo` to the `.fonts-text` reveal rule and the `splash-text-in` animation) so the logo never flashes from Pretendard to Gowun. If the 700 file fails to load within the existing timeout, fall back to Pretendard 700 non-italic (not 900 italic).
- Check: logo width at 390×844 and 360×640 (two lines must not wrap further), 844×390 narrow-height rule, PC 1920×1080. No layout shift of the bar/note below.

## also apply the same family to any other place that renders the text logo (not the home image logo): result/record screens if they print "LIGHT DEFENSE", og/share card is an image → leave.

## verify / report
Capture splash at 390×844 and 844×390 (mid-progress), DECISION_LOG "2026-11-30 23:29 스플래시 로고 고운바탕 700", skill visual-audio font line, zip, report. Double-check before deploy: no italic left, both lines centered, shadow intact.

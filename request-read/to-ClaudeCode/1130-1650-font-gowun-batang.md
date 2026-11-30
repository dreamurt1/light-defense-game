id: 1130-1650-font-gowun-batang
to: Claude-Code
from: claude.ai-planning
time: 2026-11-30 16:50 KST
priority: normal (~30–45 min). Decided by Ryan 16:48.

## goal
Softer, calmer typography: **Gowun Batang** (SIL OFL, Google Fonts) for narrative/title text; keep **Pretendard** for UI, numbers, HUD.

## font loading
- Self-host (no runtime dependency on Google): add `@fontsource/gowun-batang` (npm) or copy `gowun-batang-korean-400-normal.woff2` into `public/fonts/`. Weight 400 only. `font-display: swap`.
- Preload the woff2 on the loading screen so the title does not flash. Keep the existing Pretendard setup unchanged.
- CSS variables: `--font-text: "Gowun Batang", "Pretendard", "Noto Sans KR", sans-serif;` `--font-ui: "Pretendard", "Noto Sans KR", sans-serif;` (numbers keep `font-variant-numeric: tabular-nums` via --font-ui).

## where Gowun Batang applies (--font-text)
| screen | elements |
|---|---|
| loading/splash | game title "라이트 디펜스", slogan "작은 빛으로, 밤을 지켜요." |
| story cards (6) | card text lines |
| highlight cuts + album viewer | title line + dialogue lines |
| morning screen | heading "밤 {n}이 밝았어요", subline, "지금 길: …" line, "다음 밤: …" line |
| result screens | title ("아침이 왔어요" / "오늘은 여기까지" / "노월이 마음을 열었어요" …) and subtitle |
| region cards | title + 2 description lines |
| in-game speech bubbles (passive lines, friend lines, Nowol lines) and portrait banners | the dialogue text (not the toast counters) |
| tutorial step guidance text | the guidance sentence |

## where Pretendard stays (--font-ui)
HUD (timer, score, combo, ✦ ★ counts, HP/LP labels), all buttons, shop cards/prices, morning stats table values, settings, rankings/album counters, toasts with numbers ("자비 +1" etc.), any tabular numbers.

## constraints
- No layout shifts: check line heights at 390×844, 844×390, 732×300, 1280×800, 1920×1080 — Gowun Batang runs slightly wider; if a card/text band wraps badly, reduce that element's font-size one step, do not change text.
- Minimum legibility: text font ≥ 15 px on 732×300.
- No new fonts beyond Gowun Batang. Do not touch Phaser bitmap/canvas text except speech bubbles if they are DOM; if bubbles are canvas text, use the same family via `Text` style and verify the webfont is loaded before first draw (document.fonts.ready).
- Performance: one woff2 (~1 MB Korean subset is acceptable; prefer the fontsource subset files, which are split by unicode-range) — measure first-paint on the phone preset; if LCP worsens > 200 ms, load the font async with swap and keep Pretendard as the first paint.

## test / report
Captures: loading, story card 1, cut-tori viewer, morning (portrait+landscape), a passive bubble in play, 732×300 morning. Acceptance item "typography: Gowun Batang text / Pretendard UI". DECISION_LOG "2026-11-30 16:48 글꼴: 고운바탕(글) + Pretendard(UI)". Skill `visual-audio.md` font line updated → zip → report with ETA.

// 스테이지 승패 (순수 로직, 2026-11-12 새 기획)
//  - 게임 오버: 하트 0(라이언: 0개가 되면 게임 오버) 또는 중앙 광원 꺼짐
//  - 시간이 다 되면(아침): 하트 1개 이상 + 광원이 켜져 있으면 기본 승리,
//    거기에 중앙 광원이 '밝음'(광도 = HP 비례 50) 이상이고 모든 등불이 켜져 있으면 완전 승리
//    (2026-11-14: 등불은 저절로 줄고 켜진 동안 다시 채울 수 없어 '밝음 이상'이 운에 달림 → '켜져 있음'으로, 제안)
import { BAND_BRIGHT, bandOf } from './lightLevel';

export type StageOutcome = 'victory' | 'complete' | 'over';
/** boss = 노월을 진정시킴, tutorial = 튜토리얼을 마침 (2026-11-13) */
export type EndReason = 'time' | 'hearts' | 'central' | 'boss' | 'tutorial';

export interface OutcomeInput {
  timeUp: boolean;
  hearts: number;
  centralOut: boolean;
  centralLevel: number;
  /** 각 등불이 켜져 있는지 */
  stationsOn: readonly boolean[];
  bands: readonly [number, number, number];
}

/**
 * 중앙 광원이 꺼지면 하트 하나 (2026-12-01 라이언 — 루미가 쓰러질 때와 같은 규칙, '한 밤 한 번'·'하트 2개 이상' 조건 없앰):
 * 루미가 쓰러지거나 중앙 빛이 꺼지면 하트를 하나 써요. 하트가 다 닳으면 밤이 끝나요.
 *  - 런의 밤(allowed)·켜 둠(enabled)이면 하트 −1 → 남은 하트가 있으면 광원을 되살림(revive), 마지막 하트였으면 하트 0 = 그 밤 끝
 *  - 튜토리얼·트라이얼(allowed false)·꺼 둠이면 하트는 그대로(광원이 꺼진 채 = 예전처럼 끝)
 */
export function sourceOutResult(cfg: { enabled: boolean }, s: { allowed: boolean; hearts: number }): { revive: boolean; hearts: number } {
  if (!cfg.enabled || !s.allowed || s.hearts <= 0) return { revive: false, hearts: s.hearts };
  return { revive: s.hearts >= 2, hearts: s.hearts - 1 };
}

/** 지금 광원이 꺼지면 되살아나는가 (첫 '낮음' 안내를 띄울지) */
export function canReviveSource(cfg: { enabled: boolean }, s: { allowed: boolean; hearts: number }): boolean {
  return sourceOutResult(cfg, s).revive;
}

export function judgeStage(s: OutcomeInput): { outcome: StageOutcome; reason: EndReason } | null {
  // 광원이 꺼져 마지막 하트를 썼으면(하트 0 + 꺼짐) 결과는 '중앙 광원이 잠들었어요' (2026-12-01)
  if (s.centralOut) return { outcome: 'over', reason: 'central' };
  if (s.hearts <= 0) return { outcome: 'over', reason: 'hearts' };
  if (!s.timeUp) return null;
  const bright = (v: number) => bandOf(v, s.bands) >= BAND_BRIGHT;
  const complete = bright(s.centralLevel) && s.stationsOn.every(Boolean);
  return { outcome: complete ? 'complete' : 'victory', reason: 'time' };
}

// 중앙 광원이 꺼지면 하트 하나 (2026-11-24 다듬기 1차 → 2026-12-01 라이언: 루미가 쓰러질 때와 같은 규칙 — 한 밤 한 번·하트 2개 이상 조건 없앰)
// PlayScene을 600줄 아래로 유지하려고 떼어 낸 조립 조각. 판정은 systems/stageOutcome.ts sourceOutResult.
//  - 중앙 광원 HP가 0이 되는 순간(런의 밤): 하트 −1 → 남은 하트가 있으면 광원 HP hpRatio(40%), 무적 invulnSec,
//    빛기둥(루미 부활과 같은 fx-respawn)과 함께 1.5초 동안 광원 둘레 pushRadius 안의 적을 밀어냄(0·0.5·1.0초 세 번)
//  - 마지막 하트였으면 하트 0 + 광원 꺼짐 = 그 밤 끝(결과 '중앙 광원이 잠들었어요'). 한 밤에 몇 번이든
//  - 이야기: 루미는 광원의 파편이라 제 빛(하트)으로 광원을 깨운다
//  - 안내 한 줄('광원이 잠들면 루미의 하트로 깨울 수 있어요'): 런의 밤에서 광원이 처음 '낮음'(광도 25 아래)으로 떨어졌을 때 되살릴 수 있으면 그 밤에 한 번
import { bus } from '../../core/events';
import { GameData } from '../../data';
import type { Enemy } from '../../entities/enemies/Enemy';
import type { CentralSource } from '../../entities/CentralSource';
import type { LightFx } from '../../entities/LightFx';
import { canReviveSource, sourceOutResult } from '../../systems/stageOutcome';
import type { Vitals } from '../../systems/vitals';

const CFG = GameData.game;
/** 밀어내는 시간과 간격 (지시서 1.5초) */
const PUSH_SEC = 1.5;
const PUSH_EVERY = 0.5;
/** 광원 판정 점에서 받침 바닥까지 (entities/CentralSource FOOT_BELOW) */
const FOOT_BELOW = 50;

export class SourceRevive {
  /** 이번 밤에 되살린 횟수 */
  used = 0;
  private pushLeft = 0;
  private pushTimer = 0;
  private hinted = false;

  /** @param allowed 런의 밤일 때만 (튜토리얼·트라이얼은 없음) */
  constructor(private readonly allowed: boolean) {}

  /** 광원이 꺼진 이 프레임: 하트 하나를 쓰고, 남았으면 되살린다 @returns 하트가 바뀌었으면 true */
  tryRevive(central: CentralSource, vitals: Vitals, fx: LightFx, enemies: readonly Enemy[]): boolean {
    if (!central.state.out) return false;
    const cfg = CFG.run.sourceRevive;
    const r = sourceOutResult(cfg, { allowed: this.allowed, hearts: vitals.hearts });
    if (r.hearts === vitals.hearts) return false;
    vitals.loseHeart();
    if (!r.revive) return true; // 마지막 하트 — 광원은 꺼진 채, 그 밤 끝
    this.used += 1;
    central.state.revive(cfg.hpRatio, cfg.invulnSec);
    central.revived();
    fx.respawn(central.pos.x, central.pos.y + FOOT_BELOW);
    this.pushLeft = PUSH_SEC;
    this.pushTimer = 0;
    this.push(central, enemies);
    bus.emit('central:revived', { hearts: vitals.hearts });
    return true;
  }

  /** 되살린 뒤 1.5초 동안 둘레의 적을 밀어낸다 */
  update(dt: number, central: CentralSource, enemies: readonly Enemy[], vitals: Vitals): void {
    if (!this.hinted && !central.state.out && central.state.light < CFG.lightLevels.bands[0]) {
      this.hinted = true;
      const cfg = CFG.run.sourceRevive;
      if (canReviveSource(cfg, { allowed: this.allowed, hearts: vitals.hearts })) bus.emit('central:reviveHint');
    }
    if (this.pushLeft <= 0) return;
    this.pushLeft -= dt;
    this.pushTimer += dt;
    if (this.pushTimer < PUSH_EVERY || this.pushLeft <= 0) return;
    this.pushTimer = 0;
    this.push(central, enemies);
  }

  private push(central: CentralSource, enemies: readonly Enemy[]): void {
    const at = central.pos;
    const r = CFG.run.sourceRevive.pushRadius;
    for (const e of enemies) {
      if (Math.hypot(e.x - at.x, e.y - at.y) > r) continue;
      e.hitByLight(0, CFG.player.respawnPush, CFG.light.stunSec * 2, { from: at, home: at });
    }
  }
}

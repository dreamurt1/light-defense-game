// 빛 겨누기 입력 (PlayScene에서 떼어 냄, 2026-11-18): 빛 스틱 겨눔 · 화면(마우스·터치패드·폰) 끌기 → 매 프레임 부채꼴을 그린다.
// 한 번 누름 = 한 발(2026-11-30 라이언 — 옛 반자동 연속 발사 없앰), 실제 발사는 PlayScene.fire가 한다.
import { GameData } from '../../data';
import type { AimGuide } from '../../entities/AimGuide';
import type { DesktopControls } from '../../input/DesktopControls';
import { dragAim } from '../../systems/aimStick';
import { FireBuffer } from '../../systems/fireBuffer';
import type { Vec } from '../../systems/fan';

const CTRL = GameData.game.controls;

type Fire = (angle: number | null, reach: number) => boolean;

export class Aiming {
  /** 빛 스틱으로 겨누는 방향과 끈 정도(0~1). 겨누지 않으면 null */
  stick: { angle: number; power: number } | null = null;
  /** 빛 대기 중에 들어온 탭·놓기 (2026-11-27 라이언: 노트북 터치패드로 톡톡 탭하면 공격이 잘 안 먹힘) */
  readonly queued = new FireBuffer<{ angle: number | null; reach: number }>(CTRL.fireBufferSec);
  constructor(
    private readonly desktop: DesktopControls,
    private readonly guide: AimGuide,
  ) {}

  /** PC 마우스 끌기: 등불지기에서 커서 쪽으로, 커서까지의 거리만큼(사거리를 넘지 않음). 등불지기 바로 위면 null = 취소 */
  mouse(origin: Vec, point: Vec, range: number): { angle: number; range: number } | null {
    return dragAim(origin, point, range, CTRL.mouseCancelRadius);
  }

  /** 탭·놓기 한 발(빛 스틱 놓기·짧은 탭·PC 클릭 — 모두 떼는 순간, 2026-11-30): 빛이 대기 중이라 못 쐈으면 버리지 않고 예약 — 대기가 끝나는 순간 쏜다 */
  shoot(angle: number | null, reach: number, light: { ready: boolean; cooldownLeft: number }, fire: Fire): void {
    if (!fire(angle, reach) && !light.ready) this.queued.hold({ angle, reach }, light.cooldownLeft);
  }

  /** 매 프레임: 예약한 한 발을 빛이 준비되면 쏜다 */
  flush(dt: number, ready: boolean, fire: Fire): void {
    const q = this.queued.take(dt, ready);
    if (q) fire(q.angle, q.reach);
  }

  /** 일시정지: 끌던 마우스·예약한 한 발을 버린다 (다시 시작한 순간 빛이 나가지 않게) */
  cancel(): void {
    this.desktop.cancel();
    this.queued.clear();
  }

  /** 매 프레임: 끌어 겨누는 동안만 부채꼴을 그린다 — 빛 스틱 겨눔이 우선, 아니면 화면 끌기 (2026-11-30: 사거리 원·반자동 없음) */
  update(origin: Vec, range: number, ready: boolean, down: boolean): void {
    const stick = this.stick;
    const drag = stick ? null : this.desktop.dragPoint();
    const mouse = drag ? this.mouse(origin, drag, range) : null;
    const aim = down ? null : (stick?.angle ?? mouse?.angle ?? null);
    const reach = stick ? stick.power * range : (mouse?.range ?? range);
    this.guide.draw(origin, aim, reach, ready);
  }
}

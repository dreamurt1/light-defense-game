// 등불을 켜면 작은 '+빛'이 그 등불에서 중앙 광원으로 날아간다 (2026-12-01 라이언 — 기획 order-onboarding-tips §5):
// 등불이 중앙 빛을 채운다는 걸 눈으로 알게. 0.6초, 호박빛(AMBER), 화면 글꼴(Pretendard). 움직임 줄이기 = 등불 위에서 떠올랐다 사라짐만.
// PlayScene을 600줄 아래로 두려고 떼어 낸 조각 — station:lit을 스스로 듣고, 장면이 끝나면 듣기를 끊는다.
// 처음 쓸 때 끊기지 않게(글자 텍스처 첫 생성) 장면을 만들 때 두 개를 미리 만들어 둔다.
import type Phaser from 'phaser';
import { bus } from '../../core/events';
import { prefersReducedMotion } from '../../ui/dom';
import type { Vec } from '../../systems/fan';

const FLY_MS = 600;
const POOL = 2;
const DEPTH = 9000;

export class LightFloat {
  private readonly texts: Phaser.GameObjects.Text[] = [];
  private next = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly target: () => Vec,
  ) {
    for (let i = 0; i < POOL; i++) {
      this.texts.push(
        scene.add
          .text(0, 0, '+빛', { fontFamily: '"Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif', fontSize: '26px', fontStyle: 'bold', color: '#FFC857', stroke: '#3a2a12', strokeThickness: 4 })
          .setOrigin(0.5)
          .setDepth(DEPTH)
          .setVisible(false),
      );
    }
    const off = bus.on('station:lit', (e) => this.fly(e));
    scene.events.once('shutdown', off);
  }

  private fly(from: Vec): void {
    const t = this.texts[this.next++ % POOL];
    this.scene.tweens.killTweensOf(t);
    t.setPosition(from.x, from.y - 40).setAlpha(1).setScale(1).setVisible(true);
    if (prefersReducedMotion()) {
      this.scene.tweens.add({ targets: t, y: from.y - 70, alpha: 0, duration: FLY_MS, ease: 'Sine.easeOut', onComplete: () => t.setVisible(false) });
      return;
    }
    const to = this.target();
    this.scene.tweens.add({ targets: t, x: to.x, y: to.y - 70, scale: 0.85, duration: FLY_MS, ease: 'Sine.easeInOut', onComplete: () => t.setVisible(false) });
    this.scene.tweens.add({ targets: t, alpha: 0, delay: FLY_MS * 0.7, duration: FLY_MS * 0.3 });
  }
}

// 화면 누름 조작 (PC 마우스·터치패드 탭·폰 화면 터치 — 2026-11-30 라이언: 빛 스틱과 똑같이, 모든 기기 같게):
//  - 누르는 순간엔 쏘지 않는다 — 끌어 겨누려는 누름과 구분하려고(누르자마자 쏘면 끌기 전에 한 발이 먼저 나감)
//  - 한 번 누름 = 한 발(남발 막기, 2026-11-30 라이언 "길게 눌러도 한 번만"): 끌지 않고 떼면(짧게든 길게든) 자동 조준 한 발
//    (release(null) — 반경 안 가장 가까운 적, 없으면 걷던 쪽, PlayScene이 정함). 길게 누르고 있어도 계속 쏘지 않는다(옛 반자동 없앰)
//  - 누른 채 DRAG_PX 넘게 끌면 겨눔: 부채꼴이 커서 쪽으로 보이고(dragPoint), 놓으면 그쪽으로 한 발(release(점), 루미 위에서 놓으면 취소)
//  - 스페이스: 누를 때마다 자동 조준 한 발(key — 키보드는 끌기가 없어 누르는 순간, 누르고 있어도 한 발)
// WASD·방향키로 걷는다(2026-11-06 라이언 지시는 누르고·끌고·놓기 — 끌어 겨누기는 그대로).
// 폰 화면 터치(2026-11-27부터): 스틱 원·HUD는 DOM이 먼저 받으므로 여기 오는 건 판 위 터치뿐, 가장자리 당겨 뒤로가기 자리(양옆 24px)는 뺀다.
import Phaser from 'phaser';
import { keysVector } from '../systems/movement';
import type { Vec } from '../systems/fan';

type KeyName = 'w' | 'a' | 's' | 'd' | 'up' | 'down' | 'left' | 'right' | 'space';

/** 이만큼(화면 px) 넘게 끌어야 겨눔 — 탭하며 손가락·커서가 조금 밀려도 탭 그대로 */
const DRAG_PX = 24;
/** 가장자리 당겨 뒤로가기 자리 (ui/EdgeSwipe.ts와 같은 24px, 화면 px) */
const EDGE_PX = 24;

const typing = (): boolean => document.activeElement instanceof HTMLInputElement;

export class DesktopControls {
  private readonly keys: Record<KeyName, Phaser.Input.Keyboard.Key> | null;
  /** 누르고 있는 포인터 (멀티터치는 첫 손가락만). 누르지 않으면 null */
  private id: number | null = null;
  /** 누른 자리·지금 자리 (화면 좌표 — 걷는 동안 카메라가 움직여도 마을 좌표를 매 프레임 다시 계산하려고) */
  private start: Vec | null = null;
  private screen: Vec | null = null;
  private dragging = false;

  constructor(
    private readonly scene: Phaser.Scene,
    on: { release: (worldPoint: Vec | null) => void; key: () => void },
  ) {
    const KC = Phaser.Input.Keyboard.KeyCodes;
    this.keys =
      (scene.input.keyboard?.addKeys({
        w: KC.W,
        a: KC.A,
        s: KC.S,
        d: KC.D,
        up: KC.UP,
        down: KC.DOWN,
        left: KC.LEFT,
        right: KC.RIGHT,
        space: KC.SPACE, // 누를 때마다 자동 조준 한 발 (2026-11-30 — 누르고 있어도 한 발)
        // 키를 가로채지 않는다: 일시정지 중 설정의 닉네임 입력란에 W·A·S·D도 써져야 한다
      }, false) as Record<KeyName, Phaser.Input.Keyboard.Key> | undefined) ?? null;
    // Key의 'down'은 누르는 순간 한 번만 온다(누르고 있는 동안의 자동 반복은 오지 않음)
    this.keys?.space.on('down', () => {
      if (!typing()) on.key();
    });

    scene.input.on(Phaser.Input.Events.POINTER_DOWN, (p: Phaser.Input.Pointer) => {
      // 잡고 있던 손가락이 뗀 신호 없이 사라졌으면(시스템 제스처·알림창에 빼앗긴 터치) 놓은 것으로 — 화면 누르기가 먹통으로 남지 않게(2026-12-02 점검)
      // (같은 포인터가 다시 눌렸으면 = 앞의 뗌을 놓친 것)
      if (this.id !== null && (p.id === this.id || !scene.input.manager.pointers.some((q) => q.id === this.id && q.isDown))) this.reset();
      if (this.id !== null) return;
      // 마우스는 왼쪽(주) 버튼만 — 터치패드 탭은 누름 정보가 0으로 올 때가 있어 button도 본다
      if (!p.wasTouch && !(p.leftButtonDown() || p.button === 0)) return;
      if (p.wasTouch && this.atEdge(p.x)) return;
      this.id = p.id;
      this.start = { x: p.x, y: p.y };
      this.screen = { x: p.x, y: p.y };
      this.dragging = false;
    });
    scene.input.on(Phaser.Input.Events.POINTER_MOVE, (p: Phaser.Input.Pointer) => {
      if (p.id !== this.id || !this.screen || !this.start) return;
      this.screen = { x: p.x, y: p.y };
      if (!this.dragging && Math.hypot(p.x - this.start.x, p.y - this.start.y) > DRAG_PX * this.scale) this.dragging = true;
    });
    // 캔버스 밖(HUD 위 등)에서 놓아도 끝난다
    const release = (p: Phaser.Input.Pointer) => {
      if (p.id !== this.id) return;
      const at = this.dragging ? this.dragPoint() : null;
      this.reset();
      on.release(at);
    };
    scene.input.on(Phaser.Input.Events.POINTER_UP, release);
    scene.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, release);
  }

  /** 화면 px → 게임 px */
  private get scale(): number {
    return this.scene.scale.displayScale.x || 1;
  }

  private atEdge(x: number): boolean {
    const e = EDGE_PX * this.scale;
    return x < e || x > this.scene.scale.width - e;
  }

  private reset(): void {
    this.id = null;
    this.start = null;
    this.screen = null;
    this.dragging = false;
  }

  /** 키보드 걷기 입력 (길이 0 또는 1) */
  get move(): Vec {
    const k = this.keys;
    // 입력란에 글자를 쓰는 중이면 걷지 않는다
    if (!k || typing()) return { x: 0, y: 0 };
    return keysVector(k.a.isDown || k.left.isDown, k.d.isDown || k.right.isDown, k.w.isDown || k.up.isDown, k.s.isDown || k.down.isDown);
  }

  /** 끌어 겨누는 중이면 커서가 가리키는 마을 좌표, 아니면 null */
  dragPoint(): Vec | null {
    if (!this.screen || !this.dragging) return null;
    const p = this.scene.cameras.main.getWorldPoint(this.screen.x, this.screen.y);
    return { x: p.x, y: p.y };
  }

  /** 일시정지·판 끝: 누르던 것을 쏘지 않고 버린다 */
  cancel(): void {
    this.reset();
  }
}

// 내 사진 (2026-11-30 라이언 — 기획 order-showcase-ranking-profile §A.1, 2026-12-01 기획 1201-0750 D): 기기 사진을 이 기기 안에서만 다룬다.
//  - 고른 파일 → 캔버스에 가운데 정사각형으로 잘라 128×128 → JPEG(품질 0.8부터 낮춰 가며 20KB 이하). 다시 그리므로 EXIF(촬영 위치 등)는 남지 않는다.
//  - 어디에도 올리지 않는다(localStorage에만). 지난 밤들 줄에는 64px 작은 그림만, 기록 내보내기에는 넣지 않는다.
import { PHOTO_MAX_BYTES, PHOTO_PX, PHOTO_THUMB_PX, dataUrlBytes, squareCrop } from '../systems/myRecords';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('사진을 읽지 못함'));
    img.src = src;
  });
}

function encode(img: CanvasImageSource, w: number, h: number, px: number, maxBytes: number): string {
  const c = document.createElement('canvas');
  c.width = px;
  c.height = px;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('캔버스 없음');
  const { sx, sy, size } = squareCrop(w, h);
  ctx.fillStyle = '#2A2F5A';
  ctx.fillRect(0, 0, px, px);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, size, size, 0, 0, px, px);
  let q = 0.8;
  let url = c.toDataURL('image/jpeg', q);
  while (dataUrlBytes(url) > maxBytes && q > 0.3) {
    q -= 0.1;
    url = c.toDataURL('image/jpeg', q);
  }
  return url;
}

/** 고른 파일 → 128px JPEG data URL (20KB 이하). 그림이 아니면 null */
export async function photoFromFile(file: File): Promise<string | null> {
  if (!file.type.startsWith('image/')) return null;
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    if (!img.naturalWidth || !img.naturalHeight) return null;
    const out = encode(img, img.naturalWidth, img.naturalHeight, PHOTO_PX, PHOTO_MAX_BYTES);
    return dataUrlBytes(out) <= PHOTO_MAX_BYTES ? out : null;
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** 지난 밤들 줄에 남길 64px 작은 그림 */
export async function photoThumb(dataUrl: string): Promise<string | undefined> {
  try {
    const img = await loadImage(dataUrl);
    return encode(img, img.naturalWidth, img.naturalHeight, PHOTO_THUMB_PX, 6 * 1024);
  } catch {
    return undefined;
  }
}

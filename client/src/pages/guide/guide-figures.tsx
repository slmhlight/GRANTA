/*
 * 가이드 장 도표 — client/src/assets/guide/<id>.png (scripts/guide-figures/*.py 가 생성).
 * 캡션은 본문 옆에 두려고 장 파일에서 prop 으로 준다(파일 이름 = id). 확대 보기는 ZoomFigure 와 같다.
 */
import type { ReactElement } from 'react';
import { ZoomFigure, captionHead } from './ZoomFigure';

const pngs = import.meta.glob('../../assets/guide/*.png', { eager: true, import: 'default' }) as Record<string, string>;
const URLS: Record<string, string> = {};
for (const [p, url] of Object.entries(pngs)) URLS[p.split('/').pop()!.replace(/\.png$/, '')] = url;

export const GUIDE_FIGURE_IDS = Object.keys(URLS);

export function GuideFigure({ id, caption }: { id: string; caption: string }): ReactElement | null {
  const src = URLS[id];
  if (!src) return null;
  return <ZoomFigure src={src} alt={captionHead(caption)} caption={caption} zoomId={id} />;
}

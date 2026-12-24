/*
 * 가이드 장 도표와 사진 — client/src/assets/guide/<id>.(png|jpg).
 *   PNG 는 scripts/guide-figures/*.py 가 그린 도표, JPG(ph-*)는 공개 논문·공공 저작물의 사진이다.
 * 캡션은 본문 옆에 두려고 장 파일에서 prop 으로 준다(파일 이름 = id). 사진은 credit·href·license 로 출처를 함께 적는다.
 */
import type { ReactElement } from 'react';
import { ExtLink } from './components';
import { ZoomFigure, captionHead } from './ZoomFigure';

const files = import.meta.glob('../../assets/guide/*.{png,jpg}', { eager: true, import: 'default' }) as Record<string, string>;
const URLS: Record<string, string> = {};
for (const [p, url] of Object.entries(files)) URLS[p.split('/').pop()!.replace(/\.(png|jpg)$/, '')] = url;

export const GUIDE_FIGURE_IDS = Object.keys(URLS);

const LICENSES = { 'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/', '퍼블릭 도메인': null } as const;

export function GuideFigure({ id, caption, credit, href, license = 'CC BY 4.0' }: {
  id: string; caption: string; credit?: string; href?: string; license?: keyof typeof LICENSES;
}): ReactElement | null {
  const src = URLS[id];
  if (!src) return null;
  const lic = LICENSES[license];
  const source = credit && href
    ? <>사진: <ExtLink href={href}>{credit}</ExtLink> · {lic ? <ExtLink href={lic}>{license}</ExtLink> : license}</>
    : undefined;
  return <ZoomFigure src={src} alt={captionHead(caption)} caption={caption} credit={source} zoomId={id} />;
}

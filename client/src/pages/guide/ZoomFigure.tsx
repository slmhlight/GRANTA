/*
 * 확대 보기 도표 — 용어 사전 도표와 가이드 장 도표가 같이 쓴다.
 * 확대 폭은 원본 픽셀 폭(최대 ZOOM_MAX) — 가장 좁은 도표(약 900px)도 본문 폭(약 700px)보다 커지고,
 * 넓은 도표는 대화상자 폭에 맞춰 원본의 절반 이상으로 보인다. 화면보다 넓으면 가로 스크롤한다.
 */
import { useState, type ReactElement, type ReactNode } from 'react';
import { ZoomIn } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

/** "그림 · " 접두를 뗀 캡션 첫 문장 — img alt·확대 제목. 소수점 오인 방지: 마침표 뒤 공백/끝만 문장 경계. */
export function captionHead(caption: string): string {
  const s = caption.replace(/^그림\s*·\s*/, '');
  const m = s.match(/^(.*?[.。](?:\s|$))/);
  return (m ? m[1] : s).trim();
}

export function ZoomFigure({ src, alt, caption, credit, zoomId }: { src: string; alt: string; caption?: string; credit?: ReactNode; zoomId: string }): ReactElement {
  const capId = caption ? `figcap-${zoomId}` : undefined;
  return (
    <figure className="my-4 rounded-lg border border-border bg-card/60 p-3">
      <Dialog>
        <DialogTrigger asChild>
          <button type="button" aria-describedby={capId} data-figure-zoom={zoomId}
            className="group relative block w-full cursor-zoom-in rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <img src={src} alt={alt} className="w-full h-auto rounded" loading="lazy" />
            <span aria-hidden className="mt-1 flex items-center justify-end gap-1 text-[11px] text-muted-foreground group-hover:text-accent">
              <ZoomIn className="size-3" />크게 보기
            </span>
          </button>
        </DialogTrigger>
        <FigureZoom src={src} title={alt} caption={caption} />
      </Dialog>
      {caption && <figcaption id={capId} className="text-[11px] text-muted-foreground mt-1.5 leading-snug">{caption}</figcaption>}
      {credit && <p className="text-[11px] text-muted-foreground mt-1 leading-snug">{credit}</p>}
    </figure>
  );
}

/** 대화상자 최대 폭(1240px)에서 여백을 뺀 값. */
const ZOOM_MAX = 1200;

function FigureZoom({ src, title, caption }: { src: string; title: string; caption?: string }) {
  const [natural, setNatural] = useState<number>();
  return (
    <DialogContent className="sm:max-w-[min(1240px,calc(100vw-2rem))] max-h-[92vh] grid-rows-[auto_minmax(0,1fr)_auto] gap-2 p-3">
      <DialogTitle className="pr-8 text-sm leading-snug">{title}</DialogTitle>
      <div className="min-h-0 overflow-auto rounded border border-border bg-white">
        <img src={src} alt="" onLoad={(e) => setNatural(e.currentTarget.naturalWidth)}
          style={natural ? { width: Math.min(natural, ZOOM_MAX), maxWidth: 'none' } : undefined} className="block h-auto" />
      </div>
      {caption ? <DialogDescription className="text-[12.5px] leading-snug">{caption}</DialogDescription>
        : <DialogDescription className="sr-only">{title}</DialogDescription>}
    </DialogContent>
  );
}

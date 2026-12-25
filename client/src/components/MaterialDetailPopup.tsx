/*
 * Floating, draggable Material Detail popup.
 * Desktop: a non-modal floating window (no opaque backdrop) so the Ashby chart and
 *          the Compare panel stay fully visible/interactive behind it; drag by the header.
 * Mobile : full-screen overlay (dragging makes no sense on a small screen).
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { MaterialDetail } from '@/components/MaterialDetail';
import type { Material } from '@/lib/materials';
import { useL } from '@/lib/i18n';

const WIDTH = 430;

export function MaterialDetailPopup({
  material,
  compareList,
  onToggleCompare,
  onClose,
  onBack,
  allMaterials,
  favorites,
  onToggleFavorite,
  onSelectMaterial,
  onPin,
  isPinned,
  initialPos,
  tab,
  onTabChange,
  openSectionsCsv,
  onOpenSectionsChange,
}: {
  material: Material | null;
  compareList: string[];
  onToggleCompare: (id: string) => void;
  onClose: () => void;
  /** R227/E14 — 링크 네비게이션 back-stack (이전 재료로 복귀). */
  onBack?: () => void;
  /** R53a — Radar 정규화 base 에 사용. */
  allMaterials?: Material[];
  /** R69 A — 즐겨찾기 props 패스스루. */
  favorites?: Set<string>;
  onToggleFavorite?: (id: string) => void;
  /** R148 — 유사 재료 클릭 시 그 재료로 전환. */
  onSelectMaterial?: (id: string) => void;
  /** R204 #1 — multi-stack pin */
  onPin?: (m: Material) => void;
  isPinned?: boolean;
  /** R204 #1 — pinned popup 초기 위치 (auto-stagger 용) */
  initialPos?: { x: number; y: number };
  /** R227/E14 — 활성 탭 제어(뒤로가기 시 탭 복원). */
  tab?: string;
  onTabChange?: (tab: string) => void;
  /** R227/E14 — 접힘 섹션 펼침 상태(뒤로가기 시 복원). */
  openSectionsCsv?: string | null;
  onOpenSectionsChange?: (csv: string) => void;
}) {
  const L = useL();
  const [pos, setPos] = useState<{ x: number; y: number } | null>(initialPos ?? null);
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches
  );
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const on = () => setIsDesktop(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  /* AUD R16 — 포커스 관리: 팝업이 열리면 포커스를 안으로(제목 영역), 닫히면 열기 전 요소로 되돌린다.
     키보드 사용자가 표에서 Enter 로 연 뒤 Tab 이 여전히 표에 남아 있던 문제. Esc 닫기는 MaterialDetail 이 담당. */
  const shellRef = useRef<HTMLDivElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const materialId = material?.id ?? null;
  useEffect(() => {
    if (!materialId) return;
    openerRef.current = (document.activeElement as HTMLElement | null) ?? null;
    const t = setTimeout(() => shellRef.current?.focus({ preventScroll: true }), 0);
    return () => {
      clearTimeout(t);
      const back = openerRef.current;
      if (back && document.contains(back) && typeof back.focus === 'function') back.focus({ preventScroll: true });
    };
  }, [materialId]);

  const startDrag = (e: React.PointerEvent<HTMLElement> | React.MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement | null)?.closest?.('button, a')) return; // ignore clicks on close button / links
    e.preventDefault();
    const shell = (e.currentTarget as HTMLElement | null)?.closest?.('[data-detail-popup]') as HTMLElement | null;
    const rect = shell?.getBoundingClientRect();
    const startX = e.clientX, startY = e.clientY;
    const baseX = rect ? rect.left : 0, baseY = rect ? rect.top : 0;
    const onMove = (ev: PointerEvent) => {
      const nx = Math.max(8, Math.min(window.innerWidth - 100, baseX + (ev.clientX - startX)));
      const ny = Math.max(8, Math.min(window.innerHeight - 60, baseY + (ev.clientY - startY)));
      setPos({ x: nx, y: ny });
    };
    const stop = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', stop);
      document.body.style.userSelect = '';
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', stop);
    document.body.style.userSelect = 'none';
  };

  if (!material) return null;

  if (!isDesktop) {
    /* R101 — 모바일 Detail 영역: 상단 헤더 (h-12) 아래 ~ 하단 nav (50px) 위 로 한정.
       이전 `fixed inset-0` 은 헤더·하단 nav 까지 가려 다른 view 로 이동 불가. (Compare 와 동일한 패턴) */
    return (
      <div ref={shellRef} tabIndex={-1} role="dialog" aria-label={L(`${material.name} 상세`, `${material.name} details`)} className="fixed top-12 left-0 right-0 bottom-[50px] z-40 bg-background overflow-auto outline-none">
        <MaterialDetail material={material} compareList={compareList} onToggleCompare={onToggleCompare} onClose={onClose} onBack={onBack} allMaterials={allMaterials} favorites={favorites} onToggleFavorite={onToggleFavorite} onSelectMaterial={onSelectMaterial} tab={tab} onTabChange={onTabChange} openSectionsCsv={openSectionsCsv} onOpenSectionsChange={onOpenSectionsChange} />
      </div>
    );
  }

  const style: CSSProperties = pos
    ? { left: pos.x, top: pos.y, width: WIDTH }
    : { left: '50%', top: 72, width: WIDTH, transform: 'translateX(-50%)' };

  return (
    <div
      ref={shellRef}
      tabIndex={-1}
      role="dialog"
      aria-label={L(`${material.name} 상세`, `${material.name} details`)}
      data-detail-popup
      className="fixed z-50 max-h-[84vh] rounded-lg border border-border shadow-2xl bg-background overflow-hidden flex flex-col ring-1 ring-black/5 outline-none"
      style={style}
    >
      <MaterialDetail
        material={material}
        compareList={compareList}
        onToggleCompare={onToggleCompare}
        onClose={onClose}
        onBack={onBack}
        floating
        dragHandleProps={{ onPointerDown: startDrag }}
        allMaterials={allMaterials}
        favorites={favorites}
        onToggleFavorite={onToggleFavorite}
        onSelectMaterial={onSelectMaterial}
        onPin={onPin}
        isPinned={isPinned}
        tab={tab}
        onTabChange={onTabChange}
        openSectionsCsv={openSectionsCsv}
        onOpenSectionsChange={onOpenSectionsChange}
      />
    </div>
  );
}

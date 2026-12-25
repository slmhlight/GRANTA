import { cn } from "@/lib/utils";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Component, ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  /* R120b — lazy 청크 로드 실패는 React 가 boundary 로 먼저 잡아 main.tsx 의 unhandledrejection
   * 가드(R120)가 발동하지 못한다 (실사고: 새 deploy 후 stale 탭이 옛 hash 청크 fetch → 404 →
   * "Failed to fetch dynamically imported module" 가 에러 화면으로 노출). boundary 에서도 동일한
   * 1회 자동 새로고침 + sessionStorage 루프 가드(R120 과 키 공유)로 복구한다. */
  componentDidCatch(error: Error) {
    const msg = String(error?.message || '');
    const isChunkError = /Failed to fetch dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk \d+ failed/i.test(msg);
    if (!isChunkError) return;
    try {
      const key = 'am_chunk_reload_attempt';   // R120(main.tsx)과 동일 키 — 두 경로 합산 1회 가드
      const last = Number(sessionStorage.getItem(key) || 0);
      const now = Date.now();
      if (now - last < 30_000) return;   // 30초 내 재발 = 진짜 결손 — 에러 화면 유지 (무한 루프 방지)
      sessionStorage.setItem(key, String(now));
    } catch { /* private mode — 루프 가드 불가 시 reload 생략 */ return; }
    console.warn('[R120b] Chunk load failed in error boundary, reloading for fresh bundle:', msg);
    window.location.reload();
  }

  render() {
    if (this.state.hasError) {
      /* 클래스 컴포넌트라 hook 을 못 쓴다 — LanguageProvider 가 적어 둔 문서 언어를 읽는다. */
      const L = (ko: string, en: string) => (document.documentElement.lang === 'en' ? en : ko);
      // R71 A — 친화적 에러 메시지 + 디버그 stack collapsible + diagnostic actions.
      const err = this.state.error;
      const isFetchError = err?.message?.match(/Failed to fetch|NetworkError|Load failed/i);
      const isTDZError = err?.message?.match(/before initialization|Cannot access/i);
      return (
        <div className="flex items-center justify-center min-h-screen p-8 bg-background">
          <div className="flex flex-col items-center w-full max-w-2xl p-8">
            <AlertTriangle size={48} className="text-destructive mb-6 flex-shrink-0" />
            <h2 className="text-xl mb-2 font-semibold">{L('예기치 못한 오류가 발생했습니다', 'Unexpected error')}</h2>
            <p className="text-sm text-muted-foreground mb-6 text-center">
              {isFetchError && L('네트워크 연결을 확인하거나 잠시 후 다시 시도해 주세요.', 'The data could not be loaded. Check your network and try again.')}
              {isTDZError && L('JavaScript 초기화 순서 오류. 캐시를 비우고 강력 새로고침 (Ctrl+F5) 을 권장합니다.', 'A script loaded in the wrong order. Clear the cache and hard-refresh (Ctrl+F5).')}
              {!isFetchError && !isTDZError && L('아래 액션 중 하나로 복구를 시도해 주세요.', 'Try one of the actions below.')}
            </p>
            <div className="flex flex-wrap gap-2 mb-6">
              <button
                onClick={() => window.location.reload()}
                className={cn('flex items-center gap-2 px-4 py-2 rounded-lg', 'bg-primary text-primary-foreground', 'hover:opacity-90 cursor-pointer')}
              >
                <RotateCcw size={16} /> {L('새로고침', 'Reload')}
              </button>
              <button
                onClick={() => { try { localStorage.clear(); } catch { /* ignore */ } window.location.reload(); }}
                className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-card text-foreground hover:bg-muted cursor-pointer"
                title={L('localStorage (collections·favorites·검색 기록) 비우고 새로고침', 'Clears collections, favorites and search history saved in this browser, then reloads')}
              >
                {L('저장 데이터 비우고 새로고침', 'Clear saved data and reload')}
              </button>
              <a
                href="/"
                className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-card text-foreground hover:bg-muted cursor-pointer"
              >
                {L('홈으로', 'Home')}
              </a>
            </div>
            <details className="w-full">
              <summary className="cursor-pointer text-xs text-muted-foreground hover:text-foreground">{L('기술 상세 (개발자용)', 'Technical details (for developers)')}</summary>
              <div className="p-4 mt-2 w-full rounded bg-muted overflow-auto">
                <pre className="text-[11px] text-muted-foreground whitespace-break-spaces">{err?.stack || err?.message || 'no error info'}</pre>
              </div>
            </details>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;

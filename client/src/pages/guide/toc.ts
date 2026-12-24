/*
 * R227/E14/H7 — 가이드 챕터 목차(TOC) SSOT. Guide 본문·사이드바·용어 페이지가 공유.
 */
import { Activity, AlertTriangle, BookMarked, BookOpen, BookText, ClipboardCheck, Compass, Database, Flame, Gauge, GitBranch, Layers, LineChart, ListChecks, Microscope, Ruler, Scale, Sigma, SlidersHorizontal, Target, type LucideIcon } from 'lucide-react';
import { GLOSSARY } from '@/lib/glossary';

export interface TocItem {
  id: string;
  n: number;
  /** 몇 부에 속하나 — PARTS 의 순번(1부터). */
  part: number;
  label: string;
  icon: LucideIcon;
}

/** 읽는 순서대로 묶은 부 이름. 사이드바와 홈 목차가 이 순서로 묶어 보인다. */
export const PARTS = ['고르기', '계산하기', '재료 알기', 'LPBF 로 옮기기', '재고 판정하기', '참고'];

// 글로서리 용어 수는 데이터에서 산출 — 용어 추가 시 라벨이 자동 갱신(하드코딩 staleness 방지).
const GLOSS_COUNT = Object.keys(GLOSSARY.terms).length;

/* 장 주소는 장 번호와 같다(id = `ch${n}`). 본문 파일 이름도 같다. 용어 사전만 번호 없이 chGloss. */
export const TOC: TocItem[] = [
  { id: 'ch1', n: 1, part: 1, label: '물성 사전', icon: BookOpen },
  { id: 'ch2', n: 2, part: 1, label: 'Ashby 재료 선택법과 차트', icon: LineChart },
  { id: 'ch3', n: 3, part: 1, label: '용도·환경별 후보 family', icon: Compass },
  { id: 'ch4', n: 4, part: 1, label: '실전 사례 16선 · 산업 사례 7선', icon: ListChecks },
  { id: 'ch5', n: 5, part: 2, label: '요구를 숫자로 · 안전계수', icon: Target },
  { id: 'ch6', n: 6, part: 2, label: '단면 · 보 · 비틀림 · 좌굴 · 압력', icon: Sigma },
  { id: 'ch7', n: 7, part: 2, label: '피로 · 노치 · 균열 · 고온 수명', icon: Activity },
  { id: 'ch8', n: 8, part: 2, label: '흔한 설계 실수 10선', icon: AlertTriangle },
  { id: 'ch9', n: 9, part: 3, label: '재료 family 기본론', icon: BookText },
  { id: 'ch10', n: 10, part: 3, label: '재료 개발 계보', icon: GitBranch },
  { id: 'ch11', n: 11, part: 4, label: '옮기는 순서 · 방향 · 후처리', icon: Layers },
  { id: 'ch12', n: 12, part: 4, label: '대체 판단과 환산', icon: Scale },
  { id: 'ch13', n: 13, part: 4, label: '공정 파라미터 개발', icon: SlidersHorizontal },
  { id: 'ch14', n: 14, part: 4, label: 'LPBF 부품 열처리', icon: Flame },
  { id: 'ch15', n: 15, part: 5, label: '측정의 기초 · 통계 · 시편', icon: Ruler },
  { id: 'ch16', n: 16, part: 5, label: '조성 · 조직 · 기공 · 분말 분석', icon: Microscope },
  { id: 'ch17', n: 17, part: 5, label: '기계 · 표면 · 응력 · 부식 시험', icon: Gauge },
  { id: 'ch18', n: 18, part: 5, label: '판정 · 파손 분석 · 인증', icon: ClipboardCheck },
  { id: 'ch19', n: 19, part: 6, label: '데이터시트 읽기 · 출처 · FAQ', icon: Database },
  { id: 'chGloss', n: 20, part: 6, label: `기술용어 사전 (${GLOSS_COUNT}종)`, icon: BookMarked },
];

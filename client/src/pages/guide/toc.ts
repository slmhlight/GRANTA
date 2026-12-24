/*
 * R227/E14/H7 — 가이드 챕터 목차(TOC) SSOT. Guide 본문·사이드바·용어 페이지가 공유.
 */
import { LineChart, ListChecks, Compass, BookOpen, Target, Sigma, AlertTriangle, Lightbulb, BookText, BookMarked, GitBranch, Layers, type LucideIcon } from 'lucide-react';
import { GLOSSARY } from '@/lib/glossary';

export interface TocItem {
  id: string;
  n: number;
  label: string;
  icon: LucideIcon;
}

// 글로서리 용어 수는 데이터에서 산출 — 용어 추가 시 라벨이 자동 갱신(하드코딩 staleness 방지).
const GLOSS_COUNT = Object.keys(GLOSSARY.terms).length;

/* 장 주소는 장 번호와 같다(id = `ch${n}`). 본문 파일 이름도 같다. 용어 사전만 번호 없이 chGloss. */
export const TOC: TocItem[] = [
  { id: 'ch1', n: 1, label: '실전 사례 16선 (앱 자동 연계)', icon: LineChart },
  { id: 'ch2', n: 2, label: 'Ashby 재료 선택법 + 차트 인터랙션', icon: ListChecks },
  { id: 'ch3', n: 3, label: '합금 family 빠른 매핑 + 환경 조건별 선택', icon: Compass },
  { id: 'ch4', n: 4, label: '물성 사전 + 열처리 글로서리', icon: BookOpen },
  { id: 'ch5', n: 5, label: '설계 요구를 물성 수치로 변환 + 안전계수 사전', icon: Target },
  { id: 'ch6', n: 6, label: '단면 성질 도감 (A · I · Z · J)', icon: Sigma },
  { id: 'ch7', n: 7, label: '보 하중·지지조건별 처짐 · 모멘트', icon: Sigma },
  { id: 'ch8', n: 8, label: '비틀림 · 좌굴 · 복합 · 압력', icon: Sigma },
  { id: 'ch9', n: 9, label: '흔한 설계 실수 10선 (실패 학습)', icon: AlertTriangle },
  { id: 'ch10', n: 10, label: 'AM 특화 — 이방성·HIP·후처리·분말', icon: Lightbulb },
  { id: 'ch11', n: 11, label: '인증·가공·시제품 시험 (산업 적용)', icon: ListChecks },
  { id: 'ch12', n: 12, label: '산업 case study 5선 — 추상에서 구체로', icon: LineChart },
  { id: 'ch13', n: 13, label: '데이터 해석·datasheet·출처·단위·FAQ', icon: BookText },
  { id: 'ch14', n: 14, label: '재료 family 기본론 (Steel · Al · Ti · Ni · Cu · KS)', icon: BookOpen },
  { id: 'ch15', n: 15, label: '재료 개발 계보 — 기존 소재에서 LPBF 까지', icon: GitBranch },
  { id: 'ch16', n: 16, label: 'LPBF 로 옮기기 — 파라미터 개발·열처리·측정', icon: Layers },
  { id: 'chGloss', n: 17, label: `기술용어 사전 (글로서리 ${GLOSS_COUNT}종)`, icon: BookMarked },
];

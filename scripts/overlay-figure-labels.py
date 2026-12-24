# -*- coding: utf-8 -*-
"""
H4k / H6 W3-11 — 생성 이미지 도표에 한글 라벨·리더선 합성.

배경: 생성 모델은 이미지 안 텍스트를 왜곡하고 한글은 사실상 불가하다. 그래서 원화는
**글자 없는 그림**으로 받고, 라벨·구역명·수치는 여기서 matplotlib 로 얹는다 —
기존 67 도표(gen-glossary-figures.py)와 같은 폰트·색·여백 규약을 공유해 톤이 붙는다.

입력:  data/figure-sources/<id>.png   (생성 원화, 커밋 — 재현 가능하게)
출력:  client/src/assets/glossary/<id>.png  (Vite 가 자동 번들, 게이트가 id 실재 검사)

실행:  python scripts/overlay-figure-labels.py [id ...]      (인자 없으면 전체)

좌표계: 모든 라벨 위치는 **트림된 원화의 정규화 좌표(0~1, 좌상단 원점)** 로 적는다 —
원화 크기가 바뀌어도 유지된다. `at` = 지시 대상(화살표 끝), `text` = 글상자 위치.
글상자를 이미지 밖(0 미만·1 초과)에 두면 흰 여백에 놓이고 리더선이 안으로 들어간다.

`row_split` 을 주면 그 높이에서 그림을 위/아래로 갈라 `row_gap` 만큼 흰 띠를 만든다
(2×2 판에서 아래 행 제목이 그림을 덮지 않게). 이때 **`at` 은 원화 좌표로 적으면 되고**
(아래 행이면 자동으로 gap 만큼 내려간다), 글상자·제목 y 는 최종 출력 좌표로 적는다.

폰트 주의: Malgun Gothic 에 ≈ ≳ 등 일부 수학기호가 없어 □ 로 깨진다 — 한글로 풀어 쓴다.
"""
import io
import json
import os
import sys

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import FancyArrowPatch

# ── 한글 폰트 (gen-glossary-figures.py 와 동일 규약) ────────────────────────
for _f in ["Malgun Gothic", "NanumGothic", "Batang", "Gulim"]:
    try:
        matplotlib.font_manager.findfont(_f, fallback_to_default=False)
        plt.rcParams["font.family"] = _f
        break
    except Exception:
        continue
plt.rcParams["axes.unicode_minus"] = False

ROOT = os.path.join(os.path.dirname(__file__), "..")
SRC = os.path.join(ROOT, "data", "figure-sources")
OUT = os.path.join(ROOT, "client", "src", "assets", "glossary")

# 팔레트 (gen-glossary-figures.py 상수와 동일)
C_AX = "#4a5568"     # 축·본문
C_G = "#c2621f"      # 주황 — 강조 2
C_A = "#2f6fb0"      # 청 — 강조 1
C_M = "#b4322a"      # 적 — 위험·결함
C_MUTE = "#8a96a3"   # 회 — 보조

TITLE_FS = 12.5      # 패널 제목
LABEL_FS = 10.0      # 콜아웃
NOTE_FS = 9.0        # 하단 주석


def trim_white(img, thr=0.95, pad=4):
    """흰 여백 자동 트림 — 생성물마다 다른 바깥 여백을 없애 배치를 안정화.

    thr 는 0.95 다. 생성 이미지는 여백에 눈에 안 보이는 옅은 화소를 흩뿌리는 일이 잦아
    0.985 로는 "여백도 내용"이라 판정해 트림이 통째로 실패한다(2026-09 재생성분에서
    wear-mechanisms 는 세로의 절반이, graphite-forms 는 가로의 4분의 1이 빈 띠로 남았다).
    0.95 는 실제 그림의 가장 옅은 색조(연한 청·회 채움)보다 아직 충분히 밝다."""
    if img.ndim == 3:
        lum = img[..., :3].mean(axis=2)
    else:
        lum = img
    mask = lum < thr
    rows = np.where(mask.any(axis=1))[0]
    cols = np.where(mask.any(axis=0))[0]
    if not len(rows) or not len(cols):
        return img
    r0, r1 = max(rows[0] - pad, 0), min(rows[-1] + pad + 1, img.shape[0])
    c0, c1 = max(cols[0] - pad, 0), min(cols[-1] + pad + 1, img.shape[1])
    return img[r0:r1, c0:c1]


def render(fig_id, spec):
    path = os.path.join(SRC, fig_id + ".png")
    if not os.path.exists(path):
        print("  skip (원화 없음):", os.path.relpath(path, ROOT))
        return False
    img = plt.imread(path)
    if "crop" in spec:   # (x0, y0, x1, y1) 정규화 — 생성물 구도 정리용
        h, w = img.shape[:2]
        x0, y0, x1, y1 = spec["crop"]
        img = img[int(y0 * h):int(y1 * h), int(x0 * w):int(x1 * w)]
    img = trim_white(img)
    h, w = img.shape[:2]
    ar = h / w

    m = spec.get("margin", {})
    ml, mr = m.get("l", 0.02), m.get("r", 0.02)
    mt, mb = m.get("t", 0.10), m.get("b", 0.04)

    split = spec.get("row_split")          # 행 분리 지점(원화 y) — 없으면 단일 이미지
    gap = spec.get("row_gap", 0.085) if split else 0.0
    total_h = 1 + gap                       # 출력 y 범위

    def oy(y):
        """원화 y → 출력 y (아래 행이면 gap 만큼 내림)."""
        return y + gap if (split is not None and y > split) else y

    base_w = 9.0
    fig_w = base_w * (1 + ml + mr)
    fig_h = base_w * ar * (total_h + mt + mb)
    fig = plt.figure(figsize=(fig_w, fig_h), facecolor="white")
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_axis_off()
    if split is None:
        ax.imshow(img, extent=[0, 1, 1, 0], aspect="auto", interpolation="lanczos")
    else:
        cut = int(split * h)
        ax.imshow(img[:cut], extent=[0, 1, split, 0], aspect="auto", interpolation="lanczos")
        ax.imshow(img[cut:], extent=[0, 1, total_h, split + gap], aspect="auto", interpolation="lanczos")
    # 정규화 좌표계로 고정 + 여백 확보 (y 는 위가 0)
    ax.set_xlim(-ml, 1 + mr)
    ax.set_ylim(total_h + mb, -mt)

    # 패널 구분선 (원화에 없거나 흐릴 때)
    for x in spec.get("vsep", []):
        for y0, y1 in ([(0, split), (split + gap, total_h)] if split is not None else [(0, 1)]):
            ax.plot([x, x], [y0, y1], color="white", lw=2.4, zorder=3)
            ax.plot([x, x], [y0, y1], color=C_MUTE, lw=0.7, alpha=0.55, zorder=4)
    for y in spec.get("hsep", []):
        ax.plot([0, 1], [oy(y), oy(y)], color="white", lw=2.4, zorder=3)
        ax.plot([0, 1], [oy(y), oy(y)], color=C_MUTE, lw=0.7, alpha=0.55, zorder=4)

    # 패널 제목 — 이미지 위쪽 흰 여백
    # zorder 는 콜아웃(7)보다 위 — 위 여백의 글상자에서 내려온 리더선이 제목 글자를
    # 가로질러도 글자가 위에 그려져 읽기를 방해하지 않는다.
    for t in spec.get("titles", []):
        ax.text(t["x"], t["y"], t["s"], fontsize=t.get("fs", TITLE_FS), color=t.get("c", C_AX),
                ha=t.get("ha", "center"), va="bottom", fontweight="bold", zorder=8, bbox=dict(fc="white", ec="none", pad=1.5))

    # 콜아웃 — 글상자 + 리더선
    for lb in spec.get("labels", []):
        col = lb.get("c", C_AX)
        tx, ty = lb["text"]
        bbox = dict(boxstyle="round,pad=0.28", fc="white", ec=col, lw=0.8, alpha=0.94)
        ax.annotate(
            lb["s"], xy=(lb["at"][0], oy(lb["at"][1])), xytext=(tx, ty),
            fontsize=lb.get("fs", LABEL_FS), color=col, ha=lb.get("ha", "center"),
            va=lb.get("va", "center"), bbox=bbox, zorder=7,
            arrowprops=dict(arrowstyle="-|>", color=col, lw=1.1,
                            shrinkA=2, shrinkB=3,
                            connectionstyle=lb.get("cs", "arc3,rad=0.0")),
        )

    # 화살표 (지시선만 — 글상자 없이)
    for ar_ in spec.get("arrows", []):
        ax.add_patch(FancyArrowPatch(ar_["a"], ar_["b"], arrowstyle="-|>", mutation_scale=13,
                                     color=ar_.get("c", C_AX), lw=1.2, zorder=6))

    # 자유 텍스트 (제목/주석)
    for t in spec.get("texts", []):
        ax.text(t["x"], t["y"], t["s"], fontsize=t.get("fs", NOTE_FS), color=t.get("c", C_MUTE),
                ha=t.get("ha", "left"), va=t.get("va", "top"), zorder=6,
                rotation=t.get("rot", 0), fontweight=t.get("fw", "normal"))

    out = os.path.join(OUT, fig_id + ".png")
    fig.savefig(out, dpi=200, facecolor="white", edgecolor="none", bbox_inches="tight", pad_inches=0.04)
    plt.close(fig)
    print("  saved:", os.path.relpath(out, ROOT))
    return True


# ══════════════════════════════════════════════════════════════════════════
# 도표별 라벨 명세
# ══════════════════════════════════════════════════════════════════════════
SPECS = {}

# ① 파면 4종 (2×2 사분면) — 아래 행 제목이 그림을 덮지 않게 흰 띠로 분리
SPECS["fractography-plate"] = {
    "margin": {"l": 0.015, "r": 0.015, "t": 0.075, "b": 0.20},
    "row_split": 0.5, "row_gap": 0.085,
    "vsep": [0.5],
    "titles": [
        {"x": 0.25, "y": -0.012, "s": "① 연성 파면 — 딤플(dimple)", "c": C_A},
        {"x": 0.75, "y": -0.012, "s": "② 취성 파면 — 벽개(cleavage)", "c": C_M},
        {"x": 0.25, "y": 0.573, "s": "③ 피로 파면 — 비치마크·스트라이에이션", "c": C_G},
        {"x": 0.75, "y": 0.573, "s": "④ 입계 파면 — 결정립 형상 그대로 분리", "c": C_AX},
    ],
    "labels": [
        {"s": "컵 모양 미세공동\n(소성변형의 흔적)", "at": (0.15, 0.16), "text": (0.115, 0.055), "c": C_A},
        {"s": "공동 바닥의 개재물 — 균열 발생 기점", "at": (0.235, 0.30), "text": (0.315, 0.435), "c": C_A},
        {"s": "리버 패턴 — 지류가 합류하는 쪽이\n균열 진행 방향", "at": (0.66, 0.14), "text": (0.695, 0.065), "c": C_M},
        {"s": "평탄한 벽개면 = 특정 결정면\n(소성변형 거의 없음)", "at": (0.88, 0.30), "text": (0.855, 0.435), "c": C_M},
        {"s": "기점(origin) — 여기서 시작해\n바깥으로 퍼졌다", "at": (0.055, 0.86), "text": (0.10, 1.10), "c": C_G, "fs": 9.5},
        {"s": "비치마크 — 하중 변동·정지 이력\n(육안으로 보이는 크기)", "at": (0.28, 0.70), "text": (0.30, 0.66), "c": C_G, "fs": 9.5},
        {"s": "스트라이에이션 — 1 줄이 1 사이클\n(전자현미경 크기)", "at": (0.375, 0.795), "text": (0.42, 1.17), "c": C_G, "fs": 9.5},
        {"s": "결정립 하나하나가 그대로 드러남\n— 입계가 약해졌다는 증거", "at": (0.76, 0.74), "text": (0.78, 1.10), "c": C_AX, "fs": 9.5},
    ],
}

# ② AM 용융풀·결함 (단일 패널)
SPECS["am-melt-pool"] = {
    "margin": {"l": 0.115, "r": 0.02, "t": 0.155, "b": 0.145},
    "titles": [{"x": 0.5, "y": -0.115, "s": "레이저 분말베드 용융(LPBF) 부품의 수직 단면", "c": C_AX}],
    "labels": [
        {"s": "미용융 분말층", "at": (0.42, 0.025), "text": (0.40, -0.048), "c": C_MUTE, "fs": 9.5},
        {"s": "용융풀 경계 — 층·트랙이 겹쳐\n물고기 비늘(fish-scale) 무늬", "at": (0.60, 0.16), "text": (0.665, -0.055), "c": C_AX, "fs": 9.5},
        {"s": "주상정 — 용융풀 경계에서 안쪽으로 성장,\n층을 가로지른다 → 이방성의 뿌리", "at": (0.36, 0.36), "text": (0.375, 0.245), "c": C_A, "fs": 9.5},
        {"s": "가스 기공 — 구형\n(분말 속 가스가 갇힘)", "at": (0.225, 0.410), "text": (0.125, -0.048), "c": C_G, "fs": 9.5},
        {"s": "키홀 기공 — 깊은 용융풀 바닥에\n남는 공동(입열 과다)", "at": (0.415, 0.720), "text": (0.40, 1.085), "c": C_M, "fs": 9.5},
        {"s": "미용융(lack-of-fusion) — 트랙 사이 불규칙 공동,\n미용융 분말이 남는다(입열 부족·해치 과다)", "at": (0.735, 0.545), "text": (0.755, 1.085), "c": C_M, "fs": 9.5},
    ],
    "arrows": [{"a": (-0.065, 0.92), "b": (-0.065, 0.10), "c": C_AX}],
    "texts": [{"x": -0.088, "y": 0.51, "s": "적층 방향", "rot": 90, "ha": "center", "va": "center", "fs": 10, "c": C_AX}],
}

# ③ 용접 HAZ 구역 (좌우 대칭 단면) — 라벨을 위·아래로 번갈아 배치해 충돌 회피
SPECS["haz-zones"] = {
    "margin": {"l": 0.02, "r": 0.02, "t": 0.235, "b": 0.185},
    "titles": [{"x": 0.5, "y": -0.205, "s": "용접부 단면 — 최고 도달온도에 따라 조직이 층을 이룬다 (탄소강 기준)", "c": C_AX}],
    "labels": [
        {"s": "모재 — 열영향 없음\n(압연 조직 유지)", "at": (0.05, 0.50), "text": (0.055, -0.065), "c": C_MUTE, "fs": 9.5},
        {"s": "부분변태역 — 일부만 오스테나이트화\n(약 730~900 °C)", "at": (0.16, 0.62), "text": (0.175, 1.085), "c": C_G, "fs": 9.5},
        {"s": "세립 HAZ — 재결정으로 미세화\n(약 900~1100 °C)", "at": (0.26, 0.35), "text": (0.265, -0.135), "c": C_G, "fs": 9.5},
        {"s": "조립 HAZ — 결정립이 크게 자라\n인성이 가장 낮은 구역 (1100 °C 이상)", "at": (0.37, 0.62), "text": (0.475, 1.085), "c": C_M, "fs": 9.5},
        {"s": "용융부(fusion zone) — 융합선에서\n안쪽으로 자란 주상 수지상", "at": (0.50, 0.35), "text": (0.535, -0.065), "c": C_A, "fs": 9.5},
        {"s": "융합선(fusion line)", "at": (0.585, 0.30), "text": (0.775, -0.135), "c": C_AX, "fs": 9.5},
        {"s": "용접 덧살(reinforcement)", "at": (0.50, 0.055), "text": (0.875, -0.065), "c": C_MUTE, "fs": 9.5},
        {"s": "이면 비드(root)", "at": (0.50, 0.95), "text": (0.80, 1.085), "c": C_MUTE, "fs": 9.5},
    ],
    "texts": [{"x": 0.998, "y": 1.155, "s": "※ 좌우 대칭 — 오른쪽도 같은 구역 배열", "ha": "right", "va": "top", "fs": 8.5}],
}

# ④ 주철 흑연 형태 (4 세로 패널)
SPECS["graphite-forms"] = {
    # 2026-09 재생성 원화는 1×4 가로 띠가 아니라 2×2 판이다. 제목·라벨을 사분면으로 옮기고,
    # 원화가 이미 패널 사이에 여백을 두고 있어 vsep(인공 구분선)은 뺐다.
    "margin": {"l": 0.012, "r": 0.012, "t": 0.075, "b": 0.20},
    "row_split": 0.507, "row_gap": 0.24,
    "titles": [
        {"x": 0.243, "y": -0.012, "s": "\u2460 회주철 — 편상 흑연(flake)", "c": C_M, "fs": 11.5},
        {"x": 0.752, "y": -0.012, "s": "\u2461 CGI — 벌레 모양(vermicular)", "c": C_G, "fs": 11.5},
        {"x": 0.243, "y": 0.725, "s": "\u2462 구상흑연주철 — 구상(nodular)", "c": C_A, "fs": 11.5},
        {"x": 0.752, "y": 0.725, "s": "\u2463 백주철 — 흑연 없음 · 탄화물", "c": C_MUTE, "fs": 11.5},
    ],
    "labels": [
        {"s": "날카로운 흑연 끝 = 내부 노치\n→ 인장에 약하고 진동은 잘 먹는다", "at": (0.251, 0.291), "text": (0.243, 0.585), "c": C_M, "fs": 9.3},
        {"s": "끝이 뭉툭하고 서로 이어짐\n→ 강도와 열전도의 절충", "at": (0.680, 0.240), "text": (0.752, 0.585), "c": C_G, "fs": 9.3},
        {"s": "구형이라 노치 효과 없음\n밝은 테 = 황소눈(bull's-eye) 페라이트", "at": (0.280, 0.755), "text": (0.243, 1.355), "c": C_A, "fs": 9.3},
        {"s": "레데뷰라이트 탄화물 망\n→ 매우 경하고 취성(내마모 전용)", "at": (0.754, 0.722), "text": (0.752, 1.355), "c": C_MUTE, "fs": 9.3},
    ],
}

# ⑤ 폴리머 형태 (2 패널)
SPECS["polymer-morphology"] = {
    "margin": {"l": 0.015, "r": 0.015, "t": 0.085, "b": 0.145},
    "vsep": [0.405],
    "titles": [
        {"x": 0.19, "y": -0.012, "s": "① 비정질(amorphous) — 무질서한 엉킴", "c": C_AX},
        {"x": 0.71, "y": -0.012, "s": "② 반결정(semi-crystalline) — 구정(spherulite)", "c": C_AX},
    ],
    "labels": [
        {"s": "사슬이 규칙 없이 엉켜 있다\n→ 뚜렷한 융점 없이 Tg 에서 물러진다", "at": (0.19, 0.45), "text": (0.19, 1.075), "c": C_A, "fs": 9.5},
        {"s": "핵(nucleus)에서 방사상으로 성장", "at": (0.607, 0.72), "text": (0.585, 1.075), "c": C_M, "fs": 9.5},
        {"s": "라멜라 — 접힌 사슬 결정", "at": (0.711, 0.137), "text": (0.865, 0.055), "c": C_A, "fs": 9.5},
        {"s": "라멜라 사이 비정질 영역", "at": (0.521, 0.300), "text": (0.505, 0.055), "c": C_MUTE, "fs": 9.5},
        {"s": "구정끼리 부딪힌 경계", "at": (0.774, 0.581), "text": (0.885, 1.075), "c": C_MUTE, "fs": 9.5},
    ],
}


# ⑥ σ상 석출 (2 패널 — 건전한 듀플렉스 vs σ 석출)
SPECS["sigma-phase-micro"] = {
    "margin": {"l": 0.015, "r": 0.015, "t": 0.155, "b": 0.245},
    "titles": [
        {"x": 0.245, "y": -0.012, "s": "① 건전한 듀플렉스 — 오스테나이트 + 페라이트", "c": C_AX},
        {"x": 0.755, "y": -0.012, "s": "② 600~950 °C 체류 후 — σ상 석출", "c": C_M},
    ],
    "labels": [
        {"s": "오스테나이트(γ) — 밝은 섬,\n인성·성형성을 담당", "at": (0.137, 0.176), "text": (0.085, 1.075), "c": C_MUTE, "fs": 9.5},
        {"s": "페라이트(α) — 강도·내SCC 담당\n압연으로 두 상이 띠를 이룬다", "at": (0.29, 0.60), "text": (0.325, 1.075), "c": C_A, "fs": 9.5},
        {"s": "σ상 — 상경계에서 먼저 핵생성", "at": (0.602, 0.068), "text": (0.46, -0.105), "c": C_M, "fs": 9.5},
        {"s": "페라이트를 먹으며 성장 — Cr·Mo 를 빨아들여\n주변 내식성까지 떨어뜨린다", "at": (0.790, 0.500), "text": (0.68, 1.075), "c": C_M, "fs": 9.5},
        {"s": "취성 상이라 균열이 관통", "at": (0.925, 0.72), "text": (0.925, 1.175), "c": C_G, "fs": 9.5},
    ],
    "texts": [{"x": 0.5, "y": 1.275, "s": "※ 용접 입열·PWHT 온도 관리가 σ 회피의 핵심 — 소량으로도 충격인성이 급락한다",
               "ha": "center", "va": "top", "fs": 9, "c": C_AX}],
}

# ⑦ γ′ 큐보이달 → 라프팅 (2 패널 + 원형 인셋)
SPECS["gamma-prime-micro"] = {
    "margin": {"l": 0.015, "r": 0.015, "t": 0.285, "b": 0.165},
    "titles": [
        {"x": 0.235, "y": -0.012, "s": "① 시효 직후 — 큐보이달 γ′", "c": C_AX},
        {"x": 0.755, "y": -0.012, "s": "② 고온·응력 장시간 후 — 라프팅(rafting)", "c": C_M},
    ],
    "labels": [
        {"s": "γ′ 석출물 — Ni₃(Al,Ti) 규칙상.\n입방체가 줄지어 정렬한다", "at": (0.103, 0.290), "text": (0.115, -0.115), "c": C_M, "fs": 9.5},
        {"s": "γ 기지 채널 — 전위가 지나는 통로", "at": (0.392, 0.300), "text": (0.415, -0.115), "c": C_A, "fs": 9.5},
        {"s": "정합 계면 — 격자가 이어져 있어\n전위가 뚫기 어렵다", "at": (0.247, 0.910), "text": (0.520, 1.055), "c": C_AX, "fs": 9.5},
        {"s": "응력 방향과 수직으로 뭉쳐\n판(raft)이 된다 — 크리프 수명의 신호", "at": (0.755, 0.243), "text": (0.775, 1.055), "c": C_M, "fs": 9.5},
    ],
}

# ⑧ 전위–석출물 상호작용 (2 패널)
SPECS["dislocation-precipitate"] = {
    "margin": {"l": 0.015, "r": 0.015, "t": 0.235, "b": 0.155},
    "titles": [
        {"x": 0.245, "y": -0.014, "s": "① 절단(cutting) — 작고 정합한 석출물", "c": C_AX},
        {"x": 0.755, "y": -0.014, "s": "② 우회(Orowan) — 크고 비정합한 석출물", "c": C_AX},
    ],
    "labels": [
        {"s": "전위선이 석출물을 뚫고 지나며\n둘로 잘라 어긋냄", "at": (0.243, 0.444), "text": (0.15, -0.115), "c": C_AX, "fs": 9.5},
        {"s": "석출물이 클수록 자르기 어려워진다\n→ 시효 초기에 강도가 오르는 구간", "at": (0.090, 0.445), "text": (0.185, 1.075), "c": C_A, "fs": 9.5},
        {"s": "전위선이 사이로 활처럼 휘어\n빠져나간다", "at": (0.721, 0.446), "text": (0.60, -0.115), "c": C_AX, "fs": 9.5},
        {"s": "지나간 자리에 남는 전위 고리(loop)\n— 다음 전위는 더 힘들어진다", "at": (0.702, 0.724), "text": (0.70, 1.075), "c": C_G, "fs": 9.5},
        {"s": "간격이 넓을수록 쉽게 우회\n→ 과시효에서 강도가 떨어지는 이유", "at": (0.952, 0.395), "text": (0.895, -0.115), "c": C_M, "fs": 9.5},
    ],
    "texts": [{"x": 0.5, "y": 1.205, "s": "※ 두 기구의 교차점이 최고경도(peak aging) — 석출경화 곡선의 꼭짓점이 여기서 나온다",
               "ha": "center", "va": "top", "fs": 9, "c": C_AX}],
}

# ⑨ 부식 형태 6종 (3×2)
SPECS["corrosion-morphologies"] = {
    "margin": {"l": 0.012, "r": 0.012, "t": 0.185, "b": 0.155},
    "row_split": 0.45, "row_gap": 0.10,
    "vsep": [0.330, 0.667],
    "titles": [
        {"x": 0.153, "y": -0.010, "s": "① 전면 부식(uniform)", "c": C_AX, "fs": 11.5},
        {"x": 0.500, "y": -0.010, "s": "② 공식(pitting)", "c": C_M, "fs": 11.5},
        {"x": 0.840, "y": -0.010, "s": "③ 틈새 부식(crevice)", "c": C_M, "fs": 11.5},
        {"x": 0.153, "y": 0.590, "s": "④ 갈바닉 부식(galvanic)", "c": C_G, "fs": 11.5},
        {"x": 0.500, "y": 0.590, "s": "⑤ 입계 부식(intergranular)", "c": C_M, "fs": 11.5},
        {"x": 0.840, "y": 0.590, "s": "⑥ 침식 부식(erosion)", "c": C_G, "fs": 11.5},
    ],
    # 주의: at 은 원화 좌표(아래 행은 자동으로 gap 만큼 내려감), text 는 출력 좌표.
    #       위 행 라벨은 위 여백(-0.05), 아래 행 라벨은 아래 여백(1.15)에 둔다.
    "labels": [
        {"s": "표면이 고르게 얇아진다 — 부식률(mm/년)로\n수명 계산이 되는, 가장 다루기 쉬운 형태", "at": (0.150, 0.175), "text": (0.153, -0.115), "c": C_MUTE, "fs": 9.2},
        {"s": "입구는 좁고 속은 넓다 — 두께 손실은 적은데\n구멍이 뚫린다(내부 산성화로 자가촉매 진행)", "at": (0.485, 0.160), "text": (0.50, -0.115), "c": C_M, "fs": 9.2},
        {"s": "가스켓·와셔 밑 좁은 틈에서 산소가 고갈되며 집중 부식\n— 공식보다 낮은 염화물 농도에서도 시작된다", "at": (0.888, 0.149), "text": (0.840, -0.115), "c": C_M, "fs": 9.2},
        {"s": "이종 금속 접촉부에서 덜 귀한 쪽이 녹는다\n— 작은 양극 + 큰 음극이 최악의 면적비", "at": (0.063, 0.720), "text": (0.153, 1.165), "c": C_G, "fs": 9.2},
        {"s": "결정립은 멀쩡한데 입계만 파고든다\n— 예민화(Cr 결핍)의 대표 증상", "at": (0.509, 0.765), "text": (0.500, 1.165), "c": C_M, "fs": 9.2},
        {"s": "흐름이 부딪히는 엘보·축소부에서 보호피막이\n계속 벗겨진다 — 유속 상한이 설계 조건이 되는 이유", "at": (0.949, 0.662), "text": (0.840, 1.165), "c": C_G, "fs": 9.2},
    ],
}

# ⑩ ESC 크레이즈 (단일 패널 + 인셋)
SPECS["esc-crazing"] = {
    "margin": {"l": 0.015, "r": 0.015, "t": 0.115, "b": 0.135},
    "titles": [{"x": 0.5, "y": -0.100, "s": "환경응력균열(ESC) — 크레이즈에서 균열로", "c": C_AX}],
    "labels": [
        {"s": "인장 방향", "at": (0.055, 0.50), "text": (0.055, 0.115), "c": C_AX, "fs": 9.5},
        {"s": "크레이즈 — 완전히 갈라진 게 아니라\n가는 섬유(fibril)가 아직 양쪽을 잇고 있다", "at": (0.475, 0.66), "text": (0.245, 1.10), "c": C_A, "fs": 9.5},
        {"s": "섬유가 끊긴 자리부터 진짜 균열", "at": (0.470, 0.225), "text": (0.615, -0.055), "c": C_M, "fs": 9.5},
        {"s": "약품이 사슬 사이로 스며들어\n엉킴을 풀어 놓는다(가소화·팽윤)", "at": (0.775, 0.20), "text": (0.845, 1.10), "c": C_G, "fs": 9.5},
    ],
    "arrows": [{"a": (0.055, 0.20), "b": (0.055, 0.02), "c": C_AX}, {"a": (0.055, 0.80), "b": (0.055, 0.98), "c": C_AX}],
    "texts": [{"x": 0.5, "y": 1.235, "s": "※ 파단응력보다 훨씬 낮은 하중에서도 일어난다 — 잔류응력(성형·조립)만으로 충분한 경우가 많다",
               "ha": "center", "va": "top", "fs": 9, "c": C_AX}],
}

# ⑪ 3D 다결정과 입계 (단일 + 인셋)
SPECS["grain-boundary-3d"] = {
    "margin": {"l": 0.015, "r": 0.015, "t": 0.115, "b": 0.125},
    "titles": [{"x": 0.42, "y": -0.100, "s": "다결정 금속의 3차원 구조 — 결정립과 입계", "c": C_AX}],
    "labels": [
        {"s": "결정립(grain) — 안쪽은 원자가\n규칙적으로 늘어선 하나의 결정", "at": (0.445, 0.44), "text": (0.30, 1.055), "c": C_M, "fs": 9.5},
        {"s": "립마다 격자 방향이 다르다\n— 그래서 덩어리 전체로는 등방성", "at": (0.565, 0.30), "text": (0.545, -0.052), "c": C_G, "fs": 9.5},
        {"s": "입계(grain boundary) — 방향이 어긋난\n두 결정이 만나는 얇은 무질서 층", "at": (0.645, 0.50), "text": (0.605, 1.055), "c": C_A, "fs": 9.5},
        {"s": "전위를 막아 강도를 올리고(Hall–Petch),\n동시에 부식·크리프의 통로가 된다", "at": (0.845, 0.485), "text": (0.855, 0.90), "c": C_AX, "fs": 9.5},
    ],
}

# ⑫ Ti α+β 조직 (2 패널)
SPECS["ti-alpha-beta-micro"] = {
    "margin": {"l": 0.015, "r": 0.015, "t": 0.085, "b": 0.255},
    "titles": [
        {"x": 0.245, "y": -0.012, "s": "① 등축(equiaxed) — 밀 어닐링", "c": C_AX},
        {"x": 0.755, "y": -0.012, "s": "② 위드만슈테텐 — β 영역 가열 후 냉각", "c": C_AX},
    ],
    "labels": [
        {"s": "1차 α 결정립 — 둥글고 고르다", "at": (0.215, 0.30), "text": (0.155, 1.075), "c": C_A, "fs": 9.5},
        {"s": "입계의 얇은 β — 붉은 선", "at": (0.335, 0.585), "text": (0.40, 1.075), "c": C_M, "fs": 9.5},
        {"s": "α 라멜라가 평행한 다발(콜로니)을 이루고,\n다발마다 방향이 다르다", "at": (0.70, 0.30), "text": (0.695, 1.075), "c": C_A, "fs": 9.5},
        {"s": "구 β 결정립 경계를 감싼 α 층", "at": (0.845, 0.535), "text": (0.905, 1.185), "c": C_M, "fs": 9.5},
    ],
    "texts": [{"x": 0.5, "y": 1.285, "s": "※ 등축은 연성·피로에 유리하고, 라멜라(위드만슈테텐)는 크리프·균열전파 저항에 유리하다 — 열처리로 고르는 축",
               "ha": "center", "va": "top", "fs": 9, "c": C_AX}],
}


# ⑬ 잔류응력 3원인 (상단 단면 + 하단 프로파일)
SPECS["residual-stress-map"] = {
    "margin": {"l": 0.015, "r": 0.015, "t": 0.115, "b": 0.135},
    "titles": [
        {"x": 0.185, "y": -0.012, "s": "① 용접", "c": C_AX},
        {"x": 0.500, "y": -0.012, "s": "② 급랭(담금질) — 환봉 단면", "c": C_AX},
        {"x": 0.840, "y": -0.012, "s": "③ 숏피닝", "c": C_AX},
    ],
    "labels": [
        {"s": "용접부는 수축을 방해받아 인장\n— 피로·SCC 가 여기서 시작된다", "at": (0.145, 0.450), "text": (0.115, 1.075), "c": C_M, "fs": 9.5},
        {"s": "먼 곳은 균형을 맞추느라 압축", "at": (0.300, 0.700), "text": (0.300, 0.905), "c": C_A, "fs": 9.5},
        {"s": "표면이 먼저 굳고 속이 나중에\n수축 → 겉 압축·속 인장", "at": (0.455, 0.480), "text": (0.50, 1.075), "c": C_M, "fs": 9.5},
        {"s": "표면층에 압축을 넣어\n피로수명을 늘린다(의도된 잔류응력)", "at": (0.813, 0.389), "text": (0.840, 1.075), "c": C_A, "fs": 9.5},
    ],
    "texts": [
        {"x": 0.5, "y": 1.185, "s": "※ 각 단면 오른쪽의 곡선이 그 단면의 응력 분포 — 오른쪽으로 부풀면 인장(적), 왼쪽으로 부풀면 압축(청)",
         "ha": "center", "va": "top", "fs": 9, "c": C_AX},
        {"x": 0.5, "y": 1.265, "s": "※ 잔류응력은 외부 하중 없이도 존재한다 — 작동응력에 그대로 더해지므로 설계·검사에서 빼놓을 수 없다",
         "ha": "center", "va": "top", "fs": 9, "c": C_AX},
    ],
}

# ⑭ 용접 결함 6종 (3×2)
SPECS["weld-defects"] = {
    "margin": {"l": 0.012, "r": 0.012, "t": 0.20, "b": 0.155},
    "row_split": 0.5, "row_gap": 0.02,
    "titles": [
        {"x": 0.167, "y": -0.010, "s": "① 기공(porosity)", "c": C_M, "fs": 11.5},
        {"x": 0.500, "y": -0.010, "s": "② 슬래그 개재물", "c": C_M, "fs": 11.5},
        {"x": 0.833, "y": -0.010, "s": "③ 융합 불량(LOF)", "c": C_M, "fs": 11.5},
        {"x": 0.167, "y": 0.545, "s": "④ 용입 부족", "c": C_M, "fs": 11.5},
        {"x": 0.500, "y": 0.545, "s": "⑤ 언더컷(undercut)", "c": C_M, "fs": 11.5},
        {"x": 0.833, "y": 0.545, "s": "⑥ 응고 균열", "c": C_M, "fs": 11.5},
    ],
    "labels": [
        {"s": "보호가스 불량·습기·기름 —\n녹은 쇳물에 갇힌 가스 방울", "at": (0.115, 0.105), "text": (0.167, -0.150), "c": C_M, "fs": 9.2},
        {"s": "패스 사이 슬래그를 덜 걷어낸 흔적\n— 다층 용접에서 층간 청소가 답", "at": (0.499, 0.163), "text": (0.50, -0.150), "c": C_M, "fs": 9.2},
        {"s": "개선면에 녹아붙지 못한 납작한 틈\n— 입열 부족·각도 불량", "at": (0.911, 0.140), "text": (0.833, -0.150), "c": C_M, "fs": 9.2},
        {"s": "루트가 덜 녹아 밑이 트임 —\n압력·피로 부재에서 치명적", "at": (0.166, 0.957), "text": (0.167, 1.075), "c": C_M, "fs": 9.2},
        {"s": "지단부 모재가 파여 날카로운 노치\n— 전류 과다·운봉 속도", "at": (0.404, 0.653), "text": (0.50, 1.075), "c": C_M, "fs": 9.2},
        {"s": "중심선을 따라 갈라짐 — 응고 마지막에\n남는 저융점 액막(S·P)이 원인", "at": (0.844, 0.757), "text": (0.833, 1.075), "c": C_M, "fs": 9.2},
    ],
}

# ⑮ 주조 결함 4종 (4 세로 패널, 같은 부품 단면)
SPECS["casting-defects"] = {
    # graphite-forms 와 같은 사유 — 재생성 원화가 2×2 판이다(같은 주물 단면에 결함만 달리 그림).
    "margin": {"l": 0.012, "r": 0.012, "t": 0.075, "b": 0.22},
    "row_split": 0.48, "row_gap": 0.19,
    "titles": [
        {"x": 0.250, "y": -0.012, "s": "\u2460 수축 기공", "c": C_M, "fs": 11.5},
        {"x": 0.755, "y": -0.012, "s": "\u2461 가스 기공", "c": C_M, "fs": 11.5},
        {"x": 0.250, "y": 0.665, "s": "\u2462 탕경(cold shut)", "c": C_M, "fs": 11.5},
        {"x": 0.755, "y": 0.665, "s": "\u2463 개재물", "c": C_M, "fs": 11.5},
    ],
    "labels": [
        {"s": "두꺼운 부위 한가운데(열중심)의 들쭉날쭉한 공동\n— 압탕·냉각쇠로 마지막 응고 위치를 옮긴다", "at": (0.245, 0.190), "text": (0.250, 0.545), "c": C_M, "fs": 9.2},
        {"s": "매끈한 구형 방울 — 용탕에 녹아 있던\n가스가 응고 중 빠져나오며 갇힌다", "at": (0.755, 0.160), "text": (0.755, 0.545), "c": C_M, "fs": 9.2},
        {"s": "두 갈래 쇳물이 만났는데 서로 녹지 못하고\n이음매로 남음 — 주입온도·유동성 부족", "at": (0.252, 0.720), "text": (0.250, 1.315), "c": C_M, "fs": 9.2},
        {"s": "산화막·모래가 말려 들어간 자국\n— 난류 없는 게이팅이 예방책", "at": (0.780, 0.806), "text": (0.755, 1.315), "c": C_M, "fs": 9.2},
    ],
}

# ⑯ 표면처리 4종 단면
SPECS["surface-treatment-layers"] = {
    "margin": {"l": 0.012, "r": 0.012, "t": 0.10, "b": 0.30},
    "titles": [
        {"x": 0.125, "y": -0.012, "s": "① 전기도금", "c": C_AX, "fs": 11.5},
        {"x": 0.380, "y": -0.012, "s": "② 침탄·질화(표면경화)", "c": C_AX, "fs": 11.5},
        {"x": 0.635, "y": -0.012, "s": "③ 아노다이징", "c": C_AX, "fs": 11.5},
        {"x": 0.885, "y": -0.012, "s": "④ 용사(thermal spray)", "c": C_AX, "fs": 11.5},
    ],
    # 4열이라 가로가 좁다 — 위/아래 두 단으로 지그재그 배치해 겹침을 없앤다.
    "labels": [
        {"s": "모재 위에 얹힌 별개의 층\n— 경계가 뚜렷하다", "at": (0.125, 0.370), "text": (0.125, 1.075), "c": C_A, "fs": 9.2},
        {"s": "층이 아니라 조성·조직이 변한 구배\n— 벗겨질 층이 없다", "at": (0.380, 0.230), "text": (0.380, 1.215), "c": C_G, "fs": 9.2},
        {"s": "모재가 산화되며 자란 다공성 기둥\n— 염색·봉공이 가능한 이유", "at": (0.635, 0.250), "text": (0.635, 1.075), "c": C_A, "fs": 9.2},
        {"s": "녹은 입자가 납작하게 겹쳐 쌓인 층\n— 층 사이 산화막·공극이 남는다", "at": (0.885, 0.250), "text": (0.885, 1.215), "c": C_M, "fs": 9.2},
    ],
    "texts": [{"x": 0.5, "y": 1.345, "s": "※ 도금·용사는 '얹는' 층이라 박리가 문제, 침탄·아노다이징은 모재가 '변한' 층이라 박리가 없다 — 이 차이가 선택 기준",
               "ha": "center", "va": "top", "fs": 9, "c": C_AX}],
}

# ⑰ AM 분말 형상 3종
SPECS["powder-morphology"] = {
    "margin": {"l": 0.015, "r": 0.015, "t": 0.10, "b": 0.185},
    "titles": [
        {"x": 0.175, "y": -0.012, "s": "① 가스 아토마이즈 (GA)", "c": C_AX},
        {"x": 0.505, "y": -0.012, "s": "② 물 아토마이즈 (WA)", "c": C_AX},
        {"x": 0.835, "y": -0.012, "s": "③ 플라즈마 아토마이즈 (PA)", "c": C_AX},
    ],
    "labels": [
        {"s": "대체로 구형이지만 위성입자(satellite)가 붙는다\n— AM 주력, 유동성·단가의 균형", "at": (0.150, 0.400), "text": (0.175, 1.075), "c": C_A, "fs": 9.2},
        {"s": "불규칙·각진 형상 — 유동성이 나빠\n분말베드 AM 에는 부적합(MIM·프레스용)", "at": (0.500, 0.400), "text": (0.505, 1.075), "c": C_M, "fs": 9.2},
        {"s": "거의 완전한 구형·위성 없음 —\n유동성 최상이지만 가장 비싸다(Ti 계 주력)", "at": (0.835, 0.400), "text": (0.835, 1.075), "c": C_G, "fs": 9.2},
    ],
    "texts": [{"x": 0.5, "y": 1.245, "s": "※ 분말 형상이 유동성 → 적층 밀도 → 기공률로 이어진다 — 같은 합금이라도 분말이 바뀌면 물성이 바뀐다",
               "ha": "center", "va": "top", "fs": 9, "c": C_AX}],
}

# ⑱ 복합재 파손 4종
SPECS["composite-failure"] = {
    "margin": {"l": 0.012, "r": 0.012, "t": 0.10, "b": 0.30},
    "titles": [
        {"x": 0.115, "y": -0.012, "s": "① 층간분리(delamination)", "c": C_M, "fs": 11.5},
        {"x": 0.365, "y": -0.012, "s": "② 섬유 파단", "c": C_M, "fs": 11.5},
        {"x": 0.615, "y": -0.012, "s": "③ 기지 균열", "c": C_M, "fs": 11.5},
        {"x": 0.870, "y": -0.012, "s": "④ 섬유 뽑힘(pull-out)", "c": C_M, "fs": 11.5},
    ],
    "labels": [
        {"s": "층 사이가 벌어진다 — 충격(BVID)에서 시작,\n압축강도를 크게 깎는 가장 위험한 모드", "at": (0.093, 0.529), "text": (0.125, 1.075), "c": C_M, "fs": 9.2},
        {"s": "섬유가 하중 방향으로 끊긴다\n— 최종 파단, 여기까지 오면 끝", "at": (0.345, 0.450), "text": (0.365, 1.215), "c": C_M, "fs": 9.2},
        {"s": "비축(off-axis) 층 안에서만 생기는 미세균열\n— 가장 먼저 나타나는 손상", "at": (0.618, 0.442), "text": (0.615, 1.075), "c": C_G, "fs": 9.2},
        {"s": "섬유가 기지에서 빠져나온다 — 계면 접착이 약할 때.\n에너지를 흡수해 인성에는 오히려 기여", "at": (0.934, 0.470), "text": (0.870, 1.215), "c": C_A, "fs": 9.2},
    ],
    "texts": [{"x": 0.5, "y": 1.345, "s": "※ 손상은 대개 ③ 기지 균열 → ① 층간분리 → ② 섬유 파단 순으로 진행한다 — 눈에 안 보이는 단계에서 이미 시작된다",
               "ha": "center", "va": "top", "fs": 9, "c": C_AX}],
}

# ⑲ 마모 4기구
SPECS["wear-mechanisms"] = {
    "margin": {"l": 0.012, "r": 0.012, "t": 0.28, "b": 0.95},
    "titles": [
        {"x": 0.107, "y": -0.030, "s": "① 응착 마모(adhesive)", "c": C_AX, "fs": 11.5},
        {"x": 0.357, "y": -0.030, "s": "② 연삭 마모(abrasive)", "c": C_AX, "fs": 11.5},
        {"x": 0.612, "y": -0.030, "s": "③ 표면피로(pitting)", "c": C_AX, "fs": 11.5},
        {"x": 0.865, "y": -0.030, "s": "④ 부식 마모(tribo-corrosion)", "c": C_AX, "fs": 11.5},
    ],
    "labels": [
        {"s": "돌기끼리 냉간압접됐다가 뜯겨 상대면에 옮겨붙는다\n— 같은 금속끼리·무윤활에서 최악", "at": (0.080, 0.470), "text": (0.110, 1.28), "c": C_M, "fs": 9.2},
        {"s": "단단한 입자가 표면을 긁어 홈을 판다\n— 경도차가 클수록 심하다(경화·코팅이 대책)", "at": (0.345, 0.500), "text": (0.360, 1.66), "c": C_G, "fs": 9.2},
        {"s": "반복 접촉응력으로 표면 아래 균열이 자라\n조각이 떨어져 나간다 — 기어·베어링의 수명 한계", "at": (0.658, 0.578), "text": (0.640, 1.28), "c": C_M, "fs": 9.2},
        {"s": "마찰이 보호피막을 계속 벗기고 그 자리가 다시 부식\n— 마모와 부식이 서로를 가속한다", "at": (0.896, 0.639), "text": (0.870, 1.66), "c": C_M, "fs": 9.2},
    ],
    "texts": [{"x": 0.5, "y": 1.92, "s": "※ 위는 접촉면 확대 단면 — 위쪽이 상대재, 아래쪽이 마모되는 표면",
               "ha": "center", "va": "top", "fs": 9, "c": C_AX}],
}

# ⑳ 수소취성 3단계
SPECS["hydrogen-embrittlement"] = {
    "margin": {"l": 0.015, "r": 0.015, "t": 0.115, "b": 0.185},
    "titles": [
        {"x": 0.165, "y": -0.012, "s": "① 침입 — 표면에서 확산", "c": C_AX},
        {"x": 0.50, "y": -0.012, "s": "② 집적 — 입계에 모인다", "c": C_G},
        {"x": 0.835, "y": -0.012, "s": "③ 균열 — 입계 파괴", "c": C_M},
    ],
    "labels": [
        {"s": "도금·산세·용접·부식 반응에서 생긴 원자 수소는\n가장 작은 원자라 격자 사이를 그대로 통과한다", "at": (0.134, 0.387), "text": (0.165, 1.075), "c": C_A, "fs": 9.2},
        {"s": "입계·개재물·전위 같은 결함(트랩)에 모여든다 —\n농도가 국부적으로 임계를 넘는 지점", "at": (0.465, 0.600), "text": (0.50, 1.075), "c": C_G, "fs": 9.2},
        {"s": "결합력이 떨어진 입계를 따라 갈라진다 —\n인장강도 이하에서, 시간이 지난 뒤 갑자기", "at": (0.843, 0.301), "text": (0.835, 1.075), "c": C_M, "fs": 9.2},
    ],
    "texts": [{"x": 0.5, "y": 1.245, "s": "※ 고강도강(UTS 1000 MPa 이상)일수록 취약 — 도금 후 베이킹(190~230 °C)이 표준 대책",
               "ha": "center", "va": "top", "fs": 9, "c": C_AX}],
}


def _aim_report(fig_id):
    """라벨의 화살표 끝(at)이 원화에서 무엇을 찍고 있는지 기록한다.

    새 원화를 받으면 `at` 이 조용히 빈 배경을 가리키게 되는 것이 이 파이프의 고질 결함이다
    (2026-09 재생성 때 20종 중 14종이 그랬다). 눈으로만 잡히던 것을 수치로 남겨,
    게이트가 "원화가 바뀌었는데 좌표를 안 봤다" 를 잡을 수 있게 한다.

    dist = at 지점에서 가장 가까운 '배경이 아닌 화소'까지의 거리(px). 0 이면 특징 위에
    정확히 얹힌 것이고, 크면 허공을 가리키는 것이다.
    """
    img = plt.imread(os.path.join(SRC, fig_id + ".png"))
    t = trim_white(img)
    if t.dtype != np.float32 and t.max() > 1.5:
        t = t / 255.0
    lum = t[..., :3].mean(axis=2) if t.ndim == 3 else t
    feat = lum < 0.92                      # 배경(흰색)이 아닌 화소
    h, w = lum.shape
    ys, xs = np.nonzero(feat)
    out = []
    for lb in SPECS[fig_id].get("labels", []):
        x, y = lb["at"]
        cx, cy = x * w, y * h
        d = float(np.sqrt(np.min((xs - cx) ** 2 + (ys - cy) ** 2))) if len(ys) else 1e9
        out.append({"s": lb["s"].split("\n")[0][:40], "at": [round(x, 4), round(y, 4)],
                    "dist_px": round(d, 1)})
    return out


def write_manifest():
    """원화 지문 + 지시점 실측을 남긴다 — 게이트(tests/figure-overlay.test.ts)가 읽는다."""
    import hashlib
    man = {"_note": "원화를 교체하면 sha 가 바뀐다. 그때는 반드시 라벨 좌표를 다시 확인하고 "
                    "이 파일을 재생성할 것 — 좌표는 트림된 원화의 정규화 좌표라 구도가 바뀌면 같이 어긋난다.",
           "figures": {}}
    for fid in sorted(SPECS):
        src = os.path.join(SRC, fid + ".png")
        if not os.path.exists(src):
            continue
        blob = open(src, "rb").read()
        img = plt.imread(src)
        man["figures"][fid] = {
            "sha256": hashlib.sha256(blob).hexdigest()[:16],
            "src_size": [int(img.shape[1]), int(img.shape[0])],
            "labels": _aim_report(fid),
        }
    path = os.path.join(SRC, "manifest.json")
    with io.open(path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(man, f, ensure_ascii=False, indent=1)
        f.write("\n")
    worst = max((l["dist_px"], f, l["s"]) for f, v in man["figures"].items() for l in v["labels"])
    print("manifest: %d 도표 · 지시점 최대 이탈 %.1fpx (%s / %s)" % (len(man["figures"]), worst[0], worst[1], worst[2]))


def main():
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(SRC, exist_ok=True)
    ids = sys.argv[1:] or list(SPECS)
    ok = 0
    for i in ids:
        if i not in SPECS:
            print("  unknown id:", i)
            continue
        print("[" + i + "]")
        if render(i, SPECS[i]):
            ok += 1
    print(f"완료: {ok}/{len(ids)}")
    if ok < len(ids):
        print(f"원화를 {os.path.relpath(SRC, ROOT)}/<id>.png 로 저장 후 재실행")
    else:
        write_manifest()


if __name__ == "__main__":
    main()

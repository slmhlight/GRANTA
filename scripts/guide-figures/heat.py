# -*- coding: utf-8 -*-
"""
Ch.14 LPBF 부품 열처리 도표 — client/src/assets/guide/ht-*.png
수치 출처: ASTM F3318-18(SR1·T6·HIP+T6 조건), ASTM F2924(HIP ≈920 °C·100 MPa·2 h), ASTM F3055(SR 1065 °C·1.5 h, HIP 1120–1185 °C·≥100 MPa),
EOS 재료 데이터시트(AlSi10Mg · Ti64 · 316L · 17-4PH · MS1 · IN718 · IN625 · CoCr MP1), AMS 5643(17-4PH H900/H1025),
ht-guidance.json(Ti64 범위). 조직 도식은 개략이다(축척·실제 조직 아님).
"""
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch, Rectangle, Polygon
from scipy.spatial import Voronoi
from _common import save, C_AX, C_G, C_A, C_M, C_MUTE, C_OK

rng = np.random.default_rng(7)

C_SR = "#8a96a3"
C_HIP = "#2f6fb0"
C_SOL = "#c2621f"
C_AGE = "#2f6d3a"
C_LAVES = "#b4322a"
C_ANN = "#8a6d3b"


# ───────────────────────── 1. 조직 도식 ─────────────────────────
def vor_cells(ax, n, box, lw, color, seed, fill=None):
    r = np.random.default_rng(seed)
    x0, x1, y0, y1 = box
    pts = np.column_stack([r.uniform(x0, x1, n), r.uniform(y0, y1, n)])
    far = np.array([[x0 - 5, y0 - 5], [x1 + 5, y0 - 5], [x0 - 5, y1 + 5], [x1 + 5, y1 + 5]])
    vor = Voronoi(np.vstack([pts, far]))
    for ridge in vor.ridge_vertices:
        if -1 in ridge:
            continue
        p = vor.vertices[ridge]
        ax.plot(p[:, 0], p[:, 1], color=color, lw=lw, solid_capstyle="round")
    ax.set_xlim(x0, x1)
    ax.set_ylim(y0, y1)


def panel_frame(ax, title):
    ax.set_xticks([])
    ax.set_yticks([])
    for s in ax.spines.values():
        s.set_color(C_AX)
        s.set_linewidth(1.0)
    ax.set_title(title, fontsize=9.5, color=C_AX, pad=4)


def fig_microstructure():
    fig, axs = plt.subplots(2, 4, figsize=(11.2, 6.4))
    box = (0, 10, 0, 10)

    # AlSi10Mg
    ax = axs[0, 0]
    vor_cells(ax, 70, box, 1.8, C_M, 11)
    ax.set_facecolor("#f4f7fb")
    panel_frame(ax, "AlSi10Mg · As-built")
    ax.text(5, -1.6, "Al 셀 + Si 그물(붉은 선)", ha="center", fontsize=8, color=C_AX)
    ax = axs[1, 0]
    ax.set_facecolor("#f4f7fb")
    pts = rng.uniform(0.3, 9.7, (90, 2))
    sz = rng.uniform(8, 38, 90)
    ax.scatter(pts[:, 0], pts[:, 1], s=sz, color=C_M, alpha=0.85, edgecolor="none")
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 10)
    panel_frame(ax, "AlSi10Mg\n270–300 °C Stress relief 이후")
    ax.text(5, -1.6, "Si 그물이 끊겨 입자로 (강도↓ 연성↑)", ha="center", fontsize=8, color=C_AX)

    # Ti-6Al-4V
    ax = axs[0, 1]
    ax.set_facecolor("#f4f7fb")
    for gx in (0, 5):
        ax.plot([gx, gx], [0, 10], color=C_AX, lw=1.4)
    for _ in range(170):
        gx = rng.choice([0, 5])
        cx = gx + rng.uniform(0.2, 4.8)
        cy = rng.uniform(0, 10)
        ang = np.deg2rad(rng.choice([30, 90, 150, 60]) + rng.normal(0, 4)) + (0 if gx == 0 else 0.5)
        L = rng.uniform(0.5, 1.4)
        ax.plot([cx - L * np.cos(ang), cx + L * np.cos(ang)], [cy - L * np.sin(ang), cy + L * np.sin(ang)], color=C_A, lw=0.6)
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 10)
    panel_frame(ax, "Ti-6Al-4V · As-built")
    ax.text(5, -1.6, "α′ 마르텐사이트 바늘 (경도↑ 연신↓)", ha="center", fontsize=8, color=C_AX)
    ax = axs[1, 1]
    ax.set_facecolor("#f4f7fb")
    for gx in (0, 5):
        ax.plot([gx, gx], [0, 10], color=C_AX, lw=1.4)
    for _ in range(46):
        gx = rng.choice([0, 5])
        cx = gx + rng.uniform(0.3, 4.7)
        cy = rng.uniform(0, 10)
        ang = np.deg2rad(rng.choice([30, 90, 150]) + rng.normal(0, 4))
        L = rng.uniform(0.7, 1.7)
        ax.plot([cx - L * np.cos(ang), cx + L * np.cos(ang)], [cy - L * np.sin(ang), cy + L * np.sin(ang)], color=C_A, lw=2.4, solid_capstyle="round")
        ax.plot([cx - L * np.cos(ang) + 0.18, cx + L * np.cos(ang) + 0.18], [cy - L * np.sin(ang), cy + L * np.sin(ang)], color=C_AX, lw=0.7)
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 10)
    panel_frame(ax, "Ti-6Al-4V\nAnnealing(700–800 °C) 이후")
    ax.text(5, -1.6, "α(굵은 청색) + β(가는 선) 층상", ha="center", fontsize=8, color=C_AX)

    # IN718
    ax = axs[0, 2]
    ax.set_facecolor("#f4f7fb")
    vor_cells(ax, 55, box, 0.9, C_AX, 21)
    for _ in range(95):
        ax.scatter(rng.uniform(0.2, 9.8), rng.uniform(0.2, 9.8), s=rng.uniform(10, 30), color=C_LAVES, edgecolor="none", zorder=3)
    panel_frame(ax, "Inconel 718 · As-built")
    ax.text(5, -1.6, "수지상정 사이에 Nb 편석 · Laves(붉은 점)", ha="center", fontsize=8, color=C_AX)
    ax = axs[1, 2]
    ax.set_facecolor("#f4f7fb")
    vor_cells(ax, 22, box, 1.3, C_AX, 5)
    for _ in range(26):
        x, y = rng.uniform(1, 9), rng.uniform(1, 9)
        a = rng.uniform(0, np.pi)
        ax.plot([x, x + 0.9 * np.cos(a)], [y, y + 0.9 * np.sin(a)], color=C_AGE, lw=1.6, alpha=0.9)
    panel_frame(ax, "Inconel 718\n균질화(HIP) · Solution treatment · Aging 이후")
    ax.text(5, -1.6, "Laves 용해 · 균일한 기지 (녹색: 미세 석출 γ″)", ha="center", fontsize=8, color=C_AX)

    # 316L
    ax = axs[0, 3]
    ax.set_facecolor("#f4f7fb")
    for gx in (0, 3.3, 6.6):
        ax.plot([gx, gx], [0, 10], color=C_AX, lw=1.5)
    vor_cells(ax, 330, box, 0.45, C_MUTE, 31)
    panel_frame(ax, "316L · As-built")
    ax.text(5, -1.6, "주상 결정립 안의 서브미크론 셀 (강도원)", ha="center", fontsize=8, color=C_AX)
    ax = axs[1, 3]
    ax.set_facecolor("#f4f7fb")
    vor_cells(ax, 16, box, 1.4, C_AX, 41)
    for _ in range(9):
        x, y = rng.uniform(1.2, 8.8), rng.uniform(1.2, 8.8)
        a = rng.uniform(0, np.pi)
        ax.plot([x - 0.8 * np.cos(a), x + 0.8 * np.cos(a)], [y - 0.8 * np.sin(a), y + 0.8 * np.sin(a)], color=C_MUTE, lw=0.9)
    panel_frame(ax, "316L\n1100 °C대 Solution treatment 이후")
    ax.text(5, -1.6, "셀 소실 · 등축 결정립 + 쌍정 (강도↓ 이방성↓)", ha="center", fontsize=8, color=C_AX)

    for a in axs.flat:
        a.set_aspect("equal")
    fig.suptitle("As-built 조직과 열처리 후 조직 (개략 — 실제 조직 사진이 아니다)", fontsize=11, color=C_AX, y=0.995)
    fig.tight_layout(rect=(0, 0.01, 1, 0.97), h_pad=3.2)
    save(fig, "ht-microstructure")


# ───────────────────────── 2. 시간–온도 경로 ─────────────────────────
RAMP = 0.7


def draw_route(ax, cycles, t0=0.0, ymax=None, gap=0.9):
    """cycles: [(label, T, hold_h, color, note, pressure_flag)] — 각 사이클은 상온에서 시작·끝.
    T 는 숫자, (lo, hi) 범위(점선 하한 + 띠), 또는 [(T1, h1), (T2, h2)] 2단 유지."""
    t = t0 + 0.9 if t0 == 0.0 else t0
    for lab, T, hold, col, note, hp in cycles:
        if isinstance(T, list):
            xs, ys = [t, t + RAMP], [20, T[0][0]]
            cur = t + RAMP
            for k, (Tk, hk) in enumerate(T):
                if k:
                    xs.append(cur + RAMP)
                    ys.append(Tk)
                    cur += RAMP
                xs.append(cur + hk)
                ys.append(Tk)
                cur += hk
            xs.append(cur + RAMP)
            ys.append(20)
            top = max(T0 for T0, _ in T)
            ax.plot(xs, ys, color=col, lw=2.0, solid_joinstyle="round")
            ax.fill_between(xs, [20] * len(xs), ys, color=col, alpha=0.10)
            width = cur + RAMP - t
            ax.text(t + width / 2, top + 0.02 * (ymax or 1200), lab + "\n" + note, ha="center", va="bottom", fontsize=7.2, color=col, fontweight="bold", linespacing=1.25)
            t = cur + RAMP + gap
            continue
        lo, hi = (T if isinstance(T, tuple) else (T, T))
        xs = [t, t + RAMP, t + RAMP + hold, t + 2 * RAMP + hold]
        ax.plot(xs, [20, hi, hi, 20], color=col, lw=2.8 if hp else 2.0, solid_joinstyle="round")
        if lo != hi:
            ax.plot([t + RAMP, t + RAMP + hold], [lo, lo], color=col, lw=1.4, ls="--")
            ax.fill_between([t + RAMP, t + RAMP + hold], [lo, lo], [hi, hi], color=col, alpha=0.22)
        ax.fill_between(xs, [20] * 4, [20, hi, hi, 20], color=col, alpha=0.08)
        ax.text(t + RAMP + hold / 2, hi + 0.02 * (ymax or 1200), lab + "\n" + note, ha="center", va="bottom", fontsize=7.2, color=col, fontweight="bold", linespacing=1.25)
        t = t + 2 * RAMP + hold + gap
    return t


def finish_axes(ax, title, sub, ymax):
    ax.set_ylim(0, ymax)
    ax.set_title(title, fontsize=9.5, color=C_AX)
    ax.set_xlabel("시간 (h) — 가열·냉각 구간 길이는 개략\n" + sub, fontsize=7.8, color=C_AX)
    ax.set_ylabel("노 온도 (°C)", fontsize=8, color=C_AX)
    ax.tick_params(labelsize=8, colors=C_AX)
    for s in ("top", "right"):
        ax.spines[s].set_visible(False)
    ax.grid(axis="y", color="#e3e8ee", lw=0.6)
    ax.set_xlim(left=0)


def fig_routes():
    fig, axs = plt.subplots(2, 3, figsize=(12.5, 8.0))
    # A. AlSi10Mg — EOS 데이터시트(M 290 · 30 µm)
    ax = axs[0, 0]
    ym = 800
    t = draw_route(ax, [("Stress relief", 270, 1.5, C_SR, "270 °C\n90 min", False)], 0, ym)
    ax.axvline(t - 0.45, color=C_MUTE, ls=":", lw=1)
    draw_route(ax, [("EOS T6\nSolution treatment", 530, 0.5, C_SOL, "530 °C · 30 min\n수냉(지연 ≤30 s)", False), ("Aging", 165, 6, C_AGE, "165 °C · 6 h · 공랭", False)], t + 1.0, ym)
    finish_axes(ax, "AlSi10Mg (EOS 데이터시트 · M 290 30 µm)", "택일: 왼쪽 Stress relief(분리 전) · 오른쪽 EOS T6", ym)
    # B. Ti64 — 열처리 주의사항 범위 + EOS 'heat treatment' 800 °C
    ax = axs[0, 1]
    ym = 1250
    t = draw_route(ax, [("Stress relief", (480, 650), 2.5, C_SR, "480–650 °C · 1–4 h", False)], 0, ym)
    t = draw_route(ax, [("Annealing", (700, 800), 2, C_ANN, "700–800 °C · 1–2 h\n(EOS: 800 °C · 2 h)", False)], t, ym)
    draw_route(ax, [("HIP", 920, 2, C_HIP, "920 °C · 2 h\n100 MPa", True)], t, ym)
    finish_axes(ax, "Ti-6Al-4V (열처리 주의사항 · EOS · ASTM F2924)", "세 처리는 목적별 택일·조합 — 진공 또는 고순도 Ar (α-case 방지)", ym)
    # C. IN718
    ax = axs[0, 2]
    ym = 1650
    cyc = [("SR", 1065, 1.5, C_SR, "1065 °C\n(±15)\n1.5 h", False),
           ("HIP", 1150, 4, C_HIP, "1120–\n1185 °C\n≥100 MPa\n4 h", True),
           ("Solution\ntreatment", 954, 1, C_SOL, "954 °C\n1 h", False),
           ("2-stage Aging", [(718, 8), (621, 8)], 0, C_AGE, "718 °C 8 h → 노냉 → 621 °C\n(합계 18 h)", False)]
    draw_route(ax, cyc, 3.6, ym, gap=5.8)
    finish_axes(ax, "Inconel 718 (ASTM F3055 · AMS 5662 계열)", "SR 은 플레이트 분리 전 · HIP 은 선택", ym)
    # D. 17-4PH
    ax = axs[1, 0]
    ym = 1500
    t = draw_route(ax, [("Condition A", 1040, 0.5, C_SOL, "1040 °C · 0.5 h\n공랭", False)], 0, ym)
    t = draw_route(ax, [("H900", 480, 1, C_AGE, "480 °C · 1 h", False)], t, ym)
    draw_route(ax, [("H1025", 552, 4, C_AGE, "1025 °F · 4 h", False)], t, ym)
    finish_axes(ax, "17-4PH (EOS · AMS 5643 · ASTM A564)", "Condition A 후 H900 또는 H1025 택일", ym)
    # E. maraging
    ax = axs[1, 1]
    ym = 1300
    t = draw_route(ax, [("Solution treatment", 940, 2, C_SOL, "940 °C · 2 h\n공랭", False)], 0, ym)
    draw_route(ax, [("Aging", 490, 6, C_AGE, "490 °C · 6 h · 공랭", False)], t, ym)
    finish_axes(ax, "Maraging 1.2709 / MS1 (EOS 데이터시트)", "조직을 먼저 정리한 뒤 Aging", ym)
    # F. 316L
    ax = axs[1, 2]
    ym = 1650
    t = draw_route(ax, [("Stress relief (EOS 명칭)", 900, 2, C_SR, "900 °C · ≥2 h\n수냉", False)], 0, ym)
    ax.axvline(t - 0.45, color=C_MUTE, ls=":", lw=1)
    draw_route(ax, [("Solution treatment", 1150, 1.5, C_SOL, "1150 °C · ≥1.5 h\n수냉", False)], t, ym)
    finish_axes(ax, "316L (EOS 데이터시트 — 둘 다 선택 사항)", "900 °C 는 σ상 주의 구간(600–900 °C) 상단 — 시간 상한·수냉 지정", ym)

    fig.suptitle("대표 합금의 열처리 경로 — 각 사이클은 상온에서 시작해 상온으로 돌아온다", fontsize=11, color=C_AX, y=0.995)
    fig.tight_layout(rect=(0, 0, 1, 0.97), h_pad=2.2, w_pad=1.6)
    save(fig, "ht-routes")


# ───────────────────────── 3. 열처리 전·후 항복강도 ─────────────────────────
def fig_tradeoff():
    # EOS 데이터시트 가로(XY) 방향 Rp0.2 [MPa] — AlSi10Mg 는 EOS 가 방향 없이 낸 SR 전형값
    labels = ["AlSi10Mg\n(→ T6)", "AlSi10Mg\n(→ SR 270 °C)", "17-4PH\n(→ H900)", "Inconel 718\n(→ AMS 5662)", "Inconel 625\n(→ SR 870 °C)", "CoCr MP1\n(→ 1150 °C·6 h)"]
    asb = [270, 270, 861, 800, 720, 1060]
    aft = [260, 200, 1235, 1240, 680, 640]
    x = np.arange(len(labels))
    w = 0.36
    fig, ax = plt.subplots(figsize=(10.5, 4.8))
    b1 = ax.bar(x - w / 2, asb, w, color=C_MUTE, label="As-built")
    cols = [C_OK if a >= s else C_M for s, a in zip(asb, aft)]
    b2 = ax.bar(x + w / 2, aft, w, color=cols, label="열처리 후 (녹색 ↑ · 적색 ↓)")
    for r, v in list(zip(b1, asb)) + list(zip(b2, aft)):
        ax.text(r.get_x() + r.get_width() / 2, v + 18, str(v), ha="center", fontsize=8.5, color=C_AX)
    ax.set_xticks(x)
    ax.set_xticklabels(labels, fontsize=9, color=C_AX)
    ax.set_ylabel("항복강도 Rp0.2 (MPa)", fontsize=9, color=C_AX)
    ax.set_ylim(0, 1450)
    ax.tick_params(colors=C_AX, labelsize=8.5)
    for s in ("top", "right"):
        ax.spines[s].set_visible(False)
    ax.grid(axis="y", color="#e3e8ee", lw=0.6)
    ax.legend(frameon=False, fontsize=8.5, loc="upper left")
    ax.set_title("열처리가 강도를 올리는 합금과 내리는 합금 (가로 방향, 제조사 시험값)", fontsize=10.5, color=C_AX)
    fig.text(0.01, -0.02, "출처: EOS 재료 데이터시트(AlSi10Mg M 290 30 µm 2022-01판 · 17-4PH IndustryLine · IN718 · IN625 · CoCr MP1). 316L 은 EOS 데이터시트에 열처리 후 인장값이 없어 제외. 장비·분말·시험 조건이 다르면 값이 달라진다.", fontsize=7.5, color=C_MUTE)
    fig.tight_layout()
    save(fig, "ht-tradeoff")


# ───────────────────────── 4. 공정 순서 ─────────────────────────
def box(ax, x, y, w, h, text, fc, ec=C_AX, fs=8.6, bold=False):
    p = FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.02,rounding_size=0.12", fc=fc, ec=ec, lw=1.2)
    ax.add_patch(p)
    ax.text(x + w / 2, y + h / 2, text, ha="center", va="center", fontsize=fs, color="#1f2937", fontweight="bold" if bold else "normal", linespacing=1.35)


def arrow(ax, x0, y0, x1, y1, color=C_AX, ls="-"):
    ax.add_patch(FancyArrowPatch((x0, y0), (x1, y1), arrowstyle="-|>", mutation_scale=13, color=color, lw=1.4, linestyle=ls, shrinkA=0, shrinkB=0))


def fig_sequence():
    fig, ax = plt.subplots(figsize=(12, 4.9))
    ax.set_xlim(0, 12)
    ax.set_ylim(0, 5)
    ax.axis("off")
    steps = [
        ("빌드 완료\n(As-built)", "#eef2f7", "분말 제거 · 시편 함께 출하"),
        ("① Stress relief\n(플레이트 위에서)", "#e8edf3", "분리하면 응력이 풀려\n휘고 치수가 틀어진다"),
        ("② 플레이트 분리\n서포트 제거", "#f3efe6", "와이어 EDM · 절단\n(열처리 순서의 기준점)"),
        ("③ HIP\n(선택)", "#dfeaf6", "내부 기공 폐쇄\n표면 연결 기공은 못 막음"),
        ("④ Solution\ntreatment · Aging\n· Tempering", "#fbeadb", "목표 강도·조직\n합금별 경로 (표 참고)"),
        ("⑤ 정삭 가공·표면", "#eaf3ea", "열처리 뒤 치수 변화\n(예 +0.02~0.2 %) 반영"),
    ]
    x = 0.15
    w = 1.7
    for i, (t, fc, note) in enumerate(steps):
        box(ax, x, 2.35, w, 1.25, t, fc, bold=(i in (1, 3, 4)))
        ax.text(x + w / 2, 2.15, note, ha="center", va="top", fontsize=7.6, color=C_AX, linespacing=1.35)
        if i < len(steps) - 1:
            arrow(ax, x + w, 2.975, x + w + 0.28, 2.975)
        x += w + 0.28
    # 시편 동행 괄호
    ax.plot([2.28, 2.28, 9.45, 9.45], [4.25, 4.45, 4.45, 4.25], color=C_OK, lw=1.6)
    ax.text(5.85, 4.55, "증인 시편(witness coupon)이 부품과 같은 노·같은 배치로 열처리를 함께 받는다", ha="center", fontsize=8.8, color=C_OK, fontweight="bold")
    # 검증
    box(ax, 6.9, 0.2, 5.0, 0.8, "⑥ 검증 — 경도 · 조직 · 인장(시험법은 17장) · 치수 · 노 기록(AMS 2750)", "#f5f0fa", fs=8.4)
    arrow(ax, 11.4, 1.5, 11.4, 1.02, color=C_MUTE)
    ax.text(0.15, 1.0, "순서를 바꾸면 안 되는 이유", fontsize=9, color=C_AX, fontweight="bold")
    ax.text(0.15, 0.78, "· ① 이 ② 보다 먼저 — 잔류응력은 분리 순간 방출된다", fontsize=8, color=C_AX)
    ax.text(0.15, 0.52, "· ③ 이 ④ 앞 — HIP 의 고온이 조직을 바꾸므로 강도 열처리는 그 뒤에", fontsize=8, color=C_AX)
    ax.text(0.15, 0.26, "· ④ 가 ⑤ 앞 — 경화 후 가공은 어렵고, 가공 후 경화는 치수가 변한다 (합금별 절충)", fontsize=8, color=C_AX)
    fig.suptitle("LPBF 부품의 열처리·후처리 순서", fontsize=11, color=C_AX, y=0.98)
    save(fig, "ht-sequence")


# ───────────────────────── 5. 결정 흐름도 ─────────────────────────
def fig_flow():
    fig, ax = plt.subplots(figsize=(11.5, 8.6))
    ax.set_xlim(0, 12)
    ax.set_ylim(0, 11.3)
    ax.axis("off")
    Q = "#fdf3e1"
    A = "#e4eef8"
    OK = "#e6f3e6"
    lab = dict(fontsize=8.2, color=C_AX)

    box(ax, 5.0, 10.2, 4.0, 0.95, "기존 부품의 요구 사양\n(재질 · 열처리 상태 · 최소 σy·UTS·연신·경도·피로·기밀)", "#eef2f7", fs=8.2, bold=True)
    arrow(ax, 7.0, 10.2, 7.0, 9.85)
    box(ax, 5.0, 8.9, 4.0, 0.95, "Q1  분리 전에 Stress relief 가 필요한가?\n(대부분 합금은 '예' · 제조사가 생략을 허용하면 '아니오')", Q, fs=7.9)
    arrow(ax, 7.0, 8.9, 7.0, 8.45)
    ax.text(7.12, 8.62, "예", **lab)
    box(ax, 5.0, 7.5, 4.0, 0.95, "플레이트에 붙은 채 Stress relief 후 분리\n(건너뛰면 분리할 때 휘거나 갈라진다)", A, fs=8.2)
    arrow(ax, 7.0, 7.5, 7.0, 6.85)

    arrow(ax, 5.0, 9.375, 4.4, 9.375)
    ax.text(4.7, 9.5, "아니오", ha="center", **lab)
    box(ax, 0.2, 8.9, 4.2, 0.95, "SR 생략은 제조사가 허용한 조건에서만\n(예: 예열 플레이트로 응력이 낮게 빌드한 AlSi10Mg)", "#f1f1f1", fs=7.8)
    ax.plot([2.3, 2.3], [8.9, 6.35], color=C_AX, lw=1.4)
    arrow(ax, 2.3, 6.35, 5.0, 6.35)

    box(ax, 5.0, 5.9, 4.0, 0.95, "Q2  피로 · 기밀 · 압력 경계 부품이거나\n내부 기공이 허용되지 않는가?", Q, fs=8.2)
    arrow(ax, 9.0, 6.375, 9.5, 6.375)
    ax.text(9.25, 6.5, "예", ha="center", **lab)
    box(ax, 9.5, 5.9, 2.4, 0.95, "HIP\n(표면 연결 기공은\n못 닫음)", "#dfeaf6", fs=7.8)
    ax.plot([10.7, 10.7], [5.9, 4.975], color=C_AX, lw=1.4)
    arrow(ax, 10.7, 4.975, 9.0, 4.975)
    arrow(ax, 7.0, 5.9, 7.0, 5.45)
    ax.text(7.12, 5.62, "아니오", **lab)

    box(ax, 5.0, 4.5, 4.0, 0.95, "Q3  석출경화형 합금인가?\n(718 · 17-4PH · 282 · 마레이징 · CuCrZr · 2xxx/7xxx계 Al)", Q, fs=7.9)
    arrow(ax, 7.0, 4.5, 7.0, 4.05)
    ax.text(7.12, 4.22, "예", **lab)
    box(ax, 5.0, 3.1, 4.0, 0.95, "Q5  As-built 가 이미 과포화인가?\n(Sc·Zr Al · 마레이징 · CuCrZr)", Q, fs=8.0)
    arrow(ax, 9.0, 3.575, 9.5, 3.575)
    ax.text(9.25, 3.7, "예", ha="center", **lab)
    box(ax, 9.5, 3.1, 2.4, 0.95, "Solution treatment\n없이 직접 Aging\n(제조사 값)", OK, fs=7.8)
    arrow(ax, 7.0, 3.1, 7.0, 2.65)
    ax.text(7.12, 2.82, "아니오", **lab)
    box(ax, 5.0, 1.7, 4.0, 0.95, "Solution treatment → Aging\n(재래 규격 눈금을 그대로 옮기지 말고\nLPBF 전용 값 확인)", OK, fs=7.8)

    arrow(ax, 5.0, 4.975, 4.4, 4.975)
    ax.text(4.7, 5.1, "아니오", ha="center", **lab)
    box(ax, 0.2, 4.45, 4.2, 1.05, "Q4  As-built 강도가 요구를 이미 넘고\n연성 · 이방성이 허용되는가?", Q, fs=8.0)
    arrow(ax, 0.85, 4.45, 0.85, 3.95)
    ax.text(0.97, 4.12, "예", **lab)
    arrow(ax, 2.3, 4.45, 2.3, 3.95)
    ax.text(2.42, 4.12, "아니오", **lab)
    arrow(ax, 3.75, 4.45, 3.75, 3.95)
    ax.text(3.87, 4.12, "아니오", **lab)
    box(ax, 0.2, 2.45, 1.3, 1.5, "SR 만 하거나\nAs-built 로\n사용\n(316L ·\nAlSi10Mg)", OK, fs=7.0)
    box(ax, 1.65, 2.45, 1.3, 1.5, "Annealing /\nSolution\ntreatment\n(Ti · 316L ·\nCoCr)", A, fs=7.0)
    box(ax, 3.1, 2.45, 1.3, 1.5, "Quenching +\nTempering\n(H13 등\n마르텐사이트\n강)", A, fs=7.0)
    ax.text(2.3, 2.3, "아니오 → 합금 계열에 따라 택일 (강도↓ 연성·등방성↑)", ha="center", va="top", fontsize=7.4, color=C_AX)

    box(ax, 0.2, 0.3, 11.7, 0.8, "마지막은 모두 검증 — 경도 · 조직 · 인장(시험법은 17장) · 치수 · 노 기록, 증인 시편 동행", "#f5f0fa", fs=8.4)
    fig.suptitle("이 부품에는 어떤 열처리가 필요한가 — 결정 흐름 (대략적 안내이며 합금별 표가 우선)", fontsize=11, color=C_AX, y=0.985)
    save(fig, "ht-flow")


# ───────────────────────── 용어 사전: 확산 개요 ─────────────────────────
def fig_diffusion_glossary():
    import os
    from scipy.special import erfc
    gl_out = os.path.join(os.path.dirname(__file__), "..", "..", "client", "src", "assets", "glossary")
    os.makedirs(gl_out, exist_ok=True)
    fig, axs = plt.subplots(1, 3, figsize=(12, 4.0), gridspec_kw={"width_ratios": [1.0, 1.1, 1.1]})

    # ① 빈자리 확산
    ax = axs[0]
    ax.set_aspect("equal")
    ax.set_xlim(-0.8, 5.8)
    ax.set_ylim(-2.0, 4.8)
    ax.axis("off")
    ax.set_title("① 빈자리를 통한 원자 이동", fontsize=10, color=C_AX)
    for i in range(6):
        for j in range(5):
            if (i, j) == (3, 2):
                ax.add_patch(plt.Circle((i, j), 0.36, fill=False, ls="--", ec=C_MUTE, lw=1.4))
                continue
            col = C_G if (i, j) == (2, 2) else "#9fb7d3"
            ax.add_patch(plt.Circle((i, j), 0.36, fc=col, ec=C_A, lw=1.0))
    ax.add_patch(FancyArrowPatch((2.38, 2), (2.62, 2), arrowstyle="-|>", mutation_scale=14, color=C_M, lw=2.0))
    ax.text(2.5, -1.55, "주황 = 용질 원자 · 점선 원 = 빈자리\n열로 진동하다 이웃 빈자리로 한 칸 이동", ha="center", fontsize=8.3, color=C_AX, linespacing=1.4)

    # ② 농도 분포의 퍼짐
    ax = axs[1]
    x = np.linspace(-4, 4, 400)
    ax.plot(x, np.where(x < 0, 1.0, 0.0), color=C_AX, ls="--", lw=1.4, label="처음 (경계가 뚜렷)")
    for s, col, lab in [(0.5, C_A, "t₁"), (1.2, C_OK, "t₂ > t₁"), (2.4, C_G, "t₃ > t₂")]:
        ax.plot(x, 0.5 * erfc(x / (2 * s)), color=col, lw=2.0, label=lab)
    ax.set_xlabel("위치", fontsize=9, color=C_AX)
    ax.set_ylabel("농도 (상대)", fontsize=9, color=C_AX)
    ax.set_title("② 시간이 갈수록 퍼진다", fontsize=10, color=C_AX)
    ax.legend(frameon=False, fontsize=8, loc="upper right")
    ax.text(0.03, 0.04, "퍼진 폭 ~ sqrt(D·t)", transform=ax.transAxes, fontsize=9, color=C_AX)
    ax.tick_params(labelsize=8, colors=C_AX)
    for sp in ("top", "right"):
        ax.spines[sp].set_visible(False)

    # ③ Arrhenius
    ax = axs[2]
    invT = np.linspace(0.8, 2.0, 50)
    ax.plot(invT, 4.0 - 3.2 * (invT - 0.8) * 1.0, color=C_M, lw=2.2)
    ax.scatter([0.95, 1.75], [4.0 - 3.2 * 0.15, 4.0 - 3.2 * 0.95], color=C_M, zorder=3)
    ax.text(0.95, 3.75, "높은 온도 → D 큼", fontsize=8.5, color=C_AX)
    ax.text(1.68, 0.9, "낮은 온도 → D 작음", fontsize=8.5, color=C_AX, ha="right")
    ax.text(1.3, 3.1, "기울기 = -Q/R\n(Q 가 클수록 가파름)", fontsize=8.5, color=C_M)
    ax.set_xlabel("1/T  (오른쪽일수록 저온, 상대 눈금)", fontsize=9, color=C_AX)
    ax.set_ylabel("ln D (상대)", fontsize=9, color=C_AX)
    ax.set_title("③ 온도에 지수적으로 민감: D = D0·exp(-Q/RT)", fontsize=10, color=C_AX)
    ax.set_xticks([])
    ax.set_yticks([])
    for sp in ("top", "right"):
        ax.spines[sp].set_visible(False)
    fig.tight_layout()
    fig.savefig(os.path.join(gl_out, "diffusion-overview.png"), dpi=200, bbox_inches="tight", facecolor="white", edgecolor="none")
    plt.close(fig)
    print("saved glossary/diffusion-overview")


if __name__ == "__main__":
    fig_microstructure()
    fig_routes()
    fig_tradeoff()
    fig_sequence()
    fig_flow()
    fig_diffusion_glossary()

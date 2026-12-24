# -*- coding: utf-8 -*-
"""
Ch.13 LPBF 공정 파라미터 개발 도표 — client/src/assets/guide/pd-*.png
  pd-pool-geometry : 용융풀 두 모드(전도·키홀) + 해치·층 겹침 기하(Tang 등 2017 판정)
  pd-isolines      : P–v 평면의 등-VED 선(직선)과 등-정규화 엔탈피 선(포물선)
  pd-scan-regions  : 스캔 전략(스트라이프·회전·아일랜드)과 윤곽·코어·upskin·downskin 영역
  pd-doe-layout    : 빌드 플레이트 위 밀도 큐브 DOE 배치(무작위 위치 + 반복 시편)
  pd-dev-flow      : 개발 절차 흐름도(관문과 되돌림)
"""
import math
import random
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Ellipse, Rectangle, FancyBboxPatch, FancyArrowPatch, Polygon, Wedge
from _common import save, C_AX, C_G, C_A, C_M, C_MUTE, C_OK


def _arrow(ax, p, q, color=C_AX, lw=1.4, style="-|>", ms=10, ls="-", rad=0.0, z=5):
    ax.add_patch(FancyArrowPatch(p, q, arrowstyle=style, mutation_scale=ms, color=color, lw=lw,
                                 linestyle=ls, connectionstyle=f"arc3,rad={rad}", zorder=z))


# ---------------------------------------------------------------- 1. 용융풀 모드 + 겹침 기하
def pool_geometry():
    fig, axs = plt.subplots(2, 2, figsize=(10.4, 7.2), gridspec_kw=dict(height_ratios=[1.0, 0.78], hspace=0.22, wspace=0.08))
    SOLID = "#d5dbe3"
    POWDER = "#f1e3c4"
    MELT = "#f3b48a"

    def base(ax, title, xlim, zlim):
        ax.set_xlim(*xlim)
        ax.set_ylim(*zlim)
        ax.set_aspect("equal")
        ax.axis("off")
        ax.set_title(title, fontsize=10.5, color=C_AX, loc="left", pad=6)

    # (a) 전도 모드
    ax = axs[0, 0]
    base(ax, "① 전도 모드 — 넓고 얕은 반원형 용융풀", (-2.2, 2.2), (-2.3, 1.6))
    ax.add_patch(Rectangle((-2.2, -2.3), 4.4, 2.3, fc=SOLID, ec="none"))
    ax.add_patch(Rectangle((-2.2, 0), 4.4, 0.35, fc=POWDER, ec="none"))
    ax.add_patch(Wedge((0, 0), 1.0, 180, 360, fc=MELT, ec=C_M, lw=1.4))
    _arrow(ax, (0, 1.5), (0, 0.45), color=C_M, lw=2.2)
    ax.text(0.15, 1.35, "레이저", color=C_M, fontsize=9)
    ax.annotate("", xy=(-1.0, -1.25), xytext=(1.0, -1.25), arrowprops=dict(arrowstyle="<->", color=C_AX, lw=1.1))
    ax.text(0, -1.5, "폭 W", ha="center", fontsize=9, color=C_AX)
    ax.annotate("", xy=(1.25, 0), xytext=(1.25, -1.0), arrowprops=dict(arrowstyle="<->", color=C_AX, lw=1.1))
    ax.text(1.35, -0.55, "깊이 D", fontsize=9, color=C_AX, va="center")
    ax.text(-2.1, 0.55, "분말층", fontsize=8.5, color=C_MUTE)
    ax.text(-2.1, -1.95, "아래 층(고체)", fontsize=8.5, color=C_MUTE)
    ax.text(0, -0.5, "깊이 ≤ 폭/2 정도", ha="center", fontsize=8.5, color=C_AX)

    # (b) 키홀 모드
    ax = axs[0, 1]
    base(ax, "② 키홀 모드 — 좁고 깊은 구멍, 바닥이 막히며 기공이 남음", (-2.2, 2.2), (-2.3, 1.6))
    ax.add_patch(Rectangle((-2.2, -2.3), 4.4, 2.3, fc=SOLID, ec="none"))
    ax.add_patch(Rectangle((-2.2, 0), 4.4, 0.35, fc=POWDER, ec="none"))
    pts = [(-0.85, 0), (-0.8, -0.55), (-0.45, -1.35), (0, -1.75), (0.45, -1.35), (0.8, -0.55), (0.85, 0)]
    ax.add_patch(Polygon(pts, closed=True, fc=MELT, ec=C_M, lw=1.4))
    ax.add_patch(Polygon([(-0.18, 0), (-0.22, -0.9), (0, -1.25), (0.22, -0.9), (0.18, 0)], closed=True, fc="white", ec=C_AX, lw=1.0))
    ax.add_patch(plt.Circle((0.0, -1.55), 0.12, fc="white", ec=C_M, lw=1.4, zorder=6))
    _arrow(ax, (0, 1.5), (0, 0.45), color=C_M, lw=2.2)
    ax.text(0.15, 1.35, "레이저", color=C_M, fontsize=9)
    ax.annotate("기화로 생긴\n증기 구멍", xy=(0.12, -0.55), xytext=(1.15, 0.7), fontsize=8.5, color=C_AX,
                arrowprops=dict(arrowstyle="-", color=C_AX, lw=0.9))
    ax.annotate("붕괴하며\n남은 둥근 기공", xy=(0.12, -1.55), xytext=(0.98, -1.9), fontsize=8.5, color=C_M,
                arrowprops=dict(arrowstyle="-", color=C_M, lw=0.9))
    ax.annotate("", xy=(-0.85, -0.95), xytext=(-1.75, -0.95), arrowprops=dict(arrowstyle="-", color=C_MUTE, lw=0))
    ax.text(-2.1, -0.55, "깊이 D ≫ 폭/2", fontsize=8.5, color=C_AX)

    # (c)(d) 해치 · 층 겹침 기하 (Tang 등 2017: 두 반타원 가정)
    W, D, t = 1.0, 0.8, 0.5

    def overlap(ax, h, title, ok):
        x_lo, x_hi = -0.75, 3.4
        base(ax, title, (x_lo, x_hi), (-1.2, 1.15))
        ax.add_patch(Rectangle((x_lo, -1.2), x_hi - x_lo, 1.2 - t, fc=SOLID, ec="none"))
        ax.add_patch(Rectangle((x_lo, -t), x_hi - x_lo, t, fc=POWDER, ec="none"))
        xs = [0.0, h, 2 * h]
        for x0 in xs:
            ang = np.linspace(math.pi, 2 * math.pi, 120)
            ex = x0 + (W / 2) * np.cos(ang)
            ez = D * np.sin(ang)
            ax.fill(np.r_[ex, ex[0]], np.r_[ez, ez[0]], fc=MELT, ec=C_M, lw=1.2, alpha=0.9, zorder=3)
        # 분말층(깊이 0~t) 안에서 어느 풀에도 들지 못한 부분 = 녹지 않고 남은 분말
        xx = np.linspace(-W / 2, 2 * h + W / 2, 900)
        depth = np.zeros_like(xx)
        for x0 in xs:
            inside = 1 - ((xx - x0) / (W / 2)) ** 2
            depth = np.maximum(depth, np.where(inside > 0, D * np.sqrt(np.clip(inside, 0, None)), 0))
        gap = depth < t
        ax.fill_between(xx, -t, -depth, where=gap & (xx > 0) & (xx < 2 * h), color=C_M, alpha=0.9, zorder=4, lw=0)
        ax.plot([x_lo, x_hi], [0, 0], color=C_AX, lw=0.8, ls=":")
        ax.plot([x_lo, x_hi], [-t, -t], color=C_AX, lw=0.8, ls=":")
        ax.text(x_hi - 0.03, -t / 2, "분말층 두께 t", ha="right", va="center", fontsize=8.5, color=C_AX)
        ax.annotate("", xy=(0, 0.52), xytext=(h, 0.52), arrowprops=dict(arrowstyle="<->", color=C_AX, lw=1.1))
        ax.text(h / 2, 0.6, "해치 간격 h", ha="center", fontsize=9, color=C_AX)
        ax.text(x_lo + 0.03, -1.12, "분말층 맨 아래(깊이 t)까지 모두 녹아야 한다", fontsize=8.5, color=C_MUTE, ha="left")
        val = (h / W) ** 2 + (t / D) ** 2
        ax.text(x_hi - 0.03, 0.95, f"(h/W)²+(t/D)² = {val:.2f}  {'≤ 1 → 합격' if ok else '> 1 → 융합 불량'}",
                ha="right", fontsize=9.2, color=C_OK if ok else C_M, fontweight="bold")

    overlap(axs[1, 0], 0.70, "③ 알맞은 해치 — 이웃 풀이 겹쳐 바닥까지 녹는다", True)
    overlap(axs[1, 1], 0.92, "④ 넓은 해치 — 풀 사이 골에 분말이 남는다(빨강)", False)
    fig.suptitle("LPBF 용융풀의 두 모드와 해치·층 겹침 판정 (단면 개략, 폭 W=1·깊이 D=0.8·층 t=0.5 로 정규화)", fontsize=11.5, color=C_AX, y=0.97)
    save(fig, "pd-pool-geometry")


# ---------------------------------------------------------------- 2. 등-VED 선과 등-엔탈피 선
def isolines():
    hs = 9.1e9
    A = 0.34
    alpha = 5.46e-6
    a = 4.25e-5

    def nh_P(level, v_mm):
        v = v_mm / 1000.0
        return level * hs * math.sqrt(math.pi * alpha * v * a ** 3) / A

    fig, ax = plt.subplots(figsize=(8.2, 5.6))
    v = np.linspace(20, 2000, 400)
    h, t = 0.10, 0.03  # mm — 설명용 가정값
    for E, c in [(40, "#9cb6d6"), (60, "#5f8fc4"), (90, C_A)]:
        P = E * v * h * t
        m = P <= 420
        ax.plot(v[m], P[m], color=c, lw=1.8)
        k = np.where(m)[0][-1]
        ax.text(v[k] - 30, P[k] + 6, f"VED {E} J/mm³", color=C_A, fontsize=8.6, ha="right")
    for lv, c in [(5, "#e7b48f"), (10, C_G), (20, "#8e4513")]:
        P = np.array([nh_P(lv, x) for x in v])
        m = P <= 420
        ax.plot(v[m], P[m], color=c, lw=1.8, ls="--")
        k = np.where(m)[0][-1]
        ax.text(v[k] - 10, P[k] + (-30 if lv == 5 else 10), f"ΔH/hs(식) = {lv}", color=C_G, fontsize=8.6, ha="right")
    ax.set_xlim(0, 2000)
    ax.set_ylim(0, 430)
    ax.set_xlabel("주사 속도 v (mm/s)", fontsize=10, color=C_AX)
    ax.set_ylabel("레이저 출력 P (W)", fontsize=10, color=C_AX)
    ax.tick_params(colors=C_AX, labelsize=9)
    ax.grid(alpha=0.25)
    ax.spines[["top", "right"]].set_visible(False)
    ax.text(1180, 25, "속도를 4배로 올릴 때\nVED 선은 출력을 4배,\nΔH/hs 선은 2배만 올린다", fontsize=9, color=C_AX)
    ax.set_ylim(0, 450)
    ax.set_title("같은 P–v 평면, 서로 다른 '같은 값' 선 — VED(실선)와 정규화 엔탈피(점선)", fontsize=10.5, color=C_AX, loc="left")
    fig.text(0.5, -0.04, "계산 가정: VED 는 h = 0.10 mm, t = 0.03 mm.  ΔH/hs 는 316L 상수(A = 0.34, hs = 9.1e9 J/m³, α = 5.46e-6 m²/s, a = 42.5 µm — Forien 등 2020)를 본문 식에 넣은 값이다.\n"
             "이 식 값은 Forien 등이 표시한 값의 약 2.1배라서 그들의 문턱값(7.3·11)과 비교하지 않는다. 숫자는 설명용이며 특정 장비의 공정창이 아니다.",
             ha="center", fontsize=8.3, color=C_MUTE)
    save(fig, "pd-isolines")


# ---------------------------------------------------------------- 3. 스캔 전략과 영역
def scan_regions():
    fig = plt.figure(figsize=(11.0, 7.6))
    gs = fig.add_gridspec(2, 3, height_ratios=[1, 1.15], hspace=0.28, wspace=0.12)

    def top_axes(ax, title):
        ax.set_xlim(0, 10)
        ax.set_ylim(0, 10)
        ax.set_aspect("equal")
        ax.axis("off")
        ax.set_title(title, fontsize=10, color=C_AX, loc="left")

    def stripes(ax, x0, y0, x1, y1, ang, step=0.42, color=C_A, lw=0.8, clip=None):
        th = math.radians(ang)
        d = np.array([math.cos(th), math.sin(th)])
        n = np.array([-d[1], d[0]])
        c = np.array([(x0 + x1) / 2, (y0 + y1) / 2])
        R = 14
        for k, s in enumerate(np.arange(-R, R, step)):
            p = c + n * s
            line, = ax.plot([p[0] - d[0] * R, p[0] + d[0] * R], [p[1] - d[1] * R, p[1] + d[1] * R], color=color, lw=lw, solid_capstyle="butt")
            if clip is not None:
                line.set_clip_path(clip)

    def part(ax):
        r = Rectangle((1, 1), 8, 8, fc="white", ec=C_AX, lw=1.2, zorder=1)
        ax.add_patch(r)
        return r

    ax = fig.add_subplot(gs[0, 0])
    top_axes(ax, "① 스트라이프 — n 번째 층")
    r = part(ax)
    stripes(ax, 1, 1, 9, 9, 0, clip=r)
    ax.add_patch(Rectangle((1.25, 1.25), 7.5, 7.5, fc="none", ec=C_M, lw=1.6, zorder=6))
    ax.text(5, 9.35, "빨강 = 윤곽(contour) 조건", ha="center", fontsize=8.5, color=C_M)
    ax.text(5, 0.35, "파랑 = 코어(내부 채움) 해치선", ha="center", fontsize=8.5, color=C_A)

    ax = fig.add_subplot(gs[0, 1])
    top_axes(ax, "② 다음 층은 해치 각도를 회전(예: 67°)")
    r = part(ax)
    stripes(ax, 1, 1, 9, 9, 67, clip=r)
    ax.add_patch(Rectangle((1.25, 1.25), 7.5, 7.5, fc="none", ec=C_M, lw=1.6, zorder=6))
    ax.text(5, 9.35, "n+1 층: 스캔 방향 +67°", ha="center", fontsize=8.5, color=C_AX)
    ax.text(5, 0.35, "한 방향으로만 쌓이는 열·응력을 분산", ha="center", fontsize=8.5, color=C_MUTE)

    ax = fig.add_subplot(gs[0, 2])
    top_axes(ax, "③ 아일랜드 — 작은 정사각형 구역별로")
    r = part(ax)
    isl = 2.0
    for i in range(4):
        for j in range(4):
            x0 = 1 + i * isl
            y0 = 1 + j * isl
            ang = 0 if (i + j) % 2 == 0 else 90
            sub = Rectangle((x0, y0), isl, isl, fc="none", ec=C_MUTE, lw=0.6, zorder=2)
            ax.add_patch(sub)
            stripes(ax, x0, y0, x0 + isl, y0 + isl, ang, step=0.36, clip=sub)
    ax.add_patch(Rectangle((1.25, 1.25), 7.5, 7.5, fc="none", ec=C_M, lw=1.6, zorder=6))
    ax.text(5, 9.35, "이웃 아일랜드는 90° 다르게", ha="center", fontsize=8.5, color=C_AX)
    ax.text(5, 0.35, "구역이 작아 한 번에 가열되는 길이가 짧다", ha="center", fontsize=8.5, color=C_MUTE)

    # 하단: 측면 영역
    ax = fig.add_subplot(gs[1, :])
    ax.set_xlim(0, 22)
    ax.set_ylim(-2.2, 8.2)
    ax.set_aspect("equal")
    ax.axis("off")
    ax.set_title("④ 한 부품 안에서도 영역마다 조건이 다르다 — 측면 단면(개략)", fontsize=10.5, color=C_AX, loc="left")
    ax.add_patch(Rectangle((0, -0.6), 22, 0.6, fc="#9aa5b1", ec="none"))
    ax.text(0.2, -1.2, "빌드 플레이트", fontsize=8.5, color=C_MUTE)
    # 부품 단면: 받침 기둥 + 넓은 윗부분(오버행)
    body = [(3, 0), (9, 0), (9, 3.0), (17.5, 3.0), (17.5, 7.2), (3, 7.2)]
    ax.add_patch(Polygon(body, closed=True, fc="#e8edf3", ec=C_AX, lw=1.4, zorder=2))
    # 코어: 부품 안쪽(기둥과 오버행 윗부분)에만 있다
    ax.add_patch(Polygon([(3.6, 0.5), (8.4, 0.5), (8.4, 3.7), (16.9, 3.7), (16.9, 6.1), (3.6, 6.1)],
                         closed=True, fc="#cfe0f2", ec="none", zorder=3))
    # upskin
    ax.add_patch(Rectangle((3.0, 6.3), 14.5, 0.9, fc="#cfe8d2", ec=C_OK, lw=1.0, zorder=3))
    # downskin
    ax.add_patch(Rectangle((9.0, 3.0), 8.5, 0.6, fc="#f6d9bd", ec=C_G, lw=1.0, zorder=3))
    # 지지대 구역: 부품 밖, 코어 채움 없음
    ax.add_patch(Rectangle((9.0, 0), 8.5, 3.0, fc="#f1f3f5", ec=C_MUTE, lw=0.9, ls="--", zorder=1.5))
    for x in np.arange(9.6, 17.5, 0.55):
        ax.plot([x, x], [0, 3.0], color=C_MUTE, lw=0.8, zorder=2)
    ax.text(13.25, 1.5, "지지대 구역 — 코어 채움 없음\n분말보다 열을 잘 빼고 오버행을 받침", ha="center", va="center", fontsize=8.8, color=C_AX,
            bbox=dict(fc="white", ec="none", alpha=0.9, pad=1.5), zorder=7)
    # 윤곽
    ax.plot([3.0, 3.0], [0, 7.2], color=C_M, lw=3.0, zorder=5)
    ax.plot([17.5, 17.5], [3.0, 7.2], color=C_M, lw=3.0, zorder=5)
    ax.plot([9.0, 9.0], [0, 3.0], color=C_M, lw=3.0, zorder=5)
    ax.text(2.8, 3.6, "윤곽\n(contour)", ha="right", va="center", fontsize=9, color=C_M)
    ax.text(6.2, 4.9, "코어(core) — 생산성 위해 두껍고 빠르게", ha="left", va="center", fontsize=9, color=C_A, zorder=8,
            bbox=dict(fc="white", ec="none", alpha=0.75, pad=1.2))
    ax.annotate("upskin — 위가 분말층에 덮이지 않는 윗면\n  (얇은 층만 남기고 표면 조건)", xy=(12.5, 6.75), xytext=(18.1, 7.0),
                fontsize=8.8, color=C_OK, va="center", arrowprops=dict(arrowstyle="-", color=C_OK, lw=0.9))
    ax.annotate("downskin — 아래가 분말뿐인 아랫면\n  (입열을 줄여 처짐·거칠기 억제)", xy=(13.5, 3.3), xytext=(18.1, 2.3),
                fontsize=8.8, color=C_G, va="center", arrowprops=dict(arrowstyle="-", color=C_G, lw=0.9))
    _arrow(ax, (20.3, 0.3), (20.3, 1.8), color=C_AX, lw=1.4)
    ax.text(20.45, 1.05, "Z", fontsize=9, color=C_AX, va="center")
    fig.suptitle("스캔 전략과 영역별 조건 세트 (개략)", fontsize=11.5, color=C_AX, y=0.96)
    save(fig, "pd-scan-regions")


# ---------------------------------------------------------------- 4. DOE 큐브 배치
def doe_layout():
    random.seed(11)
    fig, axs = plt.subplots(1, 2, figsize=(11.0, 5.9), gridspec_kw=dict(width_ratios=[1.25, 1], wspace=0.08))
    ax = axs[0]
    ax.set_xlim(-44, 284)
    ax.set_ylim(-30, 268)
    ax.set_aspect("equal")
    ax.axis("off")
    ax.add_patch(Rectangle((0, 0), 250, 250, fc="#f4f6f9", ec=C_AX, lw=1.6))
    # 가능한 위치: 30 mm 격자 8×8 (큐브 10 mm 이므로 이웃과 20 mm 이상 간격)
    cells = [(25 + 30 * i, 25 + 30 * j) for i in range(8) for j in range(8)]
    random.shuffle(cells)
    Ps = [150, 175, 200, 225, 250]
    vs = [1000, 1200, 1400, 1600, 1800]
    cmap = ["#2f6fb0", "#5aa0a0", "#6fa84e", "#d09a2e", "#b4322a"]
    runs = [(pi, vi) for pi in range(5) for vi in range(5)]
    random.shuffle(runs)
    # 반복 시편(중심점) 3개 — 빨간 테두리, 플레이트의 서로 다른 구석
    centers = [(25, 25), (235 - 10, 25), (25, 225 - 10)]
    used = set()
    pos = []
    for (cx, cy) in centers:
        best = min(cells, key=lambda c: (c[0] - cx) ** 2 + (c[1] - cy) ** 2)
        used.add(best)
    free = [c for c in cells if c not in used][:25]
    for (px, py), (pi, vi) in zip(free, runs):
        ax.add_patch(Rectangle((px - 5, py - 5), 10, 10, fc=cmap[pi], ec="white", lw=0.8, zorder=3))
        ax.text(px, py - 12, f"{pi + 1}-{vi + 1}", ha="center", fontsize=6.4, color=C_AX)
    for k, (px, py) in enumerate(sorted(used)):
        ax.add_patch(Rectangle((px - 5, py - 5), 10, 10, fc=cmap[2], ec=C_M, lw=2.2, zorder=4))
        ax.text(px, py - 12, "중심", ha="center", fontsize=6.4, color=C_M, fontweight="bold")
    # 가스·리코터
    _arrow(ax, (-36, 125), (-4, 125), color=C_A, lw=2.2, ms=14)
    ax.text(-23, 138, "Ar 유입", fontsize=8.5, color=C_A, ha="center")
    _arrow(ax, (254, 125), (280, 125), color=C_A, lw=2.2, ms=14)
    ax.text(267, 138, "배기", fontsize=8.5, color=C_A, ha="center")
    _arrow(ax, (60, -22), (60, -4), color=C_G, lw=2.2, ms=14)
    ax.text(70, -14, "리코터 이동 방향(예 — 방향은 장비마다 다르다)", fontsize=8.3, color=C_G, va="center")
    ax.text(125, 258, "빌드 플레이트 250 × 250 mm (예) — 큐브 10 mm, 중심 간격 30 mm", ha="center", fontsize=9.2, color=C_AX)
    ax.set_title("① 위에서 본 배치 — 조건 번호(출력-속도)는 무작위 위치", fontsize=10.2, color=C_AX, loc="left")

    # 오른쪽: 설계표
    ax = axs[1]
    ax.axis("off")
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 10)
    ax.set_title("② 같은 설계를 표로 — 예시 5 × 5 격자 + 중심 반복 3", fontsize=10.2, color=C_AX, loc="left")
    ax.text(0.2, 9.2, "출력 P (W)", fontsize=8.8, color=C_AX, fontweight="bold")
    for i, P in enumerate(Ps):
        ax.add_patch(Rectangle((0.2, 8.2 - i * 0.62), 0.4, 0.4, fc=cmap[i], ec="none"))
        ax.text(0.8, 8.4 - i * 0.62, f"{i + 1} 번 — {P} W", fontsize=8.6, color=C_AX, va="center")
    ax.text(5.1, 9.2, "속도 v (mm/s)", fontsize=8.8, color=C_AX, fontweight="bold")
    for j, v in enumerate(vs):
        ax.text(5.1, 8.4 - j * 0.62, f"{j + 1} 번 — {v}", fontsize=8.6, color=C_AX, va="center")
    lines = [
        "고정 조건: 층 두께 t, 해치 간격 h, 스캔 전략,",
        "  분말 lot, 가스·O₂ 조건 — 1차 격자에서는 바꾸지 않는다",
        "",
        "• 25 점 격자 + 중심점 3 반복 = 28 시편",
        "• 위치는 난수로 정하고, 중심점 3 개는 서로 먼",
        "  구석에 둔다 → 같은 조건끼리의 흩어짐 =",
        "  '위치·우연에 의한 오차'의 크기",
        "• 가스 하류·가장자리가 좋거나 나쁘면 조건 효과와",
        "  섞이지 않도록 위치를 섞는 것이 무작위 배치의 목적",
        "• 시편 방향·번호는 작은 각인으로 남긴다",
        "  (방향 표기는 15.4)",
    ]
    for k, s in enumerate(lines):
        ax.text(0.2, 4.7 - k * 0.43, s, fontsize=8.4, color=C_AX if s.startswith("•") or s.startswith("고정") else C_MUTE, va="center")
    save(fig, "pd-doe-layout")


# ---------------------------------------------------------------- 5. 개발 절차 흐름도
def dev_flow():
    fig, ax = plt.subplots(figsize=(11.6, 7.0))
    ax.set_xlim(0, 12)
    ax.set_ylim(0, 7.4)
    ax.axis("off")
    W, H = 2.55, 1.15
    xs = [0.2, 3.1, 6.0, 8.9]
    ys = [5.8, 3.5, 1.2]
    steps = [
        ("1", "목표·합격기준", "밀도·균열·거칠기·\n물성 기준 문서화"),
        ("2", "분말 입고 검사", "lot·입도·산소 등\n(방법은 16.7)"),
        ("3", "장비 상태 확인", "출력·초점·가스·\n리코터·O₂ (52941)"),
        ("4", "단일 트랙", "P–v 격자로 폭·깊이·\n끊김 확인"),
        ("5", "밀도 큐브 DOE", "격자 + 중심 반복\n무작위 배치"),
        ("6", "밀도·단면 판정", "평균 밀도 + 최대 결함\n(방법은 16.5)"),
        ("7", "공정창 지도", "합격 영역의 한가운데\n고르기(여유 확보)"),
        ("8", "해치·층·윤곽·스킨", "겹침 판정식으로\n영역별 조건 조정"),
        ("9", "오버행·서포트", "다운스킨 조건,\n시험 형상 빌드"),
        ("10", "기계 시험·조직", "As-built · 열처리 후\n(14장 · 17장)"),
        ("11", "반복성 확인", "위치 · 여러 빌드 ·\n분말 재사용"),
        ("12", "고정과 변경 관리", "파라미터 파일 잠금\n재검증 규칙"),
    ]
    pos = []
    for i, (n, ttl, sub) in enumerate(steps):
        r, c = divmod(i, 4)
        if r == 1:
            c = 3 - c
        x, y = xs[c], ys[r]
        pos.append((x, y))
        col = C_A if i < 3 else (C_G if i < 10 else C_OK)
        ax.add_patch(FancyBboxPatch((x, y), W, H, boxstyle="round,pad=0.02,rounding_size=0.12", fc="white", ec=col, lw=1.8, zorder=3))
        ax.add_patch(plt.Circle((x + 0.27, y + H - 0.27), 0.2, fc=col, ec="none", zorder=4))
        ax.text(x + 0.27, y + H - 0.27, n, ha="center", va="center", fontsize=8.6, color="white", fontweight="bold", zorder=5)
        ax.text(x + 0.55, y + H - 0.27, ttl, ha="left", va="center", fontsize=9.4, color=C_AX, fontweight="bold", zorder=5)
        ax.text(x + 0.18, y + 0.38, sub, ha="left", va="center", fontsize=8.0, color=C_MUTE, zorder=5)
    # 앞으로 가는 화살표 (행마다 방향이 바뀌는 뱀 모양)
    for i in range(11):
        (x0, y0), (x1, y1) = pos[i], pos[i + 1]
        if y0 == y1:
            if x1 > x0:
                _arrow(ax, (x0 + W + 0.03, y0 + H / 2 - 0.12), (x1 - 0.03, y1 + H / 2 - 0.12))
            else:
                _arrow(ax, (x0 - 0.03, y0 + H / 2 - 0.12), (x1 + W + 0.03, y1 + H / 2 - 0.12))
        else:
            _arrow(ax, (x0 + W / 2, y0 - 0.03), (x1 + W / 2, y1 + H + 0.03))
    # 되돌림(빨간 점선) — 관문을 못 넘으면 앞 단계로
    (x6, y6), (x5, y5) = pos[5], pos[4]
    _arrow(ax, (x6 + W * 0.7, y6 + H + 0.03), (x5 + W * 0.25, y5 + H + 0.03), color=C_M, lw=1.2, ls="--", rad=-0.45, z=6)
    ax.text((x6 + W * 0.7 + x5 + W * 0.25) / 2, y5 + H + 0.62, "불합격 → 5 로: 격자 범위·간격을 바꿔 다시", ha="center", fontsize=7.8, color=C_M)
    (x10, y10), (x7, y7) = pos[9], pos[6]
    _arrow(ax, (x10 + W * 0.3, y10 + H + 0.03), (x7 + W * 0.3, y7 - 0.03), color=C_M, lw=1.2, ls="--", z=6)
    ax.text(x10 + W * 0.3 + 0.1, y10 + H + 0.55, "물성 미달 →\n7·8 재검토", fontsize=7.8, color=C_M, va="center")
    (x11, y11) = pos[10]
    _arrow(ax, (x11 + W * 0.7, y11 + H + 0.03), (x7 + W * 0.85, y7 - 0.03), color=C_M, lw=1.2, ls="--", rad=-0.12, z=6)
    ax.text(x11 + W * 0.7 + 0.12, y11 + H + 0.62, "산포 큼 → 7:\n한가운데 재선정", fontsize=7.8, color=C_M, va="center")
    ax.text(0.2, 0.62, "파랑: 준비   ·   주황: 조건 찾기·다듬기·확인   ·   초록: 반복성 확인과 고정      빨간 점선: 되돌림(관문을 못 넘으면 앞 단계로)", fontsize=8.6, color=C_AX)
    ax.text(0.2, 0.2, "관문 통과 기준은 단계마다 숫자로 먼저 적어 둔다 — 결과를 본 뒤에 기준을 바꾸지 않는다.", fontsize=8.6, color=C_MUTE)
    ax.set_title("LPBF 파라미터 개발 절차 — 12 단계와 되돌림 (본문 13.6)", fontsize=11, color=C_AX, loc="left")
    save(fig, "pd-dev-flow")




# ---------------------------------------------------------------- 6. 용어 사전용 스캔 전략 개관
def scan_strategy_glossary():
    import os
    from _common import OUT, DPI
    fig, axs = plt.subplots(1, 3, figsize=(11.2, 4.4), gridspec_kw=dict(wspace=0.1))

    # (a) 해치 간격과 풀 폭: 왕복(래스터) 스캔선 위에 풀 띠를 겹쳐 그림
    ax = axs[0]
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 10)
    ax.set_aspect("equal")
    ax.axis("off")
    ax.set_title("① 해치 간격 h — 풀 띠가 겹쳐야 빈틈이 없다", fontsize=9.6, color=C_AX, loc="left")
    h, Wp = 1.5, 2.1
    ys = [2.2 + i * h for i in range(5)]
    for y in ys:
        ax.add_patch(Rectangle((1.0, y - Wp / 2), 8.0, Wp, fc="#f3b48a", ec="none", alpha=0.35, zorder=1))
    for i, y in enumerate(ys):
        a, b = (1.0, 9.0) if i % 2 == 0 else (9.0, 1.0)
        _arrow(ax, (a, y), (b, y), color=C_A, lw=1.6, ms=9, z=4)
        if i + 1 < len(ys):
            _arrow(ax, (b, y), (b, ys[i + 1]), color=C_MUTE, lw=1.0, ms=7, ls=":", z=3)
    ax.annotate("", xy=(9.6, ys[1]), xytext=(9.6, ys[2]), arrowprops=dict(arrowstyle="<->", color=C_AX, lw=1.1))
    ax.text(9.75, (ys[1] + ys[2]) / 2, "h", fontsize=10, color=C_AX, va="center")
    ax.annotate("", xy=(0.45, ys[2] - Wp / 2), xytext=(0.45, ys[2] + Wp / 2), arrowprops=dict(arrowstyle="<->", color=C_M, lw=1.1))
    ax.text(0.35, ys[2], "W", fontsize=10, color=C_M, ha="right", va="center")
    ax.text(5, -0.2, "파랑 = 레이저 경로, 주황 띠 = 녹은 폭 W\n겹침 = W - h", ha="center", va="top", fontsize=8.4, color=C_MUTE)

    # (b) 층 회전: n 층과 n+1 층의 해치를 겹쳐 그림
    ax = axs[1]
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 10)
    ax.set_aspect("equal")
    ax.axis("off")
    ax.set_title("② 층마다 방향을 돌린다 (예: 67°)", fontsize=9.6, color=C_AX, loc="left")
    box = Rectangle((1, 1), 8, 8, fc="white", ec=C_AX, lw=1.2, zorder=1)
    ax.add_patch(box)

    def lines(ang, color, step=0.6):
        th = math.radians(ang)
        d = np.array([math.cos(th), math.sin(th)])
        n = np.array([-d[1], d[0]])
        c = np.array([5.0, 5.0])
        for s in np.arange(-9, 9, step):
            p = c + n * s
            ln, = ax.plot([p[0] - d[0] * 14, p[0] + d[0] * 14], [p[1] - d[1] * 14, p[1] + d[1] * 14], color=color, lw=0.9, alpha=0.85, zorder=2)
            ln.set_clip_path(box)

    lines(0, C_A)
    lines(67, C_G)
    ax.text(5, 9.4, "파랑 n 층 · 주황 n+1 층(겹쳐 그림)", ha="center", fontsize=8.4, color=C_AX)
    ax.text(5, 0.4, "한 방향으로만 쌓이던 열과 응력이 흩어진다", ha="center", fontsize=8.4, color=C_MUTE)

    # (c) 아일랜드
    ax = axs[2]
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 10)
    ax.set_aspect("equal")
    ax.axis("off")
    ax.set_title("③ 아일랜드 — 구역을 번갈아 채운다", fontsize=9.6, color=C_AX, loc="left")
    box = Rectangle((1, 1), 8, 8, fc="white", ec=C_AX, lw=1.2, zorder=1)
    ax.add_patch(box)
    isl = 8 / 3
    order = [4, 0, 8, 2, 6, 1, 7, 3, 5]
    for k, idx in enumerate(order):
        i, j = idx % 3, idx // 3
        x0, y0 = 1 + i * isl, 1 + j * isl
        sub = Rectangle((x0, y0), isl, isl, fc="none", ec=C_MUTE, lw=0.7, zorder=2)
        ax.add_patch(sub)
        horizontal = (i + j) % 2 == 0
        for s in np.arange(0.2, isl, 0.34):
            if horizontal:
                ax.plot([x0 + 0.08, x0 + isl - 0.08], [y0 + s, y0 + s], color=C_A, lw=0.8, zorder=3)
            else:
                ax.plot([x0 + s, x0 + s], [y0 + 0.08, y0 + isl - 0.08], color=C_A, lw=0.8, zorder=3)
        ax.text(x0 + isl / 2, y0 + isl / 2, str(k + 1), ha="center", va="center", fontsize=11, color=C_M, fontweight="bold",
                bbox=dict(fc="white", ec="none", alpha=0.85, pad=1.5), zorder=5)
    ax.text(5, 9.4, "빨강 숫자 = 구역을 채우는 순서(예)", ha="center", fontsize=8.4, color=C_AX)
    ax.text(5, 0.4, "다음 층은 구역 경계를 옮겨 이음매를 엇갈리게", ha="center", fontsize=8.4, color=C_MUTE)

    fig.suptitle("스캔 전략과 해치 간격 — 레이저가 한 층을 훑는 방식 (개략, 위에서 본 모습)", fontsize=11, color=C_AX, y=1.0)
    gdir = os.path.join(os.path.dirname(OUT), "glossary")
    os.makedirs(gdir, exist_ok=True)
    fig.savefig(os.path.join(gdir, "scan-strategy-hatch.png"), dpi=DPI, bbox_inches="tight", facecolor="white", edgecolor="none")
    plt.close(fig)
    print("saved glossary scan-strategy-hatch")




def _save_gl(fig, name):
    import os
    from _common import OUT, DPI
    gdir = os.path.join(os.path.dirname(OUT), "glossary")
    os.makedirs(gdir, exist_ok=True)
    fig.savefig(os.path.join(gdir, name + ".png"), dpi=DPI, bbox_inches="tight", facecolor="white", edgecolor="none")
    plt.close(fig)
    print("saved glossary", name)


# ---------------------------------------------------------------- 7. 용어 사전용 증인 시편
def witness_glossary():
    fig, axs = plt.subplots(1, 2, figsize=(11.0, 4.9), gridspec_kw=dict(width_ratios=[1.05, 1], wspace=0.12))
    # (a) 위에서 본 배치
    ax = axs[0]
    ax.set_xlim(-30, 280)
    ax.set_ylim(-24, 268)
    ax.set_aspect("equal")
    ax.axis("off")
    ax.set_title("① 같은 빌드, 플레이트의 여러 위치에", fontsize=10, color=C_AX, loc="left")
    ax.add_patch(Rectangle((0, 0), 250, 250, fc="#f4f6f9", ec=C_AX, lw=1.5))
    parts = [(40, 150, 70, 60), (140, 40, 80, 70), (150, 150, 70, 70)]
    for x, y, w, h in parts:
        ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0,rounding_size=6", fc="#cfe0f2", ec=C_A, lw=1.4))
    ax.text(75, 180, "부품", ha="center", fontsize=9, color=C_A)
    ax.text(180, 75, "부품", ha="center", fontsize=9, color=C_A)
    ax.text(185, 185, "부품", ha="center", fontsize=9, color=C_A)
    spots = [(15, 15), (235, 15), (15, 235), (235, 235), (125, 125), (125, 18), (125, 232)]
    for i, (x, y) in enumerate(spots):
        ax.add_patch(Rectangle((x - 6, y - 6), 12, 12, fc=C_G, ec="white", lw=0.8, zorder=4))
        ax.text(x, y + (10 if y < 200 else -17), f"W{i + 1}", ha="center", fontsize=7.6, color=C_G, fontweight="bold")
    _arrow(ax, (-28, 125), (-6, 125), color=C_A, lw=2.0, ms=13)
    ax.text(-17, 137, "Ar", fontsize=8.5, color=C_A, ha="center")
    _arrow(ax, (256, 125), (278, 125), color=C_A, lw=2.0, ms=13)
    ax.text(267, 137, "배기", fontsize=8.5, color=C_A, ha="center")
    ax.text(125, -16, "주황 W = 증인 시편(구석 · 중앙 · 가스 상류/하류)", ha="center", fontsize=8.6, color=C_AX)

    # (b) 옆에서 본 높이 분포 + 판정
    ax = axs[1]
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 10)
    ax.axis("off")
    ax.set_title("② 높이도 바꾸고, 시험 결과는 기준과 비교", fontsize=10, color=C_AX, loc="left")
    ax.add_patch(Rectangle((0.6, 0.9), 4.2, 0.35, fc="#9aa5b1", ec="none"))
    ax.text(2.7, 0.35, "빌드 플레이트", ha="center", fontsize=8.4, color=C_MUTE)
    ax.add_patch(Rectangle((1.1, 1.25), 1.7, 6.6, fc="#cfe0f2", ec=C_A, lw=1.3))
    ax.text(1.95, 4.5, "부품", ha="center", fontsize=9, color=C_A)
    for k, yy in enumerate([1.6, 4.3, 7.0]):
        ax.add_patch(Rectangle((3.3, yy), 0.9, 0.7, fc=C_G, ec="white"))
        ax.text(3.75, yy + 0.95, f"높이 {k + 1}", fontsize=8.0, color=C_G, va="center", ha="center")
    _arrow(ax, (0.3, 1.3), (0.3, 8.2), color=C_AX, lw=1.3)
    ax.text(0.1, 8.5, "Z", fontsize=9, color=C_AX)
    # 오른쪽: 판정 도식
    ax.add_patch(FancyBboxPatch((5.6, 6.3), 3.9, 1.5, boxstyle="round,pad=0.02,rounding_size=0.15", fc="white", ec=C_G, lw=1.5))
    ax.text(7.55, 7.05, "증인 시편 시험\n(인장 · 밀도 · 조직)", ha="center", va="center", fontsize=8.6, color=C_AX)
    ax.add_patch(FancyBboxPatch((5.6, 3.6), 3.9, 1.5, boxstyle="round,pad=0.02,rounding_size=0.15", fc="white", ec=C_AX, lw=1.5))
    ax.text(7.55, 4.35, "미리 정한 합격 기준\n평균 · 흩어짐 · 최저값", ha="center", va="center", fontsize=8.6, color=C_AX)
    ax.add_patch(FancyBboxPatch((5.6, 0.9), 1.85, 1.2, boxstyle="round,pad=0.02,rounding_size=0.15", fc="#e3f0e5", ec=C_OK, lw=1.5))
    ax.text(6.52, 1.5, "합격\n→ 부품 인도", ha="center", va="center", fontsize=8.2, color=C_OK)
    ax.add_patch(FancyBboxPatch((7.65, 0.9), 1.85, 1.2, boxstyle="round,pad=0.02,rounding_size=0.15", fc="#f6dcd9", ec=C_M, lw=1.5))
    ax.text(8.57, 1.5, "불합격\n→ 원인 조사", ha="center", va="center", fontsize=8.2, color=C_M)
    _arrow(ax, (7.55, 6.25), (7.55, 5.15), color=C_AX, lw=1.3)
    _arrow(ax, (7.0, 3.55), (6.6, 2.15), color=C_OK, lw=1.3)
    _arrow(ax, (8.1, 3.55), (8.5, 2.15), color=C_M, lw=1.3)
    _arrow(ax, (4.3, 7.35), (5.55, 7.1), color=C_G, lw=1.2)
    fig.suptitle("증인 시편 — 부품 대신 시험하는, 같은 빌드의 쌍둥이 (개략)", fontsize=11, color=C_AX, y=1.0)
    _save_gl(fig, "witness-coupon-layout")


# ---------------------------------------------------------------- 8. 용어 사전용 공정 자격 · 파라미터 고정
def qualification_glossary():
    fig, axs = plt.subplots(1, 2, figsize=(11.4, 5.0), gridspec_kw=dict(width_ratios=[1.15, 1], wspace=0.1))
    ax = axs[0]
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 10)
    ax.axis("off")
    ax.set_title("① 고정하는 것(QMP)과 지키는 방법", fontsize=10, color=C_AX, loc="left")

    def box(x, y, w, h, title, sub, col):
        ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.02,rounding_size=0.15", fc="white", ec=col, lw=1.6))
        ax.text(x + w / 2, y + h - 0.35, title, ha="center", va="center", fontsize=9, color=col, fontweight="bold")
        ax.text(x + w / 2, y + h / 2 - 0.2, sub, ha="center", va="center", fontsize=7.9, color=C_AX)

    ax.add_patch(FancyBboxPatch((0.2, 4.7), 9.6, 4.6, boxstyle="round,pad=0.02,rounding_size=0.2", fc="#f4f6f9", ec=C_A, lw=1.4, ls="--"))
    ax.text(0.45, 9.0, "QMP — 부품과 무관하게 고정하는 기본 공정", fontsize=9, color=C_A, fontweight="bold", va="center")
    box(0.5, 6.4, 2.1, 1.9, "분말", "규격 · lot\n재사용 한도", C_A)
    box(2.8, 6.4, 2.1, 1.9, "용융 공정", "파라미터 파일\n가스 · 플레이트", C_A)
    box(5.1, 6.4, 2.1, 1.9, "열처리", "후처리 경로", C_A)
    box(7.4, 6.4, 2.1, 1.9, "장비", "기계별 인증\n정비 후 재인증", C_A)
    ax.text(5, 5.35, "장비 한 대마다 따로 인증한다 — '기계 한 대 = 주조 공장 하나'", ha="center", fontsize=8.4, color=C_AX)
    _arrow(ax, (5.0, 4.65), (5.0, 3.85), color=C_AX, lw=1.4)
    box(0.5, 2.0, 4.3, 1.75, "증인 시편 시험", "빌드마다 같이 만들어 시험", C_G)
    box(5.2, 2.0, 4.3, 1.75, "합격 기준", "PCRD 에서 정한 평균·산포·최저값", C_OK)
    _arrow(ax, (4.85, 2.9), (5.15, 2.9), color=C_AX, lw=1.4)
    ax.text(5.0, 1.68, "통계적 공정 관리(SPC) — 빌드마다 결과를 합격 기준과 비교해 감시", ha="center", va="center", fontsize=8.2, color=C_OK)
    ax.add_patch(FancyBboxPatch((0.5, 0.15), 9.0, 1.2, boxstyle="round,pad=0.02,rounding_size=0.15", fc="#f6dcd9", ec=C_M, lw=1.4))
    ax.text(5.0, 0.75, "고정한 것을 바꾸면 재검증한다\n인증된 부품 공정은 재인증 없이 바꾸지 않는다", ha="center", va="center", fontsize=8.6, color=C_M)

    # (b) PCRD 와 합격 기준 분포
    ax = axs[1]
    x = np.linspace(-4, 4, 400)
    y = np.exp(-x ** 2 / 2)
    ax.fill_between(x, 0, y, color="#cfe0f2", alpha=0.8)
    ax.plot(x, y, color=C_A, lw=1.6)
    ax.axvline(0, color=C_AX, lw=1.0, ls=":")
    ax.annotate("", xy=(-1.2, 0.42), xytext=(1.2, 0.42), arrowprops=dict(arrowstyle="<->", color=C_OK, lw=1.4))
    ax.text(0, 0.47, "평균의 허용 범위", ha="center", fontsize=8.6, color=C_OK, bbox=dict(fc="#d4e3f3", ec="none", pad=1.0))
    ax.annotate("", xy=(-2.3, 0.1), xytext=(2.3, 0.1), arrowprops=dict(arrowstyle="<->", color=C_G, lw=1.4))
    ax.text(0, 0.14, "흩어짐(표준편차)의\n허용 범위", ha="center", fontsize=8.6, color=C_G, bbox=dict(fc="#d4e3f3", ec="none", pad=1.0))
    ax.axvline(-3.0, color=C_M, lw=1.6)
    ax.text(-2.9, 0.78, "가장 낮은 한 개의\n값에 대한 하한", ha="left", fontsize=8.4, color=C_M)
    ax.text(0, 1.06, "PCRD: 이 장비의 정상 증인 시편 값의 분포", ha="center", fontsize=9, color=C_A, fontweight="bold",
            bbox=dict(fc="white", ec="none", pad=1.5))
    ax.set_xlim(-4, 4)
    ax.set_ylim(0, 1.2)
    ax.set_xlabel("증인 시편의 측정값(예: 인장강도)", fontsize=9, color=C_AX)
    ax.set_yticks([])
    ax.spines[["top", "right", "left"]].set_visible(False)
    ax.tick_params(bottom=False, labelbottom=False)
    ax.set_title("② 합격 기준은 설계값이 아니라 장비의 분포에서", fontsize=10, color=C_AX, loc="left")
    fig.suptitle("공정 자격과 파라미터 고정 — QMP · PCRD · SPC (NASA 방식 개략, 분포는 모양만 그린 예)", fontsize=11, color=C_AX, y=1.0)
    _save_gl(fig, "process-qualification-chain")


if __name__ == "__main__":
    pool_geometry()
    isolines()
    scan_regions()
    doe_layout()
    dev_flow()
    scan_strategy_glossary()
    witness_glossary()
    qualification_glossary()

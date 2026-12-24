# -*- coding: utf-8 -*-
"""
Ch.15~18 측정과 검증 도표. 출력: client/src/assets/guide/ms-*.png
  ms-orientation  시편 방향 표기(ISO/ASTM 52921 직교 방향 표기)
  ms-archimedes   아르키메데스 밀도 측정 도식과 계산 예
  ms-ct-limit     CT 부품 크기-검출 한계, 단면 관찰의 한계
  ms-plate-layout 빌드 플레이트 위 witness 시편 배치
  ms-stat         시편 수와 신뢰구간 폭, 데이터시트 비교
글로서리 도표(용어 개요) → client/src/assets/glossary/: relative-density-ref · orientation-designation · xray-ct-principle
수치 근거: B311-22(물 밀도 표, 질량 읽음 한계), du Plessis 외 (2018) 3D Print. Addit. Manuf. 5(3) 의 3 voxel · 부품폭/2000 경험칙,
Student t 임계값(NIST e-Handbook 1.3.6.7.2). 시험 결과 숫자는 계산 연습용 가상값이다.
"""
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, FancyArrowPatch, Circle, FancyBboxPatch
from scipy import stats
import os
from _common import save, OUT, DPI, C_AX, C_G, C_A, C_M, C_MUTE, C_OK


# ───────────────────────── 1. 시편 방향 표기 ─────────────────────────
KU, KV = 0.55, 0.32   # 빗투영: y 가 깊어질수록 오른쪽 위로 밀린다


def proj(x, y, z):
    return (x + KU * y, z + KV * y)


def draw_box(ax, x0, y0, z0, dx, dy, dz, color, edge="#333333"):
    x1, y1, z1 = x0 + dx, y0 + dy, z0 + dz
    def poly(pts, shade):
        ax.add_patch(plt.Polygon([proj(*q) for q in pts], closed=True, fc=shade, ec=edge, lw=0.8))
    import matplotlib.colors as mc
    base = np.array(mc.to_rgb(color))
    poly([(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)], base)                   # 앞면
    poly([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], np.minimum(base * 1.18 + 0.05, 1))   # 윗면
    poly([(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)], base * 0.72)             # 오른쪽 면


def fig_orientation():
    fig, ax = plt.subplots(figsize=(9.6, 5.8))
    ax.set_aspect("equal"); ax.axis("off")
    draw_box(ax, 0, 0, -0.4, 12, 8, 0.4, "#b9c2cc")                       # 빌드 플레이트
    boxes = [
        (0.9, 0.9, 0, 4.2, 1.2, 0.35, "#2f6fb0", "XY", (5.35, 1.5, -0.35)),   # 눕힘 — 이름은 오른쪽 옆(위에 두면 뒤의 XZ 를 덮는다)
        (0.9, 4.2, 0, 4.2, 0.35, 1.2, "#2f6d3a", "XZ", (0.9, 4.2, 1.25)),   # 모서리로 세움
        (7.0, 2.2, 0, 1.2, 0.35, 4.2, "#c2621f", "ZX", (7.0, 2.2, 4.25)),   # 세움
        (10.0, 5.4, 0, 0.55, 0.55, 4.2, "#b4322a", "Z", (10.0, 5.4, 4.25)),  # 둥근 막대(Z)
    ]
    for x0, y0, z0, dx, dy, dz, col, lab, _ in sorted(boxes, key=lambda b: -b[1]):
        draw_box(ax, x0, y0, z0, dx, dy, dz, col)
    for x0, y0, z0, dx, dy, dz, col, lab, (tx, ty, tz) in boxes:
        u, v = proj(tx, ty, tz)
        ax.text(u + 0.1, v + 0.25, lab, fontsize=14, fontweight="bold", color=col)
    # 축
    o = proj(-0.2, -0.2, 0)
    for (dx, dy, dz, lab, ox, oy) in ((3.6, 0, 0, "X", -0.1, -0.85), (0, 3.6, 0, "Y", -0.6, 0.05), (0, 0, 3.4, "Z (빌드 방향)", 0.15, 0.1)):
        e = proj(-0.2 + dx, -0.2 + dy, dz)
        ax.annotate("", xy=e, xytext=o, arrowprops=dict(arrowstyle="-|>", color="#111", lw=1.8))
        ax.text(e[0] + ox, e[1] + oy, lab, fontsize=13, fontweight="bold")
    u, v = proj(8.2, -0.2, -0.4)
    ax.text(u, v - 0.75, "빌드 플레이트 (장비 앞면이 아래쪽)", ha="center", fontsize=10, color=C_AX)
    ax.set_xlim(-1, 17); ax.set_ylim(-2.2, 8.2)
    fig.suptitle("시편 방향 표기 - 가장 긴 변이 놓인 축을 먼저, 둘째로 긴 변의 축을 다음에 쓴다", fontsize=12, color=C_AX, y=0.97)
    fig.text(0.5, 0.03, "납작한 시편: XY(눕힘) · XZ(모서리로 세움) · ZX(세움)     둥근 막대: 한 글자(X, Y, Z)     기울인 막대: 'B+45 from Z' 처럼 회전을 덧붙임",
             ha="center", fontsize=9.5, color=C_AX)
    save(fig, "ms-orientation")


# ───────────────────────── 2. 아르키메데스 ─────────────────────────
def fig_archimedes():
    A, F, T, rw, ref = 14.930, 11.560, 22.0, 0.9978, 4.43
    D = A * rw / (A - F)
    rel = D / ref * 100
    fig, axs = plt.subplots(1, 2, figsize=(10.4, 5.4), gridspec_kw={"width_ratios": [1, 1.15]})
    for ax in axs:
        ax.set_xlim(0, 10); ax.set_ylim(0, 10); ax.axis("off")
    # (a) 공기 중
    ax = axs[0]
    ax.text(5, 9.5, "① 공기 중 질량  A", ha="center", fontsize=12, fontweight="bold", color=C_AX)
    ax.add_patch(Rectangle((2.2, 1.0), 5.6, 0.5, fc="#8a96a3", ec="#333"))
    ax.add_patch(Rectangle((3.2, 1.5), 3.6, 1.3, fc="#e8edf2", ec="#333"))
    ax.text(5, 2.15, "저울 접시", ha="center", fontsize=9, color=C_AX)
    ax.add_patch(Rectangle((4.1, 2.8), 1.8, 1.8, fc="#2f6fb0", ec="#222"))
    ax.text(5, 3.7, "시편", ha="center", va="center", color="white", fontsize=11, fontweight="bold")
    ax.annotate("", xy=(5, 4.7), xytext=(5, 6.2), arrowprops=dict(arrowstyle="-|>", color=C_M, lw=2))
    ax.text(5.25, 5.4, "아래로 당기는 무게", fontsize=9, color=C_M)
    ax.text(5, 7.2, "읽음  A = %.3f g" % A, ha="center", fontsize=13, fontweight="bold", color=C_A,
            bbox=dict(boxstyle="round,pad=0.35", fc="#eef4fb", ec=C_A))
    ax.text(5, 0.2, "(저울 읽음 한계: 10–100 g 은 0.001 g — B311 표 1)", ha="center", fontsize=8.5, color=C_MUTE)
    # (b) 물속
    ax = axs[1]
    ax.text(5, 9.5, "② 물속에서 매달아 잰 질량  F", ha="center", fontsize=12, fontweight="bold", color=C_AX)
    ax.plot([5, 5], [8.6, 6.0], color="#333", lw=1.2)
    ax.add_patch(Rectangle((1.6, 0.9), 6.8, 5.4, fc="#d7e9f7", ec="#333", lw=1.4, alpha=0.9))
    ax.plot([1.6, 8.4], [5.6, 5.6], color="#2f6fb0", lw=1.2, ls="--")
    ax.text(8.55, 5.6, "수면", va="center", fontsize=8.5, color=C_A)
    ax.add_patch(Rectangle((4.1, 2.3), 1.8, 1.8, fc="#2f6fb0", ec="#222"))
    ax.plot([5, 5], [4.1, 5.6], color="#333", lw=1.2)
    ax.text(5, 3.2, "시편", ha="center", va="center", color="white", fontsize=11, fontweight="bold")
    ax.annotate("", xy=(6.7, 4.0), xytext=(6.7, 2.4), arrowprops=dict(arrowstyle="-|>", color=C_OK, lw=2))
    ax.text(6.95, 3.1, "부력\n= 밀어낸\n물의 무게", fontsize=8.3, color=C_OK, va="center")
    ax.add_patch(Circle((4.35, 2.55), 0.14, fc="white", ec="#555"))
    ax.text(2.0, 1.55, "표면 기포는 부피를 부풀린다 →\n밀도가 낮게 나온다", fontsize=8.3, color=C_M, va="center")
    ax.text(5, 7.2, "읽음  F = %.3f g   (물 %.1f °C, ρw = %.4f)" % (F, T, rw), ha="center", fontsize=11.5, fontweight="bold", color=C_A,
            bbox=dict(boxstyle="round,pad=0.35", fc="#eef4fb", ec=C_A))
    ax.text(5, 0.2, "지지 철사는 영점(tare)으로 뺀다 — 철사는 가늘수록 좋다", ha="center", fontsize=8.5, color=C_MUTE)
    fig.suptitle("부피 = (A - F) / ρw  →  밀도 D = A · ρw / (A - F)   (ASTM B311 식 3)", fontsize=12.5, color=C_AX, y=1.0)
    fig.text(0.5, -0.02,
             "계산 예: D = %.3f × %.4f / (%.3f - %.3f) = %.4f g/cm³   →   기준 4.43 g/cm³ 대비 상대밀도 %.2f %%   (가상 측정값)" % (A, rw, A, F, D, rel),
             ha="center", fontsize=10.5, color=C_AX)
    save(fig, "ms-archimedes")


# ───────────────────────── 3. CT 한계와 단면 관찰 ─────────────────────────
def fig_ct_limit():
    fig, axs = plt.subplots(1, 2, figsize=(10.6, 4.9), gridspec_kw={"width_ratios": [1.15, 1]})
    # (a) CT
    ax = axs[0]
    size = np.logspace(np.log10(3.0), np.log10(200), 100)       # 부품에서 가장 넓은 치수, mm
    voxel_um = size / 2000.0 * 1000.0                         # 최선 voxel (µm) = 폭/2000
    pore_um = 3 * voxel_um
    ax.loglog(size, voxel_um, color=C_A, lw=2, label="최선 voxel 크기 (= 부품 폭 / 2000)")
    ax.loglog(size, pore_um, color=C_M, lw=2.4, label="신뢰해서 잡히는 최소 기공 (~ 3 voxel)")
    ax.fill_between(size, pore_um, 1e4, color=C_M, alpha=0.07)
    ax.fill_between(size, 0.1, pore_um, color=C_MUTE, alpha=0.12)
    ax.text(3.3, 420, "붉은 선 위 크기의 기공은 잡힐 수 있다", fontsize=9.5, color=C_M)
    ax.text(3.3, 1.15, "붉은 선 아래 크기의 기공은 놓칠 수 있다", fontsize=9.5, color=C_AX)
    for s in (10, 20, 50, 100):
        ax.plot([s], [3 * s / 2.0], "o", color=C_M, ms=6)
        ax.annotate("%d mm → %g µm" % (s, 3 * s / 2.0), (s, 3 * s / 2.0), textcoords="offset points", xytext=(-8, 8), ha="right", fontsize=8.8, color=C_M)
    ax.set_xlabel("부품에서 가장 넓은 치수 (mm)", fontsize=10.5)
    ax.set_ylabel("크기 (µm)", fontsize=10.5)
    ax.set_xlim(3.0, 200); ax.set_ylim(0.9, 5000)
    ax.set_title("(a) X선 CT — 부품이 클수록 작은 기공을 놓친다", fontsize=11, color=C_AX)
    ax.legend(loc="upper left", fontsize=8.5, frameon=False)
    ax.grid(alpha=0.25, which="both")
    # (b) 단면
    ax = axs[1]
    ax.set_xlim(0, 10); ax.set_ylim(-1.8, 10); ax.axis("off")
    ax.set_title("(b) 단면(금속 조직) 관찰 — 한 평면만 본다", fontsize=11, color=C_AX)
    ax.add_patch(Rectangle((0.6, 1.4), 8.8, 7.0, fc="#eef1f4", ec="#333"))
    rng = np.random.default_rng(7)
    pores = [(2.2, 6.9, 0.55), (4.6, 5.1, 0.35), (7.4, 7.2, 0.45), (3.3, 3.0, 0.5), (6.6, 3.4, 0.3), (8.4, 5.2, 0.25)]
    cut_y = 5.0
    for x, y, r in pores:
        ax.add_patch(Circle((x, y), r, fc="white", ec="#555", lw=1, ls="--"))
        if abs(y - cut_y) < r:
            rr = np.sqrt(r ** 2 - (y - cut_y) ** 2)
            ax.add_patch(Circle((x, cut_y), rr, fc="#333", ec="#333"))
    ax.plot([0.6, 9.4], [cut_y, cut_y], color=C_M, lw=2)
    ax.text(0.75, 5.35, "단면 절단면", fontsize=9, color=C_M)
    ax.text(5, -0.2, "절단면에 걸린 기공만 검게 보이고,\n걸린 위치에 따라 실제보다 작게 보인다.\n그래서 여러 시야·여러 단면의 평균이 필요하다", ha="center", fontsize=9, color=C_AX)
    fig.suptitle("보이는 기공 크기의 한계 — 방법마다 놓치는 것이 다르다", fontsize=12.5, color=C_AX, y=1.02)
    save(fig, "ms-ct-limit")


# ───────────────────────── 4. 빌드 플레이트 배치 ─────────────────────────
def fig_plate_layout():
    fig, axs = plt.subplots(1, 2, figsize=(10.8, 5.2), gridspec_kw={"width_ratios": [1.25, 1]})
    ax = axs[0]
    ax.set_xlim(-0.6, 10.6); ax.set_ylim(-1.2, 11.2); ax.set_aspect("equal"); ax.axis("off")
    ax.add_patch(Rectangle((0, 0), 10, 10, fc="#eef1f4", ec="#333", lw=1.6))
    ax.set_title("(a) 위에서 본 플레이트 — 위치에 따라 결과가 달라질 수 있다", fontsize=11, color=C_AX)
    # 가스 흐름
    for y in (0.4, 3.0, 7.0, 9.6):
        ax.annotate("", xy=(9.6, y), xytext=(0.4, y), arrowprops=dict(arrowstyle="-|>", color="#9bb7d4", lw=1.2), zorder=1)
    ax.text(0.2, 10.35, "가스 흐름 → (장비마다 방향이 다르다)", fontsize=9, color=C_A)
    ax.text(5, -0.8, "기계 앞면(front)이 아래쪽 · X 는 오른쪽 · Y 는 위쪽(뒤쪽)", ha="center", fontsize=8.8, color=C_AX)
    # 실제 부품
    ax.add_patch(Rectangle((3.4, 3.6), 3.2, 2.8, fc="#c9d3de", ec="#555", lw=1.2, hatch="//"))
    ax.text(5.0, 5.0, "실제 부품\n(본체)", ha="center", va="center", fontsize=10.5, color=C_AX, fontweight="bold", bbox=dict(fc="white", ec="none", alpha=0.9, pad=2.5))
    # witness : 네 모서리 + 중앙 근처
    spots = [(0.9, 0.9), (8.1, 0.9), (0.9, 8.1), (8.1, 8.1), (0.9, 4.6), (8.1, 4.6)]
    for i, (x, y) in enumerate(spots):
        ax.add_patch(Rectangle((x, y), 1.0, 1.0, fc=C_G, ec="#333", alpha=0.9))
        ax.text(x + 0.5, y + 0.5, "W%d" % (i + 1), ha="center", va="center", color="white", fontsize=9, fontweight="bold")
    ax.add_patch(Rectangle((4.3, 7.4), 1.4, 1.0, fc=C_A, ec="#333", zorder=3))
    ax.text(5.85, 7.9, "밀도 큐브", va="center", color=C_A, fontsize=8.8, fontweight="bold", zorder=5)
    ax.add_patch(Rectangle((4.3, 1.4), 1.4, 1.0, fc=C_A, ec="#333", zorder=3))
    ax.text(5.85, 1.9, "밀도 큐브", va="center", color=C_A, fontsize=8.8, fontweight="bold", zorder=5)
    ax.text(10.2, 0.9, "W = witness\n시편 묶음", fontsize=8.6, color=C_G, va="center")
    # (b) 옆면: 높이
    ax = axs[1]
    ax.set_xlim(0, 10.6); ax.set_ylim(-1.2, 11.2); ax.axis("off")
    ax.set_title("(b) 옆에서 본 빌드 - 세로 봉의 시작·중간·끝 구간", fontsize=11, color=C_AX)
    ax.add_patch(Rectangle((0.5, 0.2), 9.5, 0.7, fc="#8a96a3", ec="#333"))
    ax.text(5, 0.55, "빌드 플레이트", ha="center", va="center", color="white", fontsize=9)
    ax.add_patch(Rectangle((2.6, 0.9), 2.4, 8.4, fc="#c9d3de", ec="#555", hatch="//"))
    ax.text(3.8, 5.0, "부품", ha="center", va="center", fontsize=11, fontweight="bold", color=C_AX, bbox=dict(fc="white", ec="none", alpha=0.9, pad=2.5))
    ax.add_patch(Rectangle((6.0, 0.9), 0.9, 8.4, fc="#f3d9c4", ec="#222", lw=1.3))
    ax.text(6.45, 9.6, "세로(Z) 봉", ha="center", fontsize=9, color=C_AX)
    for yy, tag in ((0.9, "S (시작)"), (3.7, "M (중간)"), (6.5, "E (끝)")):
        pass
    for lo, hi, tag in ((0.9, 3.7, "S (시작)"), (3.7, 6.5, "M (중간)"), (6.5, 9.3, "E (끝)")):
        ax.add_patch(Rectangle((6.0, lo), 0.9, hi - lo, fc=C_G, ec="#222", lw=1.0, alpha=0.55 if tag[0] != "M" else 0.8))
        ax.text(7.2, (lo + hi) / 2, tag, ha="left", va="center", fontsize=9, color=C_AX)
    ax.add_patch(Rectangle((0.8, 0.9), 1.4, 0.5, fc=C_A, ec="#333"))
    ax.text(1.5, 1.7, "XY 봉", ha="center", va="center", color=C_A, fontsize=9, fontweight="bold")
    ax.annotate("", xy=(10.0, 10.2), xytext=(10.0, 1.0), arrowprops=dict(arrowstyle="-|>", color="#222", lw=1.6))
    ax.text(10.0, 10.5, "Z", fontsize=12, fontweight="bold", ha="right")
    ax.text(5, -0.9, "세로 봉은 높이 구간마다 따로 시편을 떼어 시험한다", ha="center", fontsize=8.8, color=C_AX)
    fig.suptitle("witness 시편은 같은 빌드, 여러 위치·높이에 같은 개수씩 둔다", fontsize=12.5, color=C_AX, y=1.0)
    save(fig, "ms-plate-layout")


# ───────────────────────── 5. 통계: n 과 신뢰구간 ─────────────────────────
def fig_stat():
    fig, axs = plt.subplots(1, 2, figsize=(10.6, 4.8), gridspec_kw={"width_ratios": [1, 1.1]})
    ax = axs[0]
    n = np.arange(2, 31)
    w = stats.t.ppf(0.975, n - 1) / np.sqrt(n)
    ax.plot(n, w, color=C_A, lw=2.2)
    for k in (3, 5, 10, 30):
        v = stats.t.ppf(0.975, k - 1) / np.sqrt(k)
        ax.plot([k], [v], "o", color=C_M, ms=7)
        ax.annotate("n=%d → ±%.2f s" % (k, v), (k, v), textcoords="offset points", xytext=(-8, 10) if k == 30 else (8, 6), ha="right" if k == 30 else "left", fontsize=9.5, color=C_M)
    ax.set_xlabel("시편 수 n", fontsize=10.5)
    ax.set_ylabel("평균의 95 % 신뢰구간 반폭 (표준편차 s 의 배수)", fontsize=9.5)
    ax.set_ylim(0, 3.1)
    ax.set_title("(a) 시편이 많을수록 평균이 좁혀진다  (t / √n)", fontsize=11, color=C_AX)
    ax.grid(alpha=0.25)
    # (b) 예시
    ax = axs[1]
    xy = np.array([952, 968, 941, 975, 960.])
    z = np.array([905, 921, 889, 930, 912.])
    req = 800.0
    ax.axhspan(req - 200, req, color=C_M, alpha=0.08)
    ax.axhline(req, color=C_M, lw=1.8, ls="--")
    ax.text(2.55, req + 6, "요구 하한 800 MPa (가정)", ha="right", fontsize=9, color=C_M)
    for i, (arr, lab, col) in enumerate(((xy, "XY", C_A), (z, "Z", C_G))):
        xs = np.full(len(arr), i + 1) + np.linspace(-0.12, 0.12, len(arr))
        ax.plot(xs, arr, "o", color=col, ms=7)
        m, s = arr.mean(), arr.std(ddof=1)
        h = stats.t.ppf(0.975, len(arr) - 1) * s / np.sqrt(len(arr))
        ax.errorbar([i + 1 + 0.3], [m], yerr=[h], fmt="s", color=col, capsize=6, lw=2, ms=7)
        ax.text(i + 1 + 0.36, m, "평균 %.0f\n±%.0f (95 %%)" % (m, h), fontsize=8.8, color=col, va="center")
        ax.text(i + 1, 770, "%s  s=%.0f" % (lab, s), ha="center", fontsize=9.5, color=col)
    ax.set_xlim(0.5, 2.9); ax.set_ylim(740, 1010)
    ax.set_xticks([1, 2]); ax.set_xticklabels(["XY 방향 (n=5)", "Z 방향 (n=5)"])
    ax.set_ylabel("항복강도 (MPa)", fontsize=10.5)
    ax.set_title("(b) 같은 빌드, 방향별로 따로 본다 (가상 측정값)", fontsize=11, color=C_AX)
    ax.grid(alpha=0.25, axis="y")
    save(fig, "ms-stat")


# ───────────────────────── 글로서리 도표 (용어 개요) ─────────────────────────
GL_OUT = os.path.join(os.path.dirname(OUT), "glossary")


def save_gl(fig, name):
    os.makedirs(GL_OUT, exist_ok=True)
    fig.savefig(os.path.join(GL_OUT, name + ".png"), dpi=DPI, bbox_inches="tight", facecolor="white", edgecolor="none")
    plt.close(fig)
    print("saved glossary", name)


def gl_relative_density():
    rng = np.random.default_rng(11)
    cases = [("기공 없음", 0.0), ("기공 0.2 %", 0.002), ("기공 2 %", 0.02)]
    fig, axs = plt.subplots(1, 4, figsize=(11.6, 4.2), gridspec_kw={"width_ratios": [1, 1, 1, 1.5]})
    for ax, (lab, f) in zip(axs[:3], cases):
        ax.set_xlim(0, 10); ax.set_ylim(0, 10); ax.set_aspect("equal"); ax.axis("off")
        ax.add_patch(Rectangle((0.5, 0.5), 9, 9, fc="#c9d3de", ec="#333", lw=1.3))
        area = 81.0 * f
        n = 0 if f == 0 else (3 if f < 0.01 else 14)
        if n:
            r = np.sqrt(area / n / np.pi)
            r = max(r, 0.12)
            for _ in range(n):
                ax.add_patch(Circle((rng.uniform(1.2, 8.8), rng.uniform(1.2, 8.8)), r, fc="white", ec="#555", lw=0.8))
        rel = (1 - f) * 100
        ax.set_title("%s\n상대밀도 %.1f %%" % (lab, rel), fontsize=10.5, color=C_AX)
    ax = axs[3]
    ax.set_xlim(0, 10); ax.set_ylim(0, 10); ax.axis("off")
    ax.text(0, 9.2, "상대밀도 = 측정 ÷ 기준 밀도 × 100", fontsize=10.5, fontweight="bold", color=C_AX)
    ax.text(0, 7.9, "기공률 ~ 100 % - 상대밀도", fontsize=10.5, color=C_AX)
    ax.text(0, 6.4, "기준 밀도가 달라지면 같은 측정값도\n다른 상대밀도가 된다 (Ti-6Al-4V 예)", fontsize=10, color=C_AX)
    for i, (ref, rel) in enumerate(((4.42, 4.4205 / 4.42 * 100), (4.43, 4.4205 / 4.43 * 100))):
        y = 4.5 - i * 1.5
        ax.add_patch(FancyBboxPatch((0, y - 0.45), 10.6, 1.0, boxstyle="round,pad=0.05", fc="#eef4fb", ec=C_A))
        ax.text(0.3, y, "측정 4.4205 ÷ 기준 %.2f = %.2f %%" % (ref, rel), fontsize=10, va="center", color=C_A)
    ax.text(0, 1.2, "밀도는 평균만 준다 — 기공의 크기·위치는\n알 수 없다 (개략도, 실제 기공 아님)", fontsize=9.3, color=C_MUTE)
    fig.suptitle("상대밀도 - 기공이 늘면 밀도가 기준 밀도에서 멀어진다", fontsize=12.5, color=C_AX, y=1.02)
    save_gl(fig, "relative-density-ref")


def gl_orientation():
    fig, ax = plt.subplots(figsize=(10.4, 4.9))
    ax.set_xlim(0, 20); ax.set_ylim(0, 10); ax.set_aspect("equal"); ax.axis("off")
    ax.set_title("옆에서 본 빌드 - 층(회색 줄)과 하중 방향의 관계", fontsize=11.5, color=C_AX)
    ax.add_patch(Rectangle((0.3, 0.8), 19.4, 0.5, fc="#8a96a3", ec="#333"))
    for k in range(18):
        ax.plot([0.3, 19.7], [1.6 + k * 0.45] * 2, color="#d4dae1", lw=0.6, zorder=0)
    def bar(x, y, w, h, col, lab, sub, loadvert):
        ax.add_patch(Rectangle((x, y), w, h, fc=col, ec="#222", lw=1.2, alpha=0.95))
        ax.text(x + w / 2, y + h / 2, lab, color="white", fontsize=15, fontweight="bold", ha="center", va="center")
        ax.text(x + w / 2, y + h + 0.25, sub, ha="center", va="bottom", fontsize=9, color=C_AX, bbox=dict(fc="white", ec="none", pad=1.0))
        if loadvert:
            ax.annotate("", xy=(x + w / 2, y + h + 1.0), xytext=(x + w / 2, y + h), arrowprops=dict(arrowstyle="-|>", color="#111", lw=2))
            ax.annotate("", xy=(x + w / 2, y - 1.0 + 0.0), xytext=(x + w / 2, y), arrowprops=dict(arrowstyle="-|>", color="#111", lw=2)) if False else None
        else:
            ax.annotate("", xy=(x + w + 1.3, y + h / 2), xytext=(x + w, y + h / 2), arrowprops=dict(arrowstyle="-|>", color="#111", lw=2))
            ax.annotate("", xy=(x - 1.3, y + h / 2), xytext=(x, y + h / 2), arrowprops=dict(arrowstyle="-|>", color="#111", lw=2))
    bar(2.3, 1.5, 6.0, 0.8, C_A, "XY", "가장 긴 변 X → 층 면 안에서 당김", False)
    bar(2.3, 3.4, 6.0, 1.6, C_OK, "XZ", "긴 변 X, 둘째 Z → 모서리로 세움", False)
    ax.add_patch(Rectangle((12.2, 1.4), 1.2, 7.0, fc=C_G, ec="#222", lw=1.2))
    ax.text(12.8, 5.0, "ZX", color="white", fontsize=15, fontweight="bold", ha="center", va="center")
    ax.annotate("", xy=(12.8, 9.6), xytext=(12.8, 8.4), arrowprops=dict(arrowstyle="-|>", color="#111", lw=2))
    ax.annotate("", xy=(12.8, 0.3), xytext=(12.8, 1.4), arrowprops=dict(arrowstyle="-|>", color="#111", lw=2))
    ax.text(12.8, -0.2, "긴 변 Z → 층을 가로질러 당김", ha="center", va="top", fontsize=9, color=C_AX)
    ax.annotate("", xy=(17.6, 9.3), xytext=(17.6, 2.0), arrowprops=dict(arrowstyle="-|>", color="#222", lw=2))
    ax.text(18.0, 8.8, "Z\n(+)", fontsize=12, fontweight="bold", va="center")
    ax.text(5.3, 7.4, "첫 글자 = 가장 긴 변이 놓인 축\n둘째 글자 = 둘째로 긴 변의 축", ha="center", fontsize=10.5, color=C_AX,
            bbox=dict(boxstyle="round,pad=0.4", fc="#f4f6f8", ec="#9aa5b1"))
    ax.text(5.3, 9.0, "둥근 막대는 한 글자 (X · Y · Z)\n기울이면 'B+45 from Z' 처럼 각도를 덧붙임", ha="center", fontsize=9.5, color=C_MUTE, bbox=dict(fc="white", ec="none", pad=1.5))
    save_gl(fig, "orientation-designation")


def gl_xray_ct():
    fig, axs = plt.subplots(1, 2, figsize=(10.8, 4.8), gridspec_kw={"width_ratios": [1.15, 1]})
    ax = axs[0]
    ax.set_xlim(0, 12); ax.set_ylim(0, 8); ax.set_aspect("equal"); ax.axis("off")
    ax.set_title("(a) 원리 - 돌려 가며 투과 사진을 찍어 3차원으로 합친다", fontsize=10.5, color=C_AX)
    ax.add_patch(Circle((1.0, 4.0), 0.5, fc=C_M, ec="#222"))
    ax.text(1.0, 3.0, "X선원", ha="center", fontsize=9)
    ax.add_patch(Rectangle((10.6, 1.5), 0.6, 5.0, fc="#8a96a3", ec="#222"))
    ax.text(10.9, 0.9, "검출기", ha="center", fontsize=9)
    for yy in (2.6, 3.3, 4.0, 4.7, 5.4):
        ax.plot([1.5, 10.6], [4.0, 4.0 + (yy - 4.0) * 1.6], color="#e4b7b2", lw=0.9)
    ax.add_patch(Circle((6.0, 4.0), 1.6, fc="#c9d3de", ec="#333", lw=1.4))
    for (x, y, r) in ((5.4, 4.5, 0.2), (6.5, 3.5, 0.28), (6.2, 4.7, 0.14)):
        ax.add_patch(Circle((x, y), r, fc="white", ec="#555", lw=0.8))
    ax.annotate("", xy=(7.9, 5.4), xytext=(7.5, 5.8), arrowprops=dict(arrowstyle="->", connectionstyle="arc3,rad=-0.6", color="#222"))
    ax.text(6.0, 6.45, "시편 회전", ha="center", fontsize=9.5, color=C_AX)
    ax.text(6.0, 1.0, "기공 쪽은 X선이 덜 약해져 밝게 찍힌다", ha="center", fontsize=9, color=C_AX)
    ax = axs[1]
    ax.set_title("(b) 영상의 최소 단위 voxel - 3 voxel 이상이어야 믿고 잡힌다", fontsize=10.5, color=C_AX)
    ax.set_xlim(0, 12); ax.set_ylim(0, 8); ax.set_aspect("equal"); ax.axis("off")
    cases = [(1, "1 voxel\n(놓칠 수 있음)", C_MUTE), (2, "2 voxel\n(불확실)", C_G), (3, "3 voxel\n(식별)", C_OK)]
    x0 = 0.3
    for size, lab, col in cases:
        for i in range(5):
            for j in range(5):
                ax.add_patch(Rectangle((x0 + i * 0.7, 3.2 + j * 0.7), 0.7, 0.7, fc="#e6ebf0", ec="#b6c0ca", lw=0.5))
        for i in range(size):
            for j in range(size):
                ax.add_patch(Rectangle((x0 + (2 - size // 2 + i) * 0.7 if size > 1 else x0 + 2 * 0.7, 3.2 + ((2 - size // 2 + j) if size > 1 else 2) * 0.7), 0.7, 0.7, fc="#333", ec="#b6c0ca", lw=0.5, alpha=0.85))
        ax.text(x0 + 1.75, 2.5, lab, ha="center", va="top", fontsize=9.5, color=col, fontweight="bold")
        x0 += 3.8
    ax.text(6.0, 7.4, "voxel 크기 10 µm 이면 약 30 µm 보다 큰 기공만 정량", ha="center", fontsize=9.5, color=C_AX)
    ax.text(6.0, 0.6, "최선 voxel 은 부품 폭의 약 1/2000 - 큰 부품일수록 작은 기공을 놓친다", ha="center", fontsize=9, color=C_MUTE)
    fig.suptitle("X선 CT - 부품을 자르지 않고 내부 기공을 본다", fontsize=12.5, color=C_AX, y=1.0)
    save_gl(fig, "xray-ct-principle")


if __name__ == "__main__":
    fig_orientation()
    fig_archimedes()
    fig_ct_limit()
    fig_plate_layout()
    fig_stat()
    gl_relative_density()
    gl_orientation()
    gl_xray_ct()

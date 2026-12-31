# -*- coding: utf-8 -*-
"""
R227/E14/H4c — 글로서리 A4 용어 페이지 도표 생성 (matplotlib → PNG).
3D 결정격자(mplot3d) + 겹침 없는 2D 개략 그래프. PNG 는 client/src/assets/glossary/ 로 저장,
Vite 가 번들(오프라인·CSP 안전). 개략(schematic)이며 정밀 측정값 아님.

실행:  python scripts/gen-glossary-figures.py
"""
import os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyArrowPatch, Rectangle, Circle, Polygon
from mpl_toolkits.mplot3d import proj3d
import numpy as np

# ── 한글 폰트 (Windows) ─────────────────────────────────────────────
for _f in ["Malgun Gothic", "NanumGothic", "Batang", "Gulim"]:
    try:
        matplotlib.font_manager.findfont(_f, fallback_to_default=False)
        plt.rcParams["font.family"] = _f
        break
    except Exception:
        continue
plt.rcParams["axes.unicode_minus"] = False

OUT = os.path.join(os.path.dirname(__file__), "..", "client", "src", "assets", "glossary")
os.makedirs(OUT, exist_ok=True)
DPI = 200

# 색 (앱 팔레트와 유사)
C_AX = "#4a5568"
C_G = "#c2621f"    # 오스테나이트(주황)
C_A = "#2f6fb0"    # 페라이트(청)
C_M = "#b4322a"    # 마르텐사이트(적)
C_MUTE = "#8a96a3"


def save(fig, name):
    fig.savefig(os.path.join(OUT, name + ".png"), dpi=DPI, bbox_inches="tight",
                facecolor="white", edgecolor="none")
    plt.close(fig)
    print("saved", name)


class Arrow3D(FancyArrowPatch):
    def __init__(self, xs, ys, zs, *args, **kwargs):
        super().__init__((0, 0), (0, 0), *args, **kwargs)
        self._verts3d = xs, ys, zs

    def do_3d_projection(self, renderer=None):
        xs3d, ys3d, zs3d = self._verts3d
        xs, ys, _ = proj3d.proj_transform(xs3d, ys3d, zs3d, self.axes.M)
        self.set_positions((xs[0], ys[0]), (xs[1], ys[1]))
        return np.min(zs3d)


def _cube_edges(ax, ox, oy, oz, ax_, ay_, az_, color):
    """정육면체/정방 셀 모서리."""
    x = [ox, ox + ax_]; y = [oy, oy + ay_]; z = [oz, oz + az_]
    pts = [(i, j, k) for i in x for j in y for k in z]
    edges = [(0, 1), (0, 2), (0, 4), (1, 3), (1, 5), (2, 3), (2, 6),
             (3, 7), (4, 5), (4, 6), (5, 7), (6, 7)]
    for a, b in edges:
        ax.plot(*zip(pts[a], pts[b]), color=color, lw=1.6, alpha=0.9)


def _cube_faces(ax, c, color):
    """단위셀 6면을 반투명으로 채워 입체감 (c=z 높이). BCT 는 c>1."""
    from mpl_toolkits.mplot3d.art3d import Poly3DCollection
    v = [(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0),
         (0, 0, c), (1, 0, c), (1, 1, c), (0, 1, c)]
    faces = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4],
             [2, 3, 7, 6], [1, 2, 6, 5], [0, 3, 7, 4]]
    pc = Poly3DCollection([[v[i] for i in f] for f in faces],
                          facecolor=color, alpha=0.06, edgecolor="none")
    ax.add_collection3d(pc)


def fig_martensite_lattice():
    """FCC 오스테나이트 → BCT 마르텐사이트 (3D 단위격자)."""
    fig = plt.figure(figsize=(8.4, 4.2))

    # FCC
    ax1 = fig.add_subplot(1, 2, 1, projection="3d")
    _cube_faces(ax1, 1, C_G)
    _cube_edges(ax1, 0, 0, 0, 1, 1, 1, C_G)
    corners = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]
    faces = [(0.5, 0.5, 0), (0.5, 0.5, 1), (0.5, 0, 0.5), (0.5, 1, 0.5), (0, 0.5, 0.5), (1, 0.5, 0.5)]
    ax1.scatter(*zip(*corners), s=190, c=C_G, depthshade=True, edgecolors="white", linewidths=0.5)
    ax1.scatter(*zip(*faces), s=130, c=C_G, alpha=0.55, depthshade=True, edgecolors="white", linewidths=0.5)
    # 8면체 공극(탄소가 들어갈 침입형 자리) — 큰 빈틈
    ax1.scatter([0.5], [0.5], [0.5], s=60, facecolors="none", edgecolors="#111", linewidths=1.1, depthshade=False)
    ax1.set_title("FCC 오스테나이트 (γ)", fontsize=12, color=C_G, fontweight="bold", pad=2)
    ax1.text2D(0.5, -0.02, "면심입방 · 8면체 공극 큼(탄소 고용↑)", transform=ax1.transAxes, ha="center", fontsize=8.6, color=C_MUTE)

    # BCT (c > a)
    ax2 = fig.add_subplot(1, 2, 2, projection="3d")
    c = 1.45
    _cube_faces(ax2, c, C_M)
    _cube_edges(ax2, 0, 0, 0, 1, 1, c, C_M)
    corners2 = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, c)]
    ax2.scatter(*zip(*corners2), s=190, c=C_M, depthshade=True, edgecolors="white", linewidths=0.5)
    ax2.scatter([0.5], [0.5], [c / 2], s=150, c=C_M, depthshade=True, edgecolors="white", linewidths=0.5)  # body center
    ax2.scatter([0.5], [0.5], [c * 0.83], s=80, c="#111", marker="D", depthshade=False)  # 침입형 탄소
    ax2.set_title("BCT 마르텐사이트", fontsize=12, color=C_M, fontweight="bold", pad=2)
    ax2.text2D(0.5, -0.02, "체심정방(c>a) · 탄소 과포화(◆)", transform=ax2.transAxes, ha="center", fontsize=8.6, color=C_MUTE)

    for ax, zmax in ((ax1, 1), (ax2, c)):
        ax.set_box_aspect((1, 1, zmax))
        ax.set_axis_off()
        ax.view_init(elev=18, azim=-58)
        ax.set_xlim(-0.15, 1.15); ax.set_ylim(-0.15, 1.15); ax.set_zlim(-0.1, max(1, zmax) + 0.1)

    fig.text(0.5, 0.55, "급랭·무확산 전단", ha="center", fontsize=10, color=C_M)
    fig.text(0.5, 0.5, "──▶", ha="center", fontsize=15, color=C_M)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.98, bottom=0.06, wspace=0.05)
    save(fig, "martensite-lattice")


def fig_fcc_bcc():
    """FCC(오스테나이트) vs BCC(페라이트) 3D 단위격자 — austenite/ferrite 공용."""
    fig = plt.figure(figsize=(8.4, 4.2))
    ax1 = fig.add_subplot(1, 2, 1, projection="3d")
    _cube_faces(ax1, 1, C_G)
    _cube_edges(ax1, 0, 0, 0, 1, 1, 1, C_G)
    corners = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]
    faces = [(0.5, 0.5, 0), (0.5, 0.5, 1), (0.5, 0, 0.5), (0.5, 1, 0.5), (0, 0.5, 0.5), (1, 0.5, 0.5)]
    ax1.scatter(*zip(*corners), s=180, c=C_G, depthshade=True, edgecolors="white", linewidths=0.5)
    ax1.scatter(*zip(*faces), s=120, c=C_G, alpha=0.55, depthshade=True, edgecolors="white", linewidths=0.5)
    ax1.scatter([0.5], [0.5], [0.5], s=55, facecolors="none", edgecolors="#111", linewidths=1.0, depthshade=False)
    ax1.set_title("FCC 오스테나이트 (γ)", fontsize=12, color=C_G, fontweight="bold", pad=2)
    ax1.text2D(0.5, -0.02, "면심입방 · 탄소 고용도 큼(~2.1%)", transform=ax1.transAxes, ha="center", fontsize=8.6, color=C_MUTE)

    ax2 = fig.add_subplot(1, 2, 2, projection="3d")
    _cube_faces(ax2, 1, C_A)
    _cube_edges(ax2, 0, 0, 0, 1, 1, 1, C_A)
    ax2.scatter(*zip(*corners), s=180, c=C_A, depthshade=True, edgecolors="white", linewidths=0.5)
    ax2.scatter([0.5], [0.5], [0.5], s=150, c=C_A, depthshade=True, edgecolors="white", linewidths=0.5)  # body center
    ax2.set_title("BCC 페라이트 (α)", fontsize=12, color=C_A, fontweight="bold", pad=2)
    ax2.text2D(0.5, -0.02, "체심입방 · 탄소 고용도 작음(~0.02%)", transform=ax2.transAxes, ha="center", fontsize=8.6, color=C_MUTE)

    for ax in (ax1, ax2):
        ax.set_box_aspect((1, 1, 1)); ax.set_axis_off(); ax.view_init(elev=18, azim=-58)
        ax.set_xlim(-0.15, 1.15); ax.set_ylim(-0.15, 1.15); ax.set_zlim(-0.1, 1.1)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.98, bottom=0.06, wspace=0.05)
    save(fig, "fcc-bcc")


def fig_iron_carbon():
    """철-Fe₃C 상태도 (완전판) — 전 영역 음영·경계선·불변점(포정·공정·공석)."""
    fig, ax = plt.subplots(figsize=(9.4, 6.2))
    # ── 불변점 좌표 (표준값) ────────────────────────────────
    A = (0.0, 1538); N = (0.0, 1394); Gp = (0.0, 912); P = (0.022, 727)
    H = (0.09, 1495); J = (0.16, 1495); Bp = (0.53, 1495)          # 포정 1495
    E = (2.11, 1147); Cc = (4.30, 1147); F = (6.67, 1147); K = (6.67, 727); D = (6.67, 1250)
    S = (0.76, 727)                                                 # 공석
    FE3C = 6.67

    # ── 영역 음영 (상별 색) ────────────────────────────────
    regions = [
        ([A, Bp, Cc, D, (FE3C, 1600), (0, 1600)],           "#d9dee6", None, None),                 # L
        ([N, A, H],                                          "#cfe0f2", "δ", (0.045, 1455)),         # δ
        ([A, Bp, H],                                         "#e2ecf5", None, None),                 # δ+L
        ([J, Bp, Cc, E],                                     "#ecdfca", "γ + L", (2.1, 1300)),       # γ+L
        ([Cc, D, F],                                         "#e8dfc9", "L + Fe₃C", (5.7, 1178)),    # L+Fe3C
        ([Gp, N, J, E, S],                                   "#f6e2c6", None, None),                 # γ 오스테나이트
        ([Gp, S, P],                                         "#dfe9f4", None, None),                 # α+γ
        ([(0, 912), P, (0, 727)],                            "#cfe0f2", None, None),                 # α
        ([S, E, F, K],                                       "#f1e7d0", "γ + Fe₃C", (3.9, 930)),     # γ+Fe3C
        ([P, K, (FE3C, 500), (0, 500), (0, 727)],           "#efe6d6", None, None),                 # α+Fe3C
    ]
    for poly, fc, lab, lpos in regions:
        ax.add_patch(Polygon(poly, closed=True, facecolor=fc, edgecolor="none", zorder=0))
        if lab:
            ax.text(*lpos, lab, ha="center", va="center", fontsize=10, color=C_AX, zorder=5)
    # γ / α+Fe3C 큰 영역 라벨(강조)
    ax.text(0.95, 1055, "γ 오스테나이트", ha="center", fontsize=13, color=C_G, fontweight="bold", zorder=5)
    ax.text(0.95, 1010, "(FCC)", ha="center", fontsize=9, color=C_MUTE, zorder=5)
    ax.text(3.0, 610, "α 페라이트 + Fe₃C", ha="center", fontsize=11.5, color=C_AX, fontweight="bold", zorder=5)
    ax.text(3.0, 568, "(펄라이트 기반 조직)", ha="center", fontsize=9, color=C_MUTE, zorder=5)

    # ── 경계선 ────────────────────────────────────────────
    def line(p, q, **kw): ax.plot([p[0], q[0]], [p[1], q[1]], **kw)
    lw = dict(color=C_AX, lw=2.0, zorder=3)
    line(A, Bp, **lw); line(Bp, Cc, **lw); line(Cc, D, **lw)        # 액상선
    line(A, H, **lw); line(J, E, **lw)                             # 고상선(δ·γ)
    line(H, Bp, color=C_AX, lw=1.4, zorder=3)                      # 포정선 1495
    line(E, F, color=C_M, lw=1.8, zorder=3)                        # 공정선 1147
    line(Cc, E, color=C_M, lw=1.8, zorder=3)
    line(Gp, S, color=C_G, lw=2.0, zorder=3)                       # A3 (GS)
    line(S, E, color=C_G, lw=2.0, ls="--", zorder=3)               # Acm (SE)
    line(P, K, color=C_M, lw=1.8, zorder=3)                        # 공석선 727 (PSK)
    ax.plot([FE3C, FE3C], [500, 1250], color=C_AX, lw=2.0, zorder=3)  # Fe₃C 축

    # ── 불변점 (포정·공정·공석) ────────────────────────────
    for (pt, txt, tp) in [
        (J,  "포정 J\n0.16%C · 1495°C", (0.62, 1540)),
        (Cc, "공정 C\n4.30%C · 1147°C", (4.55, 1245)),
        (S,  "공석 S\n0.76%C · 727°C",  (1.30, 815)),
    ]:
        ax.plot(*pt, "o", color=C_M, ms=7, zorder=6)
        ax.annotate(txt, xy=pt, xytext=tp, fontsize=8.6, color=C_M, ha="left", va="center",
                    zorder=6, arrowprops=dict(arrowstyle="->", color=C_M, lw=0.9))
    # 페라이트(α) 콜아웃 — 얇아 라벨 불가
    ax.annotate("α 페라이트 (BCC)", xy=(0.03, 800), xytext=(1.35, 690), fontsize=9, color=C_A,
                ha="left", va="center", zorder=6, arrowprops=dict(arrowstyle="->", color=C_A, lw=0.9))
    ax.text(5.4, 1470, "L 액체", ha="center", fontsize=12, color=C_AX, zorder=5)

    # ── 조성 구간 브래킷 (하단) ────────────────────────────
    for x0, x1, name in [(0.022, 0.76, "아공석강"), (0.76, 2.11, "과공석강"), (2.11, 6.67, "주철")]:
        ax.annotate("", xy=(x0, 520), xytext=(x1, 520),
                    arrowprops=dict(arrowstyle="<->", color=C_MUTE, lw=0.9))
        ax.text((x0 + x1) / 2, 505, name, ha="center", va="top", fontsize=8, color=C_MUTE)

    ax.set_xlabel("탄소 함량 (wt % C)", fontsize=12, color=C_AX)
    ax.set_ylabel("온도 (°C)", fontsize=12, color=C_AX)
    ax.set_xlim(-0.05, 7.0); ax.set_ylim(480, 1600)
    ax.set_xticks([0, 0.76, 2.11, 4.30, 6.67])
    ax.set_yticks([500, 727, 912, 1147, 1394, 1538])
    ax.spines[["top", "right"]].set_visible(False)
    ax.tick_params(colors=C_AX, labelsize=9)
    save(fig, "iron-carbon")


def fig_ttt():
    """TTT/냉각변태 (개략) — 시작/완료 곡선을 색·화살표 리더로 명확 구분, 급랭도 약간의 기울기."""
    fig, ax = plt.subplots(figsize=(7.4, 4.7))
    # C-곡선: 시간 x = f(온도), 코(nose)에서 최소시간 → 온도의 파라볼라
    temp = np.linspace(210, 715, 220)
    nose = 545.0
    x_start = 0.55 + 1.55 * ((temp - nose) / 255.0) ** 2
    x_finish = x_start + 0.62
    # 시작(진한 초록 실선) vs 완료(보라 파선) — 색+선종+리더 화살표 3중 구분
    C_ST, C_FI = "#2f7d4f", "#7a5aa8"
    ax.plot(x_start, temp, color=C_ST, lw=2.3)
    ax.plot(x_finish, temp, color=C_FI, lw=1.8, ls=(0, (6, 3)))
    # 변태 영역(시작~완료 사이) 옅은 음영 — 두 곡선이 쌍임을 시각화
    ax.fill_betweenx(temp, x_start, x_finish, color="#8a8f4a", alpha=0.10)
    ax.annotate("변태 시작 곡선", xy=(1.20, 710), xytext=(1.62, 752),
                fontsize=9.5, color=C_ST, fontweight="bold", ha="left", va="center",
                arrowprops=dict(arrowstyle="-|>", color=C_ST, lw=1.3))
    ax.annotate("변태 완료 곡선", xy=(float(x_finish[30]), float(temp[30])), xytext=(2.62, 320),
                fontsize=9.5, color=C_FI, fontweight="bold", ha="left",
                arrowprops=dict(arrowstyle="-|>", color=C_FI, lw=1.3))
    ax.text(2.05, 505, "변태 진행", color="#6b7042", fontsize=8, ha="center")
    # Ms / Mf
    ax.plot([0, 3.6], [300, 300], color=C_M, lw=1.3, ls="--")
    ax.plot([0, 3.6], [180, 180], color=C_M, lw=1.0, ls=":")
    ax.text(3.65, 300, "Ms", color=C_M, fontsize=10, va="center")
    ax.text(3.65, 180, "Mf", color=C_M, fontsize=10, va="center")
    # 냉각경로: 급랭 — 완전 수직이 아니라 약간의 기울기(현실 냉각속도)
    ax.annotate("", xy=(0.38, 165), xytext=(0.16, 735),
                arrowprops=dict(arrowstyle="-|>", color=C_A, lw=2.5))
    ax.text(0.05, 440, "급랭 → 마르텐사이트", color=C_A, fontsize=9.5, rotation=84, va="center", ha="center")
    # 냉각경로: 서랭 (완만·코 오른쪽 통과) → 펄라이트
    ax.annotate("", xy=(3.28, 470), xytext=(0.5, 735),
                arrowprops=dict(arrowstyle="-|>", color=C_G, lw=2.5))
    ax.text(2.5, 655, "서랭 → 펄라이트", color=C_G, fontsize=9.5, ha="center")
    # 코(nose): 시작~완료 사이 음영 밴드 안(곡선 비접촉)에서 짧은 화살표로 지시
    ax.annotate("코(nose)\n변태 최속점", xy=(0.585, nose), xytext=(0.66, 500), fontsize=7.4, color=C_AX,
                ha="left", va="center", arrowprops=dict(arrowstyle="->", color=C_AX, lw=0.9))
    ax.set_xlabel("시간 (log)", fontsize=11, color=C_AX)
    ax.set_ylabel("온도 (°C)", fontsize=11, color=C_AX)
    ax.set_xlim(-0.2, 4.0); ax.set_ylim(120, 780)
    ax.set_xticks([]); ax.spines[["top", "right"]].set_visible(False)
    ax.tick_params(colors=C_AX, labelsize=9)
    save(fig, "ttt-curve")


def fig_tempering():
    """뜨임 온도 vs 경도·인성 (개략)."""
    fig, ax = plt.subplots(figsize=(6.6, 4.0))
    T = np.linspace(100, 650, 100)
    hardness = 62 - 34 * ((T - 100) / 550) ** 1.4
    toughness = 12 + 78 * ((T - 100) / 550) ** 1.25
    ax.plot(T, hardness, color=C_M, lw=2.2, label="경도")
    ax.plot(T, toughness, color=C_A, lw=2.2, label="인성")
    ax.axvspan(250, 400, color=C_MUTE, alpha=0.10)
    ax.text(325, 96, "뜨임취성역", color=C_MUTE, fontsize=8.5, ha="center")
    # 라벨을 곡선 위 빈 공간에 (선과 겹치지 않게)
    ax.text(150, 80, "경도 ↓", color=C_M, fontsize=11, fontweight="bold")
    ax.text(500, 92, "인성 ↑", color=C_A, fontsize=11, fontweight="bold")
    ax.set_xlabel("뜨임 온도 (°C)", fontsize=11, color=C_AX)
    ax.set_ylabel("상대 경도 · 인성", fontsize=11, color=C_AX)
    ax.set_xlim(100, 650); ax.set_ylim(0, 105)
    ax.set_yticks([]); ax.spines[["top", "right"]].set_visible(False)
    ax.tick_params(colors=C_AX, labelsize=9)
    save(fig, "tempering-curve")


def fig_stress_strain():
    """응력-변형 곡선 — 연성 vs 취성 · 항복·인장강도·연신·인성(면적)."""
    fig, ax = plt.subplots(figsize=(6.8, 4.4))
    # 연성(ductile): 탄성→항복→가공경화(UTS)→네킹→파단
    ex = np.array([0, 1.2, 3, 6, 10, 14, 18, 21.5])
    sy = np.array([0, 60, 78, 89, 94, 95, 90, 80])
    e = np.linspace(0, 21.5, 300)
    s = np.interp(e, ex, sy)
    ax.fill_between(e, 0, s, color=C_A, alpha=0.10)
    ax.plot(e, s, color=C_A, lw=2.3)
    ax.plot(21.5, 80, "x", color=C_A, ms=9, mew=2)
    # 취성(brittle): 급경사 선형 후 파단
    eb = np.array([0, 3.3]); sb = np.array([0, 102])
    ax.plot(eb, sb, color=C_M, lw=2.3)
    ax.plot(3.3, 102, "x", color=C_M, ms=9, mew=2)
    # 마커
    ax.plot(1.2, 60, "o", color=C_A, ms=6)
    ax.annotate("항복", xy=(1.2, 60), xytext=(2.6, 40), fontsize=9, color=C_AX,
                arrowprops=dict(arrowstyle="->", color=C_AX, lw=0.9))
    ax.annotate("인장강도(UTS)", xy=(14, 95), xytext=(9.5, 104), fontsize=9, color=C_AX,
                arrowprops=dict(arrowstyle="->", color=C_AX, lw=0.9))
    ax.text(15.5, 55, "인성 =\n곡선 아래 면적", color=C_A, fontsize=9, ha="center")
    ax.text(1.3, 96, "취성", color=C_M, fontsize=10, fontweight="bold")
    ax.text(18.6, 100, "연성", color=C_A, fontsize=10, fontweight="bold")
    ax.annotate("", xy=(21.5, 6), xytext=(0, 6), arrowprops=dict(arrowstyle="<->", color=C_MUTE, lw=1))
    ax.text(10.7, 11, "연신율", color=C_MUTE, fontsize=8.5, ha="center")
    ax.set_xlabel("변형률 (%)", fontsize=11, color=C_AX)
    ax.set_ylabel("응력", fontsize=11, color=C_AX)
    ax.set_xlim(0, 24); ax.set_ylim(0, 112)
    ax.set_yticks([]); ax.spines[["top", "right"]].set_visible(False)
    ax.tick_params(colors=C_AX, labelsize=9)
    save(fig, "stress-strain")


def fig_sn_curve():
    """피로 S-N 곡선 — 강(피로한도 있음) vs 알루미늄(없음)."""
    fig, ax = plt.subplots(figsize=(6.8, 4.2))
    N = np.linspace(2, 8, 200)
    steel = 252 + 260 * np.exp(-(N - 2) / 0.90)  # 부드러운 knee → 피로한도(~252) 평탄
    al = 430 * np.exp(-(N - 2) / 3.6) + 60
    ax.plot(N, steel, color=C_A, lw=2.2)
    ax.plot(N, al, color=C_M, lw=2.2)
    ax.text(7.05, 268, "피로한도", color=C_A, fontsize=9)
    ax.text(3.1, 470, "강 (BCC)", color=C_A, fontsize=10, fontweight="bold")
    ax.text(5.6, 175, "알루미늄", color=C_M, fontsize=10, fontweight="bold")
    ax.text(5.6, 150, "(한도 없음)", color=C_MUTE, fontsize=8)
    ax.set_xlabel("파단 반복수 N  (log 스케일)", fontsize=11, color=C_AX)
    ax.set_ylabel("응력 진폭 (MPa)", fontsize=11, color=C_AX)
    ax.set_xlim(2, 8); ax.set_ylim(80, 580)
    ax.spines[["top", "right"]].set_visible(False)
    ax.tick_params(colors=C_AX, labelsize=9)
    save(fig, "sn-curve")


def fig_creep_curve():
    """크리프 곡선 — 1차(감속)·2차(정상)·3차(가속) 3단계."""
    fig, ax = plt.subplots(figsize=(6.8, 4.2))
    t = np.linspace(0, 10, 300)
    primary = 0.9 * (1 - np.exp(-t / 0.8))
    secondary = 0.16 * t
    tertiary = 0.02 * np.exp((t - 6.5) / 1.1)
    strain = 0.6 + primary + secondary + tertiary
    strain = strain[t <= 9.2]; tt = t[t <= 9.2]
    ax.plot(tt, strain, color=C_A, lw=2.3)
    ax.plot(tt[-1], strain[-1], "x", color=C_M, ms=10, mew=2)
    ax.text(tt[-1] - 0.1, strain[-1] + 0.15, "파단", color=C_M, fontsize=9, ha="right")
    # 단계 경계
    for x0, x1, name, xc in [(0, 1.8, "1차\n(감속)", 0.9), (1.8, 6.5, "2차 (정상 · 최소속도)", 4.1), (6.5, 9.2, "3차\n(가속)", 7.9)]:
        ax.axvspan(x0, x1, color=C_MUTE, alpha=0.06)
        ax.text(xc, 0.35, name, color=C_AX, fontsize=8.5, ha="center", va="center")
    ax.axvline(1.8, color=C_MUTE, lw=0.7, ls=":"); ax.axvline(6.5, color=C_MUTE, lw=0.7, ls=":")
    ax.plot(0, 0.6, "o", color=C_AX, ms=5)
    ax.text(0.5, 0.72, "순간 변형", color=C_MUTE, fontsize=8)
    ax.set_xlabel("시간 →", fontsize=11, color=C_AX)
    ax.set_ylabel("변형률", fontsize=11, color=C_AX)
    ax.set_xlim(0, 9.6); ax.set_ylim(0, max(strain) + 0.4)
    ax.set_xticks([]); ax.set_yticks([]); ax.spines[["top", "right"]].set_visible(False)
    save(fig, "creep-curve")


def fig_aging_curve():
    """시효경화 곡선 — 시효시간에 따른 경도(peak aging·overaging)."""
    fig, ax = plt.subplots(figsize=(6.8, 4.2))
    lt = np.linspace(0, 5, 300)  # log time
    def curve(peak_t, peak_h):
        return 40 + (peak_h - 40) * np.exp(-((lt - peak_t) ** 2) / (1.1 if peak_t > 2 else 0.7))
    hi = curve(1.7, 92)   # 고온 시효(빠르게 peak·낮은 최고)
    lo = curve(3.0, 100)  # 저온 시효(늦게 peak·높은 최고)
    ax.plot(lt, lo, color=C_A, lw=2.2)
    ax.plot(lt, hi, color=C_M, lw=2.2, ls="-")
    ax.plot(3.0, 100, "o", color=C_A, ms=6); ax.plot(1.7, 92, "o", color=C_M, ms=6)
    ax.annotate("최고경도(peak aging)", xy=(3.0, 101), xytext=(2.35, 108), fontsize=8.5, color=C_A, ha="center",
                arrowprops=dict(arrowstyle="->", color=C_A, lw=0.9))
    ax.text(4.45, 52, "과시효\n(overaging)", color=C_MUTE, fontsize=8.5, ha="center")
    ax.text(0.95, 88, "저온", color=C_A, fontsize=9)
    ax.text(0.7, 65, "고온", color=C_M, fontsize=9)
    ax.set_xlabel("시효 시간  (log) →", fontsize=11, color=C_AX)
    ax.set_ylabel("경도", fontsize=11, color=C_AX)
    ax.set_xlim(0, 5); ax.set_ylim(35, 112)
    ax.set_xticks([]); ax.set_yticks([]); ax.spines[["top", "right"]].set_visible(False)
    save(fig, "aging-curve")


def fig_dbtt_curve():
    """연성-취성 천이 — 충격에너지 vs 온도. BCC 는 천이, FCC 는 평탄."""
    fig, ax = plt.subplots(figsize=(6.8, 4.2))
    T = np.linspace(-150, 100, 300)
    bcc = 15 + 85 / (1 + np.exp(-(T + 20) / 15))
    fcc = 92 + 0.02 * T
    ax.plot(T, bcc, color=C_A, lw=2.3)
    ax.plot(T, fcc, color=C_G, lw=2.2, ls="-")
    ax.axvline(-20, color=C_M, lw=1, ls="--")
    ax.text(-17, 20, "DBTT", color=C_M, fontsize=9)
    ax.text(-120, 25, "취성\n(저에너지)", color=C_AX, fontsize=8.5, ha="center")
    ax.text(70, 108, "연성\n(고에너지)", color=C_AX, fontsize=8.5, ha="center")
    ax.text(55, 82, "BCC 강 (천이 있음)", color=C_A, fontsize=9, ha="center")
    ax.text(-55, 98, "FCC (천이 없음)", color=C_G, fontsize=9, ha="center")
    ax.set_xlabel("온도 (°C) →", fontsize=11, color=C_AX)
    ax.set_ylabel("충격 흡수 에너지", fontsize=11, color=C_AX)
    ax.set_xlim(-150, 100); ax.set_ylim(0, 122)
    ax.set_yticks([]); ax.spines[["top", "right"]].set_visible(False)
    ax.tick_params(colors=C_AX, labelsize=9)
    save(fig, "dbtt-curve")


def fig_passivation_pitting():
    """부동태 피막과 공식 v2 — 자가재생 vs 자가촉매 공식 화학 (Figure Quality v2)."""
    fig, ax = plt.subplots(figsize=(9.6, 5.2))
    # 금속 + 피막 + 전해질
    ax.add_patch(Rectangle((0.5, 0.2), 9.2, 2.0, facecolor="#cfd3d8", edgecolor=C_AX, lw=1.2))
    ax.text(2.1, 0.5, "금속 (스테인리스강)", ha="center", fontsize=9.5, color=C_AX)
    ax.add_patch(Rectangle((0.5, 2.42), 9.2, 1.95, facecolor="#dce8f2", alpha=0.55, edgecolor="none"))
    ax.text(9.55, 4.15, "전해질 (염화물 수용액)", fontsize=8.5, color=C_A, ha="right")
    ax.add_patch(Rectangle((0.5, 2.2), 9.2, 0.22, facecolor="#4a9b6e", edgecolor="none"))
    ax.annotate("부동태 피막 $\\mathrm{Cr_2O_3}$ — 두께 겨우 2~5 nm", xy=(1.7, 2.32), xytext=(0.7, 3.15),
                fontsize=8.6, color="#2f6b4a", arrowprops=dict(arrowstyle="->", color="#2f6b4a", lw=0.9))
    # (좌) 자가재생: 긁힘 + O2 재생
    ax.add_patch(Polygon([(3.1, 2.2), (3.3, 2.2), (3.2, 2.05)], facecolor="white", edgecolor="#2f6b4a", lw=1.0))
    ax.annotate("긁힘 → $\\mathrm{O_2}$ 만 있으면 수 초 내 재생(self-healing)", xy=(3.2, 2.28), xytext=(3.4, 3.75),
                fontsize=8.2, color="#2f6b4a", arrowprops=dict(arrowstyle="->", color="#2f6b4a", lw=0.9))
    # (우) 공식 pit — 내부 화학
    ax.add_patch(Polygon([(6.35, 2.2), (7.45, 2.2), (7.05, 0.85), (6.9, 0.6), (6.72, 0.85)],
                         facecolor="#f3e4e0", edgecolor=C_M, lw=1.5))
    # Cl- 유입(입구로 이주)
    for x0 in (6.6, 7.2):
        ax.annotate("$\\mathrm{Cl^-}$", xy=(x0, 2.35), xytext=(x0 - 0.25, 3.35), fontsize=10, color=C_M,
                    arrowprops=dict(arrowstyle="-|>", color=C_M, lw=1.2))
    # pit 내부: 양극 용해·산성화
    ax.text(6.3, 1.72, "$\\mathrm{M \\to M^{2+} + 2e^-}$", fontsize=8.2, color=C_M, ha="right")
    ax.text(6.3, 1.2, "가수분해 → $\\mathrm{H^+}$ 축적\npH ↓ (2~3)", fontsize=7.4, color=C_M, ha="right")
    # 전자 흐름(금속 내부) → 바깥 음극
    ax.annotate("", xy=(4.7, 1.0), xytext=(6.6, 0.95),
                arrowprops=dict(arrowstyle="-|>", color=C_AX, lw=1.2, ls="--"))
    ax.text(5.6, 0.72, "$e^-$", fontsize=9, color=C_AX, ha="center")
    # 피막 표면 음극 반응
    ax.text(5.3, 2.6, "음극(피막 표면)\n$\\mathrm{O_2+2H_2O+4e^- \\to 4OH^-}$", fontsize=8.0, color=C_A, ha="center")
    # 자가촉매 사이클 화살표
    ax.annotate("", xy=(7.62, 1.7), xytext=(7.62, 2.6),
                arrowprops=dict(arrowstyle="-|>", color=C_M, lw=1.3, connectionstyle="arc3,rad=-0.6"))
    ax.text(7.95, 1.25, "산성화가 $\\mathrm{Cl^-}$ 를\n더 부르고 용해를\n가속 — 자가촉매", fontsize=7.6, color=C_M)
    ax.annotate("공식(pit) —\n좁고 깊게 진행", xy=(7.0, 0.75), xytext=(7.95, 0.5), fontsize=8.4, color=C_M,
                arrowprops=dict(arrowstyle="->", color=C_M, lw=0.9))
    ax.set_xlim(0.2, 10.0); ax.set_ylim(0.1, 4.6); ax.axis("off")
    ax.set_title("부동태(passivation)와 공식(pitting) — 재생하는 방패, 뚫리면 자가촉매 (개략)", fontsize=11, color=C_AX, pad=6)
    save(fig, "passivation-pitting")


def fig_scc_venn():
    """응력부식균열 v2 — 3요소 벤(구체 예시) + 가지치기 균열 조직도 (Figure Quality v2)."""
    fig, (ax, ax2) = plt.subplots(1, 2, figsize=(9.8, 5.0), gridspec_kw={"width_ratios": [1.05, 1]})
    # ── (좌) 벤 다이어그램 + 각 원 안 구체 예시 ──
    data = [((0.37, 0.62), "인장응력", C_A, (0.16, 0.885), "작동응력\n잔류응력(용접)\n볼트 체결력"),
            ((0.63, 0.62), "부식환경", C_M, (0.84, 0.885), "염화물(해수)\n$\\mathrm{H_2S}$(sour)\n고온수·가성"),
            ((0.50, 0.38), "감수성 재료", C_G, (0.50, 0.05), "오스테나이트계 SS\n고강도강(HRC≥32)\n황동(암모니아)")]
    for (cx, cy), label, col, (lx, ly), ex in data:
        ax.add_patch(Circle((cx, cy), 0.26, facecolor=col, alpha=0.15, edgecolor=col, lw=1.8))
        ax.text(lx, ly, label, ha="center", color=col, fontsize=10.5, fontweight="bold")
        # 원 안 예시(작게)
        exx, exy = (cx - 0.09, cy + 0.1) if cx < 0.5 else ((cx + 0.09, cy + 0.1) if cx > 0.5 else (cx, cy - 0.13))
        ax.text(exx, exy, ex, ha="center", va="center", fontsize=6.6, color=col, linespacing=1.4)
    ax.text(0.50, 0.545, "SCC", ha="center", va="center", fontsize=14, fontweight="bold", color=C_AX)
    ax.text(0.5, -0.075, "하나만 제거해도 멈춘다 — 응력완화·재질 변경·환경 제어가 모두 대책", ha="center",
            fontsize=7.8, color=C_MUTE, transform=ax.transAxes)
    ax.set_xlim(0, 1); ax.set_ylim(-0.02, 1.0); ax.set_aspect("equal"); ax.axis("off")
    ax.set_title("세 요소의 교집합에서만 발생", fontsize=10.5, color=C_AX, fontweight="bold")
    # ── (우) 가지치기 균열 조직도 — SCC 의 지문 (박스를 낮춰 위 여백에 σ·pit 라벨 분리) ──
    grains = _poly_grains(ax2, n=11, bbox=(0.05, 0.02, 0.9, 0.7), color="#eef0f3", lw=1.0, seed=37)
    ax2.add_patch(Polygon([(0.42, 0.72), (0.5, 0.72), (0.46, 0.655)], facecolor="white", edgecolor=C_M, lw=1.0))
    trunk = [(0.46, 0.67), (0.48, 0.56), (0.43, 0.47), (0.47, 0.36), (0.42, 0.26)]
    br1 = [(0.48, 0.56), (0.58, 0.51), (0.63, 0.43), (0.6, 0.34)]
    br2 = [(0.43, 0.47), (0.33, 0.4), (0.3, 0.31)]
    br3 = [(0.63, 0.43), (0.72, 0.38)]
    for path in (trunk, br1, br2, br3):
        xs, ys = zip(*path)
        ax2.plot(xs, ys, color=C_M, lw=1.6, solid_capstyle="round", zorder=6)
    # σ 인장 화살표(박스 위 전용 줄)
    ax2.annotate("", xy=(0.1, 0.79), xytext=(0.24, 0.79), arrowprops=dict(arrowstyle="-|>", color=C_A, lw=1.6))
    ax2.annotate("", xy=(0.9, 0.79), xytext=(0.76, 0.79), arrowprops=dict(arrowstyle="-|>", color=C_A, lw=1.6))
    ax2.text(0.62, 0.79, "σ (인장)", fontsize=8.5, color=C_A, ha="center", va="center")
    # pit 라벨(최상단 전용 줄 — 짧은 수직 화살표)
    ax2.annotate("표면 pit 에서 시작", xy=(0.46, 0.73), xytext=(0.35, 0.92), fontsize=7.8, color=C_M,
                 arrowprops=dict(arrowstyle="->", color=C_M, lw=0.8))
    # 가지치기 라벨(우하 여백에서 가지 끝 지시)
    ax2.annotate("결정립을 가로지르며 가지치기 — 염화물 SCC 의 특징", xy=(0.71, 0.375), xytext=(0.93, 0.07),
                 fontsize=7.4, color=C_M, ha="right", bbox=dict(facecolor="white", edgecolor="none", pad=1.5), arrowprops=dict(arrowstyle="->", color=C_M, lw=0.8))
    ax2.text(0.5, -0.075, "하중은 항복 아래·부식은 눈에 안 띄게 — 예고 없이 취성 파단", ha="center",
             fontsize=7.8, color=C_MUTE, transform=ax2.transAxes)
    ax2.set_xlim(0, 1); ax2.set_ylim(-0.02, 1.0); ax2.set_aspect("equal"); ax2.axis("off")
    ax2.set_title("가지치는 균열 — 304 SS + 염화물 유형", fontsize=10.5, color=C_AX, fontweight="bold")
    fig.suptitle("응력부식균열 SCC (stress corrosion cracking) — 개략", fontsize=11.5, color=C_AX, y=0.99)
    fig.subplots_adjust(left=0.02, right=0.98, top=0.86, bottom=0.09, wspace=0.08)
    save(fig, "scc-venn")


def fig_fracture_crack():
    """파괴역학 — 균열·원격응력·응력확대계수 K·소성역."""
    fig, ax = plt.subplots(figsize=(5.6, 5.4))
    ax.add_patch(Rectangle((0.7, 0.7), 3.6, 3.6, facecolor="#eef1f4", edgecolor=C_AX, lw=1.3))
    # 중앙 균열 2a
    ax.plot([1.75, 3.25], [2.5, 2.5], color=C_M, lw=3)
    ax.annotate("", xy=(3.25, 2.15), xytext=(1.75, 2.15), arrowprops=dict(arrowstyle="<->", color=C_M, lw=0.9))
    ax.text(2.5, 1.85, "균열 길이 2a", ha="center", color=C_M, fontsize=9)
    # 원격 응력
    for x in [1.3, 2.5, 3.7]:
        ax.annotate("", xy=(x, 5.0), xytext=(x, 4.35), arrowprops=dict(arrowstyle="-|>", color=C_A, lw=1.7))
        ax.annotate("", xy=(x, 0.05), xytext=(x, 0.7), arrowprops=dict(arrowstyle="-|>", color=C_A, lw=1.7))
    ax.text(2.5, 5.25, "σ  (원격 인장응력)", ha="center", color=C_A, fontsize=9.5)
    # 소성역
    ax.add_patch(Circle((3.25, 2.5), 0.2, facecolor=C_G, alpha=0.35, edgecolor=C_G))
    ax.annotate("소성역", xy=(3.36, 2.66), xytext=(3.35, 3.3), fontsize=8.5, color=C_G,
                arrowprops=dict(arrowstyle="->", color=C_G, lw=0.8))
    ax.text(2.5, -0.35, r"$K = Y\,\sigma\,\sqrt{\pi a}$   →   $K \geq K_{IC}$ 이면 불안정 파괴", ha="center", fontsize=10, color=C_AX)
    ax.set_xlim(0.1, 5.0); ax.set_ylim(-0.7, 5.6); ax.axis("off")
    save(fig, "fracture-crack")


def _fill_parallel(ax, rect, angle_deg, spacing=0.06, color=C_M, lw=1.0):
    """사각 영역을 평행선으로 채움(마르텐사이트 라스 표현). rect=(x,y,w,h)."""
    x, y, w, h = rect
    clip = Rectangle((x, y), w, h, transform=ax.transData)
    a = np.deg2rad(angle_deg)
    dx, dy = np.cos(a), np.sin(a)
    diag = np.hypot(w, h)
    cx, cy = x + w / 2, y + h / 2
    for t in np.arange(-diag, diag, spacing):
        px, py = cx - dy * t, cy + dx * t
        ln, = ax.plot([px - dx * diag, px + dx * diag], [py - dy * diag, py + dy * diag],
                      color=color, lw=lw, alpha=0.55)
        ln.set_clip_path(clip)


def fig_martensite_morphology():
    """마르텐사이트 형태 — 라스(저·중탄소) vs 판상/렌티큘러(고탄소). 불규칙 다각형 구오스테나이트립 기반."""
    from matplotlib.patches import Ellipse
    fig, axes = plt.subplots(1, 2, figsize=(9.6, 4.6))
    rng = np.random.RandomState(4)
    # (좌) 라스: 구 오스테나이트립(다각형) 안에 방향이 다른 평행 라스 packet
    ax = axes[0]
    grains = _poly_grains(ax, n=9, color="#f4efe9", lw=1.6, seed=11)
    for patch, verts in grains:
        _laths_in(ax, patch, verts, rng.uniform(0, 180), spacing=0.045, color=C_M, lw=0.95)
    ax.set_title("라스 마르텐사이트 (저·중탄소강)", fontsize=10.5, color=C_M, fontweight="bold")
    ax.text(0.5, -0.06, "구 오스테나이트립(다각형) 안에 평행 라스 다발(packet)", ha="center",
            fontsize=8.2, color=C_MUTE, transform=ax.transAxes)
    # (우) 판상/렌티큘러: 다각형 립 안에서 렌즈 판이 서로 교차 (립 경계를 넘지 않음)
    ax = axes[1]
    grains = _poly_grains(ax, n=6, color="#f4efe9", lw=1.6, seed=23)
    for patch, verts in grains:
        w0 = max(np.ptp(verts[:, 0]), np.ptp(verts[:, 1]))
        for (cx, cy) in _pts_inside(verts, 4, rng, shrink=0.55):
            ell = Ellipse((cx, cy), w0 * rng.uniform(0.45, 0.85), w0 * rng.uniform(0.07, 0.12),
                          angle=rng.uniform(0, 180), facecolor=C_M, alpha=0.32, edgecolor=C_M, lw=1.1)
            ell.set_clip_path(patch)
            ax.add_patch(ell)
    ax.set_title("판상(렌티큘러) 마르텐사이트 (고탄소강)", fontsize=10.5, color=C_M, fontweight="bold")
    ax.text(0.5, -0.06, "렌즈 모양 판이 립 내부에서 교차 · 사이는 잔류 오스테나이트", ha="center",
            fontsize=8.2, color=C_MUTE, transform=ax.transAxes)
    for ax in axes:
        ax.set_xlim(-0.01, 1.01); ax.set_ylim(-0.01, 1.01); ax.set_aspect("equal"); ax.axis("off")
    fig.suptitle("마르텐사이트 형태 (개략)", fontsize=11.5, color=C_AX, y=1.02)
    fig.subplots_adjust(left=0.02, right=0.98, top=0.88, bottom=0.08, wspace=0.08)
    save(fig, "martensite-morphology")


def fig_pearlite():
    """펄라이트 — 페라이트(밝음)와 시멘타이트(어둠) 교대 층상. 개략."""
    fig, ax = plt.subplots(figsize=(6.6, 4.0))
    ax.add_patch(Rectangle((0, 0), 6, 4, facecolor="#f4efe9", edgecolor=C_AX, lw=1.4))
    # 콜로니 3개, 방향 다름
    colonies = [((0.3, 0.3, 2.6, 3.4), 0), ((3.0, 0.3, 2.7, 1.8), 90), ((3.0, 2.2, 2.7, 1.5), 35)]
    for (x, y, w, h), ang in colonies:
        clip = Rectangle((x, y), w, h, transform=ax.transData)
        a = np.deg2rad(ang)
        dx, dy = np.cos(a), np.sin(a)
        cx, cy = x + w / 2, y + h / 2
        diag = np.hypot(w, h)
        for i, t in enumerate(np.arange(-diag, diag, 0.16)):
            px, py = cx - dy * t, cy + dx * t
            col = "#333" if i % 2 == 0 else "#f4efe9"
            lw = 3.0 if i % 2 == 0 else 0
            if lw:
                ln, = ax.plot([px - dx * diag, px + dx * diag], [py - dy * diag, py + dy * diag], color=col, lw=lw)
                ln.set_clip_path(clip)
    ax.text(3.0, 4.15, "α 페라이트(밝음) + Fe₃C 시멘타이트(어둠) 교대 층상", ha="center", fontsize=8.5, color=C_AX)
    ax.set_xlim(-0.1, 6.1); ax.set_ylim(-0.1, 4.5); ax.set_aspect("equal"); ax.axis("off")
    save(fig, "pearlite")


def _voronoi_grains(ax, pts, color="#eef1f4"):
    from scipy.spatial import Voronoi
    far = np.array([[-9, -9], [-9, 9], [9, -9], [9, 9]])
    vor = Voronoi(np.vstack([pts, far]))
    for pr in vor.point_region[:len(pts)]:
        region = vor.regions[pr]
        if not region or -1 in region:
            continue
        poly = [vor.vertices[i] for i in region]
        ax.add_patch(Polygon(poly, facecolor=color, edgecolor=C_AX, lw=1.0))


# ── 미세조직 공통 헬퍼 (H4d D1: grain = 불규칙 다각형·6각↑, Voronoi) ──────────
def _clip_poly_bbox(verts, x0, y0, x1, y1):
    """다각형을 bbox 로 실제 클리핑 (Sutherland–Hodgman). 경계 Voronoi 셀의 far-point 꼭짓점 제거."""
    pts = [tuple(p) for p in verts]
    edges = [
        (lambda p: p[0] >= x0, lambda a, b: (x0, a[1] + (x0 - a[0]) / (b[0] - a[0]) * (b[1] - a[1]))),
        (lambda p: p[0] <= x1, lambda a, b: (x1, a[1] + (x1 - a[0]) / (b[0] - a[0]) * (b[1] - a[1]))),
        (lambda p: p[1] >= y0, lambda a, b: (a[0] + (y0 - a[1]) / (b[1] - a[1]) * (b[0] - a[0]), y0)),
        (lambda p: p[1] <= y1, lambda a, b: (a[0] + (y1 - a[1]) / (b[1] - a[1]) * (b[0] - a[0]), y1)),
    ]
    for inside, intersect in edges:
        if not pts:
            break
        nxt = []
        for i in range(len(pts)):
            cur, prv = pts[i], pts[i - 1]
            ci, pi = inside(cur), inside(prv)
            if ci:
                if not pi:
                    nxt.append(intersect(prv, cur))
                nxt.append(cur)
            elif pi:
                nxt.append(intersect(prv, cur))
        pts = nxt
    return np.array(pts) if len(pts) >= 3 else None


def _poly_grains(ax, n=14, bbox=(0, 0, 1, 1), color="#f4efe9", edge=C_AX, lw=1.2, seed=0):
    """불규칙 다각형 결정립으로 bbox 를 채움. [(Polygon patch, 꼭짓점 array)] 반환 — 상 채움/클리핑용.
    꼭짓점은 bbox 로 실제 클리핑되어 centroid·크기 계산이 안전(자식 요소가 밖으로 새지 않음)."""
    from scipy.spatial import Voronoi
    rng = np.random.RandomState(seed)
    x0, y0, w, h = bbox
    pts = rng.rand(n, 2) * [w, h] + [x0, y0]
    far = np.array([[x0 - 3 * w, y0 - 3 * h], [x0 - 3 * w, y0 + 4 * h],
                    [x0 + 4 * w, y0 - 3 * h], [x0 + 4 * w, y0 + 4 * h]])
    vor = Voronoi(np.vstack([pts, far]))
    out = []
    for pr in vor.point_region[:len(pts)]:
        region = vor.regions[pr]
        if not region or -1 in region:
            continue
        raw = np.array([vor.vertices[i] for i in region])
        verts = _clip_poly_bbox(raw, x0, y0, x0 + w, y0 + h)
        if verts is None:
            continue
        patch = Polygon(verts, facecolor=color, edgecolor=edge, lw=lw)
        ax.add_patch(patch)
        out.append((patch, verts))
    return out


def _lamellae_in(ax, patch, verts, angle_deg, spacing=0.045, color="#333", lw=2.0):
    """결정립(patch) 내부를 층상(펄라이트)으로 채움 — 각 립마다 방향 다르게."""
    a = np.deg2rad(angle_deg)
    dx, dy = np.cos(a), np.sin(a)
    cx, cy = verts[:, 0].mean(), verts[:, 1].mean()
    diag = max(np.ptp(verts[:, 0]), np.ptp(verts[:, 1])) * 1.6
    for t in np.arange(-diag, diag, spacing):
        px, py = cx - dy * t, cy + dx * t
        ln, = ax.plot([px - dx * diag, px + dx * diag], [py - dy * diag, py + dy * diag],
                      color=color, lw=lw, solid_capstyle="butt")
        ln.set_clip_path(patch)


def _laths_in(ax, patch, verts, angle_deg, spacing=0.05, color=C_M, lw=1.0):
    """결정립 내부 평행 라스(마르텐사이트) — packet 표현."""
    a = np.deg2rad(angle_deg)
    dx, dy = np.cos(a), np.sin(a)
    cx, cy = verts[:, 0].mean(), verts[:, 1].mean()
    diag = max(np.ptp(verts[:, 0]), np.ptp(verts[:, 1])) * 1.6
    for t in np.arange(-diag, diag, spacing):
        px, py = cx - dy * t, cy + dx * t
        ln, = ax.plot([px - dx * diag, px + dx * diag], [py - dy * diag, py + dy * diag],
                      color=color, lw=lw, alpha=0.6)
        ln.set_clip_path(patch)


def _pts_inside(verts, n, rng, shrink=0.72):
    """다각형 내부 점 n개(중심 수축 샘플링 — 경계 걸침 방지)."""
    cx, cy = verts[:, 0].mean(), verts[:, 1].mean()
    idx = rng.randint(0, len(verts), n)
    frac = rng.uniform(0.15, shrink, n)
    return [(cx + (verts[i, 0] - cx) * f, cy + (verts[i, 1] - cy) * f) for i, f in zip(idx, frac)]


def fig_grain_structure():
    """결정립 조직 — 등축(어닐링) / 냉간가공(연신) / 재결정. 개략."""
    fig, axes = plt.subplots(1, 3, figsize=(10.2, 3.5))
    np.random.seed(7)
    base = np.random.rand(28, 2)
    # (A) 등축
    _voronoi_grains(axes[0], base)
    axes[0].set_title("등축 (어닐링)", fontsize=10, color=C_AX)
    # (B) 냉간가공 — y 압축 → 수평으로 늘어난 결정립
    stretched = base.copy(); stretched[:, 1] *= 0.32
    _voronoi_grains(axes[1], stretched, color="#f0ece6")
    axes[1].set_title("냉간가공 (연신)", fontsize=10, color=C_AX)
    axes[1].set_ylim(-0.02, 0.34)
    # (C) 재결정 — 더 많은·작은 등축립
    fine = np.random.rand(70, 2)
    _voronoi_grains(axes[2], fine)
    axes[2].set_title("재결정 (새 미세립)", fontsize=10, color=C_AX)
    for i, ax in enumerate(axes):
        ax.set_xlim(0.03, 0.97)
        if i != 1:
            ax.set_ylim(0.03, 0.97)
        ax.set_aspect("auto" if i == 1 else "equal"); ax.axis("off")
    fig.suptitle("결정립 조직 변화 (개략)", fontsize=11, color=C_AX, y=1.02)
    save(fig, "grain-structure")


def fig_steel_microstructures():
    """탄소 함량별 강 미세조직 — 아공석/공석/과공석. 불규칙 다각형 결정립(Voronoi) 기반."""
    fig, axes = plt.subplots(1, 3, figsize=(10.2, 3.9))
    titles = ["아공석강 (<0.76%C)\n페라이트 + 펄라이트",
              "공석강 (0.76%C)\n전부 펄라이트",
              "과공석강 (>0.76%C)\n펄라이트 + 입계 시멘타이트"]
    rng = np.random.RandomState(5)
    for k, (ax, title) in enumerate(zip(axes, titles)):
        if k == 0:
            # 아공석: 밝은 페라이트 다각립 + 일부 립이 펄라이트 콜로니(층상)
            grains = _poly_grains(ax, n=13, color="#f6f1ea", lw=1.2, seed=7)
            pearl_idx = rng.choice(len(grains), size=max(3, len(grains) * 2 // 5), replace=False)
            for i in pearl_idx:
                patch, verts = grains[i]
                _lamellae_in(ax, patch, verts, rng.uniform(0, 180), spacing=0.035, color="#3a3a3a", lw=1.6)
            ax.text(0.16, 1.045, "α 페라이트", fontsize=8, color=C_A, ha="center")
            ax.text(0.72, 1.045, "펄라이트 콜로니", fontsize=8, color="#333", ha="center")
        elif k == 1:
            # 공석: 전 립이 펄라이트 — 립마다 층 방향 다름
            grains = _poly_grains(ax, n=11, color="#f4efe9", lw=1.2, seed=17)
            for patch, verts in grains:
                _lamellae_in(ax, patch, verts, rng.uniform(0, 180), spacing=0.037, color="#3a3a3a", lw=1.6)
            ax.text(0.5, 1.045, "펄라이트 (립마다 층 방향 다름)", fontsize=8, color="#333", ha="center")
        else:
            # 과공석: 펄라이트 립 + 립 경계를 감싸는 두꺼운 시멘타이트 망(어두운 경계)
            grains = _poly_grains(ax, n=11, color="#f4efe9", edge="#101010", lw=3.4, seed=29)
            for patch, verts in grains:
                _lamellae_in(ax, patch, verts, rng.uniform(0, 180), spacing=0.045, color="#5a5a5a", lw=1.3)
            ax.text(0.5, 1.045, "입계 Fe₃C 망(두꺼운 경계) + 펄라이트", fontsize=8, color="#101010", ha="center")
        ax.text(0.5, -0.06, title, ha="center", va="top", fontsize=8.6, color=C_AX, fontweight="bold", transform=ax.transAxes)
        ax.set_xlim(-0.01, 1.01); ax.set_ylim(-0.01, 1.09); ax.set_aspect("equal"); ax.axis("off")
    fig.suptitle("탄소 함량별 강 미세조직 (서랭 후, 개략)", fontsize=11.5, color=C_AX, y=1.03)
    fig.subplots_adjust(left=0.02, right=0.98, top=0.86, bottom=0.14, wspace=0.10)
    save(fig, "steel-microstructures")


def fig_austenite_micro():
    """오스테나이트 조직 — 등축 다각립 + 어닐링 쌍정(annealing twin). 전용 조직도."""
    fig, ax = plt.subplots(figsize=(6.8, 4.6))
    rng = np.random.RandomState(9)
    grains = _poly_grains(ax, n=12, bbox=(0, 0, 1.45, 1.0), color="#f7ead8", edge=C_AX, lw=1.4, seed=31)
    # 어닐링 쌍정: 일부 립 내부에 평행 직선 띠(twin band)
    twin_idx = rng.choice(len(grains), size=max(3, len(grains) // 2), replace=False)
    for i in twin_idx:
        patch, verts = grains[i]
        cx, cy = verts[:, 0].mean(), verts[:, 1].mean()
        a = rng.uniform(0, np.pi)
        dx, dy = np.cos(a), np.sin(a)
        diag = max(np.ptp(verts[:, 0]), np.ptp(verts[:, 1]))
        off = rng.uniform(0.05, 0.12)
        band = Polygon([(cx - dx * diag - dy * off, cy - dy * diag + dx * off),
                        (cx + dx * diag - dy * off, cy + dy * diag + dx * off),
                        (cx + dx * diag + dy * off, cy + dy * diag - dx * off),
                        (cx - dx * diag + dy * off, cy - dy * diag - dx * off)],
                       facecolor=C_G, alpha=0.28, edgecolor=C_G, lw=1.0)
        band.set_clip_path(patch)
        ax.add_patch(band)
    # 콜아웃 — 라벨(우측 여백)에서 가장 가까운(오른쪽) 립을 지시해 화살표를 짧게
    twin_set = set(int(i) for i in twin_idx)
    twin_near = max((grains[i] for i in twin_set), key=lambda g: g[1][:, 0].mean())
    plain_near = max((g for j, g in enumerate(grains) if j not in twin_set), key=lambda g: g[1][:, 0].mean())
    twin_y = twin_near[1][:, 1].mean()
    plain_y = plain_near[1][:, 1].mean()
    # 라벨 y 를 대상 립의 상하 위치에 맞춰 배치 → 화살표 교차 방지
    ty, py = (0.78, 0.3) if twin_y >= plain_y else (0.3, 0.78)
    ax.annotate("어닐링 쌍정(twin) —\n오스테나이트계의 특징", xy=(twin_near[1][:, 0].mean(), twin_y),
                xytext=(1.52, ty), fontsize=8.6, color=C_G, va="center",
                arrowprops=dict(arrowstyle="->", color=C_G, lw=1.0))
    ax.annotate("등축 다각형 결정립\n(FCC γ)", xy=(plain_near[1][:, 0].mean(), plain_y),
                xytext=(1.52, py), fontsize=8.6, color=C_AX, va="center",
                arrowprops=dict(arrowstyle="->", color=C_AX, lw=1.0))
    ax.set_xlim(-0.01, 2.15); ax.set_ylim(-0.03, 1.03); ax.set_aspect("equal"); ax.axis("off")
    ax.set_title("오스테나이트 조직 (개략) — 304 스테인리스강 유형", fontsize=11, color=C_AX, pad=8)
    save(fig, "austenite-micro")


def fig_cementite_forms():
    """시멘타이트 형태 4종 — 층상(펄라이트)·입계 망·구상화·미세 분산. 전용 조직도."""
    fig, axes = plt.subplots(2, 2, figsize=(8.8, 7.2))
    rng = np.random.RandomState(13)
    # (1) 층상 — 펄라이트
    ax = axes[0, 0]
    grains = _poly_grains(ax, n=8, color="#f4efe9", lw=1.2, seed=41)
    for patch, verts in grains:
        _lamellae_in(ax, patch, verts, rng.uniform(0, 180), spacing=0.045, color="#333", lw=1.9)
    ax.set_title("층상 (펄라이트 속 Fe₃C)", fontsize=10, color=C_AX, fontweight="bold", pad=3)
    ax.text(0.5, -0.05, "페라이트와 교대 층 · 서랭 조직", ha="center", fontsize=8, color=C_MUTE, transform=ax.transAxes)
    # (2) 초석 입계망 — 과공석강
    ax = axes[0, 1]
    _poly_grains(ax, n=10, color="#f4efe9", edge="#101010", lw=4.0, seed=43)
    ax.set_title("초석 입계 망 (과공석강)", fontsize=10, color=C_AX, fontweight="bold", pad=3)
    ax.text(0.5, -0.05, "립 경계를 감싸는 망 — 취성의 원인", ha="center", fontsize=8, color=C_MUTE, transform=ax.transAxes)
    # (3) 구상화(spheroidite)
    ax = axes[1, 0]
    grains = _poly_grains(ax, n=8, color="#f6f1ea", lw=1.0, seed=47)
    for patch, verts in grains:
        for (cx, cy) in _pts_inside(verts, 9, rng):
            ax.add_patch(Circle((cx, cy), rng.uniform(0.012, 0.026), facecolor="#222", edgecolor="none"))
    ax.set_title("구상화 (spheroidite)", fontsize=10, color=C_AX, fontweight="bold", pad=3)
    ax.text(0.5, -0.05, "둥근 입자 → 연하고 가공 쉬움 (구상화 annealing)", ha="center", fontsize=8, color=C_MUTE, transform=ax.transAxes)
    # (4) 미세 분산 — tempered martensite
    ax = axes[1, 1]
    grains = _poly_grains(ax, n=8, color="#f6efe9", lw=1.0, seed=53)
    for patch, verts in grains:
        _laths_in(ax, patch, verts, rng.uniform(0, 180), spacing=0.07, color=C_M, lw=0.6)
        for (cx, cy) in _pts_inside(verts, 26, rng, shrink=0.85):
            ax.add_patch(Circle((cx, cy), rng.uniform(0.004, 0.009), facecolor="#222", edgecolor="none"))
    ax.set_title("미세 분산 (tempered martensite)", fontsize=10, color=C_AX, fontweight="bold", pad=3)
    ax.text(0.5, -0.05, "Tempering 으로 석출한 미세 탄화물 — 강도·인성 균형", ha="center", fontsize=8, color=C_MUTE, transform=ax.transAxes)
    for ax in axes.ravel():
        ax.set_xlim(-0.01, 1.01); ax.set_ylim(-0.01, 1.01); ax.set_aspect("equal"); ax.axis("off")
    fig.suptitle("시멘타이트(Fe₃C)의 형태 — 같은 상, 다른 분포, 다른 성질 (개략)", fontsize=11.5, color=C_AX, y=0.99)
    fig.subplots_adjust(left=0.02, right=0.98, top=0.9, bottom=0.05, wspace=0.10, hspace=0.24)
    save(fig, "cementite-forms")


def fig_carbide_micro():
    """탄화물 분포 조직 — 합금강(입내 미세 MC·입계 M23C6) vs 초경합금(WC-Co). 전용 조직도."""
    fig, axes = plt.subplots(1, 2, figsize=(9.6, 4.6))
    rng = np.random.RandomState(19)
    # (좌) 합금강: 기지 다각립 + 입내 미세 MC 점 + 입계 따라 M23C6 사슬
    ax = axes[0]
    grains = _poly_grains(ax, n=8, color="#f4f0e9", lw=1.3, seed=61)
    for patch, verts in grains:
        for (cx, cy) in _pts_inside(verts, 14, rng, shrink=0.8):
            ax.add_patch(Circle((cx, cy), rng.uniform(0.005, 0.011), facecolor="#8a2f2a", edgecolor="none"))
    # 입계 사슬: 각 립 변을 따라 검은 점
    for patch, verts in grains:
        for i in range(len(verts)):
            a, b = verts[i], verts[(i + 1) % len(verts)]
            for f in np.linspace(0.15, 0.85, 4):
                p = a + (b - a) * f
                if 0.02 < p[0] < 0.98 and 0.02 < p[1] < 0.98:
                    ax.add_patch(Circle((p[0], p[1]), 0.011, facecolor="#111", edgecolor="none"))
    ax.annotate("입내 미세 MC\n(V·Nb·Ti 탄화물)", xy=(0.32, 0.62), xytext=(0.03, 1.06), fontsize=8.2, color="#8a2f2a",
                arrowprops=dict(arrowstyle="->", color="#8a2f2a", lw=0.9))
    ax.annotate("입계 $\\mathrm{M_{23}C_6}$ 사슬\n(예민화·크리프 관련)", xy=(0.62, 0.4), xytext=(0.6, 1.06), fontsize=8.2, color="#111",
                arrowprops=dict(arrowstyle="->", color="#111", lw=0.9))
    ax.set_title("합금강 속 탄화물", fontsize=10.5, color=C_AX, fontweight="bold", pad=22)
    # (우) 초경합금 WC-Co: 각진 WC 입자(작은 다각형·촘촘) + 밝은 Co 결합상
    ax = axes[1]
    ax.add_patch(Rectangle((0, 0), 1, 1, facecolor="#e9dfc9", edgecolor=C_AX, lw=1.2))  # Co binder
    _poly_grains(ax, n=42, color="#5a6675", edge="#e9dfc9", lw=2.4, seed=67)
    ax.annotate("WC 입자 (각진 다각형·~1500 HV)", xy=(0.35, 0.55), xytext=(0.02, 1.06), fontsize=8.2, color="#39424e",
                arrowprops=dict(arrowstyle="->", color="#39424e", lw=0.9))
    ax.annotate("Co 결합상(binder) — 인성 담당", xy=(0.68, 0.32), xytext=(0.56, -0.1), fontsize=8.2, color="#8a6d1d",
                arrowprops=dict(arrowstyle="->", color="#8a6d1d", lw=0.9))
    ax.set_title("초경합금 (WC-Co cemented carbide)", fontsize=10.5, color=C_AX, fontweight="bold", pad=22)
    for ax in axes:
        ax.set_xlim(-0.01, 1.01); ax.set_ylim(-0.16, 1.18); ax.set_aspect("equal"); ax.axis("off")
    fig.subplots_adjust(left=0.02, right=0.98, top=0.86, bottom=0.02, wspace=0.10)
    save(fig, "carbide-micro")


def fig_gp_zones():
    """석출경화 v2 — 4단계 조직 + 경도 곡선 매핑 + 전단↔우회 전환 (Figure Quality v2)."""
    fig = plt.figure(figsize=(10.2, 5.8))
    gs = fig.add_gridspec(2, 4, height_ratios=[1.15, 1], hspace=0.3, wspace=0.08)
    axes = [fig.add_subplot(gs[0, i]) for i in range(4)]
    axc = fig.add_subplot(gs[1, :])
    rng = np.random.RandomState(3)
    stages = [
        ("I. 과포화 고용체", 0, 0, False),
        ("II. GP존 (정합)", 60, 9, True),
        ("III. 중간 석출상 (반정합)", 20, 42, False),
        ("IV. 과시효 (비정합·조대)", 6, 150, False),
    ]
    for ax, (title, n, s, halo) in zip(axes, stages):
        ax.add_patch(Circle((0.5, 0.55), 0.42, facecolor="#eef1f4", edgecolor=C_AX, lw=1.4))
        if n:
            ang = rng.rand(n) * 2 * np.pi
            rad = np.sqrt(rng.rand(n)) * 0.36
            xs, ys = 0.5 + rad * np.cos(ang), 0.55 + rad * np.sin(ang)
            if halo:  # 정합 변형장(halo) — 격자 왜곡 표현
                ax.scatter(xs, ys, s=s * 6.5, c="none", edgecolors=C_M, linewidths=0.4, alpha=0.5)
            ax.scatter(xs, ys, s=s, c=C_M, edgecolors="none")
        if title.startswith("I."):
            gx, gy = np.meshgrid(np.linspace(0.24, 0.76, 6), np.linspace(0.3, 0.8, 6))
            ax.scatter(gx, gy, s=7, c="#9aa4ae")
            ax.text(0.5, 0.55, "", fontsize=1)
        ax.text(0.5, 0.02, title, ha="center", va="bottom", fontsize=8.4, color=C_AX, fontweight="bold")
        ax.set_xlim(0, 1); ax.set_ylim(-0.02, 1.03); ax.set_aspect("equal"); ax.axis("off")
    axes[1].annotate("정합 변형장 —\n전위가 '베어야' 통과", xy=(0.62, 0.75), xytext=(0.52, 1.06), fontsize=7.2, color=C_M,
                     arrowprops=dict(arrowstyle="->", color=C_M, lw=0.8), annotation_clip=False)
    # ── (하) 경도-시효시간 곡선 + 단계 매핑 ──
    lt = np.linspace(0, 6, 300)
    hard = 40 + 58 * np.exp(-((lt - 3.1) ** 2) / 1.6)
    axc.plot(lt, hard, color=C_A, lw=2.4)
    for x0, x1, lab in [(0, 0.8, "I"), (0.8, 2.6, "II"), (2.6, 4.0, "III"), (4.0, 6, "IV")]:
        axc.axvspan(x0, x1, color=C_MUTE, alpha=0.05)
        axc.text((x0 + x1) / 2, 34, lab, fontsize=9.5, color=C_AX, ha="center")
    axc.plot(3.1, 98.2, "o", color=C_M, ms=7)
    axc.annotate("최고경도 = 전단(cutting)↔우회(Orowan) 전환점", xy=(3.18, 98.5), xytext=(3.75, 103), fontsize=8.4,
                 color=C_M, arrowprops=dict(arrowstyle="->", color=C_M, lw=0.9))
    axc.text(1.35, 72, "미세·정합 → 전위가 자름\n(자를수록 강해짐)", fontsize=7.8, color=C_AX, ha="center")
    axc.text(5.0, 72, "조대·간격↑ → 전위가 우회\n(간격 클수록 약해짐)", fontsize=7.8, color=C_AX, ha="center")
    axc.set_xlabel("시효 시간 (log) →", fontsize=9.5, color=C_AX)
    axc.set_ylabel("경도", fontsize=9.5, color=C_AX)
    axc.set_xlim(0, 6); axc.set_ylim(30, 108)
    axc.set_xticks([]); axc.set_yticks([])
    axc.spines[["top", "right"]].set_visible(False)
    fig.suptitle("석출경화의 진행 — 조직(위)과 경도(아래)의 대응 (개략)", fontsize=11.5, color=C_AX, y=0.99)
    fig.subplots_adjust(left=0.05, right=0.98, top=0.88, bottom=0.09)
    save(fig, "gp-zones")


def fig_galvanic_cell():
    """갈바닉 부식 v2 — 전지 반응 + 갈바닉 계열 스케일 + 면적비 경고 (Figure Quality v2)."""
    fig, (ax, axs) = plt.subplots(1, 2, figsize=(9.8, 4.9), gridspec_kw={"width_ratios": [2.1, 1]})
    # ── (좌) 전지 ──
    ax.add_patch(Rectangle((0.5, 0.3), 9, 2.9, facecolor="#dce8f2", edgecolor=C_A, lw=1))
    ax.text(5.0, 0.55, "전해질 (해수 등 — 이온 통로)", ha="center", fontsize=9, color=C_A)
    # 양극(용해로 거칠어진 윤곽)
    ax.add_patch(Polygon([(1.6, 1.3), (3.1, 1.3), (3.05, 1.8), (3.12, 2.3), (3.0, 2.8), (3.1, 3.3), (3.1, 3.7), (1.6, 3.7)],
                         facecolor="#b6bac0", edgecolor=C_M, lw=2.2))
    ax.text(1.55, 3.95, "양극 (활성)\n— 가속 부식", ha="right", fontsize=9.2, color=C_M, fontweight="bold")
    ax.text(2.35, 1.05, "예: 알루미늄·아연", ha="center", fontsize=7.6, color=C_M)
    ax.add_patch(Rectangle((6.9, 1.3), 1.5, 2.4, facecolor="#cdd0d5", edgecolor=C_A, lw=2.2))
    ax.text(8.45, 3.95, "음극 (귀함)\n— 보호됨", ha="left", fontsize=9.2, color=C_A, fontweight="bold")
    ax.text(7.65, 1.05, "예: 구리·SS·흑연", ha="center", fontsize=7.6, color=C_A)
    # 도선 + 전자 방향 (연결점을 라벨 밖 가장자리로)
    ax.plot([1.75, 1.75, 8.25, 8.25], [3.7, 4.55, 4.55, 3.7], color=C_AX, lw=1.6)
    ax.annotate("", xy=(6.1, 4.55), xytext=(3.9, 4.55), arrowprops=dict(arrowstyle="-|>", color=C_AX, lw=1.4))
    ax.text(5.0, 4.72, "$e^-$ 전자: 양극 → 음극", ha="center", fontsize=9, color=C_AX)
    # 반응식
    ax.annotate("$\\mathrm{M \\to M^{n+} + ne^-}$ (용해)", xy=(3.15, 2.5), xytext=(4.55, 2.75), fontsize=8.6, color=C_M,
                va="center", arrowprops=dict(arrowstyle="<-", color=C_M, lw=1.1))
    ax.text(5.5, 1.85, "$\\mathrm{O_2+2H_2O+4e^- \\to 4OH^-}$", fontsize=8.4, color=C_A, ha="center")
    ax.annotate("", xy=(6.85, 2.45), xytext=(6.2, 2.2), arrowprops=dict(arrowstyle="->", color=C_A, lw=0.9))
    # 이온 전류(전해질 내)
    ax.annotate("", xy=(6.6, 0.85), xytext=(3.4, 0.85), arrowprops=dict(arrowstyle="-|>", color=C_A, lw=1.0, ls=":"))
    ax.text(5.0, 0.98, "이온 이동", fontsize=7.4, color=C_A, ha="center")
    ax.text(5.0, -0.12, "면적비 경고: 작은 양극 + 큰 음극 = 최악 (예: 강판의 SS 볼트는 안전, SS 판의 강 볼트는 위험)",
            ha="center", fontsize=8.0, color=C_M)
    ax.set_xlim(0, 10); ax.set_ylim(-0.4, 5.1); ax.axis("off")
    # ── (우) 갈바닉 계열(해수 기준 개략) ──
    series = [("Mg", 1.00), ("Zn", 0.88), ("Al 합금", 0.76), ("탄소강", 0.62), ("주철", 0.55),
              ("황동", 0.42), ("구리", 0.35), ("316 SS(부동태)", 0.22), ("티타늄", 0.12), ("흑연", 0.03)]
    for i, (name, y) in enumerate(series):
        col = C_M if y > 0.6 else (C_G if y > 0.3 else C_A)
        axs.plot([0.32, 0.42], [y, y], color=col, lw=2.4)
        axs.text(0.46, y, name, fontsize=7.8, color=col, va="center")
    axs.annotate("", xy=(0.25, 0.02), xytext=(0.25, 1.0), arrowprops=dict(arrowstyle="-|>", color=C_AX, lw=1.2))
    axs.text(0.14, 0.99, "활성\n(양극 됨)", fontsize=7.6, color=C_M, ha="center", va="top")
    axs.text(0.14, 0.05, "귀함\n(음극 됨)", fontsize=7.6, color=C_A, ha="center", va="bottom")
    axs.text(0.5, -0.115, "계열에서 멀리 떨어진\n조합일수록 위험", fontsize=7.8, color=C_MUTE, ha="center")
    axs.set_xlim(0, 1); axs.set_ylim(-0.2, 1.1); axs.axis("off")
    axs.set_title("갈바닉 계열 (해수, 개략)", fontsize=9.5, color=C_AX, fontweight="bold")
    fig.suptitle("갈바닉 부식 (galvanic corrosion) — 이종 금속 접촉 전지 (개략)", fontsize=11.5, color=C_AX, y=0.99)
    fig.subplots_adjust(left=0.02, right=0.98, top=0.86, bottom=0.06, wspace=0.05)
    save(fig, "galvanic-cell")


def fig_sensitization():
    """예민화 v2 — 입계 탄화물 + Cr 농도 프로파일(12% 부동태선) + 온도창 (Figure Quality v2)."""
    fig = plt.figure(figsize=(9.4, 5.4))
    gs = fig.add_gridspec(2, 1, height_ratios=[1.5, 1], hspace=0.32)
    ax = fig.add_subplot(gs[0])
    axp = fig.add_subplot(gs[1])
    # ── (상) 조직: 두 결정립 + 입계 탄화물 + 결핍띠 ──
    ax.add_patch(Rectangle((0.5, 0.5), 4.3, 3.0, facecolor="#e8ecf0", edgecolor=C_AX, lw=1.2))
    ax.add_patch(Rectangle((5.2, 0.5), 4.3, 3.0, facecolor="#e8ecf0", edgecolor=C_AX, lw=1.2))
    ax.text(2.0, 1.9, "결정립 A\n(Cr 18% — 부동태 유지)", ha="center", color=C_AX, fontsize=8.6)
    ax.text(8.0, 1.9, "결정립 B", ha="center", color=C_AX, fontsize=8.6)
    ax.add_patch(Rectangle((4.5, 0.5), 1.0, 3.0, facecolor=C_M, alpha=0.14))
    ax.plot([5.0, 5.0], [0.5, 3.5], color=C_AX, lw=2)
    for y in [0.9, 1.55, 2.2, 2.85]:
        ax.add_patch(Circle((5.0, y), 0.14, facecolor="#111", edgecolor="none"))
    ax.annotate("$\\mathrm{Cr_{23}C_6}$ 입계 석출\n(500~800 °C 노출 — 용접 HAZ·서랭)", xy=(5.05, 2.85), xytext=(6.1, 3.95),
                fontsize=8.4, color=C_AX, ha="left", arrowprops=dict(arrowstyle="->", color=C_AX, lw=0.9))
    ax.annotate("Cr 결핍띠 → 부동태 상실\n= 입계부식·IGSCC 통로", xy=(4.6, 1.2), xytext=(0.55, 3.95), fontsize=8.4,
                color=C_M, ha="left", arrowprops=dict(arrowstyle="->", color=C_M, lw=0.9))
    ax.set_xlim(0, 10); ax.set_ylim(0.3, 4.6); ax.axis("off")
    # ── (하) Cr 농도 프로파일 (입계 가로지름) ──
    x = np.linspace(-1, 1, 400)
    cr = 18 - 8.5 * np.exp(-(x / 0.18) ** 2)
    axp.plot(x, cr, color=C_AX, lw=2.0)
    axp.axhline(12, color=C_M, lw=1.2, ls="--")
    axp.text(0.98, 12.4, "부동태 한계 ~12% Cr", fontsize=7.8, color=C_M, ha="right")
    mask = cr < 12
    axp.fill_between(x, cr, 12, where=mask, color=C_M, alpha=0.18)
    axp.annotate("입계 부근만 12% 아래로 —\n여기만 선택적으로 부식", xy=(0.1, 10.2), xytext=(0.42, 14.6), fontsize=7.8,
                 color=C_M, arrowprops=dict(arrowstyle="->", color=C_M, lw=0.9))
    axp.axvline(0, color=C_AX, lw=0.8, ls=":")
    axp.text(0.02, 18.6, "입계", fontsize=7.4, color=C_AX)
    axp.set_xlabel("입계로부터의 거리 →", fontsize=9, color=C_AX)
    axp.set_ylabel("Cr (%)", fontsize=9, color=C_AX)
    axp.set_xlim(-1, 1); axp.set_ylim(8, 20)
    axp.set_xticks([]); axp.tick_params(labelsize=7.5, colors=C_AX)
    axp.spines[["top", "right"]].set_visible(False)
    fig.suptitle("예민화 (sensitization) — 입계 크로뮴 탄화물이 만드는 방어선의 구멍 (개략)", fontsize=11.5, color=C_AX, y=0.98)
    fig.subplots_adjust(left=0.09, right=0.97, top=0.88, bottom=0.1)
    save(fig, "sensitization")


def fig_case_hardening():
    """표면경화 — 표면부터 깊이에 따른 경도(침탄·질화·심부) 개략."""
    fig, ax = plt.subplots(figsize=(7.4, 4.6))
    d = np.linspace(0, 2.0, 300)
    core = 300.0
    # 침탄: 두꺼운 경화층(~1mm), 완만한 천이
    carb = core + (720 - core) / (1 + np.exp((d - 0.9) / 0.12))
    # 질화: 얇고 매우 단단한 층(~0.3mm), 급한 천이
    nitr = core + (1050 - core) / (1 + np.exp((d - 0.32) / 0.05))
    ax.plot(d, nitr, color=C_M, lw=2.4, label="질화 (얇고 매우 단단)")
    ax.plot(d, carb, color=C_A, lw=2.4, label="침탄 (두꺼운 경화층)")
    ax.axhline(core, color=C_MUTE, lw=1.2, ls="--")
    ax.text(1.6, core - 42, "심부(core) — 연하고 인성 유지", color=C_MUTE, fontsize=8.6, ha="center")
    # 유효경화깊이(550HV 등가) 표시
    ax.axhline(550, color=C_AX, lw=0.8, ls=":")
    ax.text(1.97, 565, "경화깊이 기준", color=C_AX, fontsize=7.6, ha="right")
    ax.annotate("질화층", xy=(0.16, 1000), xytext=(0.42, 980), color=C_M, fontsize=9,
                arrowprops=dict(arrowstyle="->", color=C_M, lw=0.9))
    ax.annotate("침탄 경화층", xy=(0.55, 700), xytext=(0.72, 780), color=C_A, fontsize=9,
                arrowprops=dict(arrowstyle="->", color=C_A, lw=0.9))
    ax.set_xlabel("표면으로부터의 깊이 (mm) →", fontsize=11, color=C_AX)
    ax.set_ylabel("경도 (HV)", fontsize=11, color=C_AX)
    ax.set_xlim(0, 2.0); ax.set_ylim(230, 1150)
    ax.spines[["top", "right"]].set_visible(False)
    ax.tick_params(colors=C_AX, labelsize=9)
    ax.set_title("표면경화 — 단단한 표면 + 인성 있는 심부 (개략)", fontsize=11, color=C_AX, pad=8)
    save(fig, "case-hardening")


def fig_ferrite_micro():
    """페라이트 전용 조직도 — 저탄소강의 등축 BCC 다각립 + 소량 펄라이트 (Figure Quality v2)."""
    fig, ax = plt.subplots(figsize=(6.8, 4.6))
    rng = np.random.RandomState(14)
    grains = _poly_grains(ax, n=14, bbox=(0, 0, 1.45, 1.0), color="#f2f4f6", edge=C_AX, lw=1.3, seed=51)
    # 저탄소강: 일부 립만 펄라이트(어두운 층상)
    pearl_idx = rng.choice(len(grains), size=max(2, len(grains) // 6), replace=False)
    for i in pearl_idx:
        patch, verts = grains[i]
        _lamellae_in(ax, patch, verts, rng.uniform(0, 180), spacing=0.03, color="#3a3a3a", lw=1.4)
    plain = max((g for j, g in enumerate(grains) if j not in set(int(x) for x in pearl_idx)),
                key=lambda g: g[1][:, 0].mean())
    ax.annotate("등축 페라이트 립 (BCC α)\n— 연하고(~90 HV) 연성·강자성", xy=(plain[1][:, 0].mean(), plain[1][:, 1].mean()),
                xytext=(1.52, 0.72), fontsize=8.4, color=C_A, va="center",
                arrowprops=dict(arrowstyle="->", color=C_A, lw=1.0))
    pp = grains[pearl_idx[0]]
    ax.annotate("소량의 펄라이트\n(탄소 0.1~0.2% 몫)", xy=(pp[1][:, 0].mean(), pp[1][:, 1].mean()),
                xytext=(1.52, 0.28), fontsize=8.4, color="#3a3a3a", va="center",
                arrowprops=dict(arrowstyle="->", color="#3a3a3a", lw=1.0))
    ax.set_xlim(-0.01, 2.2); ax.set_ylim(-0.03, 1.03); ax.set_aspect("equal"); ax.axis("off")
    ax.set_title("페라이트 조직 (개략) — 저탄소강(연강) 유형", fontsize=11, color=C_AX, pad=8)
    save(fig, "ferrite-micro")


def fig_hall_petch():
    """결정립 미세화 전용 — Hall–Petch 직선 + 조대/미세 조직 인셋 (Figure Quality v2)."""
    fig, ax = plt.subplots(figsize=(7.6, 5.0))
    d_inv = np.linspace(1, 8, 100)  # d^{-1/2} (mm^{-1/2})
    sy = 70 + 22 * d_inv
    ax.plot(d_inv, sy, color=C_A, lw=2.4)
    ax.set_xlabel("$d^{-1/2}$  (결정립이 작을수록 → 오른쪽)", fontsize=10, color=C_AX)
    ax.set_ylabel("항복강도 $\\sigma_y$ (MPa)", fontsize=10, color=C_AX)
    ax.text(4.5, 235, "$\\sigma_y = \\sigma_0 + k\\,d^{-1/2}$", fontsize=12, color=C_A, ha="center")
    ax.annotate("$\\sigma_0$ (단결정 한계)", xy=(1.05, 93), xytext=(1.7, 65), fontsize=8.5, color=C_MUTE,
                arrowprops=dict(arrowstyle="->", color=C_MUTE, lw=0.9))
    # 인셋 2: 조대(좌상, 선 위 여백) vs 미세(우하, 선 아래 여백) — 단위정사각 Voronoi 를 스케일(등방 형상 유지)
    from scipy.spatial import Voronoi
    for (x0, y0, n, seed, lab) in [(1.15, 190, 6, 61, "조대립 $d\\approx$0.1 mm (약함·인성↓)"),
                                    (5.35, 62, 24, 67, "미세립 $d\\approx$0.01 mm (강함·인성↑ — 유일한 동시 개선)")]:
        iw, ih = 1.7, 48
        ax.add_patch(Rectangle((x0, y0), iw, ih, facecolor="white", edgecolor=C_AX, lw=1.1, zorder=5))
        rng = np.random.RandomState(seed)
        pts = rng.rand(n, 2)
        far = np.array([[-3, -3], [-3, 4], [4, -3], [4, 4]])
        vor = Voronoi(np.vstack([pts, far]))
        for pr in vor.point_region[:n]:
            region = vor.regions[pr]
            if not region or -1 in region:
                continue
            v = _clip_poly_bbox(np.array([vor.vertices[i] for i in region]), 0, 0, 1, 1)
            if v is not None:
                sv = np.column_stack([x0 + v[:, 0] * iw, y0 + v[:, 1] * ih])
                ax.add_patch(Polygon(sv, facecolor="#eef1f4", edgecolor=C_AX, lw=0.7, zorder=6))
        ax.text(x0 + iw / 2, y0 - 6, lab, fontsize=7.4, color=C_AX, ha="center", va="top", zorder=6)
    ax.annotate("", xy=(5.9, 118), xytext=(3.0, 200), arrowprops=dict(arrowstyle="-|>", color=C_M, lw=1.6))
    ax.text(4.62, 182, "결정립 미세화", fontsize=8.5, color=C_M, ha="center", rotation=-30)
    ax.set_xlim(0.8, 8.2); ax.set_ylim(45, 260)
    ax.set_xticks([]); ax.tick_params(labelsize=8, colors=C_AX)
    ax.spines[["top", "right"]].set_visible(False)
    ax.set_title("Hall–Petch 관계 — 결정립이 작을수록 강해진다 (개략)", fontsize=11.5, color=C_AX, pad=8)
    save(fig, "hall-petch")


def fig_cold_work_effects():
    """냉간가공 전용 — %CW 에 따른 강도↑·연성↓ + 연신 조직 인셋 (Figure Quality v2)."""
    from matplotlib.patches import Ellipse
    fig, ax = plt.subplots(figsize=(7.6, 5.0))
    cw = np.linspace(0, 60, 200)
    uts = 45 + 50 * (1 - np.exp(-cw / 22))
    el = 8 + 82 * np.exp(-cw / 13)
    ax.plot(cw, uts, color=C_M, lw=2.4)
    ax.plot(cw, el, color=C_A, lw=2.4)
    ax.text(46, 92, "강도·경도 ↑", fontsize=10, color=C_M, fontweight="bold")
    ax.text(44, 2.5, "연성(연신율) ↓", fontsize=10, color=C_A, fontweight="bold")
    ax.axvline(37, color=C_MUTE, lw=1.0, ls=":")
    ax.annotate("연성 고갈 → 균열 위험\n(중간 Annealing 으로 회복 후 재가공)", xy=(37, 14), xytext=(16.5, 43),
                fontsize=8.2, color=C_MUTE, arrowprops=dict(arrowstyle="->", color=C_MUTE, lw=0.9))
    # 조직 인셋: 0%CW 등축(좌상 — 곡선 위 여백) vs 50%CW 연신(우하 — 곡선 아래 여백)
    for (x0, y0, mode, lab, above) in [(2.5, 79, "eq", "0 %CW — 등축립", False),
                                        (44, 16, "el", "50 %CW — 연신립+전위↑", True)]:
        iw, ih = 14, 23
        ax.add_patch(Rectangle((x0, y0), iw, ih, facecolor="white", edgecolor=C_AX, lw=1.1, zorder=5))
        rng = np.random.RandomState(9 if mode == "eq" else 13)
        if mode == "eq":
            for _ in range(9):
                ax.add_patch(Circle((rng.uniform(x0 + 1.5, x0 + iw - 1.5), rng.uniform(y0 + 3, y0 + ih - 3)),
                                    rng.uniform(1.1, 1.9), facecolor="#eef1f4", edgecolor=C_AX, lw=0.7, zorder=6))
        else:
            for _ in range(9):
                ax.add_patch(Ellipse((rng.uniform(x0 + 2, x0 + iw - 2), rng.uniform(y0 + 3, y0 + ih - 3)),
                                     rng.uniform(5.5, 8.5), rng.uniform(1.0, 1.7), facecolor="#eef1f4",
                                     edgecolor=C_AX, lw=0.7, zorder=6))
        if above:
            ax.text(x0 + iw / 2, y0 + ih + 1.5, lab, fontsize=7.6, color=C_AX, ha="center", va="bottom", zorder=6)
        else:
            ax.text(x0 + iw / 2, y0 - 2.5, lab, fontsize=7.6, color=C_AX, ha="center", va="top", zorder=6)
    ax.set_xlabel("냉간가공률 %CW (단면 감소율) →", fontsize=10, color=C_AX)
    ax.set_ylabel("상대값", fontsize=10, color=C_AX)
    ax.set_xlim(0, 62); ax.set_ylim(0, 105)
    ax.set_yticks([]); ax.tick_params(labelsize=8, colors=C_AX)
    ax.spines[["top", "right"]].set_visible(False)
    ax.set_title("냉간가공의 효과 — 강해지는 대신 연성을 소모한다 (개략)", fontsize=11.5, color=C_AX, pad=8)
    save(fig, "cold-work-effects")


def fig_hot_cold_scale():
    """열간/온간/냉간 전용 — 상동온도(T/Tm) 척도와 재결정 경계 (Figure Quality v2)."""
    fig, ax = plt.subplots(figsize=(8.6, 4.6))
    # 온도 척도 바
    zones = [(0.0, 0.3, "#dfe9f4", "냉간가공 (cold work)"), (0.3, 0.6, "#efe6d0", "온간가공 (warm)"),
             (0.6, 1.0, "#f3ddd0", "열간가공 (hot work)")]
    for x0, x1, col, lab in zones:
        ax.add_patch(Rectangle((x0, 0.52), x1 - x0, 0.16, facecolor=col, edgecolor=C_AX, lw=1.2))
        ax.text((x0 + x1) / 2, 0.74, lab, fontsize=9.5, color=C_AX, ha="center", fontweight="bold")
    ax.axvline(0.4, ymin=0.35, ymax=0.62, color=C_M, lw=1.6, ls="--")
    ax.annotate("재결정온도 $\\approx 0.4\\,T_m$ (K)", xy=(0.4, 0.52), xytext=(0.32, 0.3), fontsize=9, color=C_M,
                arrowprops=dict(arrowstyle="->", color=C_M, lw=1.0))
    for x, t in [(0, "0"), (0.3, "0.3"), (0.6, "0.6"), (1.0, "$T_m$(융점)")]:
        ax.text(x, 0.47, t, fontsize=8.5, color=C_AX, ha="center", va="top")
    # 특징 비교(아래 2열)
    ax.text(0.15, 0.16, "가공경화 O — 강해짐\n치수·표면 정밀\n큰 가공력·연성 한계", fontsize=8.4, color=C_A, ha="center", linespacing=1.5)
    ax.text(0.8, 0.16, "동적 재결정 — 안 강해짐\n큰 변형 가능·주조조직 개선\n산화 스케일·치수 러프", fontsize=8.4, color=C_M, ha="center", linespacing=1.5)
    ax.annotate("", xy=(0.62, 0.2), xytext=(0.38, 0.2), arrowprops=dict(arrowstyle="<->", color=C_MUTE, lw=1.0))
    # 예: 강(Tm~1800K) 열간압연 ~1100°C, 납은 상온이 이미 열간!
    ax.text(0.5, 0.9, "예: 강의 열간압연 ~1100 °C · 납(Tm 600 K)은 상온이 이미 '열간' — 기준은 절대온도 비율", fontsize=8.4, color=C_MUTE, ha="center")
    ax.set_xlim(-0.04, 1.06); ax.set_ylim(0, 1.0); ax.axis("off")
    ax.set_title("냉간·온간·열간의 경계 — 상동온도 $T/T_m$ 이 정한다 (개략)", fontsize=11.5, color=C_AX, pad=6)
    save(fig, "hot-cold-scale")


def fig_annealing_cycle():
    """Annealing vs Normalizing 전용 — 온도-시간 사이클과 조직 결과 (Figure Quality v2)."""
    fig, ax = plt.subplots(figsize=(8.6, 5.0))
    t = np.linspace(0, 10, 400)
    # 공통 가열·유지 (A3 위 ~880°C), 이후 냉각 분기
    def cycle(cool_rate):
        T = np.where(t < 2, 20 + (880 - 20) * t / 2, 880.0)
        T = np.where(t > 4, 880 * np.exp(-cool_rate * (t - 4)) + 20, T)
        return T
    ax.plot(t, cycle(0.18), color=C_G, lw=2.4)   # 노냉(완전 annealing)
    ax.plot(t, cycle(0.55), color=C_A, lw=2.4)   # 공랭(normalizing)
    ax.axhline(727, color=C_M, lw=1.0, ls=":")
    ax.axhline(880, color=C_MUTE, lw=0.8, ls=":")
    ax.text(9.85, 745, "$A_1$ 727 °C", fontsize=8, color=C_M, ha="right")
    ax.text(9.85, 898, "오스테나이트화 ($A_3$+30~50 °C)", fontsize=8, color=C_MUTE, ha="right")
    ax.text(7.4, 560, "노냉(furnace cool)\n→ Annealing: 조대 펄라이트\n= 가장 연함·절삭 준비", fontsize=8.6, color=C_G)
    ax.text(2.6, 200, "공랭(air cool)\n→ Normalizing: 미세 펄라이트\n= 약간 강함·조직 균질", fontsize=8.6, color=C_A)
    ax.annotate("가열", xy=(1.0, 450), xytext=(0.25, 620), fontsize=8.5, color=C_AX,
                arrowprops=dict(arrowstyle="->", color=C_AX, lw=0.9))
    ax.annotate("유지(균열)", xy=(3.0, 880), xytext=(2.4, 960), fontsize=8.5, color=C_AX,
                arrowprops=dict(arrowstyle="->", color=C_AX, lw=0.9))
    ax.set_xlabel("시간 →", fontsize=10, color=C_AX)
    ax.set_ylabel("온도 (°C)", fontsize=10, color=C_AX)
    ax.set_xlim(0, 10); ax.set_ylim(0, 1020)
    ax.set_xticks([]); ax.tick_params(labelsize=8, colors=C_AX)
    ax.spines[["top", "right"]].set_visible(False)
    ax.set_title("Annealing vs Normalizing — 같은 가열, 다른 냉각, 다른 조직 (개략)", fontsize=11.5, color=C_AX, pad=8)
    save(fig, "annealing-cycle")


def fig_orowan():
    """분산강화 전용 — Orowan 우회 3단계 + 간격-강도 관계 (Figure Quality v2)."""
    fig, axes = plt.subplots(1, 3, figsize=(9.6, 3.6))
    P = [(0.35, 0.5), (0.65, 0.5)]
    r = 0.055
    for k, (ax, title) in enumerate(zip(axes, ["① 접근", "② 활처럼 휨 (bowing)", "③ 통과 — 루프를 남김"])):
        for (cx, cy) in P:
            ax.add_patch(Circle((cx, cy), r, facecolor=C_G, edgecolor=C_AX, lw=1.2, zorder=4))
        if k == 0:
            ax.plot([0.05, 0.95], [0.3, 0.3], color="#1f2933", lw=2.2)
            ax.annotate("", xy=(0.5, 0.41), xytext=(0.5, 0.31), arrowprops=dict(arrowstyle="-|>", color=C_M, lw=1.4))
            ax.text(0.56, 0.35, "τ", fontsize=10, color=C_M)
        elif k == 1:
            xs = np.linspace(0.05, 0.95, 200)
            ys = np.full_like(xs, 0.5)
            mid = (xs > P[0][0] + r) & (xs < P[1][0] - r)
            ys[mid] = 0.5 + 0.16 * np.sin((xs[mid] - (P[0][0] + r)) / (P[1][0] - P[0][0] - 2 * r) * np.pi)
            left = xs <= P[0][0] + r
            right = xs >= P[1][0] - r
            ys[left] = 0.5 - 0.0
            ys[right] = 0.5 - 0.0
            ax.plot(xs, ys, color="#1f2933", lw=2.2)
            ax.annotate("간격 λ 가 좁을수록\n더 큰 응력이 필요", xy=(0.5, 0.68), xytext=(0.5, 0.88), fontsize=7.8,
                        color=C_M, ha="center", arrowprops=dict(arrowstyle="->", color=C_M, lw=0.8))
            ax.annotate("", xy=(P[1][0] - r - 0.01, 0.5), xytext=(P[0][0] + r + 0.01, 0.5),
                        arrowprops=dict(arrowstyle="<->", color=C_MUTE, lw=0.8))
            ax.text(0.5, 0.44, "λ", fontsize=9, color=C_MUTE, ha="center")
        else:
            ax.plot([0.05, 0.95], [0.72, 0.72], color="#1f2933", lw=2.2)
            for (cx, cy) in P:
                ax.add_patch(Circle((cx, cy), r + 0.03, facecolor="none", edgecolor="#1f2933", lw=1.3,
                                    ls=(0, (3, 2)), zorder=5))
            ax.text(0.5, 0.28, "입자 둘레에 전위 루프 잔류\n→ 다음 전위는 더 힘들어짐(강화 누적)", fontsize=7.6,
                    color=C_AX, ha="center")
        ax.set_title(title, fontsize=10, color=C_AX, fontweight="bold")
        ax.set_xlim(0, 1); ax.set_ylim(0.1, 1.0); ax.set_aspect("equal"); ax.axis("off")
    fig.suptitle("Orowan 우회 — 전위가 뚫지 못하는 입자를 지나는 법 ($\\Delta\\tau \\propto 1/\\lambda$)", fontsize=11.5, color=C_AX, y=1.0)
    fig.subplots_adjust(left=0.02, right=0.98, top=0.8, bottom=0.03, wspace=0.08)
    save(fig, "orowan")


def fig_al_families():
    """알루미늄 계열 전용 — 시리즈별 σy 스펙트럼 바 + 강화방식 구분 (Figure Quality v2)."""
    fig, ax = plt.subplots(figsize=(8.8, 5.2))
    # (이름, σy MPa, 열처리형?, 주원소·강화)
    rows = [
        ("1100-O  (순Al 99%+)", 35, False, "전도·내식 — 가공경화만"),
        ("3003-H14  (+Mn)", 145, False, "일반 판재 — 가공경화"),
        ("5052-H32  (+Mg)", 195, False, "해양·용접 구조 — 고용+가공경화"),
        ("6061-T6  (+Mg·Si)", 276, True, "압출·범용 구조 — Mg₂Si 석출"),
        ("2024-T3  (+Cu)", 345, True, "항공 인장재 — Al₂CuMg 석출"),
        ("7075-T6  (+Zn·Mg·Cu)", 503, True, "항공 최고강도 — MgZn₂ 석출"),
    ]
    y = np.arange(len(rows))[::-1]
    for yi, (name, sy, ht, note) in zip(y, rows):
        col = C_M if ht else C_A
        ax.barh(yi, sy, height=0.55, color=col, alpha=0.75)
        ax.text(-12, yi, name, va="center", ha="right", fontsize=8.6, color=C_AX)
        if sy >= 160:
            ax.text(sy + 8, yi, f"{sy} MPa", va="center", fontsize=8.2, color=col)
            ax.text(sy / 2, yi, note, va="center", ha="center", fontsize=6.8, color="white")
        else:
            ax.text(sy + 8, yi, f"{sy} MPa — {note}", va="center", fontsize=7.6, color=col)
    ax.text(390, 5.32, "■ 열처리형(석출경화)", fontsize=8.6, color=C_M)
    ax.text(390, 4.86, "■ 비열처리형(가공·고용)", fontsize=8.6, color=C_A)
    ax.axvline(250, color=C_MUTE, lw=0.8, ls=":")
    ax.text(252, -0.62, "A36 구조강 σy(250)", fontsize=7.2, color=C_MUTE)
    ax.set_xlabel("항복강도 σy (MPa, 대표 temper)", fontsize=10, color=C_AX)
    ax.set_xlim(0, 585); ax.set_ylim(-0.8, 5.8)
    ax.set_yticks([]); ax.tick_params(labelsize=8, colors=C_AX)
    ax.spines[["top", "right", "left"]].set_visible(False)
    ax.set_title("알루미늄 합금 계열 — 시리즈·강화방식·강도 스펙트럼 (개략)", fontsize=11.5, color=C_AX, pad=8)
    fig.subplots_adjust(left=0.24, right=0.97, top=0.9, bottom=0.12)
    save(fig, "al-families")


def fig_ti_families():
    """티타늄 계열 전용 — α↔β 스펙트럼과 대표 합금 위치 (Figure Quality v2)."""
    fig, ax = plt.subplots(figsize=(9.0, 4.6))
    # 스펙트럼 밴드
    segs = [(0, 0.28, "#dfe9f4", "α (알파)"), (0.28, 0.42, "#e8e3ee", "near-α"),
            (0.42, 0.72, "#eadfe5", "α+β"), (0.72, 1.0, "#f3ddd0", "β (베타)")]
    for x0, x1, col, lab in segs:
        ax.add_patch(Rectangle((x0, 0.5), x1 - x0, 0.14, facecolor=col, edgecolor=C_AX, lw=1.1))
        ax.text((x0 + x1) / 2, 0.69, lab, fontsize=9.5, color=C_AX, ha="center", fontweight="bold")
    ax.annotate("", xy=(1.02, 0.57), xytext=(-0.02, 0.57), arrowprops=dict(arrowstyle="->", color=C_MUTE, lw=0.8))
    ax.text(0.0, 0.435, "β 안정화 원소(V·Mo·Cr) 증가 →", fontsize=7.6, color=C_MUTE)
    # 대표 합금 마커(위/아래 지그재그 콜아웃)
    alloys = [
        (0.10, "CP-Ti (Gr1~4)", "내식·용접성 최고 — 화학 플랜트·판형 열교환기", True),
        (0.34, "Ti-3Al-2.5V (Gr9)", "관·자전거 프레임 — 냉간가공 가능", False),
        (0.55, "Ti-6Al-4V (Gr5/23)", "시장의 절반 — 항공·의료·AM 표준", True),
        (0.85, "Ti-5553·Beta-C", "고강도 단조(σy 1200+)·랜딩기어 — 열처리로 조절", False),
    ]
    for x, name, note, up in alloys:
        ax.plot(x, 0.57, "o", color=C_M, ms=7, zorder=5)
        ty = 0.88 if up else 0.24
        ax.annotate(f"{name}\n{note}", xy=(x, 0.615 if up else 0.525), xytext=(x, ty),
                    fontsize=7.8, color=C_AX, ha="center", va="center",
                    arrowprops=dict(arrowstyle="->", color=C_AX, lw=0.8))
    # 특성 그래디언트 요약
    ax.text(0.02, 0.06, "← 용접성·내식·크리프(고온)", fontsize=8.2, color=C_A)
    ax.text(0.98, 0.06, "강도·경화능(열처리 반응) →", fontsize=8.2, color=C_M, ha="right")
    ax.set_xlim(-0.04, 1.04); ax.set_ylim(0, 1.0); ax.axis("off")
    ax.set_title("티타늄 합금 계열 — α↔β 스펙트럼 위의 지도 (개략)", fontsize=11.5, color=C_AX, pad=6)
    save(fig, "ti-families")


def fig_cast_iron_family():
    """주철 4계열 조직 — 회주철(편상흑연)·구상흑연·백주철(탄화물)·ADI(ausferrite). 전용 조직도."""
    fig, axes = plt.subplots(2, 2, figsize=(8.8, 7.4))
    rng = np.random.RandomState(21)
    # (1) 회주철 — 편상(flake) 흑연: 가늘고 구부러진 검은 조각들
    ax = axes[0, 0]
    ax.add_patch(Rectangle((0, 0), 1, 1, facecolor="#f2ede6", edgecolor=C_AX, lw=1.3))
    for _ in range(26):
        x0, y0 = rng.uniform(0.06, 0.94, 2)
        ang = rng.uniform(0, np.pi)
        ln = rng.uniform(0.08, 0.22)
        t = np.linspace(-ln / 2, ln / 2, 24)
        curv = rng.uniform(-2.5, 2.5)
        xs = x0 + t * np.cos(ang) - curv * t ** 2 * np.sin(ang)
        ys = y0 + t * np.sin(ang) + curv * t ** 2 * np.cos(ang)
        ax.plot(np.clip(xs, 0.02, 0.98), np.clip(ys, 0.02, 0.98), color="#1a1a1a", lw=2.4, solid_capstyle="round")
    ax.set_title("회주철 (gray iron)", fontsize=10, color=C_AX, fontweight="bold", pad=3)
    ax.text(0.5, -0.05, "편상 흑연 — 균열처럼 작용해 취약, 감쇠·절삭성 우수", ha="center", fontsize=8, color=C_MUTE, transform=ax.transAxes)
    # (2) 구상흑연주철 — 둥근 흑연 nodule
    ax = axes[0, 1]
    ax.add_patch(Rectangle((0, 0), 1, 1, facecolor="#f2ede6", edgecolor=C_AX, lw=1.3))
    for _ in range(13):
        x0, y0 = rng.uniform(0.1, 0.9, 2)
        ax.add_patch(Circle((x0, y0), rng.uniform(0.035, 0.06), facecolor="#1a1a1a", edgecolor="none"))
    ax.set_title("구상흑연주철 (ductile iron)", fontsize=10, color=C_AX, fontweight="bold", pad=3)
    ax.text(0.5, -0.05, "Mg 처리로 흑연이 구상 — 응력집중 해소, 연성 회복", ha="center", fontsize=8, color=C_MUTE, transform=ax.transAxes)
    # (3) 백주철 — 흑연 없음: 탄화물 기지(밝음) + 펄라이트 섬(어둠)
    ax = axes[1, 0]
    ax.add_patch(Rectangle((0, 0), 1, 1, facecolor="#f6f3ee", edgecolor=C_AX, lw=1.3))
    for _ in range(16):
        x0, y0 = rng.uniform(0.08, 0.92, 2)
        w0, h0 = rng.uniform(0.07, 0.16), rng.uniform(0.05, 0.1)
        blob = Polygon([(x0 + w0 * np.cos(a) * rng.uniform(0.7, 1.2), y0 + h0 * np.sin(a) * rng.uniform(0.7, 1.2))
                        for a in np.linspace(0, 2 * np.pi, 9)[:-1]],
                       facecolor="#4a4a4a", edgecolor="none", alpha=0.85)
        ax.add_patch(blob)
    ax.set_title("백주철 (white iron)", fontsize=10, color=C_AX, fontweight="bold", pad=3)
    ax.text(0.5, -0.05, "흑연 없음 — $\\mathrm{Fe_3C/M_7C_3}$ 탄화물 기지(밝음)+펄라이트(어둠), 내마모·취성", ha="center", fontsize=7.6, color=C_MUTE, transform=ax.transAxes)
    # (4) ADI — 구상 흑연 + ausferrite(침상 페라이트) 기지
    ax = axes[1, 1]
    ax.add_patch(Rectangle((0, 0), 1, 1, facecolor="#f2ede6", edgecolor=C_AX, lw=1.3))
    for _ in range(240):
        x0, y0 = rng.uniform(0.03, 0.97, 2)
        ang = rng.uniform(0, np.pi)
        ln = rng.uniform(0.025, 0.06)
        ax.plot([x0 - ln * np.cos(ang), x0 + ln * np.cos(ang)], [y0 - ln * np.sin(ang), y0 + ln * np.sin(ang)],
                color="#2f6f8f", lw=1.0, alpha=0.55)
    for _ in range(10):
        x0, y0 = rng.uniform(0.12, 0.88, 2)
        ax.add_patch(Circle((x0, y0), rng.uniform(0.035, 0.055), facecolor="#1a1a1a", edgecolor="#f2ede6", lw=1.2))
    ax.set_title("ADI (austempered ductile iron)", fontsize=10, color=C_AX, fontweight="bold", pad=3)
    ax.text(0.5, -0.05, "구상 흑연 + ausferrite(침상 페라이트+안정 γ) — 강급 강도", ha="center", fontsize=8, color=C_MUTE, transform=ax.transAxes)
    for ax in axes.ravel():
        ax.set_xlim(-0.01, 1.01); ax.set_ylim(-0.01, 1.01); ax.set_aspect("equal"); ax.axis("off")
    fig.suptitle("주철 가족 — 흑연·탄화물의 형태가 성질을 결정한다 (개략)", fontsize=11.5, color=C_AX, y=0.99)
    fig.subplots_adjust(left=0.02, right=0.98, top=0.9, bottom=0.05, wspace=0.10, hspace=0.24)
    save(fig, "cast-iron-family")


def fig_forming_processes():
    """소성가공 4공정 v2 — 결정립 변화·유동선·치수 주석 포함 (Figure Quality v2)."""
    from matplotlib.patches import Ellipse
    fig, axes = plt.subplots(2, 2, figsize=(9.6, 7.0))
    rng = np.random.RandomState(2)
    BIL = "#d98f4a"; DIE = "#8a96a3"
    # ── (1) Rolling — 입측 등축립 → 출측 연신립 + 회전·t0/t1 ──
    ax = axes[0, 0]
    ax.add_patch(Rectangle((0.03, 0.42), 0.44, 0.2, facecolor="#d9dde2", edgecolor=C_AX, lw=1.2))   # 입측(두꺼움)
    ax.add_patch(Rectangle((0.53, 0.475), 0.44, 0.11, facecolor="#c9ccd2", edgecolor=C_AX, lw=1.2))  # 출측(얇음)
    ax.add_patch(Polygon([(0.47, 0.42), (0.53, 0.475), (0.53, 0.585), (0.47, 0.62)], facecolor="#d1d5da", edgecolor=C_AX, lw=1.0))
    # 결정립: 입측 등축 원 → 출측 납작 타원
    for _ in range(12):
        ax.add_patch(Circle((rng.uniform(0.06, 0.42), rng.uniform(0.455, 0.585)), 0.017, facecolor="none", edgecolor="#5a6572", lw=0.7))
    for _ in range(12):
        ax.add_patch(Ellipse((rng.uniform(0.57, 0.94), rng.uniform(0.505, 0.555)), 0.075, 0.014, facecolor="none", edgecolor="#5a6572", lw=0.7))
    # 롤 + 회전 화살표 (롤이 출측 판을 정확히 무는 위치)
    ax.add_patch(Circle((0.5, 0.74), 0.155, facecolor=DIE, edgecolor=C_AX, lw=1.5))
    ax.add_patch(Circle((0.5, 0.32), 0.155, facecolor=DIE, edgecolor=C_AX, lw=1.5))
    ax.add_patch(Circle((0.5, 0.74), 0.02, facecolor=C_AX)); ax.add_patch(Circle((0.5, 0.32), 0.02, facecolor=C_AX))
    for (cy, s) in [(0.74, 1), (0.32, -1)]:
        ax.annotate("", xy=(0.585, cy + 0.09 * s), xytext=(0.415, cy + 0.09 * s),
                    arrowprops=dict(arrowstyle="->", color="#222", lw=1.3, connectionstyle=f"arc3,rad={-0.6 * s}"))
    ax.annotate("", xy=(0.99, 0.53), xytext=(0.9, 0.53), arrowprops=dict(arrowstyle="-|>", color=C_A, lw=2))
    # 치수 주석 t0 → t1
    ax.annotate("", xy=(0.055, 0.42), xytext=(0.055, 0.62), arrowprops=dict(arrowstyle="<->", color=C_M, lw=0.9))
    ax.text(0.075, 0.665, "$t_0$", fontsize=9, color=C_M)
    ax.annotate("", xy=(0.945, 0.475), xytext=(0.945, 0.585), arrowprops=dict(arrowstyle="<->", color=C_M, lw=0.9))
    ax.text(0.9, 0.63, "$t_1$", fontsize=9, color=C_M)
    ax.text(0.5, 0.045, "등축립 → 압연 방향 연신립 (이방성 발생) · 열간은 재결정", ha="center", fontsize=7.8, color=C_MUTE)
    ax.set_title("압연 (Rolling)", fontsize=10.5, color=C_AX, fontweight="bold")
    # ── (2) Forging — 형단조 곡면 다이·플래시·grain flow ──
    ax = axes[0, 1]
    ax.add_patch(Polygon([(0.18, 0.88), (0.82, 0.88), (0.82, 0.66), (0.68, 0.66), (0.6, 0.58), (0.4, 0.58), (0.32, 0.66), (0.18, 0.66)],
                         facecolor=DIE, edgecolor=C_AX, lw=1.4))  # 상형(형상 파임)
    ax.add_patch(Polygon([(0.18, 0.1), (0.82, 0.1), (0.82, 0.32), (0.68, 0.32), (0.6, 0.4), (0.4, 0.4), (0.32, 0.32), (0.18, 0.32)],
                         facecolor=DIE, edgecolor=C_AX, lw=1.4))  # 하형
    ax.add_patch(Polygon([(0.32, 0.34), (0.4, 0.42), (0.6, 0.42), (0.68, 0.34), (0.78, 0.49), (0.68, 0.64),
                          (0.6, 0.56), (0.4, 0.56), (0.32, 0.64), (0.22, 0.49)],
                         facecolor=BIL, edgecolor=C_M, lw=1.3))  # 성형 소재
    # 플래시(분할면으로 삐져나온 잔탕)
    ax.add_patch(Rectangle((0.13, 0.465), 0.1, 0.05, facecolor=BIL, edgecolor=C_M, lw=0.9))
    ax.add_patch(Rectangle((0.77, 0.465), 0.1, 0.05, facecolor=BIL, edgecolor=C_M, lw=0.9))
    ax.annotate("플래시(flash)", xy=(0.875, 0.462), xytext=(1.01, 0.365), fontsize=7.6, color=C_M, ha="right",
                arrowprops=dict(arrowstyle="->", color=C_M, lw=0.8))
    # grain flow — 형상을 따라 흐르는 유동선
    tt = np.linspace(-1, 1, 60)
    for off in [-0.055, -0.02, 0.02, 0.055]:
        xs = 0.5 + tt * 0.21
        ys = 0.49 + off + 0.075 * np.sign(off) * (1 - tt ** 2) * (abs(off) / 0.055)
        ax.plot(xs, ys, color="#8a4a2a", lw=0.9, alpha=0.85)
    ax.annotate("", xy=(0.5, 0.9), xytext=(0.5, 1.0), arrowprops=dict(arrowstyle="-|>", color=C_M, lw=2.6))
    ax.text(0.56, 0.95, "타격/가압", fontsize=8.2, color=C_M)
    ax.text(0.5, 0.02, "", ha="center", fontsize=1)
    ax.text(0.42, 0.02, "grain flow 가 형상을 따라 이어짐 → 피로에 강함", ha="center", fontsize=7.8, color=C_MUTE)
    ax.set_title("단조 (Forging)", fontsize=10.5, color=C_AX, fontweight="bold")
    # ── (3) Extrusion — 램·수렴 유동선·L형 단면 출력 ──
    ax = axes[1, 0]
    ax.add_patch(Rectangle((0.04, 0.3), 0.56, 0.4, facecolor="none", edgecolor=C_AX, lw=2))
    ax.add_patch(Rectangle((0.05, 0.32), 0.07, 0.36, facecolor="#5a6572", edgecolor=C_AX, lw=1.0))  # 램+패드
    ax.add_patch(Rectangle((0.12, 0.33), 0.47, 0.34, facecolor=BIL, edgecolor="none"))               # 빌릿
    ax.add_patch(Polygon([(0.59, 0.3), (0.59, 0.7), (0.72, 0.57), (0.72, 0.43)], facecolor=DIE, edgecolor=C_AX, lw=1.4))
    ax.add_patch(Rectangle((0.72, 0.455), 0.26, 0.09, facecolor=BIL, edgecolor=C_M, lw=1.0))         # 압출재
    # 수렴 유동선
    for y0 in [0.38, 0.45, 0.55, 0.62]:
        xs = np.linspace(0.15, 0.7, 40)
        ys = y0 + (0.5 - y0) * ((xs - 0.15) / 0.55) ** 2.2
        ax.plot(xs, ys, color="#8a4a2a", lw=0.85, alpha=0.85)
    ax.annotate("", xy=(0.05, 0.5), xytext=(-0.04, 0.5), arrowprops=dict(arrowstyle="-|>", color=C_M, lw=2.4))
    ax.text(0.06, 0.745, "램(ram) — 가압 ~수백 MPa", fontsize=7.4, color=C_M)
    ax.annotate("", xy=(1.0, 0.5), xytext=(0.93, 0.5), arrowprops=dict(arrowstyle="-|>", color=C_A, lw=1.8))
    # 출력 단면 예시(L형 프로파일)
    ax.add_patch(Polygon([(0.8, 0.13), (0.97, 0.13), (0.97, 0.19), (0.87, 0.19), (0.87, 0.33), (0.8, 0.33)],
                         facecolor=BIL, edgecolor=C_M, lw=1.0))
    ax.text(0.885, 0.055, "복잡 단면 가능", fontsize=7.4, color=C_MUTE, ha="center")
    ax.text(0.34, 0.16, "유동선이 다이로 수렴 —\n압출비 10~100 (Al 400~500 °C)", fontsize=7.6, color=C_MUTE, ha="center")
    ax.set_title("압출 (Extrusion)", fontsize=10.5, color=C_AX, fontweight="bold")
    # ── (4) Drawing — 다이 반단면·각도·d0→d1·인발력 ──
    ax = axes[1, 1]
    ax.add_patch(Polygon([(0.34, 0.86), (0.58, 0.63), (0.58, 0.555), (0.34, 0.555)], facecolor=DIE, edgecolor=C_AX, lw=1.3))
    ax.add_patch(Polygon([(0.34, 0.14), (0.58, 0.37), (0.58, 0.445), (0.34, 0.445)], facecolor=DIE, edgecolor=C_AX, lw=1.3))
    ax.add_patch(Rectangle((0.02, 0.4), 0.34, 0.2, facecolor=BIL, edgecolor="none"))                 # 굵은 입측 d0
    ax.add_patch(Polygon([(0.36, 0.4), (0.58, 0.455), (0.58, 0.545), (0.36, 0.6)], facecolor=BIL, edgecolor="none"))
    ax.add_patch(Rectangle((0.58, 0.455), 0.4, 0.09, facecolor=BIL, edgecolor=C_M, lw=1.0))          # 가는 출측 d1
    # 다이 각도 α
    ax.plot([0.34, 0.62], [0.5, 0.5], color=C_AX, lw=0.6, ls=":")
    ax.annotate("반각 $\\alpha \\approx$ 6~10°", xy=(0.47, 0.55), xytext=(0.36, 0.73), fontsize=7.6, color=C_AX,
                arrowprops=dict(arrowstyle="->", color=C_AX, lw=0.8))
    # 치수
    ax.annotate("", xy=(0.05, 0.4), xytext=(0.05, 0.6), arrowprops=dict(arrowstyle="<->", color=C_M, lw=0.9))
    ax.text(0.075, 0.65, "$d_0$", fontsize=9, color=C_M)
    ax.annotate("", xy=(0.93, 0.455), xytext=(0.93, 0.545), arrowprops=dict(arrowstyle="<->", color=C_M, lw=0.9))
    ax.text(0.885, 0.6, "$d_1$", fontsize=9, color=C_M)
    ax.annotate("", xy=(1.0, 0.5), xytext=(0.955, 0.5), arrowprops=dict(arrowstyle="-|>", color=C_M, lw=2.2))
    ax.text(0.975, 0.41, "F", fontsize=9.5, color=C_M, fontweight="bold", ha="center")
    ax.text(0.2, 0.335, "윤활 필수", fontsize=7.4, color=C_MUTE, ha="center")
    ax.text(0.5, 0.06, "패스당 단면감소 20~45% · 가공경화 누적 → 중간 Annealing", ha="center", fontsize=7.8, color=C_MUTE)
    ax.set_title("인발 (Drawing)", fontsize=10.5, color=C_AX, fontweight="bold")
    for ax in axes.ravel():
        ax.set_xlim(-0.06, 1.02); ax.set_ylim(0, 1.02); ax.set_aspect("equal"); ax.axis("off")
    fig.suptitle("소성가공 4대 공정 (개략) — 힘·유동·조직 변화", fontsize=11.5, color=C_AX, y=0.99)
    fig.subplots_adjust(left=0.02, right=0.98, top=0.92, bottom=0.02, wspace=0.06, hspace=0.14)
    save(fig, "forming-processes")


def fig_casting_process():
    """주조 v2 — 사형 단면(레이들·코어·수축관) + 응고 조직 인셋 (Figure Quality v2)."""
    fig, ax = plt.subplots(figsize=(9.6, 5.4))
    rng = np.random.RandomState(6)
    # ── 사형(모래) 본체 + 모래 텍스처(stipple) ──
    ax.add_patch(Rectangle((0.5, 0.4), 9, 4.2, facecolor="#d8cdb8", edgecolor=C_AX, lw=1.5))
    sx = rng.uniform(0.6, 9.4, 950); sy = rng.uniform(0.5, 4.5, 950)
    ax.scatter(sx, sy, s=1.1, c="#b9ab90", alpha=0.6, zorder=1)
    ax.plot([0.5, 9.5], [2.5, 2.5], color=C_AX, lw=1.0, ls=":", zorder=3)  # 분할면(parting line)
    ax.text(9.42, 2.62, "분할면", fontsize=7.2, color=C_AX, ha="right", zorder=6)
    ax.text(9.42, 4.38, "상형(cope)", fontsize=7.5, color="#6b5d43", ha="right", zorder=6)
    ax.text(0.62, 0.5, "하형(drag)", fontsize=7.5, color="#6b5d43", zorder=6)
    # ── 쇳물 시스템 (온도 그라데이션: 탕구 뜨거움 → 말단 식음) ──
    HOT, MID = "#f2903a", "#e8a34e"
    ax.add_patch(Polygon([(1.7, 4.6), (2.5, 4.6), (2.25, 3.9), (1.95, 3.9)], facecolor=HOT, edgecolor=C_M, lw=1.2, zorder=4))
    ax.add_patch(Rectangle((1.95, 1.4), 0.3, 2.5, facecolor=HOT, edgecolor=C_M, lw=1.2, zorder=4))
    ax.add_patch(Rectangle((2.25, 1.4), 0.95, 0.55, facecolor=MID, edgecolor=C_M, lw=1.2, zorder=4))  # 러너
    ax.add_patch(Rectangle((3.2, 1.4), 3.6, 1.0, facecolor=MID, edgecolor=C_M, lw=1.4, zorder=4))     # 제품
    # 코어(모래 심) — 제품 속 구멍
    ax.add_patch(Circle((4.6, 1.9), 0.32, facecolor="#cdbfa2", edgecolor="#6b5d43", lw=1.2, zorder=5))
    ax.annotate("코어(core) — 구멍·중공부", xy=(4.6, 2.22), xytext=(3.15, 3.35), fontsize=7.8, color="#6b5d43", zorder=6,
                arrowprops=dict(arrowstyle="->", color="#6b5d43", lw=0.9))
    # 라이저 + 수축관(shrinkage pipe — 라이저가 수축을 흡수한 증거)
    ax.add_patch(Rectangle((5.7, 2.4), 0.7, 1.8, facecolor=MID, edgecolor=C_M, lw=1.2, zorder=4))
    ax.add_patch(Polygon([(5.82, 4.2), (6.28, 4.2), (6.05, 3.55)], facecolor="#d8cdb8", edgecolor=C_M, lw=1.0, zorder=5))
    ax.annotate("수축관(pipe) —\n라이저가 수축을 대신 흡수", xy=(6.05, 3.85), xytext=(7.15, 4.0), fontsize=7.8, color=C_M, zorder=6,
                va="center", arrowprops=dict(arrowstyle="->", color=C_M, lw=0.9))
    # 레이들(주입)
    ax.add_patch(Polygon([(0.85, 5.25), (1.75, 5.25), (1.55, 4.85), (1.05, 4.85)], facecolor="#8a96a3", edgecolor=C_AX, lw=1.2, zorder=6))
    ax.plot([1.62, 2.02], [4.92, 4.62], color=HOT, lw=3.0, zorder=6, solid_capstyle="round")
    ax.text(0.72, 5.42, "레이들 — 쇳물 주입 (주철 ~1400 °C · 주강 ~1600 °C)", fontsize=7.8, color=C_M, zorder=6)
    # 콜아웃
    ax.annotate("탕구(sprue)", xy=(2.1, 3.4), xytext=(0.62, 3.4), fontsize=8.2, color=C_AX, zorder=6,
                arrowprops=dict(arrowstyle="->", color=C_AX, lw=0.9))
    ax.annotate("러너(runner)", xy=(2.7, 1.65), xytext=(0.62, 1.0), fontsize=7.8, color=C_AX, zorder=6,
                arrowprops=dict(arrowstyle="->", color=C_AX, lw=0.9))
    ax.annotate("제품 캐비티", xy=(5.6, 1.55), xytext=(5.3, 0.62), fontsize=8.4, color=C_M, zorder=6,
                arrowprops=dict(arrowstyle="->", color=C_M, lw=1.0))
    ax.annotate("라이저(압탕) —\n마지막에 응고하도록 설계", xy=(6.4, 3.1), xytext=(6.9, 2.85), fontsize=7.8, color=C_AX, zorder=6,
                arrowprops=dict(arrowstyle="->", color=C_AX, lw=0.9))
    # ── 인셋: 응고 조직 (주형벽→중심: 칠층·주상정·등축정) ──
    ix, iy, iw, ih = 7.2, 0.5, 2.2, 1.35
    ax.add_patch(Rectangle((ix, iy), iw, ih, facecolor="white", edgecolor=C_AX, lw=1.2, zorder=7))
    ax.add_patch(Rectangle((ix, iy), 0.18, ih, facecolor="#9aa4ae", edgecolor="none", zorder=8))  # 주형벽
    # 칠층(미세 등축)
    for _ in range(40):
        ax.add_patch(Circle((rng.uniform(ix + 0.2, ix + 0.42), rng.uniform(iy + 0.06, iy + ih - 0.06)),
                            0.018, facecolor="#c9ccd2", edgecolor=C_AX, lw=0.3, zorder=8))
    # 주상정(길쭉)
    for k in range(5):
        y0 = iy + 0.12 + k * (ih - 0.24) / 4
        ax.add_patch(Polygon([(ix + 0.44, y0 - 0.07), (ix + 1.25, y0 - 0.045), (ix + 1.25, y0 + 0.045), (ix + 0.44, y0 + 0.07)],
                             facecolor="#dfe3e8", edgecolor=C_AX, lw=0.5, zorder=8))
    # 중심 등축정
    for _ in range(16):
        ax.add_patch(Circle((rng.uniform(ix + 1.3, ix + iw - 0.08), rng.uniform(iy + 0.1, iy + ih - 0.1)),
                            rng.uniform(0.035, 0.06), facecolor="#c9ccd2", edgecolor=C_AX, lw=0.4, zorder=8))
    ax.text(ix + iw / 2, iy + ih + 0.08, "응고 조직: 칠층→주상정→등축정", fontsize=6.8, color=C_AX, ha="center", zorder=8)
    ax.annotate("", xy=(ix - 0.05, iy + ih * 0.6), xytext=(6.6, 1.75), zorder=7,
                arrowprops=dict(arrowstyle="->", color=C_AX, lw=0.8, ls=":"))
    ax.set_xlim(0, 10.2); ax.set_ylim(0.1, 5.75); ax.set_aspect("equal"); ax.axis("off")
    ax.set_title("사형 주조 단면 (개략) — 쇳물의 길과 응고의 설계", fontsize=11.5, color=C_AX, pad=6)
    save(fig, "casting-process")


def fig_sintering_stages():
    """소결 3단계 v2 — 크기분포 분말·실제 neck 필렛·수축 표시 + 밀도-시간 인셋 (Figure Quality v2)."""
    fig = plt.figure(figsize=(10.2, 4.6))
    gs = fig.add_gridspec(1, 4, width_ratios=[1, 1, 1, 0.85], wspace=0.32)
    axes = [fig.add_subplot(gs[0, i]) for i in range(3)]
    axc = fig.add_subplot(gs[0, 3])
    rng = np.random.RandomState(3)
    # 크기 분포 있는 분말(현실적) — 중심·반경
    P = [(0.30, 0.66, 0.15), (0.63, 0.73, 0.12), (0.48, 0.42, 0.16), (0.79, 0.44, 0.115),
         (0.24, 0.33, 0.115), (0.71, 0.16, 0.13), (0.41, 0.13, 0.10), (0.85, 0.72, 0.08)]
    # ① 분말 충전 (점 접촉)
    ax = axes[0]
    for (cx, cy, r) in P:
        ax.add_patch(Circle((cx, cy), r, facecolor="#cdd1d7", edgecolor=C_AX, lw=1.2))
        ax.add_patch(Circle((cx - r * 0.3, cy + r * 0.3), r * 0.35, facecolor="white", alpha=0.35, edgecolor="none"))  # 하이라이트(입체감)
    ax.text(0.5, -0.075, "① 점 접촉 — 상대밀도 ~60%", ha="center", fontsize=8.2, color=C_MUTE, transform=ax.transAxes)
    ax.set_title("분말 충전", fontsize=10, color=C_AX, fontweight="bold")
    # ② 목 성장 (실제 필렛: 접점 양쪽 오목 필렛 원)
    ax = axes[1]
    for (cx, cy, r) in P:
        ax.add_patch(Circle((cx, cy), r * 1.04, facecolor="#cdd1d7", edgecolor=C_AX, lw=1.2))
    for i in range(len(P)):
        for j in range(i + 1, len(P)):
            a = np.array(P[i][:2]); b = np.array(P[j][:2]); ra, rb = P[i][2], P[j][2]
            d = np.linalg.norm(b - a)
            if d < (ra + rb) * 1.18:
                u = (b - a) / d; perp = np.array([-u[1], u[0]])
                w = min(ra, rb) * 0.62
                # neck 몸통
                ax.add_patch(Polygon([a + perp * w, b + perp * w, b - perp * w, a - perp * w],
                                     facecolor="#cdd1d7", edgecolor="none", zorder=2))
                # 오목 필렛(작은 흰 원으로 표면장력 곡률 표현)
                mid = (a + b) / 2
                for s in (1, -1):
                    ax.add_patch(Circle(mid + perp * (w + 0.028) * s, 0.03, facecolor="white", edgecolor=C_AX, lw=0.7, zorder=3))
    ax.annotate("목(neck)", xy=(0.47, 0.56), xytext=(0.06, 0.9), fontsize=7.8, color=C_M,
                arrowprops=dict(arrowstyle="->", color=C_M, lw=0.9))
    ax.text(0.5, -0.075, "② 확산으로 목 성장 — 수축 시작", ha="center", fontsize=8.0, color=C_MUTE, transform=ax.transAxes)
    ax.set_title("목(neck) 성장 (융점의 0.7~0.9배)", fontsize=10, color=C_AX, fontweight="bold")
    # ③ 치밀화 — 다각립 + 삼중점 기공 + 수축 화살표
    ax = axes[2]
    grains = _poly_grains(ax, n=9, bbox=(0.1, 0.06, 0.8, 0.8), color="#cdd1d7", lw=1.2, seed=77)
    for (cx, cy) in [(0.38, 0.5), (0.64, 0.32), (0.56, 0.66), (0.3, 0.26)]:
        ax.add_patch(Circle((cx, cy), 0.02, facecolor="white", edgecolor=C_AX, lw=0.8, zorder=5))
    for (x, y, dx0, dy0) in [(0.5, 0.95, 0, -1), (0.5, 0.0, 0, 1), (0.02, 0.46, 1, 0), (0.98, 0.46, -1, 0)]:
        ax.annotate("", xy=(x + 0.055 * dx0, y + 0.055 * dy0), xytext=(x, y),
                    arrowprops=dict(arrowstyle="-|>", color=C_A, lw=1.4))
    ax.text(0.5, -0.075, "③ 결정립+잔류기공 — 상대밀도 92~98%", ha="center", fontsize=8.0, color=C_MUTE, transform=ax.transAxes)
    ax.set_title("치밀화 (수축)", fontsize=10, color=C_AX, fontweight="bold")
    for ax in axes:
        ax.set_xlim(0, 1); ax.set_ylim(-0.02, 0.95); ax.set_aspect("equal"); ax.axis("off")
    # ── 인셋: 상대밀도-시간 곡선 (3단계 매핑) ──
    t = np.linspace(0, 10, 200)
    rho = 60 + 38 * (1 - np.exp(-t / 2.6)) ** 1.4
    axc.plot(t, rho, color=C_A, lw=2.2)
    axc.axhline(100, color=C_MUTE, lw=0.8, ls=":")
    axc.text(9.8, 100.8, "100%", fontsize=7, color=C_MUTE, ha="right")
    for x0, x1, lab in [(0, 1.2, "①"), (1.2, 5.0, "②"), (5.0, 10, "③")]:
        axc.axvspan(x0, x1, color=C_MUTE, alpha=0.06)
        axc.text((x0 + x1) / 2, 63, lab, fontsize=9, color=C_AX, ha="center")
    axc.set_xlabel("소결 시간 →", fontsize=8.5, color=C_AX)
    axc.set_ylabel("상대밀도 (%)", fontsize=7.5, color=C_AX, labelpad=1)
    axc.set_xlim(0, 10); axc.set_ylim(55, 104)
    axc.set_xticks([]); axc.tick_params(labelsize=7, colors=C_AX)
    axc.spines[["top", "right"]].set_visible(False)
    axc.set_title("치밀화 곡선", fontsize=9, color=C_AX)
    fig.suptitle("소결(sintering) — 녹이지 않고 확산으로 붙인다 (개략)", fontsize=11.5, color=C_AX, y=1.0)
    fig.subplots_adjust(left=0.02, right=0.98, top=0.82, bottom=0.14)
    save(fig, "sintering-stages")


def fig_stress_concentration_kt():
    """응력집중 — 구멍 주변 힘 흐름선과 국부 응력 피크 (Kt≈3)."""
    fig, ax = plt.subplots(figsize=(7.6, 4.6))
    # 판 + 중앙 구멍
    ax.add_patch(Rectangle((0.6, 0.5), 5.4, 3.6, facecolor="#eef1f4", edgecolor=C_AX, lw=1.4))
    hole = Circle((3.3, 2.3), 0.55, facecolor="white", edgecolor=C_M, lw=1.8)
    ax.add_patch(hole)
    # 힘 흐름선(streamlines) — 구멍을 피해 휘어짐 (중앙선 없음·구멍 비관통)
    yy0 = np.linspace(0.85, 3.75, 8)
    xx = np.linspace(0.65, 5.95, 160)
    for y0 in yy0:
        dy = y0 - 2.3
        ys = 2.3 + dy * (1 + 0.35 / ((xx - 3.3) ** 2 + dy ** 2 + 0.1))
        ys = np.clip(ys, 0.55, 4.05)
        ax.plot(xx, ys, color=C_A, lw=1.0, alpha=0.75)
    # 인장 화살표(양끝)
    for x, s in [(0.45, -1), (6.15, 1)]:
        for y in [1.2, 2.3, 3.4]:
            ax.annotate("", xy=(x + 0.38 * s, y), xytext=(x, y), arrowprops=dict(arrowstyle="-|>", color=C_AX, lw=1.6))
    ax.text(6.3, 0.62, "σ (원격응력)", fontsize=9, color=C_AX, ha="left")
    # 오른쪽: 구멍 단면의 응력 분포 곡선
    ybar = np.linspace(2.85, 4.05, 80)
    dist = (ybar - 2.85) / 1.2
    sigma = 1 + 2 / (1 + 12 * dist ** 1.6)
    ax.plot(7.0 + sigma * 0.55, ybar, color=C_M, lw=2.0)
    ax.plot([7.0, 7.0], [2.85, 4.15], color=C_AX, lw=0.9)
    ax.plot([7.55, 7.55], [2.85, 4.15], color=C_MUTE, lw=0.8, ls=":")
    ax.text(7.55, 4.25, "σ (평균)", fontsize=7.8, color=C_MUTE, ha="center")
    ax.text(8.75, 2.95, "3σ !", fontsize=10, color=C_M, fontweight="bold")
    ax.annotate("구멍 가장자리에서 응력이\n3배로 집중 ($K_t \\approx 3$)", xy=(8.62, 2.9), xytext=(7.0, 1.3), fontsize=8.6, color=C_M,
                arrowprops=dict(arrowstyle="->", color=C_M, lw=1.0))
    ax.set_xlim(0, 9.6); ax.set_ylim(0.2, 4.6); ax.set_aspect("equal"); ax.axis("off")
    ax.set_title("응력집중 (stress concentration) — 힘의 흐름이 구멍을 비켜가며 몰린다", fontsize=11, color=C_AX, pad=6)
    save(fig, "stress-concentration-kt")


def fig_hardness_tests():
    """경도시험 3종 v2 — 단면+압흔 평면도+하중·식·적용범위 (Figure Quality v2)."""
    fig, axes = plt.subplots(1, 3, figsize=(10.2, 4.6))
    for ax in axes:
        ax.add_patch(Rectangle((0.05, 0.16), 0.9, 0.34, facecolor="#d5d9de", edgecolor=C_AX, lw=1.3))  # 시편
    # ── Brinell ──
    ax = axes[0]
    ax.add_patch(Circle((0.5, 0.66), 0.15, facecolor="#8a96a3", edgecolor=C_AX, lw=1.4))
    ax.text(0.5, 0.66, "Ø10", fontsize=7.5, color="white", ha="center", va="center")
    ax.add_patch(Polygon([(0.36, 0.5), (0.64, 0.5), (0.5, 0.435)], facecolor="white", edgecolor=C_AX, lw=1.0))
    ax.annotate("", xy=(0.5, 0.84), xytext=(0.5, 0.97), arrowprops=dict(arrowstyle="-|>", color=C_M, lw=2))
    ax.text(0.56, 0.915, "3000 kgf", fontsize=7.6, color=C_M)
    # 평면도 인셋: 원형 압흔 + d
    ax.add_patch(Circle((0.24, 0.315), 0.075, facecolor="white", edgecolor=C_AX, lw=1.1))
    ax.annotate("", xy=(0.165, 0.315), xytext=(0.315, 0.315), arrowprops=dict(arrowstyle="<->", color=C_M, lw=0.8))
    ax.text(0.24, 0.175, "압흔 d 측정", fontsize=7.2, color=C_M, ha="center")
    ax.text(0.68, 0.32, "$HB=\\frac{2F}{\\pi D(D-\\sqrt{D^2-d^2})}$", fontsize=8.5, color=C_AX, ha="center")
    ax.text(0.5, 0.06, "범위 ~650 HB · 큰 압흔 = 거친 조직 평균(주물·모재)", ha="center", fontsize=7.4, color=C_MUTE)
    ax.set_title("Brinell (HB) — 구 압입", fontsize=10, color=C_AX, fontweight="bold")
    # ── Vickers ──
    ax = axes[1]
    ax.add_patch(Polygon([(0.4, 0.8), (0.6, 0.8), (0.5, 0.5)], facecolor="#8a96a3", edgecolor=C_AX, lw=1.4))
    ax.text(0.5, 0.86, "136°", fontsize=7.4, color=C_AX, ha="center")
    ax.add_patch(Polygon([(0.455, 0.5), (0.5, 0.525), (0.545, 0.5), (0.5, 0.45)], facecolor="white", edgecolor=C_AX, lw=1.0))
    ax.annotate("", xy=(0.5, 0.88), xytext=(0.5, 0.97), arrowprops=dict(arrowstyle="-|>", color=C_M, lw=2))
    ax.text(0.56, 0.93, "1~120 kgf", fontsize=7.6, color=C_M)
    # 평면도: 마름모 압흔 + 대각선
    dx, dy0 = 0.24, 0.315
    ax.add_patch(Polygon([(dx, dy0 + 0.08), (dx + 0.08, dy0), (dx, dy0 - 0.08), (dx - 0.08, dy0)],
                         facecolor="white", edgecolor=C_AX, lw=1.1))
    ax.plot([dx - 0.08, dx + 0.08], [dy0, dy0], color=C_M, lw=0.7, ls=":")
    ax.plot([dx, dx], [dy0 - 0.08, dy0 + 0.08], color=C_M, lw=0.7, ls=":")
    ax.text(dx, 0.175, "대각선 $d_1{\\cdot}d_2$", fontsize=7.2, color=C_M, ha="center")
    ax.text(0.68, 0.37, "$HV=1.854\\,F/d^2$", fontsize=8.5, color=C_AX, ha="center")
    ax.text(0.5, 0.06, "전 경도역 한 척도 · 미세 압흔 = 얇은 층·상(相)별 측정", ha="center", fontsize=7.4, color=C_MUTE)
    ax.set_title("Vickers (HV) — 다이아몬드 피라미드", fontsize=10, color=C_AX, fontweight="bold")
    # ── Rockwell ──
    ax = axes[2]
    ax.add_patch(Polygon([(0.43, 0.8), (0.57, 0.8), (0.5, 0.5)], facecolor="#8a96a3", edgecolor=C_AX, lw=1.4))
    ax.text(0.61, 0.72, "120°\n다이아몬드 콘", fontsize=7.0, color=C_AX)
    ax.annotate("", xy=(0.5, 0.88), xytext=(0.5, 0.97), arrowprops=dict(arrowstyle="-|>", color=C_M, lw=2))
    ax.text(0.56, 0.93, "150 kgf (HRC)", fontsize=7.6, color=C_M)
    # 깊이 직독: 기준선-압입 깊이 t
    ax.plot([0.35, 0.65], [0.5, 0.5], color=C_AX, lw=0.8, ls=":")
    ax.plot([0.44, 0.56], [0.44, 0.44], color=C_M, lw=1.2)
    ax.annotate("", xy=(0.68, 0.5), xytext=(0.68, 0.44), arrowprops=dict(arrowstyle="<->", color=C_M, lw=0.9))
    ax.annotate("깊이 t 직독\n(다이얼/디지털)", xy=(0.68, 0.44), xytext=(0.6, 0.23), fontsize=7.2, color=C_M,
                arrowprops=dict(arrowstyle="->", color=C_M, lw=0.7))
    ax.text(0.24, 0.315, "HRC 20~70\nHRB(연질재)\nHRA(초경)", fontsize=7.2, color=C_AX, ha="center")
    ax.text(0.5, 0.06, "수 초 측정 = 현장·열처리 전수검사 표준", ha="center", fontsize=7.4, color=C_MUTE)
    ax.set_title("Rockwell (HRC 등) — 깊이 직독", fontsize=10, color=C_AX, fontweight="bold")
    for ax in axes:
        ax.set_xlim(0, 1); ax.set_ylim(0, 1.02); ax.set_aspect("equal"); ax.axis("off")
    fig.suptitle("경도시험 3종 (개략) — 압입자·하중·측정량·적용 범위", fontsize=11.5, color=C_AX, y=1.0)
    # 하단 공통: 환산 감각 바
    fig.text(0.5, 0.015, "환산 감각(강): 60 HRC $\\approx$ 700 HV · 40 HRC $\\approx$ 390 HV $\\approx$ 370 HB · 200 HB $\\approx$ 210 HV — 정밀 환산은 ASTM E140",
             ha="center", fontsize=7.8, color=C_AX)
    fig.subplots_adjust(left=0.02, right=0.98, top=0.84, bottom=0.1, wspace=0.08)
    save(fig, "hardness-tests")


def fig_hip_densification():
    """HIP v2 — 장비 단면(압력용기·히터·부품) + 조직 전/후 + 조건·밀도 수치 (Figure Quality v2)."""
    fig = plt.figure(figsize=(10.2, 4.8))
    gs = fig.add_gridspec(1, 3, width_ratios=[1.0, 1, 1], wspace=0.12)
    axv = fig.add_subplot(gs[0, 0])
    ax1 = fig.add_subplot(gs[0, 1])
    ax2 = fig.add_subplot(gs[0, 2])
    rng = np.random.RandomState(8)
    # ── (좌) HIP 장비 단면 ──
    axv.add_patch(Rectangle((0.18, 0.06), 0.64, 0.88, facecolor="#aeb6bf", edgecolor=C_AX, lw=2.2))   # 압력용기(후육)
    axv.add_patch(Rectangle((0.26, 0.13), 0.48, 0.74, facecolor="#e8ebee", edgecolor=C_AX, lw=1.0))    # 내부(로)
    for y in np.linspace(0.18, 0.82, 8):                                                               # 히터 코일
        axv.add_patch(Circle((0.30, y), 0.017, facecolor=C_M, edgecolor="none"))
        axv.add_patch(Circle((0.70, y), 0.017, facecolor=C_M, edgecolor="none"))
    axv.add_patch(Polygon([(0.42, 0.32), (0.58, 0.32), (0.61, 0.5), (0.55, 0.66), (0.45, 0.66), (0.39, 0.5)],
                          facecolor="#c9a05a", edgecolor="#7a5f2a", lw=1.3))                            # 부품
    # Ar 가압 화살표(부품 향해 사방)
    for (x, y, dx0, dy0) in [(0.5, 0.8, 0, -1), (0.5, 0.2, 0, 1), (0.335, 0.5, 1, 0), (0.665, 0.5, -1, 0)]:
        axv.annotate("", xy=(x + 0.07 * dx0, y + 0.07 * dy0), xytext=(x, y),
                     arrowprops=dict(arrowstyle="-|>", color=C_A, lw=1.5))
    axv.annotate("가스 주입구 (Ar)", xy=(0.5, 0.945), xytext=(0.5, 1.04), fontsize=7.6, color=C_A, ha="center",
                 arrowprops=dict(arrowstyle="->", color=C_A, lw=0.9))
    axv.text(0.13, 0.5, "후육 압력용기", fontsize=7.4, color=C_AX, rotation=90, va="center")
    axv.annotate("히터", xy=(0.30, 0.75), xytext=(0.06, 0.86), fontsize=7.4, color=C_M,
                 arrowprops=dict(arrowstyle="->", color=C_M, lw=0.8))
    axv.text(0.5, -0.06, "Ar 100~200 MPa · 융점의 ~0.7배 (Ti-6-4: ~920 °C/100 MPa/2 h)",
             ha="center", fontsize=7.6, color=C_MUTE, transform=axv.transAxes)
    axv.set_title("HIP 장비 단면", fontsize=10.5, color=C_AX, fontweight="bold")
    axv.set_xlim(0, 1); axv.set_ylim(-0.02, 1.08); axv.set_aspect("equal"); axv.axis("off")
    # ── (중) HIP 전 조직 ──
    grains = _poly_grains(ax1, n=10, color="#e9e4da", lw=1.2, seed=83)
    pores = [(0.3, 0.62, 0.042), (0.55, 0.4, 0.03), (0.72, 0.7, 0.045), (0.45, 0.78, 0.024),
             (0.62, 0.18, 0.036), (0.2, 0.3, 0.028), (0.82, 0.42, 0.022)]
    for (cx, cy, r) in pores:
        ax1.add_patch(Circle((cx, cy), r, facecolor="#2a2a2a", edgecolor="none", zorder=5))
    # lack-of-fusion(판상 결함)도 하나
    ax1.add_patch(Ellipse := Polygon([(0.32, 0.13), (0.5, 0.16), (0.52, 0.135), (0.34, 0.105)],
                                     facecolor="#2a2a2a", edgecolor="none", zorder=5))
    ax1.annotate("구형 기공(가스)", xy=(0.72, 0.7), xytext=(0.6, 0.89), fontsize=7.4, color="#2a2a2a", bbox=dict(fc="white", ec="none", alpha=0.9, pad=1.2),
                 arrowprops=dict(arrowstyle="->", color="#2a2a2a", lw=0.8))
    ax1.annotate("판상 미융합(LoF)", xy=(0.42, 0.135), xytext=(0.58, 0.045), fontsize=7.4, color="#2a2a2a", bbox=dict(fc="white", ec="none", alpha=0.9, pad=1.2),
                 arrowprops=dict(arrowstyle="->", color="#2a2a2a", lw=0.8))
    ax1.set_title("HIP 전 — 상대밀도 ~99.5%", fontsize=10.5, color=C_M, fontweight="bold")
    ax1.text(0.5, -0.06, "AM·주조 기공 — 피로 균열 시작점", ha="center", fontsize=7.6, color=C_MUTE, transform=ax1.transAxes)
    ax1.set_xlim(-0.02, 1.02); ax1.set_ylim(-0.02, 1.02); ax1.set_aspect("equal"); ax1.axis("off")
    # ── (우) HIP 후 조직 — 기공 소멸(닫힌 흔적 없음) ──
    _poly_grains(ax2, n=10, color="#e9e4da", lw=1.2, seed=83)
    ax2.annotate("기공 확산 폐쇄 —\n흉터 없이 접합", xy=(0.55, 0.42), xytext=(0.58, 0.86), fontsize=7.6, color=C_A, bbox=dict(fc="white", ec="none", alpha=0.9, pad=1.2),
                 arrowprops=dict(arrowstyle="->", color=C_A, lw=0.9))
    ax2.set_title("HIP 후 — ~100% 치밀", fontsize=10.5, color=C_A, fontweight="bold")
    ax2.text(0.5, -0.06, "피로수명 회복 (단조재 수준 근접) · 표면 연결 기공은 예외", ha="center", fontsize=7.6, color=C_MUTE, transform=ax2.transAxes)
    ax2.set_xlim(-0.02, 1.02); ax2.set_ylim(-0.02, 1.02); ax2.set_aspect("equal"); ax2.axis("off")
    fig.suptitle("열간등방압소결 HIP (hot isostatic pressing) — 장비·조건·조직 변화 (개략)", fontsize=11.5, color=C_AX, y=1.0)
    fig.subplots_adjust(left=0.02, right=0.98, top=0.84, bottom=0.1)
    save(fig, "hip-densification")


def fig_strengthening_mechanisms():
    """4대 강화기구 — 전위가 용질·결정립계·석출물·전위얽힘에 막힘(개략)."""
    fig, axes = plt.subplots(2, 2, figsize=(8.6, 7.0))
    for ax in axes.ravel():
        ax.set_xlim(0, 1); ax.set_ylim(0, 1); ax.set_aspect("equal"); ax.axis("off")
        ax.add_patch(Rectangle((0, 0), 1, 1, facecolor="#f6f7f9", edgecolor=C_AX, lw=1.2))

    # (A) 고용강화 — 격자 + 용질(대/소) + 전위선
    ax = axes[0, 0]
    gx, gy = np.meshgrid(np.linspace(0.1, 0.9, 8), np.linspace(0.12, 0.9, 8))
    ax.scatter(gx, gy, s=42, c="#b8c0cb", edgecolors="none", zorder=2)
    ax.scatter([0.32, 0.66, 0.5], [0.4, 0.66, 0.24], s=95, c=C_M, edgecolors="white", lw=0.6, zorder=3)  # 큰 용질
    ax.scatter([0.5, 0.24, 0.76], [0.55, 0.72, 0.42], s=20, c=C_A, edgecolors="white", lw=0.4, zorder=3)  # 작은 용질
    xx = np.linspace(0.08, 0.92, 100)
    ax.plot(xx, 0.5 + 0.05 * np.sin((xx - 0.08) * 14), color="#1f2933", lw=2.2, zorder=4)
    ax.text(0.12, 0.52, "⊥", fontsize=13, color="#1f2933", ha="center", va="center", zorder=5)
    ax.set_title("고용강화", fontsize=11, color=C_AX, fontweight="bold", pad=3)
    ax.text(0.5, 0.02, "용질 원자의 격자 왜곡이 전위를 방해", ha="center", va="bottom", fontsize=8.3, color=C_MUTE)

    # (B) 결정립 미세화 — 입계에 전위 pile-up
    ax = axes[0, 1]
    ax.add_patch(Polygon([(0.52, 0), (0.6, 1), (1, 1), (1, 0)], facecolor="#efe3d2", edgecolor="none", zorder=1))
    ax.add_patch(Polygon([(0, 0), (0, 1), (0.6, 1), (0.52, 0)], facecolor="#dfe9f4", edgecolor="none", zorder=1))
    ax.plot([0.52, 0.6], [0, 1], color=C_AX, lw=2.4, zorder=3)  # 입계
    for i, y in enumerate([0.26, 0.42, 0.58, 0.74]):
        x = 0.5 - 0.055 - i * 0.085
        ax.text(x, y, "⊥", fontsize=13, color=C_M, ha="center", va="center", zorder=4)
    ax.annotate("", xy=(0.46, 0.5), xytext=(0.14, 0.5), arrowprops=dict(arrowstyle="-|>", color=C_M, lw=1.4), zorder=4)
    ax.text(0.74, 0.5, "입계", fontsize=9, color=C_AX, rotation=90, va="center", ha="center")
    ax.set_title("결정립 미세화", fontsize=11, color=C_AX, fontweight="bold", pad=3)
    ax.text(0.5, 0.02, "결정립계가 전위를 막음 (Hall–Petch)", ha="center", va="bottom", fontsize=8.3, color=C_MUTE)

    # (C) 석출·분산강화 — Orowan bowing + 잔류 루프
    ax = axes[1, 0]
    px = [0.2, 0.4, 0.6, 0.8]
    for x in px:
        ax.add_patch(Circle((x, 0.5), 0.045, facecolor=C_G, edgecolor=C_AX, lw=0.8, zorder=3))
    # 전위선: 입자 사이에서 위로 부풀며 통과
    seg = np.linspace(0.08, 0.92, 200)
    line = 0.5 + 0.11 * np.abs(np.sin((seg - 0.08) / (0.92 - 0.08) * np.pi * 4))
    ax.plot(seg, line, color="#1f2933", lw=2.2, zorder=4)
    for x in [0.3, 0.5]:  # 지나간 입자 둘레 잔류 루프
        ax.add_patch(Circle((x - 0.1, 0.5), 0.07, facecolor="none", edgecolor="#1f2933", lw=1.0, ls=(0, (3, 2)), zorder=2))
    ax.set_title("석출·분산강화", fontsize=11, color=C_AX, fontweight="bold", pad=3)
    ax.text(0.5, 0.02, "전위가 입자를 우회 (Orowan 루프)", ha="center", va="bottom", fontsize=8.3, color=C_MUTE)

    # (D) 가공경화 — 전위 얽힘(밀도↑)
    ax = axes[1, 1]
    rng = np.random.RandomState(11)
    for _ in range(11):
        x0, y0 = rng.uniform(0.1, 0.9, 2)
        ang = rng.uniform(0, np.pi)
        t = np.linspace(-0.42, 0.42, 40)
        wob = 0.05 * np.sin(t * rng.uniform(6, 12) + rng.uniform(0, 3))
        xs = x0 + t * np.cos(ang) - wob * np.sin(ang)
        ys = y0 + t * np.sin(ang) + wob * np.cos(ang)
        ax.plot(np.clip(xs, 0.05, 0.95), np.clip(ys, 0.1, 0.94), color="#1f2933", lw=1.3, alpha=0.8, zorder=3)
    ax.set_title("가공경화", fontsize=11, color=C_AX, fontweight="bold", pad=3)
    ax.text(0.5, 0.02, "전위 밀도↑·서로 얽혀 이동 방해", ha="center", va="bottom", fontsize=8.3, color=C_MUTE)

    fig.suptitle("4대 강화기구 — 전위 이동을 막는 방법 (개략)", fontsize=12, color=C_AX, y=0.98)
    fig.subplots_adjust(left=0.02, right=0.98, top=0.9, bottom=0.02, wspace=0.08, hspace=0.16)
    save(fig, "strengthening-mechanisms")


def fig_stainless_families():
    """스테인리스강 5계열 — Cr–Ni 조성 계통도(개략, Schaeffler 축약)."""
    from matplotlib.patches import Ellipse
    fig, ax = plt.subplots(figsize=(8.6, 5.6))
    C_D = "#3f8f6f"; C_P = "#7a5aa8"
    # 계열 영역(정성적 Cr–Ni 범위) — 반투명
    regions = [
        ((20.0, 14.5), 13.5, 18.0, 12, C_G, "오스테나이트계", (20.0, 16.6)),
        ((21.5, 1.0),  13.0, 3.4,  0,  C_A, "페라이트계",   (26.5, 2.8)),
        ((12.8, 1.2),  3.8,  3.8,  0,  C_M, "마르텐사이트계", (12.0, 3.5)),
        ((23.2, 5.6),  6.2,  4.2,  22, C_D, "듀플렉스",     (27.4, 7.2)),
        ((16.2, 5.2),  4.6,  5.6,  78, C_P, "석출경화(PH)", (13.0, 8.6)),
    ]
    for (cx, cy), w, h, ang, col, lab, lpos in regions:
        ax.add_patch(Ellipse((cx, cy), w, h, angle=ang, facecolor=col, alpha=0.15, edgecolor=col, lw=1.6))
        ax.text(*lpos, lab, color=col, fontsize=10.5, fontweight="bold", ha="center")
    # 대표 grade 점
    grades = [("304", 18, 8.2), ("316", 17.5, 12), ("310", 25, 20),
              ("430", 17, 0.4), ("446", 24, 0.4), ("410", 12.5, 0.4),
              ("2205", 22, 5.5), ("2507", 25, 7), ("17-4PH", 16.5, 4.5)]
    for name, cr, ni in grades:
        ax.plot(cr, ni, "o", color=C_AX, ms=5, zorder=5)
        ax.annotate(name, (cr, ni), textcoords="offset points", xytext=(5, 3),
                    fontsize=8, color=C_AX, zorder=5)
    ax.set_xlabel("크로뮴 Cr (wt %)  →  내식성", fontsize=11, color=C_AX)
    ax.set_ylabel("니켈 Ni (wt %)  →  오스테나이트 안정", fontsize=11, color=C_AX)
    ax.set_xlim(9, 30); ax.set_ylim(-1.5, 24)
    ax.spines[["top", "right"]].set_visible(False)
    ax.tick_params(colors=C_AX, labelsize=9)
    ax.set_title("스테인리스강 5계열 — Cr·Ni 조성 계통도 (개략)", fontsize=11.5, color=C_AX, pad=8)
    save(fig, "stainless-families")


def fig_superalloy_strength():
    """니켈초합금 vs 강 vs 알루미늄 — 온도에 따른 강도 유지(개략)."""
    fig, ax = plt.subplots(figsize=(7.2, 4.6))
    T = np.linspace(20, 1000, 300)
    # 상대강도(상온=100 기준). 초합금: γ' 로 고온까지 유지 후 급락
    ni = 100 / (1 + np.exp((T - 800) / 55)) + 6
    steel = 100 / (1 + np.exp((T - 480) / 90)) + 3
    al = 100 / (1 + np.exp((T - 190) / 55)) + 1
    ax.plot(T, ni, color=C_M, lw=2.4, label="니켈초합금")
    ax.plot(T, steel, color=C_A, lw=2.2, label="강(steel)")
    ax.plot(T, al, color=C_G, lw=2.2, label="알루미늄")
    ax.axvspan(650, 1000, color=C_M, alpha=0.06)
    ax.text(825, 88, "초합금\n사용역", color=C_M, fontsize=9, ha="center")
    ax.text(150, 20, "알루미늄\n(~200°C↑ 급락)", color=C_G, fontsize=8.6, ha="center")
    ax.text(430, 74, "강", color=C_A, fontsize=10, fontweight="bold")
    ax.text(505, 93, "니켈초합금", color=C_M, fontsize=10, fontweight="bold", ha="center")
    ax.set_xlabel("온도 (°C) →", fontsize=11, color=C_AX)
    ax.set_ylabel("상대 강도 (상온 = 100)", fontsize=11, color=C_AX)
    ax.set_xlim(20, 1000); ax.set_ylim(0, 112)
    ax.spines[["top", "right"]].set_visible(False)
    ax.tick_params(colors=C_AX, labelsize=9)
    save(fig, "superalloy-strength")


def fig_red_hardness():
    """고속도강 적열경도 — 온도에 따른 경도 유지(개략)."""
    fig, ax = plt.subplots(figsize=(7.2, 4.4))
    T = np.linspace(20, 700, 300)
    # 탄소공구강: ~200°C 부터 급락 / HSS: 2차경화로 ~550°C 까지 유지
    carbon = 64 / (1 + np.exp((T - 230) / 45)) + 3
    hss = 65 / (1 + np.exp((T - 560) / 35)) + 4 + 3 * np.exp(-((T - 520) / 60) ** 2)  # 2차경화 융기
    ax.plot(T, hss, color=C_M, lw=2.4)
    ax.plot(T, carbon, color=C_A, lw=2.2)
    ax.axvline(560, color=C_M, lw=1, ls="--")
    ax.text(552, 15, "적열경도 한계\n(~600°C)", color=C_M, fontsize=8.6, va="center", ha="right")
    ax.text(120, 30, "탄소공구강\n(~200°C 연화)", color=C_A, fontsize=8.8, ha="center")
    ax.text(330, 63, "고속도강(HSS)", color=C_M, fontsize=10.5, fontweight="bold")
    ax.text(470, 55, "2차경화 융기", color=C_M, fontsize=8.2, ha="center")
    ax.set_xlabel("절삭날 온도 (°C) →", fontsize=11, color=C_AX)
    ax.set_ylabel("경도 (HRC)", fontsize=11, color=C_AX)
    ax.set_xlim(20, 700); ax.set_ylim(0, 72)
    ax.spines[["top", "right"]].set_visible(False)
    ax.tick_params(colors=C_AX, labelsize=9)
    save(fig, "red-hardness")


def fig_jominy():
    """경화능 전용 — Jominy 끝단 급랭 장치 + 거리-경도 곡선 3강종 (Figure Quality v2)."""
    fig, (axL, axR) = plt.subplots(1, 2, figsize=(9.8, 4.4), gridspec_kw={"width_ratios": [1, 1.55]})

    # (좌) 시험 장치 단면 — 봉 세워 놓고 아래 끝만 수분사
    axL.set_xlim(0, 10); axL.set_ylim(0, 10); axL.set_aspect("equal"); axL.axis("off")
    bar_x, bar_w, bar_y0, bar_y1 = 4.1, 1.8, 3.2, 9.0
    # 냉각 구배(아래=급랭 어두움 → 위=서랭 밝음)
    grad = np.linspace(0, 1, 60).reshape(-1, 1)
    axL.imshow(grad, extent=(bar_x, bar_x + bar_w, bar_y0, bar_y1), origin="lower",
               cmap="OrRd", alpha=0.85, aspect="auto", zorder=2)
    axL.add_patch(Rectangle((bar_x, bar_y0), bar_w, bar_y1 - bar_y0, facecolor="none",
                            edgecolor=C_AX, lw=1.6, zorder=3))
    # 지지 플랜지
    axL.plot([bar_x - 0.7, bar_x + bar_w + 0.7], [bar_y1, bar_y1], color=C_AX, lw=2.4)
    axL.text(bar_x + bar_w / 2, bar_y1 + 0.35, "Ø25 × 100 mm 시편 (오스테나이트화 직후)",
             ha="center", fontsize=8.2, color=C_AX)
    # 물 분사 노즐
    axL.add_patch(Rectangle((bar_x + bar_w / 2 - 0.28, 0.8), 0.56, 0.9, facecolor="#9fb7c9",
                            edgecolor=C_AX, lw=1.0))
    for dx in (-0.28, 0.0, 0.28):
        xs = np.full(24, bar_x + bar_w / 2 + dx * 0.6)
        ys = np.linspace(1.8, bar_y0 - 0.08, 24)
        axL.plot(xs + 0.06 * np.sin(ys * 7 + dx * 9), ys, color="#2f6fb0", lw=1.3, alpha=0.75, zorder=1)
    axL.text(bar_x + bar_w / 2, 0.12, "수분사 (끝단만 급랭)", ha="center", fontsize=8.4,
             color="#2f6fb0", fontweight="bold")
    # 냉각속도 스펙트럼 화살표
    axL.annotate("", xy=(bar_x - 0.85, bar_y1 - 0.2), xytext=(bar_x - 0.85, bar_y0 + 0.2),
                 arrowprops=dict(arrowstyle="-|>", color=C_M, lw=1.4))
    axL.text(bar_x - 1.15, (bar_y0 + bar_y1) / 2, "냉각속도\n급 → 완", ha="right", va="center",
             fontsize=8.2, color=C_M)
    # 경도 측정 방향
    axL.annotate("", xy=(bar_x + bar_w + 0.9, bar_y0 + 0.25), xytext=(bar_x + bar_w + 0.9, bar_y1 - 0.4),
                 arrowprops=dict(arrowstyle="-|>", color=C_AX, lw=1.1))
    axL.text(bar_x + bar_w + 1.15, (bar_y0 + bar_y1) / 2, "끝에서 거리별로\n경도 측정 →", ha="left",
             va="center", fontsize=8.0, color=C_AX)
    axL.set_title("Jominy 끝단 급랭 시험 (ASTM A255)", fontsize=10.5, color=C_AX, fontweight="bold")

    # (우) 거리-경도 곡선 — 같은 0.4%C, 다른 경화능
    d = np.linspace(0, 50, 300)
    def jcurve(h0, hmin, d50, k):
        return hmin + (h0 - hmin) / (1 + np.exp((d - d50) / k))
    h1045 = jcurve(57, 22, 6, 2.2)     # 얕은 경화 — 급락
    h4140 = jcurve(56, 30, 20, 5.0)    # 중간
    h4340 = jcurve(56, 38, 38, 7.0)    # 깊은 경화 — 완만
    axR.plot(d, h1045, color=C_A, lw=2.2, label="1045 (무합금)")
    axR.plot(d, h4140, color=C_G, lw=2.2, label="4140 (Cr-Mo)")
    axR.plot(d, h4340, color=C_M, lw=2.2, label="4340 (Ni-Cr-Mo)")
    axR.set_xlim(0, 50); axR.set_ylim(15, 65)
    axR.set_xlabel("급랭 끝단으로부터 거리 (mm)", fontsize=9)
    axR.set_ylabel("경도 (HRC)", fontsize=9)
    axR.tick_params(labelsize=8)
    axR.grid(alpha=0.25, lw=0.6)
    # 시작 경도 = 탄소 몫
    axR.annotate("시작 경도는 셋이 같다\n(탄소 ~0.4%가 결정)", xy=(1.2, 56.5), xytext=(13, 58.8),
                 fontsize=8.2, color=C_AX, va="center",
                 arrowprops=dict(arrowstyle="->", color=C_AX, lw=0.9))
    # 유지 깊이 = 합금 몫
    axR.annotate("", xy=(40, 41), xytext=(11, 26),
                 arrowprops=dict(arrowstyle="-|>", color=C_M, lw=1.2, ls=(0, (4, 2))))
    axR.text(27, 25.5, "곡선이 완만할수록 경화능↑\n(Mo·Cr·Ni·B 가 미는 것)", fontsize=8.2, color=C_M,
             ha="center")
    axR.legend(fontsize=8.2, loc="upper right", framealpha=0.9)
    axR.set_title("거리-경도 곡선 — 경화능의 지문", fontsize=10.5, color=C_AX, fontweight="bold")

    fig.suptitle("경화능 — 최고 경도(탄소)와 경화 깊이(합금)는 다른 능력이다", fontsize=11.5,
                 color=C_AX, y=1.02)
    fig.subplots_adjust(left=0.04, right=0.98, top=0.86, bottom=0.13, wspace=0.18)
    save(fig, "jominy")


def fig_bainite_upper_lower():
    """베이나이트 전용 — 온도 사다리 + 상부/하부 조직 대비 (탄화물 위치가 핵심, Figure Quality v2)."""
    fig = plt.figure(figsize=(9.8, 4.5))
    gs = fig.add_gridspec(1, 3, width_ratios=[0.5, 1, 1], wspace=0.24)
    axT = fig.add_subplot(gs[0]); axU = fig.add_subplot(gs[1]); axB = fig.add_subplot(gs[2])

    # (좌) 등온변태 온도 사다리
    axT.set_xlim(0, 1); axT.set_ylim(150, 650); axT.set_xticks([])
    axT.set_ylabel("등온변태 온도 (°C)", fontsize=9)
    axT.tick_params(labelsize=8)
    zones = [(550, 650, "#f4e8d7", "펄라이트"), (400, 550, "#f9dcc5", "상부\n베이나이트"),
             (250, 400, "#f5c6a8", "하부\n베이나이트"), (150, 250, "#eebdb8", "마르텐사이트\n(Ms 아래)")]
    for y0, y1, c, lab in zones:
        axT.add_patch(Rectangle((0, y0), 1, y1 - y0, facecolor=c, edgecolor=C_AX, lw=0.9))
        axT.text(0.5, (y0 + y1) / 2, lab, ha="center", va="center", fontsize=8.2, color=C_AX)
    axT.set_title("변태 온도역", fontsize=10, color=C_AX, fontweight="bold")

    # (중) 상부 베이나이트 — 라스 다발(sheaf) + 라스 '사이' 탄화물 필름
    rng = np.random.RandomState(11)
    for ax, upper in ((axU, True), (axB, False)):
        ax.set_xlim(0, 1); ax.set_ylim(0, 1); ax.set_aspect("equal"); ax.axis("off")
        ax.add_patch(Rectangle((0.02, 0.06), 0.96, 0.86, facecolor="#f7f3ee", edgecolor=C_AX, lw=1.4))
    # 상부: 3개 sheaf(평행 라스 묶음), 라스 경계에 길쭉한 시멘타이트 필름
    sheaves = [((0.08, 0.12, 0.42, 0.76), 62), ((0.52, 0.44, 0.44, 0.46), -48), ((0.30, 0.10, 0.55, 0.30), 8)]
    for (x0, y0, w, h), ang in sheaves:
        a = np.deg2rad(ang); dx, dy = np.cos(a), np.sin(a)
        cx, cy = x0 + w / 2, y0 + h / 2
        clip = Rectangle((x0, y0), w, h, facecolor="#efe6da", edgecolor=C_MUTE, lw=0.8)
        axU.add_patch(clip)
        diag = max(w, h) * 1.5
        for t in np.arange(-diag, diag, 0.052):
            px, py = cx - dy * t, cy + dx * t
            ln, = axU.plot([px - dx * diag, px + dx * diag], [py - dy * diag, py + dy * diag],
                           color=C_A, lw=1.1, alpha=0.55)
            ln.set_clip_path(clip)
            # 라스 사이 탄화물 필름(길쭉한 검은 조각)
            for s in rng.uniform(-diag * 0.5, diag * 0.5, 2):
                fx, fy = px + dx * s, py + dy * s
                seg, = axU.plot([fx - dx * 0.035, fx + dx * 0.035], [fy - dy * 0.035, fy + dy * 0.035],
                                color="#1f2933", lw=2.6, solid_capstyle="round")
                seg.set_clip_path(clip)
    axU.set_title("상부 베이나이트 (550~400 °C)", fontsize=10, color=C_G, fontweight="bold")
    axU.text(0.5, -0.02, "탄화물이 라스 ‘사이’에 필름형으로 —\n깃털(feathery) 모양 · 인성 불리", ha="center",
             va="top", fontsize=8.3, color=C_AX, transform=axU.transAxes)

    # (우) 하부 베이나이트 — 침상 판 + 판 '안' 미세 탄화물 점 (프레임에 클리핑)
    frameB = Rectangle((0.02, 0.06), 0.96, 0.86, facecolor="none", edgecolor="none")
    axB.add_patch(frameB)
    n_plates = 26
    for _ in range(n_plates):
        cx, cy = rng.uniform(0.14, 0.86), rng.uniform(0.18, 0.80)
        ang = np.deg2rad(rng.choice([55, 60, -55, -60]) + rng.uniform(-6, 6))
        L = rng.uniform(0.10, 0.17)
        dx, dy = np.cos(ang) * L, np.sin(ang) * L
        ln, = axB.plot([cx - dx, cx + dx], [cy - dy, cy + dy], color=C_A, lw=3.6, alpha=0.8,
                       solid_capstyle="round")
        ln.set_clip_path(frameB)
        # 판 내부 미세 탄화물(점) — 판 방향과 ~60° 로 정렬된 짧은 점열
        for f in np.linspace(-0.6, 0.6, 4):
            pt, = axB.plot(cx + dx * f, cy + dy * f, marker="o", ms=1.9, color="#1f2933", zorder=5)
            pt.set_clip_path(frameB)
    axB.set_title("하부 베이나이트 (400 °C~Ms)", fontsize=10, color=C_M, fontweight="bold")
    axB.text(0.5, -0.02, "탄화물이 판 ‘안’에 미세하게 —\n침상(acicular) · 강도+인성 우수", ha="center",
             va="top", fontsize=8.3, color=C_AX, transform=axB.transAxes)

    fig.suptitle("상부 vs 하부 베이나이트 — 탄화물의 ‘위치’가 성질을 가른다 (오스템퍼링의 목표 = 하부)",
                 fontsize=11.5, color=C_AX, y=1.02)
    fig.subplots_adjust(left=0.07, right=0.98, top=0.84, bottom=0.12)
    save(fig, "bainite-upper-lower")


def fig_polymer_pyramid():
    """고성능 폴리머 전용 — 폴리머 피라미드 + 연속사용온도 축 (Figure Quality v2)."""
    fig, (axL, axR) = plt.subplots(1, 2, figsize=(9.8, 4.6), gridspec_kw={"width_ratios": [1.15, 1]})

    # (좌) 피라미드 — 3계층
    axL.set_xlim(0, 10); axL.set_ylim(0, 10); axL.axis("off")
    tiers = [
        (0.4, 0.6, 9.2, 2.6, "#dbe7f3", "범용 (commodity)", "PE · PP · PS · PVC", "값싸고 대량 — 포장·생활용품"),
        (1.6, 3.6, 6.8, 2.6, "#f3e3cd", "엔지니어링", "PA · POM · PC · ABS · PBT", "기계 부품 — 기어·하우징"),
        (2.9, 6.6, 4.2, 2.6, "#f3d2c2", "고성능 (슈퍼 엔지니어링)", "PEEK · PEI · PSU · PPS", "금속 대체·항공·의료"),
    ]
    for x, y, w, h, c, name, resins, use in tiers:
        axL.add_patch(Polygon([(x, y), (x + w, y), (x + w * 0.86 + x * 0.14 if False else x + w - 0.65, y + h), (x + 0.65, y + h)],
                              closed=True, facecolor=c, edgecolor=C_AX, lw=1.4))
        axL.text(5, y + h * 0.66, name, ha="center", fontsize=7.6 if w < 5 else 9.6, fontweight="bold", color=C_AX)
        axL.text(5, y + h * 0.40, resins, ha="center", fontsize=8.6, color="#1f2933")
        axL.text(5, y + h * 0.15, use, ha="center", fontsize=7.6, color=C_MUTE)
    # 가격·물량 화살표
    axL.annotate("", xy=(0.35, 9.4), xytext=(0.35, 0.7), arrowprops=dict(arrowstyle="-|>", color=C_M, lw=1.3))
    axL.text(0.1, 5.0, "가격·성능 ↑", rotation=90, va="center", fontsize=8.4, color=C_M)
    axL.annotate("", xy=(9.85, 0.7), xytext=(9.85, 9.4), arrowprops=dict(arrowstyle="-|>", color=C_A, lw=1.3))
    axL.text(9.55, 5.0, "생산량 ↑", rotation=90, va="center", fontsize=8.4, color=C_A)
    axL.set_title("폴리머 피라미드", fontsize=11, color=C_AX, fontweight="bold")

    # (우) 연속사용온도 축 — 반결정/비정질 구분
    resins = [
        ("PE", 60, "s"), ("ABS", 78, "a"), ("POM", 92, "s"), ("PP", 104, "s"),
        ("PA66", 116, "s"), ("PC", 128, "a"), ("PSU", 160, "a"), ("PEI", 172, "a"),
        ("PPS", 220, "s"), ("PEEK", 250, "s"),
    ]
    axR.set_xlim(0, 1.6); axR.set_ylim(20, 290)
    axR.set_xticks([])
    axR.set_ylabel("연속사용온도 (°C, 개략)", fontsize=9)
    axR.tick_params(labelsize=8)
    axR.grid(axis="y", alpha=0.25, lw=0.6)
    axR.axhline(150, color=C_M, lw=1.0, ls=(0, (4, 2)))
    axR.text(1.56, 153, "150 °C — 고성능의 문턱", fontsize=7.8, color=C_M, ha="right")
    for name, t, kind in resins:
        c = C_G if kind == "s" else C_A
        axR.plot([0.28, 0.55], [t, t], color=c, lw=2.6, solid_capstyle="round")
        axR.text(0.62, t, name, fontsize=8.6, color=c, va="center", fontweight="bold")
    axR.plot([], [], color=C_G, lw=2.6, label="반결정 (내약품·내마모)")
    axR.plot([], [], color=C_A, lw=2.6, label="비정질 (투명·치수안정)")
    axR.legend(fontsize=7.8, loc="upper right", framealpha=0.9)
    axR.set_title("어디까지 버티나", fontsize=10.5, color=C_AX, fontweight="bold")

    fig.suptitle("고성능 폴리머 — 피라미드의 꼭대기층 (연속사용온도 150 °C 이상)", fontsize=11.5, color=C_AX, y=1.0)
    fig.subplots_adjust(left=0.02, right=0.99, top=0.85, bottom=0.08, wspace=0.16)
    save(fig, "polymer-pyramid")


def fig_ceramic_families():
    """세라믹 계열 전용 — 경도 vs 파괴인성 지도 (산화물/비산화물/초경, Figure Quality v2)."""
    fig, ax = plt.subplots(figsize=(8.8, 5.4))
    # (이름, K_IC, HV, 계열) — 개략 대표값
    pts = [
        ("유리", 0.7, 550, "o"),
        ("알루미나 96%", 3.5, 1400, "o"), ("알루미나 99.5%", 4.0, 1600, "o"),
        ("ZTA", 5.5, 1500, "o"), ("Y-TZP 지르코니아", 8.0, 1250, "o"), ("Mg-PSZ", 10.0, 1100, "o"),
        ("SiC", 4.0, 2500, "n"), ("Si$_3$N$_4$", 6.5, 1500, "n"), ("B$_4$C", 3.5, 2900, "n"),
        ("AlN", 3.0, 1100, "n"), ("WC-Co 6%", 9.0, 1600, "c"),
    ]
    COLORS = {"o": C_G, "n": C_A, "c": C_M}
    # 포인트별 라벨 오프셋 (dx, dy, ha, va) — 겹침 없는 명시 배치
    LBL = {
        "유리": (0, 90, "center", "bottom"),
        "알루미나 96%": (-0.18, 0, "right", "center"),
        "알루미나 99.5%": (0, 95, "center", "bottom"),
        "ZTA": (0, 95, "center", "bottom"),
        "Y-TZP 지르코니아": (0, 95, "center", "bottom"),
        "Mg-PSZ": (0, 95, "center", "bottom"),
        "SiC": (0, -140, "center", "top"),
        "Si$_3$N$_4$": (0.18, 90, "left", "bottom"),
        "B$_4$C": (0, 95, "center", "bottom"),
        "AlN": (0, -140, "center", "top"),
        "WC-Co 6%": (0, 95, "center", "bottom"),
    }
    for name, k, hv, fam in pts:
        ax.scatter(k, hv, s=90, color=COLORS[fam], edgecolor="white", linewidth=0.8, zorder=4)
        dx, dy, ha, va = LBL[name]
        ax.text(k + dx, hv + dy, name, fontsize=8.4, ha=ha, va=va, color=COLORS[fam])
    # 변태강화 화살표 (알루미나 → 지르코니아) — 텍스트는 화살표 아래쪽
    ax.annotate("", xy=(7.6, 1280), xytext=(4.3, 1560),
                arrowprops=dict(arrowstyle="-|>", color=C_G, lw=1.3, ls=(0, (4, 2))))
    ax.text(5.6, 1300, "변태강화 (지르코니아)", fontsize=8.2, color=C_G, ha="center", va="top")
    # 강(비교 기준) — 축 밖 화살표
    ax.annotate("강(Q+T)은 K$_IC$ 50+ →", xy=(11.6, 620), xytext=(8.2, 620),
                fontsize=8.6, color=C_MUTE,
                arrowprops=dict(arrowstyle="->", color=C_MUTE, lw=1.0))
    ax.set_xlim(0, 12); ax.set_ylim(300, 3200)
    ax.set_xlabel("파괴인성 K$_{IC}$ (MPa√m, 개략)", fontsize=9.5)
    ax.set_ylabel("경도 (HV, 개략)", fontsize=9.5)
    ax.tick_params(labelsize=8.5)
    ax.grid(alpha=0.25, lw=0.6)
    for fam, label in (("o", "산화물 (Al₂O₃·ZrO₂)"), ("n", "비산화물 (SiC·Si₃N₄·B₄C·AlN)"), ("c", "초경 (WC-Co)")):
        ax.scatter([], [], s=90, color=COLORS[fam], label=label)
    ax.legend(fontsize=8.4, loc="upper right", framealpha=0.92)
    ax.set_title("세라믹 가족 지도 — 단단할수록 잘 깨지는 저울 위에서", fontsize=11.5, color=C_AX, fontweight="bold")
    fig.subplots_adjust(left=0.1, right=0.97, top=0.92, bottom=0.11)
    save(fig, "ceramic-families")


def _family_barh(name, title, subtitle, items, xlabel, legend_map, xmax=None, note=None, legend_loc="upper right"):
    """계열 스펙트럼 공용 포맷 — 가로 막대(겹침 무발생) + 계열 색 + 값 라벨 (Figure Quality v2)."""
    fig, ax = plt.subplots(figsize=(8.8, 0.52 * len(items) + 2.1))
    ys = range(len(items))
    vals = [v for _, v, _ in items]
    xm = xmax or max(vals) * 1.18
    for y, (label, v, kind) in enumerate(items):
        ax.barh(y, v, height=0.6, color=legend_map[kind][1], edgecolor="white", linewidth=0.6)
        ax.text(v + xm * 0.012, y, f"{v:,}", va="center", fontsize=8.2, color=C_AX)
    ax.set_yticks(list(ys))
    ax.set_yticklabels([label for label, _, _ in items], fontsize=8.8)
    ax.invert_yaxis()
    ax.set_xlim(0, xm)
    ax.set_xlabel(xlabel, fontsize=9)
    ax.tick_params(labelsize=8)
    ax.grid(axis="x", alpha=0.25, lw=0.6)
    handles = [plt.Rectangle((0, 0), 1, 1, color=c) for _, (_, c) in legend_map.items()]
    labels = [lab for _, (lab, _) in legend_map.items()]
    ax.legend(handles, labels, fontsize=7.8, loc=legend_loc, framealpha=0.95)
    if note:
        ax.text(0.0, 1.02, note, transform=ax.transAxes, ha="left", fontsize=7.8, color=C_MUTE)
    ax.set_title(title + " — " + subtitle, fontsize=11, color=C_AX, fontweight="bold", pad=22 if note else 10)
    fig.subplots_adjust(left=0.30, right=0.97, top=0.86, bottom=0.16)
    save(fig, name)


def fig_cu_families():
    _family_barh(
        "cu-families", "구리 합금 계열", "σy 스펙트럼 (대표 조건, 개략)",
        [("순동 C11000 (annealed)", 70, "s"),
         ("쿠프로니켈 C71500 (70/30)", 140, "s"),
         ("황동 C26000 (H02 냉간)", 360, "w"),
         ("CuCrZr (aged)", 400, "p"),
         ("알루미늄청동 C63000", 415, "s"),
         ("인청동 C51000 (H)", 470, "w"),
         ("베릴륨동 C17200 (AT)", 1100, "p")],
        "항복강도 σy (MPa, 개략)",
        {"s": ("고용·기본", C_A), "w": ("가공경화", C_G), "p": ("석출경화", C_M)},
        note="전도도는 대체로 강도와 반비례 — 순동 100 %IACS ↔ 베릴륨동 ~22 %IACS")


def fig_co_families():
    _family_barh(
        "co-families", "코발트 합금 계열", "σy 와 세 갈래 용도 (개략)",
        [("CoCrMo F75 (주조·생체)", 450, "b"),
         ("L605 / Haynes 25 (고온 판재)", 460, "h"),
         ("Haynes 188 (연소기)", 465, "h"),
         ("Stellite 6 (하드페이싱)", 540, "w"),
         ("CoCrMo F1537 (단조·생체)", 830, "b"),
         ("MP35N (aged — 최강 Co계)", 1600, "b")],
        "항복강도 σy (MPa, 개략)",
        {"w": ("내마모 (Stellite)", C_M), "h": ("고온 (Haynes·L605)", C_G), "b": ("생체·고강도 (CoCrMo·MP35N)", C_A)},
        note="내마모 계열의 본체는 σy 가 아니라 경도(~40 HRC)와 탄화물")


def fig_mg_families():
    _family_barh(
        "mg-families", "마그네슘 합금 계열", "σy 스펙트럼 (개략) — 전 계열 밀도 1.74~1.85 g/cm³",
        [("AZ91D (다이캐스트)", 150, "c"),
         ("WE43 (T6 — 고온·희토류)", 170, "r"),
         ("AZ31B (판재·압출)", 200, "w"),
         ("ZK60A (T5 — 고강도 단조)", 260, "w")],
        "항복강도 σy (MPa, 개략)",
        {"c": ("주조 (AZ 다이캐스트)", C_A), "w": ("가공재 (AZ31·ZK60)", C_G), "r": ("희토류계 (WE43)", C_M)},
        note="같은 σy 라도 무게는 Al 의 2/3, 강의 1/4 급 — '비강도'로 읽을 것")


def fig_refractory_melting():
    _family_barh(
        "refractory-melting", "고융점 금속", "융점 스펙트럼 — 이 가족의 신분증 (°C)",
        [("텅스텐 W", 3422, "m"),
         ("레늄 Re", 3186, "d"),
         ("탄탈럼 Ta", 3017, "d"),
         ("몰리브데넘 Mo", 2623, "m"),
         ("니오븀 Nb", 2477, "m")],
        "융점 (°C)",
        {"m": ("상온 취성 주의 (W·Mo·Nb — DBTT)", C_M), "d": ("상온 연성 (Ta·Re)", C_A)},
        xmax=5600,
        note="비교: 철 1538 °C · 니켈 1455 °C — 초합금이 끝나는 곳에서 시작하는 가족",
        legend_loc="lower right")


def fig_toolsteel_hardness():
    _family_barh(
        "toolsteel-hardness", "공구강 계열", "사용 경도 스펙트럼 (HRC, 개략)",
        [("P20 (몰드 — pre-hardened)", 32, "mo"),
         ("H13 (열간 다이캐스트)", 48, "h"),
         ("S7 (내충격)", 56, "s"),
         ("A2 (공랭 냉간)", 61, "c"),
         ("O1 (유랭 냉간)", 62, "c"),
         ("D2 (고크로뮴 냉간)", 62, "c"),
         ("DC53 (Cr8 개량)", 63, "c"),
         ("M2 (범용 HSS)", 65, "hs"),
         ("M42 (Co8 HSS)", 67, "hs")],
        "사용 경도 (HRC, 개략)",
        {"mo": ("몰드", C_MUTE), "h": ("열간", C_G), "s": ("내충격", "#7a5195"), "c": ("냉간", C_A), "hs": ("고속도", C_M)},
        xmax=78,
        note="열간(H)은 경도 대신 고온 연화 저항, 내충격(S)은 인성이 본체")


def fig_maraging_grades():
    _family_barh(
        "maraging-grades", "마레이징강", "grade 별 σy — 가공은 무른 상태에서, 강도는 Aging 후 (개략)",
        [("용체화 상태 (가공·용접 시점)", 800, "a"),
         ("Maraging 250 (aged)", 1720, "g"),
         ("Maraging 300 (aged)", 2000, "g"),
         ("Maraging 350 (aged)", 2400, "g")],
        "항복강도 σy (MPa, 개략)",
        {"a": ("annealed/용체화 — 무른 마르텐사이트", C_A), "g": ("480 °C Aging 후", C_M)},
        note="탄소 거의 0 — 강화는 Ni₃(Ti,Mo) 금속간화합물 석출의 몫")


def fig_schaeffler():
    """쉐플러 다이어그램 전용 — Cr/Ni 당량 조직 지도 (개략, Figure Quality v2)."""
    fig, ax = plt.subplots(figsize=(8.6, 6.0))
    ax.set_xlim(0, 30); ax.set_ylim(0, 24)
    ax.set_xlabel("Cr 당량 = Cr + Mo + 1.5Si + 0.5Nb", fontsize=9.5)
    ax.set_ylabel("Ni 당량 = Ni + 30C + 0.5Mn", fontsize=9.5)
    ax.tick_params(labelsize=8.5)
    # 영역(개략 폴리곤 — 실제 경계의 단순화)
    A = Polygon([(0, 12), (13, 8.5), (30, 16), (30, 24), (0, 24)], closed=True,
                facecolor="#f3e3cd", edgecolor="none", alpha=0.9)
    M = Polygon([(0, 0), (13, 0), (13, 8.5), (0, 12)], closed=True,
                facecolor="#eebdb8", edgecolor="none", alpha=0.9)
    F = Polygon([(17, 0), (30, 0), (30, 10), (24, 6.5), (17, 1.5)], closed=True,
                facecolor="#dbe7f3", edgecolor="none", alpha=0.9)
    AF = Polygon([(13, 8.5), (30, 16), (30, 10), (24, 6.5)], closed=True,
                 facecolor="#e9edc9", edgecolor="none", alpha=0.9)
    MF = Polygon([(13, 0), (17, 0), (17, 1.5), (24, 6.5), (13, 8.5)], closed=True,
                 facecolor="#e8d9ec", edgecolor="none", alpha=0.9)
    for p in (A, M, F, AF, MF):
        ax.add_patch(p)
    ax.text(7, 19, "오스테나이트 (A)", fontsize=10.5, color="#8a5a1f", fontweight="bold")
    ax.text(1.0, 7.2, "마르텐사이트 (M)", fontsize=9.5, color="#8f2f28", fontweight="bold")
    ax.text(25.5, 2.2, "페라이트 (F)", fontsize=9.5, color="#2f5b8f", fontweight="bold", ha="center")
    ax.text(23.5, 10.6, "A + F", fontsize=9.5, color="#5c6b2f", fontweight="bold")
    ax.text(16.6, 4.6, "M + F\n/ M + A", fontsize=8.2, color="#5b3a6b", ha="center")
    # 페라이트 5~10% 안전 밴드 (고온균열 회피 창 — 개략)
    ax.plot([14, 30], [9.4, 17.2], color=C_AX, lw=1.1, ls=(0, (5, 3)))
    ax.plot([15.5, 30], [8.8, 15.4], color=C_AX, lw=1.1, ls=(0, (5, 3)))
    ax.text(28.2, 17.4, "δ 페라이트 5~10%\n(고온균열 안전 창)", fontsize=7.8, color=C_AX, ha="right", va="bottom")
    # 대표 grade 점
    PTS = [("410", 12.5, 2.5), ("430", 17.5, 1.8), ("304", 19, 10.3), ("308L", 20.5, 11.2),
           ("309L", 24.5, 13.5), ("316L", 21.5, 11.6), ("2205", 25.5, 9.0)]
    for name, x, y in PTS:
        ax.scatter(x, y, s=52, color="#1f2933", zorder=5, edgecolor="white", linewidth=0.7)
        # 점이 몰린 A+F 경계에서는 이름을 서로 다른 쪽에 둔다
        dx, dy, ha = {"304": (0.1, -0.95, "center"), "308L": (0.35, -1.0, "center"), "316L": (0.5, -0.1, "left"),
                      "309L": (0.5, -0.75, "left")}.get(name, (0, 0.95, "center"))
        ax.text(x + dx, y + dy, name, fontsize=8.4, ha=ha, color="#1f2933", va="center", fontweight="bold", zorder=6)
    # 이종 용접 희석 화살표 (탄소강 × 309L)
    ax.scatter(1.2, 1.5, s=52, color=C_M, zorder=5, edgecolor="white", linewidth=0.7)
    ax.text(1.3, 0.7, "탄소강", fontsize=8.2, color=C_M, ha="left", fontweight="bold")
    ax.annotate("", xy=(24.0, 13.2), xytext=(1.8, 1.9),
                arrowprops=dict(arrowstyle="-|>", color=C_M, lw=1.2, ls=(0, (4, 2))))
    ax.text(3.9, 1.0, "이종 용접 희석 경로 — 중간이 M 지대를\n지나므로 309L 로 A 쪽에 착지시킨다",
            fontsize=7.6, color=C_M, va="center")
    ax.set_title("쉐플러 다이어그램 — 용접금속 조직의 지도 (개략)", fontsize=11.5, color=C_AX, fontweight="bold")
    fig.subplots_adjust(left=0.09, right=0.97, top=0.93, bottom=0.09)
    save(fig, "schaeffler")


def fig_he_triangle():
    """수소취성 전용 — 3요소 벤 + 베이킹 창 (Figure Quality v2)."""
    fig, (axL, axR) = plt.subplots(1, 2, figsize=(9.6, 4.3), gridspec_kw={"width_ratios": [1.15, 1]})
    axL.set_xlim(0, 10); axL.set_ylim(0, 10); axL.set_aspect("equal"); axL.axis("off")
    cs = [(3.6, 6.2, C_A, "원자수소 유입\n(도금·산세·부식·용접)"),
          (6.4, 6.2, C_G, "인장응력\n(외력+잔류응력)"),
          (5.0, 3.6, C_M, "감수성 재료\n(고강도강 ≥HRC 32)")]
    for cx, cy, c, lab in cs:
        axL.add_patch(Circle((cx, cy), 2.6, facecolor=c, alpha=0.25, edgecolor=c, lw=1.6))
    axL.text(3.0, 7.6, cs[0][3], fontsize=8.4, ha="center", color="#2f5b8f")
    axL.text(7.1, 7.6, cs[1][3], fontsize=8.4, ha="center", color="#8a5a1f")
    axL.text(5.0, 1.7, cs[2][3], fontsize=8.4, ha="center", color="#8f2f28")
    axL.text(5.0, 5.4, "지연파괴", fontsize=10.5, ha="center", color="#1f2933", fontweight="bold")
    axL.text(5.0, 4.7, "(수 시간~수일 뒤)", fontsize=7.6, ha="center", color=C_MUTE)
    axL.set_title("세 원이 겹칠 때만 일어난다 — 하나를 끊는 게 대책", fontsize=10, color=C_AX, fontweight="bold")
    # (우) 베이킹 창
    axR.set_xlim(0, 10); axR.set_ylim(0, 10); axR.axis("off")
    axR.add_patch(Rectangle((0.6, 6.4), 8.8, 1.5, facecolor="#dbe7f3", edgecolor=C_A, lw=1.2))
    axR.text(5.0, 7.15, "도금 후 4시간 이내 착수", ha="center", fontsize=8.8, color="#2f5b8f", fontweight="bold")
    axR.add_patch(Rectangle((0.6, 3.9), 8.8, 1.5, facecolor="#f3e3cd", edgecolor=C_G, lw=1.2))
    axR.text(5.0, 4.65, "190~220 °C × 수 시간~24 h (강도급별)", ha="center", fontsize=8.8, color="#8a5a1f", fontweight="bold")
    axR.add_patch(Rectangle((0.6, 1.4), 8.8, 1.5, facecolor="#eebdb8", edgecolor=C_M, lw=1.2))
    axR.text(5.0, 2.15, "수소 방출 — 취성 회복 (ASTM F519 검증)", ha="center", fontsize=8.8, color="#8f2f28", fontweight="bold")
    for y in (6.4, 3.9):
        axR.annotate("", xy=(5.0, y - 0.35), xytext=(5.0, y - 0.05),
                     arrowprops=dict(arrowstyle="-|>", color=C_AX, lw=1.2))
    axR.set_title("베이킹(de-embrittlement) 창 — 시간이 생명", fontsize=10, color=C_AX, fontweight="bold")
    fig.suptitle("수소취성 — 3요소의 교집합, 그리고 도금 라인의 시계", fontsize=11.5, color=C_AX, y=1.0)
    fig.subplots_adjust(left=0.02, right=0.98, top=0.84, bottom=0.04, wspace=0.1)
    save(fig, "he-triangle")


def fig_solidification_cracking():
    """고온균열 전용 — 응고 액막과 수축 구속 (Figure Quality v2)."""
    fig, ax = plt.subplots(figsize=(8.6, 4.4))
    ax.set_xlim(-2.6, 12.6); ax.set_ylim(-0.7, 7.9); ax.set_aspect("equal"); ax.axis("off")
    # 주상정 4기둥 (아래에서 위로 응고 성장)
    rng = np.random.RandomState(5)
    cols = [(0.8, 2.2), (2.6, 4.4), (4.8, 6.6), (7.0, 8.8)]
    for x0, x1 in cols:
        verts = [(x0, 0.6)]
        xs = np.linspace(x0, x1, 7)
        for i, x in enumerate(xs):
            verts.append((x, 6.2 + 0.55 * np.sin(i * 1.9) + rng.uniform(-0.15, 0.15)))
        verts.append((x1, 0.6))
        ax.add_patch(Polygon(verts, closed=True, facecolor="#dbe7f3", edgecolor=C_A, lw=1.3))
    # 결정 사이 마지막 액막 (저융점 편석)
    for (a0, a1), (b0, b1) in zip(cols[:-1], cols[1:]):
        gap_l, gap_r = a1, b0
        ax.add_patch(Polygon([(gap_l, 0.8), (gap_r, 0.8), ((gap_l + gap_r) / 2 + 0.05, 6.6)],
                             closed=True, facecolor="#f0b27a", edgecolor="#c2621f", lw=1.0, alpha=0.9))
    ax.text(3.55, 7.3, "마지막 액막 (S·P 저융점 편석 — Fe-S 공정 988 °C)", fontsize=8.3, color="#c2621f", ha="center")
    # 수축 구속 화살표
    ax.annotate("", xy=(-0.8, 3.6), xytext=(0.6, 3.6), arrowprops=dict(arrowstyle="-|>", color=C_M, lw=1.6))
    ax.annotate("", xy=(10.4, 3.6), xytext=(9.0, 3.6), arrowprops=dict(arrowstyle="-|>", color=C_M, lw=1.6))
    ax.text(-0.1, 4.0, "응고 수축\n+ 구속", fontsize=8.2, color=C_M, ha="center")
    ax.text(9.7, 4.0, "응고 수축\n+ 구속", fontsize=8.2, color=C_M, ha="center")
    # 균열 (세 번째 액막이 찢어짐 — gap 6.6~7.0)
    zz = [(6.82, 0.9), (6.72, 1.9), (6.92, 2.9), (6.76, 3.9), (6.9, 4.9), (6.8, 5.8)]
    ax.plot([p[0] for p in zz], [p[1] for p in zz], color="#1f2933", lw=2.2)
    ax.annotate("응고 균열\n(액막이 찢김)", xy=(6.75, 2.0), xytext=(9.0, 1.4), fontsize=8.4, color="#1f2933",
                arrowprops=dict(arrowstyle="->", color="#1f2933", lw=0.9))
    ax.text(5.0, -0.35, "대책 = 3요소 중 하나 제거: 저 S·P 청정도 · δ 페라이트 5~10% (SS) · 필러로 조성 이동 (Al) · 구속 완화",
            fontsize=8.0, color=C_AX, ha="center")
    ax.set_title("고온균열 — 응고 마지막 순간, 액막이 수축을 못 이길 때 (개략)", fontsize=11.5, color=C_AX, fontweight="bold")
    fig.subplots_adjust(left=0.02, right=0.98, top=0.9, bottom=0.02)
    save(fig, "solidification-cracking")


def fig_am_anisotropy():
    """AM 이방성 전용 — 적층 방향과 물성 격차 (Figure Quality v2)."""
    fig, (axL, axR) = plt.subplots(1, 2, figsize=(9.4, 4.2), gridspec_kw={"width_ratios": [1, 1.2]})
    # (좌) 적층 방향 모식
    axL.set_xlim(0, 10); axL.set_ylim(0, 10); axL.set_aspect("equal"); axL.axis("off")
    for i in range(7):
        y = 1.2 + i * 1.0
        ax_c = "#dbe7f3" if i % 2 == 0 else "#cfdeee"
        axL.add_patch(Rectangle((2.2, y), 5.2, 0.9, facecolor=ax_c, edgecolor=C_A, lw=0.8))
    axL.annotate("", xy=(9.2, 4.8), xytext=(7.9, 4.8), arrowprops=dict(arrowstyle="<->", color=C_G, lw=1.6))
    axL.text(9.35, 4.8, "XY\n(층 방향)", fontsize=8.6, color=C_G, va="center")
    axL.annotate("", xy=(4.8, 9.4), xytext=(4.8, 8.4), arrowprops=dict(arrowstyle="<->", color=C_M, lw=1.6))
    axL.text(5.1, 9.0, "Z (적층 방향)", fontsize=8.6, color=C_M, va="center")
    axL.text(4.8, 0.4, "층간 계면·기공이 Z 인장의 약한 고리", fontsize=8.2, color=C_MUTE, ha="center")
    axL.set_title("적층이 만드는 방향성", fontsize=10, color=C_AX, fontweight="bold")
    # (우) XY 대비 Z 상대 물성 (as-built, 개략)
    props = [("인장강도", 92), ("항복강도", 90), ("연신율", 55), ("피로수명", 60)]
    ys = range(len(props))
    axR.barh(list(ys), [100] * len(props), height=0.62, color="#e5e9ee", edgecolor="white")
    axR.barh(list(ys), [v for _, v in props], height=0.62, color=C_M, alpha=0.85, edgecolor="white")
    for y, (lab, v) in zip(ys, props):
        axR.text(v - 2, y, f"{v}%", va="center", ha="right", fontsize=8.4, color="white", fontweight="bold")
    axR.set_yticks(list(ys))
    axR.set_yticklabels([lab for lab, _ in props], fontsize=9)
    axR.invert_yaxis()
    axR.set_xlim(0, 112)
    axR.set_xlabel("Z 방향 물성 (XY = 100% 기준, as-built LPBF 개략)", fontsize=8.8)
    axR.tick_params(labelsize=8)
    axR.axvline(100, color=C_AX, lw=1.0, ls=(0, (4, 2)))
    axR.text(101, -0.55, "XY 기준", fontsize=7.8, color=C_AX)
    axR.set_title("어디가 얼마나 약한가 — 연신·피로가 급소", fontsize=10, color=C_AX, fontweight="bold")
    axR.text(0.98, -0.28, "HIP·열처리로 격차가 크게 줄어든다 (설계는 Z 값 기준)", transform=axR.transAxes,
             ha="right", fontsize=7.8, color=C_MUTE)
    fig.suptitle("AM 이방성 — 성질에 방향이 생기는 이유와 크기", fontsize=11.5, color=C_AX, y=1.0)
    fig.subplots_adjust(left=0.02, right=0.98, top=0.84, bottom=0.18, wspace=0.24)
    save(fig, "am-anisotropy")


def fig_friction_map():
    """불소수지 마찰 지도 — 대표 재료의 마찰계수(vs 강, 건조·무윤활) 가로바. PTFE 가 고체 최저 (개략)."""
    fig, ax = plt.subplots(figsize=(8.4, 4.7))
    # (이름, 대표 μ, 불소수지?)
    rows = [
        ("PTFE (순)", 0.06, True),
        ("PTFE (유리·청동 충전)", 0.14, True),
        ("UHMWPE", 0.16, False),
        ("PFA / FEP", 0.22, True),
        ("아세탈 (POM)", 0.28, False),
        ("PVDF (Kynar)", 0.32, True),
        ("나일론 PA66 (건조)", 0.35, False),
        ("강 / 강 (건조)", 0.70, False),
    ]
    y = np.arange(len(rows))[::-1]
    for yi, (name, cof, fp) in zip(y, rows):
        col = C_A if fp else C_MUTE
        ax.barh(yi, cof, height=0.58, color=col, alpha=0.82)
        ax.text(-0.008, yi, name, va="center", ha="right", fontsize=8.5, color=C_AX)
        ax.text(cof + 0.008, yi, f"{cof:.2f}", va="center", fontsize=8.3, color=col, fontweight="bold")
    ax.axvspan(0, 0.10, color=C_M, alpha=0.07)
    ax.axvline(0.10, color=C_M, lw=0.9, ls=":")
    ax.text(0.105, len(rows) - 0.55, "μ≤0.10 — 고체 최저역", fontsize=7.6, color=C_M)
    ax.text(0.40, 6.1, "■ 불소수지", fontsize=8.8, color=C_A)
    ax.text(0.40, 5.5, "■ 그 밖의 재료", fontsize=8.8, color=C_MUTE)
    ax.set_xlabel("마찰계수 μ  (vs 강, 건조·무윤활, 개략)", fontsize=10, color=C_AX)
    ax.set_xlim(0, 0.82); ax.set_ylim(-0.7, len(rows) - 0.02)
    ax.set_yticks([]); ax.tick_params(labelsize=8, colors=C_AX)
    ax.spines[["top", "right", "left"]].set_visible(False)
    ax.set_title("불소수지 마찰 지도 — 저마찰이 간판인 이유 (개략)", fontsize=11.5, color=C_AX, pad=8)
    fig.subplots_adjust(left=0.27, right=0.97, top=0.9, bottom=0.13)
    save(fig, "friction-map")


def fig_shore_scale():
    """경도 — 쇼어 A(연질)·D(경질) 두 스케일과 대표 제품, 겹침 영역 (개략)."""
    fig, ax = plt.subplots(figsize=(9.8, 5.8))
    grad = np.linspace(0, 1, 256).reshape(1, -1)
    # ── Shore A 바 (위) ──
    ax.imshow(grad, extent=[0, 100, 0.80, 0.88], aspect="auto", cmap="YlOrBr", alpha=0.60, zorder=1)
    ax.add_patch(Rectangle((0, 0.80), 100, 0.08, fill=False, edgecolor=C_AX, lw=1.3, zorder=3))
    ax.add_patch(Rectangle((80, 0.80), 20, 0.08, facecolor=C_A, alpha=0.16, edgecolor="none", zorder=2))  # 겹침
    for a in range(0, 101, 20):
        ax.plot([a, a], [0.80, 0.785], color=C_AX, lw=0.9)
        ax.text(a, 0.755, f"{a}", ha="center", fontsize=7.4, color=C_AX)
    ax.text(-5, 0.84, "Shore A", ha="right", va="center", fontsize=9.5, color=C_AX, fontweight="bold")
    ax.text(50, 0.712, "연질 엘라스토머 (고무·씰)", ha="center", fontsize=8.2, color=C_MUTE)
    aprod = [(20, "고무밴드"), (40, "지우개"), (60, "타이어 트레드"), (70, "표준 O링 70A"), (85, "스케이트 휠"), (95, "카트 바퀴")]
    for i, (x, lab) in enumerate(aprod):
        ax.plot(x, 0.84, "o", color=C_M, ms=5.5, zorder=5)
        ty = 0.905 if i % 2 == 0 else 0.975
        ax.annotate(lab, xy=(x, 0.88), xytext=(x, ty), fontsize=7.4, color=C_AX, ha="center",
                    arrowprops=dict(arrowstyle="->", color=C_MUTE, lw=0.7))
    # ── 겹침 안내 ──
    ax.text(50, 0.60, "두 스케일은 반강성 영역에서 겹친다 —  A80~100 $\\approx$ D30~58   (A90 $\\approx$ D40)",
            ha="center", fontsize=8.4, color=C_A, fontweight="bold")
    # ── Shore D 바 (아래) ──
    ax.imshow(grad, extent=[0, 100, 0.32, 0.40], aspect="auto", cmap="PuBu", alpha=0.55, zorder=1)
    ax.add_patch(Rectangle((0, 0.32), 100, 0.08, fill=False, edgecolor=C_AX, lw=1.3, zorder=3))
    ax.add_patch(Rectangle((30, 0.32), 28, 0.08, facecolor=C_A, alpha=0.16, edgecolor="none", zorder=2))  # 겹침
    for d in range(0, 101, 20):
        ax.plot([d, d], [0.40, 0.415], color=C_AX, lw=0.9)
        ax.text(d, 0.44, f"{d}", ha="center", fontsize=7.4, color=C_AX)
    ax.text(-5, 0.36, "Shore D", ha="right", va="center", fontsize=9.5, color=C_AX, fontweight="bold")
    ax.text(50, 0.478, "반강성·경질 (하드 플라스틱)", ha="center", fontsize=8.2, color=C_MUTE)
    dprod = [(45, "롤러블레이드 휠"), (55, "스키 부츠"), (65, "골프공"), (75, "안전모(경질)"), (85, "볼링공")]
    for i, (x, lab) in enumerate(dprod):
        ax.plot(x, 0.36, "o", color=C_A, ms=5.5, zorder=5)
        ty = 0.225 if i % 2 == 0 else 0.135
        ax.annotate(lab, xy=(x, 0.32), xytext=(x, ty), fontsize=7.4, color=C_AX, ha="center",
                    arrowprops=dict(arrowstyle="->", color=C_MUTE, lw=0.7))
    ax.set_xlim(-9, 106); ax.set_ylim(0.08, 1.02); ax.axis("off")
    ax.set_title("경도 스케일 — 쇼어 A(연질)와 D(경질), 대표 제품 (개략)", fontsize=11.5, color=C_AX, pad=6)
    save(fig, "shore-scale")


def fig_mmc_stiffness():
    """MMC 비강성 — E/ρ 가로바. 단일 금속은 25~27 에 몰려 있고 Al-SiC 가 그 벽을 넘는다 (개략)."""
    fig, ax = plt.subplots(figsize=(8.8, 4.8))
    # (이름, E GPa, ρ g/cm³, MMC?)
    rows = [
        ("Mg AZ31", 45, 1.77, False),
        ("Al 6061", 69, 2.70, False),
        ("Ti-6Al-4V", 114, 4.43, False),
        ("강 (steel)", 210, 7.85, False),
        ("Al-SiC (30 vol%, DRA)", 115, 2.88, True),
        ("Al-SiC (63 vol%, 패키징)", 188, 3.01, True),
    ]
    y = np.arange(len(rows))[::-1]
    for yi, (name, E, rho, mmc) in zip(y, rows):
        sp = E / rho
        col = C_M if mmc else C_A
        ax.barh(yi, sp, height=0.56, color=col, alpha=0.8)
        ax.text(-1.0, yi, name, va="center", ha="right", fontsize=8.4, color=C_AX)
        ax.text(sp + 0.6, yi, f"{sp:.0f}", va="center", fontsize=8.4, color=col, fontweight="bold")
        ax.text(sp / 2, yi, f"E {E}·ρ {rho}", va="center", ha="center", fontsize=6.7, color="white")
    ax.axvspan(24, 28, color=C_A, alpha=0.10)
    ax.text(26, len(rows) - 0.2, "금속의 벽\n25~27", ha="center", fontsize=7.6, color=C_A)
    ax.text(31, 5.15, "■ 단일 금속", fontsize=8.6, color=C_A)
    ax.text(46, 5.15, "■ 금속기지 복합재(MMC)", fontsize=8.6, color=C_M)
    ax.set_xlabel("비강성 E/ρ  (GPa ÷ g/cm³, 개략)", fontsize=10, color=C_AX)
    ax.set_xlim(0, 70); ax.set_ylim(-0.7, len(rows) - 0.02)
    ax.set_yticks([]); ax.tick_params(labelsize=8, colors=C_AX)
    ax.spines[["top", "right", "left"]].set_visible(False)
    ax.set_title("MMC 비강성 — 왜 금속에 SiC 를 심는가 (개략)", fontsize=11.5, color=C_AX, pad=30)
    fig.subplots_adjust(left=0.26, right=0.97, top=0.9, bottom=0.12)
    save(fig, "mmc-stiffness")


def fig_superelasticity():
    """초탄성 NiTi — 응력유기 마르텐사이트 '깃발' 곡선(로딩·언로딩 플래토·~8% 회복) (개략)."""
    fig, ax = plt.subplots(figsize=(7.6, 5.0))
    load_x = [0, 1.0, 1.2, 6.8, 7.0, 8.5]
    load_y = [0, 380, 500, 520, 560, 720]
    unload_x = [8.5, 7.6, 7.4, 1.6, 1.4, 0]
    unload_y = [720, 300, 210, 190, 150, 0]
    ax.plot(load_x, load_y, color=C_M, lw=2.4, label="가력(loading)")
    ax.plot(unload_x, unload_y, color=C_A, lw=2.4, label="제하(unloading)")
    ax.annotate("상부 플래토 — 응력유기 마르텐사이트(SIM) 형성", xy=(4.2, 512), xytext=(1.8, 655),
                fontsize=7.8, color=C_M, arrowprops=dict(arrowstyle="->", color=C_M, lw=0.8))
    ax.annotate("하부 플래토 — 역변태(오스테나이트 복귀)", xy=(4.6, 195), xytext=(2.7, 55),
                fontsize=7.8, color=C_A, arrowprops=dict(arrowstyle="->", color=C_A, lw=0.8))
    ax.annotate("", xy=(8.5, -45), xytext=(0, -45), arrowprops=dict(arrowstyle="<->", color=C_AX, lw=0.9))
    ax.text(4.25, -82, "회복 변형 ~8% (일반 금속 탄성의 ~20배)", ha="center", fontsize=8, color=C_AX)
    ax.text(7.15, 405, "이력 루프 면적\n= 감쇠(에너지 흡수)", fontsize=7.0, color=C_MUTE, ha="center")
    ax.set_xlabel("변형 ε (%)", fontsize=10, color=C_AX)
    ax.set_ylabel("응력 σ (MPa)", fontsize=10, color=C_AX)
    ax.set_xlim(-0.3, 9.2); ax.set_ylim(-105, 780)
    ax.tick_params(labelsize=8, colors=C_AX)
    ax.spines[["top", "right"]].set_visible(False)
    ax.legend(loc="upper left", fontsize=8.5, frameon=False)
    ax.set_title("초탄성(superelasticity) — NiTi 의 깃발 곡선 (개략)", fontsize=11.5, color=C_AX, pad=8)
    fig.subplots_adjust(left=0.12, right=0.97, top=0.9, bottom=0.13)
    save(fig, "superelasticity")


def fig_invar_valley():
    """Fe-Ni 팽창 골짜기 — CTE vs Ni%(인바 효과, 36%에서 최소) (개략)."""
    fig, ax = plt.subplots(figsize=(8.2, 5.0))
    ni = [30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 55, 64]
    # 42·48 은 상용 합금 20~100 °C 평균(4.8~5.3 · 8.5)에 맞춘다
    cte = [12.0, 7.0, 3.0, 1.2, 2.5, 3.8, 5.0, 6.4, 7.6, 8.5, 9.4, 11.3, 13.0]
    ax.plot(ni, cte, color=C_A, lw=2.4, marker="o", ms=3.5, zorder=3)
    ax.plot(36, 1.2, "o", color=C_M, ms=9, zorder=5)
    ax.annotate("Invar 36 — CTE ~1.2 (골짜기 바닥)", xy=(36, 1.2), xytext=(38.5, -1.6),
                fontsize=8.2, color=C_M, arrowprops=dict(arrowstyle="->", color=C_M, lw=0.9))
    for x, yv, lab in [(42, 5.0, "42 합금\n(리드프레임)"), (48, 8.5, "48 합금\n(연질유리 실링)")]:
        ax.plot(x, yv, "s", color=C_AX, ms=6, zorder=4)
        ax.annotate(lab, xy=(x, yv), xytext=(x - 1.3, yv + 1.8), fontsize=7.3, color=C_AX, ha="center",
                    arrowprops=dict(arrowstyle="->", color=C_MUTE, lw=0.7))
    ax.axhline(12, color=C_MUTE, lw=0.8, ls=":")
    ax.text(31.6, 12.35, "보통 강 ~12", fontsize=7.4, color=C_MUTE)
    ax.text(29.5, 15.3, "※ Kovar(Fe-29Ni-17Co)는 3원계 — CTE ~5 로 붕규산유리에 정합(별도 계열)",
            fontsize=6.8, color=C_MUTE)
    ax.set_xlabel("Ni 함량 (wt%)", fontsize=10, color=C_AX)
    ax.set_ylabel("선팽창계수 CTE (ppm/K, 20~100 °C)", fontsize=10, color=C_AX)
    ax.set_xlim(28, 66); ax.set_ylim(-3, 16.5)
    ax.tick_params(labelsize=8, colors=C_AX)
    ax.spines[["top", "right"]].set_visible(False)
    ax.set_title("인바 효과 — Fe-Ni 팽창의 골짜기 (개략)", fontsize=11.5, color=C_AX, pad=8)
    fig.subplots_adjust(left=0.11, right=0.97, top=0.9, bottom=0.12)
    save(fig, "invar-valley")


def fig_banana_diagram():
    """AHSS 바나나 다이어그램 — 인장강도 vs 총연신율. 강도↑ 연신↓ 역상관 + 3세대가 빈칸을 채움 (개략)."""
    fig, ax = plt.subplots(figsize=(9.2, 5.6))
    pts = [
        (300, 42, "연강·IF", 0), (340, 38, "BH", 0), (400, 33, "IF-HS", 0),
        (450, 27, "HSLA", 1), (550, 23, "HSLA590", 1),
        (600, 21, "DP600", 2), (780, 15, "DP780", 2), (980, 8, "DP980", 2),
        (700, 27, "TRIP700", 2), (780, 24, "TRIP780", 2),
        (800, 11, "CP800", 2), (1200, 5, "MART1200", 2), (1500, 4, "PHS·MART1500", 2),
        (950, 50, "TWIP", 3), (1050, 44, "TWIP", 3),
        (1000, 28, "Q&P·3세대", 3), (1180, 23, "Medium-Mn", 3),
    ]
    colors = {0: C_MUTE, 1: C_A, 2: C_M, 3: "#2f8f5f"}
    labels_grp = {0: "연강·BH", 1: "재래 HSLA", 2: "AHSS 1세대 (DP·TRIP·CP·MART)", 3: "AHSS 3세대·TWIP"}
    seen = set()
    for uts, el, lab, grp in pts:
        ax.scatter(uts, el, s=54, color=colors[grp], alpha=0.85, edgecolor="white", lw=0.6, zorder=4,
                   label=labels_grp[grp] if grp not in seen else None)
        seen.add(grp)
        ax.annotate(lab, (uts, el), textcoords="offset points", xytext=(0, 7), fontsize=6.4, color=C_AX, ha="center",
                    bbox=dict(fc="white", ec="none", alpha=0.85, pad=0.6), zorder=3)
    bx = np.linspace(300, 1600, 60)
    by = 55 * (300 / bx) ** 1.4
    ax.plot(bx, by, color=C_MUTE, lw=1.1, ls="--", alpha=0.7, zorder=2)
    ax.text(1230, 12, "재래강의 '바나나'\n강도↑ → 연신↓", fontsize=7.6, color=C_MUTE)
    ax.annotate("3세대·TWIP 가\n바나나 위 빈칸을 채움", xy=(1010, 41), xytext=(1130, 34), fontsize=7.8, color="#2f8f5f",
                arrowprops=dict(arrowstyle="->", color="#2f8f5f", lw=0.8))
    ax.set_xlabel("인장강도 UTS (MPa)", fontsize=10, color=C_AX)
    ax.set_ylabel("총 연신율 (%)", fontsize=10, color=C_AX)
    ax.set_xlim(200, 1680); ax.set_ylim(0, 64)
    ax.tick_params(labelsize=8, colors=C_AX)
    ax.spines[["top", "right"]].set_visible(False)
    ax.legend(loc="upper right", fontsize=7.6, frameon=False)
    ax.set_title("AHSS 바나나 다이어그램 — 강도와 연성의 줄다리기 (개략)", fontsize=11.5, color=C_AX, pad=8)
    fig.subplots_adjust(left=0.08, right=0.97, top=0.9, bottom=0.11)
    save(fig, "banana-diagram")


def fig_carbide_cobalt():
    """초경합금 — Co 함량 vs 경도·인성 트레이드오프 (Co↑ → 경도↓·인성↑) (개략)."""
    fig, ax = plt.subplots(figsize=(8.6, 5.2))
    co = [6, 10, 15, 20, 25]
    hv = [1600, 1500, 1350, 1150, 980]
    kic = [9.5, 11, 13, 15.5, 18]
    ax.plot(co, hv, color=C_M, lw=2.3, marker="o", ms=5.5, zorder=3)
    ax.set_xlabel("Co 결합상 함량 (wt%)", fontsize=10, color=C_AX)
    ax.set_ylabel("비커스 경도 HV", fontsize=10, color=C_M)
    ax.tick_params(axis="y", labelcolor=C_M, labelsize=8)
    ax.tick_params(axis="x", labelsize=8, colors=C_AX)
    ax.set_xlim(4, 27); ax.set_ylim(800, 1760)
    ax2 = ax.twinx()
    ax2.plot(co, kic, color=C_A, lw=2.3, marker="s", ms=5.5, zorder=3)
    ax2.set_ylabel("파괴인성 $K_{IC}$ (MPa$\\sqrt{\\mathrm{m}}$)", fontsize=10, color=C_A)
    ax2.tick_params(axis="y", labelcolor=C_A, labelsize=8)
    ax2.set_ylim(8, 20)
    ax.spines["top"].set_visible(False); ax2.spines["top"].set_visible(False)
    ax.annotate("6% — 절삭 인서트\n(경도·내마모)", xy=(6, 1600), xytext=(7.3, 1650), fontsize=7.2, color=C_M,
                arrowprops=dict(arrowstyle="->", color=C_M, lw=0.7))
    ax.annotate("20~25% — 광산·프레스 다이\n(충격·인성)", xy=(24, 1000), xytext=(13.5, 880), fontsize=7.2, color=C_A,
                arrowprops=dict(arrowstyle="->", color=C_A, lw=0.7))
    ax.text(15, 1720, "● 경도 HV", fontsize=8.2, color=C_M, ha="center")
    ax.text(21, 1720, "■ 인성 K_IC", fontsize=8.2, color=C_A, ha="center")
    ax.set_title("초경합금(WC-Co) — Co 가 경도와 인성을 맞바꾼다 (개략, ~1 μm WC)", fontsize=11, color=C_AX, pad=8)
    fig.subplots_adjust(left=0.10, right=0.88, top=0.9, bottom=0.11)
    save(fig, "carbide-cobalt")


def fig_nylon_moisture():
    """폴리아미드 흡습 — 습도에 따른 강도·강성 저하(가소화). 신율·인성은 반대로 상승 (개략, PA66)."""
    fig, ax = plt.subplots(figsize=(8.6, 5.0))
    rh = [0, 20, 50, 80, 100]
    strength = [100, 88, 71, 60, 52]
    modulus = [100, 78, 47, 35, 30]
    ax.plot(rh, strength, color=C_M, lw=2.3, marker="o", ms=5.5, label="인장강도")
    ax.plot(rh, modulus, color=C_A, lw=2.3, marker="s", ms=5.5, label="탄성률(강성)")
    ax.axvline(50, color=C_MUTE, lw=0.8, ls=":")
    ax.text(51.5, 95, "표준 조습\n(50% RH)", fontsize=7.2, color=C_MUTE)
    ax.annotate("흡습하면 신율·충격인성은 반대로 크게 오름\n(가소화 — 물이 사슬 사이 윤활)", xy=(82, 42), xytext=(16, 26),
                fontsize=7.6, color="#2f8f5f", arrowprops=dict(arrowstyle="->", color="#2f8f5f", lw=0.8))
    ax.set_xlabel("상대습도 / 흡습 수준 (%)", fontsize=10, color=C_AX)
    ax.set_ylabel("물성 유지율 (건조 DAM = 100%)", fontsize=10, color=C_AX)
    ax.set_xlim(-3, 103); ax.set_ylim(20, 106)
    ax.tick_params(labelsize=8, colors=C_AX)
    ax.spines[["top", "right"]].set_visible(False)
    ax.legend(loc="upper right", fontsize=8.4, frameon=False)
    ax.set_title("폴리아미드(나일론) 흡습 효과 — 강도·강성은 내리고 인성은 올린다 (개략, PA66)", fontsize=10.5, color=C_AX, pad=8)
    fig.subplots_adjust(left=0.10, right=0.97, top=0.9, bottom=0.11)
    save(fig, "nylon-moisture")


def fig_cfrp_laminate():
    """CFRP 적층 설계 — 층 배향에 따른 면내 강성(Ex). 같은 재료라도 층 방향이 강성을 정한다 (개략)."""
    fig, ax = plt.subplots(figsize=(8.8, 5.0))
    rows = [
        ("UD 0° (섬유 방향)", 130, "최고 강성"),
        ("[0/90] 크로스플라이", 70, "두 방향 균형"),
        ("준등방 [0/±45/90]", 50, "면내 등방(기본)"),
        ("±45°", 17, "전단·비틀림 담당"),
        ("UD 90° (횡방향)", 9, "최저(수지 지배)"),
    ]
    y = np.arange(len(rows))[::-1]
    for yi, (name, E, note) in zip(y, rows):
        ax.barh(yi, E, height=0.56, color=C_A, alpha=0.82)
        ax.text(-2, yi, name, va="center", ha="right", fontsize=8.4, color=C_AX)
        ax.text(E + 2, yi, f"{E} GPa", va="center", fontsize=8.2, color=C_A, fontweight="bold")
        ax.text(E + 22, yi, note, va="center", fontsize=7.0, color=C_MUTE)
    ax.axvline(70, color=C_MUTE, lw=0.8, ls=":")
    ax.text(71, len(rows) - 0.42, "Al ~70 참고", fontsize=7.0, color=C_MUTE)
    ax.set_xlabel("면내 탄성률 Ex (GPa) — 탄소/에폭시 UD E₁~130 · E₂~9 기준", fontsize=9.2, color=C_AX)
    ax.set_xlim(0, 165); ax.set_ylim(-0.8, len(rows) - 0.05)
    ax.set_yticks([]); ax.tick_params(labelsize=8, colors=C_AX)
    ax.spines[["top", "right", "left"]].set_visible(False)
    ax.set_title("CFRP 적층 설계 — 층 방향이 강성을 만든다 (개략)", fontsize=11, color=C_AX, pad=8)
    fig.subplots_adjust(left=0.23, right=0.97, top=0.9, bottom=0.12)
    save(fig, "cfrp-laminate")


def fig_galling_mechanism():
    """갈링(응착 마모) 3단계 — 돌기 접촉 → 냉간압접(응착) → 찢김·전이. 기구 모식 (개략)."""
    fig, axes = plt.subplots(1, 3, figsize=(9.6, 3.7))
    steps = ["① 돌기 접촉", "② 응착 (냉간압접)", "③ 찢김·전이"]
    for k, (ax, title) in enumerate(zip(axes, steps)):
        xs = np.linspace(0, 1, 200)
        top = 0.62 + 0.03 * np.sin(xs * 40) + 0.02 * np.sin(xs * 13)
        bot = 0.38 - 0.03 * np.sin(xs * 38 + 1) - 0.02 * np.sin(xs * 11)
        ax.fill_between(xs, top, 0.98, color="#b9c2cc", alpha=0.9)
        ax.fill_between(xs, 0.02, bot, color="#cdd4dc", alpha=0.9)
        ax.plot(xs, top, color=C_AX, lw=1.0); ax.plot(xs, bot, color=C_AX, lw=1.0)
        ax.annotate("", xy=(0.86, 0.82), xytext=(0.56, 0.82), arrowprops=dict(arrowstyle="-|>", color=C_M, lw=1.6))
        ax.annotate("", xy=(0.14, 0.18), xytext=(0.44, 0.18), arrowprops=dict(arrowstyle="-|>", color=C_M, lw=1.6))
        if k == 0:
            ax.plot(0.5, 0.5, "o", color=C_M, ms=6, zorder=5)
            ax.text(0.5, 0.06, "돌기끼리 실접촉\n(진실 접촉면적 작음)", ha="center", fontsize=7.2, color=C_MUTE)
        elif k == 1:
            ax.add_patch(Circle((0.5, 0.5), 0.05, facecolor=C_M, alpha=0.4, edgecolor=C_M, lw=1.3, zorder=5))
            ax.text(0.5, 0.06, "국부 압력·청정면 →\n원자결합(냉간압접)", ha="center", fontsize=7.2, color=C_MUTE)
        else:
            ax.add_patch(Polygon([(0.6, 0.4), (0.68, 0.5), (0.62, 0.6), (0.53, 0.5)], facecolor="#cdd4dc", edgecolor=C_M, lw=1.3, zorder=5))
            ax.text(0.5, 0.06, "약한 쪽이 뜯겨 상대면에 전이\n→ 표면 융기·긁힘(galled)", ha="center", fontsize=7.2, color=C_MUTE)
        ax.set_title(title, fontsize=10, color=C_AX, fontweight="bold")
        ax.set_xlim(0, 1); ax.set_ylim(0, 1); ax.set_aspect("equal"); ax.axis("off")
    fig.suptitle("갈링(응착 마모) — 같은 금속끼리 눌러 미끄러지면 들러붙어 뜯긴다 (개략)", fontsize=11, color=C_AX, y=1.0)
    fig.subplots_adjust(left=0.02, right=0.98, top=0.8, bottom=0.03, wspace=0.08)
    save(fig, "galling-mechanism")


def fig_modulus_temperature():
    """H6 W3-6 — 탄성계수-온도 곡선 위에 Tg·Tm·HDT 의 위치를 한 장에 얹는다.
    비정질과 반결정이 Tg 이후 갈리는 것이 이 그림의 논지."""
    fig, ax = plt.subplots(figsize=(9.2, 5.4))
    T = np.linspace(0, 320, 600)

    def sig(t, c, w):          # 부드러운 급락(로그 스케일용)
        return 1.0 / (1.0 + np.exp((t - c) / w))

    tg, tm = 150.0, 250.0
    # 비정질: Tg 에서 3 decade 급락 후 계속 흐름
    amor = 10 ** (0.5 + (-3.4) * (1 - sig(T, tg, 7)) - 1.2 * np.clip((T - tg - 25) / 120, 0, None))
    # 반결정: Tg 에서 반 decade 만 떨어지고 결정부가 버팀 → Tm 에서 붕괴.
    #   HDT 문턱을 Tm 직전에서 통과해야 "반결정 HDT 는 Tg 보다 훨씬 높다"는 본문과 맞는다.
    semi = 10 ** (0.5 + (-0.55) * (1 - sig(T, tg, 9)) + (-3.6) * (1 - sig(T, tm, 6)))

    ax.semilogy(T, amor, color=C_A, lw=2.6, label="비정질 (PC·PMMA·PEI)")
    ax.semilogy(T, semi, color=C_M, lw=2.6, label="반결정 (PA·POM·PEEK)")

    # Tg / Tm 세로선
    ax.axvline(tg, color=C_MUTE, ls="--", lw=1.3)
    ax.axvline(tm, color=C_MUTE, ls="--", lw=1.3)
    ax.text(tg, 13.5, "$T_g$\n유리전이", ha="center", va="bottom", fontsize=10, color=C_AX, fontweight="bold")
    ax.text(tm, 13.5, "$T_m$\n융점", ha="center", va="bottom", fontsize=10, color=C_AX, fontweight="bold")

    # HDT — 규정 처짐에 이르는 강성 문턱을 가로선으로, 두 곡선과의 교점에 마커
    thr = 0.55
    ax.axhline(thr, color=C_G, ls=":", lw=1.8)
    ax.text(6, thr * 1.5, "HDT 판정 문턱\n(규정 하중에서 규정 처짐)", fontsize=8.6, color=C_G, va="bottom")
    # dx/dy 는 Tg·Tm 라벨(그래프 상단)과 겹치지 않도록 배치 — 반결정 쪽은 왼쪽 아래로 뺀다.
    for curve, col, lab, dx, dy in ((amor, C_A, "비정질 HDT\n(Tg 직전)", -46, 7.0),
                                    (semi, C_M, "반결정 HDT\n(Tg 훨씬 위)", -52, 0.22)):
        idx = int(np.argmax(curve < thr))
        if idx > 0:
            ax.plot(T[idx], curve[idx], "o", color=col, ms=9, mec="white", mew=1.6, zorder=6)
            ax.annotate(lab, xy=(T[idx], curve[idx]), xytext=(T[idx] + dx, curve[idx] * dy),
                        fontsize=8.8, color=col, fontweight="bold", ha="center",
                        arrowprops=dict(arrowstyle="-|>", color=col, lw=1.2))

    # 상태 영역 음영
    ax.axvspan(0, tg, color=C_A, alpha=0.05)
    ax.axvspan(tg, tm, color=C_G, alpha=0.06)
    ax.axvspan(tm, 320, color=C_M, alpha=0.05)
    ax.text(tg / 2, 3.0e-4, "유리 상태\n(사슬 고정)", ha="center", fontsize=8.6, color=C_MUTE)
    ax.text((tg + tm) / 2, 1.6e-2, "고무 상태\n(비정질부 유동)", ha="center", fontsize=8.6, color=C_MUTE)
    ax.text(287, 3.0e-4, "용융", ha="center", fontsize=8.6, color=C_MUTE)

    ax.set_xlabel("온도 (°C)", fontsize=10, color=C_AX)
    ax.set_ylabel("탄성계수 (GPa, 로그 눈금)", fontsize=10, color=C_AX)
    ax.set_xlim(0, 320); ax.set_ylim(1e-4, 12)
    # 로그 눈금 라벨을 직접 지정 — mathtext 기본 폰트에 U+2212(−)가 없어 tofu(¤) 로 깨진다.
    ax.set_yticks([1e-4, 1e-3, 1e-2, 1e-1, 1e0, 1e1])
    ax.set_yticklabels(["0.0001", "0.001", "0.01", "0.1", "1", "10"])
    ax.legend(loc="upper right", fontsize=9, framealpha=0.95, bbox_to_anchor=(0.995, 0.62))
    ax.grid(alpha=0.25, which="both")
    ax.set_title("Tg·Tm·HDT 는 어디에 있나 — 탄성계수가 온도에 따라 떨어지는 방식 (개략)",
                 fontsize=11.5, color=C_AX, fontweight="bold", pad=42)
    fig.tight_layout()
    save(fig, "modulus-temperature")


def fig_conductivity_strength():
    """H6 W3-6 — %IACS ↔ 강도의 줄다리기. 석출강화가 그 상충을 깨는 예외임을 보인다."""
    fig, (ax, ax2) = plt.subplots(1, 2, figsize=(11.6, 4.9), gridspec_kw={"width_ratios": [1.25, 1]})

    # ── (좌) 전도도-강도 산점 ──
    pts = [
        ("순동 C11000", 101, 70, C_G, "고용 원소 없음"),
        ("CuCrZr", 82, 400, C_M, "석출강화"),
        ("Cu-Fe-P", 65, 420, C_M, None),
        ("황동 C26000", 28, 105, C_A, "Zn 고용"),
        ("인청동 C51000", 20, 140, C_A, None),
        ("베릴륨동 C17200", 22, 1050, C_A, "고용+시효"),
        ("양백 C75200", 9, 170, C_A, None),
        ("알루미늄 1350", 61, 30, C_AX, "경량 도체"),
    ]
    # 라벨 위치를 점마다 지정 — 자동 배치는 좌하단 군집에서 겹친다(시각검수 발견).
    LBL = {"순동 C11000": (-6, 0.72, "right"), "CuCrZr": (3, 0.80, "left"),
           "Cu-Fe-P": (-3, 1.30, "right"), "황동 C26000": (2.5, 0.74, "left"),
           "인청동 C51000": (2.5, 1.28, "left"), "베릴륨동 C17200": (3, 0.90, "left"),
           "양백 C75200": (-4, 1.2, "left"), "알루미늄 1350": (3, 1.0, "left")}
    for name, iacs, sy, col, note in pts:
        ax.scatter(iacs, sy, s=110, color=col, edgecolor="white", lw=1.4, zorder=5)
        dx, fy, ha = LBL[name]
        ax.annotate(name, (iacs, sy), xytext=(iacs + dx, sy * fy), fontsize=8.4, color=C_AX, ha=ha,
                    bbox=dict(fc="white", ec="none", alpha=0.85, pad=0.6), zorder=4)

    # 상충 추세선(고용강화 경로) — 설명은 점이 없는 우하단 공백에
    xs = np.linspace(8, 100, 100)
    ax.plot(xs, 1400 / (xs ** 0.62), color=C_MUTE, ls="--", lw=1.5, alpha=0.8)
    ax.text(6, 40, "고용·가공강화 경로\n— 강도를 얻으면 전도도를 잃는다",
            fontsize=8.6, color=C_MUTE, ha="left")
    ax.annotate("석출강화는 이 선을 벗어난다\n(격자를 비우고 석출물로 막는다)",
                xy=(82, 400), xytext=(46, 780), fontsize=9, color=C_M, fontweight="bold",
                arrowprops=dict(arrowstyle="-|>", color=C_M, lw=1.5,
                                connectionstyle="arc3,rad=-0.25"))
    ax.set_xlabel("전기전도도 (%IACS)", fontsize=10, color=C_AX)
    ax.set_ylabel("항복강도 $σ_y$ (MPa)", fontsize=10, color=C_AX)
    ax.set_yscale("log"); ax.set_xlim(0, 112); ax.set_ylim(20, 2000)
    ax.grid(alpha=0.25, which="both")
    ax.set_title("강도와 전도도의 줄다리기 (구리 합금 계열)", fontsize=10.6, color=C_AX, fontweight="bold")

    # ── (우) 비데만-프란츠: 전기 ↔ 열 전도 비례 ──
    mats = [("Cu", 101, 400), ("Al", 61, 237), ("황동", 28, 120),
            ("Ni", 25, 91), ("탄소강", 12, 50), ("SS 304", 2.4, 16), ("Ti", 3.1, 7)]
    xi = [m[1] for m in mats]; yi = [m[2] for m in mats]
    ax2.scatter(xi, yi, s=105, color=C_A, edgecolor="white", lw=1.4, zorder=5)
    for n, x, y in mats:
        # Cu 는 우측 끝이라 라벨을 왼쪽으로 (경계 밖 잘림 방지 — 시각검수 발견)
        ha, fx = ("right", 0.84) if n == "Cu" else ("left", 1.18)
        ax2.annotate(n, (x, y), xytext=(x * fx, y * 0.84), fontsize=8.6, color=C_AX, ha=ha,
                     bbox=dict(fc="white", ec="none", alpha=0.85, pad=0.6), zorder=3)
    xf = np.linspace(2, 110, 50)
    ax2.plot(xf, 4.0 * xf, color=C_MUTE, ls="--", lw=1.5)
    ax2.text(2.6, 300, "비데만–프란츠\n전기가 잘 통하면\n열도 잘 통한다", fontsize=8.8, color=C_MUTE)
    ax2.set_xscale("log"); ax2.set_yscale("log")
    ax2.set_xlim(1.8, 150); ax2.set_ylim(4, 700)
    ax2.set_xlabel("전기전도도 (%IACS)", fontsize=10, color=C_AX)
    ax2.set_ylabel("열전도도 (W/m·K)", fontsize=10, color=C_AX)
    ax2.grid(alpha=0.25, which="both")
    ax2.set_title("전기전도도 ↔ 열전도도", fontsize=10.6, color=C_AX, fontweight="bold")

    fig.tight_layout()
    save(fig, "conductivity-strength")


def fig_binary_phase_diagram():
    """일반 2성분 공정 상태도 — 액상선/고상선/용해도선·공정점·지렛대 법칙 (개략)."""
    fig, ax = plt.subplots(figsize=(9.0, 5.8))
    TA, TB, TE, CE = 700.0, 600.0, 350.0, 62.0
    CaE, CbE = 18.0, 92.0          # 공정 온도에서 α·β 최대 고용도

    xL1 = np.linspace(0, CE, 200)
    yL1 = TA + (TE - TA) * (xL1 / CE) ** 1.15          # A 쪽 액상선
    xL2 = np.linspace(CE, 100, 200)
    yL2 = TE + (TB - TE) * ((xL2 - CE) / (100 - CE)) ** 1.15
    xS1 = np.linspace(0, CaE, 120); yS1 = TA + (TE - TA) * (xS1 / CaE) ** 0.9
    xS2 = np.linspace(CbE, 100, 120); yS2 = TE + (TB - TE) * ((xS2 - CbE) / (100 - CbE)) ** 0.9
    ys = np.linspace(20, TE, 120)
    xv1 = CaE * (ys / TE) ** 0.55                        # α 용해도선(solvus)
    xv2 = 100 - (100 - CbE) * (ys / TE) ** 0.55          # β 용해도선

    ax.plot(xL1, yL1, color=C_M, lw=2.4, zorder=4)
    ax.plot(xL2, yL2, color=C_M, lw=2.4, zorder=4)
    ax.plot(xS1, yS1, color=C_A, lw=2.2, zorder=4)
    ax.plot(xS2, yS2, color=C_A, lw=2.2, zorder=4)
    ax.plot(xv1, ys, color=C_G, lw=2.0, ls="--", zorder=4)
    ax.plot(xv2, ys, color=C_G, lw=2.0, ls="--", zorder=4)
    ax.plot([CaE, CbE], [TE, TE], color=C_AX, lw=2.6, zorder=5)
    ax.plot(CE, TE, "o", color=C_M, ms=9, zorder=7, mec="white", mew=1.2)

    ax.fill_between(np.concatenate([xL1, xL2]), np.concatenate([yL1, yL2]), 760, color="#f6dcd8", zorder=1)
    ax.fill_betweenx(ys, 0, xv1, color="#dbe8f5", zorder=1)
    ax.fill_betweenx(ys, xv2, 100, color="#dbe8f5", zorder=1)
    ax.fill_betweenx(ys, xv1, xv2, color="#eef1f4", zorder=0)

    lab = dict(fontsize=10.5, color=C_AX, ha="center", va="center", zorder=8)
    ax.text(50, 715, "액체 (L)", **lab)
    ax.text(42, 415, "L + α", fontsize=9.5, color=C_AX, ha="center", zorder=8)
    ax.text(86, 452, "L + β", fontsize=9.5, color=C_AX, ha="center", zorder=8)
    ax.text(6, 190, "α", fontsize=12, color=C_A, ha="center", zorder=8)
    ax.text(96.5, 190, "β", fontsize=12, color=C_A, ha="center", zorder=8)
    ax.text(55, 165, "α + β  (공정 조직)", fontsize=10, color=C_AX, ha="center", zorder=8)

    ax.annotate("액상선 (liquidus)\n— 위는 전부 액체", xy=(34, 545), xytext=(28, 676),
                fontsize=8, color=C_M, ha="center",
                arrowprops=dict(arrowstyle="->", color=C_M, lw=0.9), zorder=9)
    ax.annotate("고상선 (solidus)\n— 아래는 전부 고체", xy=(13, 480), xytext=(29, 302),
                fontsize=8, color=C_A, ha="center",
                arrowprops=dict(arrowstyle="->", color=C_A, lw=0.9), zorder=9)
    ax.annotate("용해도선 (solvus)\n— 식으면 고용 한계가 줄어\n두 번째 상이 석출한다", xy=(8.5, 175), xytext=(31, 205),
                fontsize=7.8, color=C_G, ha="center",
                arrowprops=dict(arrowstyle="->", color=C_G, lw=0.9), zorder=9)
    ax.annotate("공정점 (eutectic)\n액체 → α + β 가 한 온도에서 동시에", xy=(CE, TE), xytext=(78, 292),
                fontsize=8.2, color=C_M, ha="center",
                arrowprops=dict(arrowstyle="->", color=C_M, lw=1.0), zorder=9)

    # 지렛대 법칙 — 타이라인
    # np.interp 는 xp 가 증가해야 한다 — 액상선·고상선은 온도가 감소하므로 뒤집어 넣는다.
    Tt = 520.0
    xa = float(np.interp(Tt, yS1[::-1], xS1[::-1]))
    xl = float(np.interp(Tt, yL1[::-1], xL1[::-1]))
    Ct = xa + 0.45 * (xl - xa)          # 합금 조성은 반드시 타이라인 안쪽
    ax.plot([xa, xl], [Tt, Tt], color="#2f8f5f", lw=1.8, ls=(0, (4, 2)), zorder=6)
    for xx in (xa, xl):
        ax.plot([xx], [Tt], "o", color="#2f8f5f", ms=5, zorder=7)
    ax.plot([Ct], [Tt], "D", color="#2f8f5f", ms=6.5, zorder=7)
    ax.plot([Ct, Ct], [20, Tt], color="#2f8f5f", lw=0.8, ls=":", zorder=3)
    ax.annotate("지렛대 법칙 — 타이라인 위에서\n고체 비율 = 오른쪽 팔 / 전체 길이",
                xy=(xl, Tt), xytext=(58, 612), fontsize=7.8, color="#2f8f5f", ha="center",
                arrowprops=dict(arrowstyle="->", color="#2f8f5f", lw=0.9), zorder=9)

    ax.set_xlim(0, 100); ax.set_ylim(20, 760)
    ax.set_xlabel("조성 — B 함량 (wt%)", fontsize=10, color=C_AX)
    ax.set_ylabel("온도 (임의 단위)", fontsize=10, color=C_AX)
    ax.set_xticks([0, 20, 40, 60, 80, 100])
    ax.set_xticklabels(["순수 A", "20", "40", "60", "80", "순수 B"])
    ax.set_yticks([])
    ax.tick_params(labelsize=8.5, colors=C_AX)
    ax.spines[["top", "right"]].set_visible(False)
    ax.set_title("2성분 공정 상태도 읽는 법 — 어떤 상이, 얼마나 (개략)", fontsize=11.5, color=C_AX, pad=8)
    fig.subplots_adjust(left=0.10, right=0.97, top=0.9, bottom=0.11)
    save(fig, "binary-phase-diagram")


def _pren_from_db():
    """materials.json 조성 → PREN. 앱 prenOf() 와 같은 식(Cr+3.3Mo+16N, N 결측=0 하한)."""
    import json
    p = os.path.join(os.path.dirname(__file__), "..", "client", "public", "materials.json")
    with open(p, encoding="utf-8") as f:
        raw = json.load(f)
    mats = raw if isinstance(raw, list) else raw["materials"]
    by = {m["name"]: m for m in mats}

    def mid(s):
        if s is None:
            return None
        t = str(s).replace("≤", "").replace("<", "").replace(">", "").strip()
        if "balance" in t.lower():
            return None
        parts = []
        for piece in t.split("~"):
            try:
                parts.append(float(piece))
            except ValueError:
                return None
        return sum(parts) / len(parts) if parts else None

    def pren(name):
        m = by.get(name)
        if m is None:
            raise KeyError("재료 없음: " + name)          # 조용한 누락 금지
        c = m.get("composition") or {}
        cr = mid(c.get("Cr"))
        if cr is None:
            raise KeyError("Cr 없음: " + name)
        mo = mid(c.get("Mo")) or 0.0
        n = mid(c.get("N"))
        return round(cr + 3.3 * mo + 16 * (n or 0.0), 1), (n is None)
    return pren


def fig_pren_ladder():
    """PREN 사다리 — 등급별 공식 저항 당량과 해석 밴드 (조성 계산값)."""
    pren = _pren_from_db()
    rows = [
        ("AISI 410 — Annealed (Wrought)", "410 (마르텐사이트)", C_MUTE),
        ("AISI 430 — Annealed (Wrought)", "430 (페라이트)", C_MUTE),
        ("17-4 PH (UNS S17400) — H900", "17-4 PH", C_MUTE),
        ("AISI 304 — Annealed (Wrought)", "304", C_A),
        ("AISI 440C — Q+T (1038°C OQ + 316°C)", "440C", C_MUTE),
        ("AISI 316 — Annealed (Wrought)", "316", C_A),
        ("2304 lean duplex", "2304 lean duplex", C_G),
        ("904L (N08904)", "904L", C_A),
        ("2205 Duplex Stainless", "2205 duplex", C_G),
        ("AL-6XN", "AL-6XN", C_A),
        ("ZERON 100 (UNS S32760, super-duplex stainless) — Solution annealed (W.Nr. 1.4501, ASTM A 240 Gr F55, PREN ≥40)", "ZERON 100", C_G),
        ("Superduplex 2507 (UNS S32750) — Wrought", "2507 super-duplex", C_G),
        ("254 SMO (S31254)", "254 SMO", C_A),
        ("654 SMO", "654 SMO", C_A),
    ]
    data = []
    for name, label, col in rows:
        v, nmiss = pren(name)
        data.append((label + (" *" if nmiss else ""), v, col))
    data.sort(key=lambda r: r[1])

    fig, ax = plt.subplots(figsize=(9.4, 6.2))
    ys = np.arange(len(data))
    ax.barh(ys, [d[1] for d in data], color=[d[2] for d in data], height=0.62, zorder=3, alpha=0.9)
    for y, (label, v, _c) in zip(ys, data):
        ax.text(v + 0.7, y, f"{v:.1f}", va="center", fontsize=8.6, color=C_AX, zorder=5)
    ax.set_yticks(ys)
    ax.set_yticklabels([d[0] for d in data], fontsize=9)

    bands = [(0, 20, "연안·간헐 염화물 미만", "#f2f4f6"), (20, 30, "연안·간헐 염화물 급", "#e8f0f8"),
             (30, 40, "해수·공정수 급", "#dce9f6"), (40, 62, "상시 침지·초내식 급", "#cfe1f3")]
    for x0, x1, lab, col in bands:
        ax.axvspan(x0, x1, color=col, zorder=0)
        ax.text((x0 + x1) / 2, len(data) - 0.25, lab, fontsize=7.6, color=C_AX, ha="center", va="bottom", zorder=2)
    for xb in (20, 30, 40):
        ax.axvline(xb, color=C_MUTE, lw=0.9, ls=":", zorder=2)

    ax.set_xlim(0, 62); ax.set_ylim(-1.35, len(data) + 0.35)
    ax.set_xlabel("PREN = Cr + 3.3·Mo + 16·N  (조성에서 계산)", fontsize=10, color=C_AX)
    ax.tick_params(labelsize=8.5, colors=C_AX)
    ax.spines[["top", "right", "left"]].set_visible(False)
    ax.text(0.4, -1.05, "* 조성표에 질소(N) 미표기 → N=0 으로 둔 하한값 (실제는 이보다 높을 수 있다)",
            fontsize=7.2, color=C_MUTE)
    ax.text(61.5, -1.05, "청=오스테나이트 · 주황=듀플렉스 · 회색=페라이트/마르텐사이트/PH",
            fontsize=7.2, color=C_MUTE, ha="right")
    ax.set_title("PREN 사다리 — 등급을 염화물 저항 순으로 세우면 (개략 밴드)", fontsize=11.5, color=C_AX, pad=18)
    fig.subplots_adjust(left=0.22, right=0.97, top=0.9, bottom=0.11)
    save(fig, "pren-ladder")


# ── 2026-12 용어집 보충분 (uns-numbering · dislocation · crystal-structure · ttt-cct-diagram ·
#    true-stress-strain · bauschinger-effect · low-cycle-fatigue · deformation-mechanism-map ·
#    carbon-equivalent · material-index · spinodal-decomposition · metal-injection-molding ·
#    solidification-g-r · energy-density) ─────────────────────────────────────────────────────

def fig_uns_copper_ranges():
    """UNS 구리 번호대 — CDA Standard Designation for Wrought and Cast Copper Alloys (Rev. 2026-05-13) 계열표."""
    fam = {"순동": "#c2621f", "고동합금": "#d98a3a", "황동": "#d9a92e", "청동": "#8a6d3b",
           "구리-니켈": "#2f6fb0", "니켈실버(Cu-Ni-Zn)": "#7a9cc6", "구리-납": "#8a96a3", "특수": "#4a5568"}
    rows = [
        (1, [(10100, 15999, "순동"), (16000, 19999, "고동합금"), (20000, 49999, "황동"), (50000, 69999, "청동"),
             (70000, 73499, "구리-니켈"), (73500, 79999, "니켈실버(Cu-Ni-Zn)")]),
        (0, [(80000, 81399, "순동"), (81400, 83299, "고동합금"), (83300, 89999, "황동"), (90000, 95999, "청동"),
             (96000, 96999, "구리-니켈"), (97000, 97999, "니켈실버(Cu-Ni-Zn)"), (98000, 98999, "구리-납"), (99000, 99999, "특수")]),
    ]
    fig, ax = plt.subplots(figsize=(9.8, 3.6))
    for y, segs in rows:
        for lo, hi, name in segs:
            ax.barh(y, hi - lo + 1, left=lo, height=0.56, color=fam[name], edgecolor="white", lw=1.4)
            if hi - lo >= 5000:
                ax.text((lo + hi) / 2, y, name.split("(")[0], ha="center", va="center", fontsize=8.8,
                        color="white", fontweight="bold")
    ax.set_yticks([1, 0]); ax.set_yticklabels(["가공재\nC1xxxx–C7xxxx", "주조재\nC8xxxx–C9xxxx"], fontsize=9, color=C_AX)
    ax.set_xlim(10000, 100000); ax.set_ylim(-0.6, 1.6)
    ax.set_xticks(range(10000, 100001, 10000))
    ax.set_xticklabels([f"C{v // 1000}k" for v in range(10000, 100001, 10000)], fontsize=8.5, color=C_AX)
    ax.spines[["top", "right", "left"]].set_visible(False)
    handles = [Rectangle((0, 0), 1, 1, color=c) for c in fam.values()]
    ax.legend(handles, list(fam.keys()), ncol=4, fontsize=8, frameon=False, loc="upper center",
              bbox_to_anchor=(0.5, -0.16))
    ax.set_title("UNS 구리 번호대 — 번호의 자리만 보면 계열이 정해진다 (CDA 계열표)", fontsize=11, color=C_AX)
    save(fig, "uns-copper-ranges")


def fig_edge_dislocation():
    """칼날전위 — 여분 반평면·슬립면·⊥ 기호 (2D 원자 배열 개략)."""
    fig, ax = plt.subplots(figsize=(6.8, 4.8))
    dy = 0.9
    for j in range(-4, 1):                       # 아래쪽: 10 열
        for i in range(-5, 5):
            ax.add_patch(Circle((i + 0.5, j * dy), 0.2, color=C_A, alpha=0.85))
    for k in range(1, 5):                        # 위쪽: 11 열 — 가운데 열이 여분 반평면
        s = 1.0 - 0.06 * np.exp(-(k - 1) / 1.2)  # 핵 근처일수록 열 간격이 눌린다
        for i in range(-5, 6):
            col = C_M if i == 0 else C_A
            ax.add_patch(Circle((i * s, k * dy), 0.2, color=col, alpha=0.9))
    ax.axhline(0.45, color=C_AX, lw=1.0, ls="--")
    ax.text(0, 0.42, "⊥", fontsize=26, color=C_M, ha="center", va="center", fontweight="bold")
    ax.annotate("여분 반평면", xy=(0, 3.6), xytext=(-3.0, 4.45), fontsize=9.5, color=C_M,
                arrowprops=dict(arrowstyle="->", color=C_M, lw=1))
    ax.text(6.15, 0.0, "슬립면", fontsize=9, color=C_AX, va="center")
    ax.annotate("", xy=(4.6, 4.3), xytext=(2.6, 4.3), arrowprops=dict(arrowstyle="->", color=C_AX, lw=1.6))
    ax.annotate("", xy=(-4.6, -4.2), xytext=(-2.6, -4.2), arrowprops=dict(arrowstyle="->", color=C_AX, lw=1.6))
    ax.text(3.6, 4.48, "전단응력 τ", fontsize=8.5, color=C_AX, ha="center")
    ax.text(-2.4, -4.2, "τ", fontsize=8.5, color=C_AX, va="center")
    ax.text(0, -5.0, "전위선은 지면에 수직으로 뻗어 있다(⊥ = 그 단면)", fontsize=8.3, color=C_MUTE, ha="center")
    ax.set_xlim(-6.2, 7.6); ax.set_ylim(-5.3, 4.8); ax.set_aspect("equal"); ax.axis("off")
    ax.set_title("칼날전위 — 반 장 끼워진 원자면이 슬립면을 따라 한 줄씩 움직인다", fontsize=10.5, color=C_AX)
    save(fig, "edge-dislocation")


def _hcp_cell(ax):
    """HCP 육각기둥 (c/a = 1.633 이상값)."""
    c = 1.633
    ang = np.deg2rad(np.arange(0, 360, 60))
    hx, hy = np.cos(ang), np.sin(ang)
    for z in (0, c):
        ax.plot(list(hx) + [hx[0]], list(hy) + [hy[0]], [z] * 7, color=C_A, lw=1.6, alpha=0.9)
        ax.scatter(list(hx) + [0], list(hy) + [0], [z] * 7, s=130, c=C_A, depthshade=True,
                   edgecolors="white", linewidths=0.5)
    for x, y in zip(hx, hy):
        ax.plot([x, x], [y, y], [0, c], color=C_A, lw=1.1, alpha=0.6)
    ang2 = np.deg2rad([30, 150, 270]); r = 1 / np.sqrt(3)
    ax.scatter(r * np.cos(ang2), r * np.sin(ang2), [c / 2] * 3, s=130, c=C_M, depthshade=True,
               edgecolors="white", linewidths=0.5)


def fig_crystal_structures():
    """FCC·BCC·HCP 3D 단위격자 + 배위수·충진율·대표 금속."""
    fig = plt.figure(figsize=(10.2, 4.2))
    corners = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]
    specs = [
        ("FCC (면심입방)", "배위수 12 · 충진율 0.74\nAl · Cu · Ni · γ-Fe(오스테나이트)", C_G,
         [(0.5, 0.5, 0), (0.5, 0.5, 1), (0.5, 0, 0.5), (0.5, 1, 0.5), (0, 0.5, 0.5), (1, 0.5, 0.5)]),
        ("BCC (체심입방)", "배위수 8 · 충진율 0.68\nα-Fe(페라이트) · Cr · Mo · W · β-Ti", C_A, [(0.5, 0.5, 0.5)]),
    ]
    for n, (title, sub, col, extra) in enumerate(specs, start=1):
        ax = fig.add_subplot(1, 3, n, projection="3d")
        _cube_faces(ax, 1, col)
        _cube_edges(ax, 0, 0, 0, 1, 1, 1, col)
        ax.scatter(*zip(*corners), s=150, c=col, depthshade=True, edgecolors="white", linewidths=0.5)
        ax.scatter(*zip(*extra), s=150, c=C_M, depthshade=True, edgecolors="white", linewidths=0.5)
        ax.set_box_aspect((1, 1, 1)); ax.view_init(elev=18, azim=-58); ax.set_axis_off()
        ax.set_title(f"{title}\n{sub}", fontsize=9, color=C_AX)
    ax = fig.add_subplot(1, 3, 3, projection="3d")
    _hcp_cell(ax)
    ax.set_box_aspect((1, 1, 0.85)); ax.view_init(elev=16, azim=-60); ax.set_axis_off()
    ax.set_title("HCP (조밀육방)\n배위수 12 · 충진율 0.74\nα-Ti · Mg · Zn · Zr", fontsize=9, color=C_AX)
    fig.text(0.5, 0.02, "빨간 원자 = 모서리 밖 위치(면심·체심·HCP 중간층). FCC·HCP 는 같은 최밀충진, 쌓는 순서만 다르다(ABCABC vs ABAB).",
             ha="center", fontsize=8.2, color=C_MUTE)
    save(fig, "crystal-structures")


def fig_cct_curve():
    """TTT(항온) vs CCT(연속냉각) — CCT 곡선은 TTT 보다 늦고 낮게 놓인다."""
    fig, ax = plt.subplots(figsize=(7.0, 4.6))
    T = np.linspace(260, 720, 200)

    def c_curve(t_nose, T_nose, width):
        return t_nose * 10 ** (((T - T_nose) / width) ** 2)

    ttt_s = c_curve(1.0, 540, 170); ttt_f = ttt_s * 12
    cct_s = c_curve(4.0, 500, 170); cct_f = cct_s * 12
    ax.plot(ttt_s, T, color=C_MUTE, lw=1.4, ls="--"); ax.plot(ttt_f, T, color=C_MUTE, lw=1.0, ls=":")
    ax.plot(cct_s, T, color=C_G, lw=2.2); ax.plot(cct_f, T, color=C_G, lw=1.4, ls="--")
    t = np.logspace(-1, 5, 400)
    for tau, col, lab, pos in [(0.6, C_M, "급랭 → 마르텐사이트", (1.6, 178)),
                               (40, C_A, "중간 →\n베이나이트+마르텐사이트", (90, 163)),
                               (4000, "#6b7280", "서랭 → 페라이트+펄라이트", (1700, 655))]:
        Tc = 25 + 775 * np.exp(-t / tau)
        ax.plot(t, Tc, color=col, lw=1.6)
        ax.text(pos[0], pos[1], lab, fontsize=8, color=col)
    ax.axhline(230, color=C_M, lw=1, ls="-.")
    ax.text(2e4, 238, "Ms", color=C_M, fontsize=9)
    from matplotlib.lines import Line2D
    ax.legend([Line2D([], [], color=C_MUTE, ls="--"), Line2D([], [], color=C_G, lw=2.2),
               Line2D([], [], color=C_G, ls="--")],
              ["TTT 변태 시작(항온)", "CCT 변태 시작(연속냉각)", "CCT 변태 종료"],
              ncol=3, fontsize=8, frameon=False, loc="upper center", bbox_to_anchor=(0.5, -0.1))
    ax.set_xscale("log"); ax.set_xlim(0.1, 1e5); ax.set_ylim(150, 800)
    ax.set_xlabel("시간 (s, log)", fontsize=10.5, color=C_AX); ax.set_ylabel("온도 (°C)", fontsize=10.5, color=C_AX)
    ax.set_xticks([]); ax.set_yticks([]); ax.spines[["top", "right"]].set_visible(False)
    ax.set_title("CCT — 실제 냉각곡선이 지나는 길로 조직을 읽는다 (개략)", fontsize=10.5, color=C_AX)
    save(fig, "cct-curve")


def fig_true_vs_engineering():
    """공칭(engineering) vs 진(true) 응력–변형률 — Hollomon σt=K·εt^n, n=0.2 · Considère 네킹."""
    fig, ax = plt.subplots(figsize=(6.8, 4.4))
    K, n = 800.0, 0.2
    e_u = np.exp(n) - 1
    e1 = np.linspace(0.002, e_u, 200)
    st1 = K * np.log1p(e1) ** n
    se1 = st1 / (1 + e1)
    e2 = np.linspace(e_u, 0.34, 80)
    se2 = se1[-1] - (se1[-1] * 0.16) * ((e2 - e_u) / (0.34 - e_u)) ** 1.6
    st2 = K * np.log1p(e2) ** n * (1 + 0.55 * ((e2 - e_u) / (0.34 - e_u)))
    ax.plot(e1 * 100, se1, color=C_A, lw=2.2); ax.plot(e2 * 100, se2, color=C_A, lw=2.2)
    ax.plot(e1 * 100, st1, color=C_M, lw=2.2); ax.plot(e2 * 100, st2, color=C_M, lw=2.0, ls="--")
    ax.plot(e_u * 100, se1[-1], "o", color=C_AX, ms=6)
    ax.annotate("네킹 시작 = 공칭 UTS\n(Considère: dσt/dεt = σt)", xy=(e_u * 100, se1[-1]), xytext=(9, 290),
                fontsize=8.5, color=C_AX, arrowprops=dict(arrowstyle="->", color=C_AX, lw=0.9))
    ax.text(29, se2[-1] - 50, "공칭응력", color=C_A, fontsize=10, fontweight="bold")
    ax.text(15, 620, "진응력", color=C_M, fontsize=10, fontweight="bold")
    ax.text(0.6, 90, "균일변형 구간: σt = σ(1+ε) · εt = ln(1+ε)\n네킹 이후(점선)는 국부 단면 측정이 필요",
            fontsize=8.3, color=C_MUTE)
    ax.set_xlabel("공칭 변형률 (%)", fontsize=10.5, color=C_AX); ax.set_ylabel("응력 (MPa)", fontsize=10.5, color=C_AX)
    ax.set_xlim(0, 36); ax.set_ylim(0, 980); ax.spines[["top", "right"]].set_visible(False)
    ax.tick_params(colors=C_AX, labelsize=9)
    ax.set_title("공칭 vs 진 응력–변형률 (K = 800 MPa, n = 0.2 가정 개략)", fontsize=10.5, color=C_AX)
    save(fig, "true-vs-engineering")


def fig_bauschinger():
    """바우싱거 효과 — 인장 소성 후 역방향 항복이 원래보다 낮다."""
    fig, ax = plt.subplots(figsize=(6.6, 4.6))
    ax.plot([0, 0.2], [0, 1.0], color=C_A, lw=2.2)
    e = np.linspace(0.2, 2.0, 100); ax.plot(e, 1.0 + 0.15 * ((e - 0.2) / 1.8) ** 0.5, color=C_A, lw=2.2)
    top = 1.15
    ax.plot([2.0, 2.0 - 0.23 * 1.0 - 0.2 * 0.7], [top, -0.7], color=C_A, lw=2.2)
    xr = 2.0 - 0.23 - 0.14
    er = np.linspace(xr, xr - 1.4, 100); ax.plot(er, -0.7 - 0.38 * ((xr - er) / 1.4) ** 0.5, color=C_A, lw=2.2)
    ax.plot([xr, xr - 0.09], [-0.7, -1.15], color=C_MUTE, lw=1.3, ls="--")
    ax.axhline(0, color=C_AX, lw=0.8); ax.axvline(0, color=C_AX, lw=0.8)
    ax.axhline(-1.15, color=C_MUTE, lw=0.8, ls=":")
    ax.plot(xr, -0.7, "o", color=C_M, ms=7)
    ax.annotate("역방향 항복 |σ| 약 0.7σy\n(바우싱거 효과)", xy=(xr, -0.7), xytext=(xr + 0.25, -0.35),
                fontsize=8.8, color=C_M, arrowprops=dict(arrowstyle="->", color=C_M, lw=1))
    ax.text(0.05, -1.24, "같은 경화만 있다면 기대되는 역항복 -1.15σy", fontsize=8, color=C_MUTE, va="top")
    ax.plot(0.2, 1.0, "o", color=C_A, ms=6); ax.text(0.28, 0.92, "σy (첫 항복)", fontsize=8.5, color=C_A)
    ax.text(1.45, 1.22, "인장 소성 → 제하", fontsize=8.5, color=C_AX)
    ax.set_xlabel("변형률 (임의 단위)", fontsize=10, color=C_AX); ax.set_ylabel("σ / σy", fontsize=10, color=C_AX)
    ax.set_xlim(-0.2, 2.4); ax.set_ylim(-1.45, 1.45); ax.set_xticks([])
    ax.spines[["top", "right"]].set_visible(False); ax.tick_params(colors=C_AX, labelsize=9)
    ax.set_title("바우싱거 효과 — 한 방향 소성이 반대 방향 항복을 낮춘다 (개략)", fontsize=10.5, color=C_AX)
    save(fig, "bauschinger")


def fig_strain_life():
    """변형률–수명(ε–N) — 탄성(Basquin) + 소성(Coffin–Manson) = 전체, 천이수명 2Nt."""
    fig, ax = plt.subplots(figsize=(6.8, 4.4))
    N2 = np.logspace(1, 7, 300)
    el = 0.006 * N2 ** -0.09
    pl = 0.5 * N2 ** -0.6
    ax.loglog(N2, el, color=C_A, lw=1.6, ls="--"); ax.loglog(N2, pl, color=C_M, lw=1.6, ls="--")
    ax.loglog(N2, el + pl, color=C_AX, lw=2.4)
    nt = (0.5 / 0.006) ** (1 / (0.6 - 0.09))
    ax.axvline(nt, color=C_MUTE, lw=0.9, ls=":")
    ax.axvspan(10, nt, color=C_M, alpha=0.05); ax.axvspan(nt, 1e7, color=C_A, alpha=0.05)
    ax.text(nt * 1.15, 0.2, "천이수명 2Nt", fontsize=8.5, color=C_MUTE)
    ax.text(14, 1.4e-3, "저주기 피로 (LCF)\n소성 변형률이 수명 지배", fontsize=8.5, color=C_M)
    ax.text(3e4, 6e-3, "고주기 피로 (HCF)\n탄성(응력)이 수명 지배", fontsize=8.5, color=C_A)
    ax.text(2e5, 1.2e-3, "탄성 (Basquin)", fontsize=8.5, color=C_A)
    ax.text(25, 0.12, "소성 (Coffin–Manson)", fontsize=8.5, color=C_M)
    ax.text(3.2e2, 4.2e-2, "전체 = 탄성 + 소성", fontsize=8.5, color=C_AX, fontweight="bold")
    ax.set_xlim(10, 1e7); ax.set_ylim(5e-4, 0.5)
    ax.set_xlabel("파단까지 반전수 2Nf (log)", fontsize=10.5, color=C_AX)
    ax.set_ylabel("변형률 진폭 Δε/2 (log)", fontsize=10.5, color=C_AX)
    ax.set_xticks([]); ax.set_yticks([]); ax.minorticks_off(); ax.spines[["top", "right"]].set_visible(False)
    ax.set_title("변형률–수명 곡선 — 두 직선의 합이 저주기·고주기를 잇는다 (개략)", fontsize=10.5, color=C_AX)
    save(fig, "strain-life")


def fig_deformation_map():
    """변형 기구 지도 (Ashby–Frost 형) — σ/G 대 T/Tm 의 지배 기구 영역 (개략)."""
    fig, ax = plt.subplots(figsize=(7.0, 4.8))
    x = np.linspace(0, 1, 200)
    b_plast = -2.6 - 1.2 * x            # 이 위 = 전위 활주(저온 소성)
    b_diff = -4.6 + 0.0 * x             # 이 아래 = 확산 크리프
    ax.fill_between(x, -1.4, -0.8, color=C_MUTE, alpha=0.18)
    ax.fill_between(x, b_plast, -1.4, color=C_M, alpha=0.16)
    hi = x >= 0.35
    ax.fill_between(x[hi], b_diff[hi], b_plast[hi], color=C_G, alpha=0.18)
    ax.fill_between(x[hi], -6.5, b_diff[hi], color=C_A, alpha=0.16)
    ax.fill_between(x[~hi], -6.5, b_plast[~hi], color="#e5e7eb", alpha=0.6)
    ax.plot(x, b_plast, color=C_AX, lw=1); ax.axhline(-1.4, color=C_AX, lw=1)
    ax.plot(x[hi], b_diff[hi], color=C_AX, lw=1); ax.plot([0.35, 0.35], [-6.5, b_plast[hi][0]], color=C_AX, lw=1)
    ax.plot([0.7, 0.7], [-6.5, -4.6], color=C_AX, lw=0.8, ls="--")
    ax.text(0.5, -1.1, "이론 전단강도 (결함 없는 결정)", ha="center", fontsize=8.5, color=C_AX)
    ax.text(0.3, -2.4, "전위 활주 (저온 소성)", ha="center", fontsize=9, color=C_M)
    ax.text(0.66, -3.9, "멱법칙 크리프 (전위 크리프)", ha="center", fontsize=9, color=C_G)
    ax.text(0.52, -5.6, "확산 크리프\n입계 확산 (Coble)", ha="center", fontsize=8.5, color=C_A)
    ax.text(0.86, -5.6, "확산 크리프\n격자 확산\n(Nabarro–Herring)", ha="center", fontsize=8.5, color=C_A)
    ax.text(0.17, -5.0, "탄성 영역\n(측정 가능한\n흐름 없음)", ha="center", fontsize=8.5, color=C_AX)
    ax.set_xlim(0, 1); ax.set_ylim(-6.5, -0.8)
    ax.set_xlabel("상동온도 T / Tm", fontsize=10.5, color=C_AX)
    ax.set_ylabel("정규화 응력 log(σ / G)", fontsize=10.5, color=C_AX)
    ax.set_yticks([]); ax.spines[["top", "right"]].set_visible(False); ax.tick_params(colors=C_AX, labelsize=9)
    ax.set_title("변형 기구 지도 — 응력과 온도가 '어떻게 변형하는가'를 고른다 (개략)", fontsize=10.5, color=C_AX)
    fig.text(0.5, -0.02, "경계 위치는 재료·결정립 크기·기준 변형속도에 따라 이동한다. 결정립이 작을수록 확산(특히 Coble) 크리프 영역이 넓어진다.",
             ha="center", fontsize=8, color=C_MUTE)
    save(fig, "deformation-map")


def fig_ce_weldability():
    """탄소당량(IIW) 구간과 용접성 — 예시는 중앙 조성으로 계산."""
    fig, ax = plt.subplots(figsize=(8.6, 3.4))
    zones = [(0.2, 0.40, "#4c9a5a", "양호 — 대개 예열 없이 용접"), (0.40, 0.60, "#d9a92e", "주의 — 예열·저수소 관리"),
             (0.60, 0.90, C_M, "곤란 — 예열 + 후열(PWHT)·저수소 필수")]
    for lo, hi, col, lab in zones:
        ax.barh(0, hi - lo, left=lo, height=0.5, color=col, alpha=0.85, edgecolor="white", lw=1.5)
        ax.text((lo + hi) / 2, 0, lab, ha="center", va="center", fontsize=8.6, color="white", fontweight="bold")
    ex = [("AISI 1020 약 0.28", 0.205 + 0.45 / 6), ("AISI 4140 약 0.78", 0.405 + 0.875 / 6 + (0.95 + 0.2) / 5)]
    for lab, v in ex:
        ax.plot([v, v], [0.28, 0.52], color=C_AX, lw=1.2)
        ax.text(v, 0.58, lab, ha="center", fontsize=8.5, color=C_AX)
    ax.text(0.55, -0.62, "CE(IIW) = C + Mn/6 + (Cr+Mo+V)/5 + (Ni+Cu)/15   · 예시는 규격 조성범위의 중앙값으로 계산",
            ha="center", fontsize=8.6, color=C_AX)
    ax.set_xlim(0.2, 0.9); ax.set_ylim(-0.8, 0.8); ax.set_yticks([])
    ax.set_xlabel("탄소당량 CE (IIW, wt%)", fontsize=10, color=C_AX)
    ax.spines[["top", "right", "left"]].set_visible(False); ax.tick_params(colors=C_AX, labelsize=9)
    ax.set_title("탄소당량 — 합금원소를 탄소로 환산해 열영향부 경화·저온균열 위험을 가늠한다 (개략 구간)", fontsize=10, color=C_AX)
    save(fig, "ce-weldability")


def fig_ashby_index():
    """Ashby E–ρ 지도 + 성능지수 가이드라인 (기울기 1·2·3)."""
    from matplotlib.patches import Ellipse
    fig, ax = plt.subplots(figsize=(6.8, 5.0))
    fams = [("금속", 0.85, 2.0, 0.65, 0.7, C_A), ("세라믹", 0.6, 2.4, 0.55, 0.9, C_M),
            ("복합재", 0.25, 1.65, 0.22, 0.9, C_G), ("폴리머", 0.1, 0.0, 0.25, 1.4, "#4c9a5a"),
            ("발포체", -0.95, -1.6, 0.85, 1.6, C_MUTE)]
    for name, lx, ly, w, h, col in fams:
        ax.add_patch(Ellipse((lx, ly), w, h, angle=18, facecolor=col, alpha=0.22, edgecolor=col, lw=1.4))
        ax.text(lx, ly, name, ha="center", va="center", fontsize=9.5, color=col, fontweight="bold")
    lr = np.linspace(-2, 1.5, 10)
    for c0 in (-1.2, 0.3, 1.8):                   # 보 굽힘 지수 E^(1/2)/ρ 의 등성능선 (기울기 2)
        ax.plot(lr, 2 * lr + c0, color=C_AX, lw=1.0, ls="--")
    ax.text(-1.9, 0.6, "파선: E^(1/2)/ρ = 일정\n(보 굽힘, 기울기 2)", fontsize=8.3, color=C_AX)
    ax.annotate("", xy=(-0.75, 1.55), xytext=(-0.15, 1.25),
                arrowprops=dict(arrowstyle="->", color=C_M, lw=1.6))
    ax.text(-0.5, 1.75, "성능 ↑", fontsize=9, color=C_M, fontweight="bold")
    ax.text(1.45, -3.0, "하중 방식별 기울기 (log E 대 log ρ)\n인장 막대 E/ρ → 1\n보 굽힘 E^(1/2)/ρ → 2\n판 굽힘 E^(1/3)/ρ → 3",
            fontsize=8.2, color=C_AX, ha="right", va="bottom",
            bbox=dict(boxstyle="round,pad=0.4", facecolor="white", edgecolor=C_MUTE, lw=0.8))
    ax.set_xlim(-2, 1.5); ax.set_ylim(-3.2, 3.4)
    ax.set_xticks([-2, -1, 0, 1]); ax.set_xticklabels(["0.01", "0.1", "1", "10"])
    ax.set_yticks([-3, -2, -1, 0, 1, 2, 3]); ax.set_yticklabels(["0.001", "0.01", "0.1", "1", "10", "100", "1000"])
    ax.set_xlabel("밀도 ρ (Mg/m³, log)", fontsize=10.5, color=C_AX); ax.set_ylabel("영률 E (GPa, log)", fontsize=10.5, color=C_AX)
    ax.spines[["top", "right"]].set_visible(False); ax.tick_params(colors=C_AX, labelsize=9)
    ax.set_title("Ashby 성능지수 — 하중 방식이 기울기를 정한다 (재료군 위치 개략)", fontsize=10.5, color=C_AX)
    save(fig, "ashby-index")


def fig_spinodal():
    """정규용액 모델: 자유에너지 쌍봉(Ω=2.6) + 바이노달·스피노달 (T/Tc 대 조성)."""
    fig, (a1, a2) = plt.subplots(1, 2, figsize=(9.6, 4.0))
    x = np.linspace(0.002, 0.998, 600)
    om = 2.6
    G = x * np.log(x) + (1 - x) * np.log(1 - x) + om * x * (1 - x)
    a1.plot(x, G, color=C_AX, lw=2.0)
    xs = 0.5 - np.sqrt(0.25 - 1 / (2 * om))
    lo, hi = 0.01, 0.49
    for _ in range(60):                                   # 이분법: ln(x/(1-x)) + Ω(1-2x) = 0
        mid = (lo + hi) / 2
        f = np.log(mid / (1 - mid)) + om * (1 - 2 * mid)
        lo, hi = (mid, hi) if f < 0 else (lo, mid)
    xb = (lo + hi) / 2
    gf = lambda v: v * np.log(v) + (1 - v) * np.log(1 - v) + om * v * (1 - v)
    a1.plot([xb, 1 - xb], [gf(xb), gf(1 - xb)], color=C_A, lw=1.2, ls="--")
    for v, col, lab, off in [(xb, C_A, "바이노달(공통접선)", (-118, 8)), (xs, C_M, "스피노달(변곡점)", (-86, -13))]:
        a1.plot([v, 1 - v], [gf(v), gf(1 - v)], "o", color=col, ms=6)
        a1.annotate(lab, xy=(1 - v, gf(1 - v)), xytext=off, textcoords="offset points", fontsize=8, color=col)
    a1.axvspan(xs, 1 - xs, color=C_M, alpha=0.06)
    a1.text(0.5, 0.88, "∂²G/∂x² < 0\n장벽 없이 분해", ha="center", fontsize=8.3, color=C_M, transform=a1.transAxes)
    a1.set_xlabel("조성 x (B 분율)", fontsize=10, color=C_AX); a1.set_ylabel("혼합 자유에너지 G (개략)", fontsize=10, color=C_AX)
    a1.set_yticks([]); a1.spines[["top", "right"]].set_visible(False); a1.tick_params(colors=C_AX, labelsize=8.5)
    a1.set_title("T < Tc 에서의 자유에너지 곡선", fontsize=10, color=C_AX)
    xx = np.concatenate([np.geomspace(1e-9, 0.01, 80), np.linspace(0.01, 0.49, 200)])
    xx = np.concatenate([xx, 1 - xx[::-1]])
    a2.plot(xx, np.where(np.abs(xx - 0.5) < 1e-9, 1.0, 2 * (1 - 2 * xx) / np.log((1 - xx) / xx)), color=C_A, lw=2.0)
    a2.plot(xx, 4 * xx * (1 - xx), color=C_M, lw=2.0, ls="--")
    a2.text(0.5, 1.07, "단일상 (고용체)", ha="center", fontsize=9, color=C_AX)
    a2.text(0.5, 0.55, "스피노달 분해", ha="center", fontsize=9, color=C_M)
    a2.annotate("핵생성·성장\n(두 선 사이)", xy=(0.17, 0.82), xytext=(0.02, 1.08), fontsize=8.3, color=C_A,
                arrowprops=dict(arrowstyle="->", color=C_A, lw=0.9))
    a2.set_xlim(0, 1); a2.set_ylim(0, 1.2)
    a2.set_xlabel("조성 x", fontsize=10, color=C_AX); a2.set_ylabel("T / Tc", fontsize=10, color=C_AX)
    a2.spines[["top", "right"]].set_visible(False); a2.tick_params(colors=C_AX, labelsize=8.5)
    a2.set_title("혼화성 간극: 바이노달(실선)·스피노달(파선)", fontsize=10, color=C_AX)
    save(fig, "spinodal")


def fig_mim_process():
    """MIM 공정 흐름 — 혼련·사출·탈지·소결·후처리, 소결 수축."""
    fig, ax = plt.subplots(figsize=(10.0, 3.6))
    steps = [("① 혼련", "미세 금속분말 + 바인더\n→ 피드스톡(펠릿)", 1.0, C_MUTE),
             ("② 사출성형", "금형에 사출\n→ 그린 파트", 1.0, C_G),
             ("③ 탈지", "바인더 제거\n→ 다공질 브라운 파트", 1.0, "#d9a92e"),
             ("④ 소결", "고온에서 치밀화\n선수축 약 15–20 %", 0.82, C_A),
             ("⑤ 후처리", "열처리·교정·\n최소 가공", 0.82, C_AX)]
    for i, (h, body, sc, col) in enumerate(steps):
        x0 = i * 2.0
        w = 1.1 * sc; hgt = 0.8 * sc
        ax.add_patch(Rectangle((x0 + 0.45 - w / 2 + 0.25, 1.35 - hgt / 2), w, hgt, facecolor=col, alpha=0.75,
                               edgecolor="white", lw=1.5))
        ax.text(x0 + 0.7, 2.15, h, ha="center", fontsize=10, color=C_AX, fontweight="bold")
        ax.text(x0 + 0.7, 0.45, body, ha="center", va="center", fontsize=8.4, color=C_AX)
        if i < len(steps) - 1:
            ax.annotate("", xy=(x0 + 1.75, 1.35), xytext=(x0 + 1.35, 1.35),
                        arrowprops=dict(arrowstyle="->", color=C_AX, lw=1.4))
    ax.text(5.0, -0.35, "소결 수축을 미리 감안해 금형을 키운다 — 수축 편차가 치수 공차의 핵심 변수.",
            ha="center", fontsize=8.5, color=C_MUTE)
    ax.set_xlim(-0.2, 9.8); ax.set_ylim(-0.6, 2.5); ax.axis("off")
    ax.set_title("금속사출성형(MIM) — 플라스틱처럼 찍고, 금속으로 굽는다", fontsize=11, color=C_AX)
    save(fig, "mim-process")


def fig_g_r_map():
    """응고 지도 — 온도구배 G 와 응고속도 R: G/R 은 형태, G·R(냉각속도)은 크기."""
    fig, ax = plt.subplots(figsize=(6.8, 5.0))
    lr = np.linspace(-6, 1, 50)
    for c, lab in [(9.0, "G/R 큼 → 평면"), (7.5, "셀"), (6.0, "주상 수지상"), (4.5, "등축 수지상")]:
        ax.plot(lr, lr + c, color=C_AX, lw=0.9, ls="--")
    labels = [("평면", -5.6, 4.6), ("셀", -5.6, 2.85), ("주상 수지상", -5.0, 1.25), ("등축 수지상", -3.2, 0.95)]
    for lab, xx, yy in labels:
        ax.text(xx, yy, lab, fontsize=9, color=C_AX, rotation=35)
    for c in (1.0, 3.0, 5.0):
        ax.plot(lr, -lr + c, color=C_MUTE, lw=0.8, ls=":")
    ax.annotate("", xy=(-2.6, 7.4), xytext=(-3.6, 6.4), arrowprops=dict(arrowstyle="->", color=C_MUTE, lw=1.2))
    ax.text(-5.85, 7.55, "G·R (냉각속도) ↑ → 조직이 미세해진다", fontsize=8.5, color=C_MUTE)
    fig.text(0.5, -0.01, "파선 = G/R 일정(형태 경계) · 점선 = G·R 일정(같은 냉각속도)", ha="center", fontsize=8.3, color=C_MUTE)
    regions = [("사형 주조", -5.0, -4.0, 2.0, 3.0, "#8a6d3b"), ("용접", -3.0, -2.0, 4.0, 5.0, C_G),
               ("LPBF", -1.0, 0.0, 6.0, 7.0, C_M)]
    for name, x0, x1, y0, y1, col in regions:
        ax.add_patch(Rectangle((x0, y0), x1 - x0, y1 - y0, facecolor=col, alpha=0.25, edgecolor=col, lw=1.4))
        ax.text((x0 + x1) / 2, (y0 + y1) / 2, name, ha="center", va="center", fontsize=9, color=col, fontweight="bold")
    ax.set_xlim(-6, 1); ax.set_ylim(1, 8)
    ax.set_xticks(range(-6, 2)); ax.set_xticklabels([f"1e{v}" for v in range(-6, 2)])
    ax.set_yticks(range(1, 9)); ax.set_yticklabels([f"1e{v}" for v in range(1, 9)])
    ax.set_xlabel("응고속도 R (m/s, log)", fontsize=10.5, color=C_AX); ax.set_ylabel("온도구배 G (K/m, log)", fontsize=10.5, color=C_AX)
    ax.spines[["top", "right"]].set_visible(False); ax.tick_params(colors=C_AX, labelsize=8.5)
    ax.set_title("응고 지도 — G/R 이 형태를, G·R 이 크기를 정한다 (공정 위치 개략)", fontsize=10.5, color=C_AX)
    save(fig, "g-r-map")


def fig_lpbf_process_window():
    """LPBF 공정창 — 출력 P 대 주사속도 v, 등 VED 선과 결함 영역 (축 눈금 없는 개략)."""
    fig, ax = plt.subplots(figsize=(6.8, 4.8))
    v = np.linspace(0.05, 1.0, 200)
    low, high = 0.35, 1.25                      # P = k·v 의 기울기 = 등 VED
    ax.fill_between(v, 0, np.minimum(low * v, 1.05), color=C_A, alpha=0.16)
    ax.fill_between(v, np.minimum(high * v, 1.05), 1.05, color=C_M, alpha=0.16)
    ax.fill_between(v, np.minimum(low * v, 1.05), np.minimum(high * v, 1.05), where=v < 0.8, color="#4c9a5a", alpha=0.18)
    ax.fill_between(v, np.minimum(low * v, 1.05), np.minimum(high * v, 1.05), where=v >= 0.8, color=C_G, alpha=0.22)
    for k, lab in [(low, "VED 하한"), (0.7, "등 VED 선"), (high, "VED 상한")]:
        ax.plot(v, k * v, color=C_AX, lw=0.9, ls="--")
        ax.text(0.62, k * 0.62 + 0.025, lab, fontsize=8, color=C_AX, ha="right",
                rotation=np.degrees(np.arctan(k * 0.95 / 1.05 * 4.8 / 6.8 * 1.25)))
    ax.text(0.78, 0.12, "융합 불량(LoF)\n에너지 부족 · 불규칙 기공", ha="center", fontsize=8.8, color=C_A)
    ax.text(0.2, 0.85, "키홀\n과도한 에너지 · 구형 기공", ha="center", fontsize=8.8, color=C_M)
    ax.text(0.33, 0.29, "치밀 영역", ha="center", fontsize=9.5, color="#2f6d3a", fontweight="bold")
    ax.text(0.9, 0.7, "볼링\n가늘고 긴 용융풀\n이 끊어짐", ha="center", fontsize=8.3, color=C_G)
    ax.text(0.5, -0.17, "VED = P / (v · h · t)   (h 해치 간격, t 층 두께)", ha="center", fontsize=8.8, color=C_AX,
            transform=ax.transAxes)
    ax.set_xlim(0.05, 1.0); ax.set_ylim(0, 1.05); ax.set_xticks([]); ax.set_yticks([])
    ax.set_xlabel("주사 속도 v →", fontsize=10.5, color=C_AX); ax.set_ylabel("레이저 출력 P →", fontsize=10.5, color=C_AX)
    ax.spines[["top", "right"]].set_visible(False)
    ax.set_title("LPBF 공정창 — 같은 VED 라도 P·v 조합에 따라 결함이 갈린다 (개략)", fontsize=10.5, color=C_AX)
    save(fig, "lpbf-process-window")


C_POW = "#dccba0"   # 분말
C_PART = "#5b6b7a"  # 굳은 부품
C_OK = "#2f6d3a"


def fig_lpbf_machine():
    """LPBF(PBF-LB/M) 장비 단면 개략 — 레이저·스캐너·리코터·공급/빌드 실린더·불활성 가스."""
    fig, ax = plt.subplots(figsize=(8.4, 5.2))
    ax.set_xlim(0, 10.4); ax.set_ylim(-0.5, 6.6); ax.set_aspect("equal"); ax.axis("off")
    for x0, w in ((0.6, 2.4), (3.4, 3.2), (7.0, 1.6)):
        ax.plot([x0, x0, x0 + w, x0 + w], [3.0, 0.4, 0.4, 3.0], color=C_AX, lw=1.4)
    ax.plot([0.2, 9.0], [3.0, 3.0], color=C_AX, lw=0.8, ls=":")
    # 분말 공급 실린더
    ax.add_patch(Rectangle((0.6, 1.4), 2.4, 1.6, facecolor=C_POW, edgecolor="none"))
    ax.add_patch(Rectangle((0.6, 1.2), 2.4, 0.2, facecolor=C_AX))
    ax.annotate("", xy=(1.8, 1.05), xytext=(1.8, 0.5), arrowprops=dict(arrowstyle="->", color=C_AX, lw=1.3))
    ax.text(1.8, 0.0, "분말 공급 피스톤 ↑", ha="center", fontsize=8.8, color=C_AX)
    # 빌드 실린더: 분말 베드 · 부품 · 지지대 · 플레이트
    ax.add_patch(Rectangle((3.4, 1.0), 3.2, 2.0, facecolor=C_POW, edgecolor="none"))
    ax.add_patch(Rectangle((3.4, 0.8), 3.2, 0.2, facecolor=C_AX))
    ax.add_patch(Polygon([(3.9, 1.0), (3.9, 2.9), (6.1, 2.9), (6.1, 2.35), (4.6, 2.35), (4.6, 1.0)],
                         closed=True, facecolor=C_PART, edgecolor="none"))
    for xs in np.linspace(4.75, 5.95, 7):
        ax.plot([xs, xs], [1.0, 2.35], color=C_PART, lw=0.9)
    ax.annotate("지지대", xy=(5.35, 1.6), xytext=(5.35, 1.6), ha="center", va="center", fontsize=8, color="white",
                bbox=dict(boxstyle="round,pad=0.15", fc=C_PART, ec="none"))
    ax.annotate("", xy=(5.0, 0.45), xytext=(5.0, 0.75), arrowprops=dict(arrowstyle="->", color=C_AX, lw=1.3))
    ax.text(5.0, 0.0, "빌드 플레이트 ↓ (층마다 t 만큼)", ha="center", fontsize=8.8, color=C_AX)
    # 오버플로
    ax.add_patch(Rectangle((7.0, 0.4), 1.6, 0.7, facecolor=C_POW, edgecolor="none"))
    ax.text(7.8, 0.0, "넘친 분말", ha="center", fontsize=8.8, color=C_AX)
    # 리코터
    ax.add_patch(Rectangle((3.05, 3.0), 0.2, 0.5, facecolor=C_A))
    ax.annotate("", xy=(3.9, 3.25), xytext=(3.3, 3.25), arrowprops=dict(arrowstyle="->", color=C_A, lw=1.4))
    ax.text(2.0, 3.75, "리코터(recoater)\n→ 분말을 얇게 편다", ha="center", fontsize=8.8, color=C_A)
    # 레이저 · 스캐너 · 빔
    ax.add_patch(Rectangle((0.6, 5.3), 1.7, 0.7, facecolor="#f3e1df", edgecolor=C_M, lw=1.2))
    ax.text(1.45, 5.65, "레이저", ha="center", va="center", fontsize=9.5, color=C_M, fontweight="bold")
    ax.plot([2.3, 4.9], [5.65, 5.65], color=C_M, lw=2.0)
    ax.add_patch(Polygon([(4.75, 5.45), (5.15, 5.85), (5.25, 5.75), (4.85, 5.35)], closed=True, facecolor=C_AX))
    ax.text(5.05, 6.1, "갈바노 스캐너", ha="center", fontsize=8.8, color=C_AX)
    ax.plot([5.0, 5.45], [5.55, 2.95], color=C_M, lw=2.0)
    ax.add_patch(Circle((5.45, 2.93), 0.09, facecolor="#f2a33a", edgecolor=C_M, lw=0.8, zorder=5))
    ax.annotate("맨 위 분말층 = 층 두께 t\n(수록 제조사 데이터 30–120 µm)", xy=(5.9, 2.97), xytext=(6.4, 4.5),
                fontsize=8.5, color=C_M, arrowprops=dict(arrowstyle="->", color=C_M, lw=1.0))
    # 불활성 가스 흐름
    for y in (3.55, 3.85):
        ax.annotate("", xy=(9.3, y), xytext=(6.9, y), arrowprops=dict(arrowstyle="->", color=C_A, lw=1.0, ls="--"))
    ax.text(9.4, 3.7, "Ar·N₂ 흐름\n(스패터·매연 제거)", fontsize=8.3, color=C_A, va="center")
    ax.set_title("LPBF(PBF-LB/M) 장비 단면 — 한 층씩: 하강 → 분말 펴기 → 단면 용융 (개략)", fontsize=10.5, color=C_AX)
    save(fig, "lpbf-machine")


def fig_as_built_cells():
    """LPBF as-built 조직 — (a) 용융풀 경계 + 주상정, (b) 셀 구조 확대."""
    from matplotlib.patches import RegularPolygon
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(8.6, 4.6), gridspec_kw=dict(width_ratios=[1.25, 1]))
    ax1.set_xlim(-0.2, 11.4); ax1.set_ylim(-1.9, 8.4); ax1.set_aspect("equal"); ax1.axis("off")
    ax1.add_patch(Rectangle((0, 0), 10, 8, facecolor="#eef1f4", edgecolor=C_AX, lw=1.0))
    y = np.linspace(0, 8, 60)
    for i, x in enumerate(np.linspace(0.7, 9.3, 8)):
        ax1.plot(np.clip(x + 0.28 * np.sin(y * 0.8 + i) + 0.05 * y, 0, 10), y, color=C_A, lw=1.2, alpha=0.9)
    th = np.linspace(np.pi, 2 * np.pi, 40)
    for row, yb in enumerate(np.arange(0.2, 7.6, 1.2)):
        off = 0.6 if row % 2 else 0.0
        for xc in np.arange(off, 10.7, 1.2):
            xx = xc + 0.72 * np.cos(th); yy = yb + 0.95 + 0.72 * np.sin(th)
            m = (xx >= 0) & (xx <= 10) & (yy <= 8)
            ax1.plot(xx[m], yy[m], color=C_G, lw=0.9, alpha=0.9)
    ax1.annotate("", xy=(10.7, 7.6), xytext=(10.7, 0.4), arrowprops=dict(arrowstyle="->", color=C_AX, lw=1.4))
    ax1.text(10.95, 4.0, "빌드 방향 Z", rotation=90, va="center", fontsize=9, color=C_AX)
    ax1.text(0.0, -0.7, "주황 = 용융풀 경계(비늘 모양)", fontsize=8.8, color=C_G)
    ax1.text(0.0, -1.45, "파랑 = 주상정 경계 — 에피택셜 성장으로 여러 층을 관통", fontsize=8.8, color=C_A)
    ax1.set_title("(a) 측면 단면", fontsize=10.5, color=C_AX)

    ax2.set_xlim(0, 6); ax2.set_ylim(-1.2, 6); ax2.set_aspect("equal"); ax2.axis("off")
    r = 0.62
    for j in range(7):
        for i in range(6):
            cx = 0.55 + i * r * 1.75 + (r * 0.875 if j % 2 else 0); cy = 0.55 + j * r * 1.5
            if cx > 5.7 or cy > 5.6:
                continue
            ax2.add_patch(RegularPolygon((cx, cy), 6, radius=r, orientation=0.0, facecolor="#f6f0e6",
                                         edgecolor=C_M, lw=2.6, alpha=0.9))
    ax2.annotate("셀 벽 = 용질 편석 + 전위 망", xy=(2.3, 3.5), xytext=(0.2, -0.45), fontsize=8.8, color=C_M,
                 arrowprops=dict(arrowstyle="->", color=C_M, lw=1.0))
    ax2.plot([4.3, 5.4], [-0.95, -0.95], color=C_AX, lw=2.2)
    ax2.text(4.85, -0.75, "약 1 µm", ha="center", fontsize=8.5, color=C_AX)
    ax2.set_title("(b) 주상정 내부 셀 구조 (확대)", fontsize=10.5, color=C_AX)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.92, bottom=0.02, wspace=0.08)
    save(fig, "as-built-cells")


def fig_am_surface_roughness():
    """LPBF 표면 거칠기 — 계단 효과·부착 분말 개략 + 제조사 경사각별 Ra 실측(Colibrium CMDS)."""
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(8.8, 4.2), gridspec_kw=dict(width_ratios=[1.1, 1]))
    ax1.set_xlim(-0.3, 8.3); ax1.set_ylim(-0.9, 6.0); ax1.set_aspect("equal"); ax1.axis("off")
    h, n = 0.5, 9
    top = [(0.0, 0.0)]; bot = []
    for k in range(n):
        x0 = 0.75 * k
        top += [(x0, (k + 1) * h + 1.2), (x0 + 0.75, (k + 1) * h + 1.2)]
        bot += [(x0 + 1.2, k * h), (x0 + 1.95, k * h)]
    poly = [(0.0, 0.0)] + top[1:] + list(reversed([(x, y + h) for x, y in bot])) + [(1.2, 0.0)]
    ax1.add_patch(Polygon(poly, closed=True, facecolor=C_PART, edgecolor="none"))
    rng = np.random.default_rng(7)
    for x, yv in bot[1:]:
        for _ in range(2):
            ax1.add_patch(Circle((x + rng.uniform(-0.3, 0.3), yv + h - 0.12), rng.uniform(0.08, 0.15),
                                 facecolor=C_POW, edgecolor=C_AX, lw=0.4))
    for x, yv in top[2::2][:-1]:
        ax1.add_patch(Circle((x - 0.2, yv + 0.06), 0.07, facecolor=C_POW, edgecolor=C_AX, lw=0.4))
    ax1.plot([0.0, 6.75], [1.2, 1.2 + 6.75 * h / 0.75], color=C_OK, lw=1.0, ls="--")
    ax1.text(1.0, 5.3, "upskin — 계단 효과", fontsize=9, color=C_OK)
    ax1.text(5.0, 0.4, "downskin — 처짐 +\n부착 분말 (가장 거칠다)", fontsize=8.8, color=C_M)
    ax1.text(3.6, -0.75, "파선 = 설계 면 · 층 두께가 계단 높이", ha="center", fontsize=8.3, color=C_MUTE)
    ax1.set_title("거칠기의 원인 (개략)", fontsize=10.5, color=C_AX)

    ang = [45, 60, 75]
    data = [("A205 upskin", [14, 12, 10], C_A, "-", "o"), ("A205 downskin", [20, 12, 8], C_A, "--", "s"),
            ("CoCrMo upskin", [9, 7, 7], C_G, "-", "o"), ("CoCrMo downskin", [26, 15, 7], C_G, "--", "s")]
    for lab, v, c, ls, mk in data:
        ax2.plot(ang, v, color=c, ls=ls, marker=mk, lw=1.4, ms=5, label=lab)
    ax2.set_xticks(ang); ax2.set_xlim(40, 80); ax2.set_ylim(0, 30)
    ax2.set_xlabel("경사 각도 (빌드 플레이트 기준, °)", fontsize=9.5, color=C_AX)
    ax2.set_ylabel("Ra (µm, as-built)", fontsize=9.5, color=C_AX)
    ax2.legend(fontsize=8, frameon=False, loc="upper right")
    ax2.spines[["top", "right"]].set_visible(False); ax2.tick_params(colors=C_AX, labelsize=8.5)
    ax2.set_title("제조사 실측 — Colibrium M2 Series 5 CMDS", fontsize=10, color=C_AX)
    fig.subplots_adjust(left=0.01, right=0.98, top=0.9, bottom=0.14, wspace=0.12)
    save(fig, "am-surface-roughness")


def fig_am_overhang():
    """오버행 각도와 지지대 — 60°(자기지지) · 30°(지지대) · 수평 오버행(지지대 필수)."""
    fig, ax = plt.subplots(figsize=(8.8, 3.9))
    ax.set_xlim(-0.2, 12.2); ax.set_ylim(-0.9, 3.9); ax.set_aspect("equal"); ax.axis("off")
    ax.add_patch(Rectangle((0.0, 0.2), 11.6, 0.3, facecolor=C_AX))
    ax.text(5.8, -0.25, "빌드 플레이트", ha="center", fontsize=8.8, color=C_AX)
    t60 = 2.0 / np.tan(np.radians(60))
    ax.add_patch(Polygon([(0.4, 0.5), (1.4, 0.5), (1.4 + t60, 2.5), (0.4, 2.5)], closed=True, facecolor=C_PART))
    ax.plot([1.4, 1.4 + t60], [0.5, 2.5], color=C_OK, lw=2.4)
    ax.text(1.6, 3.0, "60° — 자기지지", fontsize=9, color=C_OK, fontweight="bold")
    t30 = 1.6 / np.tan(np.radians(30))
    ax.add_patch(Polygon([(3.6, 0.5), (4.4, 0.5), (4.4 + t30, 2.1), (3.6, 2.1)], closed=True, facecolor=C_PART))
    for xs in np.linspace(4.65, 4.4 + t30 - 0.15, 9):
        ax.plot([xs, xs], [0.5, 0.5 + (xs - 4.4) * np.tan(np.radians(30))], color=C_M, lw=0.9)
    ax.plot([4.4, 4.4 + t30], [0.5, 2.1], color=C_M, lw=2.4)
    ax.text(4.5, 2.6, "30° — 지지대 필요", fontsize=9, color=C_M, fontweight="bold")
    ax.add_patch(Rectangle((8.4, 0.5), 0.6, 1.7, facecolor=C_PART))
    ax.add_patch(Rectangle((8.0, 2.2), 3.2, 0.35, facecolor=C_PART))
    for xs in np.linspace(9.2, 11.05, 8):
        ax.plot([xs, xs], [0.5, 2.2], color=C_M, lw=0.9)
    ax.plot([9.0, 11.2], [2.2, 2.2], color=C_M, lw=2.4)
    ax.text(8.3, 3.0, "수평 오버행 — 지지대 필수", fontsize=9, color=C_M, fontweight="bold")
    ax.annotate("", xy=(11.9, 3.3), xytext=(11.9, 0.6), arrowprops=dict(arrowstyle="->", color=C_AX, lw=1.3))
    ax.text(12.05, 1.9, "Z", fontsize=9, color=C_AX)
    ax.text(5.8, -0.75, "경험칙: 수평에서 약 45° 보다 누운 아랫면은 지지대 — 한계는 재료·장비·파라미터마다 다르다",
            ha="center", fontsize=8.5, color=C_MUTE)
    ax.set_title("오버행 각도와 지지대 (측면 개략)", fontsize=10.5, color=C_AX)
    save(fig, "am-overhang")


def fig_powder_psd():
    """LPBF 분말 입도분포 개략 — 로그정규 부피분포, D10·D50·D90, 63 µm 체 + 구형/위성 입자."""
    fig, (ax, ax2) = plt.subplots(1, 2, figsize=(8.6, 3.9), gridspec_kw=dict(width_ratios=[1.7, 1]))
    d = np.logspace(np.log10(5), np.log10(150), 400)
    med, sg = 32.0, 0.35
    pdf = np.exp(-(np.log(d / med)) ** 2 / (2 * sg ** 2))
    cdf = np.cumsum(pdf * np.gradient(np.log(d))); cdf /= cdf[-1]
    ax.fill_between(d, 0, pdf, color=C_POW, alpha=0.8)
    ax.plot(d, pdf, color=C_AX, lw=1.4)
    for p, lab in ((0.1, "D10"), (0.5, "D50"), (0.9, "D90")):
        x = float(np.interp(p, cdf, d))
        ax.plot([x, x], [0, 1.08], color=C_A, lw=1.0, ls="--")
        ax.text(x, 1.11, f"{lab}\n약 {x:.0f} µm", ha="center", fontsize=8.3, color=C_A)
    ax.plot([63, 63], [0, 1.0], color=C_M, lw=1.4, ls=":")
    ax.text(66, 0.62, "63 µm 체", fontsize=8.5, color=C_M)
    ax.set_xscale("log"); ax.set_xlim(5, 150); ax.set_ylim(0, 1.35)
    ax.set_xticks([10, 20, 45, 63, 100]); ax.set_xticklabels(["10", "20", "45", "63", "100"])
    ax.set_yticks([])
    ax.set_xlabel("입자 지름 (µm, log)", fontsize=9.5, color=C_AX); ax.set_ylabel("부피 빈도 (개략)", fontsize=9.5, color=C_AX)
    ax.spines[["top", "right"]].set_visible(False); ax.tick_params(colors=C_AX, labelsize=8.5)
    ax.set_title("입도분포 (개략)", fontsize=10.5, color=C_AX)
    ax2.set_xlim(0, 6); ax2.set_ylim(0, 4.6); ax2.set_aspect("equal"); ax2.axis("off")
    for (x, yv, rr) in ((1.0, 2.9, 0.65), (2.4, 3.2, 0.5), (1.5, 1.4, 0.55)):
        ax2.add_patch(Circle((x, yv), rr, facecolor="#cfd6de", edgecolor=C_AX, lw=0.8))
    ax2.text(1.6, 0.35, "구형 — 잘 흐름", ha="center", fontsize=8.8, color=C_OK)
    ax2.add_patch(Circle((4.4, 2.6), 0.75, facecolor="#cfd6de", edgecolor=C_AX, lw=0.8))
    for a in (0.3, 1.4, 2.6, 4.0, 5.2):
        ax2.add_patch(Circle((4.4 + 0.82 * np.cos(a), 2.6 + 0.82 * np.sin(a)), 0.16, facecolor="#cfd6de", edgecolor=C_AX, lw=0.6))
    ax2.text(4.4, 0.35, "위성 입자 — 유동성↓", ha="center", fontsize=8.8, color=C_M)
    ax2.set_title("입자 형상", fontsize=10.5, color=C_AX)
    fig.subplots_adjust(left=0.07, right=0.99, top=0.86, bottom=0.15, wspace=0.08)
    save(fig, "powder-psd")


def fig_lpbf_substitution_flow():
    """LPBF 소재 대체 판단 흐름도 — 4단계 + 이 DB 의 예."""
    from matplotlib.patches import FancyBboxPatch
    fig, ax = plt.subplots(figsize=(8.8, 6.2))
    ax.set_xlim(0, 10); ax.set_ylim(0, 7.2); ax.axis("off")
    steps = [
        ("기존 부품의 요구\n하중 · 온도 · 환경 · 전도도 · 규격", C_AX, ""),
        ("① 같은 합금이 LPBF 로 있나?\n없으면 같은 계열의 대체 합금", C_A, "AA 7075-T6 → Al2139 · Scalmalloy · A205\n(7075 는 LPBF 에서 응고균열)"),
        ("② 사용 상태를 맞춘다\nas-built · Stress relief · HIP · Aging", C_G, "CuCr2.4: 500 °C 790 MPa · 61 %IACS\n      ↔ 700 °C 330 MPa · 93 %IACS"),
        ("③ 방향 · 표면 · 결함 보정\nXY / Z 값 · as-built 표면 · 기공", C_M, "하중이 빌드 방향이면 Z 값으로\n피로면은 가공 · 필요하면 HIP"),
        ("④ 근거의 종류 확인\n규격 최소값 · 허용 하한 · 분말 사양", "#6b4fa0", "데이터시트 = 전형값(typical)\n설계는 규격 최소값 · tolerance interval"),
        ("후보 금속 · 상태 결정", C_OK, ""),
    ]
    ys = np.linspace(6.55, 0.55, len(steps))
    for (txt, col, note), yv in zip(steps, ys):
        ax.add_patch(FancyBboxPatch((0.3, yv - 0.42), 4.6, 0.84, boxstyle="round,pad=0.05", facecolor="white",
                                    edgecolor=col, lw=1.6))
        ax.text(2.6, yv, txt, ha="center", va="center", fontsize=9, color=col)
        if note:
            ax.text(5.4, yv, note, ha="left", va="center", fontsize=8.4, color=C_MUTE)
            ax.plot([4.95, 5.3], [yv, yv], color=C_MUTE, lw=0.8, ls=":")
    for y0, y1 in zip(ys[:-1], ys[1:]):
        ax.annotate("", xy=(2.6, y1 + 0.47), xytext=(2.6, y0 - 0.47), arrowprops=dict(arrowstyle="->", color=C_AX, lw=1.3))
    ax.text(5.4, 7.05, "수록 재료의 예", fontsize=9, color=C_MUTE, fontweight="bold")
    ax.set_title("LPBF 소재 대체 판단 — 네 단계", fontsize=11, color=C_AX)
    save(fig, "lpbf-substitution-flow")


def fig_hardness_conversion():
    """ASTM E140-12b 환산표(data/hardness-conversion-e140.json) — 재료군별 HV 대 HRC·HRB 실제 표 값."""
    import json
    src = os.path.join(os.path.dirname(__file__), "..", "data", "hardness-conversion-e140.json")
    e = json.load(open(src, encoding="utf-8"))

    def cols(tbl, a, b):
        ia, ib = tbl["columns"].index(a), tbl["columns"].index(b)
        pts = sorted((r[ia], r[ib]) for r in tbl["rows"] if r[ia] is not None and r[ib] is not None)
        return [p[0] for p in pts], [p[1] for p in pts]

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(8.8, 4.0))
    for tbl, lab, c in ((e["steel"]["hrc"], "강 (Table 1)", C_A), (e["nickel"], "니켈 합금 (Table 3)", C_G)):
        x, yv = cols(tbl, "HRC", "HV"); ax1.plot(x, yv, color=c, lw=1.6, label=lab)
    for x, yv, lab, c in ((50, 513, "CX HT  HRC 50 → 513", C_A), (48, 481, "IN939 HT  HRC 48 → 481", C_G)):
        ax1.plot([x], [yv], "o", color=c, ms=5)
    ax1.annotate("CX heat-treated\nHRC 50 → HV 513", xy=(50, 513), xytext=(26, 640), fontsize=8, color=C_A,
                 arrowprops=dict(arrowstyle="->", color=C_A, lw=0.8))
    ax1.annotate("IN939 heat-treated\nHRC 48 → HV 481", xy=(48, 481), xytext=(52, 300), fontsize=8, color=C_G,
                 arrowprops=dict(arrowstyle="->", color=C_G, lw=0.8))
    ax1.set_xlabel("HRC", fontsize=9.5, color=C_AX); ax1.set_ylabel("HV", fontsize=9.5, color=C_AX)
    ax1.legend(fontsize=8, frameon=False, loc="upper left")
    for tbl, lab, c in ((e["steel"]["hrb"], "강 (Table 2)", C_A), (e["nickel"], "니켈 합금 (Table 3)", C_G),
                        (e["brass"], "황동 (Table 4)", "#8a6d3b"), (e["aluminum"], "알루미늄 (Table 9)", C_M)):
        x, yv = cols(tbl, "HRB", "HV"); ax2.plot(x, yv, color=c, lw=1.6, label=lab)
    ax2.plot([71], [133], "o", color=C_M, ms=5)
    ax2.annotate("Al5X1 heat-treated\nHRB 71 → HV 133", xy=(71, 133), xytext=(25, 200), fontsize=8, color=C_M,
                 arrowprops=dict(arrowstyle="->", color=C_M, lw=0.8))
    ax2.set_xlabel("HRB", fontsize=9.5, color=C_AX); ax2.set_ylabel("HV", fontsize=9.5, color=C_AX)
    ax2.legend(fontsize=8, frameon=False, loc="lower right")
    for ax in (ax1, ax2):
        ax.spines[["top", "right"]].set_visible(False); ax.tick_params(colors=C_AX, labelsize=8.5)
    fig.suptitle("ASTM E140-12b 환산표 — 같은 HRC·HRB 라도 재료군마다 HV 가 다르다", fontsize=10.5, color=C_AX)
    fig.subplots_adjust(left=0.08, right=0.99, top=0.88, bottom=0.13, wspace=0.22)
    save(fig, "hardness-conversion")


def fig_gamma_prime():
    """γ 기지 속 입방체 γ′ · L1₂ 단위정 [001] 투영 · 원판형 γ″ — 개략."""
    from matplotlib.patches import Ellipse
    fig, (ax1, ax2, ax3) = plt.subplots(1, 3, figsize=(9.0, 3.4), gridspec_kw=dict(width_ratios=[1.25, 1, 1]))
    rng = np.random.default_rng(3)
    ax1.add_patch(Rectangle((0, 0), 6, 6, facecolor="#eef1f4", edgecolor=C_AX, lw=1.0))
    for i in range(5):
        for j in range(5):
            s = 0.78 + rng.uniform(-0.08, 0.08)
            ax1.add_patch(Rectangle((0.35 + i * 1.15, 0.35 + j * 1.15), s, s, facecolor=C_G, alpha=0.85, edgecolor="none"))
    ax1.set_xlim(-0.2, 6.2); ax1.set_ylim(-0.9, 6.2); ax1.set_aspect("equal"); ax1.axis("off")
    ax1.text(3.0, -0.55, "γ 기지(FCC, 회색) 속 입방체 γ′(주황)", ha="center", fontsize=8.6, color=C_AX)
    ax1.set_title("(a) γ′ 석출 — 정합·고분율", fontsize=10, color=C_AX)
    ax2.add_patch(Rectangle((0, 0), 4, 4, facecolor="white", edgecolor=C_AX, lw=1.2))
    for (x, y) in ((0, 0), (4, 0), (0, 4), (4, 4)):
        ax2.add_patch(Circle((x, y), 0.42, facecolor=C_A, edgecolor=C_AX, lw=0.8, zorder=3))
    for (x, y) in ((2, 2), (2, 0), (0, 2), (4, 2), (2, 4)):
        ax2.add_patch(Circle((x, y), 0.36, facecolor="#9aa5b1", edgecolor=C_AX, lw=0.8, zorder=3))
    ax2.set_xlim(-0.8, 4.8); ax2.set_ylim(-1.5, 4.8); ax2.set_aspect("equal"); ax2.axis("off")
    ax2.add_patch(Circle((0.2, -1.05), 0.2, facecolor=C_A, edgecolor=C_AX, lw=0.6))
    ax2.text(0.55, -1.05, "Al·Ti", va="center", fontsize=8.4, color=C_AX)
    ax2.add_patch(Circle((2.3, -1.05), 0.18, facecolor="#9aa5b1", edgecolor=C_AX, lw=0.6))
    ax2.text(2.65, -1.05, "Ni", va="center", fontsize=8.4, color=C_AX)
    ax2.set_title("(b) γ′ Ni₃(Al,Ti) — L1₂ 규칙 구조\n([001] 투영)", fontsize=10, color=C_AX)
    ax3.add_patch(Rectangle((0, 0), 6, 6, facecolor="#eef1f4", edgecolor=C_AX, lw=1.0))
    for k in range(14):
        x, y = rng.uniform(0.7, 5.3), rng.uniform(0.7, 5.3)
        ang = rng.choice([0, 60, 120])
        ax3.add_patch(Ellipse((x, y), 1.0, 0.22, angle=ang, facecolor=C_M, alpha=0.8, edgecolor="none"))
    ax3.set_xlim(-0.2, 6.2); ax3.set_ylim(-0.9, 6.2); ax3.set_aspect("equal"); ax3.axis("off")
    ax3.text(3.0, -0.55, "얇은 원판이 세 방향으로 배열", ha="center", fontsize=8.6, color=C_AX)
    ax3.set_title("(c) γ″ Ni₃Nb — 원판형 (718)", fontsize=10, color=C_AX)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.82, bottom=0.03, wspace=0.08)
    save(fig, "gamma-prime-precipitates")


def fig_ds_sx_blades():
    """등축정 · 방향성응고(DS) 주상정 · 단결정(SX) 블레이드 — 결정립계와 하중 방향, 결정 선택기."""
    fig, axes = plt.subplots(1, 3, figsize=(8.6, 4.4))
    titles = ["등축정 (보통 주조)", "방향성응고 (DS)\n주상정", "단결정 (SX)"]
    notes = ["하중에 수직한 결정립계 多", "결정립계가 하중과 나란함", "결정립계 없음"]
    for k, (ax, tt, nt) in enumerate(zip(axes, titles, notes)):
        ax.set_xlim(0, 4); ax.set_ylim(-1.3, 7.2); ax.set_aspect("equal"); ax.axis("off")
        body = (1.0, 1.0, 2.0, 5.0)
        if k == 0:
            _poly_grains(ax, n=16, bbox=body, color="#f1e6d8", edge=C_AX, lw=0.9, seed=4)
        elif k == 1:
            ax.add_patch(Rectangle(body[:2], body[2], body[3], facecolor="#f1e6d8", edgecolor="none"))
            for x in (1.35, 1.62, 2.0, 2.3, 2.7):
                ax.plot([x, x + 0.04], [1.0, 6.0], color=C_AX, lw=0.9)
        else:
            ax.add_patch(Rectangle(body[:2], body[2], body[3], facecolor="#e9d3b8", edgecolor="none"))
            t = np.linspace(0, 4 * np.pi, 200)
            ax.plot(2.0 + 0.28 * np.sin(t), 0.15 + 0.8 * t / (4 * np.pi), color=C_G, lw=1.6)
            ax.text(2.55, 0.4, "결정 선택기", fontsize=7.8, color=C_G)
        ax.add_patch(Rectangle(body[:2], body[2], body[3], facecolor="none", edgecolor=C_AX, lw=1.4))
        ax.annotate("", xy=(3.55, 6.3), xytext=(3.55, 4.6), arrowprops=dict(arrowstyle="->", color=C_M, lw=1.4))
        ax.text(3.65, 5.4, "원심\n하중", fontsize=7.6, color=C_M, va="center")
        ax.text(2.0, -0.55 if k < 2 else -0.75, nt, ha="center", fontsize=8.4, color=C_AX)
        ax.set_title(tt, fontsize=10, color=C_AX)
    fig.suptitle("터빈 블레이드의 결정 구조 (개략) — 크리프 균열은 하중에 수직한 결정립계에서 시작", fontsize=10, color=C_AX)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.83, bottom=0.03, wspace=0.05)
    save(fig, "ds-sx-blades")


def fig_weathering_rust():
    """내후성강 — 부식 깊이의 시간 변화(개략)와 녹층 단면: 탄소강의 들뜬 녹 vs 내후성강의 치밀한 내층."""
    fig, (ax, ax2) = plt.subplots(1, 2, figsize=(8.6, 3.7), gridspec_kw=dict(width_ratios=[1.15, 1]))
    t = np.linspace(0, 10, 200)
    ax.plot(t, 0.11 * t, color=C_M, lw=1.8, label="탄소강 — 녹이 들떠 계속 진행")
    ax.plot(t, 0.30 * (1 - np.exp(-t / 3.0)) + 0.01 * t, color=C_A, lw=1.8, label="내후성강 — 녹층이 자리 잡으며 둔화")
    ax.set_xlabel("대기 노출 시간 (개략)", fontsize=9.5, color=C_AX); ax.set_ylabel("부식 깊이 (개략)", fontsize=9.5, color=C_AX)
    ax.set_xticks([]); ax.set_yticks([]); ax.set_ylim(0, 1.25)
    ax.spines[["top", "right"]].set_visible(False); ax.legend(fontsize=8.2, frameon=False, loc="upper left")
    ax.set_title("젖음·건조가 반복되는 대기", fontsize=10.5, color=C_AX)
    ax2.set_xlim(0, 8); ax2.set_ylim(0, 5.4); ax2.axis("off")
    for x0, lab, col in ((0.3, "탄소강", C_M), (4.3, "내후성강", C_A)):
        ax2.add_patch(Rectangle((x0, 0.5), 3.4, 1.6, facecolor="#9aa5b1", edgecolor=C_AX, lw=0.8))
        ax2.text(x0 + 1.7, 1.3, "강", ha="center", va="center", fontsize=9, color="white")
        ax2.text(x0 + 1.7, 4.95, lab, ha="center", fontsize=9.5, color=col, fontweight="bold")
    for i, x in enumerate(np.linspace(0.35, 3.25, 6)):
        ax2.add_patch(Polygon([(x, 2.1 + 0.15 * (i % 2)), (x + 0.45, 2.25), (x + 0.5, 2.9 + 0.3 * (i % 2)), (x + 0.05, 2.75)],
                              closed=True, facecolor="#b5651d", edgecolor=C_AX, lw=0.6))
    ax2.text(2.0, 3.6, "들뜨고 갈라진 녹\n— 산소·물이 계속 닿음", ha="center", fontsize=8.2, color=C_M)
    ax2.add_patch(Rectangle((4.3, 2.1), 3.4, 0.45, facecolor="#5a2e12", edgecolor="none"))
    ax2.add_patch(Rectangle((4.3, 2.55), 3.4, 0.55, facecolor="#b5651d", edgecolor="none", alpha=0.75))
    ax2.text(6.0, 3.6, "치밀한 내층(패티나)\n— 확산을 막음", ha="center", fontsize=8.2, color=C_A)
    ax2.set_title("녹층 단면 (개략)", fontsize=10.5, color=C_AX)
    fig.subplots_adjust(left=0.06, right=0.99, top=0.88, bottom=0.12, wspace=0.08)
    save(fig, "weathering-rust-layer")


def fig_heat_resistant_ladder():
    """내열강·고온 재료의 대표 사용 온도역(개략) — 탄소강 → 2.25Cr-1Mo → Grade 91 → 92 → 오스테나이트·Ni 합금."""
    fig, ax = plt.subplots(figsize=(8.6, 3.8))
    rows = [
        ("탄소강", 300, 430, "#9aa5b1", ""),
        ("2.25Cr-1Mo (T/P22)", 400, 600, C_A, "Cr·Mo 탄화물 · 고용강화"),
        ("Grade 91 (개질 9Cr-1Mo)", 500, 620, C_G, "V·Nb MX 석출 + Tempering된 마르텐사이트 — CSEF"),
        ("Grade 92 (+W)", 520, 640, "#a35a1c", "텅스텐 고용으로 크리프 강도 추가"),
        ("오스테나이트강 · Ni 합금 (740H)", 600, 760, C_M, "A-USC 목표 증기 760 °C"),
    ]
    for i, (lab, a, b, c, note) in enumerate(rows):
        y = len(rows) - 1 - i
        ax.barh(y, b - a, left=a, height=0.5, color=c, alpha=0.85)
        ax.text(a - 8, y, lab, ha="right", va="center", fontsize=8.8, color=C_AX)
        if note:
            ax.text(b + 8, y, note, ha="left", va="center", fontsize=8.0, color=C_MUTE)
    ax.axvline(600, color=C_MUTE, lw=0.8, ls=":")
    ax.text(602, len(rows) - 0.45, "600 °C", fontsize=8, color=C_MUTE)
    ax.set_xlim(120, 1080); ax.set_ylim(-0.6, len(rows) - 0.2)
    ax.set_xticks([300, 400, 500, 600, 700, 800]); ax.set_yticks([])
    ax.set_xlabel("대표 사용 온도역 (°C, 개략)", fontsize=9.5, color=C_AX)
    ax.spines[["top", "right", "left"]].set_visible(False); ax.tick_params(colors=C_AX, labelsize=8.5)
    ax.set_title("증기 온도를 따라 올라간 내열 재료 (개략)", fontsize=10.5, color=C_AX)
    save(fig, "heat-resistant-steel-ladder")


def fig_oxide_scales():
    """고온 산화 — 포물선 성장 법칙, 크로미아·알루미나 보호 스케일, 열 반복에 의한 박리(개략)."""
    fig, (ax1, ax2, ax3) = plt.subplots(1, 3, figsize=(9.0, 3.5), gridspec_kw=dict(width_ratios=[1, 1, 1]))
    t = np.linspace(0, 10, 200)
    ax1.plot(t, np.sqrt(t), color=C_A, lw=1.8, label="치밀한 보호 스케일 (x² ∝ t)")
    ax1.plot(t, 0.55 * t, color=C_M, lw=1.6, ls="--", label="보호막 없음 — 선형")
    ax1.set_ylim(0, 4.2)
    ax1.set_xticks([]); ax1.set_yticks([]); ax1.set_xlabel("시간", fontsize=9, color=C_AX); ax1.set_ylabel("스케일 두께", fontsize=9, color=C_AX)
    ax1.spines[["top", "right"]].set_visible(False); ax1.legend(fontsize=7.6, frameon=False, loc="upper left")
    ax1.set_title("(a) 성장 — 포물선 법칙", fontsize=10, color=C_AX)
    ax2.set_xlim(0, 6); ax2.set_ylim(0, 6); ax2.axis("off")
    for x0, lab, col, note in ((0.2, "Cr₂O₃", "#3f7d4f", "약 1000 °C 이상 산화 분위기\n에서 휘발해 얇아짐"), (3.2, "Al₂O₃", "#6b7fa8", "더 높은 온도까지\n안정")):
        ax2.add_patch(Rectangle((x0, 0.6), 2.6, 2.4, facecolor="#9aa5b1", edgecolor=C_AX, lw=0.8))
        ax2.add_patch(Rectangle((x0, 3.0), 2.6, 0.35, facecolor=col, edgecolor="none"))
        ax2.text(x0 + 1.3, 3.75, lab, ha="center", fontsize=9, color=col, fontweight="bold")
        ax2.text(x0 + 1.3, 1.8, "합금", ha="center", va="center", fontsize=8.6, color="white")
        ax2.text(x0 + 1.3, 4.8, note, ha="center", fontsize=7.6, color=C_AX)
    ax2.set_title("(b) 보호 스케일 두 가지", fontsize=10, color=C_AX)
    ax3.set_xlim(0, 6); ax3.set_ylim(0, 6); ax3.axis("off")
    ax3.add_patch(Rectangle((0.3, 0.6), 5.4, 2.0, facecolor="#9aa5b1", edgecolor=C_AX, lw=0.8))
    for x, lift, rot in ((0.4, 0.0, 0), (1.5, 0.35, 8), (2.6, 0.0, 0), (3.7, 0.5, -10), (4.8, 0.0, 0)):
        ax3.add_patch(Polygon([(x, 2.6 + lift), (x + 0.95, 2.6 + lift + np.tan(np.radians(rot)) * 0.95),
                               (x + 0.95, 2.9 + lift + np.tan(np.radians(rot)) * 0.95), (x, 2.9 + lift)], closed=True,
                              facecolor="#3f7d4f", edgecolor="none"))
    ax3.text(3.0, 4.2, "가열·냉각 반복 → 열팽창 차이로 박리\n드러난 금속이 Cr·Al 을 다시 소모", ha="center", fontsize=7.8, color=C_M)
    ax3.text(3.0, 0.15, "La·Y·Hf 극미량 → 스케일 밀착↑", ha="center", fontsize=8, color=C_OK)
    ax3.set_title("(c) 박리와 반응성 원소", fontsize=10, color=C_AX)
    fig.subplots_adjust(left=0.04, right=0.99, top=0.86, bottom=0.08, wspace=0.12)
    save(fig, "oxide-scales")


def fig_remelting():
    """VIM · VAR · ESR 장치 개략과 흐름 — 진공 용해 후 전극으로 다시 녹여 굳힘."""
    fig, axes = plt.subplots(1, 3, figsize=(9.0, 4.0))
    for ax in axes:
        ax.set_xlim(0, 4); ax.set_ylim(-0.9, 5.6); ax.set_aspect("equal"); ax.axis("off")
    a = axes[0]
    a.add_patch(Rectangle((0.2, 0.2), 3.6, 4.6, facecolor="none", edgecolor=C_MUTE, lw=1.0, ls="--"))
    a.text(2.0, 4.95, "진공 용기", ha="center", fontsize=8, color=C_MUTE)
    a.add_patch(Polygon([(1.0, 3.4), (3.0, 3.4), (2.7, 1.0), (1.3, 1.0)], closed=True, facecolor="#e0e4e8", edgecolor=C_AX, lw=1.0))
    a.add_patch(Polygon([(1.15, 2.7), (2.85, 2.7), (2.68, 1.15), (1.32, 1.15)], closed=True, facecolor=C_G, alpha=0.8, edgecolor="none"))
    for y in np.linspace(1.2, 3.2, 5):
        a.add_patch(Circle((0.8, y), 0.11, facecolor="#b87333", edgecolor="none")); a.add_patch(Circle((3.2, y), 0.11, facecolor="#b87333", edgecolor="none"))
    a.text(2.0, -0.5, "가스 제거 · Al·Ti 정밀 첨가", ha="center", fontsize=8.2, color=C_AX)
    a.set_title("VIM — 진공 유도 용해", fontsize=10, color=C_AX)
    b = axes[1]
    b.add_patch(Rectangle((1.55, 2.9), 0.9, 2.2, facecolor="#9aa5b1", edgecolor=C_AX, lw=0.9))
    b.text(2.0, 4.0, "전극", ha="center", va="center", fontsize=8, color="white", rotation=90)
    b.add_patch(Rectangle((0.9, 0.3), 2.2, 2.4, facecolor="#cfd6de", edgecolor="#b87333", lw=2.4))
    b.add_patch(Rectangle((1.0, 0.4), 2.0, 1.5, facecolor="#9aa5b1", edgecolor="none"))
    b.add_patch(Rectangle((1.0, 1.9), 2.0, 0.3, facecolor=C_G, edgecolor="none"))
    b.plot([1.8, 2.0, 2.2], [2.85, 2.35, 2.85], color="#e0b000", lw=1.4)
    b.text(3.25, 1.4, "수랭\n구리 주형", fontsize=7.6, color="#b87333", va="center")
    b.text(2.0, -0.5, "진공 아크 · 아래부터 응고 → 편석·개재물↓", ha="center", fontsize=8.0, color=C_AX)
    b.set_title("VAR — 진공 아크 재용해", fontsize=10, color=C_AX)
    c = axes[2]
    c.add_patch(Rectangle((1.55, 2.6), 0.9, 2.5, facecolor="#9aa5b1", edgecolor=C_AX, lw=0.9))
    c.text(2.0, 3.9, "전극", ha="center", va="center", fontsize=8, color="white", rotation=90)
    c.add_patch(Rectangle((0.9, 0.3), 2.2, 2.6, facecolor="#cfd6de", edgecolor="#b87333", lw=2.4))
    c.add_patch(Rectangle((1.0, 0.4), 2.0, 1.2, facecolor="#9aa5b1", edgecolor="none"))
    c.add_patch(Rectangle((1.0, 1.6), 2.0, 0.3, facecolor=C_G, edgecolor="none"))
    c.add_patch(Rectangle((1.0, 1.9), 2.0, 0.85, facecolor="#e8c46a", edgecolor="none"))
    c.text(3.25, 2.3, "녹은\n슬래그", fontsize=7.6, color="#a07a10", va="center")
    c.text(2.0, -0.5, "슬래그가 산화물·황을 걸러냄", ha="center", fontsize=8.2, color=C_AX)
    c.set_title("ESR — 일렉트로슬래그 재용해", fontsize=10, color=C_AX)
    fig.suptitle("VIM 으로 만든 봉을 전극으로 VAR·ESR 에서 다시 녹여 굳힌다 (개략)", fontsize=10, color=C_AX)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.84, bottom=0.03, wspace=0.06)
    save(fig, "remelting-processes")


def fig_twin_boundary():
    """쌍정 — 거울면(쌍정 경계)을 사이에 둔 원자 배열과, 변형이 진행되며 쌍정이 결정립을 나누는 모습(개략)."""
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(8.8, 3.8), gridspec_kw=dict(width_ratios=[1, 1.35]))
    sh = 0.45
    xat = lambda i, j: i + (sh * j if j < 0 else -sh * j) + 4 * sh
    for i in range(-1, 9):
        js = np.arange(-4, 5)
        ax1.plot([xat(i, j) for j in js], js, color="#cfd6de", lw=0.9, zorder=1)
    for j in range(-4, 5):
        for i in range(-1, 9):
            col = C_A if j < 0 else (C_G if j > 0 else C_AX)
            ax1.add_patch(Circle((xat(i, j), j), 0.2, facecolor=col, edgecolor="none", zorder=2))
    ax1.plot([-1.0, 10.0], [0, 0], color=C_M, lw=1.4, ls="--")
    ax1.text(10.1, 0, "쌍정 경계\n(거울면)", fontsize=8.2, color=C_M, va="center")
    ax1.text(4.0, -5.1, "아래: 원래 결정 · 위: 거울상으로 뒤집힌 쌍정", ha="center", fontsize=8.3, color=C_AX)
    ax1.set_xlim(-1.2, 12.0); ax1.set_ylim(-5.6, 4.8); ax1.set_aspect("equal"); ax1.axis("off")
    ax1.set_title("(a) 쌍정 — 원자 배열이 면 하나를 기준으로 뒤집힌다", fontsize=9.6, color=C_AX)
    for k, (n, lab) in enumerate(((0, "변형 전"), (3, "변형 중"), (8, "변형 후"))):
        x0 = k * 3.4
        box = Rectangle((x0, 0), 2.8, 2.8, facecolor="#f1e6d8", edgecolor=C_AX, lw=1.2)
        ax2.add_patch(box)
        for m in range(n):
            y = 0.1 + m * (2.1 / max(n - 1, 1)) if n > 1 else 1.1
            band = Polygon([(x0, y), (x0 + 2.8, y + 0.5), (x0 + 2.8, y + 0.62), (x0, y + 0.12)], closed=True,
                           facecolor=C_G, alpha=0.85, edgecolor="none")
            ax2.add_patch(band)
            band.set_clip_path(box)
        ax2.text(x0 + 1.4, -0.45, lab, ha="center", fontsize=8.8, color=C_AX)
        if k < 2:
            ax2.annotate("", xy=(x0 + 3.3, 1.4), xytext=(x0 + 2.9, 1.4), arrowprops=dict(arrowstyle="->", color=C_AX, lw=1.2))
    ax2.text(5.0, 3.35, "쌍정 경계가 결정립을 잘게 나눔 → 전위 이동 거리↓ → 가공경화 지속", ha="center", fontsize=8.3, color=C_M)
    ax2.set_xlim(-0.2, 10.2); ax2.set_ylim(-0.9, 3.8); ax2.set_aspect("equal"); ax2.axis("off")
    ax2.set_title("(b) TWIP — 늘어날수록 쌍정이 늘어난다", fontsize=9.6, color=C_AX)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.88, bottom=0.04, wspace=0.08)
    save(fig, "twin-boundary")


def fig_osseointegration():
    """골유착 — 뼈가 산화막 표면에 직접 붙는 경우 vs 섬유 조직이 끼는 경우, 다공 격자로의 뼈 성장(개략)."""
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(8.6, 3.8))
    for ax, ok in ((ax1, True), (ax2, None)):
        ax.set_xlim(0, 6); ax.set_ylim(-0.8, 5.2); ax.set_aspect("equal"); ax.axis("off")
    for x0, ok in ((0.2, True), (3.2, False)):
        ax1.add_patch(Rectangle((x0, 0.4), 1.1, 4.0, facecolor="#9aa5b1", edgecolor=C_AX, lw=0.9))
        ax1.add_patch(Rectangle((x0 + 1.1, 0.4), 0.08, 4.0, facecolor="#3f7d4f", edgecolor="none"))
        if not ok:
            ax1.add_patch(Rectangle((x0 + 1.18, 0.4), 0.35, 4.0, facecolor="#e7a3a3", edgecolor="none"))
        bx = x0 + (1.18 if ok else 1.53)
        ax1.add_patch(Rectangle((bx, 0.4), 2.6 - (bx - x0 - 0.0) + 0.1, 4.0, facecolor="#efe2c4", edgecolor="none"))
        rng = np.random.default_rng(7 if ok else 8)
        for _ in range(9):
            ax1.add_patch(Circle((rng.uniform(bx + 0.3, x0 + 2.55), rng.uniform(0.8, 4.0)), 0.16, facecolor="white", edgecolor="#c9b48a", lw=0.6))
        ax1.text(x0 + 1.4, 4.75, "골유착 — 뼈가 직접 닿음" if ok else "섬유 조직이 끼어 흔들림", ha="center", fontsize=8.2,
                 color=C_OK if ok else C_M, fontweight="bold")
    ax1.text(3.0, -0.4, "회색 = 금속 · 초록 = 산화막(TiO₂ 등) · 분홍 = 섬유 조직 · 베이지 = 뼈", ha="center", fontsize=7.6, color=C_AX)
    ax1.set_title("(a) 금속–뼈 계면", fontsize=10, color=C_AX)
    ax2.add_patch(Rectangle((0.4, 0.4), 5.2, 4.0, facecolor="#efe2c4", edgecolor="none"))
    for i in range(5):
        for j in range(4):
            ax2.add_patch(Rectangle((0.6 + i * 1.0, 0.6 + j * 0.95), 0.18, 0.95, facecolor="#9aa5b1", edgecolor="none"))
            ax2.add_patch(Rectangle((0.6 + i * 1.0, 0.6 + j * 0.95), 1.0, 0.16, facecolor="#9aa5b1", edgecolor="none"))
    ax2.add_patch(Rectangle((0.4, 4.4), 5.2, 0.35, facecolor="#9aa5b1", edgecolor=C_AX, lw=0.8))
    ax2.text(3.0, 4.95, "치밀한 몸체", ha="center", fontsize=8, color=C_AX)
    ax2.text(3.0, -0.4, "LPBF 다공 격자 — 구멍 사이로 뼈가 자라 들어가 고정", ha="center", fontsize=8.2, color=C_AX)
    ax2.set_title("(b) 다공 격자와 뼈 성장", fontsize=10, color=C_AX)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.88, bottom=0.04, wspace=0.06)
    save(fig, "osseointegration")


def fig_weldability():
    """용접 균열 세 갈래(개략)와 γ′ 니켈 합금의 Al·Ti 함량 — 조성은 DB 조성 범위의 중간값."""
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9.4, 4.0), gridspec_kw=dict(width_ratios=[1.25, 1]))
    t = np.linspace(0, np.pi, 60)
    ax1.add_patch(Rectangle((0, 0), 8, 2, facecolor="#e6e9ed", edgecolor=C_AX, lw=1.0))
    ax1.add_patch(Polygon(np.column_stack([4 + 2.25 * np.cos(t), 2 - 1.8 * np.sin(t)]), closed=True,
                          facecolor="#f1dfc4", edgecolor="none"))
    ax1.add_patch(Polygon(np.column_stack([4 + 1.5 * np.cos(t), 2 - 1.25 * np.sin(t)]), closed=True,
                          facecolor="#e9b98d", edgecolor=C_AX, lw=0.9))
    ax1.add_patch(Polygon(np.column_stack([4 + 1.5 * np.cos(t), 2 + 0.35 * np.sin(t)]), closed=True,
                          facecolor="#e9b98d", edgecolor=C_AX, lw=0.9))
    zig = lambda x0, y0, y1, n=6, a=0.07: (x0 + a * (-1) ** np.arange(n), np.linspace(y0, y1, n))
    for (xs, ys) in (zig(4.0, 0.9, 2.25), zig(2.05, 1.95, 1.05), zig(5.85, 1.9, 1.1)):
        ax1.plot(xs, ys, color=C_M, lw=1.6)
    ax1.text(4.0, 0.45, "용착금속", ha="center", fontsize=7.8, color=C_AX)
    ax1.text(6.9, 0.35, "열영향부(HAZ)", ha="center", fontsize=7.8, color="#a07a10")
    ax1.annotate("응고 균열\nAl 합금 · 완전 오스테나이트", xy=(4.05, 2.15), xytext=(4.0, 3.35), ha="center", fontsize=8.0,
                 color=C_M, arrowprops=dict(arrowstyle="->", color=C_M, lw=1.0))
    ax1.annotate("저온(수소) 균열\n탄소당량 높은 강", xy=(2.05, 1.5), xytext=(0.9, 3.35), ha="center", fontsize=8.0,
                 color=C_M, arrowprops=dict(arrowstyle="->", color=C_M, lw=1.0))
    ax1.annotate("변형시효 균열\nγ′ 니켈 합금", xy=(5.85, 1.5), xytext=(7.1, 3.35), ha="center", fontsize=8.0,
                 color=C_M, arrowprops=dict(arrowstyle="->", color=C_M, lw=1.0))
    ax1.set_xlim(-0.3, 8.3); ax1.set_ylim(-0.1, 4.3); ax1.set_aspect("equal"); ax1.axis("off")
    ax1.set_title("(a) 용접부 단면 — 재료마다 깨지는 곳이 다르다 (개략)", fontsize=9.6, color=C_AX)
    ti = np.linspace(0, 4.6, 10)
    ax2.fill_between(ti, 3 - 0.5 * ti, 6.2, color="#f4d6d3", alpha=0.7, lw=0)
    ax2.plot(ti, 3 - 0.5 * ti, color=C_M, lw=1.4, ls="--")
    ax2.text(0.15, 5.85, "균열 민감 — 용접·LPBF 가 어렵다", fontsize=8.0, color=C_M, va="top")
    ax2.text(0.15, 0.25, "용접 가능", fontsize=8.0, color=C_OK)
    pts = [("718", 0.90, 0.50, (6, 4)), ("282", 2.10, 1.50, (-21, -9)), ("Waspaloy", 3.00, 1.40, (-44, -13)),
           ("René 41", 3.15, 1.60, (-18, 8)), ("IN939", 3.70, 1.90, (5, 5)), ("IN738", 3.45, 3.45, (6, 3)),
           ("CM247LC", 0.70, 5.50, (7, -3))]
    for name, x, y, off in pts:
        ok = y + 0.5 * x < 3
        ax2.plot(x, y, "o", ms=6, color=C_OK if ok else C_M)
        ax2.annotate(name, (x, y), xytext=off, textcoords="offset points", fontsize=8.0, color=C_AX)
    ax2.set_xlim(0, 4.6); ax2.set_ylim(0, 6.2)
    ax2.set_xlabel("Ti (wt%)", fontsize=8.6); ax2.set_ylabel("Al (wt%)", fontsize=8.6)
    ax2.tick_params(labelsize=7.8)
    ax2.set_title("(b) γ′ 합금의 Al·Ti 와 용접성 경계(개략)", fontsize=9.6, color=C_AX)
    fig.subplots_adjust(left=0.01, right=0.98, top=0.88, bottom=0.13, wspace=0.18)
    save(fig, "weldability-cracks")


def fig_wear_modes():
    """마모의 세 형태(개략)와 Archard 관계 — 경도가 높을수록 같은 거리에서 덜 닳는다."""
    fig, axes = plt.subplots(1, 4, figsize=(10.0, 3.4), gridspec_kw=dict(width_ratios=[1, 1, 1, 1.25]))
    for ax in axes[:3]:
        ax.set_xlim(0, 4); ax.set_ylim(0, 3.2); ax.set_aspect("equal"); ax.axis("off")
    a = axes[0]
    a.add_patch(Polygon([(0, 0), (4, 0), (4, 1.4), (2.6, 1.4), (2.4, 1.05), (0.0, 1.05)], closed=True,
                        facecolor="#cfd6de", edgecolor=C_AX, lw=1.0))
    a.add_patch(Polygon([(2.55, 1.4), (2.85, 2.2), (3.35, 1.95), (3.2, 1.4)], closed=True, facecolor="#5b6b7a", edgecolor="none"))
    a.annotate("", xy=(3.9, 2.5), xytext=(2.2, 2.5), arrowprops=dict(arrowstyle="->", color=C_AX, lw=1.2))
    a.text(3.0, 2.75, "단단한 입자", ha="center", fontsize=7.8, color=C_AX)
    a.text(1.1, 0.55, "지나간 자리의 홈", ha="center", fontsize=7.6, color=C_AX)
    a.set_title("연삭 마모", fontsize=9.6, color=C_AX)
    b = axes[1]
    xs = np.linspace(0, 4, 9)
    b.add_patch(Polygon([(0, 0)] + [(x, 1.0 + (0.25 if i % 2 else 0)) for i, x in enumerate(xs)] + [(4, 0)], closed=True,
                        facecolor="#cfd6de", edgecolor=C_AX, lw=1.0))
    b.add_patch(Polygon([(0, 2.6)] + [(x, 1.5 - (0.25 if i % 2 else 0)) for i, x in enumerate(xs)] + [(4, 2.6)], closed=True,
                        facecolor="#e9b98d", edgecolor=C_AX, lw=1.0))
    b.add_patch(Circle((1.5, 1.27), 0.1, facecolor=C_M, edgecolor="none"))
    b.annotate("붙었다 뜯겨 옮겨 간 조각", xy=(1.5, 1.27), xytext=(2.0, 0.3), ha="center", fontsize=7.6, color=C_M,
               arrowprops=dict(arrowstyle="->", color=C_M, lw=0.9))
    b.annotate("", xy=(3.6, 2.85), xytext=(1.9, 2.85), arrowprops=dict(arrowstyle="->", color=C_AX, lw=1.2))
    b.set_title("응착 마모", fontsize=9.6, color=C_AX)
    c = axes[2]
    c.add_patch(Rectangle((0, 0), 4, 1.0, facecolor="#cfd6de", edgecolor=C_AX, lw=1.0))
    for x in (0.9, 2.0, 3.1):
        c.add_patch(Polygon(np.column_stack([x + 0.22 * np.cos(np.linspace(0, np.pi, 12)),
                                             1.0 - 0.14 * np.sin(np.linspace(0, np.pi, 12))]), closed=True,
                            facecolor="white", edgecolor=C_AX, lw=0.6))
        c.add_patch(Circle((x - 0.55, 2.3), 0.1, facecolor="#5b6b7a", edgecolor="none"))
        c.annotate("", xy=(x - 0.05, 1.15), xytext=(x - 0.5, 2.2), arrowprops=dict(arrowstyle="->", color=C_AX, lw=1.0))
    c.text(2.0, 2.75, "입자·액적이 부딪힘", ha="center", fontsize=7.8, color=C_AX)
    c.set_title("침식 마모", fontsize=9.6, color=C_AX)
    d = axes[3]
    s = np.linspace(0, 1, 10)
    d.plot(s, 0.9 * s, color=C_M, lw=1.8, label="무른 금속 (H 낮음)")
    d.plot(s, 0.25 * s, color=C_A, lw=1.8, label="경화강·탄화물 (H 높음)")
    d.text(0.05, 0.88, "V = K·F·s / H", fontsize=9.4, color=C_AX, va="top")
    d.set_xlim(0, 1); d.set_ylim(0, 1); d.set_xticks([]); d.set_yticks([])
    d.set_xlabel("미끄럼 거리 s", fontsize=8.6); d.set_ylabel("마모 부피 V", fontsize=8.6)
    d.legend(fontsize=7.6, loc="upper left", bbox_to_anchor=(0.0, 0.8), frameon=False)
    d.set_title("Archard 관계 (개략)", fontsize=9.6, color=C_AX)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.86, bottom=0.1, wspace=0.12)
    save(fig, "wear-modes")


def fig_density():
    rows = [("마그네슘 AZ31", 1.78, 45), ("알루미늄 6061", 2.70, 69), ("Ti-6Al-4V", 4.43, 114), ("강", 7.85, 205), ("구리", 8.94, 117)]
    fig, (a, b) = plt.subplots(1, 2, figsize=(9.6, 3.6), sharey=True)
    y = np.arange(len(rows))[::-1]
    for ax, v, col, fmt, lab in ((a, [r[1] for r in rows], C_MUTE, "%.2f", "밀도 ρ (g/cm³)"), (b, [r[2] / r[1] for r in rows], C_A, "%.0f", "비강성 E/ρ (GPa ÷ g/cm³)")):
        ax.barh(y, v, 0.55, color=col)
        for yy, x in zip(y, v):
            ax.text(x + max(v) * 0.02, yy, fmt % x, va="center", fontsize=11, fontweight="bold", color=C_AX)
        ax.set_xlim(0, max(v) * 1.18); ax.set_xlabel(lab, fontsize=11); ax.set_yticks(y); ax.set_yticklabels([r[0] for r in rows], fontsize=11)
        ax.spines[["top", "right"]].set_visible(False); ax.grid(alpha=0.25, axis="x"); ax.set_axisbelow(True)
    a.set_title("밀도는 네 배 넘게 다르지만", fontsize=12, color=C_AX); b.set_title("당기는 막대의 비강성은 거의 같다", fontsize=12, color=C_AX)
    fig.tight_layout(w_pad=2)
    save(fig, "density-specific-stiffness")


def fig_specific_heat():
    # NIST Chemistry WebBook(Chase 1998), 고체 철의 몰열용량 J/mol·K 를 55.845 g/mol 로 나눔
    d = np.array([(298, 25.09), (400, 27.40), (500, 29.68), (600, 32.06), (700, 34.60), (800, 37.85), (900, 43.00), (1000, 54.35), (1042, 83.68), (1100, 46.40)])
    t, cp = d[:, 0] - 273.15, d[:, 1] / 55.845 * 1000
    fig, (a, b) = plt.subplots(1, 2, figsize=(9.6, 3.9), gridspec_kw=dict(width_ratios=[1.5, 1]))
    a.plot(t, cp, "o-", color=C_M, lw=2.2, ms=6, mec="white")
    for i, dx, dy in ((0, 4, 14), (5, -6, 14)):
        a.annotate("%.0f" % cp[i], (t[i], cp[i]), textcoords="offset points", xytext=(dx, dy), ha="center", fontsize=11, fontweight="bold", color=C_M)
    a.text(735, 1510, "자성을 잃는 769 °C", ha="right", va="center", fontsize=10.5, color=C_AX)
    a.set_ylim(300, 1650); a.set_xlim(-10, 900); a.set_xlabel("온도 (°C)", fontsize=11); a.set_ylabel("비열 (J/kg·K)", fontsize=11); a.grid(alpha=0.25)
    a.set_title("철의 비열", fontsize=12, color=C_AX)
    v = [cp[0] * (t[7] - t[0]) / 1000, 24.00 / 55.845 * 1000]
    b.bar([0, 1], v, 0.5, color=[C_MUTE, C_M])
    for i, x in enumerate(v):
        b.text(i, x + 8, "%.0f kJ" % x, ha="center", fontsize=12, fontweight="bold", color=C_AX)
    b.set_xticks([0, 1]); b.set_xticklabels(["상온 비열로\n계산", "실제로\n드는 열"], fontsize=11); b.set_xlim(-0.6, 1.6); b.set_ylim(0, 500); b.set_ylabel("열 (kJ)", fontsize=11)
    b.set_title("1 kg 을 25 → 727 °C 로", fontsize=12, color=C_AX); b.grid(alpha=0.25, axis="y"); b.set_axisbelow(True)
    fig.tight_layout(w_pad=2)
    save(fig, "specific-heat-iron")


def fig_melting_range():
    rows = [("Inconel 625", 1290, 1350), ("Inconel 718", 1260, 1336), ("알루미늄 6061", 582, 652), ("알루미늄 7075", 477, 635)]
    fig, (a, b) = plt.subplots(1, 2, figsize=(9.8, 3.8), gridspec_kw=dict(width_ratios=[1.35, 1]))
    for y, (n, lo, hi) in zip(range(len(rows))[::-1], rows):
        a.barh(y, hi - lo, left=lo, height=0.42, color=C_G if lo > 1000 else C_A)
        right = lo < 1000
        a.text(hi + 20 if right else lo - 20, y, "%d~%d °C (폭 %d)" % (lo, hi, hi - lo), va="center", ha="left" if right else "right", fontsize=10.5, color=C_AX)
    a.set_yticks(range(len(rows))[::-1]); a.set_yticklabels([r[0] for r in rows], fontsize=11); a.set_xlim(400, 1420); a.set_ylim(-0.6, 3.6)
    a.set_xlabel("온도 (°C)", fontsize=11); a.grid(alpha=0.25, axis="x"); a.set_axisbelow(True); a.set_title("고상선에서 액상선까지", fontsize=12, color=C_AX)
    x = np.linspace(0, 10, 300)
    b.plot(x, np.clip((x - 5) / 3, 0, 1) ** 1.6 * 100, color=C_A, lw=2.4); b.plot(x, np.clip((x - 2.2) / 5.8, 0, 1) ** 3 * 100, color=C_M, lw=2.4, ls="--")
    b.annotate("편석이 남으면\n여기서 먼저 녹는다", (2.7, 1.5), xytext=(0.5, 44), ha="left", fontsize=10.5, color=C_M, arrowprops=dict(arrowstyle="->", color=C_M))
    b.text(8.25, 60, "균질한\n합금", fontsize=10.5, color=C_A)
    b.set_xticks([5, 8]); b.set_xticklabels(["고상선", "액상선"], fontsize=11); b.set_xlim(0, 10.4); b.set_ylim(-3, 112); b.set_ylabel("녹은 비율 (%)", fontsize=11); b.set_xlabel("온도 →", fontsize=11)
    b.grid(alpha=0.25); b.set_title("녹기 시작하는 자리(개략)", fontsize=12, color=C_AX)
    fig.tight_layout(w_pad=2)
    save(fig, "melting-range")


def fig_poisson():
    fig, (a, b) = plt.subplots(1, 2, figsize=(9.6, 3.8), gridspec_kw=dict(width_ratios=[1, 1.25]))
    a.add_patch(Rectangle((2, 1.5), 6, 3, fc="none", ec=C_MUTE, lw=1.6, ls="--")); a.add_patch(Rectangle((1.1, 1.85), 7.8, 2.3, fc=C_A, ec=C_A, alpha=0.35, lw=1.6))
    for x0, x1 in ((1.0, 0.1), (9.0, 9.9)):
        a.annotate("", (x1, 3), xytext=(x0, 3), arrowprops=dict(arrowstyle="-|>", color=C_M, lw=2.4))
    a.text(5, 3, "길이는 늘어나고\n폭은 그보다 조금 줄어든다", ha="center", va="center", fontsize=11, color=C_AX)
    a.text(5, 4.85, "점선: 당기기 전", ha="center", fontsize=10.5, color=C_MUTE); a.text(5, 0.75, "ν = 폭의 변형률 ÷ 길이의 변형률", ha="center", fontsize=11.5, color=C_AX, fontweight="bold")
    a.set_xlim(0, 10); a.set_ylim(0.2, 5.6); a.axis("off"); a.set_title("당기면 옆이 줄어든다", fontsize=12, color=C_AX)
    # Special Metals 718 표 3·4 (°F)
    d = np.array([(70, .294), (200, .288), (400, .280), (600, .272), (800, .271), (1000, .271), (1200, .283), (1400, .306), (1600, .331), (1800, .341), (2000, .402)])
    t = (d[:, 0] - 32) / 1.8
    b.plot(t, d[:, 1], "o-", color=C_G, lw=2.2, ms=6, mec="white")
    for i, dy in ((0, 10), (5, -18), (9, -18)):
        b.annotate("%.3f" % d[i, 1], (t[i], d[i, 1]), textcoords="offset points", xytext=(6 if i == 9 else 0, dy), ha="center", fontsize=11, fontweight="bold", color=C_G)
    b.set_ylim(0.24, 0.42); b.set_xlim(-40, 1150); b.set_xlabel("온도 (°C)", fontsize=11); b.set_ylabel("푸아송비 ν", fontsize=11); b.grid(alpha=0.25); b.set_title("Inconel 718 의 푸아송비", fontsize=12, color=C_AX)
    fig.tight_layout(w_pad=2)
    save(fig, "poisson-ratio")


def fig_max_service():
    rows = [("Inconel 718", "산화를 견디는 한계", 980, C_MUTE), ("", "하중을 받을 때", 650, C_M), ("304", "산화 · 계속 쓸 때", 925, C_MUTE), ("", "산화 · 식혔다 데울 때", 870, C_G), ("듀플렉스강", "취화 · 유럽 압력용기 규격", 250, C_M)]
    ys = [5.0, 4.2, 2.9, 2.1, 0.8]
    fig, ax = plt.subplots(figsize=(8.8, 3.9))
    for y, (n, why, v, c) in zip(ys, rows):
        ax.barh(y, v, 0.6, color=c); ax.text(v + 12, y, "%d °C" % v, va="center", fontsize=11.5, fontweight="bold", color=C_AX)
        if v > 500:
            ax.text(14, y, why, va="center", fontsize=10.5, color="white", fontweight="bold")
        else:
            ax.text(v + 125, y, why, va="center", fontsize=10.5, color=C_AX)
    ax.set_yticks([4.6, 2.5, 0.8]); ax.set_yticklabels(["Inconel 718", "304 스테인리스", "듀플렉스강"], fontsize=11.5); ax.tick_params(axis="y", length=0)
    ax.set_xlim(0, 1120); ax.set_ylim(0.2, 5.6); ax.set_xlabel("온도 (°C)", fontsize=11); ax.spines[["top", "right"]].set_visible(False); ax.grid(alpha=0.25, axis="x"); ax.set_axisbelow(True)
    fig.tight_layout()
    save(fig, "max-service-limits")


# ── 설계 용어(안전계수 · 좌굴 · 단면 2차모멘트 · 주응력 · 등가응력 · 균열 · Pareto) + 지르코늄 ──

def _arrow(ax, p0, p1, color, lw=2.0, style="-|>"):
    ax.annotate("", xy=p1, xytext=p0, arrowprops=dict(arrowstyle=style, color=color, lw=lw, shrinkA=0, shrinkB=0))


def fig_safety_factor():
    """안전계수 — (좌) 항복강도 · 허용응력 · 실제 응력, (우) 응력과 강도의 흩어짐이 겹치는 곳."""
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9.8, 4.0), gridspec_kw={"width_ratios": [1, 1.15]})
    ex = np.array([0, 1.2, 3, 6, 10, 14, 18, 21.5]); sy = np.array([0, 60, 78, 89, 94, 95, 90, 80])
    e = np.linspace(0, 21.5, 300); s = np.interp(e, ex, sy)
    ax1.axhspan(0, 30, color=C_A, alpha=0.09); ax1.axhspan(30, 60, color=C_G, alpha=0.13)
    ax1.plot(e, s, color=C_AX, lw=2.2)
    for yv, c, lab in ((60, C_M, "항복강도"), (30, C_G, "허용응력 = 항복강도 ÷ SF"), (22, C_A, "실제로 걸리는 응력")):
        ax1.axhline(yv, color=c, lw=1.4, ls="--")
        ax1.text(23.6, yv + 1.6, lab, ha="right", va="bottom", fontsize=9.5, color=c, fontweight="bold")
    ax1.text(12.5, 44, "여유 (SF = 2 일 때)", ha="center", va="center", fontsize=9.5, color=C_G)
    ax1.set_xlim(0, 24); ax1.set_ylim(0, 108); ax1.set_yticks([]); ax1.set_xticks([])
    ax1.set_xlabel("변형률", fontsize=10.5, color=C_AX); ax1.set_ylabel("응력", fontsize=10.5, color=C_AX)
    ax1.spines[["top", "right"]].set_visible(False)
    ax1.set_title("강도를 안전계수로 나눈 값 아래에서 쓴다", fontsize=10.5, color=C_AX)

    x = np.linspace(20, 140, 500)
    load = np.exp(-0.5 * ((x - 60) / 10) ** 2); strength = np.exp(-0.5 * ((x - 100) / 8) ** 2)
    ax2.fill_between(x, 0, load, color=C_A, alpha=0.22); ax2.plot(x, load, color=C_A, lw=2)
    ax2.fill_between(x, 0, strength, color=C_M, alpha=0.18); ax2.plot(x, strength, color=C_M, lw=2)
    ax2.fill_between(x, 0, np.minimum(load, strength), color="#111", alpha=0.55)
    ax2.text(60, 1.06, "걸리는 응력", ha="center", fontsize=10, color=C_A, fontweight="bold")
    ax2.text(100, 1.06, "재료의 강도", ha="center", fontsize=10, color=C_M, fontweight="bold")
    _arrow(ax2, (60, 1.26), (100, 1.26), C_AX, lw=1.2, style="<|-|>")
    ax2.text(80, 1.30, "평균의 비 = 안전계수", ha="center", va="bottom", fontsize=9.5, color=C_AX)
    ax2.annotate("많이 겹칠수록\n부러질 가능성이 크다", xy=(82.5, 0.07), xytext=(113, 0.52), fontsize=9.5, color="#111",
                 arrowprops=dict(arrowstyle="->", color="#111", lw=1))
    ax2.set_xlim(20, 140); ax2.set_ylim(0, 1.5); ax2.set_yticks([]); ax2.set_xticks([])
    ax2.set_xlabel("응력", fontsize=10.5, color=C_AX); ax2.set_ylabel("나타나는 빈도", fontsize=10.5, color=C_AX)
    ax2.spines[["top", "right"]].set_visible(False)
    ax2.set_title("하중도 강도도 한 값이 아니라 흩어져 있다", fontsize=10.5, color=C_AX)
    fig.tight_layout()
    save(fig, "safety-factor-margin")


def fig_buckling_columns():
    """좌굴 — (좌) 양 끝 지지 네 가지와 K, (우) 세장비에 따른 좌굴 응력(Euler · Johnson)."""
    fig = plt.figure(figsize=(10.4, 4.4))
    gs = fig.add_gridspec(1, 2, width_ratios=[1.2, 1])
    ax = fig.add_subplot(gs[0]); ax2 = fig.add_subplot(gs[1])
    y = np.linspace(0, 1, 200); kL = 4.4934
    fp = np.sin(kL * y) - kL * y + kL * (1 - np.cos(kL * y))
    cols = [("핀 - 핀", "K = 1.0", np.sin(np.pi * y), "pin", "pin"),
            ("고정 - 고정", "K = 0.5", (1 - np.cos(2 * np.pi * y)) / 2, "fix", "fix"),
            ("고정 - 핀", "K = 0.7", fp / np.abs(fp).max(), "fix", "pin"),
            ("고정 - 자유", "K = 2.0", 1 - np.cos(np.pi * y / 2), "fix", "free")]
    for i, (name, k, w, bot, top) in enumerate(cols):
        x0 = i * 1.55
        ax.plot([x0, x0], [0, 1], color=C_MUTE, lw=1, ls=":")
        xs = x0 + 0.30 * w
        ax.plot(xs, y, color=C_A, lw=2.6)
        if bot == "fix":
            ax.add_patch(Rectangle((x0 - 0.32, -0.075), 0.64, 0.075, facecolor="white", edgecolor=C_AX, hatch="////", lw=1))
        else:
            ax.add_patch(Polygon([(x0, 0), (x0 - 0.13, -0.10), (x0 + 0.13, -0.10)], closed=True, facecolor="white", edgecolor=C_AX, lw=1.2))
            ax.plot([x0 - 0.3, x0 + 0.3], [-0.10, -0.10], color=C_AX, lw=1.2)
        xt = xs[-1]
        if top == "fix":
            ax.add_patch(Rectangle((x0 - 0.32, 1.0), 0.64, 0.075, facecolor="white", edgecolor=C_AX, hatch="////", lw=1))
            _arrow(ax, (x0, 1.36), (x0, 1.10), C_M)
        else:
            if top == "pin":
                ax.plot([xt], [1.0], "o", ms=8, mfc="white", mec=C_AX, mew=1.3, zorder=5)
            _arrow(ax, (xt, 1.32), (xt, 1.05), C_M)
        ax.text(xt if top != "fix" else x0, 1.39, "P", ha="center", fontsize=10, color=C_M, fontweight="bold")
        ax.text(x0, -0.24, name, ha="center", fontsize=10, color=C_AX)
        ax.text(x0, -0.39, k, ha="center", fontsize=11, color=C_M, fontweight="bold")
    ax.set_xlim(-0.6, 5.35); ax.set_ylim(-0.48, 1.5); ax.set_axis_off()
    ax.set_title("양 끝을 잡는 방식과 유효길이 계수 K (이론값)", fontsize=10.5, color=C_AX)

    E, Sy = 200000.0, 250.0
    lam1 = np.sqrt(2 * np.pi ** 2 * E / Sy)
    lj = np.linspace(0, lam1, 200); le = np.linspace(lam1, 250, 200); ld = np.linspace(70, lam1, 100)
    ax2.plot(ld, np.pi ** 2 * E / ld ** 2, color=C_MUTE, lw=1.5, ls="--")
    ax2.plot(lj, Sy - (Sy ** 2 / (4 * np.pi ** 2 * E)) * lj ** 2, color=C_M, lw=2.4)
    ax2.plot(le, np.pi ** 2 * E / le ** 2, color=C_A, lw=2.4)
    ax2.axhline(Sy, color=C_AX, lw=1, ls=":"); ax2.text(248, Sy + 6, "항복강도 250 MPa", ha="right", fontsize=9, color=C_AX)
    ax2.plot([lam1], [Sy / 2], "o", color=C_AX, ms=6, zorder=5)
    ax2.annotate("두 식이 만나는 곳\n(세장비 126)", xy=(lam1, Sy / 2), xytext=(150, 185), fontsize=9, color=C_AX,
                 arrowprops=dict(arrowstyle="->", color=C_AX, lw=0.9))
    ax2.text(8, 196, "Johnson 식\n짧고 굵은 기둥", fontsize=9.5, color=C_M, fontweight="bold")
    ax2.text(178, 80, "Euler 식\n가늘고 긴 기둥", fontsize=9.5, color=C_A, fontweight="bold")
    ax2.text(100, 292, "Euler 식을 그대로 쓰면\n실제보다 크게 나온다", fontsize=8.5, color=C_MUTE)
    ax2.set_xlim(0, 250); ax2.set_ylim(0, 350)
    ax2.set_xlabel("세장비  KL / k", fontsize=10.5, color=C_AX); ax2.set_ylabel("좌굴 응력 (MPa)", fontsize=10.5, color=C_AX)
    ax2.spines[["top", "right"]].set_visible(False); ax2.tick_params(colors=C_AX, labelsize=9)
    ax2.set_title("강 (탄성계수 200 GPa)의 좌굴 응력", fontsize=10.5, color=C_AX)
    fig.tight_layout()
    save(fig, "buckling-columns")


def fig_second_moment():
    """단면 2차모멘트 — 면적이 같은 다섯 단면의 I 비교."""
    fig = plt.figure(figsize=(9.8, 4.6))
    gs = fig.add_gridspec(2, 1, height_ratios=[1.25, 1], hspace=0.05)
    ax = fig.add_subplot(gs[0]); axb = fig.add_subplot(gs[1])
    xs = [0, 62, 124, 186, 248]
    b = np.sqrt(500.0)
    ratios = [0.25, 1.0, 3.5, 4.0, 10.3]
    names = ["눕힌 판\n40 × 10", "정사각형\n20 × 20", "속 빈 사각관\n30 × 30, 두께 3.8", "세운 판\n10 × 40", "I 형\n30 × 48, 두께 4"]
    kw = dict(facecolor=C_A, edgecolor=C_AX, lw=1, alpha=0.85)
    ax.add_patch(Rectangle((xs[0] - 20, -5), 40, 10, **kw))
    ax.add_patch(Rectangle((xs[1] - 10, -10), 20, 20, **kw))
    ax.add_patch(Rectangle((xs[2] - 15, -15), 30, 30, **kw))
    ax.add_patch(Rectangle((xs[2] - b / 2, -b / 2), b, b, facecolor="white", edgecolor=C_AX, lw=1))
    ax.add_patch(Rectangle((xs[3] - 5, -20), 10, 40, **kw))
    ax.add_patch(Rectangle((xs[4] - 15, 20), 30, 4, **kw)); ax.add_patch(Rectangle((xs[4] - 15, -24), 30, 4, **kw))
    ax.add_patch(Rectangle((xs[4] - 2, -20), 4, 40, **kw))
    for x0 in xs:
        ax.plot([x0 - 27, x0 + 27], [0, 0], color=C_M, lw=1, ls="--")
    ax.text(xs[0] - 27, 8, "중립축", fontsize=8.5, color=C_M, ha="left", va="bottom")
    ax.set_xlim(-36, 284); ax.set_ylim(-28, 30); ax.set_aspect("equal", adjustable="box"); ax.set_axis_off()
    ax.set_title("면적이 모두 400 mm² 인 단면 — 무게는 같고 굽힘에 버티는 정도만 다르다", fontsize=10.5, color=C_AX)
    cols = [C_MUTE, C_AX, C_A, C_A, C_M]
    axb.bar(xs, ratios, width=30, color=cols)
    for x0, r, n in zip(xs, ratios, names):
        axb.text(x0, r + 0.3, ("%.2f" % r if r < 1 else ("%g" % r)) + " 배" if r != 1 else "1 (기준)", ha="center", va="bottom", fontsize=10.5, color=C_AX, fontweight="bold")
        axb.text(x0, -0.9, n, ha="center", va="top", fontsize=9, color=C_AX)
    axb.set_xlim(-36, 284); axb.set_ylim(0, 12.5); axb.set_xticks([]); axb.set_yticks([0, 5, 10])
    axb.set_ylabel("I (정사각형 = 1)", fontsize=10, color=C_AX)
    axb.spines[["top", "right"]].set_visible(False); axb.tick_params(colors=C_AX, labelsize=9)
    fig.subplots_adjust(left=0.08, right=0.98, top=0.92, bottom=0.17)
    save(fig, "second-moment-sections")


def fig_mohr_circle():
    """주응력 — (좌) 응력 요소와 돌린 요소, (우) Mohr 원. σx=80 · σy=20 · τxy=40 MPa."""
    fig, (ax, ax2) = plt.subplots(1, 2, figsize=(10.2, 4.5), gridspec_kw={"width_ratios": [1.05, 1]})
    ax.add_patch(Rectangle((-1, -1), 2, 2, facecolor="#edf1f5", edgecolor=C_AX, lw=1.6))
    _arrow(ax, (1.42, 0), (2.5, 0), C_A); _arrow(ax, (-1.42, 0), (-2.5, 0), C_A)
    _arrow(ax, (0, 1.42), (0, 1.95), C_A); _arrow(ax, (0, -1.42), (0, -1.95), C_A)
    _arrow(ax, (1.2, -0.7), (1.2, 0.7), C_G, lw=1.7); _arrow(ax, (-1.2, 0.7), (-1.2, -0.7), C_G, lw=1.7)
    _arrow(ax, (-0.7, 1.2), (0.7, 1.2), C_G, lw=1.7); _arrow(ax, (0.7, -1.2), (-0.7, -1.2), C_G, lw=1.7)
    ax.text(1.95, 0.22, "σx = 80", ha="center", fontsize=9.5, color=C_A)
    ax.text(0.12, 2.0, "σy = 20", ha="left", va="center", fontsize=9.5, color=C_A)
    ax.text(0.85, 1.38, "τxy = 40", ha="left", fontsize=9.5, color=C_G)
    ax.text(0, -2.75, "지금 놓인 요소", ha="center", fontsize=10, color=C_AX)
    th = 0.5 * np.arctan2(2 * 40, 80 - 20); c, s_ = np.cos(th), np.sin(th); cx = 5.6
    sq = np.array([[-1, -1], [1, -1], [1, 1], [-1, 1]]); R = np.array([[c, -s_], [s_, c]])
    pts = sq @ R.T + np.array([cx, 0])
    ax.add_patch(Polygon(pts, closed=True, facecolor="#edf1f5", edgecolor=C_AX, lw=1.6))
    _arrow(ax, (cx + 1.25 * c, 1.25 * s_), (cx + 2.55 * c, 2.55 * s_), C_M); _arrow(ax, (cx - 1.25 * c, -1.25 * s_), (cx - 2.55 * c, -2.55 * s_), C_M)
    ax.text(cx + 2.05 * c - 0.1, 2.05 * s_ + 0.42, "σ₁ = 100", ha="center", fontsize=9.5, color=C_M, fontweight="bold")
    ax.text(cx - 1.75 * s_, 1.75 * c + 0.1, "σ₂ = 0", ha="center", fontsize=9.5, color=C_M, fontweight="bold")
    ax.plot([cx, cx + 1.75], [0, 0], color=C_MUTE, lw=0.9, ls=":")
    ang = np.linspace(0, th, 30); ax.plot(cx + 1.5 * np.cos(ang), 1.5 * np.sin(ang), color=C_AX, lw=1)
    ax.text(cx + 1.82, 0.36, "θ = 26.6°", fontsize=9, color=C_AX)
    ax.text(cx, -2.75, "26.6° 돌린 요소 — 전단이 사라진다", ha="center", fontsize=10, color=C_AX)
    ax.set_xlim(-2.9, 8.7); ax.set_ylim(-3.2, 2.7); ax.set_aspect("equal"); ax.set_axis_off()

    t = np.linspace(0, 2 * np.pi, 300)
    ax2.axhline(0, color=C_AX, lw=0.9); ax2.axvline(0, color=C_AX, lw=0.9)
    ax2.plot(50 + 50 * np.cos(t), 50 * np.sin(t), color=C_A, lw=2.2)
    ax2.plot([80, 20], [40, -40], color=C_G, lw=1.4)
    ax2.plot([80, 20], [40, -40], "o", color=C_G, ms=6); ax2.plot([50], [0], "o", color=C_AX, ms=4)
    ax2.plot([100, 0], [0, 0], "o", color=C_M, ms=7, zorder=5); ax2.plot([50], [50], "s", color=C_AX, ms=6)
    ax2.text(83, 44, "x 면 (80, 40)", fontsize=9, color=C_G); ax2.text(17, -51, "y 면 (20, -40)", fontsize=9, color=C_G, ha="center")
    ax2.text(103, 5, "σ₁ = 100", fontsize=9.5, color=C_M, fontweight="bold"); ax2.text(-3, 5, "σ₂ = 0", fontsize=9.5, color=C_M, fontweight="bold", ha="right")
    ax2.text(50, 55, "면내 최대 전단 = 반지름 50", fontsize=9, color=C_AX, ha="center")
    ax2.text(56, -10, "중심 50", fontsize=9, color=C_AX, ha="left")
    a2 = np.linspace(0, 2 * th, 30); ax2.plot(50 + 17 * np.cos(a2), 17 * np.sin(a2), color=C_AX, lw=1)
    ax2.text(69, 6, "2θ = 53.1°", fontsize=9, color=C_AX)
    ax2.set_xlim(-32, 132); ax2.set_ylim(-70, 72); ax2.set_aspect("equal")
    ax2.set_xlabel("수직응력 σ (MPa)", fontsize=10.5, color=C_AX); ax2.set_ylabel("전단응력 τ (MPa)", fontsize=10.5, color=C_AX)
    ax2.spines[["top", "right", "left", "bottom"]].set_visible(False); ax2.tick_params(colors=C_AX, labelsize=9)
    fig.tight_layout()
    save(fig, "mohr-circle")


def fig_yield_surfaces():
    """등가응력 — σ₁-σ₂ 평면의 von Mises 타원과 Tresca 육각형."""
    fig, ax = plt.subplots(figsize=(6.4, 5.6))
    ph = np.linspace(0, 2 * np.pi, 600); cc, ss = np.cos(ph), np.sin(ph)
    r = 1 / np.sqrt(cc ** 2 - cc * ss + ss ** 2)
    ax.fill(r * cc, r * ss, color=C_A, alpha=0.10)
    ax.plot(r * cc, r * ss, color=C_A, lw=2.4)
    hx = [1, 1, 0, -1, -1, 0, 1]; hy = [0, 1, 1, 0, -1, -1, 0]
    ax.plot(hx, hy, color=C_M, lw=1.8, ls="--")
    ax.axhline(0, color=C_AX, lw=0.8); ax.axvline(0, color=C_AX, lw=0.8)
    ax.plot([1], [0], "o", color=C_AX, ms=6); ax.annotate("한 방향 인장\n(인장 시험)", xy=(1, 0), xytext=(1.12, -0.42), fontsize=9, color=C_AX, arrowprops=dict(arrowstyle="->", color=C_AX, lw=0.8))
    ax.plot([0.5774, 0.5], [-0.5774, -0.5], "o", color=C_AX, ms=5)
    ax.annotate("순수 전단(비틀림)\n두 기준의 차이 15 %", xy=(0.54, -0.54), xytext=(0.38, -1.22), fontsize=9, color=C_AX, ha="center", arrowprops=dict(arrowstyle="->", color=C_AX, lw=0.8))
    ax.plot([1.1547], [0.5774], "o", color=C_AX, ms=6); ax.annotate("얇은 압력 용기\n(원주 : 축 = 2 : 1)", xy=(1.1547, 0.5774), xytext=(1.02, 1.18), fontsize=9, color=C_AX, ha="center", arrowprops=dict(arrowstyle="->", color=C_AX, lw=0.8))
    ax.text(-0.72, 0.62, "von Mises", fontsize=10.5, color=C_A, fontweight="bold", ha="center", rotation=42)
    ax.text(-0.5, 0.22, "Tresca", fontsize=10.5, color=C_M, fontweight="bold", ha="center", rotation=45)
    ax.text(0.1, 0.3, "안쪽: 버틴다", fontsize=10, color=C_A); ax.text(-1.38, 1.22, "바깥쪽: 항복한다", fontsize=10, color=C_M)
    ax.set_xlim(-1.5, 1.6); ax.set_ylim(-1.5, 1.5); ax.set_aspect("equal")
    ax.set_xlabel("σ₁ ÷ 항복강도", fontsize=10.5, color=C_AX); ax.set_ylabel("σ₂ ÷ 항복강도", fontsize=10.5, color=C_AX)
    ax.spines[["top", "right"]].set_visible(False); ax.tick_params(colors=C_AX, labelsize=9)
    fig.tight_layout()
    save(fig, "yield-surfaces")


def fig_crack_tip_stress():
    """응력확대계수 — 균열 끝에서의 거리에 따른 응력 σ = K/√(2πr). K = 30 · 15 MPa√m, 항복강도 500 MPa."""
    fig, ax = plt.subplots(figsize=(7.2, 4.4))
    Sy = 500.0
    rr = np.linspace(0.01, 5, 800)
    for K, col, lab in ((30.0, C_M, "K = 30 MPa√m"), (15.0, C_A, "K = 15 MPa√m")):
        sig = K / np.sqrt(2 * np.pi * rr * 1e-3)
        rp = (1 / (2 * np.pi)) * (K / Sy) ** 2 * 1e3
        ax.plot(rr[rr <= rp], sig[rr <= rp], color=col, lw=1.2, ls="--", alpha=0.7)
        ax.plot(np.r_[0, rp, rr[rr > rp]], np.r_[Sy, Sy, sig[rr > rp]], color=col, lw=2.4)
        ax.text(3.2, K / np.sqrt(2 * np.pi * 3.2e-3) + 22, lab, fontsize=10, color=col, fontweight="bold")
    rp30 = (1 / (2 * np.pi)) * (30.0 / Sy) ** 2 * 1e3
    ax.axvspan(0, rp30, color=C_G, alpha=0.15)
    ax.axhline(Sy, color=C_AX, lw=1, ls=":"); ax.text(4.95, Sy + 18, "항복강도 500 MPa", ha="right", fontsize=9, color=C_AX)
    ax.annotate("소성역 (반지름 0.57 mm)\n이미 항복한 곳", xy=(rp30 / 2, 640), xytext=(0.85, 700), fontsize=9, color=C_G, arrowprops=dict(arrowstyle="->", color=C_G, lw=0.9))
    ax.annotate("식대로라면 끝없이 커진다", xy=(0.12, 1090), xytext=(0.9, 1180), fontsize=9, color=C_MUTE, arrowprops=dict(arrowstyle="->", color=C_MUTE, lw=0.9))
    ax.text(2.3, 900, r"$\sigma = \dfrac{K}{\sqrt{2\pi r}}$", fontsize=14, color=C_AX)
    ax.set_xlim(0, 5); ax.set_ylim(0, 1300)
    ax.set_xlabel("균열 끝에서의 거리 r (mm)", fontsize=10.5, color=C_AX); ax.set_ylabel("균열을 벌리는 방향의 응력 (MPa)", fontsize=10.5, color=C_AX)
    ax.spines[["top", "right"]].set_visible(False); ax.tick_params(colors=C_AX, labelsize=9)
    fig.tight_layout()
    save(fig, "crack-tip-stress")


def fig_paris_law():
    """피로 균열 성장 — da/dN 대 ΔK (로그-로그) 세 구간. 개략 곡선."""
    fig, ax = plt.subplots(figsize=(7.0, 4.6))
    C, m, Kth, Kc = 1e-11, 3.0, 5.0, 80.0
    dK = np.logspace(np.log10(Kth * 1.004), np.log10(Kc * 0.996), 600)
    rate = C * dK ** m * (1 - Kth / dK) ** 0.6 / (1 - dK / Kc) ** 0.6
    full = np.logspace(np.log10(2.5), np.log10(110), 50)
    ax.loglog(full, C * full ** m, color=C_MUTE, lw=1.2, ls="--")
    ax.loglog(dK, rate, color=C_M, lw=2.5)
    ax.axvline(Kth, color=C_AX, lw=1, ls=":"); ax.axvline(Kc, color=C_AX, lw=1, ls=":")
    ax.axvspan(2.5, Kth, color=C_A, alpha=0.08); ax.axvspan(55, Kc, color=C_M, alpha=0.08)
    ax.text(3.55, 3e-8, "문턱값 아래\n자라지\n않는다", fontsize=9.5, color=C_A, ha="center", va="center", fontweight="bold")
    ax.text(17, 2.5e-5, "Paris 식이 맞는 구간", fontsize=9.5, color=C_AX, ha="center", va="top", fontweight="bold")
    ax.text(66, 3e-8, "빨라지다\n부러진다", fontsize=9.5, color=C_M, ha="center", va="center", fontweight="bold")
    ax.text(13.5, 2.2e-9, r"$\dfrac{da}{dN} = C\,(\Delta K)^m$", fontsize=13, color=C_AX)
    ax.plot([20, 40, 40], [C * 20 ** m, C * 20 ** m, C * 40 ** m], color=C_AX, lw=1)
    ax.text(42, 2.2e-7, "기울기 m", fontsize=9, color=C_AX)
    ax.text(Kth * 1.04, 1.6e-11, "ΔK_th", fontsize=9.5, color=C_AX); ax.text(Kc * 0.97, 1.6e-11, "K_c", fontsize=9.5, color=C_AX, ha="right")
    ax.set_xlim(2.5, 110); ax.set_ylim(1e-11, 4e-5)
    ax.set_xticks([3, 5, 10, 20, 50, 100]); ax.set_xticklabels(["3", "5", "10", "20", "50", "100"]); ax.minorticks_off()
    ax.set_yticks([1e-11, 1e-10, 1e-9, 1e-8, 1e-7, 1e-6, 1e-5])
    ax.set_yticklabels(["0.01 nm", "0.1 nm", "1 nm", "10 nm", "100 nm", "1 µm", "10 µm"])
    ax.set_xlabel("응력확대계수 범위 ΔK (MPa√m, 로그 눈금)", fontsize=10.5, color=C_AX)
    ax.set_ylabel("한 번 되풀이할 때 자라는 길이 da/dN (로그 눈금)", fontsize=10, color=C_AX)
    ax.spines[["top", "right"]].set_visible(False); ax.tick_params(colors=C_AX, labelsize=9)
    fig.tight_layout()
    save(fig, "paris-law")


def fig_pareto_front():
    """Pareto 최적 — 밀도(작을수록 좋음) 대 강도(클수록 좋음) 산점도와 외곽선. 점은 설명용."""
    rng = np.random.default_rng(11)
    x = rng.uniform(1.6, 9.0, 70); yv = (140 + 105 * x) * rng.uniform(0.22, 1.0, 70)
    order = np.argsort(x); front = []; best = -1.0
    for i in order:
        if yv[i] > best:
            front.append(i); best = yv[i]
    front = np.array(front); mask = np.zeros(len(x), bool); mask[front] = True
    fig, ax = plt.subplots(figsize=(7.0, 4.6))
    p = front[len(front) // 2]
    ax.add_patch(Rectangle((x[p], 0), 10 - x[p], yv[p], facecolor=C_M, alpha=0.08, edgecolor="none"))
    ax.plot([x[p], x[p], 10], [0, yv[p], yv[p]], color=C_M, lw=1, ls=":")
    ax.scatter(x[~mask], yv[~mask], s=26, color=C_MUTE, alpha=0.75, label="밀려난 후보")
    ax.step(np.r_[x[front], 10], np.r_[yv[front], yv[front][-1]], where="post", color=C_M, lw=1.6)
    ax.scatter(x[front], yv[front], s=58, color=C_M, zorder=5, label="Pareto 최적 후보")
    ax.annotate("이 후보보다 무겁고 약한 영역.\n이 안의 재료는 고를 까닭이 없다", xy=(x[p], yv[p]), xytext=(x[p] + 1.7, yv[p] * 0.33), fontsize=9, color=C_M,
                arrowprops=dict(arrowstyle="->", color=C_M, lw=0.9), bbox=dict(boxstyle="round,pad=0.25", fc="white", ec="none", alpha=0.85))
    _arrow(ax, (3.6, 1010), (1.9, 1130), C_A, lw=1.8)
    ax.text(3.7, 1000, "좋은 쪽\n(가볍고 강하다)", fontsize=9.5, color=C_A, va="center", fontweight="bold")
    ax.set_xlim(1, 10); ax.set_ylim(0, 1200)
    ax.set_xlabel("밀도 (g/cm³) — 작을수록 좋다", fontsize=10.5, color=C_AX); ax.set_ylabel("항복강도 (MPa) — 클수록 좋다", fontsize=10.5, color=C_AX)
    ax.legend(loc="lower right", fontsize=9, frameon=False)
    ax.spines[["top", "right"]].set_visible(False); ax.tick_params(colors=C_AX, labelsize=9)
    fig.tight_layout()
    save(fig, "pareto-front")


def fig_neutron_absorption():
    """지르코늄 — 원소별 열중성자 흡수 단면적(barn, 2200 m/s). 자료: NIST Center for Neutron Research(Sears 1992)."""
    data = [("베릴륨 Be", 0.0076), ("마그네슘 Mg", 0.063), ("지르코늄 Zr", 0.185), ("알루미늄 Al", 0.231), ("주석 Sn", 0.626),
            ("나이오브 Nb", 1.15), ("철 Fe", 2.56), ("크로뮴 Cr", 3.05), ("니켈 Ni", 4.49), ("티타늄 Ti", 6.09), ("하프늄 Hf", 104.1)]
    fig, ax = plt.subplots(figsize=(7.4, 4.6))
    ys = np.arange(len(data))[::-1]
    for yy, (n, v) in zip(ys, data):
        col = C_A if "Zr" in n else (C_M if "Hf" in n else C_MUTE)
        ax.barh(yy, v - 0.003, 0.66, left=0.003, color=col)
        ax.text(v * 1.18, yy, "%g" % v, va="center", fontsize=9.5, color=C_AX, fontweight="bold" if col != C_MUTE else "normal")
    ax.set_xscale("log"); ax.set_xlim(0.003, 600); ax.set_xticks([0.01, 0.1, 1, 10, 100]); ax.set_xticklabels(["0.01", "0.1", "1", "10", "100"]); ax.minorticks_off(); ax.set_yticks(ys); ax.set_yticklabels([n for n, _ in data], fontsize=10)
    ax.tick_params(axis="y", length=0); ax.tick_params(colors=C_AX, labelsize=9.5)
    ax.set_xlabel("열중성자 흡수 단면적 (barn, 로그 눈금) — 작을수록 중성자를 덜 잡는다", fontsize=10, color=C_AX)
    ax.spines[["top", "right"]].set_visible(False); ax.grid(alpha=0.25, axis="x"); ax.set_axisbelow(True)
    fig.tight_layout()
    save(fig, "neutron-absorption")


if __name__ == "__main__":
    fig_density()
    fig_specific_heat()
    fig_melting_range()
    fig_poisson()
    fig_max_service()
    fig_modulus_temperature()
    fig_conductivity_strength()
    fig_martensite_lattice()
    fig_fcc_bcc()
    fig_iron_carbon()
    fig_ttt()
    fig_tempering()
    fig_stress_strain()
    fig_sn_curve()
    fig_creep_curve()
    fig_aging_curve()
    fig_dbtt_curve()
    fig_passivation_pitting()
    fig_scc_venn()
    fig_fracture_crack()
    fig_galvanic_cell()
    fig_sensitization()
    fig_gp_zones()
    fig_martensite_morphology()
    fig_pearlite()
    fig_grain_structure()
    fig_steel_microstructures()
    fig_austenite_micro()
    fig_cementite_forms()
    fig_carbide_micro()
    fig_cast_iron_family()
    fig_orowan()
    fig_al_families()
    fig_ti_families()
    fig_ferrite_micro()
    fig_hall_petch()
    fig_cold_work_effects()
    fig_hot_cold_scale()
    fig_annealing_cycle()
    fig_forming_processes()
    fig_casting_process()
    fig_sintering_stages()
    fig_stress_concentration_kt()
    fig_hardness_tests()
    fig_hip_densification()
    fig_strengthening_mechanisms()
    fig_case_hardening()
    fig_stainless_families()
    fig_superalloy_strength()
    fig_red_hardness()
    fig_jominy()
    fig_bainite_upper_lower()
    fig_polymer_pyramid()
    fig_ceramic_families()
    fig_cu_families()
    fig_co_families()
    fig_mg_families()
    fig_refractory_melting()
    fig_toolsteel_hardness()
    fig_maraging_grades()
    fig_schaeffler()
    fig_he_triangle()
    fig_solidification_cracking()
    fig_am_anisotropy()
    fig_friction_map()
    fig_shore_scale()
    fig_mmc_stiffness()
    fig_superelasticity()
    fig_invar_valley()
    fig_banana_diagram()
    fig_carbide_cobalt()
    fig_nylon_moisture()
    fig_cfrp_laminate()
    fig_galling_mechanism()
    fig_binary_phase_diagram()
    fig_pren_ladder()
    fig_uns_copper_ranges()
    fig_edge_dislocation()
    fig_crystal_structures()
    fig_cct_curve()
    fig_true_vs_engineering()
    fig_bauschinger()
    fig_strain_life()
    fig_deformation_map()
    fig_ce_weldability()
    fig_ashby_index()
    fig_spinodal()
    fig_mim_process()
    fig_g_r_map()
    fig_lpbf_process_window()
    fig_lpbf_machine()
    fig_as_built_cells()
    fig_am_surface_roughness()
    fig_am_overhang()
    fig_powder_psd()
    fig_lpbf_substitution_flow()
    fig_hardness_conversion()
    fig_gamma_prime()
    fig_ds_sx_blades()
    fig_weathering_rust()
    fig_heat_resistant_ladder()
    fig_oxide_scales()
    fig_remelting()
    fig_twin_boundary()
    fig_osseointegration()
    fig_weldability()
    fig_wear_modes()
    fig_safety_factor()
    fig_buckling_columns()
    fig_second_moment()
    fig_mohr_circle()
    fig_yield_surfaces()
    fig_crack_tip_stress()
    fig_paris_law()
    fig_pareto_front()
    fig_neutron_absorption()
    print("done →", os.path.abspath(OUT))

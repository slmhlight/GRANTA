# -*- coding: utf-8 -*-
"""
Guide 5부(ch15~ch18)와 4.2 · 7.3 · 7.4 의 도표. 출력: client/src/assets/guide/an-*.png
수치 근거
  X선 투과·회절 깊이  data/nist-mass-attenuation.json (NIST XrayMassCoef), 순금속 밀도, 특성 X선 에너지는 LBNL X-ray Data Booklet Table 1-2
  전자 침투 깊이      Kanaya–Okayama 식 R = 0.0276·A·E^1.67 / (Z^0.89·ρ)
  문턱값              data/sinico2021-cucr1-section.png — Sinico 외 2021, Materials 14, 1995, Fig. 3(a) (CC BY 4.0) 의 일부를 회색조로 자른 것
  그 밖의 표면·기공·탐지·분극 곡선은 원리를 보이려고 만든 가상 자료다. 본문에 적는 값은 실행 때 찍히는 숫자와 같아야 한다.
"""
import json
import math
import os
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch
from matplotlib.ticker import FuncFormatter, NullFormatter
from PIL import Image
from scipy import ndimage
from _common import save, C_AX, C_G, C_A, C_M, C_MUTE, C_OK

DATA = os.path.join(os.path.dirname(__file__), "data")
MU = json.load(open(os.path.join(DATA, "nist-mass-attenuation.json")))
RHO = {"Al": 2.70, "Ti": 4.51, "Fe": 7.87, "Ni": 8.91, "Cu": 8.96}
AZ = {"Al": (26.98, 13), "Ti": (47.87, 22), "Fe": (55.85, 26), "Ni": (58.69, 28), "Cu": (63.55, 29)}
COL = {"Al": C_A, "Ti": C_OK, "Fe": C_AX, "Ni": C_M, "Cu": C_G}


def plain(ax, axis="both"):
    fmt = FuncFormatter(lambda v, _: f"{v:g}")
    for a, on in ((ax.xaxis, axis in ("x", "both")), (ax.yaxis, axis in ("y", "both"))):
        if on:
            a.set_major_formatter(fmt)
            a.set_minor_formatter(NullFormatter())


def title(ax, s):
    ax.set_title(s, fontsize=11, color=C_AX)


def mu_rho(el, e):
    E = np.array([x[0] for x in MU[el]]) + np.arange(len(MU[el])) * 1e-9
    return np.exp(np.interp(np.log(e), np.log(E), np.log([x[1] for x in MU[el]])))


# ───────────── 측정법 지도 ─────────────
def fig_scale():
    rows = [("TEM · STEM", 2e-4, 2, C_M), ("SEM (사진)", 2e-3, 500, C_M), ("SEM-EDS (조성)", 1, 500, C_M),
            ("EBSD (결정 방향)", 0.05, 1000, C_M), ("광학현미경", 0.5, 1e4, C_G),
            ("X선 CT", 5, 1e5, C_A), ("초음파", 300, 1e6, C_A), ("아르키메데스 (평균만)", 3e3, 1e5, C_MUTE)]
    fig, ax = plt.subplots(figsize=(10.4, 5.2))
    for i, (n, lo, hi, c) in enumerate(reversed(rows)):
        ax.barh(i, np.log10(hi) - np.log10(lo), left=np.log10(lo), color=c, alpha=0.75, height=0.58)
        ax.text(-3.85, i, n, ha="right", va="center", fontsize=10.5, color=C_AX)
    top = len(rows) - 0.35
    for v, lab in ((0.02, "석출상\n약 20 nm"), (0.5, "셀 구조\n약 0.5 µm"), (30, "기공 · 결정립\n10~100 µm"), (2000, "균열 · 층 결함\nmm")):
        ax.axvline(np.log10(v), ymax=0.89, color="#333", ls=":", lw=1, zorder=0)
        ax.text(np.log10(v), top, lab, ha="center", va="bottom", fontsize=9.5, color="#333")
    ax.set_xlim(-6.0, 6.2)
    ax.set_ylim(-0.6, len(rows) + 0.6)
    ax.set_yticks([])
    t = [-3, -2, -1, 0, 1, 2, 3, 4, 5, 6]
    ax.set_xticks(t)
    ax.set_xticklabels(["1 nm", "10 nm", "0.1 µm", "1 µm", "10 µm", "0.1 mm", "1 mm", "1 cm", "10 cm", "1 m"])
    ax.set_xlabel("막대 왼쪽 끝 = 구분할 수 있는 가장 작은 크기,  오른쪽 끝 = 한 번에 보는 넓이 (자릿수 개략)", fontsize=10, color=C_AX)
    for s in ("top", "right", "left"):
        ax.spines[s].set_visible(False)
    fig.suptitle("작은 것을 보는 방법은 좁은 곳만 본다", fontsize=13, color=C_AX, y=0.99)
    save(fig, "an-scale")


# ───────────── EDS ─────────────
def fig_eds():
    fig, axs = plt.subplots(1, 2, figsize=(11, 4.5))
    ax = axs[0]
    E = np.linspace(5, 30, 100)
    R = lambda e, el: 0.0276 * AZ[el][0] * e ** 1.67 / (AZ[el][1] ** 0.89 * RHO[el])
    for el in ("Al", "Ti", "Fe", "Ni"):
        ax.semilogy(E, R(E, el), color=COL[el], lw=2, label=el)
    print("KO µm", {f"{el}@{v}kV": round(R(v, el), 2) for el in ("Al", "Ti", "Fe", "Ni") for v in (10, 20)})
    ax.axhline(0.5, color=C_MUTE, ls=":")
    ax.text(29.8, 0.53, "LPBF 셀 크기 약 0.5 µm", ha="right", fontsize=9, color=C_AX)
    ax.set_yticks([0.1, 0.5, 1, 2, 5, 10])
    ax.set_ylim(0.1, 12)
    plain(ax, "y")
    ax.set_xlabel("가속전압 (kV)")
    ax.set_ylabel("전자가 파고드는 깊이 (µm)")
    ax.legend(frameon=False, fontsize=9.5)
    ax.grid(alpha=0.25)
    title(ax, "(a) 점을 찍어도 µm 크기의 부피를 잰다")
    ax = axs[1]
    E = np.linspace(4.2, 5.8, 1600)
    g = lambda c, A, r: A * np.exp(-4 * np.log(2) * ((E - c) / r) ** 2)
    for r, c, lab in ((0.130, C_A, "EDS (폭 130 eV 가정)"), (0.010, C_M, "WDS (폭 10 eV 가정)")):
        y = g(4.51084, 90, r) + g(4.93181, 11.7, r) + g(4.95220, 4, r) + g(5.42729, 0.5, r)
        ax.plot(E, y / y.max() * 100, color=c, lw=1.9, label=lab)
    ax.set_ylim(0, 22)
    ax.annotate("Ti Kβ 4.932", (4.932, 13.2), xytext=(4.62, 18.8), fontsize=9.5, color=C_AX, arrowprops=dict(arrowstyle="-", color=C_MUTE))
    ax.annotate("V Kα 4.952", (4.953, 4.6), xytext=(5.12, 9), fontsize=9.5, color=C_M, arrowprops=dict(arrowstyle="-", color=C_MUTE))
    ax.set_xlabel("X선 에너지 (keV)")
    ax.set_ylabel("Ti Kα 대비 세기 (%)")
    ax.legend(frameon=False, fontsize=9.5, loc="upper right")
    ax.grid(alpha=0.25)
    title(ax, "(b) Ti-6Al-4V 의 V 는 Ti 피크에 묻힌다 (모의 스펙트럼)")
    fig.tight_layout()
    save(fig, "an-eds")


# ───────────── X선 깊이 ─────────────
def fig_xray():
    fig, axs = plt.subplots(1, 2, figsize=(11, 4.6))
    ax = axs[0]
    tau = lambda el, e: math.sin(math.radians(45)) / (2 * mu_rho(el, e) * RHO[el]) * 1e4
    items = [(f"{a}관 → {el}", tau(el, e), COL[el]) for a, e, el in
             (("Cu", 8.04778, "Fe"), ("Cr", 5.41472, "Fe"), ("Mo", 17.47934, "Fe"), ("Cu", 8.04778, "Ti"), ("Cu", 8.04778, "Ni"), ("Cu", 8.04778, "Al"))]
    print("tau µm", [(n, round(v, 1)) for n, v, _ in items])
    ys = np.arange(len(items))[::-1]
    ax.barh(ys, [v for _, v, _ in items], color=[c for *_, c in items], alpha=0.8, height=0.6)
    for y, (n, v, _) in zip(ys, items):
        ax.text(v + 0.4, y, f"{v:.1f} µm", va="center", fontsize=10, color=C_AX)
    ax.set_yticks(ys)
    ax.set_yticklabels([n for n, *_ in items])
    ax.set_xlim(0, 32)
    ax.set_xlabel("회절 신호의 63 % 가 나오는 깊이 (µm, 2θ = 90°)")
    title(ax, "(a) XRD 는 금속의 얇은 겉층만 본다")
    ax = axs[1]
    E = np.linspace(60, 450, 200)
    out = {}
    for el in ("Al", "Ti", "Fe", "Ni", "Cu"):
        t = -math.log(0.10) / (mu_rho(el, E) * RHO[el]) * 10
        ax.semilogy(E, t, color=COL[el], lw=2, label=el)
        out[el] = round(float(np.interp(200, E, t)), 1)
    print("10 % 투과 두께 mm @200 keV", out)
    ax.axvline(200, color=C_MUTE, ls=":")
    ax.set_yticks([1, 2, 5, 10, 20, 50, 100])
    ax.set_ylim(1, 130)
    plain(ax, "y")
    ax.set_xlabel("X선의 유효 에너지 (keV)")
    ax.set_ylabel("투과율이 10 % 가 되는 두께 (mm)")
    ax.legend(frameon=False, fontsize=9.5, ncol=2)
    ax.grid(alpha=0.25)
    title(ax, "(b) CT 는 재료가 무거울수록 얇아야 찍힌다")
    fig.tight_layout()
    save(fig, "an-xray")


# ───────────── 문턱값 ─────────────
def fig_threshold():
    a = np.asarray(Image.open(os.path.join(DATA, "sinico2021-cucr1-section.png"))).astype(float)
    fig, axs = plt.subplots(1, 4, figsize=(13, 3.5), gridspec_kw=dict(width_ratios=[1, 1, 1, 1.25]))
    axs[0].imshow(a, cmap="gray")
    axs[0].set_title("원본 단면 사진", fontsize=11, color=C_AX)
    for ax, t in zip(axs[1:3], (90, 150)):
        ax.imshow(a < t, cmap="gray_r")
        ax.set_title(f"문턱값 {t} → 기공률 {(a < t).mean() * 100:.2f} %", fontsize=11, color=C_AX)
    for ax in axs[:3]:
        ax.set_xticks([])
        ax.set_yticks([])
    th = np.arange(80, 172, 2)
    f = np.array([(a < t).mean() * 100 for t in th])
    ax = axs[3]
    ax.semilogy(th, f, color=C_A, lw=2.2)
    for t in (90, 130, 150):
        v = (a < t).mean() * 100
        print("문턱", t, round(v, 2))
        ax.plot([t], [v], "o", color=C_M)
        ax.annotate(f"{v:.2f} %", (t, v), xytext=(-6, 6), textcoords="offset points", ha="right", fontsize=9.5, color=C_M)
    ax.set_xlim(78, 172)
    plain(ax, "y")
    ax.set_xlabel("이진화 문턱값 (0~255)")
    ax.set_ylabel("면적 기공률 (%)")
    ax.grid(alpha=0.25)
    fig.tight_layout()
    save(fig, "an-threshold")


# ───────────── 아르키메데스 · 기준 밀도 ─────────────
def fig_refdens():
    fig, axs = plt.subplots(1, 2, figsize=(11, 4.5))
    ax = axs[0]
    m = np.logspace(math.log10(0.3), 2, 200)
    ut = 0.5 / math.sqrt(3) * 2.1e-4 / 0.9982
    for u_mg, ls in ((0.1, "-"), (1.0, "--")):
        for el in ("Al", "Fe"):
            dm = m / RHO[el] * 0.9982
            ua = u_mg * 1e-3
            U = 200 * np.sqrt((ua * (1 / m - 1 / dm)) ** 2 + (ua / dm) ** 2 + ut ** 2)
            ax.loglog(m, U, ls, color=COL[el], lw=2, label=f"{el}, 칭량 {u_mg:g} mg")
            print("아르키메데스 U%", el, u_mg, {k: round(float(np.interp(k, m, U)), 3) for k in (1, 5, 20)})
    ax.axhline(0.1, color=C_MUTE, ls=":")
    ax.set_yticks([0.01, 0.03, 0.1, 0.3, 1, 3])
    ax.set_xticks([0.3, 1, 3, 10, 30, 100])
    plain(ax)
    ax.set_xlabel("시편 질량 (g)")
    ax.set_ylabel("밀도의 확장불확도 (k = 2, %)")
    ax.legend(frameon=False, fontsize=9)
    ax.grid(alpha=0.25)
    title(ax, "(a) 작은 시편은 저울 오차가 결과를 정한다")
    ax = axs[1]
    ref = np.linspace(4.40, 4.46, 50)
    for r, c in ((4.40, C_A), (4.41, C_OK), (4.42, C_G)):
        ax.plot(ref, r / ref * 100, color=c, lw=2, label=f"측정값 {r:.2f} g/cm³")
    ax.axhline(100, color=C_MUTE, ls=":")
    ax.set_xlabel("기준으로 쓴 밀도 (g/cm³)")
    ax.set_ylabel("보고되는 상대밀도 (%)")
    ax.legend(frameon=False, fontsize=9.5)
    ax.grid(alpha=0.25)
    title(ax, "(b) Ti-6Al-4V: 기준이 0.01 다르면 0.23 %p 가 움직인다")
    fig.tight_layout()
    save(fig, "an-refdens")


# ───────────── 단면 산포 · CT 손실 ─────────────
def fig_section():
    rng = np.random.default_rng(20261224)
    mu, sg = math.log(0.040), 0.6
    Nv = 0.002 / (math.pi / 6 * math.exp(3 * mu + 4.5 * sg ** 2))
    dmax = math.exp(mu + 4 * sg)

    def section(area):
        n = rng.poisson(Nv * area * dmax)
        D = np.exp(rng.normal(mu, sg, n))
        z = rng.uniform(-dmax / 2, dmax / 2, n)
        h = np.abs(z) < D / 2
        return np.sum(np.pi * (D[h] ** 2 / 4 - z[h] ** 2)) / area * 100

    fig, axs = plt.subplots(1, 2, figsize=(11, 4.5))
    ax = axs[0]
    for area, c, t in ((4, C_M, "2 × 2 mm 한 장"), (100, C_A, "10 × 10 mm 한 장"), (1000, C_OK, "10 × 10 mm 열 장")):
        v = np.array([section(area) for _ in range(4000)])
        lo, hi = np.percentile(v, [2.5, 97.5])
        print("단면", t, round(lo, 3), round(hi, 3))
        ax.hist(v, bins=np.linspace(0, 0.7, 57), density=True, histtype="step", lw=2, color=c, label=f"{t}: 95 % 가 {lo:.2f}~{hi:.2f} %")
    ax.axvline(0.2, color=C_MUTE, ls=":")
    ax.set_xlabel("단면에서 센 기공률 (%) — 참값은 0.20 %")
    ax.set_ylabel("나올 빈도")
    ax.legend(frameon=False, fontsize=9.5)
    title(ax, "(a) 좁은 단면 한 장은 참값을 크게 벗어난다")
    ax = axs[1]
    vox = np.linspace(2, 60, 60)
    D = np.exp(rng.normal(mu, sg, 400000)) * 1000
    V = D ** 3
    for k, c in ((3, C_A), (5, C_M)):
        fr = np.array([V[D >= k * v].sum() for v in vox]) / V.sum() * 100
        print("CT", k, {v: round(float(np.interp(v, vox, fr)), 1) for v in (10, 20, 40)})
        ax.plot(vox, fr, color=c, lw=2.2, label=f"{k} voxel 보다 작은 것을 버릴 때")
    ax.set_ylim(0, 103)
    ax.set_xlabel("voxel 크기 (µm)")
    ax.set_ylabel("CT 가 잡아내는 기공 부피 (%)")
    ax.legend(frameon=False, fontsize=9.5)
    ax.grid(alpha=0.25)
    title(ax, "(b) voxel 이 커지면 기공률이 낮게 나온다")
    fig.tight_layout()
    save(fig, "an-section")


# ───────────── POD ─────────────
def fig_pod():
    rng = np.random.default_rng(11)
    n = 120
    a = rng.uniform(0.05, 1.5, n)
    hit = (rng.random(n) < 1 / (1 + np.exp(-(np.log(a) - math.log(0.35)) / 0.22))).astype(float)
    X = np.c_[np.ones(n), np.log(a)]
    b = np.zeros(2)
    for _ in range(50):
        p = 1 / (1 + np.exp(-X @ b))
        I = X.T @ (X * (p * (1 - p))[:, None])
        b += np.linalg.solve(I, X.T @ (hit - p))
    C = np.linalg.inv(I)
    x = np.linspace(0.05, 1.5, 600)
    Z = np.c_[np.ones(600), np.log(x)]
    eta = Z @ b
    se = np.sqrt(np.einsum("ij,jk,ik->i", Z, C, Z))
    pod, lo = 1 / (1 + np.exp(-eta)), 1 / (1 + np.exp(-(eta - 1.645 * se)))
    a90, a9095 = float(np.interp(0.9, pod, x)), float(np.interp(0.9, lo, x))
    smallest = a[hit == 1].min()
    print("POD a90 %.2f  a90/95 %.2f  가장 작은 발견 %.2f" % (a90, a9095, smallest))
    fig, ax = plt.subplots(figsize=(8.6, 4.8))
    ax.plot(a, hit, "|", color=C_MUTE, ms=11)
    ax.plot(x, pod, color=C_A, lw=2.4, label="찾을 확률 (POD)")
    ax.plot(x, lo, "--", color=C_M, lw=2, label="95 % 신뢰 하한")
    ax.axhline(0.9, color=C_MUTE, ls=":")
    ax.plot([a90, a9095], [0.9, 0.9], "o", color=C_G, ms=7)
    ax.annotate(f"a90 = {a90:.2f} mm", (a90, 0.9), xytext=(-30, 6), textcoords="offset points", ha="right", fontsize=10.5)
    ax.annotate(f"a90/95 = {a9095:.2f} mm", (a9095, 0.9), xytext=(10, -20), textcoords="offset points", fontsize=10.5)
    ax.annotate(f"찾아낸 가장 작은\n결함 {smallest:.2f} mm —\n성능이 아니다", (smallest, 1.0), xytext=(0.02, 0.62), textcoords="data", fontsize=9.5, color=C_AX,
                arrowprops=dict(arrowstyle="->", color=C_MUTE))
    ax.set_ylim(-0.05, 1.08)
    ax.set_xlabel("결함 크기 (mm)")
    ax.set_ylabel("탐지 확률")
    ax.legend(frameon=False, loc="lower right", fontsize=10)
    ax.grid(alpha=0.25)
    title(ax, "결함 120개를 검사한 모의 자료 (세로 눈금: 위 = 찾음, 아래 = 놓침)")
    save(fig, "an-pod")


# ───────────── 겉보기 E ─────────────
def fig_compliance():
    fig, ax = plt.subplots(figsize=(8.6, 4.6))
    K = np.linspace(10, 400, 200)
    A = math.pi * 36 / 4
    for E, c, n in ((70, C_A, "알루미늄 70 GPa"), (114, C_OK, "티타늄 114 GPa"), (200, C_M, "강 · 니켈 200 GPa")):
        r = K / (K + E * A / 30) * 100
        v = float(np.interp(50, K, r))
        ax.plot(K, r, color=c, lw=2.2, label=n)
        ax.plot([50], [v], "o", color=c)
        ax.annotate(f"{v:.0f} %", (50, v), xytext=(7, -12), textcoords="offset points", fontsize=10, color=c, bbox=dict(facecolor="white", edgecolor="none", pad=0.8, alpha=0.85))
        print("겉보기 E %", n, round(v))
    ax.axvline(50, color=C_MUTE, ls=":")
    ax.set_ylim(0, 100)
    ax.set_xlim(0, 400)
    ax.set_xlabel("시험기와 물림 장치의 강성 (kN/mm)")
    ax.set_ylabel("계산된 E ÷ 실제 E (%)")
    ax.legend(frameon=False, fontsize=10, loc="lower right")
    ax.grid(alpha=0.25)
    title(ax, "신장계 없이 구한 탄성계수는 낮게 나온다 (지름 6 mm, 평행부 30 mm)")
    save(fig, "an-compliance")


# ───────────── 비커스 ─────────────
def fig_vickers():
    fig, axs = plt.subplots(1, 2, figsize=(11, 4.4))
    F = np.logspace(-2, math.log10(30), 200)
    for hv, c in ((120, C_A), (350, C_G)):
        d = np.sqrt(1.8544 * F / hv) * 1000
        axs[0].loglog(F, d, color=c, lw=2.2, label=f"HV {hv}")
        axs[1].semilogx(F, 100 / d, color=c, lw=2.2, label=f"HV {hv}")
        print("비커스", hv, {f: (round(float(np.interp(f, F, d)), 1), round(float(np.interp(f, F, 100 / d)), 1)) for f in (0.01, 0.1, 0.3, 1, 10)})
    axs[0].axhspan(50, 150, color=C_OK, alpha=0.10)
    axs[0].text(0.011, 85, "용융풀 크기 (50~150 µm)", fontsize=9.5, color=C_OK)
    axs[0].set_yticks([5, 10, 20, 50, 100, 200, 500])
    axs[0].set_ylabel("압흔 대각선 (µm)")
    axs[1].set_ylim(0, 15)
    axs[1].set_ylabel("대각선을 0.5 µm 잘못 읽을 때 HV 오차 (%)")
    for ax in axs:
        ax.set_xticks([0.01, 0.1, 0.3, 1, 10, 30])
        plain(ax)
        ax.set_xlabel("하중 (kgf)")
        ax.legend(frameon=False, fontsize=10, loc="lower right" if ax is axs[0] else "upper right")
        ax.grid(alpha=0.25)
    title(axs[0], "(a) 하중이 작으면 용융풀 안쪽만 찍는다")
    title(axs[1], "(b) 압흔이 작을수록 읽기 오차가 커진다")
    fig.tight_layout()
    save(fig, "an-vickers")


# ───────────── 거칠기 컷오프 ─────────────
def fig_cutoff():
    rng = np.random.default_rng(20261224)
    dx = 0.5
    x = np.arange(0, 40000, dx)
    bead = ndimage.gaussian_filter1d(rng.normal(size=len(x)), 90 / dx)
    z = 6 * np.sin(2 * np.pi * x / 12500) + 5 * bead / bead.std()
    for c in rng.uniform(0, 40000, 190):
        r = rng.uniform(10, 22)
        m = np.abs(x - c) < r
        z[m] = np.maximum(z[m], z[m].mean() + np.sqrt(r ** 2 - (x[m] - c) ** 2) + 0.3 * r)
    gauss = lambda lc: ndimage.gaussian_filter1d(z, lc * 1000 * math.sqrt(math.log(2) / 2) / math.pi / dx, mode="reflect")
    lcs = [0.08, 0.25, 0.8, 2.5, 8.0]
    Ra = []
    for lc in lcs:
        r = (z - gauss(lc))[4000:-4000]
        Ra.append(np.abs(r - r.mean()).mean())
    print("Ra", dict(zip(lcs, np.round(Ra, 1))))
    fig, axs = plt.subplots(1, 2, figsize=(11, 4.3), gridspec_kw=dict(width_ratios=[1.35, 1]))
    ax = axs[0]
    n = 20000
    ax.plot(x[:n] / 1000, z[:n], color=C_AX, lw=0.7, label="표면 (너울 + 비드 + 붙은 분말, 가상)")
    ax.plot(x[:n] / 1000, gauss(0.8)[:n], color=C_M, lw=2, label="컷오프 0.8 mm 가 '너울'로 빼는 선")
    ax.plot(x[:n] / 1000, gauss(2.5)[:n], color=C_A, lw=2, label="컷오프 2.5 mm 가 빼는 선")
    ax.set_xlabel("위치 (mm)")
    ax.set_ylabel("높이 (µm)")
    ax.legend(frameon=False, fontsize=9, loc="upper right")
    ax.set_ylim(top=ax.get_ylim()[1] * 1.35)
    title(ax, "(a) 컷오프가 짧으면 요철까지 너울로 빠진다")
    ax = axs[1]
    ax.bar(range(5), Ra, color=[C_MUTE, C_MUTE, C_M, C_A, C_MUTE], width=0.62)
    for i, v in enumerate(Ra):
        ax.text(i, v + 0.12, f"{v:.1f}", ha="center", fontsize=11, color=C_AX)
    ax.set_xticks(range(5))
    ax.set_xticklabels([str(v) for v in lcs])
    ax.set_xlabel("컷오프 λc (mm)")
    ax.set_ylabel("Ra (µm)")
    title(ax, "(b) 같은 표면, 같은 자료의 Ra")
    fig.tight_layout()
    save(fig, "an-cutoff")


# ───────────── 파괴인성 유효 두께 ─────────────
def fig_kic():
    fig, ax = plt.subplots(figsize=(8.6, 4.8))
    K = np.linspace(10, 200, 200)
    for sy, c in ((260, C_M), (500, C_G), (900, C_A), (1200, C_OK)):
        ax.semilogy(K, 2.5 * (K / sy) ** 2 * 1000, color=c, lw=2.2, label=f"항복강도 {sy} MPa")
        print("K_IC 두께", sy, {k: round(2.5 * (k / sy) ** 2 * 1000, 1) for k in (50, 80, 100)})
    ax.axhline(25, color=C_MUTE, ls=":")
    ax.text(198, 26.5, "25 mm 두께 시편", ha="right", fontsize=9.5, color=C_AX)
    ax.plot([80], [2.5 * (80 / 900) ** 2 * 1000], "o", color=C_A, ms=8)
    ax.annotate("K = 80, σy = 900 → 19.8 mm", (80, 19.8), xytext=(92, 6.2), fontsize=10, color=C_A, arrowprops=dict(arrowstyle="->", color=C_MUTE))
    ax.set_yticks([0.5, 1, 5, 10, 50, 100, 500])
    ax.set_ylim(0.5, 1000)
    plain(ax, "y")
    ax.set_xlabel("파괴인성 K (MPa·√m)")
    ax.set_ylabel("평면변형에 필요한 두께 2.5 (K/σy)² (mm)")
    ax.legend(frameon=False, fontsize=10, loc="lower right")
    ax.grid(alpha=0.25)
    title(ax, "항복강도가 낮고 질길수록 훨씬 두꺼운 시편이 있어야 한다")
    save(fig, "an-kic")


# ───────────── 분극 곡선 ─────────────
def fig_polar():
    fig, ax = plt.subplots(figsize=(8.6, 5.0))
    Ec, ic, b, ip, Ep = -0.25, 1e-7, 0.12, 1.2e-6, 0.3
    E = np.linspace(-0.5, 0.5, 3000)
    eta = E - Ec
    ia = ic * 10 ** (eta / b)
    ia = ia * ip / (ia + ip) * np.where(E > Ep, 10 ** ((E - Ep) / 0.03), 1)
    i = np.abs(ia - ic * 10 ** (-eta / b)) * 1e6
    ax.semilogx(i, E, color=C_A, lw=2.4)
    X = np.logspace(-7, -5, 5)
    ax.plot(X * 1e6, Ec + b * np.log10(X / ic), "--", color=C_M, lw=1.4)
    ax.plot(X * 1e6, Ec - b * np.log10(X / ic), "--", color=C_M, lw=1.4)
    ax.annotate("① 부식전위 · ② 부식전류\n(점선 두 개가 만나는 곳)", (0.1, Ec), xytext=(0.0016, -0.13), fontsize=10, color=C_M, arrowprops=dict(arrowstyle="->", color=C_MUTE))
    ax.annotate("③ 부동태 구간\n전위가 올라도 전류가 거의 안 는다", (1.25, 0.08), xytext=(4, 0.06), fontsize=10, color=C_OK, va="center", arrowprops=dict(arrowstyle="->", color=C_MUTE))
    ax.annotate("④ 공식전위\n막이 뚫려 전류가 급히 는다", (1.6, Ep + 0.005), xytext=(8, 0.22), fontsize=10, color=C_G, va="center", arrowprops=dict(arrowstyle="->", color=C_MUTE))
    ax.set_xlim(1e-3, 1e3)
    plain(ax, "x")
    ax.set_xlabel("전류밀도의 크기 (µA/cm²)")
    ax.set_ylabel("전위 (V, 기준전극에 대한 값)")
    ax.grid(alpha=0.25)
    title(ax, "분극 곡선에서 읽는 네 가지 (개념 곡선)")
    print("부식속도 µm/년", round(3.27e-3 * 0.1 / 8.0 * 25.5 * 1000, 2))
    save(fig, "an-polar")


# ───────────── 한 빌드의 시편 묶음 ─────────────
def fig_build_set():
    fig, ax = plt.subplots(figsize=(11.4, 5.2))
    ax.set_xlim(0, 11.4)
    ax.set_ylim(0, 5.2)
    ax.axis("off")
    cols = [("빌드 전후", C_MUTE, [("분말 시료", "O · N · H, 입도")]),
            ("① 바닥판에 붙은 채", C_OK, [("부품 전체 치수", "3D 스캔"), ("표면 시편", "Sa · Sz, 잔류응력")]),
            ("② 떼어 낸 직후", C_A, [("브리지 시편", "휜 정도"), ("밀도 큐브", "아르키메데스"), ("가는 핀", "X선 CT")]),
            ("③ 열처리 뒤, 자르기 전", C_G, [("큐브 · 부품", "치수, 침투 검사"), ("인장 봉", "가공, 치수")]),
            ("④ 부수면서", C_M, [("큐브 단면", "기공 → 에칭 → 경도"), ("인장 · 충격 · 피로", "파면 SEM"), ("예비 큐브", "남겨 둔다")])]
    w = 2.12
    for k, (head, c, items) in enumerate(cols):
        x = 0.1 + k * 2.26
        ax.add_patch(FancyBboxPatch((x, 4.35), w, 0.6, boxstyle="round,pad=0.02", fc=c, ec="none", alpha=0.9))
        ax.text(x + w / 2, 4.65, head, ha="center", va="center", color="white", fontsize=10.5, fontweight="bold")
        for j, (a, b) in enumerate(items):
            y = 3.25 - j * 1.0
            ax.add_patch(FancyBboxPatch((x, y), w, 0.82, boxstyle="round,pad=0.02", fc="#f5f7f9", ec=c, lw=1.3))
            ax.text(x + w / 2, y + 0.55, a, ha="center", va="center", fontsize=10.5, color=C_AX, fontweight="bold")
            ax.text(x + w / 2, y + 0.23, b, ha="center", va="center", fontsize=9.5, color=C_AX)
    ax.annotate("", xy=(11.25, 0.62), xytext=(0.15, 0.62), arrowprops=dict(arrowstyle="-|>", color=C_AX, lw=1.8))
    ax.text(5.7, 0.25, "비파괴부터 파괴로 — 오른쪽으로 갈수록 되돌릴 수 없다", ha="center", fontsize=11, color=C_AX)
    save(fig, "an-build-set")


# ───────────── 균열이 자라는 모습 ─────────────
def fig_crack_growth():
    fig, ax = plt.subplots(figsize=(8.6, 4.6))
    C, Y, ds, ac = 5e-9, 1.12, 200, 10.0
    for a0, c in ((1.0, C_M), (0.5, C_A)):
        a = np.linspace(a0, ac, 4000)
        rate = C * (Y * ds * np.sqrt(np.pi * a / 1000)) ** 3
        n = np.concatenate([[0], np.cumsum(np.diff(a) * 0.5 * (1 / rate[1:] + 1 / rate[:-1]))]) / 1e4
        ax.plot(n, a, color=c, lw=2.4, label=f"처음 {a0:g} mm")
        half = float(np.interp(a0 * 2, a, n))
        print("균열 수명", a0, round(n[-1] * 1e4), "두 배가 될 때까지 %", round(half / n[-1] * 100))
        ax.plot([half], [a0 * 2], "o", color=c)
        ax.annotate(f"{n[-1]:.1f}만 번", (n[-1], ac), xytext=(-8, -16), textcoords="offset points", ha="right", fontsize=10.5, color=c)
    ax.axhline(ac, color=C_MUTE, ls=":")
    ax.text(0.2, ac + 0.2, "임계 크기 10 mm", fontsize=10, color=C_AX)
    ax.set_ylim(0, 11)
    ax.set_xlim(0, 24)
    ax.set_xlabel("하중을 되풀이한 횟수 (만 번)")
    ax.set_ylabel("균열 길이 (mm)")
    ax.legend(frameon=False, fontsize=10, loc="center left")
    ax.grid(alpha=0.25)
    title(ax, "균열은 내내 느리게 자라다 끝에서 갑자기 커진다 (동그라미 = 길이가 두 배가 된 때)")
    save(fig, "an-crack-growth")


# ───────────── Larson–Miller ─────────────
def fig_lmp():
    fig, ax = plt.subplots(figsize=(8.6, 4.6))
    T = np.linspace(560, 680, 200)
    t = lambda x: 10 ** (22500 / (x + 273) - 20)
    ax.semilogy(T, t(T), color=C_M, lw=2.4)
    for x, dx, dy in ((600, 10, 6), (650, 10, 6)):
        v = t(x)
        print("LMP 22500", x, f"{v:.2e}", round(v / 8760, 1), "년")
        ax.plot([x], [v], "o", color=C_A, ms=8)
        ax.annotate(f"{x} °C → 약 {v / 8760:.0f}년" if v > 5 * 8760 else f"{x} °C → 약 {v / 8760:.1f}년", (x, v), xytext=(dx, dy), textcoords="offset points", fontsize=10.5, color=C_AX)
    ax.axhline(1e5, color=C_MUTE, ls=":")
    ax.text(679, 1.15e5, "10만 시간 (약 11년)", ha="right", fontsize=9.5, color=C_AX)
    print("10만 시간 온도", round(22500 / 25 - 273))
    ax.set_xlabel("온도 (°C)")
    ax.set_ylabel("끊어질 때까지 걸리는 시간 (h)")
    ax.grid(alpha=0.25, which="both")
    title(ax, "같은 응력에서도 온도를 조금 올리면 수명이 크게 준다 (LMP 22,500, C = 20)")
    save(fig, "an-lmp")


# ───────────── 금형 냉각 유로 ─────────────
def fig_conformal():
    fig, axs = plt.subplots(1, 2, figsize=(11, 4.0))
    x = np.linspace(0, 10, 400)
    surf = 3.2 + 1.9 * np.exp(-((x - 5) / 1.7) ** 2)
    for ax, conf in zip(axs, (False, True)):
        ax.fill_between(x, 0, surf, color="#dfe5ea", ec=C_AX, lw=1.2)
        ax.fill_between(x, surf, surf + 0.35, color=C_G, alpha=0.75)
        xs = np.linspace(1, 9, 7)
        ys = np.interp(xs, x, surf) - 0.95 if conf else np.full(7, 1.6)
        d = []
        for a, b in zip(xs, ys):
            ax.add_patch(plt.Circle((a, b), 0.3, fc=C_A, ec="white", lw=1.2, zorder=3))
            d.append(float(np.min(np.hypot(x - a, surf - b)) - 0.3))
        k = 3
        ax.annotate("", xy=(5, 5.1), xytext=(xs[k], ys[k] + 0.3), arrowprops=dict(arrowstyle="<->", color=C_M, lw=1.8), zorder=4)
        ax.text(5.0, 5.75, "튀어나온 곳까지 " + ("가깝다" if conf else "멀다"), ha="center", fontsize=10.5, color=C_M)
        print("유로에서 면까지", "굽은" if conf else "곧은", [round(v, 2) for v in d])
        ax.set_xlim(0, 10)
        ax.set_ylim(0, 6.3)
        ax.set_aspect("equal")
        ax.axis("off")
        title(ax, "(b) LPBF — 면을 따라 굽은 유로" if conf else "(a) 드릴 — 곧은 유로")
    axs[0].text(0.15, 3.75, "플라스틱 제품", fontsize=10, color=C_G)
    axs[0].text(0.2, 0.35, "금형강", fontsize=10, color=C_AX)
    save(fig, "an-conformal")


if __name__ == "__main__":
    for name, fn in list(globals().items()):
        if name.startswith("fig_"):
            fn()

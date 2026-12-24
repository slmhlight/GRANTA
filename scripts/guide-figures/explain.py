# -*- coding: utf-8 -*-
"""
글만 있던 절의 설명 도표. 출력: client/src/assets/guide/ex-*.png
  ex-index 성능지수(2장) · ex-pareto Pareto(2장) · ex-temp 사용온도(3장) · ex-stiffness 재료와 두께(5.2)
  ex-notch 노치(7.2) · ex-dfm LPBF 형상 한계(11.4) · ex-ratio 응력비(12.4) · ex-hip HIP(14.8)
  ex-prep 시편 준비(16.2) · ex-count 조직 정량(16.4) · ex-tensile 인장 곡선(17.2) · ex-fatigue 피로 시험(17.5)
  ex-rate 당기는 속도(17.2) · ex-cte 열팽창의 온도 구간(17.7)
  ex-residual 잔류응력(17.9) · ex-judge 합격 판정(18.1) · ex-basis 통계 기준(19.2)
본문 예제와 같은 숫자를 쓰는 그림은 본문의 값을 그대로 넣고 여기서 다시 계산한다.
"""
import json
import os
import re
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, FancyBboxPatch, Polygon, Rectangle
from scipy.spatial import cKDTree
from scipy.stats import nct, norm, t as student
from _common import save, C_AX, C_G, C_A, C_M, C_MUTE, C_OK

INDEX = os.path.join(os.path.dirname(__file__), "..", "..", "client", "public", "materials", "index.json")
FAM = {"Aluminum": ("알루미늄", "#e08a00"), "Titanium": ("티타늄", "#0891b2"), "Steel": ("강·스테인리스", "#3b82f6"),
       "Nickel": ("니켈", "#8b5cf6"), "Copper": ("구리", "#b45309"), "Magnesium": ("마그네슘", "#0d9488"),
       "Cobalt": ("코발트", "#db2777"), "Refractory": ("내화금속", "#475569")}


def metals():
    with open(INDEX, encoding="utf8") as f:
        return [m for m in json.load(f) if m["category"] == "Metal"]


def fam(m):
    return (m.get("profiles") or {}).get("colorFamily")


def title(ax, s, fs=11.5):
    ax.set_title(s, fontsize=fs, color=C_AX, pad=8)


def bare(ax, xlim, ylim):
    ax.set_xlim(*xlim); ax.set_ylim(*ylim); ax.set_aspect("equal"); ax.axis("off")


# ───────────────────────── 2장 성능지수 ─────────────────────────
def fig_index():
    fig, (ax, bx) = plt.subplots(1, 2, figsize=(12, 5.4), gridspec_kw=dict(width_ratios=[1.15, 1]))
    rows = [m for m in metals() if m.get("density") and m.get("modulus")]
    for k in ("Steel", "Aluminum", "Titanium", "Nickel", "Copper", "Magnesium"):
        g = [m for m in rows if fam(m) == k]
        ax.loglog([m["density"] for m in g], [m["modulus"] for m in g], "o", ms=5.5, color=FAM[k][1], alpha=0.7, mec="white", mew=0.4, label=FAM[k][0])
    r0, e0 = 7.85, 205.0
    rho = np.logspace(np.log10(1.5), np.log10(12), 100)
    for n, col, lab, xl in ((1, C_AX, "봉: E/ρ", 1.62), (2, C_G, "보: E$^{1/2}$/ρ", 2.72), (3, C_M, "판: E$^{1/3}$/ρ", 3.95)):
        ax.plot(rho, e0 * (rho / r0) ** n, color=col, lw=2)
        ax.text(xl, {1: 53, 2: 19.6, 3: 19.6}[n], lab, fontsize=10, color=col, fontweight="bold", ha="left",
                bbox=dict(fc="white", ec="none", pad=1.0, alpha=0.9))
    ax.plot([r0], [e0], "*", color="#111", ms=15, zorder=6)
    ax.annotate("기준: 강", (r0, e0), textcoords="offset points", xytext=(-9, 11), ha="right", fontsize=10, fontweight="bold", color="#111")
    ax.set_xlim(1.5, 12); ax.set_ylim(17, 420)
    ax.set_xticks([2, 3, 5, 8, 12]); ax.set_xticklabels(["2", "3", "5", "8", "12"]); ax.minorticks_off()
    ax.set_yticks([20, 50, 100, 200, 400]); ax.set_yticklabels(["20", "50", "100", "200", "400"])
    ax.set_xlabel("밀도 ρ (g/cm³)", fontsize=10.5); ax.set_ylabel("탄성계수 E (GPa)", fontsize=10.5)
    ax.grid(alpha=0.25); ax.legend(loc="lower right", fontsize=9)
    title(ax, "(a) 선의 왼쪽 위에 있으면 강보다 가볍다")
    mats = [("강", 7.85, 205, FAM["Steel"][1]), ("티타늄", 4.43, 114, FAM["Titanium"][1]), ("알루미늄", 2.70, 69, FAM["Aluminum"][1]), ("마그네슘", 1.78, 45, FAM["Magnesium"][1])]
    for i, (name, r, e, col) in enumerate(mats):
        for j, n in enumerate((1, 2, 3)):
            v = (r / e ** (1 / n)) / (r0 / e0 ** (1 / n))
            bx.bar(j + (i - 1.5) * 0.2, v, 0.19, color=col, label=name if j == 0 else None)
            bx.text(j + (i - 1.5) * 0.2, v + 0.015, "%.2f" % v, ha="center", fontsize=8.8, color=C_AX)
    bx.set_xticks([0, 1, 2]); bx.set_xticklabels(["당기는 봉\n(단면적만 바꿈)", "휘는 보\n(정사각 단면)", "휘는 판\n(두께만 바꿈)"], fontsize=10)
    bx.set_ylim(0, 1.32); bx.set_ylabel("같은 강성을 낼 때의 무게 (강 = 1)", fontsize=10.5)
    bx.legend(loc="upper center", ncol=4, fontsize=9, frameon=False)
    bx.grid(alpha=0.25, axis="y"); bx.set_axisbelow(True)
    title(bx, "(b) 휘는 부품일수록 가벼운 금속이 이긴다")
    fig.tight_layout(w_pad=2.5)
    save(fig, "ex-index")


# ───────────────────────── 2장 Pareto ─────────────────────────
def fig_pareto():
    rows = [m for m in metals() if m.get("process") == "LPBF" and m.get("density") and m.get("yield_strength")]
    rows.sort(key=lambda m: (m["density"], -m["yield_strength"]))
    front, best = [], -1
    for m in rows:
        if m["yield_strength"] > best:
            front.append(m); best = m["yield_strength"]
    fig, ax = plt.subplots(figsize=(11.4, 5.4))
    ids = {m["id"] for m in front}
    rest = [m for m in rows if m["id"] not in ids]
    ax.plot([m["density"] for m in rest], [m["yield_strength"] for m in rest], "o", color="#b6bec8", ms=6, mec="white", mew=0.4, label="더 가볍고 강한 후보가 따로 있는 재료")
    x, y = [m["density"] for m in front], [m["yield_strength"] for m in front]
    ax.step(x + [9.6], y + [y[-1]], where="post", color=C_G, lw=1.8, alpha=0.9)
    ax.plot(x, y, "*", color=C_G, ms=15, mec="white", mew=0.6, label="Pareto 최적 — 둘 다 이기는 후보가 없다", zorder=5)
    for i, m in enumerate(front, 1):
        near = i < len(front) and front[i]["density"] - m["density"] < 0.15
        after = i > 1 and m["density"] - front[i - 2]["density"] < 0.15
        ax.annotate(str(i), (m["density"], m["yield_strength"]), textcoords="offset points", xytext=(8, -14) if after else (-6, 10), ha="left" if after else "right", fontsize=10.5, color=C_M, fontweight="bold",
                    bbox=dict(fc="white", ec="none", pad=0.8, alpha=0.9) if after or near else None)
    names = "\n".join("%d  %s" % (i, re.sub(r"\s*\(.*?\)", "", m["name"])) for i, m in enumerate(front, 1))
    ax.text(1.02, 0.98, "외곽선 위의 재료\n" + names, transform=ax.transAxes, va="top", fontsize=9.2, color=C_AX, linespacing=1.55)
    ax.set_xlim(1.6, 9.6); ax.set_ylim(0, max(y) * 1.12)
    ax.set_xlabel("밀도 (g/cm³) — 작을수록 좋다", fontsize=10.5); ax.set_ylabel("항복강도 (MPa) — 클수록 좋다", fontsize=10.5)
    ax.grid(alpha=0.25); ax.legend(loc="upper left", fontsize=9.3)
    title(ax, "가볍고 강한 쪽의 외곽선 — LPBF 금속 %d개 가운데 %d개만 남는다" % (len(rows), len(front)), 12.5)
    save(fig, "ex-pareto")


# ───────────────────────── 3장 사용온도 ─────────────────────────
def fig_temp():
    fig, ax = plt.subplots(figsize=(10.4, 5.0))
    rows = [m for m in metals() if m.get("max_service_temp")]
    fams = []
    for k in FAM:
        v = np.array([m["max_service_temp"] for m in rows if fam(m) == k], float)
        lp = np.array([m["max_service_temp"] for m in rows if fam(m) == k and m.get("process") == "LPBF"], float)
        fams.append((np.median(v), k, v, lp))
    fams.sort()
    for i, (med, k, v, lp) in enumerate(fams):
        lo, hi = np.percentile(v, [10, 90])
        ax.barh(i, hi - lo, left=lo, height=0.5, color=FAM[k][1], alpha=0.35)
        ax.plot([med, med], [i - 0.25, i + 0.25], color=FAM[k][1], lw=3)
        if len(lp):
            ax.plot(np.unique(lp), [i] * len(np.unique(lp)), "D", ms=5, color=C_M, mec="white", mew=0.5, zorder=5, label="LPBF 재료" if k == "Steel" else None)
        ax.text(max(hi, lp.max() if len(lp) else 0) + 25, i, "가운데값 %.0f °C" % med, va="center", fontsize=9.3, color=C_AX)
    ax.set_yticks(range(len(fams))); ax.set_yticklabels(["%s (%d)" % (FAM[k][0], len(v)) for _, k, v, _ in fams], fontsize=10)
    ax.axvline(600, color=C_M, lw=1.2, ls=":")
    ax.text(600, len(fams) - 0.38, "고온 부품의 경계 600 °C", ha="center", fontsize=9.5, color=C_M, bbox=dict(fc="white", ec="none", pad=1.5))
    ax.set_xlim(0, 2150); ax.set_ylim(-0.6, len(fams) + 0.05)
    ax.set_xlabel("최고 사용온도 안내값 (°C) — 색 띠는 가운데 80 %, 괄호는 재료 수", fontsize=10.3)
    ax.grid(alpha=0.25, axis="x"); ax.set_axisbelow(True); ax.legend(loc="lower right", fontsize=9.5)
    title(ax, "온도가 먼저 family 를 정한다", 12.5)
    save(fig, "ex-temp")


# ───────────────────────── 5.2 재료와 두께 ─────────────────────────
def fig_stiffness():
    fig, (ax, bx) = plt.subplots(1, 2, figsize=(11.4, 4.9), gridspec_kw=dict(width_ratios=[1.35, 1]))
    F, L, b = 200.0, 100.0, 12.0
    h = np.linspace(7, 15, 200)
    mats = (("강", 205, 7.85, FAM["Steel"][1]), ("티타늄", 114, 4.43, FAM["Titanium"][1]), ("알루미늄", 69, 2.70, FAM["Aluminum"][1]))
    need = {}
    for name, e, r, col in mats:
        d = F * L ** 3 / (3 * e * 1000 * b * h ** 3 / 12)
        ax.plot(h, d, color=col, lw=2.4, label="%s (E = %d GPa)" % (name, e))
        need[name] = (F * L ** 3 / (3 * e * 1000 * b / 12 * 0.5)) ** (1 / 3)
        ax.plot([need[name]], [0.5], "o", color=col, ms=8, zorder=5, mec="white")
        ax.text(need[name] - 0.12, 0.43, "%.1f mm" % need[name], ha="right", va="top", fontsize=9.8, color=col, fontweight="bold", bbox=dict(fc="white", ec="none", pad=0.8, alpha=0.85))
    ax.axhline(0.5, color=C_M, lw=1.4, ls="--"); ax.text(14.9, 0.525, "처짐 한계 0.5 mm", ha="right", fontsize=9.8, color=C_M)
    ax.axvline(10, color=C_MUTE, lw=1, ls=":"); ax.text(10.08, 1.33, "예제의 단면\n(12 × 10 mm, I = 1,000 mm⁴)", fontsize=9, color=C_AX, va="top")
    ax.set_xlim(7, 15); ax.set_ylim(0, 1.4)
    ax.set_xlabel("보의 높이 h (mm) — 폭 12 mm, 길이 100 mm, 끝에 200 N", fontsize=10); ax.set_ylabel("끝의 처짐 δ (mm)", fontsize=10.5)
    ax.grid(alpha=0.25); ax.legend(loc="upper right", bbox_to_anchor=(1, 0.82), fontsize=9.3)
    title(ax, "(a) 높이를 조금 키우면 낮은 E 를 메운다")
    base = need["강"] * 7.85
    for i, (name, e, r, col) in enumerate(mats):
        v = need[name] * r / base
        bx.bar(i, v, 0.55, color=col); bx.text(i, v + 0.02, "%.2f" % v, ha="center", fontsize=11, fontweight="bold", color=C_AX)
    bx.set_xticks(range(3)); bx.set_xticklabels(["%s\nh = %.1f mm" % (m[0], need[m[0]]) for m in mats], fontsize=10)
    bx.set_ylim(0, 1.15); bx.set_ylabel("무게 (강 = 1)", fontsize=10.5); bx.grid(alpha=0.25, axis="y"); bx.set_axisbelow(True)
    title(bx, "(b) 같은 처짐을 맞춘 보의 무게")
    fig.tight_layout(w_pad=2.5)
    save(fig, "ex-stiffness")


# ───────────────────────── 7.2 노치 ─────────────────────────
# client/src/lib/engineering-calcs.ts 의 SHOULDER_C 와 같은 계수
SHOULDER = {
    "인장": [(2, [(0.926, 1.157, -0.099), (0.012, -3.036, 0.961), (-0.302, 3.977, -1.744), (0.365, -2.098, 0.878)]),
           (20, [(1.200, 0.860, -0.022), (-1.805, -0.346, -0.038), (2.198, -0.486, 0.165), (-0.593, -0.028, -0.106)])],
    "굽힘": [(2, [(0.947, 1.206, -0.131), (0.022, -3.405, 0.915), (0.869, 1.777, -0.555), (-0.810, 0.422, -0.260)]),
           (20, [(1.232, 0.832, -0.008), (-3.813, 0.968, -0.260), (7.423, -4.868, 0.869), (-3.839, 3.070, -0.600)])],
    "비틀림": [(4, [(0.905, 0.783, -0.075), (-0.437, -1.969, 0.553), (1.557, 1.073, -0.578), (-1.061, 0.171, 0.086)])],
}


def kt(load, rd, Dd=1.5):
    h = (Dd - 1) / 2 / rd
    x = (Dd - 1) / Dd
    for hi, C in SHOULDER[load]:
        if h <= hi:
            return sum((a + b * np.sqrt(h) + c * h) * x ** i for i, (a, b, c) in enumerate(C))
    return np.nan


def fig_notch():
    fig, (ax, bx) = plt.subplots(1, 2, figsize=(11.8, 5.0))
    r = np.linspace(1, 5, 300)
    s = 1 + 0.5 / r ** 2 + 1.5 / r ** 4
    ax.fill_between(r, 1, s, color=C_M, alpha=0.12)
    ax.plot(r, s, color=C_M, lw=2.6)
    ax.axhline(1, color=C_A, lw=1.4, ls="--"); ax.text(4.95, 0.86, "멀리 떨어진 곳의 응력 = 1배", ha="right", fontsize=9.8, color=C_A)
    ax.add_patch(Rectangle((0, 0), 1, 3.6, fc="#e5e9ef", ec=C_AX, lw=1.2)); ax.text(0.5, 1.8, "구멍", ha="center", va="center", fontsize=11, color=C_AX)
    ax.annotate("구멍 가장자리: 3배", (1, 3), xytext=(1.7, 3.2), fontsize=10.5, color=C_M, fontweight="bold", va="center", arrowprops=dict(arrowstyle="->", color=C_M))
    v2 = 1 + 0.5 / 4 + 1.5 / 16
    ax.plot([2], [v2], "o", color=C_M, ms=7)
    ax.annotate("반지름만큼만 떨어져도 %.2f배" % v2, (2, v2), xytext=(2.35, 1.95), fontsize=10, color=C_AX, arrowprops=dict(arrowstyle="->", color=C_MUTE))
    ax.set_xlim(0, 5); ax.set_ylim(0, 3.6)
    ax.set_xticks([0, 1, 2, 3, 4, 5]); ax.set_xlabel("구멍 중심에서의 거리 (구멍 반지름의 배수)", fontsize=10.3); ax.set_ylabel("응력 ÷ 멀리 떨어진 곳의 응력", fontsize=10.3)
    ax.grid(alpha=0.25)
    title(ax, "(a) 몰리는 자리는 좁다 — 넓은 판의 둥근 구멍")
    x = np.linspace(0.0126, 0.3, 200)
    for load, col in (("인장", C_G), ("굽힘", C_A), ("비틀림", C_OK)):
        bx.plot(x, [kt(load, v) for v in x], color=col, lw=2.4, label=load)
    for rd, lab, dx, dy in ((0.03, "r = 0.3 mm", 14, 12), (0.2, "r = 2 mm", -10, 52)):
        v = kt("굽힘", rd)
        bx.plot([rd], [v], "o", color=C_A, ms=8, zorder=5, mec="white")
        bx.annotate("%s → %.2f" % (lab, v), (rd, v), textcoords="offset points", xytext=(dx, dy), fontsize=10, color=C_A, fontweight="bold", ha="left" if dx > 0 else "center", arrowprops=dict(arrowstyle="->", color=C_A) if dx < 0 else None)
    bx.set_xlim(0, 0.3); bx.set_ylim(1, 3.6)
    bx.set_xlabel("필렛 반경 ÷ 가는 쪽 지름 (r/d) — 계단축 15 → 10 mm", fontsize=10.3); bx.set_ylabel("응력집중계수 Kt", fontsize=10.3)
    bx.grid(alpha=0.25); bx.legend(loc="upper right", fontsize=10, title="하중")
    title(bx, "(b) 모서리를 조금만 둥글려도 크게 준다")
    fig.tight_layout(w_pad=2.5)
    save(fig, "ex-notch")


# ───────────────────────── 11.4 LPBF 형상 한계 ─────────────────────────
def fig_dfm():
    METAL, PLATE, POW = "#9fb3c8", "#5b6b7d", "#f3e3bd"
    fig, axs = plt.subplots(2, 3, figsize=(11.6, 7.2))
    for ax in axs.flat:
        bare(ax, (0, 10), (-1.3, 8.4))
        ax.add_patch(Rectangle((0.3, -0.5), 9.4, 0.5, fc=PLATE, ec="none"))

    def head(ax, s, rule):
        ax.text(5, 8.05, s, ha="center", fontsize=11, fontweight="bold", color=C_AX)
        ax.text(5, -1.2, rule, ha="center", fontsize=10.2, color=C_M, fontweight="bold")

    ax = axs[0, 0]; head(ax, "벽", "0.3 mm 이상")
    for x, w, c in ((1.6, 0.16, C_M), (4.4, 0.5, METAL), (7.2, 1.3, METAL)):
        ax.add_patch(Rectangle((x, 0), w, 5.6, fc=c, ec=C_AX, lw=0.8))
    ax.text(1.7, 6.1, "끊기거나\n휜다", ha="center", fontsize=9, color=C_M); ax.text(4.65, 6.1, "0.3 mm", ha="center", fontsize=9.5, color=C_AX); ax.text(7.85, 6.1, "여유", ha="center", fontsize=9.5, color=C_AX)

    ax = axs[0, 1]; head(ax, "움직이는 틈", "0.5 mm 이상")
    for x0, gap, lab in ((0.9, 0.18, "붙어 버림"), (5.6, 0.75, "떨어짐")):
        ax.add_patch(Rectangle((x0, 0.8), 1.5, 4.4, fc=METAL, ec=C_AX, lw=0.8)); ax.add_patch(Rectangle((x0 + 1.5 + gap, 0.8), 1.5, 4.4, fc=METAL, ec=C_AX, lw=0.8))
        ax.add_patch(Rectangle((x0 + 1.5, 0.8), gap, 4.4, fc=C_M if gap < 0.3 else POW, ec="none"))
        ax.text(x0 + 1.5 + gap / 2, 5.7, lab, ha="center", fontsize=9.5, color=C_M if gap < 0.3 else C_AX)
        ax.add_patch(Rectangle((x0, 0), 3 + gap, 0.8, fc="none", ec=C_MUTE, hatch="////", lw=0.6))

    ax = axs[0, 2]; head(ax, "작은 구멍", "세운 것 0.5 mm · 누운 것 0.8 mm 이상")
    ax.add_patch(Rectangle((0.8, 0), 3.6, 5), ).set(fc=METAL, ec=C_AX, lw=0.8); ax.add_patch(Rectangle((2.35, 0), 0.5, 5, fc="white", ec=C_AX, lw=0.8))
    ax.add_patch(Rectangle((5.6, 0), 3.6, 5)).set(fc=METAL, ec=C_AX, lw=0.8); ax.add_patch(Circle((7.4, 2.6), 0.5, fc="white", ec=C_AX, lw=0.8))
    ax.text(2.6, 5.5, "세운 구멍", ha="center", fontsize=9.5, color=C_AX); ax.text(7.4, 5.5, "누운 구멍", ha="center", fontsize=9.5, color=C_AX)

    ax = axs[1, 0]; head(ax, "큰 누운 구멍", "지름 5 mm 를 넘으면 물방울 모양")
    for cx, drop, lab, c in ((2.6, False, "천장이 처진다", C_M), (7.4, True, "지지대 없이 선다", C_OK)):
        ax.add_patch(Rectangle((cx - 2.1, 0), 4.2, 5.8, fc=METAL, ec=C_AX, lw=0.8))
        th = np.linspace(0, 2 * np.pi, 200)
        if drop:
            a = np.linspace(np.pi * 0.75, np.pi * 2.25, 120)
            pts = [(cx + 1.4 * np.cos(q), 2.4 + 1.4 * np.sin(q)) for q in a] + [(cx, 2.4 + 1.4 * np.sqrt(2))]
        else:
            y = 2.7 + 1.4 * np.sin(th); y = np.where((np.sin(th) > 0.72), y - 0.22 * (1 + 0.6 * np.sin(17 * th)), y)
            pts = list(zip(cx + 1.4 * np.cos(th), y))
        ax.add_patch(Polygon(pts, closed=True, fc="white", ec=c, lw=1.8))
        ax.text(cx, 6.3, lab, ha="center", fontsize=9.5, color=c)

    ax = axs[1, 1]; head(ax, "밖으로 뻗은 면", "플레이트와 45° 보다 누우면 지지대")
    ax.add_patch(Polygon([(0.8, 0), (2.0, 0), (4.6, 4.5), (3.4, 4.5)], closed=True, fc=METAL, ec=C_AX, lw=0.8)); ax.text(2.6, 5.1, "60° — 그대로", ha="center", fontsize=9.5, color=C_OK)
    ax.add_patch(Polygon([(5.0, 0), (6.0, 0), (9.6, 2.1), (9.6, 2.7)], closed=True, fc=METAL, ec=C_AX, lw=0.8))
    for x in np.arange(6.6, 9.6, 0.42):
        ax.plot([x, x], [0, (x - 6.0) * 2.1 / 3.6], color=C_G, lw=1.1)
    ax.text(7.5, 3.4, "30° — 지지대", ha="center", fontsize=9.5, color=C_G)

    ax = axs[1, 2]; head(ax, "속이 빈 곳", "분말 구멍 3 mm 이상 · 여럿이면 더 잘 빠진다")
    ax.add_patch(FancyBboxPatch((1.2, 0.2), 7.6, 5.2, boxstyle="round,pad=0,rounding_size=0.5", fc=METAL, ec=C_AX, lw=0.8))
    ax.add_patch(FancyBboxPatch((2.1, 1.1), 5.8, 3.4, boxstyle="round,pad=0,rounding_size=0.3", fc=POW, ec=C_AX, lw=0.8))
    rng = np.random.RandomState(3)
    ax.scatter(rng.uniform(2.4, 7.6, 90), rng.uniform(1.35, 4.25, 90), s=6, color="#a48a4c")
    ax.add_patch(Rectangle((1.1, 1.5), 1.05, 0.8, fc=POW, ec="none")); ax.add_patch(Rectangle((7.85, 3.2), 1.05, 0.8, fc=POW, ec="none"))
    ax.annotate("", (0.1, 1.9), xytext=(1.5, 1.9), arrowprops=dict(arrowstyle="-|>", color=C_G, lw=1.8)); ax.annotate("", (8.6, 3.6), xytext=(9.9, 3.6), arrowprops=dict(arrowstyle="-|>", color=C_A, lw=1.8))
    ax.text(1.0, 6.0, "분말이 나감", ha="center", fontsize=9.5, color=C_G); ax.text(8.9, 6.0, "공기가 들어감", ha="center", fontsize=9.5, color=C_A)
    fig.suptitle("LPBF 가 만들 수 있는 모양의 출발값 — 자기 장비의 시험 조각으로 다시 확인한다", fontsize=12.8, color=C_AX, y=0.985)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.92, bottom=0.01, hspace=0.2, wspace=0.03)
    save(fig, "ex-dfm")


# ───────────────────────── 12.4 응력비 ─────────────────────────
def fig_ratio():
    fig, (ax, bx) = plt.subplots(1, 2, figsize=(11.8, 5.0), gridspec_kw=dict(width_ratios=[1, 1.2]))
    smax, R, su = 600.0, 0.1, 1050.0
    sa, sm = smax * (1 - R) / 2, smax * (1 + R) / 2
    s0 = sa / (1 - sm / su)
    x = np.linspace(0, 2.5, 300)
    ax.plot(x, sm + sa * np.sin(2 * np.pi * x), color=C_G, lw=2.6)
    ax.axhline(0, color=C_AX, lw=1); ax.axhline(sm, color=C_MUTE, lw=1.3, ls="--"); ax.axhline(smax, color=C_MUTE, lw=0.8, ls=":")
    ax.text(0.05, smax + 14, "최대응력 600 — 자료에 적힌 숫자", fontsize=10, color=C_AX)
    ax.text(2.55, sm - 8, "평균 %.0f" % sm, fontsize=10, color=C_AX, va="top")
    ax.annotate("", (2.75, smax), xytext=(2.75, sm), arrowprops=dict(arrowstyle="<->", color=C_M, lw=1.6)); ax.text(2.82, sm + sa / 2, "진폭\n%.0f" % sa, fontsize=11, color=C_M, fontweight="bold", va="center")
    ax.set_xlim(0, 3.35); ax.set_ylim(-40, 690); ax.set_xticks([]); ax.set_xlabel("시간", fontsize=10.3); ax.set_ylabel("응력 (MPa)", fontsize=10.3); ax.grid(alpha=0.25, axis="y")
    title(ax, "(a) R = 0.1 자료에서 진폭을 꺼낸다")
    m = np.linspace(0, su, 100)
    bx.fill_between(m, 0, s0 * (1 - m / su), color=C_A, alpha=0.08)
    bx.plot(m, s0 * (1 - m / su), color=C_A, lw=2.4)
    bx.plot([sm], [sa], "o", color=C_G, ms=10, zorder=5, mec="white"); bx.plot([0], [s0], "s", color=C_M, ms=10, zorder=5, mec="white", clip_on=False)
    bx.annotate("① 시험한 점\n평균 330 · 진폭 270", (sm, sa), xytext=(430, 365), fontsize=10.3, color=C_G, fontweight="bold", arrowprops=dict(arrowstyle="->", color=C_G))
    bx.annotate("② 평균 0 (R = -1) 으로 옮긴 값\n진폭 %.0f" % s0, (0, s0), xytext=(75, 455), fontsize=10.3, color=C_M, fontweight="bold", va="center", arrowprops=dict(arrowstyle="->", color=C_M))
    bx.plot([su], [0], "^", color=C_AX, ms=9, clip_on=False, zorder=5); bx.text(su + 5, 85, "인장강도\n1050", ha="right", va="bottom", fontsize=9.8, color=C_AX)
    bx.text(230, 85, "선 아래: 견딘다", fontsize=10.3, color=C_A)
    bx.set_xlim(0, 1100); bx.set_ylim(0, 510); bx.set_xlabel("평균응력 σm (MPa)", fontsize=10.3); bx.set_ylabel("응력진폭 σa (MPa)", fontsize=10.3); bx.grid(alpha=0.25)
    title(bx, "(b) 인장강도와 이은 직선(Goodman)을 거슬러 올라간다")
    fig.tight_layout(w_pad=2.2)
    save(fig, "ex-ratio")


# ───────────────────────── 14.8 HIP ─────────────────────────
def fig_hip():
    fig, (ax, bx) = plt.subplots(1, 2, figsize=(11.8, 5.0), gridspec_kw=dict(width_ratios=[1.15, 1]))
    t = [0, 2.5, 4.5, 8.5]; T = [20, 920, 920, 80]; P = [20, 100, 100, 12]
    ax.plot(t, T, color=C_M, lw=2.6, label="온도 (왼쪽 눈금)")
    ax.plot([4.5, 4.9], [920, 80], color=C_M, lw=2, ls="--")
    ax.text(5.0, 330, "고압 급랭\n기능이 있을 때", fontsize=9.6, color=C_M)
    ax.text(6.95, 520, "보통은\n서서히 식는다", fontsize=9.6, color=C_M)
    ax.set_ylim(0, 1150); ax.set_xlim(0, 9); ax.set_xlabel("시간 (h) — 올리고 내리는 구간의 길이는 개략", fontsize=10); ax.set_ylabel("온도 (°C)", fontsize=10.5, color=C_M)
    a2 = ax.twinx(); a2.plot(t, P, color=C_A, lw=2.6, label="아르곤 압력 (오른쪽 눈금)"); a2.set_ylim(0, 150); a2.set_ylabel("압력 (MPa)", fontsize=10.5, color=C_A)
    ax.axvspan(2.5, 4.5, color=C_G, alpha=0.1); ax.text(3.5, 1010, "920 °C · 100 MPa\n2 h", ha="center", fontsize=10.5, color=C_G, fontweight="bold")
    h1, l1 = ax.get_legend_handles_labels(); h2, l2 = a2.get_legend_handles_labels(); ax.legend(h1 + h2, l1 + l2, loc="upper right", fontsize=9, bbox_to_anchor=(1, 0.86))
    ax.grid(alpha=0.2)
    title(ax, "(a) 온도와 압력을 함께 건다 — Ti-6Al-4V 의 예")
    bare(bx, (0, 12), (0, 9.4))
    for x0, lab, after in ((0.4, "HIP 전", False), (6.6, "HIP 후", True)):
        bx.add_patch(Rectangle((x0, 1.6), 5, 6, fc="#c9d5e2", ec=C_AX, lw=1.4))
        bx.text(x0 + 2.5, 8.0, lab, ha="center", fontsize=11.5, fontweight="bold", color=C_AX)
        for cx, cy, r in ((1.3, 6.2, 0.34), (2.6, 4.7, 0.26), (3.8, 6.4, 0.3)):
            if after:
                bx.plot([x0 + cx - 0.06, x0 + cx + 0.06], [cy, cy], color=C_AX, lw=1)
            else:
                bx.add_patch(Circle((x0 + cx, cy), r, fc="#222", ec="none"))
        bx.add_patch(Polygon([(x0 + 5.02, 3.2), (x0 + 3.5, 2.75), (x0 + 5.02, 2.55)], closed=True, fc="white", ec=C_M, lw=1.6))
    bx.annotate("", (6.35, 5.0), xytext=(5.6, 5.0), arrowprops=dict(arrowstyle="-|>", color=C_AX, lw=2))
    bx.text(2.9, 0.85, "속에 갇힌 기공\n+ 표면으로 열린 틈", ha="center", va="center", fontsize=10, color=C_AX)
    bx.text(9.1, 0.85, "갇힌 기공은 닫힌다\n열린 틈은 가스가 들어가 그대로", ha="center", va="center", fontsize=10, color=C_M)
    title(bx, "(b) 닫히는 것과 닫히지 않는 것")
    fig.tight_layout(w_pad=2)
    save(fig, "ex-hip")


# ───────────────────────── 16.2 시편 준비 ─────────────────────────
def fig_prep():
    rng = np.random.RandomState(11)
    pores = []
    while len(pores) < 16:
        x, y, r = rng.uniform(0.7, 9.3), rng.uniform(0.7, 9.3), rng.choice([0.13, 0.17, 0.22, 0.3, 0.42], p=[0.3, 0.25, 0.2, 0.15, 0.1])
        if all(np.hypot(x - a, y - b) > r + c + 0.5 for a, b, c in pores):
            pores.append((x, y, r))
    area = lambda ps: sum(np.pi * r * r for *_, r in ps)
    smear = [(x, y, r * 0.75) for x, y, r in pores if r > 0.2]
    etch = [(x, y, r + 0.12) for x, y, r in pores]
    fig, axs = plt.subplots(1, 4, figsize=(12.4, 4.0))
    cases = (("제대로 닦음", pores, C_OK, "기준"), ("너무 오래 닦음", smear, C_M, "무른 금속이 밀려\n작은 기공이 메워진다"),
             ("에칭한 뒤에 셈", etch, C_M, "산이 둘레를 녹여\n기공이 커 보인다"), ("앞 단계 상처가 남음", pores, C_M, "긁힌 자국을\n기공으로 센다"))
    base = area(pores)
    for k, (ax, (lab, ps, col, why)) in enumerate(zip(axs, cases)):
        bare(ax, (0, 10), (-3.4, 11.6)); ax.add_patch(Rectangle((0, 0), 10, 10, fc="#dfe4ea", ec=C_AX, lw=1.2))
        extra = 0.0
        if k == 3:
            for x0, y0, a, l in ((0.8, 8.2, -0.35, 6.2), (1.2, 4.9, -0.3, 7.4), (3.0, 2.4, -0.38, 5.4)):
                ax.plot([x0, x0 + l * np.cos(a)], [y0, y0 + l * np.sin(a)], color="#333", lw=1.5); extra += l * 0.075
        for x, y, r in ps:
            ax.add_patch(Circle((x, y), r, fc="#1f2933", ec="none"))
        ax.text(5, 10.5, lab, ha="center", fontsize=11.5, fontweight="bold", color=col)
        ax.text(5, -0.95, "기공률 %.1f %%" % (area(ps) + extra), ha="center", fontsize=11.5, color=col, fontweight="bold")
        ax.text(5, -2.0, why, ha="center", va="center" if k == 0 else "top", fontsize=9.6, color=C_AX) if k == 0 else ax.text(5, -1.45, why, ha="center", va="top", fontsize=9.6, color=C_AX)
    fig.suptitle("같은 시편, 다른 준비 — 기공률은 현미경이 아니라 준비에서 달라진다 (그린 예)", fontsize=12.8, color=C_AX, y=1.0)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.9, bottom=0.01, wspace=0.04)
    save(fig, "ex-prep")
    print("  prep area %", round(base, 2), round(area(smear), 2), round(area(etch), 2))


# ───────────────────────── 16.4 조직 정량 ─────────────────────────
def grains(seed, n, stretch):
    rng = np.random.RandomState(seed)
    H = 200
    pts = rng.uniform(0, 1, (n, 2)) * [H, H / stretch]
    tree = cKDTree(pts)
    g = np.linspace(0, H, 800)
    X, Y = np.meshgrid(g, g)
    lab = tree.query(np.c_[X.ravel(), Y.ravel() / stretch])[1].reshape(X.shape)
    return g, lab


def crossings(lab, axis, at):
    line = lab[at, :] if axis == "h" else lab[:, at]
    return np.nonzero(np.diff(line))[0]


def fig_count():
    fig, axs = plt.subplots(1, 3, figsize=(12.4, 5.0))
    for ax, seed, n, st, lab in ((axs[0], 4, 60, 1, "(a) 둥근 결정립"), (axs[1], 9, 70, 4.0, "(b) LPBF 처럼 길쭉한 결정립")):
        g, L = grains(seed, n, st)
        edge = (np.abs(np.diff(L, axis=0, prepend=L[:1])) > 0) | (np.abs(np.diff(L, axis=1, prepend=L[:, :1])) > 0)
        thick = edge | np.roll(edge, 1, 0) | np.roll(edge, 1, 1)
        ax.imshow(np.where(thick, 0.35, 0.96), cmap="gray", vmin=0, vmax=1, extent=(0, 200, 0, 200), origin="lower")
        res = {}
        for axis, col in (("h", C_A), ("v", C_M)):
            tot = 0
            for at in (200, 400, 600):
                c = crossings(L, axis, at); tot += len(c); p = g[at]
                if axis == "h":
                    ax.plot([0, 200], [p, p], color=col, lw=1.6); ax.plot(g[c], [p] * len(c), "o", color=col, ms=5, mec="white", mew=0.5)
                else:
                    ax.plot([p, p], [0, 200], color=col, lw=1.6); ax.plot([p] * len(c), g[c], "o", color=col, ms=5, mec="white", mew=0.5)
            res[axis] = (tot, 600 / tot)
        ax.set_xticks([]); ax.set_yticks([])
        ax.text(0, -9, "가로선: 600 µm ÷ %d번 = %.0f µm" % res["h"], fontsize=10.2, color=C_A, va="top", fontweight="bold")
        ax.text(0, -23, "세로선: 600 µm ÷ %d번 = %.0f µm" % res["v"], fontsize=10.2, color=C_M, va="top", fontweight="bold")
        title(ax, lab)
        print("  count", lab, res)
    ax = axs[2]
    rng = np.random.RandomState(21)
    g = np.linspace(0, 200, 800); X, Y = np.meshgrid(g, g); mask = np.zeros_like(X, bool)
    for _ in range(26):
        cx, cy, a, b, q = rng.uniform(0, 200), rng.uniform(0, 200), rng.uniform(8, 24), rng.uniform(5, 11), rng.uniform(0, np.pi)
        u = (X - cx) * np.cos(q) + (Y - cy) * np.sin(q); v = -(X - cx) * np.sin(q) + (Y - cy) * np.cos(q)
        mask |= (u / a) ** 2 + (v / b) ** 2 < 1
    ax.imshow(np.where(mask, 0.72, 0.97), cmap="gray", vmin=0, vmax=1, extent=(0, 200, 0, 200), origin="lower")
    hits = 0
    for x in np.arange(10, 200, 20):
        for y in np.arange(10, 200, 20):
            inside = mask[int(y * 4) - 1, int(x * 4) - 1]; hits += inside
            ax.plot([x], [y], "o" if inside else "+", color=C_M if inside else C_A, ms=6 if inside else 7, mew=1.3)
    ax.set_xticks([]); ax.set_yticks([])
    ax.text(0, -9, "붉은 점 %d개 ÷ 전체 100개 = %d %%" % (hits, hits), fontsize=10.2, color=C_M, va="top", fontweight="bold")
    ax.text(0, -23, "이 그림의 실제 넓이 비율은 %.1f %%" % (mask.mean() * 100), fontsize=10.2, color=C_AX, va="top")
    title(ax, "(c) 회색 상의 비율 — 점을 센다")
    fig.tight_layout(w_pad=2)
    save(fig, "ex-count")


# ───────────────────────── 17.2 인장 곡선 ─────────────────────────
def fig_tensile():
    E, sy, uts, n = 114000.0, 930.0, 1020.0, 38.0
    s = np.linspace(0, uts, 4000)
    e = s / E + 0.002 * (s / sy) ** n
    eu = e[-1]; ef, sf = 0.13, 900.0
    x2 = np.linspace(eu, ef, 200); y2 = uts - (uts - sf) * ((x2 - eu) / (ef - eu)) ** 2
    A = ef - sf / E
    fig, (ax, bx) = plt.subplots(1, 2, figsize=(12, 5.2), gridspec_kw=dict(width_ratios=[1.25, 1]))
    ax.plot(e * 100, s, color=C_A, lw=2.6); ax.plot(x2 * 100, y2, color=C_A, lw=2.6)
    ax.plot([eu * 100], [uts], "o", color="#6d28d9", ms=9, zorder=5); ax.annotate("인장강도 UTS 1020\n(이 뒤로 한 곳이 잘록해진다)", (eu * 100, uts), xytext=(eu * 100, 1105), ha="center", fontsize=10.2, color="#6d28d9", fontweight="bold", arrowprops=dict(arrowstyle="->", color="#6d28d9"))
    ax.plot([ef * 100], [sf], "x", color=C_M, ms=11, mew=2.6, zorder=5); ax.text(ef * 100 + 0.2, sf - 20, "파단", fontsize=10.5, color=C_M, fontweight="bold", va="top")
    ax.plot([ef * 100, A * 100], [sf, 0], color=C_MUTE, lw=1.4, ls="--")
    ax.text(A * 100 - 0.25, 430, "끊어지면 탄성 변형은\n되돌아온다", ha="right", fontsize=9.8, color=C_AX)
    ax.annotate("", (0, 75), xytext=(A * 100, 75), arrowprops=dict(arrowstyle="<->", color=C_OK, lw=1.6)); ax.text(A * 50, 100, "연신율 A = %.1f %% (끊어진 시편을 맞춰 잰 값)" % (A * 100), ha="center", fontsize=10.2, color=C_OK, fontweight="bold")
    ax.add_patch(Rectangle((0, 0), 2, 1000, fc="none", ec=C_G, lw=1.2, ls=":")); ax.text(2.1, 640, "(b) 에서 확대", fontsize=9.6, color=C_G)
    ax.set_xlim(0, 14.6); ax.set_ylim(0, 1230); ax.set_xlabel("변형률 (%)", fontsize=10.5); ax.set_ylabel("응력 (MPa)", fontsize=10.5); ax.grid(alpha=0.25)
    title(ax, "(a) 끝까지 당긴 곡선")
    bx.plot(e * 100, s, color=C_A, lw=2.8)
    es = sy / E + 0.002
    x = np.array([0.2, es * 100 + 0.12]); bx.plot(x, (x / 100 - 0.002) * E, color=C_M, lw=1.8, ls="--")
    x = np.array([0, 0.86]); bx.plot(x, x / 100 * E, color=C_MUTE, lw=1.4, ls=":")
    bx.plot([es * 100], [sy], "o", color=C_M, ms=9, zorder=5)
    bx.annotate("0.2 % 항복강도 930", (es * 100, sy), xytext=(1.2, 800), fontsize=10.6, color=C_M, fontweight="bold", arrowprops=dict(arrowstyle="->", color=C_M))
    bx.annotate("", (0, 38), xytext=(0.2, 38), arrowprops=dict(arrowstyle="<->", color=C_M, lw=1.4)); bx.text(0.27, 26, "0.2 % 옆으로 옮겨", fontsize=9.8, color=C_M)
    bx.text(0.74, 420, "처음 기울기 E 와\n나란한 선을 긋는다", fontsize=9.8, color=C_M)
    bx.set_xlim(0, 2); bx.set_ylim(0, 1080); bx.set_xlabel("변형률 (%)", fontsize=10.5); bx.grid(alpha=0.25)
    title(bx, "(b) 항복강도를 읽는 법")
    fig.tight_layout(w_pad=2)
    save(fig, "ex-tensile")


# ───────────────────────── 17.5 피로 시험 ─────────────────────────
def fig_fatigue():
    rng = np.random.RandomState(8)
    fig, (ax, bx) = plt.subplots(1, 2, figsize=(12, 5.2), gridspec_kw=dict(width_ratios=[1.15, 1]))
    N = np.logspace(4, 7.3, 200)
    for lab, lim, c, col, levels in (("가공한 표면", 500, 2.2e4, C_A, (800, 740, 680, 620, 570, 530, 490, 490)), ("As-built 표면", 200, 1.1e4, C_G, (520, 440, 370, 310, 260, 225, 190, 190))):
        ax.semilogx(N, lim + c / N ** 0.42, color=col, lw=2)
        for s in levels:
            life = (c / max(s - lim, 1e-9)) ** (1 / 0.42) * 10 ** rng.normal(0, 0.13) if s > lim else np.inf
            if life >= 1e7:
                x = 1e7 * (1 + 0.16 * (levels.index(s) != levels.__len__() - 1)); ax.plot([1e7], [s], ">", color="white", mec=col, ms=10, mew=1.8, zorder=5)
            else:
                ax.plot([life], [s], "o", color=col, ms=7, mec="white", zorder=5)
        ax.text(3.4e4, {500: 850, 200: 415}[lim], lab, fontsize=11, color=col, fontweight="bold")
    ax.axvline(1e7, color=C_MUTE, lw=1, ls=":")
    ax.text(9e6, 640, "10$^7$ 번에서 멈춤\n▷ = 깨지지 않음", ha="right", fontsize=10, color=C_AX)
    ax.set_xlim(1e4, 2e7); ax.set_ylim(0, 1000); ax.set_xlabel("파단까지의 반복 횟수 N", fontsize=10.5); ax.set_ylabel("응력진폭 (MPa)", fontsize=10.5); ax.grid(alpha=0.25)
    title(ax, "(a) S-N 곡선 — 표면이 선을 통째로 내린다")
    step, s, seq = 20, 520, []
    r2 = np.random.RandomState(4)
    for _ in range(15):
        ok = r2.normal(495, 18) > s
        seq.append((s, ok)); s += step if ok else -step
    S = np.array([q[0] for q in seq]); OK = np.array([q[1] for q in seq])
    bx.plot(range(1, 16), S, color=C_MUTE, lw=1, zorder=1)
    bx.plot(np.nonzero(OK)[0] + 1, S[OK], ">", color="white", mec=C_OK, mew=1.9, ms=11, label="깨지지 않음 → 다음은 한 단계 위", zorder=3, ls="none")
    bx.plot(np.nonzero(~OK)[0] + 1, S[~OK], "X", color=C_M, ms=10, label="깨짐 → 다음은 한 단계 아래", zorder=3, ls="none")
    less = OK if OK.sum() <= (~OK).sum() else ~OK
    lv = S[less]; i = (lv - lv.min()) / step
    mean = lv.min() + step * (i.mean() + (0.5 if less is OK else -0.5))
    bx.axhline(mean, color=C_A, lw=1.8, ls="--", label="추정한 피로한도 %.0f MPa" % mean)
    bx.set_xlim(0.3, 15.7); bx.set_ylim(S.min() - 20, S.max() + 40); bx.set_xticks(range(1, 16, 2)); bx.set_xlabel("시편 순서", fontsize=10.5); bx.set_ylabel("응력진폭 (MPa)", fontsize=10.5)
    bx.grid(alpha=0.25); bx.legend(loc="upper right", fontsize=9.4)
    title(bx, "(b) 계단 시험 — 시편 15개로 한도를 좁힌다")
    fig.text(0.5, -0.015, "값은 모두 방법을 보이려고 만든 가상 자료다. (b) 의 추정은 적게 나온 쪽의 결과로 계산하는 Dixon-Mood 방법이다.", ha="center", fontsize=9.4, color=C_MUTE)
    fig.tight_layout(w_pad=2)
    save(fig, "ex-fatigue")
    print("  staircase", list(zip(S.tolist(), OK.tolist())), mean)


# ───────────────────────── 17.9 잔류응력 ─────────────────────────
def fig_residual():
    fig, axs = plt.subplots(1, 3, figsize=(12.8, 4.9), gridspec_kw=dict(width_ratios=[1.05, 1, 1.05]))
    ax = axs[0]; bare(ax, (0, 10), (0, 10.4))
    ax.add_patch(Rectangle((0.6, 5.7), 8.8, 0.7, fc="#5b6b7d", ec="none"))
    ax.add_patch(Rectangle((1.4, 6.4), 7.2, 1.7, fc="#c9d5e2", ec=C_AX, lw=1.2)); ax.add_patch(Rectangle((1.4, 7.6), 7.2, 0.5, fc="#f0b9a8", ec="none"))
    for a, b in ((4.6, 2.2), (5.4, 7.8)):
        ax.annotate("", (b, 7.85), xytext=(a, 7.85), arrowprops=dict(arrowstyle="<|-", color=C_M, lw=1.8))
    ax.text(5, 8.5, "식으며 줄어들려는 윗층 → 당겨진 채 남는다", ha="center", fontsize=9.8, color=C_M)
    ax.text(5, 6.9, "아래는 눌린다", ha="center", fontsize=9.6, color=C_A)
    ax.annotate("", (5, 4.3), xytext=(5, 5.35), arrowprops=dict(arrowstyle="-|>", color=C_AX, lw=2)); ax.text(5.35, 4.75, "플레이트에서 떼면", fontsize=9.8, color=C_AX, va="center")
    u = np.linspace(-1, 1, 60); low = 1.55 + 1.3 * u ** 2
    ax.add_patch(Polygon(list(zip(5 + 3.6 * u, low)) + list(zip((5 + 3.45 * u)[::-1], (low + 1.45)[::-1])), closed=True, fc="#c9d5e2", ec=C_AX, lw=1.2))
    ax.text(5, 0.7, "양 끝이 위로 휜다 — 휜 만큼 응력이 풀린 것", ha="center", fontsize=9.8, color=C_AX)
    title(ax, "(a) 왜 생기고 왜 휘나")
    ax = axs[1]
    psi2 = np.array([0, 0.1, 0.2, 0.3, 0.4, 0.5]); E, nu = 200e3, 0.3
    rng = np.random.RandomState(2)
    for sig, col, lab in ((300, C_M, "당겨진 표면 +300 MPa"), (-300, C_A, "눌린 표면 -300 MPa")):
        y = ((1 + nu) / E * sig * psi2 - 2 * nu / E * sig) * 1e3
        ax.plot(psi2, y, color=col, lw=2); ax.plot(psi2, y + rng.normal(0, 0.02, 6), "o", color=col, ms=6, mec="white")
        ax.text(0.17, y[0] + (-0.02 if sig > 0 else 0.02), lab, ha="left", va="top" if sig > 0 else "bottom", fontsize=10.4, color=col, fontweight="bold")
    ax.axhline(0, color=C_MUTE, lw=1, ls="--"); ax.text(0.012, 0.03, "응력이 없을 때의 간격", fontsize=9.2, color=C_AX)
    ax.set_xlim(-0.01, 0.525); ax.set_ylim(-1.45, 1.45); ax.set_xlabel("sin²ψ — 원자층을 기울여 본 정도", fontsize=10); ax.set_ylabel("원자 간격의 변화 (0.1 %)", fontsize=10); ax.grid(alpha=0.25)
    title(ax, "(b) X선: 직선의 기울기가 응력이다")
    ax = axs[2]
    rows = [("X선 회절", 0.001, 0.006, C_M, "표면 수 µm"), ("구멍 뚫기", 0.03, 1.0, C_G, "약 1 mm 까지"), ("중성자 회절", 1.0, 50, C_A, "부품 속"), ("컨투어 법", 1.0, 200, C_OK, "자른 단면 전체")]
    for i, (n, a, b, c, note) in enumerate(rows[::-1]):
        ax.barh(i, np.log10(b) - np.log10(a), left=np.log10(a), height=0.42, color=c, alpha=0.75)
        ax.text(np.log10(a), i + 0.29, "%s — %s" % (n, note), fontsize=10, color=c, fontweight="bold", va="bottom", ha="left" if np.log10(a) < -0.5 else "right" if False else "left")
    ax.set_yticks([]); ax.set_xlim(-3.15, 3.35); ax.set_ylim(-0.5, 3.85)
    ax.set_xticks([-3, -2, -1, 0, 1, 2]); ax.set_xticklabels(["1 µm", "10 µm", "0.1 mm", "1 mm", "10 mm", "100 mm"], fontsize=9.3)
    ax.set_xlabel("표면에서의 깊이 (대략)", fontsize=10); ax.grid(alpha=0.25, axis="x"); ax.set_axisbelow(True)
    title(ax, "(c) 방법마다 보는 깊이가 다르다")
    fig.tight_layout(w_pad=1.6)
    save(fig, "ex-residual")


# ───────────────────────── 18.1 합격 판정과 관리도 ─────────────────────────
def k_factor(n, p):
    return nct.ppf(0.95, n - 1, norm.ppf(p) * np.sqrt(n)) / np.sqrt(n)


def fig_judge():
    v = np.array([905, 921, 889, 930, 912.0]); m, s, n = v.mean(), v.std(ddof=1), len(v)
    half = student.ppf(0.975, n - 1) * s / np.sqrt(n)
    lo90 = m - k_factor(n, 0.90) * s
    fig, (ax, bx) = plt.subplots(1, 2, figsize=(12.2, 4.9))
    ax.axvspan(780, 800, color=C_M, alpha=0.13); ax.axvline(800, color=C_M, lw=2); ax.text(803, 3.62, "요구 800", fontsize=10.6, color=C_M, fontweight="bold")
    ax.plot(v, [3] * n, "o", color=C_AX, ms=9, mec="white"); ax.text(v.min() - 4, 3, "잰 값 5개, 최솟값 %.0f" % v.min(), ha="right", va="center", fontsize=10.2, color=C_AX)
    ax.plot([m - half, m + half], [2, 2], color=C_A, lw=5, solid_capstyle="butt"); ax.plot([m], [2], "D", color=C_A, ms=9, mec="white")
    ax.text(m - half - 4, 2, "평균이 있을 구간, 하한 %.0f" % (m - half), ha="right", va="center", fontsize=10.2, color=C_A)
    ax.annotate("", (945, 1), xytext=(lo90, 1), arrowprops=dict(arrowstyle="-|>", color=C_OK, lw=3)); ax.plot([lo90, lo90], [0.82, 1.18], color=C_OK, lw=3)
    ax.text(lo90 + 2, 0.55, "앞으로 만들 부품의 90 %% 가 넘는 값 %.0f" % lo90, fontsize=10.2, color=C_OK, va="center")
    ax.set_xlim(780, 950); ax.set_ylim(0.2, 4); ax.set_yticks([]); ax.set_xlabel("항복강도 (MPa)", fontsize=10.5); ax.grid(alpha=0.25, axis="x")
    title(ax, "(a) 셋은 묻는 것이 다르다 — 모두 800 을 넘어야 안심")
    x = np.array([912, 905, 921, 899, 915, 908, 925, 902, 918, 910.0]); mr = np.abs(np.diff(x)).mean(); c = x.mean(); w = 3 * mr / 1.128
    bx.axhspan(c - w, c + w, color=C_OK, alpha=0.08); bx.axhline(c, color=C_OK, lw=1.4)
    for y, lab in ((c + w, "UCL %.1f" % (c + w)), (c - w, "LCL %.1f" % (c - w))):
        bx.axhline(y, color=C_M, lw=1.4, ls="--"); bx.text(0.6, y + 2, lab, fontsize=10, color=C_M)
    bx.text(0.6, c + 2, "평균 %.1f" % c, fontsize=10, color=C_OK)
    bx.plot(range(1, 12), list(x) + [868], color=C_MUTE, lw=1.2, zorder=1); bx.plot(range(1, 11), x, "o", color=C_A, ms=8, mec="white", zorder=3); bx.plot([11], [868], "X", color=C_M, ms=13, mec="white", zorder=3)
    bx.annotate("868 — 부품을 보류하고\n분말·장비·열처리를 조사", (11, 868), xytext=(9.6, 861), ha="right", va="center", fontsize=10, color=C_M, fontweight="bold", arrowprops=dict(arrowstyle="->", color=C_M))
    bx.set_xlim(0.4, 11.7); bx.set_ylim(852, 962); bx.set_xticks(range(1, 12)); bx.set_xlabel("빌드 순서", fontsize=10.5); bx.set_ylabel("Z 방향 항복강도 (MPa)", fontsize=10.5); bx.grid(alpha=0.2)
    title(bx, "(b) 통과한 뒤에도 빌드마다 점을 찍는다")
    fig.tight_layout(w_pad=2)
    save(fig, "ex-judge")
    print("  judge", round(m, 1), round(m - half, 1), round(lo90, 1), round(c - w, 1), round(c + w, 1))


# ───────────────────────── 19.2 통계 기준 ─────────────────────────
def fig_basis():
    mu, sd = 950.0, 30.0
    fig, (ax, bx) = plt.subplots(1, 2, figsize=(12, 5.0))
    x = np.linspace(840, 1060, 400); y = norm.pdf(x, mu, sd)
    ax.fill_between(x, y, color=C_A, alpha=0.12); ax.plot(x, y, color=C_A, lw=2)
    b, a = norm.ppf(0.10, mu, sd), norm.ppf(0.01, mu, sd)
    ax.fill_between(x[x <= b], y[x <= b], color=C_G, alpha=0.35); ax.fill_between(x[x <= a], y[x <= a], color=C_M, alpha=0.75)
    top = y.max()
    for v, h, col, lab, ha in ((mu, 1.13, C_AX, "typical 950\n절반은 이보다 낮다", "center"), (b, 0.80, C_G, "B 값 %.0f\n90 %% 가 넘는다" % b, "right"), (a, 0.40, C_M, "A 값 %.0f\n99 %% 가 넘는다" % a, "right")):
        ax.plot([v, v], [0, top * h * 0.98], color=col, lw=1.6, ls="--")
        ax.text(v - (0 if ha == "center" else 3), top * h, lab, ha=ha, va="bottom" if ha == "center" else "top", fontsize=10.5, color=col, fontweight="bold")
    ax.set_xlim(815, 1060); ax.set_ylim(0, top * 1.38); ax.set_yticks([]); ax.set_xlabel("항복강도 (MPa) — 평균 950, 표준편차 30 으로 가정", fontsize=10.3)
    title(ax, "(a) 같은 재료, 세 개의 숫자")
    n = np.array([5, 7, 10, 15, 20, 30, 50, 100, 200, 300])
    for p, col, lab, true in ((0.90, C_G, "B 값 (90 %)", b), (0.99, C_M, "A 값 (99 %)", a)):
        yv = mu - np.array([k_factor(int(k), p) for k in n]) * sd
        bx.semilogx(n, yv, "o-", color=col, lw=2.2, ms=6, mec="white"); bx.axhline(true, color=col, lw=1, ls=":")
        bx.text(380, true + 2.5, "시편이 끝없이 많을 때 %.0f" % true, fontsize=9.4, color=col, ha="right")
        bx.text(330, yv[-1] - 9, lab, fontsize=10.4, color=col, fontweight="bold", va="top", ha="right")
        bx.annotate("5개로는 %.0f" % yv[0], (5, yv[0]), textcoords="offset points", xytext=(12, -3), fontsize=10, color=col, va="center")
    bx.set_xlim(4.5, 400); bx.set_ylim(760, 935); bx.set_xticks([5, 10, 30, 100, 300]); bx.set_xticklabels(["5", "10", "30", "100", "300"]); bx.minorticks_off()
    bx.set_xlabel("시편 수 (평균과 표준편차가 그대로일 때)", fontsize=10.3); bx.set_ylabel("보증할 수 있는 값 (MPa)", fontsize=10.3); bx.grid(alpha=0.25)
    title(bx, "(b) 적게 재면 낮춰 적어야 한다")
    fig.tight_layout(w_pad=2)
    save(fig, "ex-basis")


# ───────────────────────── 17.2 당기는 속도 ─────────────────────────
def fig_rate():
    fig, (ax, bx) = plt.subplots(1, 2, figsize=(12, 4.9), gridspec_kw=dict(width_ratios=[1.25, 1]))
    E, ref = 205e3, 2.5e-4
    rows = [("ISO 6892-1 방법 A", "변형률 속도 0.00025 /s ± 20 %", ref * 0.8, ref * 1.2, C_A),
            ("ASTM E8 방법 B", "변형률 속도 0.00025 /s ± 40 %", ref * 0.6, ref * 1.4, C_A),
            ("ISO 6892-1 방법 B", "응력 속도 6~60 MPa/s", 6 / E, 60 / E, C_G),
            ("ASTM E8 방법 A", "응력 속도 1.15~11.5 MPa/s", 1.15 / E, 11.5 / E, C_G)]
    for i, (n, note, lo, hi, col) in enumerate(rows[::-1]):
        ax.barh(i, hi - lo, left=lo, height=0.36, color=col, alpha=0.8)
        ax.text(3.2e-6, i + 0.27, "%s — %s" % (n, note), fontsize=10.2, color=col, fontweight="bold", va="bottom")
    ax.axvline(ref, color=C_MUTE, lw=1, ls=":", zorder=0)
    ax.set_xscale("log"); ax.set_xlim(3e-6, 1e-3); ax.set_ylim(-0.45, 3.85); ax.set_yticks([])
    ax.set_xticks([1e-5, 1e-4, 1e-3]); ax.set_xticklabels(["0.00001", "0.0001", "0.001"])
    ax.set_xlabel("항복 전까지의 변형률 속도 (1/s) — 강, E = 205 GPa", fontsize=10.3); ax.grid(alpha=0.25, axis="x"); ax.set_axisbelow(True)
    title(ax, "(a) 규격이 허용하는 속도")
    x = np.logspace(-5.5, -2, 100)
    for m, col, lab in ((0.022, C_M, "LPBF 316L (민감도 0.022)"), (0.006, C_AX, "단련 316L (민감도 0.006)")):
        bx.semilogx(x, ((x / ref) ** m - 1) * 100, color=col, lw=2.5, label=lab)
        for r in (1e-5, 1e-3):
            v = ((r / ref) ** m - 1) * 100
            bx.plot([r], [v], "o", color=col, ms=7, mec="white", zorder=5)
            up = (r > ref) == (m > 0.01)
            bx.annotate("%+.1f %%" % v, (r, v), textcoords="offset points", xytext=(-14 if up and r > ref else 0, 9 if up else -26 if r > ref else -10), ha="center", va="bottom" if up else "top", fontsize=10, color=col, fontweight="bold")
    bx.axhline(0, color=C_MUTE, lw=1); bx.axvline(ref, color=C_MUTE, lw=1, ls=":")
    bx.set_xlim(3e-6, 1e-2); bx.set_ylim(-11, 11); bx.set_xticks([1e-5, 1e-4, 1e-3, 1e-2]); bx.set_xticklabels(["0.00001", "0.0001", "0.001", "0.01"])
    bx.set_xlabel("변형률 속도 (1/s)", fontsize=10.3); bx.set_ylabel("항복강도의 변화 (%)", fontsize=10.3); bx.grid(alpha=0.25)
    bx.legend(loc="lower right", fontsize=9.5)
    title(bx, "(b) 0.00025 /s 로 당긴 값과의 차이")
    fig.tight_layout(w_pad=2.2)
    save(fig, "ex-rate")


# ───────────────────────── 17.7 열팽창의 온도 구간 ─────────────────────────
def fig_cte():
    # Invar 36: Re-Steel 데이터시트(20 °C 부터의 평균) · 718: Special Metals 표 5(70 °F 부터의 평균, 10⁻⁶/°F)
    invar = np.array([(100, 1.5), (150, 2.0), (200, 2.6), (250, 3.5), (300, 5.5), (350, 7.2), (400, 8.4), (450, 9.3), (500, 10.1)])
    f718 = np.array([(200, 7.31), (400, 7.53), (600, 7.74), (800, 7.97), (1000, 8.09), (1200, 8.39)])
    in718 = np.c_[(f718[:, 0] - 32) / 1.8, f718[:, 1] * 1.8]
    fig, (ax, bx) = plt.subplots(1, 2, figsize=(12, 4.9), gridspec_kw=dict(width_ratios=[1.3, 1]))
    ax.plot(in718[:, 0], in718[:, 1], "o-", color=C_G, lw=2.4, ms=6, mec="white"); ax.plot(invar[:, 0], invar[:, 1], "o-", color=C_A, lw=2.4, ms=6, mec="white")
    ax.text(330, 14.9, "Inconel 718", fontsize=11, color=C_G, fontweight="bold", ha="center"); ax.text(330, 4.6, "인바 (Fe-36Ni)", fontsize=11, color=C_A, fontweight="bold")
    for t, v, dy in ((100, 1.5, 9), (400, 8.4, 9)):
        ax.annotate("%.1f" % v, (t, v), textcoords="offset points", xytext=(-3, dy), ha="right", fontsize=10.5, color=C_A, fontweight="bold")
    ax.set_xlim(60, 680); ax.set_ylim(0, 17); ax.set_xlabel("상온에서 이 온도까지의 평균 (°C)", fontsize=10.3); ax.set_ylabel("평균 열팽창계수 (10$^{-6}$/K)", fontsize=10.3); ax.grid(alpha=0.25)
    title(ax, "(a) 구간의 끝을 옮기면 숫자가 바뀐다")
    vals = [("20~100 °C 값으로\n계산", 1.5 * 0.1 * 380, C_MUTE), ("20~400 °C 값으로\n계산", 8.4 * 0.1 * 380, C_A)]
    for i, (n, v, c) in enumerate(vals):
        bx.bar(i, v, 0.5, color=c); bx.text(i, v + 6, "%.0f µm" % v, ha="center", fontsize=12, fontweight="bold", color=C_AX)
    bx.set_xticks([0, 1]); bx.set_xticklabels([v[0] for v in vals], fontsize=10.3); bx.set_xlim(-0.6, 1.6); bx.set_ylim(0, 370)
    bx.set_ylabel("늘어난 길이 (µm)", fontsize=10.3); bx.grid(alpha=0.25, axis="y"); bx.set_axisbelow(True)
    title(bx, "(b) 100 mm 인바를 20 → 400 °C 로 데울 때")
    fig.tight_layout(w_pad=2.2)
    save(fig, "ex-cte")


if __name__ == "__main__":
    for f in (fig_rate, fig_cte, fig_index, fig_pareto, fig_temp, fig_stiffness, fig_notch, fig_dfm, fig_ratio, fig_hip, fig_prep, fig_count, fig_tensile, fig_fatigue, fig_residual, fig_judge, fig_basis):
        f()

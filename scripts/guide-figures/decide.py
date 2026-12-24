# -*- coding: utf-8 -*-
"""
Ch.12 판단과 환산 도표. 출력: client/src/assets/guide/dc-*.png
  dc-map           항복강도-연신율 지도: 기존 소재와 LPBF 상태 (client/public/materials/index.json)
  dc-murakami      결함 √area 와 피로한도 (Murakami 식)
  dc-crack         임계 균열·피로에 해로운 결함·CT 한계의 크기 비교
  dc-buildtime     부피와 높이에 따른 빌드 시간의 구성
  dc-gauge         게이지 길이와 연신율 (ISO 2566)
  stress-ratio-waves  응력비 R 과 진폭·평균응력 (용어 사전 도표 — assets/glossary)
  dc-conductivity  %IACS 와 열전도도, Wiedemann-Franz 선 (client/public/materials/metal.json)
식과 상수는 client/src/lib/decision-calcs.ts 와 같다.
"""
import json
import os
import re
import numpy as np
import matplotlib.pyplot as plt
from _common import save, C_AX, C_G, C_A, C_M, C_MUTE, C_OK

MATERIALS = os.path.join(os.path.dirname(__file__), "..", "..", "client", "public", "materials")


def load(name):
    with open(os.path.join(MATERIALS, name + ".json"), encoding="utf8") as f:
        return [r for r in json.load(f) if r["category"] == "Metal"]


BASES = [(r"^Aluminum", "알루미늄"), (r"^Titanium", "티타늄"), (r"Steel", "강·스테인리스"), (r"^Nickel", "니켈")]


def murakami(hv, area, r=-1.0, c=1.43):
    mean = ((1 - r) / 2) ** (0.226 + hv * 1e-4)
    return np.minimum(c * (hv + 120) / area ** (1 / 6) * mean, 1.6 * hv * mean)


# ───────────────────────── 1. 항복강도-연신율 지도 ─────────────────────────
def fig_map():
    metals = [r for r in load("index") if r.get("yield_strength") and r.get("elongation") is not None]
    fig, axs = plt.subplots(2, 2, figsize=(10.8, 8.4))
    for ax, (pat, label) in zip(axs.flat, BASES):
        group = [r for r in metals if re.search(pat, r["subcategory"])]
        old = [r for r in group if r.get("process") != "LPBF"]
        new = [r for r in group if r.get("process") == "LPBF"]
        ax.plot([r["yield_strength"] for r in old], [r["elongation"] for r in old], "o", color="#b6bec8", ms=5, alpha=0.75, mec="none",
                label="기존 소재 (%d)" % len(old))
        ax.plot([r["yield_strength"] for r in new], [r["elongation"] for r in new], "D", color=C_G, ms=6, alpha=0.9, mec="white", mew=0.6,
                label="LPBF 상태 (%d)" % len(new))
        ax.set_title(label, fontsize=12, color=C_AX, fontweight="bold")
        ax.set_xlabel("항복강도 (MPa)", fontsize=10)
        ax.set_ylabel("연신율 (%)", fontsize=10)
        ax.set_xlim(left=0); ax.set_ylim(bottom=0)
        ax.grid(alpha=0.25)
        ax.legend(loc="upper right", fontsize=9, frameon=True, framealpha=0.9)
    ax = axs[0][0]
    ys, el = 275, 12
    ax.axvline(ys, color=C_A, lw=1.3, ls="--"); ax.axhline(el, color=C_A, lw=1.3, ls="--")
    ax.fill_between([ys, ax.get_xlim()[1]], el, ax.get_ylim()[1], color=C_A, alpha=0.08)
    ax.annotate("AA 6061-T6 의 값\n275 MPa · 12 %", (ys, el), xytext=(18, 34.5), textcoords="data", fontsize=9.5, color=C_A,
                bbox=dict(boxstyle="round,pad=0.3", fc="white", ec=C_A, lw=0.8),
                arrowprops=dict(arrowstyle="->", color=C_A))
    fig.suptitle("요구값을 그으면 오른쪽 위 칸이 후보다 (파란 칸: 6061-T6 를 바꿀 때)", fontsize=13, color=C_AX, y=0.995)
    fig.tight_layout()
    save(fig, "dc-map")


# ───────────────────────── 2. Murakami ─────────────────────────
def fig_murakami():
    fig, ax = plt.subplots(figsize=(9.6, 5.6))
    area = np.logspace(np.log10(3), 3, 300)
    for hv, col, note in ((120, C_OK, "HV 120  (알루미늄 수준)"), (220, C_A, "HV 220  (316L 수준)"), (320, C_G, "HV 320  (Ti-6Al-4V 수준)")):
        ax.semilogx(area, murakami(hv, area), color=col, lw=2.4, label=note)
    pts = [(20, "가스 기공"), (88.6, "지름 100 µm 기공"), (400, "큰 융합 불량")]
    for a, lab in pts:
        s = float(murakami(320, np.array(a)))
        ax.plot([a], [s], "o", color=C_M, ms=7, zorder=5)
        note = "%s\n√area %.0f µm → %.0f MPa" % (lab, a, s)
        if a > 300:                                       # 오른쪽 끝이라 축 안에서 오른쪽 맞춤
            ax.text(960, s + 36, note, ha="right", fontsize=9.3, color=C_M)
        else:
            ax.annotate(note, (a, s), textcoords="offset points", xytext=(8, 12), fontsize=9.3, color=C_M)
    ax.text(3.2, 1.6 * 320 + 8, "수평 구간 = 결함이 작아 재료 자체의 한도(약 1.6 · HV)가 정한다", fontsize=9, color=C_AX)
    ax.set_xlim(3, 1000); ax.set_ylim(0, 580)
    ax.set_xticks([3, 10, 30, 100, 300, 1000]); ax.set_xticklabels(["3", "10", "30", "100", "300", "1000"])
    ax.set_xlabel("표면 결함의 크기 √area (µm)", fontsize=10.5)
    ax.set_ylabel("피로한도 — 응력진폭, R = -1 (MPa)", fontsize=10.5)
    ax.grid(alpha=0.25, which="both")
    ax.legend(loc="lower left", fontsize=9.5)
    ax.set_title("결함이 클수록 피로한도가 내려간다 — σw = 1.43 (HV + 120) / √area$^{1/6}$", fontsize=12, color=C_AX)
    save(fig, "dc-murakami")


# ───────────────────────── 3. 임계 균열 · 피로 · CT ─────────────────────────
def fig_crack():
    fig, ax = plt.subplots(figsize=(9.8, 6.0))
    s = np.linspace(150, 800, 400)
    y = 1.12 * 2 / np.pi
    for k, col in ((100, "#1f4e79"), (60, C_A), (30, "#7fb0dc")):
        a = (k / (y * s)) ** 2 / np.pi * 1000
        ax.semilogy(s, a, color=col, lw=2.2)
        ax.text(806, a[-1], "KIC %d" % k, fontsize=9.3, color=col, va="center")
    # HV 320 표면결함의 허용 √area → 반원 균열 깊이 a = √area / √(π/2)
    area = (1.43 * (320 + 120) / s) ** 6
    ok = (area <= 1000) & (s <= 1.6 * 320)
    depth = area / np.sqrt(np.pi / 2) / 1000
    ax.semilogy(s[ok], depth[ok], color=C_M, lw=2.4)
    ax.text(232, 0.62, "피로 한계 크기 (HV 320)\n이보다 크면 반복 하중에서 자란다", fontsize=9.5, color=C_M)
    for w in (20, 100):
        lim = 3 * w / 2000
        ax.axhline(lim, color=C_OK, lw=1.4, ls="--")
        ax.text(795, lim * 1.16, "CT 한계 — 폭 %d mm 부위 (%d µm)" % (w, lim * 1000), fontsize=9.2, color=C_OK, ha="right")
    ax.text(430, 75, "파란 선: 한 번의 하중으로 갑자기 깨지는 깊이 (KIC 단위 MPa√m)", fontsize=9.5, color=C_A)
    ax.set_xlim(150, 870); ax.set_ylim(0.004, 200)
    ax.set_xticks(range(200, 801, 100))
    ax.set_yticks([0.01, 0.1, 1, 10, 100]); ax.set_yticklabels(["10 µm", "100 µm", "1 mm", "10 mm", "100 mm"])
    ax.set_xlabel("응력 (MPa) — 파란 선은 최대응력, 붉은 선은 응력진폭(R = -1)", fontsize=10.5)
    ax.set_ylabel("반원 표면균열의 깊이 a", fontsize=10.5)
    ax.grid(alpha=0.25, which="major")
    ax.set_title("갑자기 깨지는 크기와 피로에 해로운 크기는 수십~수백 배 다르다", fontsize=12.5, color=C_AX)
    save(fig, "dc-crack")


# ───────────────────────── 4. 빌드 시간 ─────────────────────────
def fig_buildtime():
    cases = [("기준: 100 cm³ · 높이 60 mm", 100, 60, 40, 4.2, 1),
             ("눕혔던 부품을 세움: 높이 300 mm", 100, 300, 40, 4.2, 1),
             ("한 판에 4개: 400 cm³ · 60 mm", 400, 60, 40, 4.2, 1),
             ("4개 · 레이저 4대", 400, 60, 40, 4.2, 4)]
    fig, ax = plt.subplots(figsize=(10.2, 4.2))
    for i, (lab, vol, h, t, rate, n) in enumerate(cases):
        melt = vol * 1000 / (rate * n) / 3600
        coat = np.ceil(h / (t / 1000) - 1e-9) * 10 / 3600
        ax.barh(i, melt, color=C_G, height=0.55, label="녹이기 = 부피 ÷ (빌드레이트 × 레이저 수)" if i == 0 else None)
        ax.barh(i, coat, left=melt, color=C_A, height=0.55, label="도포 = 층 수 × 10 s" if i == 0 else None)
        parts = 4 if vol == 400 else 1
        ax.text(melt + coat + 0.4, i, "%.1f h%s" % (melt + coat, " (개당 %.1f h)" % ((melt + coat) / parts) if parts > 1 else ""),
                va="center", fontsize=10, color=C_AX, fontweight="bold")
    ax.set_yticks(range(len(cases))); ax.set_yticklabels([c[0] for c in cases], fontsize=10)
    ax.invert_yaxis(); ax.set_xlim(0, 38)
    ax.set_xlabel("시간 (h) — 층 40 µm · 레이저당 4.2 mm³/s · 도포 10 s/층으로 계산한 하한", fontsize=10)
    ax.grid(alpha=0.25, axis="x"); ax.set_axisbelow(True)
    ax.legend(loc="upper center", bbox_to_anchor=(0.42, -0.17), fontsize=9.5, ncol=2, frameon=False)
    ax.set_title("높이는 도포 시간을, 부피는 녹이는 시간을 정한다", fontsize=12.5, color=C_AX)
    save(fig, "dc-buildtime")


# ───────────────────────── 5. 게이지 길이 ─────────────────────────
def fig_gauge():
    fig, ax = plt.subplots(figsize=(9.4, 5.2))
    ratio = np.linspace(3, 25, 300)
    for n, col, lab in ((0.4, C_G, "탄소·저합금강 (n = 0.4)"), (0.127, C_A, "오스테나이트강 (n = 0.127)")):
        ax.plot(ratio, 20 * (5.65 / ratio) ** n, color=col, lw=2.4, label=lab)
    four = 4 / np.sqrt(np.pi / 4)
    for x, lab, side in ((four, "4D\n(ASTM\nE8)", -1), (5.65, "5D · A5\n(ISO)", 1), (11.3, "10D · A10", 1)):
        ax.axvline(x, color=C_MUTE, lw=1, ls=":")
        ax.text(x + 0.12 * side, 8.6, lab, fontsize=9.3, color=C_AX, ha="left" if side > 0 else "right")
    for x in (four, 11.3):
        v = 20 * (5.65 / x) ** 0.4
        ax.plot([x], [v], "o", color=C_G, ms=7)
        ax.annotate("%.1f %%" % v, (x, v), textcoords="offset points", xytext=(9, 6), fontsize=10, color=C_G, fontweight="bold")
    ax.plot([5.65], [20], "s", color="#222", ms=8, zorder=5)
    ax.annotate("기준 A5 = 20 %", (5.65, 20), textcoords="offset points", xytext=(12, 8), fontsize=10, color="#222", fontweight="bold")
    ax.set_xlim(3, 25); ax.set_ylim(8, 28)
    ax.set_xlabel("게이지 비 L0 / √S0 (게이지 길이 ÷ 단면적의 제곱근)", fontsize=10.5)
    ax.set_ylabel("연신율 (%)", fontsize=10.5)
    ax.grid(alpha=0.25); ax.legend(loc="upper right", fontsize=9.8)
    ax.set_title("같은 재료도 게이지가 길면 연신율이 낮게 적힌다 (ISO 2566)", fontsize=12.5, color=C_AX)
    save(fig, "dc-gauge")


# ───────────────────────── 6. 전기전도도와 열전도도 ─────────────────────────
def fig_conductivity():
    good = {"handbook", "measured"}
    rows = [r for r in load("metal") if r.get("electrical_conductivity") and r.get("thermal_conductivity")
            and all((r["ranges"].get(k) or {}).get("confidence") in good for k in ("electrical_conductivity", "thermal_conductivity"))]
    fig, axs = plt.subplots(1, 2, figsize=(11, 5.2))
    fams = [(r"^Aluminum", "알루미늄", C_OK, "o"), (r"^Copper", "구리", C_G, "s"), (r"Steel", "강·스테인리스", C_MUTE, "^"),
            (r"^Titanium", "티타늄", C_A, "D"), (r"^Nickel|^Cobalt", "니켈·코발트", C_M, "v")]
    for ax, lim in zip(axs, (110, 14)):
        x = np.linspace(0, lim, 50)
        ax.plot(x, 2.44e-8 * x / 100 * 58e6 * 293.15, color="#222", lw=1.6, label="전자만 나른다고 본 선 k = L·σ·T (20 °C)")
        for pat, lab, col, mk in fams:
            g = [r for r in rows if re.search(pat, r["subcategory"]) and r["electrical_conductivity"] <= lim]
            if g:
                ax.plot([r["electrical_conductivity"] for r in g], [r["thermal_conductivity"] for r in g], mk, color=col, ms=5.5, alpha=0.75, mec="white", mew=0.4, label=lab, ls="none")
        ax.set_xlim(0, lim); ax.set_ylim(0, 2.44e-8 * lim / 100 * 58e6 * 293.15)
        ax.set_xlabel("전기전도도 (%IACS)", fontsize=10.5); ax.set_ylabel("열전도도 (W/m·K)", fontsize=10.5)
        ax.grid(alpha=0.25)
    axs[0].set_title("(a) 전체 — 알루미늄·구리는 선 가까이", fontsize=11.5, color=C_AX)
    axs[1].set_title("(b) 왼쪽 아래 확대 — 나머지는 선 위로 뜬다", fontsize=11.5, color=C_AX)
    axs[0].legend(loc="upper left", fontsize=9)
    fig.tight_layout()
    save(fig, "dc-conductivity")
    print("conductivity n =", len(rows))


# ───────────────────────── 7. 응력비 ─────────────────────────
def fig_stress_ratio():
    fig, axs = plt.subplots(1, 3, figsize=(10.8, 4.4), sharey=True)
    x = np.linspace(0, 3, 400)
    for ax, (r, col) in zip(axs, ((-1, C_A), (0, C_OK), (0.1, C_G))):
        top, low = 300, 300 * r
        amp, mean = (top - low) / 2, (top + low) / 2
        ax.plot(x, mean + amp * np.sin(2 * np.pi * x), color=col, lw=2.4)
        ax.axhline(0, color=C_AX, lw=0.9)
        ax.axhline(mean, color=C_MUTE, lw=1.2, ls="--")
        ax.annotate("", (3.15, mean + amp), xytext=(3.15, mean), arrowprops=dict(arrowstyle="<->", color=C_M))
        ax.text(3.25, mean + amp / 2, "진폭\n%.0f" % amp, fontsize=9.5, color=C_M, va="center")
        ax.set_title("R = %g\n평균응력 %.0f MPa" % (r, mean), fontsize=11.5, color=col, fontweight="bold")
        ax.set_xlim(0, 3.9); ax.set_ylim(-340, 360)
        ax.set_xticks([]); ax.set_xlabel("시간", fontsize=10); ax.grid(alpha=0.25, axis="y")
    axs[0].set_ylabel("응력 (MPa) — 양수는 당김, 음수는 누름", fontsize=10)
    fig.suptitle("최대응력은 모두 300 MPa — 점선은 평균응력", fontsize=12.5, color=C_AX)
    fig.tight_layout()
    save(fig, "../glossary/stress-ratio-waves")


if __name__ == "__main__":
    fig_map()
    fig_murakami()
    fig_crack()
    fig_buildtime()
    fig_gauge()
    fig_conductivity()
    fig_stress_ratio()

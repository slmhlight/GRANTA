# -*- coding: utf-8 -*-
"""
가이드 장 도표 공통 — 폰트·색·저장 경로. 장별 스크립트(scripts/guide-figures/<part>.py)가 import 한다.
출력: client/src/assets/guide/<id>.png (200 DPI — 확대 보기가 원본 폭의 절반으로 보여 준다).
용어 사전 도표(scripts/gen-glossary-figures.py)와 같은 팔레트를 쓴다.
"""
import os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

for _f in ["Malgun Gothic", "NanumGothic", "Batang", "Gulim"]:
    try:
        matplotlib.font_manager.findfont(_f, fallback_to_default=False)
        plt.rcParams["font.family"] = _f
        break
    except Exception:
        continue
plt.rcParams["axes.unicode_minus"] = False

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "client", "src", "assets", "guide")
os.makedirs(OUT, exist_ok=True)
DPI = 200

C_AX = "#4a5568"
C_G = "#c2621f"
C_A = "#2f6fb0"
C_M = "#b4322a"
C_MUTE = "#8a96a3"
C_OK = "#2f6d3a"


def save(fig, name):
    fig.savefig(os.path.join(OUT, name + ".png"), dpi=DPI, bbox_inches="tight", facecolor="white", edgecolor="none")
    plt.close(fig)
    print("saved", name)

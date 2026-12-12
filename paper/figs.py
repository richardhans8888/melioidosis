"""Figures for the melioidosis paper. Vector PDF, Times-like serif, IEEE column widths."""
import json
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from matplotlib.patches import FancyArrowPatch, Rectangle

plt.rcParams.update({
    "font.family": "serif", "font.serif": ["Liberation Serif", "DejaVu Serif"],
    "font.size": 8, "axes.labelsize": 8, "axes.titlesize": 8.5,
    "xtick.labelsize": 7.5, "ytick.labelsize": 7.5, "legend.fontsize": 7.5,
    "axes.linewidth": 0.6, "xtick.major.width": 0.6, "ytick.major.width": 0.6,
    "xtick.major.size": 2.5, "ytick.major.size": 2.5, "pdf.fonttype": 42,
    "savefig.bbox": "tight", "savefig.pad_inches": 0.02,
})
COL, WIDE = 3.4, 7.1
SOIL, RAIN, CASE, GREY, DARK = "#8C5A2B", "#2B6CB0", "#C21F3A", "#9A9A9A", "#222222"
ZS = "/home/claude/zs/"
OUT = "/home/claude/paper/"


# ---------------------------------------------------------------- Fig. 2
def fig_design():
    fig, ax = plt.subplots(figsize=(WIDE, 2.05))
    ax.set_xlim(-1, 101); ax.set_ylim(0, 36); ax.axis("off")

    def box(x, y, w, h, title, sub, fc="#F2F2F0", ec=DARK, tc=DARK):
        ax.add_patch(Rectangle((x, y), w, h, facecolor=fc, edgecolor=ec, linewidth=0.8, zorder=2))
        nl = title.count("\n")
        ax.text(x + w / 2, y + h - 2.9, title, ha="center", va="top", fontsize=7.8, weight="bold",
                color=tc, zorder=3, linespacing=1.25)
        if sub:
            ax.text(x + w / 2, y + h - 7.2 - 3.4 * nl, sub, ha="center", va="top", fontsize=6.9,
                    color=tc, zorder=3, linespacing=1.4)

    def arrow(pts, color=DARK, head=True):
        for i in range(len(pts) - 1):
            last = i == len(pts) - 2
            ax.add_patch(FancyArrowPatch(pts[i], pts[i + 1], arrowstyle="-|>" if (head and last) else "-",
                                         mutation_scale=7, linewidth=0.8, color=color, zorder=1,
                                         shrinkA=0, shrinkB=0))

    box(0, 21, 17, 13, "Daily weather", "NASA POWER\n67 sites, 2002–2025")
    box(21, 21, 17, 13, "Soil-water model", "150 mm bucket,\nno fitted parameters")
    box(42, 21, 17, 13, "185 weekly\npredictors", "saturation, wetting, rain")
    box(63, 21, 17, 13, "Supervised learning", "12 models,\nrolling-origin CV", fc="#FBEEF0", ec=CASE, tc="#6E1020")
    box(83, 21, 17, 13, "Negative controls", "permutation, region\nconstants, climatology", fc="#FBEEF0", ec=CASE, tc="#6E1020")
    arrow([(17, 27.5), (21, 27.5)]); arrow([(38, 27.5), (42, 27.5)]); arrow([(59, 27.5), (63, 27.5)])
    arrow([(80, 27.5), (83, 27.5)], color=CASE)
    ax.text(91.5, 18.6, "do not transfer to a new region", ha="center", fontsize=7, color=CASE, style="italic")

    box(42, 2, 17, 12, "Case surveillance", "Taiwan,\n2003–2026")
    arrow([(59, 8), (71.5, 8), (71.5, 21)], color=CASE)

    box(0, 2, 38, 12, "Zero-shot application", "15 sites in 9 countries · 16 African cases\n18 West African forecasts",
        fc="#EDF3EE", ec="#2E6B45", tc="#1C4429")
    arrow([(29.5, 21), (29.5, 14)], color="#2E6B45")
    ax.text(31.2, 17.5, "soil model only, nothing fitted", ha="left", fontsize=7, color="#2E6B45", style="italic")

    fig.savefig(OUT + "fig_design.pdf")
    plt.close(fig)


# ---------------------------------------------------------------- Fig. 3
def fig_controls():
    rows = [("Pooled, all 185 features", 0.825, RAIN),
            ("Labels permuted within region", 0.812, CASE),
            ("Region base rate only (no weather)", 0.817, CASE),
            ("Climatology lookup, within region", 0.662, SOIL),
            ("All 185 features, within region", 0.643, RAIN),
            ("Weather anomalies, within region", 0.611, RAIN),
            ("Transferred to an unseen region", 0.481, CASE)]
    fig, ax = plt.subplots(figsize=(COL, 2.0))
    y = np.arange(len(rows))[::-1]
    for (lab, v, c), yy in zip(rows, y):
        ax.barh(yy, v - 0.40, left=0.40, height=0.6, color=c, alpha=0.88, linewidth=0)
        ax.text(v + 0.006, yy, f"{v:.3f}", va="center", fontsize=7.3, color=c, weight="bold")
    ax.axvline(0.5, color=DARK, lw=0.9, ls="--")
    ax.text(0.503, len(rows) - 0.35, "chance", fontsize=6.8, color=DARK)
    ax.set_yticks(y); ax.set_yticklabels([r[0] for r in rows])
    ax.set_xlim(0.40, 0.90); ax.set_xlabel("ROC-AUC")
    ax.set_xticks([0.4, 0.5, 0.6, 0.7, 0.8, 0.9])
    ax.xaxis.grid(True, color="#DDDDDD", lw=0.5); ax.set_axisbelow(True)
    for s in ("top", "right", "left"): ax.spines[s].set_visible(False)
    ax.tick_params(axis="y", length=0)
    fig.savefig(OUT + "fig_controls.pdf")
    plt.close(fig)


# ---------------------------------------------------------------- Fig. 4
def fig_timing():
    T = pd.read_csv(ZS + "zs_timing.csv")
    T["tw"] = T.group.str.startswith("Taiwan")
    T["lab"] = T.site.str.replace(r"\s*\(.*", "", regex=True).str.replace(" province", "", regex=False) \
                     .str.replace(" state", "", regex=False).str.replace(" region, Qld", "", regex=False) \
                     .str.replace(" / Top End NT", "", regex=False)
    T = pd.concat([T[T.tw], T[~T.tw]]).reset_index(drop=True)
    fig, ax = plt.subplots(figsize=(WIDE, 2.55))
    y = np.arange(len(T))[::-1]
    for i, r in T.iterrows():
        ax.plot([r.err_soil, r.err_rain], [y[i], y[i]], color="#CFCFCF", lw=1.4, zorder=1)
    ax.scatter(T.err_rain_lag1, y, marker="x", s=16, color=GREY, lw=1.0, zorder=2, label="rainfall shifted $+1$ month")
    ax.scatter(T.err_rain, y, marker="s", s=20, color=RAIN, zorder=3, label="rainfall peak")
    ax.scatter(T.err_soil, y, marker="o", s=22, color=SOIL, zorder=3, label="soil-water model")
    ntw = int(T.tw.sum())
    ax.axhline(y[ntw] + 0.5, color=DARK, lw=0.7, ls=":")
    ax.text(3.25, y[0] + 0.1, "Taiwan (in-sample country)", fontsize=7, ha="right", style="italic", color=DARK)
    ax.text(3.25, y[ntw] - 0.35, "Zero-shot: 15 sites, 9 countries", fontsize=7, ha="right", style="italic", color=DARK)
    ax.set_yticks(y); ax.set_yticklabels(T.lab, fontsize=7.2)
    ax.set_xlim(-0.08, 3.3); ax.set_xlabel("absolute error in the predicted seasonal peak (months)")
    ax.xaxis.grid(True, color="#DDDDDD", lw=0.5); ax.set_axisbelow(True)
    for s in ("top", "right", "left"): ax.spines[s].set_visible(False)
    ax.tick_params(axis="y", length=0)
    ax.legend(loc="upper center", frameon=False, ncol=3, handletextpad=0.4, columnspacing=1.6,
              bbox_to_anchor=(0.5, -0.17))
    fig.savefig(OUT + "fig_timing.pdf")
    plt.close(fig)


# ---------------------------------------------------------------- Fig. 5
def fig_africa():
    P = pd.read_csv(ZS + "zs_africa_cases.csv").sort_values("soil_pct_actual_month").reset_index(drop=True)
    S = json.load(open(ZS + "zs_summary.json"))["africa_cases"]["actual_month"]
    fig, ax = plt.subplots(figsize=(COL, 2.1))
    y = np.arange(len(P))
    ax.scatter(P.rain_pct_actual_month, y, marker="s", s=16, color=RAIN, label="rainfall", zorder=3)
    ax.scatter(P.soil_pct_actual_month, y, marker="o", s=20, color=SOIL, label="soil water", zorder=3)
    for i in y:
        ax.plot([P.rain_pct_actual_month[i], P.soil_pct_actual_month[i]], [i, i], color="#D5D5D5", lw=1.0, zorder=1)
    ax.axvline(0.5, color=DARK, lw=0.9, ls="--")
    ax.axvline(S["mean_soil"], color=SOIL, lw=1.0)
    ax.text(S["mean_soil"] + 0.012, len(P) - 0.45, f"mean {S['mean_soil']:.2f}, $p=0.003$",
            fontsize=6.8, color=SOIL, va="bottom")
    ax.text(0.487, len(P) - 0.45, "chance", fontsize=6.8, color=DARK, ha="right", va="bottom")
    ax.set_ylim(-0.7, len(P) + 0.5)
    lbl = [f"{r.site.split(chr(47))[0]} {int(r.year)}" for r in P.itertuples()]
    ax.set_yticks(y); ax.set_yticklabels(lbl, fontsize=6.6)
    ax.set_xlim(0.18, 1.04); ax.set_xlabel("wetness percentile of the month of illness")
    ax.xaxis.grid(True, color="#DDDDDD", lw=0.5); ax.set_axisbelow(True)
    for s in ("top", "right", "left"): ax.spines[s].set_visible(False)
    ax.tick_params(axis="y", length=0)
    ax.legend(loc="lower right", frameon=False, handletextpad=0.4)
    fig.savefig(OUT + "fig_africa.pdf")
    plt.close(fig)


# ---------------------------------------------------------------- Fig. 6
def fig_wafrica():
    W = pd.read_csv(ZS + "zs_westafrica_predictions.csv").sort_values("lat").reset_index(drop=True)
    fig, (ax, ax2) = plt.subplots(1, 2, figsize=(WIDE, 2.6), gridspec_kw={"width_ratios": [1.7, 1]})
    y = np.arange(len(W))
    ax.axvspan(34, 37, color=CASE, alpha=0.12, lw=0, zorder=0)
    for i, r in W.iterrows():
        a, b = (int(v) for v in r.saturated_weeks.split("-"))
        ax.plot([a, b], [i, i], color=SOIL, alpha=0.3, lw=5, solid_capstyle="butt", zorder=1)
    ax.scatter(W.rain_peak_week, y, marker="s", s=18, color=RAIN, zorder=3, label="rainfall peak")
    ax.scatter(W.soil_peak_week, y, marker="o", s=22, color=SOIL, zorder=3, label="soil saturation peak")
    ax.plot([], [], color=SOIL, alpha=0.3, lw=5, label="weeks saturated on most days")
    ax.set_yticks(y); ax.set_yticklabels([f"{s} ({la:.1f}°N)" for s, la in zip(W.site, W.lat)], fontsize=7)
    ax.set_xlim(10, 52); ax.set_xlabel("epidemiological week")
    ax.set_ylim(-0.8, len(W) + 1.4)
    ax.text(35.5, len(W) + 0.5, "predicted onset, weeks 34–37", fontsize=7, color=CASE, ha="center", va="center")
    ax.xaxis.grid(True, color="#DDDDDD", lw=0.5); ax.set_axisbelow(True)
    for s in ("top", "right", "left"): ax.spines[s].set_visible(False)
    ax.tick_params(axis="y", length=0)
    ax.legend(loc="upper center", frameon=False, ncol=3, handletextpad=0.5, fontsize=7,
              columnspacing=1.4, bbox_to_anchor=(0.5, -0.13))

    ax2.scatter(W.lat, W.n_saturated_weeks, s=22, color=SOIL, zorder=3)
    m, b = np.polyfit(W.lat, W.n_saturated_weeks, 1)
    xs = np.linspace(W.lat.min() - 0.3, W.lat.max() + 0.3, 10)
    ax2.plot(xs, m * xs + b, color=DARK, lw=0.9, ls="--", zorder=2)
    r = np.corrcoef(W.lat, W.n_saturated_weeks)[0, 1]
    ax2.text(0.97, 0.95, f"$r={r:.2f}$", transform=ax2.transAxes, ha="right", va="top", fontsize=7.5)
    for nm in ("Kano", "Mopti", "Bobo-Dioulasso", "Abidjan"):
        row = W[W.site == nm].iloc[0]
        ax2.annotate(nm, (row.lat, row.n_saturated_weeks), textcoords="offset points",
                     xytext=(0, 6), ha="center", fontsize=6.6, color=DARK)
    ax2.set_xlim(W.lat.min() - 1.4, W.lat.max() + 1.4); ax2.set_ylim(0, W.n_saturated_weeks.max() + 5)
    ax2.set_xlabel("latitude (°N)"); ax2.set_ylabel("length of saturated season (weeks)")
    ax2.grid(True, color="#DDDDDD", lw=0.5); ax2.set_axisbelow(True)
    for s in ("top", "right"): ax2.spines[s].set_visible(False)
    fig.subplots_adjust(wspace=0.28)
    fig.savefig(OUT + "fig_wafrica.pdf")
    plt.close(fig)


for f in (fig_design, fig_controls, fig_timing, fig_africa, fig_wafrica):
    f(); print("ok", f.__name__)

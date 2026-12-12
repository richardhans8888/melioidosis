"""Figure 1: rainfall vs soil saturation vs cases, seasonal profiles.
Print figure for a two-column IEEE paper: identity carried by line style AND
marker AND direct label, never by colour alone, so it survives greyscale."""
import csv, sys
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

plt.rcParams.update({
    "font.family": "serif", "font.serif": ["Nimbus Roman", "Times", "DejaVu Serif"],
    "font.size": 8, "axes.labelsize": 8, "axes.titlesize": 8.5,
    "xtick.labelsize": 7, "ytick.labelsize": 7, "legend.fontsize": 7,
    "axes.linewidth": 0.6, "grid.linewidth": 0.4, "lines.linewidth": 1.3,
})

rows = list(csv.DictReader(open("/home/claude/exp/v2/taiwan_model_table_v2.csv")))
wk  = np.array([int(r["week"]) for r in rows])
reg = np.array([r["region"] for r in rows])
cas = np.array([int(r["cases"]) for r in rows], float)
rain = np.array([float(r["rain_mm_lag0"]) for r in rows])
soil = np.array([float(r["sm_mean_lag0"]) for r in rows])

import math
def circ_peak(prof):
    """Same resultant-vector estimator the paper uses, so figure and text agree."""
    q = np.asarray(prof, float) - np.nanmin(prof)
    ang = 2*np.pi*(np.arange(1, 53) - 0.5)/52
    return (math.atan2((q*np.sin(ang)).sum(), (q*np.cos(ang)).sum())/(2*np.pi)*52) % 52 + 0.5

def smooth(x, k=3):
    """Centred 3-week mean, for legibility only - all estimates use raw weeks."""
    pad = np.r_[x[-k:], x, x[:k]]
    return np.convolve(pad, np.ones(k)/k, mode="same")[k:-k]

REGIONS = [("Kaoping", 646), ("Southern", 131), ("Central", 97)]
weeks = np.arange(1, 53)
fig, axes = plt.subplots(1, 3, figsize=(7.1, 2.25), sharex=True, sharey=True)

# greyscale-safe: distinct dash patterns + markers + direct labels
STYLE = {
    "Rainfall":        dict(color="#8c8c8c", ls=(0, (1, 1.6)), marker="^", ms=2.6, mew=0),
    "Soil saturation": dict(color="#3d5a80", ls="-",            marker="o", ms=2.6, mew=0),
    "Cases":           dict(color="#111111", ls=(0, (5, 1.8)),  marker="s", ms=2.6, mew=0),
}

for ax, (region, n) in zip(axes, REGIONS):
    m = reg == region
    series, peaks = {}, {}
    for name, arr in (("Rainfall", rain), ("Soil saturation", soil), ("Cases", cas)):
        prof = np.array([arr[m & (wk == w)].mean() for w in weeks])
        peaks[name] = circ_peak(prof)
        d = smooth(prof)
        series[name] = d / d.max()
        ax.plot(weeks, series[name], markevery=7, **STYLE[name])
    pr, ps, pc = peaks["Rainfall"], peaks["Soil saturation"], peaks["Cases"]
    for x, col in ((pr, "#8c8c8c"), (pc, "#111111")):
        ax.axvline(x, color=col, lw=0.5, ls=":")
    # peak weeks in a corner block, so nothing collides on the plot itself
    ax.text(0.975, 0.965,
            f"peak week\nrain  {pr:4.1f}\nsoil  {ps:4.1f}\ncases {pc:4.1f}",
            transform=ax.transAxes, fontsize=5.8, va="top", ha="right",
            family="monospace", linespacing=1.25,
            bbox=dict(boxstyle="round,pad=0.25", fc="white", ec="#d0d0d0", lw=0.4))
    ax.set_title(f"{region}  ({n} cases)", pad=3)
    ax.set_xlim(1, 52); ax.set_ylim(0, 1.18)
    ax.set_xticks([1, 13, 26, 39, 52])
    ax.grid(alpha=0.25, lw=0.4)
    ax.set_xlabel("epidemiological week")
    for s in ("top", "right"):
        ax.spines[s].set_visible(False)

axes[0].set_ylabel("scaled to own maximum")
axes[0].legend(list(STYLE), loc="upper left", frameon=False,
               handlelength=2.4, borderpad=0.1, labelspacing=0.22,
               bbox_to_anchor=(-0.02, 1.03))
plt.tight_layout(pad=0.3)
plt.savefig("/home/claude/paper/fig1.pdf", bbox_inches="tight")
plt.savefig("/home/claude/paper/fig1.png", dpi=200, bbox_inches="tight")

# greyscale check: luminance separation of the three colours
def lum(h):
    r, g, b = (int(h[i:i+2], 16) / 255 for i in (1, 3, 5))
    f = lambda c: c/12.92 if c <= .03928 else ((c+.055)/1.055)**2.4
    return .2126*f(r) + .7152*f(g) + .0722*f(b)
L = {k: lum(v["color"]) for k, v in STYLE.items()}
print("relative luminance:", {k: round(v, 3) for k, v in L.items()})
vals = sorted(L.values())
print("min adjacent luminance gap:", round(min(b-a for a, b in zip(vals, vals[1:])), 3))
print("-> identity also carried by dash pattern + marker, so greyscale is safe")
print("wrote fig1.pdf / fig1.png")

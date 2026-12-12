"""Multi-country zero-shot test of the frozen Taiwan soil bucket.
Every number here uses CAP=150 mm, SAT=0.80, fixed before any of these sites were seen."""
import numpy as np, pandas as pd, bucket as b
from scipy import stats
R = "/home/claude/research/"; OUT = "/home/claude/zs/"
S = pd.read_csv(OUT + "sites.csv"); loc = {r.site: (r.lat, r.lon) for r in S.itertuples()}
rng = np.random.default_rng(42)
_cache = {}
def daily(site):
    if site not in _cache: _cache[site] = b.run(*loc[site])
    return _cache[site]

# ------------------------------------------------ 1+2. sites with monthly counts
rows = []
tw = pd.read_csv(R + "taiwan_monthly_onset_township_2003_2019_mirror.csv")
tw = tw[(tw["是否為境外移入"] == "否") & (tw["發病年份"] <= 2019)]
for zh, en in [("高雄市", "Kaohsiung"), ("台南市", "Tainan"), ("屏東縣", "Pingtung"), ("台中市", "Taichung")]:
    m = tw[tw["縣市"] == zh].groupby("發病月份")["確定病例數"].sum().reindex(range(1, 13), fill_value=0)
    rows.append(("Taiwan (onset, in-sample country)", en, m.values, 2003, 2019, "onset"))
mo = pd.read_csv(R + "nonafrica_monthly.csv")
spans = {"Singapore": (2012, 2022), "Udupi": (2010, 2023), "Madurai": (2015, 2019), "Ha Tinh": (2020, 2020), "Panama": (2007, 2017)}
for key, (y0, y1) in spans.items():
    sub = mo[mo.site.str.contains(key.split()[0])].sort_values("month")
    rows.append(("Zero-shot, monthly counts", key, sub.cases.values, max(y0, 2002), y1, sub.time_basis.iloc[0]))

def score(group, site, cases, y0, y1, basis, stated_peak=None):
    c = b.monthly_clim(daily(site), y0, y1)
    pc, rc = (stated_peak, np.nan) if stated_peak else b.circ_peak(cases)
    ps, _ = b.circ_peak(c.sat.values); pr, _ = b.circ_peak(c.rain.values)
    rec = dict(group=group, site=site, n=int(np.sum(cases)) if cases is not None else np.nan, years=f"{y0}-{y1}", basis=basis,
               case_peak=round(pc, 2), case_R=round(rc, 2) if rc == rc else np.nan,
               soil_peak=round(ps, 2), rain_peak=round(pr, 2),
               err_soil=round(b.mdiff(ps, pc), 2), err_rain=round(b.mdiff(pr, pc), 2),
               err_rain_lag1=round(b.mdiff(pr + 1, pc), 2))
    if cases is not None:
        rec["rho_soil"] = round(stats.spearmanr(cases, c.sat.values)[0], 2)
        rec["rho_rain"] = round(stats.spearmanr(cases, c.rain.values)[0], 2)
        rec["rho_rain_lag1"] = round(stats.spearmanr(cases, np.roll(c.rain.values, 1))[0], 2)
    return rec

res = [score(*r) for r in rows]

# ------------------------------------------------ 3. sites with a stated peak only
stated = [  # (site key in sites.csv, peak month centre, source wording, n, years)
 ("Darwin / Top End NT", 1.0, "Dec-Feb, Jan n=102", 540, (2002, 2009)),
 ("Townsville region, Qld", 2.5, "Feb 63, Mar 54", 228, (2002, 2020)),
 ("Far North Queensland", 2.0, "Dec-Apr cluster", 197, (2002, 2016)),
 ("Nakhon Phanom province", 8.0, "Aug peak (106 of 564)", 564, (2009, 2013)),
 ("Kelantan", 12.5, "Nov-Feb", np.nan, (2002, 2020)),
 ("Odisha state", 9.0, "September", 144, (2015, 2023)),
 ("Vellore, Tamil Nadu", 11.0, "acute cases Aug-Feb", 114, (2008, 2014)),
 ("Hainan province", 8.5, "Aug and Sep", 289, (2002, 2014)),
 ("Kota Kinabalu, Sabah", 7.0, "May-Sep", 246, (2016, 2018)),
 ("Ceará state", 3.5, "rainy season Feb-May", 20, (2002, 2019)),
]
for key, pk, txt, n, (y0, y1) in stated:
    site = next(s for s in loc if s.startswith(key.split(",")[0].split(" /")[0][:12]))
    r = score("Zero-shot, stated peak", site, None, y0, y1, "stated: " + txt, stated_peak=pk); r["n"] = n
    res.append(r)
T = pd.DataFrame(res)
T.to_csv(OUT + "zs_timing.csv", index=False)

zs = T[T.group.str.startswith("Zero")]
d = zs.err_rain - zs.err_soil
boot = [rng.choice(d.values, len(d)).mean() for _ in range(10000)]
summ = {
 "n_zero_shot_sites": len(zs),
 "mean_err_soil_months": zs.err_soil.mean(), "mean_err_rain_months": zs.err_rain.mean(),
 "mean_err_rain_lag1_months": zs.err_rain_lag1.mean(),
 "soil_better": int((d > 0).sum()), "rain_better": int((d < 0).sum()), "ties": int((d == 0).sum()),
 "mean_gain_months": d.mean(), "gain_CI95": (np.percentile(boot, 2.5), np.percentile(boot, 97.5)),
 "wilcoxon_p_soil_vs_rain": stats.wilcoxon(zs.err_soil, zs.err_rain).pvalue,
 "wilcoxon_p_soil_vs_rainlag1": stats.wilcoxon(zs.err_soil, zs.err_rain_lag1).pvalue,
 "within_1_month_soil": int((zs.err_soil <= 1).sum()), "within_1_month_rain": int((zs.err_rain <= 1).sum()),
}

# ------------------------------------------------ 4. African month-dated cases
A = pd.read_csv(R + "africa_cases.csv"); A = A[A.month.notna() & A.lat.notna()].copy()
mnum = {m: i for i, m in enumerate(["January","February","March","April","May","June","July","August","September","October","November","December"], 1)}
A["m"] = A.month.map(mnum)
site_of = {"Lambarene": "Lambarene", "Kilifi": "Kilifi", "Shire": "Blantyre/Shire", "Beira": "Beira",
           "Mahajanga": "Mahajanga", "northwestern coast of Madagascar": "Mahajanga", "Port Louis": "Port Louis",
           "Victoria": "Victoria Mahe"}
def map_site(r):
    t = str(r.town_or_region)
    if "Madagascar" in t and "exposure" in t: return "Mahajanga", True     # Madagascar exposure, site assumed
    if "from Madagascar" in t: return "Mahajanga", True
    for k, v in site_of.items():
        if k in t: return v, False
    if "Mamoudzou" in t: return "Mamoudzou", False
    return None, False
A[["zsite", "assumed"]] = A.apply(lambda r: pd.Series(map_site(r)), axis=1)
A = A[A.zsite.notna()]
pr = []
for r in A.itertuples():
    dd = daily(r.zsite); c = b.monthly_clim(dd)
    sp = (c.sat.rank(pct=True)[r.m]); rp = (c.rain.rank(pct=True)[r.m])
    mm = dd.groupby([dd.date.dt.year, dd.date.dt.month]).agg(sat=("sat", "mean"), rain=("rain", "sum"))
    mm.index = pd.MultiIndex.from_tuples([(int(a), int(c)) for a, c in mm.index])
    ys = mm.sat.rank(pct=True).get((int(r.year), int(r.m)), np.nan); yr = mm.rain.rank(pct=True).get((int(r.year), int(r.m)), np.nan)
    top4 = set(c.sat.sort_values().index[-4:]); top4r = set(c.rain.sort_values().index[-4:])
    pr.append(dict(country=r.country, site=r.zsite, year=r.year, month=r.m, basis=r.date_basis, type=r.patient_type,
                   site_assumed=r.assumed, n=r.n_cases, soil_pct_clim=round(sp, 2), rain_pct_clim=round(rp, 2),
                   soil_pct_actual_month=round(ys, 2), rain_pct_actual_month=round(yr, 2),
                   in_top4_soil=r.m in top4, in_top4_rain=r.m in top4r))
P = pd.DataFrame(pr); P.to_csv(OUT + "zs_africa_cases.csv", index=False)

def perm_test(df, col):
    """Null: each case's month uniformly random at its own site. Statistic: mean percentile."""
    obs = df[col].mean(); sims = []
    clims = {s: b.monthly_clim(daily(s)) for s in df.site.unique()}
    var = "sat" if col.startswith("soil") else "rain"
    ranks = np.array([clims[s][var].rank(pct=True).values for s in df.site])   # cases x 12
    idx = rng.integers(0, 12, size=(20000, len(df)))
    sims = ranks[np.arange(len(df)), idx].mean(axis=1)
    return obs, float(np.mean(np.array(sims) >= obs))
afr = {}
for label, df in [("all", P), ("site_known_only", P[~P.site_assumed])]:
    so, sp_ = perm_test(df, "soil_pct_clim"); ro, rp_ = perm_test(df, "rain_pct_clim")
    afr[label] = dict(n_cases=len(df), mean_soil_pct=so, p_soil=sp_, mean_rain_pct=ro, p_rain=rp_,
                      top4_soil=int(df.in_top4_soil.sum()), top4_rain=int(df.in_top4_rain.sum()),
                      top4_expected=len(df) / 3,
                      binom_p_soil=stats.binomtest(int(df.in_top4_soil.sum()), len(df), 1/3, alternative="greater").pvalue,
                      binom_p_rain=stats.binomtest(int(df.in_top4_rain.sum()), len(df), 1/3, alternative="greater").pvalue)

# ------------------------------------------------ 5. African environmental samples
env = []
def win(site, y, months):
    dd = daily(site); x = dd[(dd.date.dt.year == y) & dd.date.dt.month.isin(months)]
    allm = dd.groupby([dd.date.dt.year, dd.date.dt.month]).sat.mean()
    return x.sat.mean(), x.satday.mean(), x.rain.sum()
for site, pos, n in [("Abakaliki", 39, 200), ("Nenwe Enugu", 14, 100), ("Birnin Kebbi", 5, 200), ("Ogun", 0, 300)]:
    s, f, rr = win(site, 2019, [4, 5]); env.append(dict(study="Nigeria soil Apr-May 2019", site=site, positive=pos, holes=n, pct_pos=round(100*pos/n, 1),
                                                       sat_mean=round(s, 2), sat_days_frac=round(f, 2), rain_mm=round(rr)))
s, f, rr = win("Lambarene", 2012, [7, 8, 9]); env.append(dict(study="Gabon soil Jul-Sep 2012 (dry season)", site="Lambarene", positive="3 of 8 sites", holes=np.nan, pct_pos=np.nan, sat_mean=round(s, 2), sat_days_frac=round(f, 2), rain_mm=round(rr)))
E = pd.DataFrame(env); E.to_csv(OUT + "zs_africa_env.csv", index=False)
ug = b.monthly_clim(daily("Wakiso Uganda"), 2021, 2022)

# ------------------------------------------------ 6. West African pre-registered predictions
wa = []
for site in S[S.group == "westafrica"].site:
    dd = daily(site); dd = dd[dd.date.dt.year.between(2003, 2025)]
    wk = ((dd.date.dt.dayofyear - 1) // 7 + 1).clip(upper=52)
    cl = dd.groupby(wk).agg(sat=("sat", "mean"), rain=("rain", "sum"), sd=("satday", "mean"))
    cl["rain"] /= dd.date.dt.year.nunique()
    def cpeak(v):
        v = v - v.min(); a = 2*np.pi*(np.arange(52))/52
        return (np.arctan2((v*np.sin(a)).sum(), (v*np.cos(a)).sum()) % (2*np.pi))/(2*np.pi)*52 + 1
    satw = cl.index[cl.sd >= 0.5]
    wa.append(dict(site=site, lat=loc[site][0], lon=loc[site][1], soil_peak_week=round(cpeak(cl.sat.values), 1),
                   rain_peak_week=round(cpeak(cl.rain.values), 1),
                   saturated_weeks=f"{satw.min()}-{satw.max()}" if len(satw) else "never >50% saturated",
                   n_saturated_weeks=len(satw), annual_rain_mm=round(cl.rain.sum())))
W = pd.DataFrame(wa).sort_values("lat"); W.to_csv(OUT + "zs_westafrica_predictions.csv", index=False)

mc = T[T.rho_soil.notna()]
summ["shape_sites"] = len(mc); summ["shape_soil_beats_rain"] = int((mc.rho_soil > mc.rho_rain).sum())
summ["shape_soil_beats_rainlag1"] = int((mc.rho_soil > mc.rho_rain_lag1).sum())
summ["mean_rho"] = (mc.rho_soil.mean(), mc.rho_rain.mean(), mc.rho_rain_lag1.mean())
afr["actual_month"] = dict(n=int(P.soil_pct_actual_month.notna().sum()), mean_soil=P.soil_pct_actual_month.mean(), mean_rain=P.rain_pct_actual_month.mean())
pd.set_option("display.width", 250)
print(T.to_string()); print(summ); print(P.to_string()); print(afr); print(E.to_string())
print("Uganda Wakiso 2021-22 monthly clim:\n", ug.round(2).T.to_string()); print(W.to_string())
import json; json.dump({"timing": summ, "africa_cases": afr}, open(OUT + "zs_summary.json", "w"), indent=1, default=float)

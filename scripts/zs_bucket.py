"""Frozen Taiwan soil bucket (150 mm, saturation >= 0.80), applied anywhere.
No parameter is fitted to any case data."""
import io, json, math, time, urllib.request, pathlib, ssl
import numpy as np, pandas as pd

CAP, SAT = 150.0, 0.80
CACHE = pathlib.Path("/home/claude/zs/power")
CTX = ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt")

def ra_mm(lat, doy):
    phi = math.radians(lat); dr = 1 + 0.033*math.cos(2*math.pi*doy/365)
    d = 0.409*math.sin(2*math.pi*doy/365 - 1.39)
    x = max(-1.0, min(1.0, -math.tan(phi)*math.tan(d))); ws = math.acos(x)
    return (24*60/math.pi)*0.0820*dr*(ws*math.sin(phi)*math.sin(d)+math.cos(phi)*math.cos(d)*math.sin(ws))*0.408

def fetch(lat, lon, start="20010101", end="20251231"):
    f = CACHE / f"p_{lat:.3f}_{lon:.3f}.csv"
    if not f.exists():
        url = ("https://power.larc.nasa.gov/api/temporal/daily/point?parameters=PRECTOTCORR,T2M,T2M_MAX,T2M_MIN"
               f"&community=AG&longitude={lon}&latitude={lat}&start={start}&end={end}&format=CSV&header=false")
        for k in range(5):
            try:
                txt = urllib.request.urlopen(url, timeout=180, context=CTX).read().decode()
                if txt.startswith("YEAR"): f.write_text(txt); break
            except Exception as e:
                time.sleep(5*(k+1))
        else:
            raise RuntimeError(f"POWER failed {lat},{lon}")
    d = pd.read_csv(f)
    d["date"] = pd.to_datetime(d.YEAR.astype(str), format="%Y") + pd.to_timedelta(d.DOY-1, unit="D")
    d = d.replace(-999, np.nan).dropna()
    return d

def run(lat, lon):
    d = fetch(lat, lon)
    s = CAP*0.3; out = []
    for doy, p, t, tx, tn in zip(d.DOY, d.PRECTOTCORR, d.T2M, d.T2M_MAX, d.T2M_MIN):
        pet = max(0.0023*ra_mm(lat, doy)*(t+17.8)*math.sqrt(max(tx-tn, 0)), 0)
        s = s + p - min(pet*s/CAP, s); s = min(s, CAP); out.append(s/CAP)
    d["sat"] = out; d["satday"] = (d.sat >= SAT).astype(float)
    d = d[d.date >= "2002-01-01"]          # one year burn-in
    return d[["date", "PRECTOTCORR", "T2M", "sat", "satday"]].rename(columns={"PRECTOTCORR": "rain"})

def monthly_clim(d, y0=None, y1=None):
    x = d.copy()
    if y0: x = x[x.date.dt.year >= y0]
    if y1: x = x[x.date.dt.year <= y1]
    g = x.groupby(x.date.dt.month)
    return pd.DataFrame({"rain": g.rain.mean()*30.4, "sat": g.sat.mean(), "satfrac": g.satday.mean()})

def circ_peak(v):
    """Resultant-vector peak month (1-12) of a 12-month profile, after removing its minimum."""
    v = np.asarray(v, float); v = v - v.min()
    if v.sum() == 0: return np.nan, 0.0
    ang = 2*np.pi*(np.arange(12))/12
    c, s = (v*np.cos(ang)).sum(), (v*np.sin(ang)).sum()
    m = (np.arctan2(s, c) % (2*np.pi))/(2*np.pi)*12 + 1
    return m, math.hypot(c, s)/v.sum()

def mdiff(a, b):
    d = abs(a-b) % 12
    return min(d, 12-d)

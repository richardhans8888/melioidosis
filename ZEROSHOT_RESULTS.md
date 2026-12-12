# Melioidosis: multi-country data and zero-shot results

November 2026. The soil bucket is frozen at the Taiwan settings for every site: 150 mm capacity and an 80% saturation line. Nothing is fitted to any case data from these sites. Weather is NASA POWER daily data, 2002–2025.

Scripts: `scripts/zs_bucket.py`, `scripts/zs_zeroshot.py`, `scripts/zs_fig.py`
Outputs: `outputs/zeroshot/`
Source data: `data/research/`

---

## 1. New data collected

| Dataset | What it is | Size | Why it matters |
|---|---|---|---|
| **Taiwan CDC open data, disease 025** | Dated by **onset**, at **township** level, with a local/imported flag | 575 local cases, 2003–2019 (mirror copy) | Fixes our biggest stated limitation: until now we only had notification dates |
| Singapore MOH weekly bulletin (data.gov.sg) | Weekly notifications | 475 cases, 2012–2022 | Equatorial site, almost no seasonality |
| Udupi, India (Jha 2025, Suppl. S11c) | Monthly table | 139 cases, 2010–2023 | Monsoon site |
| Madurai, India; Ha Tinh, Vietnam; Panama | Monthly counts from line lists | 35, 35 and 11 cases | Small but real |
| 35 published case series | Stated peak months or wet-season % | Darwin 540, Nakhon Phanom 564, Hainan 289, Kota Kinabalu 246 and others | We used the 10 that state a clear single peak |
| **African cases with a stated month** | Every case we could find, location and month checked against the source | 82 cases in 25 countries; **16 usable with a month** | The only zero-shot test possible in Africa |
| African soil and serology surveys | Nigeria 2019, Gabon 2012, Uganda pigs 2021–22 | 8 + 8 + 6 sites | Environmental checks |

**What we could not get:**
- **West Africa: 0 published cases have a month.** The Mali series (Steinmetz 2025, *Lancet Glob Health*, 31 cases in Koutiala) has monthly data, but it is not in the abstract and the full text is paywalled.
- **Thailand Report 506** is not reachable from here.
- **od.cdc.gov.tw** is blocked from the cloud and from the Mac VM. Rich can run it from his own Terminal (see section 6).

---

## 2. Taiwan with onset dates (in-sample country, new data)

| County | Cases | Case peak | Soil error (months) | Rain error | Rain +1 month error |
|---|---|---|---|---|---|
| Kaohsiung | 347 | 8.4 | **0.15** | 1.19 | 0.19 |
| Tainan | 77 | 7.9 | **0.03** | 0.80 | 0.20 |
| Pingtung | 59 | 8.9 | **0.59** | 1.57 | 0.57 |
| Taichung | 27 | 8.6 | 1.48 | 1.95 | **0.95** |

- Soil beats raw rainfall in **4 of 4** counties.
- Rainfall shifted one month later does about as well as the soil.

## 3. Zero-shot peak timing: 15 sites in 9 countries outside Taiwan

The sites are Singapore, India (Udupi, Madurai, Odisha, Vellore), Vietnam, Panama, Australia (Darwin, Townsville, Cairns), Thailand, Malaysia (Kelantan, Sabah), China (Hainan) and Brazil.

| | Soil bucket | Rainfall | Rainfall +1 month |
|---|---|---|---|
| Mean peak error | 1.05 months | 0.88 months | 0.81 months |
| Sites within 1 month | 8 of 15 | 10 of 15 | — |
| Head-to-head | Soil wins 7, rainfall wins 8 | | |
| Test | Wilcoxon p = 0.56; mean gain −0.17 months, 95% CI −0.62 to +0.27 | | |

**Honest reading:**
- Outside Taiwan, the soil bucket does **not** locate the peak better than rainfall.
- Both get within about one month, with no local data.
- Where soil wins: monsoon sites with a hard dry season (Madurai, Nakhon Phanom, Odisha, Vellore, Hainan, Panama).
- Where soil loses: Australia and Ceará, where cases peak *with* the heavy rain rather than after it. That fits storm-driven inhalation rather than saturation. Soil also loses at Singapore, which has almost no seasonality (R = 0.19), and at Kelantan and Kota Kinabalu.

## 4. Zero-shot season shape: 9 sites with monthly counts

| Measure | Value |
|---|---|
| Mean Spearman ρ, monthly cases vs soil | **0.67** |
| Mean Spearman ρ, monthly cases vs rainfall | 0.49 |
| Mean Spearman ρ, monthly cases vs rainfall +1 month | 0.65 |
| Soil beats raw rainfall | **8 of 9** sites |
| Soil beats rainfall +1 month | 5 of 9 sites |

Soil follows the shape of the season, including how long it lasts, better than raw rainfall. Most of that advantage, though, is the built-in delay. The fair claim is that the bucket gets the delay right **without anyone having to choose a lag**.

## 5. Zero-shot in Africa

### a) The 16 African cases with a stated month

These come from Madagascar, Mauritius, Seychelles, Mayotte, Réunion, Gabon, Kenya, Malawi and Mozambique. We asked: was the case month a wet-soil month at that place? A value of 0.5 means chance.

| Test | Soil wetness percentile | Rainfall percentile |
|---|---|---|
| The actual month that year (n = 16) | **0.68, p = 0.003** | 0.62, p = 0.028 |
| Climatological month (n = 16) | **0.67, p = 0.036** | 0.63, p = 0.12 |
| Only cases where the site is known (n = 13) | **0.71, p = 0.019** | 0.65, p = 0.084 |
| Soil vs rainfall head-to-head | Soil higher in 10 of 16; p = 0.27 | |

**First zero-shot evidence in Africa:** melioidosis cases there occur in wetter-than-usual soil months. Soil is the stronger signal, but not significantly stronger than rainfall. These are Indian Ocean and East or Southern African sites, not West Africa.

### b) Environment

- **Nigeria soil, April–May 2019.** Positivity did **not** follow saturation. Ogun was the wettest site (0.71) and had 0 of 300 holes positive. Abakaliki was dry (0.15) and had 39 of 200 positive. The bucket predicts *when* the season comes, not *where* the organism lives. Where it lives depends on soil type and land use.
- **Uganda pigs, 2021–22.** Seropositivity peaked in October–December. That matches the second saturation peak (Nov 0.95, Dec 0.93), but rainfall also peaks in November, so this does not separate soil from rainfall.
- **Gabon, July–September 2012.** Organisms were found in the dry season (saturation 0.41), so they survive dry periods.

### c) West Africa: pre-registered predictions for 18 sites

| Region | Soil peak week | Rain peak week | Saturated window |
|---|---|---|---|
| Sudan–Sahel (Koutiala, Sikasso, Bamako, Ségou, Mopti, Bobo, Ouaga, Niamey, Kano, N'Djamena) | **33.4–35.1** | 30.4–31.5 | Shrinks northward: Bobo 17 weeks → Kano 5 weeks |
| Guinea savanna (Korhogo, Tamale, Kara, Tonkolili) | 32.9–34.9 | 30.2–31.6 | 16–24 weeks |
| Coastal (Abidjan, Kumasi, Ibadan, Banjul) | 28.2–38.5 | 23.8–33.7 | Long or two rainy seasons, so less clear |

- **Koutiala:** soil peak at **week 33.9**, saturated weeks 28–40. This is consistent with the week 34–37 prediction.
- **A new testable prediction:** the melioidosis season should get **shorter** further north. It should last about 5–7 weeks at Kano, Niamey and Mopti, compared with 15–17 weeks at Sikasso and Bobo.

---

## 6. What this changes in the paper and deck

1. **Retract "3× better than rainfall" as a general claim.** It holds in Taiwan only, and even there rainfall shifted one month comes close.
2. **New headline:** with no local data, a model frozen in Taiwan locates the melioidosis season within about a month across 15 sites in 9 countries. It follows the season's shape better than rainfall in 8 of 9 sites, needs no lag to be tuned, and African case months fall in wet-soil months (p = 0.003).
3. **Limitation fixed:** Taiwan now uses onset dates, with township resolution.
4. **Next actions, in order of value:**
   - **Email Steinmetz / MSF for the Koutiala monthly counts.** This takes West African month-dated cases from 0 to 31, and is the one data point that decides the prediction.
   - Run in Rich's own Terminal: `curl -O https://od.cdc.gov.tw/eic/Weekly_Age_County_Gender_025.csv` and `curl -O https://od.cdc.gov.tw/eic/Age_County_Gender_025.csv`. These extend the onset data to 2026.
   - Ask the Ghana soil study authors (AEM 2022, 55% positive) for their sampling dates.

# Melioidosis time-resolved datasets outside Africa: catalog

Reachability was tested from this container on 2026-11-07 using curl through the agent proxy.

## 1. Taiwan CDC open data, disease code 025 (類鼻疽)

There are two official datasets on data.gov.tw. Both come from 衛生福利部疾病管制署 and are updated daily ("更新頻率 每1日"). The metadata was last updated 2026-03-25.

| | Monthly (dataset 8673) | Weekly (dataset 9922) |
|---|---|---|
| Live URL | https://od.cdc.gov.tw/eic/Age_County_Gender_025.csv (also `.json`) | https://od.cdc.gov.tw/eic/Weekly_Age_County_Gender_025.csv (also `.json`) |
| Landing page | https://data.gov.tw/dataset/8673 | https://data.gov.tw/dataset/9922 |
| Time field | 發病年份 + 發病月份 (onset year and month) | 發病年份 + 發病週別 (onset year and week) |
| Columns (current) | 確定病名, 發病年份, 發病月份, 縣市, 鄉鎮, 性別, 是否為境外移入, 年齡層, 確定病例數, 縣市別代碼, 鄉鎮別代碼 | same, with 發病週別 instead of 發病月份 |

- **Time basis:** onset date. The description says "日期種類：發病日; 病例種類：確定病例; 感染來源：本土、境外移入". It is not the notification week.
- **Rows:** confirmed cases only, local and imported, flagged by 是否為境外移入.
- **Geography:** county (縣市) and township/district (鄉鎮), with admin codes in the current version.
- **Other fields:** sex, and 5-year age group.
- **Coverage:** 2003 to the present. Rows are aggregated to unique combinations of the fields, so there is one row per combination with a count.
- **Reachable from this container?**
  - od.cdc.gov.tw: no. The connection is reset over HTTPS, and HTTP returns 503.
  - data.gov.tw landing pages: yes with curl. WebFetch is blocked by robots.txt.
  - A **stale mirror** on NCHC SciDM is reachable through `scidm.nchc.org.tw/api/3/action/package_show?id=best_wish9922` and `best_wish8673`. It was frozen in October 2019. Saved copies:
    - `/home/claude/research/taiwan_weekly_onset_township_2003_2019_mirror.csv`: 2003 to 2019, 583 cases, without the code columns.
    - `/home/claude/research/taiwan_monthly_onset_township_2003_2019_mirror.csv`: to 2020, 595 cases.
  - To get the live file, download it outside this container (for example from a browser in Taiwan or elsewhere).
- **Related:** the NIDSS fact sheet at https://nidss.cdc.gov.tw/en/nndss/Cdcwnh07?id=025 is reachable (HTTP 200).

## 2. Singapore: MOH Weekly Infectious Disease Bulletin on data.gov.sg

- **Dataset:** `d_ca168b2cb763640d72c4600a68f9909e`, "Weekly Infectious Disease Bulletin Cases". Page: https://data.gov.sg/datasets/d_ca168b2cb763640d72c4600a68f9909e/view
- **API:** `https://data.gov.sg/api/action/datastore_search?resource_id=d_ca168b2cb763640d72c4600a68f9909e&filters={"disease":"Melioidosis"}&limit=1000`
- **Fields:** epi_week (for example 2012-W01), disease, no._of_cases.
- **Coverage:** national, weekly, 2012-W01 to 2022-W52. That is 574 weeks and 475 cases.
- **Time basis:** notification week, as in the MOH bulletin. The dataset does not state whether it is onset or notification.
- **Access:** open, and reachable from this container.
- **Saved copy:** `/home/claude/research/singapore_weekly_melioidosis.csv`
- **Later years (2023 and after):** weekly bulletin PDFs on moh.gov.sg / cda.gov.sg. cda.gov.sg returns 403 from this container, so these were not checked.
- **Another option:** Liu et al., EID 2015 (PMC4285244) analysed 550 cases from 2003 to 2012 by onset date, but monthly values appear only in a figure.

## 3. USA: CDC NNDSS weekly tables

- **Dataset:** data.cdc.gov Socrata dataset `x9gk-5huc`, which has a label "Melioidosis".
- **Coverage:** by state and week, from 2023 onward in this dataset.
- **Access:** open, and reachable.
- **Counts are tiny.** In 2025 there were 4 US cases, in FL, MD and TX. These mostly reflect travel and are useless for seasonality. Earlier years are in separate NNDSS datasets that were not checked.
- **Mississippi locally acquired cases, 2020–2023:** MMWR, PMID 38118023. Only a handful of cases.

## 4. Australia

- **Queensland:** the melioidosis surveillance page is https://www.health.qld.gov.au/clinical-practice/guidelines-procedures/diseases-infection/surveillance/reports/melioidosis-surveillance
  - It shows a figure of weekly cases by "episode date", meaning the earliest of onset or specimen date, by HHS and LGA.
  - It is updated weekly during the wet season. 2025 had 261 cases and 37 deaths, against a 2020–2024 mean of 85.
  - There is no download. curl gets 403; WebFetch works.
  - The Qld "Notifiable conditions weekly/annual" reports are interactive, and data otherwise has to be requested with a form.
  - data.qld.gov.au has "Number of cases of communicable diseases reported by Quarter" for 2010 to 2014. The host was reachable, but whether this dataset includes melioidosis was not checked.
- **Northern Territory:** there is no open dataset. NT Health publishes health alerts and surveillance-update PDFs on health.nt.gov.au.
  - The Darwin Prospective Melioidosis Study has 1520 cases from 1989 to 2024, but monthly values appear only in figures (PMC13414569 Fig 2; PMC2994918).
  - Access is by request to Menzies School of Health Research (Currie).
- **National:** melioidosis is not in the national NNDSS. It is notifiable only in NT, Qld and WA.

## 5. Thailand: Report 506 (code 72, melioidosis)

- The legacy query pages (doe.moph.go.th/surdata/…) return 404.
- d506.ddc.moph.go.th is refused by the egress proxy.
- ddc.moph.go.th PDFs are reachable, but they are narrative border bulletins.
- The 506 melioidosis code 72 comes from the Roi Et surveillance evaluation in WESR 2025, e1198.
- **Access:** dashboards, or registration or request to the Division of Epidemiology, DDC.
- The best published proxies are:
  - PMC11121278: monthly sub-district morbidity rates, figure only.
  - PMC12766582: national paediatric admissions 2015–2023, figure only.

## 6. Hong Kong: CHP weekly press releases

- Since late 2022, CHP has issued press releases on info.gov.hk headed "CHP announces N new confirmed melioidosis cases over past week". They include year-to-date totals; for example, 2023 had 17 cases.
- The pages are reachable (HTTP 200).
- **Time basis:** report week, with no onset dates.
- A weekly series could be compiled by scraping info.gov.hk/gia/general/YYYYMM/DD/ pages. This was not done.

## 7. Supplementary datasets with line lists or monthly tables (open access)

| Source | Content | Resolution | Access |
|---|---|---|---|
| Jha et al. 2025, Sci Rep, doi:10.1038/s41598-025-27178-4, Suppl. Material 13 (Table S11a–c) | Udupi, Kasturba Hospital Manipal, 2010–2023 | line list by year, month, age and sex (139 cases); monthly totals (n=139) with rainfall | Open, from the Europe PMC supplementaryFiles endpoint (reachable) |
| PMC12900444 Table 1 | Ha Tinh, Vietnam, 2020 | 35 clinical isolates with exact isolation dates and district | Open |
| PMC7991756 Table 1 | Madurai, India, 2015–2019 | 35 cases with month and year | Open |
| PMC6924895 Table | Panama, 2007–2017 | 12 cases, onset month and year | Open |
| PMC11161056 S2 Table (xlsx) | Riau, Indonesia | Clinical line list of 70 cases, no dates | Open |

## 8. Not found or not available

The following had no open time-resolved datasets: Laos (Mahosot, n=1744, figure only), Cambodia, Myanmar, Sri Lanka (national surveillance, figure only), Bangladesh, China (Hainan and Guangxi; Chinese-language literature not reachable), the Philippines, Papua New Guinea, New Caledonia, Brazil (Ceará), Puerto Rico, Malaysia, and Kimberley (WA).

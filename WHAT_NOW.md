# Where the project stands, and what to do next

**Short answer: stop collecting data and start writing.** You have more than a
paper's worth of results. The risk now is spending the remaining time on
plumbing instead of on the 45% of your grade that is the paper.

---

## What is PROVEN and ready to write up

### 1. The headline negative result, with five independent confirmations

A model reaching pooled AUC 0.825 keeps **0.812** when its case labels are
randomly shuffled within region. A single constant per region - its historical
case rate, no weather, no calendar - reaches **0.817**. The honest within-region
figure is **0.643**. 56% of the apparent skill above chance was between-region.

Confirmed from five directions: the shuffle control, the region-base-rate
comparison, the within-region decomposition, SHAP (top feature is day-night
temperature range, a geography variable), and the failure of 141 mechanistic
features to add anything.

And the decisive test: within a region, a **312-number lookup table** of
historical case frequency by week (within-AUC 0.662) beats every machine
learning model, and a model restricted to genuine weather anomalies is
*significantly worse* (0.611, p = 0.001).

### 2. Transfer fails, and can be actively harmful

Changing region inside one country costs 0.069 AUC, 95% CI [0.041, 0.098],
positive in 11 of 12 cells. In Central Taiwan a model borrowed from the other
five regions scores **0.43-0.51 across four independent split years** - below
chance. It does not merely fail there, it points the wrong way.

### 3. Modern methods do not rescue it

Eight classical learners, three feature sets, three prediction targets (annual
burden, onset week, in-season forecast - all with NEGATIVE skill against "an
average year"), and four domain-generalisation methods. Best zero-shot transfer
is V-REx at 0.606 against the target region's own climatology at 0.683.

**One positive methodological finding here:** V-REx lifts Central Taiwan from
0.465 (below chance) to 0.563, and is the best DG method overall (+0.054 over
ERM). Penalising loss variance across environments removes a harmful
region-identification shortcut. Nobody has done that in this disease.

### 4. The mechanism survives, replicated across three independent sources

| representation | timing error | 95% CI |
|---|---|---|
| rainfall | 6.07 wk | [5.21, 7.02] |
| our 150 mm bucket | 2.48 wk | [1.58, 3.45] |
| ERA5-Land soil water | ~3.1 wk (best layer) | [2.24, 4.25] |
| NASA POWER / MERRA-2 soil wetness | **1.86 wk** | [1.10, 2.68] |

Three different models, three different soil-water representations, same
answer: soil water locates the melioidosis season roughly **three times better
than rainfall**. In Central and Southern Taiwan peak rainfall is 8-9 weeks
before peak cases; soil water is not.

### 5. Soil texture is a concrete transferability barrier

| | clay 0-5cm | sand 0-5cm | organic carbon |
|---|---|---|---|
| Taiwan (6 points) | 28.1% | 27.5% | 43.9 |
| West Africa (8 points) | 21.1% | **50.6%** | **11.7** |

Koutiala, the Mali case site, is 10.5% clay and 54.3% sand against Kaoping's
23.7% and 19.6%. Nearly twice the sand, a quarter of the organic carbon, and
completely invisible to every weather feature. That is a physical reason the
Taiwan model should not be expected to transfer - the thing expD and expG2
measured but could not name.

### 6. A methodological finding nobody looks for

The two major reanalyses **disagree with each other** about the same nominal
quantity at the same place:

| region | r(POWER surface, ERA5 0-7cm) | peak gap |
|---|---|---|
| Kaoping | 0.577 | 2.6 wk |
| Southern | 0.618 | 3.9 wk |
| Central | 0.469 | **5.8 wk** |

Which soil-moisture product you choose moves your answer by up to six weeks.
Most papers using a single product never check this.

### 7. A pre-registered, falsifiable prediction

Melioidosis onset in southern Mali, Burkina Faso and northern Cote d'Ivoire
peaks in epidemiological weeks **34-37**. Stated before seeing West African case
data. The Lancet Global Health Mali series (31 cases, Koutiala, 29% diagnosed in
September) is consistent with it - though note honestly that Koutiala's rain and
soil peaks coincide (0 weeks apart), so Mali confirms the prediction without
discriminating soil from rainfall.

---

## What is still OPEN

**The depth claim is not established.** ERA5-Land shows a strong depth gradient
(surface 5.58 wk, 28-100cm 3.08 wk). MERRA-2 cannot test it - its three depth
products peak within 0.1-0.5 weeks of each other, so it has no vertical
resolution. One source is not enough to claim "depth matters".

To settle it you need GLDAS-NOAH's four layers or SMAP's surface/rootzone pair.
The Data Rods endpoint I used has moved; get the current URL from the browser at
disc.gsfc.nasa.gov (find GLDAS_NOAH025_3H, open Subset/Get Data) and send it to
me.

**Groundwater is untested.** It is the only candidate variable that is not a
function of rainfall, Darwin found it significant, and Central Taiwan - where
every surface method is 4-6 weeks early, and where ERA5's deepest layer is the
only thing that fits - sits on Taiwan's most heavily pumped aquifer.

**Thailand would multiply the statistical power.** 77 provinces against your 6
regions. Both outcomes publishable: signal found gives you the positive paper,
null confirmed across 83 units in two countries makes the negative result close
to unarguable.

---

## What to actually do, in order

1. **Write the paper.** Everything above is enough. Structure below.
2. Email the Wongbutdee 2024 authors for the Thai monthly series. Costs ten
   minutes, might arrive while you write.
3. Get the GLDAS URL from the browser if you want the depth claim.
4. Chase Taiwan groundwater wells only if there is time.

### Paper structure mapped to your results

| section | what goes in it |
|---|---|
| Intro | melioidosis is under-reported; climate models are proposed for surveillance-poor regions; nobody has tested whether they transfer |
| Methods | Taiwan NIDSS 2003-2026, 925 cases, 6 regions; NASA POWER + ERA5-Land + MERRA-2 + SoilGrids; MMWR weeks; rolling-origin CV; **within-region evaluation, climatology baseline, permutation control** |
| Result 1 | we reproduce the published performance regime (0.825) |
| Result 2 | the three controls dismantle it (0.812 shuffled, 0.817 base-rate, 0.643 within-region) |
| Result 3 | transfer fails and is inverted in Central Taiwan |
| Result 4 | modern methods and new targets do not rescue it; V-REx partially repairs inversion |
| Result 5 | the mechanism survives: soil water beats rainfall 3x, replicated across three sources |
| Result 6 | soil texture and reanalysis disagreement as concrete limits |
| Result 7 | pre-registered West Africa prediction |
| Discussion | report within-region AUC; always include a climatology baseline; always run the shuffle control; validate externally before deployment; transfer mechanisms, not fitted models |
| Limitations | 925 cases, 70% in one region; notification not onset dates; one grid point per region; depth claim rests on one reanalysis; Mali cannot discriminate soil from rain |

### Framing, so it survives review

Do **not** claim a new statistical insight about AUC. van Klaveren 2014, Ploton
2020 and Zech 2018 got there first - Zech reports "merely sorting by hospital
system achieved an AUC of 0.861", which is your 0.817, eight years earlier.

Claim this instead: **standard clustered-data and spatial-validation
diagnostics, never applied to melioidosis climate-risk models, overturn that
literature's reported performance - and a mechanistic alternative survives
them.** Cite Zech, Ploton, van Klaveren, Roberts and Johansson as the provenance
of each diagnostic.

Avoid the word "inflated". The pooled AUC is not biased; it is an unbiased
estimate of a nearly useless estimand when the decision is within-region.

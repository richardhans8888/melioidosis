#!/usr/bin/env bash
# Soil wetness at three depths from NASA POWER - the independent replication,
# from a service that already works on this machine.
#
# WHY THIS INSTEAD OF GLDAS. The Data Rods endpoint I used has moved: every
# request, including a control variable that certainly exists, returned the GES
# DISC website homepage rather than data. Rather than guess at another URL, this
# uses NASA POWER - the same API that already downloaded all 14 weather files
# here, with no account and no authentication.
#
# POWER's soil wetness comes from MERRA-2/FLDAS, a completely different land
# model from ERA5-Land. That makes it a genuine independent test of today's
# result, which was that soil water at 28-100 cm locates the melioidosis season
# (3.08 weeks error) while surface water barely beats rainfall (5.58 vs 6.04).
#
#   GWETTOP   surface,    0-5 cm
#   GWETROOT  root zone,  0-100 cm
#   GWETPROF  whole profile, surface to bedrock  <- the deep one
#
# All three are fractions of saturation, 0 to 1, so they are directly comparable
# with our bucket's saturation.
#
# RUN IN YOUR OWN TERMINAL:  bash scripts/download_soilwetness.sh

set -uo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT="$ROOT/data/raw/soilwetness"
mkdir -p "$OUT"

START=20030101
END=20260930
PARAMS="GWETTOP,GWETROOT,GWETPROF,PRECTOTCORR,T2M"

POINTS=(
  "kaoping      22.63  120.30"
  "southern     23.10  120.25"
  "central      24.15  120.68"
  "northern     24.90  121.10"
  "taipei       25.03  121.57"
  "eastern      23.40  121.40"
  "koutiala     12.39   -5.46"
  "sikasso      11.32   -5.67"
  "bamako       12.65   -8.00"
  "segou        13.43   -6.26"
  "mopti        14.49   -4.20"
  "bobo         11.18   -4.30"
  "ouagadougou  12.37   -1.52"
  "korhogo       9.46   -5.63"
)

fail=0
for p in "${POINTS[@]}"; do
  read -r name lat lon <<< "$p"
  f="$OUT/wetness-$name.csv"
  if [ -s "$f" ] && grep -q "GWETPROF" "$f" 2>/dev/null; then
    echo "skip   $name"; continue
  fi
  url="https://power.larc.nasa.gov/api/temporal/daily/point"
  url="$url?parameters=$PARAMS&community=AG"
  url="$url&longitude=$lon&latitude=$lat&start=$START&end=$END&format=CSV"
  echo -n "fetch  $name  $lat,$lon ... "
  code=$(curl -sS -m 240 --retry 3 --retry-delay 8 \
           -o "$f.tmp" -w "%{http_code}" "$url" 2>"$f.err")
  rows=$(grep -cE '^[0-9]{4},' "$f.tmp" 2>/dev/null) || rows=0
  rows=${rows//[^0-9]/}; rows=${rows:-0}
  if [ "$code" != "200" ] || [ "$rows" -lt 1000 ]; then
    echo "FAILED  HTTP $code, $rows data rows"
    echo "       --- response ---"; head -c 400 "$f.tmp" 2>/dev/null; echo
    echo "       --- curl ---";     head -c 200 "$f.err" 2>/dev/null; echo
    mv "$f.tmp" "$f.failed" 2>/dev/null; fail=$((fail+1)); continue
  fi
  if ! grep -q "GWETPROF" "$f.tmp"; then
    echo "NO GWETPROF COLUMN - parameter name may have changed"
    echo "       --- header block ---"
    grep -iE "GWET|parameter" "$f.tmp" | head -8
    mv "$f.tmp" "$f.failed"; fail=$((fail+1)); continue
  fi
  mv "$f.tmp" "$f"; rm -f "$f.err"
  echo "ok  $rows days"
  sleep 2
done

echo
echo "files in $OUT:"
ls -la "$OUT" 2>/dev/null | tail -n +2
if [ "$fail" -gt 0 ]; then
  echo
  echo "$fail failed. Send the output to Claude - do not edit the parameter"
  echo "names by guessing. The full POWER parameter list is at:"
  echo "  https://power.larc.nasa.gov/parameters/"
  exit 1
fi
echo
echo "Done. Now run:  python3 scripts/soilwetness_depth_test.py"

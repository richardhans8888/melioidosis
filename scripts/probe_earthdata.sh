#!/usr/bin/env bash
# Ask the Data Rods service what it actually serves, instead of guessing.
#
# My download script assumed product IDs I never verified - in particular a
# MONTHLY GLDAS product, which Data Rods may not serve at all. And my setup
# script wrongly reported success when the server returned an HTML page: HTTP 200
# with 55 lines passes a naive check, but it is a web page, not data.
#
# This probes a short 3-day window for each candidate and reports exactly what
# comes back: real numbers, an Earthdata login page, or a service error.
# Fast - small windows, one location.
#
# RUN IN YOUR OWN TERMINAL:  bash scripts/probe_earthdata.sh

set -uo pipefail
BASE="https://hydro1.gesdisc.eosdis.nasa.gov/daac-bin/access/timeseries.cgi"
LAT=22.63; LON=120.30
S=2020-06-01T00; E=2020-06-04T00
TMPD=$(mktemp -d)

if [ ! -f "$HOME/.netrc" ] || ! grep -q "urs.earthdata.nasa.gov" "$HOME/.netrc" 2>/dev/null; then
  echo "No Earthdata credentials in ~/.netrc. Run scripts/setup_earthdata.sh first."
  exit 1
fi

CANDIDATES=(
  # GLDAS NOAH, 3-hourly - the version Data Rods is documented to serve
  "GLDAS2:GLDAS_NOAH025_3H_v2.1:SoilMoi0_10cm_inst"
  "GLDAS2:GLDAS_NOAH025_3H_v2.1:SoilMoi10_40cm_inst"
  "GLDAS2:GLDAS_NOAH025_3H_v2.1:SoilMoi40_100cm_inst"
  "GLDAS2:GLDAS_NOAH025_3H_v2.1:SoilMoi100_200cm_inst"
  "GLDAS2:GLDAS_NOAH025_3H_v2.1:Rainf_f_tavg"
  # the monthly variant I assumed existed - probably does not
  "GLDAS2:GLDAS_NOAH025_M_v2.1:SoilMoi0_10cm_inst"
  # CLSM groundwater, several plausible product spellings
  "GLDAS2:GLDAS_CLSM025_DA1_D_v2.2:GWS_tavg"
  "GLDAS2:GLDAS_CLSM025_DA1_D_v2.2:SoilMoist_RZ_tavg"
  "GLDAS2:GLDAS_CLSM025_DA1_D_v2.2:TWS_tavg"
  "GLDAS2:GLDAS_CLSM025_D_v2.0:GWS_tavg"
  # SMAP, 2015 onward
  "SMAP:SPL4SMGP.007:sm_rootzone"
  "SMAP:SPL4SMGP.008:sm_rootzone"
  "SMAP:SPL3SMP_E.006:soil_moisture"
)

classify () {                 # file -> prints a verdict
  local f="$1"
  if grep -qE '^[0-9]{4}-[0-9]{2}-[0-9]{2}' "$f" 2>/dev/null; then
    echo "DATA"; return
  fi
  if grep -qiE 'earthdata login|oauth|urs\.earthdata|please log in|authoriz' "$f" 2>/dev/null; then
    echo "LOGIN_PAGE"; return
  fi
  if grep -qiE '<!doctype html|<html' "$f" 2>/dev/null; then
    echo "HTML_PAGE"; return
  fi
  if [ ! -s "$f" ]; then echo "EMPTY"; return; fi
  echo "OTHER"
}

echo "probing $(echo "${#CANDIDATES[@]}") candidates at Kaoping, $S .. $E"
echo
printf "%-52s %5s %-11s %s\n" "variable" "HTTP" "verdict" "first data line / clue"
printf "%-52s %5s %-11s %s\n" "----------------------------------------------------" "----" "-----------" "----------------------"

WORKING=()
for v in "${CANDIDATES[@]}"; do
  f="$TMPD/$(echo "$v" | tr ':/' '__')"
  url="$BASE?variable=$v&location=GEOM:POINT($LON,%20$LAT)&startDate=$S&endDate=$E&type=asc2"
  code=$(curl -sS -m 90 -b "$HOME/.urs_cookies" -c "$HOME/.urs_cookies" \
           -L --location-trusted -n -o "$f" -w "%{http_code}" "$url" 2>/dev/null)
  verdict=$(classify "$f")
  case "$verdict" in
    DATA)
      clue=$(grep -m1 -E '^[0-9]{4}-[0-9]{2}-[0-9]{2}' "$f" | cut -c1-40)
      WORKING+=("$v") ;;
    LOGIN_PAGE) clue="auth not completing" ;;
    HTML_PAGE)  clue=$(grep -m1 -oiE '(error|invalid|not (found|available|supported))[^<]{0,50}' "$f" | cut -c1-50)
                [ -z "$clue" ] && clue="html, no error text found" ;;
    *)          clue=$(head -c 50 "$f" | tr -d '\n') ;;
  esac
  printf "%-52s %5s %-11s %s\n" "${v:0:52}" "$code" "$verdict" "$clue"
done

echo
if [ "${#WORKING[@]}" -gt 0 ]; then
  echo "THESE RETURNED REAL DATA (${#WORKING[@]}):"
  for v in "${WORKING[@]}"; do echo "  $v"; done
  echo
  echo "Send this list to Claude and the download script will be rebuilt around"
  echo "exactly these, with no guessing."
else
  echo "NOTHING returned data."
  echo
  if grep -rqliE 'earthdata login|oauth|authoriz' "$TMPD" 2>/dev/null; then
    cat <<'MSG'
At least one response was an Earthdata LOGIN page, so this is authentication,
not variable names. Check, in a browser:

  https://urs.earthdata.nasa.gov/profile
    -> Applications -> Authorized Apps
    -> "NASA GESDISC DATA ARCHIVE" must be listed

If it is not there: Approve More Applications, find it, approve it, then re-run
this probe. That single step is the cause in the large majority of cases.
MSG
  else
    echo "No login page seen, so the credentials are probably fine and the"
    echo "product IDs are wrong. One saved response is printed below - send it"
    echo "to Claude along with this table."
    echo
    echo "--- first 1500 characters of one response ---"
    head -c 1500 "$(ls "$TMPD" | head -1 | sed "s|^|$TMPD/|")" 2>/dev/null
  fi
fi
echo
echo "(full responses kept in $TMPD if you need them)"

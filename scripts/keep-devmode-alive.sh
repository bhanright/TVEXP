#!/usr/bin/env bash
# Renews the TV's Developer Mode session so sideloaded apps keep working.
# Developer Mode expires after about 50 hours; run this once a day from a
# computer that's always on (a Raspberry Pi, a NAS, or a PC via Task Scheduler).
#
# This uses the same session-reset URL the Developer Mode app calls. It's a
# community-documented method, not an official LG API, so it could stop working
# after an LG update. Opening the Developer Mode app on the TV and pressing
# "Extend" always works as a fallback.
#
# One-time setup: get your session token (needs ares-cli and the TV set up as "tv"):
#   ares-novacom --device tv --run "cat /var/luna/preferences/devmode_enabled"
# Then put the token in ~/.kidshome-devmode-token (keep it private).
#
# Daily cron example (runs at 4:17 a.m.):
#   17 4 * * * /path/to/keep-devmode-alive.sh >> ~/kidshome-devmode.log 2>&1
set -euo pipefail

TOKEN_FILE="${KIDSHOME_TOKEN_FILE:-$HOME/.kidshome-devmode-token}"
if [ ! -s "$TOKEN_FILE" ]; then
  echo "No token in $TOKEN_FILE. See the setup notes at the top of this script." >&2
  exit 1
fi
TOKEN="$(tr -d '[:space:]' < "$TOKEN_FILE")"

RESPONSE="$(curl -fsS "https://developer.lge.com/secure/ResetDevModeSession.dev?sessionToken=${TOKEN}")"
echo "$(date '+%Y-%m-%d %H:%M') ${RESPONSE}"

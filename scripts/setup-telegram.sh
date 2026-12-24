#!/bin/bash
# Sets up Telegram notifications: saves the bot token to supabase/functions/.env
# (ignored by git), sends a test message, then publishes the function to Supabase.
set -euo pipefail
cd "$(dirname "$0")/.."

ENV_FILE=supabase/functions/.env
# Use the installed Supabase CLI if there is one, otherwise download it.
if command -v supabase >/dev/null 2>&1; then CLI=supabase; else CLI="npx --yes supabase@3.8.0"; fi
REF="${1:-$(sed -n 's/^project_id *= *"\([a-z0-9]*\)".*/\1/p' supabase/config.toml)}"

git check-ignore -q "$ENV_FILE" || { echo "Stopping: $ENV_FILE is not ignored by git."; exit 1; }

# The URL goes through stdin so the token never shows up in the process list.
telegram() {
  local method=$1; shift
  printf 'url = "%s/bot%s/%s"\n' "${TELEGRAM_API:-https://api.telegram.org}" "$TOKEN" "$method" | curl -sS -K - ${1+"$@"}
}
field() { python3 -c "import json,sys
d=json.load(sys.stdin)
$1"; }

TOKEN=""; CHAT_ID=""
if [ -f "$ENV_FILE" ]; then
  # Older versions of this script used names that other bots in the project may use.
  sed -i.bak -e 's/^TELEGRAM_BOT_TOKEN=/PORTFOLIO_TELEGRAM_BOT_TOKEN=/' -e 's/^TELEGRAM_CHAT_ID=/PORTFOLIO_TELEGRAM_CHAT_ID=/' "$ENV_FILE"
  rm -f "$ENV_FILE.bak"
  TOKEN=$(sed -n 's/^PORTFOLIO_TELEGRAM_BOT_TOKEN=//p' "$ENV_FILE")
  CHAT_ID=$(sed -n 's/^PORTFOLIO_TELEGRAM_CHAT_ID=//p' "$ENV_FILE")
fi
if [ -n "$TOKEN" ]; then
  echo "Using the token already in $ENV_FILE."
else
  read -rs -p "Paste your bot token (it stays hidden), then press Enter: " TOKEN; echo
fi
[[ "$TOKEN" =~ ^[0-9]+:[A-Za-z0-9_-]+$ ]] || { echo "That doesn't look like a bot token. Copy it again from @BotFather."; exit 1; }

BOT=$(telegram getMe | field "print(d['result']['username'] if d.get('ok') else '')")
[ -n "$BOT" ] || { echo "Telegram rejected the token. Copy it again from @BotFather."; exit 1; }
echo "Connected to @$BOT."

if [ -z "$CHAT_ID" ]; then
  read -r -p "Open @$BOT in Telegram, press Start, send it any message, then press Enter here: " _
  FOUND=$(telegram getUpdates | field "
c=[u['message']['chat'] for u in d.get('result',[]) if u.get('message',{}).get('chat',{}).get('type')=='private']
print(str(c[-1]['id'])+' '+c[-1].get('first_name','') if c else '')")
  [ -n "$FOUND" ] || { echo "No message found. Send your bot a message, then run this again."; exit 1; }
  CHAT_ID=${FOUND%% *}
  read -r -p "Send alerts to \"${FOUND#* }\"? [y/N] " OK
  [[ "$OK" =~ ^[Yy] ]] || { echo "Stopped. Nothing was saved."; exit 1; }
fi

umask 077
{ [ -f "$ENV_FILE" ] && grep -v '^PORTFOLIO_TELEGRAM_' "$ENV_FILE" || true
  echo "PORTFOLIO_TELEGRAM_BOT_TOKEN=$TOKEN"
  echo "PORTFOLIO_TELEGRAM_CHAT_ID=$CHAT_ID"; } > "$ENV_FILE.tmp"
mv "$ENV_FILE.tmp" "$ENV_FILE"
echo "Saved to $ENV_FILE."

SENT=$(telegram sendMessage -d "chat_id=$CHAT_ID" --data-urlencode "text=✅ Portfolio alerts can reach you." | field "print(d.get('ok'))")
[ "$SENT" = "True" ] || { echo "Telegram couldn't send the test message."; exit 1; }
echo "Test message sent. Check Telegram."

echo "Signing in to Supabase (your browser may open)..."
$CLI projects list >/dev/null 2>&1 || $CLI login
# Flag names differ between CLI versions.
HELP=$($CLI functions deploy --help 2>&1 || true)
if [[ "$HELP" == *--remote* ]]; then PROJECT="--remote=$REF"; else PROJECT="--project-ref=$REF"; fi
if [[ "$HELP" == *--use-api* ]]; then USE_API="--use-api"; else USE_API=""; fi
if ! $CLI projects list 2>/dev/null | grep -q "$REF"; then
  echo
  echo "Your Supabase account can't see project $REF. Projects you can use:"
  $CLI projects list
  echo "Run this again with one of their reference IDs:  bash scripts/setup-telegram.sh REFERENCE_ID"
  exit 1
fi
echo
echo "This adds the function notify-visit and two secrets (PORTFOLIO_TELEGRAM_...) to project $REF."
echo "Other functions, secrets and bots there are not changed."
read -r -p "Continue? [y/N] " OK
[[ "$OK" =~ ^[Yy] ]] || { echo "Stopped. Nothing was changed in Supabase."; exit 1; }
# Only the two Telegram values are uploaded, whatever else the file holds.
UPLOAD=$(mktemp); trap 'rm -f "$UPLOAD"' EXIT
grep '^PORTFOLIO_TELEGRAM_' "$ENV_FILE" > "$UPLOAD"
$CLI secrets set "$PROJECT" --env-file "$UPLOAD"
$CLI functions deploy notify-visit "$PROJECT" $USE_API --no-verify-jwt

echo
echo "Done. Function address:"
echo "https://$REF.supabase.co/functions/v1/notify-visit"

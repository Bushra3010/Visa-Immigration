#!/bin/zsh
# Prompts for the production Supabase values and writes them into .env.local.
# Keys are typed hidden and never printed. Run from anywhere:
#   zsh /Users/alokkumar/Desktop/visaimigration/Visa-Immigration/scripts/set-supabase-env.sh
set -e
ENV_FILE="${0:A:h}/../.env.local"

read "url?Supabase Project URL (https://xxxx.supabase.co): "
read -s "anon?Supabase anon / public key (hidden): "; echo
read -s "service?Supabase service_role key (hidden): "; echo

[[ "$url" == https://*.supabase.co* ]] || { echo "That doesn't look like a Supabase URL. Nothing changed."; exit 1; }
[[ -n "$anon" && -n "$service" ]] || { echo "Both keys are required. Nothing changed."; exit 1; }

setvar() {
  local key="$1" value="$2" tmp
  tmp="$(mktemp)"
  grep -v "^${key}=" "$ENV_FILE" > "$tmp" || true
  print -r -- "${key}=${value}" >> "$tmp"
  mv "$tmp" "$ENV_FILE"
}

setvar NEXT_PUBLIC_SITE_URL "https://newvisa.io"
setvar NEXT_PUBLIC_SUPABASE_URL "${url%/}"
setvar NEXT_PUBLIC_SUPABASE_ANON_KEY "$anon"
setvar SUPABASE_SERVICE_ROLE_KEY "$service"
echo "Saved to .env.local. Tell Claude to deploy."

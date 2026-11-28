#!/usr/bin/env bash
# Loads the PrivateHealth.gov.au data from your own computer into the production database through an SSH tunnel.
# The ZIP is downloaded and parsed here, so the small VM only carries the tunnel. See docs/health-load-local.md.
#
# Required: PHIO_ZIP_URL, SSH_HOST (the VM, as in ~/.ssh/config), DB_HOST (the database host the VM can reach),
#           DB_USER, DB_NAME, and DB_PASSWORD in the environment (never on the command line).
# Optional: LOCAL_PORT (default 15432), DB_PORT (default 5432), DRY_RUN=1 (validate only, no tunnel).
set -euo pipefail
: "${PHIO_ZIP_URL:?set PHIO_ZIP_URL}"
work="$(mktemp -d)"
tunnel_pid=""
cleanup() { [ -n "$tunnel_pid" ] && kill "$tunnel_pid" 2>/dev/null || true; rm -rf "$work"; }
trap cleanup EXIT

curl -fL --retry 3 -o "$work/phio.zip" "$PHIO_ZIP_URL"
mkdir "$work/x" && unzip -q "$work/phio.zip" -d "$work/x"
export NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=2048}"
export HEALTH_PROGRESS=1
npm run --silent health:validate -- --dir "$work/x"
[ "${DRY_RUN:-}" = 1 ] && { echo "validated only (DRY_RUN=1)"; exit 0; }

: "${SSH_HOST:?}" "${DB_HOST:?}" "${DB_USER:?}" "${DB_NAME:?}" "${DB_PASSWORD:?}"
port="${LOCAL_PORT:-15432}"
ssh -N -o ExitOnForwardFailure=yes -L "$port:$DB_HOST:${DB_PORT:-5432}" "$SSH_HOST" &
tunnel_pid=$!
sleep 4
export DATABASE_URL="postgres://$DB_USER:$(node -p 'encodeURIComponent(process.env.DB_PASSWORD)')@localhost:$port/$DB_NAME"
export DATABASE_SCHEMA=askrighto ASKRIGHTO_DB_SSL=true ASKRIGHTO_DB_SSL_SERVERNAME="$DB_HOST"
npm run --silent health:load -- --dir "$work/x"

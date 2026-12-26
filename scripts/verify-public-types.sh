#!/usr/bin/env bash
# Verify the public `./oauth-transport` entry is consumable from the *packaged*
# tarball, exactly as a host other than Pi's coding agent installs it
# (Issue #93): no workspace privileges, no publish round-trip.
#
#   1. pnpm pack: triggers prepack -> build:types -> dist/oauth-transport.d.ts
#   2. the declaration bundle is self-contained and carries the public surface
#   3. a throwaway consumer installs the tarball and pi-ai, nothing else, and
#      the optional pi-coding-agent peer stays uninstalled
#   4. tsc type-checks a probe under strict consumer settings
#
# Usage:
#   pnpm run verify:public-types
set -euo pipefail

PKG_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

PUBLIC_SYMBOLS=(
  createAnthropicOAuthStreamSimple
  isAnthropicOAuthToken
  AnthropicOAuthStreamOptions
  AnthropicStreamSimple
  withAnthropicOAuthShaping
)

# --- 1. Pack the real tarball (prepack regenerates the declarations) -------
pnpm --dir "$PKG_DIR" pack --pack-destination "$WORK" >/dev/null
TARBALL="$(ls "$WORK"/*.tgz)"
echo "Packed: $(basename "$TARBALL")"

# Not `grep -q`: it exits on the first match, GNU tar then dies of SIGPIPE, and
# pipefail reports the entry as missing.
if ! tar -tzf "$TARBALL" | grep -x 'package/dist/oauth-transport.d.ts' >/dev/null; then
  echo "FAIL: the tarball does not ship dist/oauth-transport.d.ts" >&2
  exit 1
fi

# --- 2. The declaration bundle is self-contained ---------------------------
DTS="$PKG_DIR/dist/oauth-transport.d.ts"
specifiers="$(grep -oE "(from|import\()[[:space:]]*['\"][^'\"]+['\"]" "$DTS" | grep -oE "['\"][^'\"]+['\"]" | tr -d "'\"" | sort -u)"
for specifier in $specifiers; do
  if [[ "$specifier" != "@earendil-works/pi-ai" ]]; then
    echo "FAIL: dist/oauth-transport.d.ts imports '$specifier'; only @earendil-works/pi-ai may stay external" >&2
    exit 1
  fi
done
for symbol in "${PUBLIC_SYMBOLS[@]}"; do
  if ! grep -qE "^export .*\b${symbol}\b" "$DTS"; then
    echo "FAIL: '$symbol' is not exported from dist/oauth-transport.d.ts" >&2
    exit 1
  fi
done
echo "OK: dist/oauth-transport.d.ts is self-contained and exports the public surface"

# --- 3. A throwaway consumer installs the tarball and pi-ai ----------------
CONSUMER="$WORK/consumer"
mkdir -p "$CONSUMER"
cat >"$CONSUMER/package.json" <<'JSON'
{ "name": "consumer", "version": "0.0.0", "private": true, "type": "module" }
JSON

# The pinned devDependency, so the probe checks the pi-ai the repo builds
# against.  --ignore-scripts: a type-check needs no dependency build scripts,
# and the isolated consumer does not inherit this repo's allowBuilds.
PI_AI_VERSION="$(jq -r '.devDependencies["@earendil-works/pi-ai"]' "$PKG_DIR/package.json")"
pnpm --dir "$CONSUMER" --ignore-workspace --ignore-scripts add \
  "$TARBALL" \
  "@earendil-works/pi-ai@$PI_AI_VERSION" \
  >/dev/null

# pnpm auto-installs a required peer; the coding agent is optional, because
# only the "." extension entry imports it.
if compgen -G "$CONSUMER/node_modules/.pnpm/@earendil-works+pi-coding-agent@*" >/dev/null; then
  echo "FAIL: installing the package pulled in @earendil-works/pi-coding-agent; mark it optional in peerDependenciesMeta" >&2
  exit 1
fi
echo "OK: the consumer has no @earendil-works/pi-coding-agent"

# --- 4. Type-check a probe under strict consumer settings ------------------
# noUncheckedIndexedAccess and exactOptionalPropertyTypes are stricter than
# this repo's own tsconfig: the declaration bundle must shield a consumer from
# type-checking our source under them.
cat >"$CONSUMER/tsconfig.json" <<'JSON'
{
  "compilerOptions": {
    "target": "ES2024",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noEmit": true,
    "skipLibCheck": true
  },
  "include": ["probe.ts"]
}
JSON

cat >"$CONSUMER/probe.ts" <<'TS'
import { anthropicMessagesApi } from "@earendil-works/pi-ai/compat";
import { createModels } from "@earendil-works/pi-ai/models";
import { anthropicProvider } from "@earendil-works/pi-ai/providers/anthropic";
import {
  type AnthropicOAuthStreamOptions,
  type AnthropicStreamSimple,
  createAnthropicOAuthStreamSimple,
  isAnthropicOAuthToken,
  withAnthropicOAuthShaping,
} from "@gotgenes/pi-anthropic-auth/oauth-transport";

// A pi-ai Models host, the way pi-durable is wired.
const models = createModels();
models.setProvider(withAnthropicOAuthShaping(anthropicProvider(), { readEntrypoint: () => "sdk-cli" }));

const options: AnthropicOAuthStreamOptions = { readEntrypoint: () => "sdk-cli" };
const streamSimple: AnthropicStreamSimple = createAnthropicOAuthStreamSimple(
  anthropicMessagesApi().streamSimple,
  options,
);
const isOAuth: boolean = isAnthropicOAuthToken("sk-ant-oat01-example");

void streamSimple;
void isOAuth;
TS

pnpm --dir "$PKG_DIR" exec tsc -p "$CONSUMER/tsconfig.json"
echo "OK: an external consumer type-checks against the packaged @gotgenes/pi-anthropic-auth/oauth-transport"

#!/usr/bin/env bash
set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Hostinger wraps next.config.ts in a CommonJS file that sets output: "standalone",
# then deploys .next/standalone. Only Next.js can produce that, so skip vinext there.
project_root="$(dirname "${script_dir}")"
if grep -qE 'module\.exports|require\(' "${project_root}/next.config.ts"; then
  cd "${project_root}"
  echo "Host-managed next.config.ts found. Running next build..."
  # Turbopack crashes on Hostinger when it starts its PostCSS child process
  node_modules/.bin/next build --webpack
  if [[ -d .next/standalone ]]; then
    # The standalone server does not include static files by itself
    mkdir -p .next/standalone/.next
    cp -R public .next/standalone/
    cp -R .next/static .next/standalone/.next/
  fi
  exit 0
fi

if [[ "${SITES_ENV_READY:-}" != "1" ]]; then
  exec "${script_dir}/sites-env.sh" -- "$0" "$@"
fi

command -v timeout >/dev/null || {
  echo "build-verified.sh requires GNU timeout." >&2
  exit 69
}

vinext="${SITES_PROJECT_ROOT}/node_modules/.bin/vinext"
if [[ ! -x "${vinext}" ]]; then
  echo "vinext is unavailable. Run npm run install:ci and wait for it to finish before building." >&2
  exit 69
fi

echo "Running bounded vinext build..."
timeout \
  --signal=TERM \
  --kill-after="${SITES_BUILD_KILL_AFTER:-10s}" \
  "${SITES_BUILD_TIMEOUT:-3m}" \
  "${vinext}" build

"${script_dir}/validate-artifact.sh"

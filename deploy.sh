#!/usr/bin/env bash
# Deploy latest main on the droplet. Run as: bash /var/www/ueforged/deploy.sh
#
# Builds in a separate folder (/var/www/ueforged-build) while the live site keeps serving
# its current build, then swaps the finished .next in and restarts. Building in place used
# to break every page for the ~10 minutes the build takes (the running server's files were
# replaced under it). Now the site is down only for the few seconds of the restart.
set -euo pipefail

# Wrapped in a function so bash reads the whole script before running it: the git pull below
# can replace this file mid-run.
main() {
APP=/var/www/ueforged
BUILD=/var/www/ueforged-build

cd "$APP"
git pull origin main

# Fresh copy of the source to build from. Uploaded media, secrets and build output stay out.
mkdir -p "$BUILD"
rsync -a --delete \
  --exclude .git --exclude node_modules --exclude .next --exclude media \
  --exclude '.next.*' --exclude '.env*' \
  "$APP/" "$BUILD/"
cp "$APP/.env" "$BUILD/.env"

cd "$BUILD"
pnpm install --frozen-lockfile
pnpm run build

# Swap the finished build in, then restart.
cd "$APP"
pnpm install --frozen-lockfile
rm -rf "$APP/.next.new" "$APP/.next.old"
cp -a "$BUILD/.next" "$APP/.next.new"
mv "$APP/.next" "$APP/.next.old"
mv "$APP/.next.new" "$APP/.next"
pm2 restart ue-forged
rm -rf "$APP/.next.old"

echo "Deployed $(git log --oneline -1)"
}
main "$@"
exit

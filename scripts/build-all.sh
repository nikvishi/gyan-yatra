#!/usr/bin/env bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# Optional: pass a URL to build "thin" apps that always fetch a live
# deployment instead of the bundled offline build. Leave unset (the default)
# to ship the normal offline-standalone apps.
APP_URL="${1:-}"

echo "=========================================="
echo " Gyan Yatra Multi-Platform Build"
if [ -n "$APP_URL" ]; then
  echo " Mode: online (Target URL: $APP_URL)"
else
  echo " Mode: offline-standalone (bundled build)"
fi
echo "=========================================="

echo ""
echo "[1/3] Building Android (APK & AAB)..."
"$SCRIPT_DIR/build-android.sh" "$APP_URL"

echo ""
echo "[2/3] Building iOS (App & IPA)..."
"$SCRIPT_DIR/build-ios.sh" "$APP_URL"

if [[ "$OSTYPE" == "darwin"* ]]; then
  echo ""
  echo "[3/3] Building macOS (DMG)..."
  "$SCRIPT_DIR/build-mac-dmg.sh" "$APP_URL"
else
  echo ""
  echo "[3/3] Skipping macOS DMG (not on macOS host)"
fi

echo ""
echo "=========================================="
echo " All host builds completed successfully!"
echo " Check the 'dist/' folder for generated packages."
echo "=========================================="
ls -lh "$SCRIPT_DIR/../dist"

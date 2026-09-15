#!/usr/bin/env bash
set -e

# Script to build Gyan Yatra macOS application and package into .dmg
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
FLUTTER_DIR="$ROOT_DIR/mobile/flutter"
DIST_DIR="$ROOT_DIR/dist"
# Optional: pass a URL to build a "thin" app that always fetches a live
# deployment instead of the bundled offline build. Leave unset (the default)
# to ship the normal offline-standalone app.
APP_URL="${1:-}"

echo "=========================================="
echo " Building Gyan Yatra macOS DMG"
if [ -n "$APP_URL" ]; then
  echo " Mode: online (Target URL: $APP_URL)"
else
  echo " Mode: offline-standalone (bundled build)"
  bash "$SCRIPT_DIR/bundle-native-web.sh"
fi
echo "=========================================="

mkdir -p "$DIST_DIR"
cd "$FLUTTER_DIR"

DEFINE_ARGS=()
if [ -n "$APP_URL" ]; then
  DEFINE_ARGS=(--dart-define=GYAN_YATRA_URL="$APP_URL")
fi

echo "1. Building Flutter macOS release bundle..."
flutter build macos --release "${DEFINE_ARGS[@]}"

APP_PATH="$FLUTTER_DIR/build/macos/Build/Products/Release/gyan_yatra.app"

if [ ! -d "$APP_PATH" ]; then
  echo "Error: Application bundle not found at $APP_PATH"
  exit 1
fi

TMP_DMG_DIR=$(mktemp -d /tmp/gyan-yatra-dmg.XXXXXX)
trap "rm -rf '$TMP_DMG_DIR'" EXIT

echo "2. Preparing DMG layout..."
cp -R "$APP_PATH" "$TMP_DMG_DIR/Gyan Yatra.app"
ln -s /Applications "$TMP_DMG_DIR/Applications"

DMG_OUTPUT="$DIST_DIR/Gyan-Yatra-macOS.dmg"
rm -f "$DMG_OUTPUT"

echo "3. Creating compressed DMG..."
hdiutil create -volname "Gyan Yatra" \
  -srcfolder "$TMP_DMG_DIR" \
  -ov \
  -format UDZO \
  "$DMG_OUTPUT"

echo "=========================================="
echo " DMG Successfully Created!"
echo " Output: $DMG_OUTPUT"
echo " Size: $(du -sh "$DMG_OUTPUT" | cut -f1)"
echo "=========================================="

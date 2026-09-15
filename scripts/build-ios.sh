#!/usr/bin/env bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
FLUTTER_DIR="$ROOT_DIR/mobile/flutter"
DIST_DIR="$ROOT_DIR/dist"
# Optional: pass a URL to build a "thin" app that always fetches a live
# deployment instead of the bundled offline build. Leave unset (the default)
# to ship the normal offline-standalone app.
APP_URL="${1:-}"

echo "=========================================="
echo " Building Gyan Yatra iOS App"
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

echo "1. Building Flutter iOS Release..."
flutter build ios --release --no-codesign "${DEFINE_ARGS[@]}"

APP_PATH="$FLUTTER_DIR/build/ios/iphoneos/Runner.app"

if [ -d "$APP_PATH" ]; then
  echo "2. Packaging iOS Payload for sideloading / distribution..."
  TMP_IPA_DIR=$(mktemp -d /tmp/gyan-yatra-ipa.XXXXXX)
  trap "rm -rf '$TMP_IPA_DIR'" EXIT

  mkdir -p "$TMP_IPA_DIR/Payload"
  cp -R "$APP_PATH" "$TMP_IPA_DIR/Payload/"
  cd "$TMP_IPA_DIR"
  zip -qry "$DIST_DIR/Gyan-Yatra-iOS.ipa" Payload/

  echo "=========================================="
  echo " iOS App Successfully Built!"
  echo " App: $APP_PATH"
  echo " IPA: $DIST_DIR/Gyan-Yatra-iOS.ipa ($(du -sh "$DIST_DIR/Gyan-Yatra-iOS.ipa" | cut -f1))"
  echo " For App Store / TestFlight, open mobile/flutter/ios/Runner.xcworkspace in Xcode and Archive."
  echo "=========================================="
fi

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
echo " Building Gyan Yatra Android (APK & AAB)"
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

echo "1. Building Release APK..."
flutter build apk --release "${DEFINE_ARGS[@]}"
cp "$FLUTTER_DIR/build/app/outputs/flutter-apk/app-release.apk" "$DIST_DIR/Gyan-Yatra-Release.apk"

echo "2. Building Play Store App Bundle (AAB)..."
flutter build appbundle --release "${DEFINE_ARGS[@]}"
cp "$FLUTTER_DIR/build/app/outputs/bundle/release/app-release.aab" "$DIST_DIR/Gyan-Yatra-PlayStore.aab"

echo "=========================================="
echo " Android Builds Successfully Created!"
echo " APK: $DIST_DIR/Gyan-Yatra-Release.apk ($(du -sh "$DIST_DIR/Gyan-Yatra-Release.apk" | cut -f1))"
echo " AAB: $DIST_DIR/Gyan-Yatra-PlayStore.aab ($(du -sh "$DIST_DIR/Gyan-Yatra-PlayStore.aab" | cut -f1))"
echo "=========================================="

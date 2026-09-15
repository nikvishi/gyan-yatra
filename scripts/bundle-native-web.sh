#!/usr/bin/env bash
set -e

# Builds the offline-capable static web app (GYAN_YATRA_NATIVE=1 switches
# vite.config.ts to TanStack Start's SPA mode — see the comment there for
# why: normal builds only produce a Nitro server function, no standalone
# index.html) and bundles it as mobile/flutter/assets/www.zip, which
# lib/local_server.dart extracts and serves over 127.0.0.1 at app startup.
#
# Every platform build script (build-android.sh, build-ios.sh,
# build-mac-dmg.sh, build-windows.bat) calls this before `flutter build` so
# the shipped app never depends on a live deployment being reachable.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
FLUTTER_ASSETS_DIR="$ROOT_DIR/mobile/flutter/assets"

echo "-> Building offline web bundle (GYAN_YATRA_NATIVE=1 vite build)..."
cd "$ROOT_DIR"
GYAN_YATRA_NATIVE=1 npx vite build

CLIENT_DIR="$ROOT_DIR/dist-native/client"
if [ ! -f "$CLIENT_DIR/_shell.html" ]; then
  echo "Error: $CLIENT_DIR/_shell.html not found — did the native build succeed?"
  exit 1
fi

# TanStack Start's SPA prerender writes the client bootstrap shell as
# _shell.html, not index.html — shelf_static (and any plain static host)
# needs index.html to serve `/` and to use as the SPA fallback document.
cp "$CLIENT_DIR/_shell.html" "$CLIENT_DIR/index.html"

echo "-> Zipping into mobile/flutter/assets/www.zip..."
mkdir -p "$FLUTTER_ASSETS_DIR"
rm -f "$FLUTTER_ASSETS_DIR/www.zip"
( cd "$CLIENT_DIR" && zip -r -q "$FLUTTER_ASSETS_DIR/www.zip" . )

SIZE=$(du -sh "$FLUTTER_ASSETS_DIR/www.zip" | cut -f1)
echo "-> Done ($SIZE)."

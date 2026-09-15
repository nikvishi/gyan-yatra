# Gyan Yatra — APK / Play Store

Teen practical raaste. Sabse simple se shuru karo.

---

## Raasta A — Flutter (recommended, jaldi APK)

1. [Flutter](https://docs.flutter.dev/get-started/install) + Android Studio install karo
2. Web app ko Vercel / Netlify / kisi host par publish karo (ya `npm run build` ke baad apna server)
3. Phir:

```bash
cd mobile/flutter
flutter create --project-name gyan_yatra --org in.gyanyatra --platforms android,ios .
```

`lib/main.dart` ko overwrite **mat** karna.

4. URL set karo `lib/main.dart` mein:

```dart
defaultValue: "https://YOUR-APP.vercel.app",
```

5. APK:

```bash
flutter pub get
flutter build apk --release --dart-define=GYAN_YATRA_URL=https://YOUR-APP.vercel.app
```

Output:

`mobile/flutter/build/app/outputs/flutter-apk/app-release.apk`

Play Store:

```bash
flutter build appbundle --release --dart-define=GYAN_YATRA_URL=https://YOUR-APP.vercel.app
```

---

## Raasta B — Capacitor (native Android project)

Computer par:

```bash
cd gyan-yatra
npm install
npm install @capacitor/core @capacitor/cli @capacitor/android
npm run build
```

Build ke baad Vercel output `/.vercel/output/static` mein aata hai. Capacitor ko static folder chahiye:

```bash
# static files Capacitor ke webDir (www) mein
mkdir -p www
cp -R .vercel/output/static/. www/
npx cap add android
npx cap sync
npx cap open android
```

Android Studio mein **Build → Generate Signed Bundle / APK**.

`capacitor.config.ts` pehle se is folder mein hai (`appId: in.gyanyatra.app`).

Note: yeh app SSR use karti hai. Static folder se kuch routes sirf client par chalengi — pehle web preview check kar lo. Sabse stable APK ke liye **Raasta A** (published URL + Flutter) use karo.

---

## Raasta C — PWA Builder (TWA)

1. Site publish karo
2. https://www.pwabuilder.com par URL daalo
3. Android package download karo

App mein pehle se PWA icons / manifest hai.

---

## Signing (Play Store)

Pehli baar keystore banao aur sambhaal ke rakhna:

```bash
keytool -genkey -v -keystore gyan-yatra.keystore -alias gyan -keyalg RSA -keysize 2048 -validity 10000
```

Is file ko GitHub par mat daalna.

---

## Package name

`in.gyanyatra.app`

Play Console mein yahi id use karo. Baad mein change mushkil hai.

---

## Checklist

- [ ] `npm install` + `npm run dev` se web chal gaya
- [ ] Age select → avatar → Math Racing play ho gaya
- [ ] Flutter / Android Studio install
- [ ] App URL set
- [ ] `flutter build apk --release`
- [ ] Phone par APK sideload karke test
- [ ] Play Store ke liye AAB + signing

---

## English short version

1. Run the web app with `npm install && npm run dev`
2. Publish it, or keep using the Flutter wrapper in `mobile/flutter`
3. `flutter build apk --release --dart-define=GYAN_YATRA_URL=https://your-host`
4. APK path: `mobile/flutter/build/app/outputs/flutter-apk/app-release.apk`

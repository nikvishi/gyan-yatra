# Flutter APK — Gyan Yatra

Yeh folder Android / iOS APK-IPA ke liye hai. Pehle **web app publish** karo, phir us URL ko yahan daalo.

## 1. Flutter install

https://docs.flutter.dev/get-started/install

Check:

```bash
flutter doctor
```

Android Studio + Android SDK chahiye APK ke liye.

## 2. Project generate

Is folder ke andar:

```bash
cd mobile/flutter
flutter create --project-name gyan_yatra --org in.gyanyatra --platforms android,ios .
```

`lib/main.dart` aur `pubspec.yaml` overwrite mat karna agar Flutter poochhe — **keep existing**.

## 3. Apni URL set karo

`lib/main.dart` mein `defaultValue` badlo:

```dart
defaultValue: "https://YOUR-APP.vercel.app",
```

Ya build ke time:

```bash
flutter build apk --release --dart-define=GYAN_YATRA_URL=https://YOUR-APP.vercel.app
```

## 4. APK banao

```bash
flutter pub get
flutter build apk --release
```

File yahan milegi:

`build/app/outputs/flutter-apk/app-release.apk`

Play Store ke liye app bundle:

```bash
flutter build appbundle --release
```

## Offline note

Yeh wrapper published site ko kholta hai. Poori offline APK ke liye Capacitor wala raasta dekho — `APK.md`.

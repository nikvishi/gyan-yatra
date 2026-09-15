# Gyan Yatra — Multi-Platform Build & Distribution Guide

Yeh guide Gyan Yatra ko **Android (APK & AAB)**, **iOS (IPA & App Store)**, **macOS (DMG)**, aur **Windows (Setup .exe)** ke liye build aur package karne ke saare requirements aur steps provide karti hai.

## 🔌 Offline-standalone by default

Har build script (`build-android.sh`, `build-ios.sh`, `build-mac-dmg.sh`, `build-windows.bat`) **koi URL argument nahi diya jaaye** to poora web app khud-ba-khud static build karke (`GYAN_YATRA_NATIVE=1`) app ke andar bundle kar deta hai (`mobile/flutter/assets/www.zip`) aur runtime par usse `127.0.0.1` par serve karta hai (`lib/local_server.dart`) — koi internet ya live deployment ki zaroorat nahi, install ke baad bhi nahi.

Agar tumhe iske bajaye ek "thin" app chahiye jo hamesha live URL se load ho (jaise agar content baar-baar update karna hai bina naya build banaye), to script ko URL pass karo:

```bash
./scripts/build-android.sh "https://your-domain.com"
```

Parent sign-in (Google/X) ko hamesha internet chahiye hoga — vo optional hai aur offline build me bhi kaam karega jab device online ho.

---

## 📁 Generated Packages (`dist/` Folder)

Local build hone ke baad saari files automatically `dist/` directory mein aa jaati hain:

| Platform | Output File | Use Case |
| :--- | :--- | :--- |
| **Android** | `dist/Gyan-Yatra-Release.apk` | Direct Phone Install / Sideloading / Testing |
| **Android** | `dist/Gyan-Yatra-PlayStore.aab` | Google Play Store Upload (Required format) |
| **iOS** | `dist/Gyan-Yatra-iOS.ipa` | TestFlight / Sideloading / AltStore / Apple Dev |
| **macOS** | `dist/Gyan-Yatra-macOS.dmg` | Mac Installer with drag-to-Applications shortcut |
| **Windows** | `dist/Gyan-Yatra-Windows-Setup.exe` | Windows 10/11 Installer with Desktop & Start Menu shortcut |

---

## ⚡ Quick Build Commands (1-Command Builds)

Aap root project directory se seedhe ye commands chala sakte hain:

```bash
# 1. Android APK & Play Store AAB build
npm run build:android

# 2. iOS App & IPA build
npm run build:ios

# 3. macOS DMG build
npm run build:mac

# 4. Saare local host platforms ek saath build
npm run build:platforms
```

### Custom URL pass karna:
Agar aapko kisi specific live web URL (jaise Vercel/Netlify/Custom Domain) par point karna hai:

```bash
./scripts/build-android.sh "https://your-custom-domain.com"
./scripts/build-mac-dmg.sh "https://your-custom-domain.com"
./scripts/build-ios.sh "https://your-custom-domain.com"
```

---

## 1. 🤖 Android App Requirements & Setup

### Requirements:
- Java JDK 17+
- Flutter SDK (pehle se configured)
- Android SDK (API 34/35)

### Signing Key (Google Play Store ke liye):
Play store par upload karne se pehle release keystore generate karein:

```bash
keytool -genkey -v -keystore gyan-yatra.keystore -alias gyan -keyalg RSA -keysize 2048 -validity 10000
```

`mobile/flutter/android/key.properties` file banayein:
```properties
storePassword=YOUR_STORE_PASSWORD
keyPassword=YOUR_KEY_PASSWORD
keyAlias=gyan
storeFile=/path/to/gyan-yatra.keystore
```

---

## 2. 🍏 iOS App Requirements & Setup

### Requirements:
- Mac computer with macOS Sonoma / Sequoia
- Xcode 15+ ya 16+
- Apple Developer Account (App Store & TestFlight ke liye)
- CocoaPods (`sudo gem install cocoapods` ya `brew install cocoapods`)

### Build Steps:
1. `npm run build:ios` chalayein (yeh `dist/Gyan-Yatra-iOS.ipa` create karega).
2. Xcode mein project open karne ke liye:
   ```bash
   open mobile/flutter/ios/Runner.xcworkspace
   ```
3. **Signing & Capabilities** tab mein jaakar apni Apple Developer Team select karein.
4. **Product → Archive** par click karke TestFlight ya App Store Connect par upload karein.

---

## 3. 🖥️ macOS DMG Requirements & Setup

### Requirements:
- macOS (Intel ya Apple Silicon)
- Xcode Command Line Tools

### Build Steps:
1. Terminal mein run karein:
   ```bash
   npm run build:mac
   ```
2. Yeh command:
   - `mobile/flutter` mein macOS release compile karegi
   - Applications symlink create karegi
   - Compressed `.dmg` disk image banakar `dist/Gyan-Yatra-macOS.dmg` mein save karegi.
3. User is `.dmg` ko double-click karke `Gyan Yatra.app` ko seedhe `Applications` folder mein drag-and-drop kar sakte hain.

---

## 4. 🪟 Windows Setup (.exe) Requirements & Setup

### Requirements (Windows machine par ya CI/CD mein):
- Windows 10/11 (64-bit)
- Visual Studio 2022 (with *Desktop development with C++*)
- Flutter SDK
- [Inno Setup 6](https://jrsoftware.org/isdl.php)

### Build Steps:
1. Windows Command Prompt / PowerShell mein:
   ```cmd
   scripts\build-windows.bat "https://your-custom-domain.com"
   ```
2. Ya manual steps:
   ```bash
   cd mobile/flutter
   flutter build windows --release --dart-define=GYAN_YATRA_URL="https://your-custom-domain.com"
   ```
   Aur Inno Setup script compile karein:
   ```cmd
   "C:\Program Files (x86)\Inno Setup 6\ISCC.exe" scripts\windows-installer.iss
   ```
3. Output file `dist\Gyan-Yatra-Windows-Setup.exe` create ho jayegi. Yeh setup wizard:
   - Installation path select karwayega
   - Desktop Shortcut banayega
   - Start Menu entry banayega
   - Windows Control Panel mein Uninstaller register karega.

---

## 🚀 5. Automated GitHub Actions CI/CD (Cloud Builds)

Aapko apne local computer par Windows ya Linux machine ki zaroorat nahi hai. `.github/workflows/build-all-platforms.yml` pehle se ready hai:

1. Repository ko GitHub par push karein:
   ```bash
   git add .
   git commit -m "Add multi-platform support for iOS, Android, macOS DMG, and Windows Setup"
   git push origin main
   ```
2. GitHub repository ke **Actions** tab mein jayein.
3. **Build & Release All Platforms** workflow par click karein aur **Run workflow** dabayein.
4. GitHub Actions automatically:
   - Linux runner par **Android APK + AAB** banayega
   - macOS runner par **Mac DMG + iOS IPA** banayega
   - Windows runner par **Windows Setup.exe** banayega
5. Workflow complete hone ke baad saare installation files download ke liye ready milenge.

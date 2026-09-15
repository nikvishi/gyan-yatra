# Gyan Yatra

5–15 saal ke bacchon ke liye Bharat-themed educational adventure.

Age bands: **Little Explorers (5–8)** · **Curious Seekers (9–12)** · **Young Scholars (13–15)**

Games, kahaniyan, puzzles, missions, **Math Racing**, Market Master, Cooking Challenge, Fort Treasure Hunt, Build Your Village — daily challenge, stars, coins, badges. Progress **offline** (is device par) save hota hai.

---

## Is zip mein kya hai

```
gyan-yatra/
  src/                 poora app (games, stories, age flow)
  public/              art, avatars, icons
  mobile/flutter/      Android APK ke liye Flutter wrapper
  capacitor.config.ts  Capacitor APK config
  APK.md               APK / Play Store steps (Hindi + English)
  package.json
```

`node_modules` is zip mein nahi hai — pehle `npm install` chalao.

---

## Computer par chalana (web)

Zaroorat: **Node.js 20+** (22 best)

```bash
cd gyan-yatra
npm install
npm run dev
```

Browser mein `http://localhost:5173` kholo.

Production build:

```bash
npm run build
npm run typecheck
```

---

## Android APK kaise banaye

Poori guide: **[APK.md](./APK.md)**

Do raaste:

1. **Flutter WebView** (`mobile/flutter`) — jaldi APK, site publish karke URL daalo
2. **Capacitor** — web build ko native Android project mein wrap karo

Dono ke liye Android Studio + JDK chahiye.

---

## Age flow

- Pehle umar chuno — sirf usi umar ke trails dikhte hain
- Math Racing pehle din se khula hai
- Stars se Market, Kitchen, Maze, Village khulte hain
- Aaj ka daily challenge us din free rehta hai

---

## English

Gyan Yatra is an Indian educational adventure for ages 5–15. Pick an age band, play stories / quizzes / arcade games (Math Racing and four mini-games), earn stars, coins, and badges. Progress is stored on-device.

```bash
npm install
npm run dev
```

To ship an Android APK see **APK.md**.

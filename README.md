# CourtCall

An offline-first Android badminton rulebook and dispute resolver built with **React**, **Vite**, and **Capacitor**. Look up rules, check faults, and settle on-court debates courtside with instant search and dark/light modes—no internet required.

## Features
- **Offline Rulebook & Quick Search** — Browse structured badminton rules and resolve calls in Airplane Mode or on outdoor courts with weak signal.
- **Dark & Light Modes** — Switch themes for bright daylight matches or indoor evening play.
- **Custom Adaptive Icon** — Launcher icon (`ic_launcher`) generated from `assets/icon.jpg` over a solid mint-green background using Android Studio's Image Asset Studio.
- **No Active Haptics** — Haptic feedback is not enabled in this build.

## Tech Stack
- React + Vite + TypeScript
- Capacitor (Android)
- Android Studio / Gradle

## Download (Android APK)
1. Open the **Releases** tab and download **`CourtCall v0.1.0`** (`app-debug.apk`).
2. Allow installing from unknown sources if Android prompts you, then install.
3. GitHub also provides automatic `Source code (zip)` and `Source code (tar.gz)` archives on each release.

## Local Development & Build
```bash
npm install
npm run build
npx cap sync android
npx cap open android

# Building the Android APK

## Prerequisites

Install these on your computer before starting:

- [Android Studio](https://developer.android.com/studio) (latest version)
- [Node.js 18+](https://nodejs.org/) and pnpm (`npm install -g pnpm`)
- [Git](https://git-scm.com/) (to clone this project)

---

## Step 1 — Download the project

Clone or download this repository to your computer.

```bash
git clone <your-repo-url>
cd <project-folder>
```

---

## Step 2 — Install dependencies

```bash
pnpm install
```

---

## Step 3 — Build web assets and sync to Android

Run this from inside `artifacts/idle-survivor/`:

```bash
cd artifacts/idle-survivor
pnpm cap:sync
```

This does two things:
1. Builds the game as a static web bundle (`dist/public/`)
2. Copies it into the Android project and syncs Capacitor plugins

---

## Step 4 — Open in Android Studio

```bash
pnpm cap:open
```

This opens the `android/` folder in Android Studio automatically.

---

## Step 5 — Build the APK in Android Studio

1. Wait for Gradle sync to finish (bottom status bar)
2. Go to **Build → Build Bundle(s) / APK(s) → Build APK(s)**
3. Android Studio will notify you when done — click **"locate"** to find the APK file

The APK will be at:
```
android/app/build/outputs/apk/debug/app-debug.apk
```

---

## Step 6 — Install on your Android phone

**Option A — USB cable:**
1. Enable Developer Options on your phone (Settings → About → tap Build Number 7 times)
2. Enable USB Debugging
3. Plug in your phone, then in Android Studio: **Run → Run 'app'**

**Option B — Copy the APK file:**
1. Copy `app-debug.apk` to your phone (email, Google Drive, USB, etc.)
2. On your phone, open the file → tap Install
3. If prompted, allow "Install from unknown sources" for your file manager

---

## App Details

- **App ID:** `com.aftertheend.idlesurvivor`
- **App Name:** After the End
- **Min Android:** API 22 (Android 5.1+)
- **Web assets:** built from `src/` with Vite, stored at `dist/public/`
- **Game save:** stored in the app's WebView localStorage (persists between sessions)

---

## Updating after code changes

Whenever you change the game code, just re-run:

```bash
cd artifacts/idle-survivor
pnpm cap:sync
```

Then rebuild the APK in Android Studio.

# Hobby Loop – Android app

Hobby Loop lets people rent hobby gear (guitars, cameras, painting kits…) from other people instead of buying it.
Four roles share one app: **Borrower**, **Lender**, **Delivery Boy** (appointed by owners only) and **Owner/Admin**.

Payment and Aadhaar verification run in **demo mode**: the OTPs appear on screen, the UPI QR is a dummy, and the identity check is simulated (only the last 4 digits are stored).

## Download the app

Open the **Releases** page of this repository on your Android phone and download `HobbyLoop.apk`, or use:

`https://github.com/Shrihari-j-15/hobby-loop/releases/latest/download/HobbyLoop.apk`

Tap the file to install. Android asks once to allow installs from your browser.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Owner / Admin | owner@hobbyloop.demo | owner123 |
| Lender | rahul@hobbyloop.demo | rahul123 |
| Borrower | priya@hobbyloop.demo | priya123 |
| Delivery partner | arjun@hobbyloop.demo | arjun123 |

They are created automatically the first time the app connects to an empty Firebase database.

## Shared data (Firebase)

All phones share data through Cloud Firestore (free Spark plan).
The connection settings live in `www/firebase-config.js`. While it is `null`, the app runs in single-device demo mode.
`firestore.rules` holds the database rules to paste into Firebase console → Firestore → Rules.

## How it is built

- `www/` – the app: `index.html` (layout and styles), `js/core.js` (data store and routing), `js/views.js` and `js/views-roles.js` (screens), `js/actions.js` (buttons, forms, start-up), `seed.js` (demo data)
- `scripts/prepare-android.mjs` – creates the Android project in the cloud build, bundles Firebase and fonts, adds the camera permission and draws the icons from `assets/logo.svg`
- `.github/workflows/build-apk.yml` – GitHub Actions builds the APK on every push to `main` and publishes it as a Release

Tech: Capacitor 9, Firebase Firestore, Java 21, Android SDK.

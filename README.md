# EquiOS

All EquiOS code in one repository.

| Folder | What it is | Source (FoodWish) | History kept |
|---|---|---|---|
| `backend/` | Node/Express API, PostgreSQL, PhonePe payments | `equios-node` (`main`) | No, it contained keys |
| `mobile/` | Flutter app, version 1.0.53 | `equios-mobile-app` (`new-app-rewrap`) | No, it contained keys |
| `video-analysis/` | Python posture analysis | `equios-video-analystics` (`main`) | No, it contained keys |
| `admin/` | React admin panel | `equios-admin` (`main`) | Yes |
| `rider/` | React rider web app | `equios-rider` (`main`) | Yes |
| `session-pass/` | React session pass page | `equios-rider` (`dev`) | Yes |
| `website/` | React marketing site | `equios-website` (`main`) | Yes |

## Setup

- **backend:** copy `.env.example` to `.env`, then `npm install` and `node --env-file=.env index.js` (Node 20.6+).
- **video-analysis:** set the variables in `.env.example`, then `pip install -r requirements.txt` and `python app.py`.
- **admin, rider, session-pass, website:** `npm install`, then `npm start`.
- **mobile:** `flutter pub get`, then `flutter run`. Release builds need `android/key.properties` and the upload keystore.

## Not in this repository

The database, uploaded files (Google Cloud Storage), all keys and passwords, and the Android upload keystore. Never commit any of these.

`admin`, `rider`, `session-pass`, `website`, `mobile` and `video-analysis` have the backend URL written in their code.

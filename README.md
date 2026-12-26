# EquiOS

**Results, rankings and AI riding analysis for Indian equestrian sport.**

EquiOS put a rider's competition record, season points and posture feedback in one app. It ran on iOS, Android and the web, grew to 1,000+ users, and was shut down in July 2026.

## Results

| | |
|---|---|
| Users | 1,000+ registered, 500+ active |
| Paid test | 13 riders subscribed to EquiOS Plus at ₹500/month, in the one month it was offered |
| AI cost | Roughly ₹1 per video analysis |
| Built | January 2025 to July 2026 |

## The app

| Events | Results with video | Rider record |
|:---:|:---:|:---:|
| <img src="docs/screenshots/events.png" width="240" alt="Events list with two show jumping competitions"> | <img src="docs/screenshots/results.png" width="240" alt="Competition video above ranked results with penalties and times"> | <img src="docs/screenshots/rider-record.png" width="240" alt="A rider's clear rate, starts, wins and top 10 finishes by fence height"> |
| Competitions in one feed | Each result lists the rider's timestamp in the event video | Clear rate, wins and top 10 finishes by fence height |

| Season calendar | Rider and horse stats |
|:---:|:---:|
| <img src="docs/screenshots/calendar.png" width="240" alt="Season calendar showing an event's date, venue and fence heights"> | <img src="docs/screenshots/stats.png" width="240" alt="Searchable rider and horse statistics"> |
| Dates, venues and fence heights | Searchable records for riders and horses |

Other riders' names, photos and IDs are hidden for privacy.

## The problem

Equestrian results are scattered across organisers, spreadsheets and video. A rider has no single record of how they and their horse are performing, and feedback on their position depends on a coach being there to see it.

## What we built

- **Results and rankings:** organisers' results are uploaded as CSV files and become rider, horse and club records.
- **Season championship:** points are calculated from age group, fence height and placing, with separate rules for feature classes.
- **RideForm:** a rider uploads a video and gets joint angles, a posture assessment and short written feedback.
- **Marketplace:** horse listings with photos, video and breeding details.
- **Payments:** one-off and recurring payments through PhonePe.
- **Admin panel:** clubs, events, results, riders, transactions and usage.

## How it fits together

```mermaid
flowchart LR
    M[Mobile app<br/>Flutter] --> B[Backend API<br/>Node, Express]
    R[Rider web app<br/>React] --> B
    A[Admin panel<br/>React] --> B
    B --> D[(PostgreSQL)]
    B --> P[PhonePe]
    M -->|riding video| V[RideForm service<br/>Python, Flask]
    V --> O[OpenAI API]
    V --> S[(Cloud Storage)]
    V -->|analysis result| B
```

## How RideForm works

1. **Find the body.** MediaPipe locates the rider's joints in each sampled frame. YOLOv8 detects the horse in horse videos.
2. **Pick the view.** The same video is scored as a left, right and back view, using which joints are visible.
3. **Measure.** Code calculates up to 12 posture measurements, such as forearm angle, shoulder drop and hip drop.
4. **Compare.** Each one is checked against a target range.
5. **Explain.** A language model turns the measurements into one or two plain lines per issue.

## Decisions and trade-offs

| Decision | Why | What it cost |
|---|---|---|
| Use pretrained vision models, not our own | Live sooner, with no labelled riding dataset needed | Less control over accuracy on unusual angles, tack and clothing |
| Let code measure and the language model only explain | The numbers come from geometry, so the model isn't asked to judge the video | Feedback is only as good as the measurements and target ranges |
| Keep videos for only 4 to 7 days | Keeps storage cost low | Riders can't look back at old footage |
| Accept results as CSV files | Organisers don't have to change how they work | Names need cleaning up and matching to rider accounts |

## Known limits

- RideForm has no published accuracy benchmark. The next step would be testing it against coaches' assessments of the same videos.
- Several target angles are set to exactly 0°, which is stricter than real riding. They need sensible tolerances.
- 13 subscribers in one month shows some willingness to pay. It says nothing about retention.

## Team

- **Affan Ahmed**, founder: product, system design and partnerships.
- **Sundar Anbu**, lead developer: wrote most of the code in this repository.

This repository combines several earlier ones. The commit history is complete for the web apps. The backend, mobile and video analysis code was imported as a snapshot, so its original commits aren't shown here.

## Repository guide

| Folder | What it is |
|---|---|
| [`mobile/`](mobile) | Flutter app, version 1.0.53 |
| [`backend/`](backend) | Node and Express API |
| [`video-analysis/`](video-analysis) | RideForm service |
| [`admin/`](admin) | React admin panel |
| [`rider/`](rider) | React rider web app |
| [`session-pass/`](session-pass) | React season pass page |
| [`website/`](website) | React marketing site |

**Good places to start reading:**
- [`video-analysis/app.py`](video-analysis/app.py): view scoring, measurements and feedback
- [`backend/service/points.service.js`](backend/service/points.service.js): championship scoring

<details>
<summary>Running it locally</summary>

- **backend:** copy `.env.example` to `.env`, then `npm install` and `node --env-file=.env index.js` (Node 20.6+).
- **video-analysis:** set the variables in `.env.example`, then `pip install -r requirements.txt` and `python app.py`.
- **admin, rider, session-pass, website:** `npm install`, then `npm start`.
- **mobile:** `flutter pub get`, then `flutter run`.

You need your own database, storage bucket and API keys. The live database and user data are not included.

</details>

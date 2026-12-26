<p align="center">
  <img src="docs/screenshots/hero.jpg" alt="EquiOS banner: a rider with head, back and arm lines drawn by RideForm, showing 12 degrees of body lean and a 96 degree forearm" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/users-1%2C000%2B-9F78EA?style=for-the-badge" alt="1,000+ users">
  <img src="https://img.shields.io/badge/active-500%2B-9F78EA?style=for-the-badge" alt="500+ active">
  <img src="https://img.shields.io/badge/AI%20cost-~%E2%82%B91%20per%20video-9F78EA?style=for-the-badge" alt="About 1 rupee of AI cost per video">
</p>

<h3 align="center">Film your ride. See your position. Know what to fix.</h3>

<p align="center">
EquiOS gave Indian riders AI posture feedback, competition results and season rankings in one app.<br>
Live on iOS, Android and the web until July 2026.
</p>

<p align="center">
  <a href="#rideform-a-second-pair-of-eyes">RideForm</a> ·
  <a href="#the-app">The app</a> ·
  <a href="#under-the-hood">Under the hood</a> ·
  <a href="#decisions-and-trade-offs">Trade-offs</a> ·
  <a href="#is-this-defensible">Defensibility</a> ·
  <a href="#team">Team</a>
</p>

---

## RideForm: a second pair of eyes

A rider can't see their own position, and a coach can't watch every ride. RideForm turns a phone video into measured angles and plain feedback.

| 🎥 Film | 🦴 Track | 📐 Measure | 💬 Explain |
|:---:|:---:|:---:|:---:|
| Upload a clip from your phone | MediaPipe finds the rider's joints | Up to 12 posture checks against target ranges | A language model turns the numbers into short, plain feedback |

### RideForm on real rides

RideForm doesn't stop at angles. It names the fault, traces the cause and suggests what to work on. The rider here is the founder.

<table>
<tr>
<td width="50%" align="center"><img src="docs/screenshots/rideform-jump.png" width="340" alt="RideForm breaking a jump into seven moments, with a chain of faults and coaching notes"></td>
<td width="50%" align="center"><img src="docs/screenshots/rideform-canter.png" width="340" alt="RideForm reviewing a canter with notes on leg, upper body, heel and hands"></td>
</tr>
<tr>
<td valign="top"><b>Every phase of a jump.</b> Approach, takeoff, landing and getaway each get their own note. The chain at the top traces a fault to its cause: leg too far forward, so no base of support.</td>
<td valign="top"><b>Flatwork too.</b> Position notes on the leg, upper body, heel and hands, followed by issues and exercises.</td>
</tr>
</table>

> **The hard part:** putting the skeleton on the rider. In these two screens the markers are approximate and sit away from the body. The banner shows RideForm's own pose code on the same canter: it follows the head, back and arm, but it confused the rider's leg with the horse's, so the leg isn't shown. The next step is to isolate the rider first, then fine-tune on riding footage.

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

## Why it mattered

Indian equestrian results are scattered across organisers, spreadsheets and video. EquiOS turned an organiser's CSV file into a record for every rider and horse, then scored a season championship by age group, fence height and placing. It also had a horse marketplace, PhonePe payments and an admin panel.

We focused on building the product and user base. Monetisation was limited to a short paid test.

## Under the hood

### From riding video to feedback

<p align="center">
  <img src="docs/screenshots/rideform-stack.png" width="820" alt="The RideForm stack in five steps. 1: the rider films and uploads in the EquiOS app, built in Flutter. 2: MediaPipe finds the rider's joints and the clearest view. 3: a Python posture engine runs up to 12 checks. 4: OpenAI explains each fix in plain words. 5: the video and feedback are saved to the rider's history.">
</p>

### How the whole platform connects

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

**Best places to start reading**
- [`video-analysis/app.py`](video-analysis/app.py): scores the video as a left, right and back view, then measures and explains
- [`backend/service/points.service.js`](backend/service/points.service.js): championship scoring

## Decisions and trade-offs

| Decision | Why | What it cost |
|---|---|---|
| Use pretrained vision models, not our own | Live sooner, with no labelled riding dataset needed | Less control over accuracy on unusual angles, tack and clothing |
| Let code measure and the language model only explain | The numbers come from geometry, so the model isn't asked to judge the video | Feedback is only as good as the measurements and target ranges |
| Keep videos for only 4 to 7 days | Keeps storage cost low | Riders can't look back at old footage |
| Accept results as CSV files | Organisers don't have to change how they work | Names need cleaning up and matching to rider accounts |

**What we'd fix first:** RideForm has no accuracy benchmark, so we'd test it against coaches' assessments of the same videos. Several target angles are exactly 0°, which is stricter than real riding.

## Is this defensible?

**Not on the model alone.** MediaPipe and the language model are available to anyone, and the angle rules could be copied. The advantage would have to come from data.

| Layer | Hard to copy? | Why |
|---|---|---|
| Pose model and AI feedback | No | Off the shelf |
| Rider, horse and result records | Somewhat | Takes time and organiser relationships to build |
| Riding footage labelled by coaches and linked to results | **Yes** | Few people have it, and each season adds more |

**What we had:** competition results with the rider's timestamp in the event video, so a round could be matched to its penalties and time.

**What was missing:** coach labels, and a link between a rider's posture and their results. Deleting uploaded videos after 4 to 7 days kept costs low, but it also threw away the footage that could have become the advantage. With rider consent, we'd now keep and label a small set from the start.

**What would prove it:** a model trained on that footage beating the off-the-shelf one on the rider's leg, where it struggles today.

## Team

- **Affan Ahmed**, founder: product, system design and partnerships.
- **Sundar Anbu**, lead developer: wrote most of the code in this repository.

This repository combines several earlier ones. The commit history is complete for the web apps. The backend, mobile and video analysis code was imported as a snapshot, so its original commits aren't shown here.

## Explore the code

| Folder | What it is |
|---|---|
| [`mobile/`](mobile) | Flutter app, version 1.0.53 |
| [`backend/`](backend) | Node and Express API |
| [`video-analysis/`](video-analysis) | RideForm service |
| [`admin/`](admin) | React admin panel |
| [`rider/`](rider) | React rider web app |
| [`session-pass/`](session-pass) | React season pass page |
| [`website/`](website) | React marketing site |

<details>
<summary>Running it locally</summary>

- **backend:** copy `.env.example` to `.env`, then `npm install` and `node --env-file=.env index.js` (Node 20.6+).
- **video-analysis:** set the variables in `.env.example`, then `pip install -r requirements.txt` and `python app.py`.
- **admin, rider, session-pass, website:** `npm install`, then `npm start`.
- **mobile:** `flutter pub get`, then `flutter run`.

You need your own database, storage bucket and API keys. The live database and user data are not included.

</details>

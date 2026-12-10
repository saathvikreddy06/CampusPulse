# CampusPulse · Advisor Workspace

CampusPulse is a frontend-only early-warning prototype for academic advisors. It compares study engagement with each student's personal baseline, applies the Track 02 Drift Score and 2-Signal Rule, and demonstrates a consent-based advisor check-in workflow. The seeded cohort is illustrative demo data, not institutional records.

## Run locally

```bash
npm run dev
```

Useful checks:

```bash
npm test
npm run lint
npm run build
```

The demo state is shared across routes and stored in `localStorage`. Use **Reset demo** in the top bar to restore the original 40-student scenario (3 RED, 7 YELLOW, 30 GREEN).

## Routes

- `/` — advisor dashboard, risk distribution, priority preview and activity feed.
- `/priority` — searchable and filterable 40-student priority queue with timestamp-based 48-hour SLAs.
- `/students` and `/students/:studentId` — personal baseline, four-week engagement chart, signal history, case workflow and privacy wall.
- `/simulator` — add academic signals and watch the shared score, task, queue and activity feed update.

## Scoring

| Signal type | Qualifying condition | Points |
| --- | --- | ---: |
| LMS activity | At least a 50% drop from personal baseline | 25 |
| Attendance | At least 2 missed classes/labs within 10 days | 30 |
| Assessment | Missed assignment or extension request | 25 |
| Advising/campus | Missed advisor meeting or fee/housing extension request | 20 |

Each type contributes once in the rolling 14-day window. Scores map to GREEN (0–39), YELLOW (40–64), and RED (65–100). A RED task is created only when at least two distinct types are active. The 2-Signal Rule is checked separately from the score.

The simulator uses the exact point values: LMS drop (+25), missed labs (+30), and extension request (+25) produce 80. The guide's 35 → 80 example cannot be formed from the approved increments, so the interface explains and demonstrates the valid arithmetic rather than altering the scoring weights.

Check-ins, student responses, warm referrals, and case closure are simulated. Warm referral requires an explicit consent checkbox. Clinical and counselling records are never included in the advisor-facing prototype.

## Demo flow

1. Show the dashboard and the 40-student, 3-alert summary.
2. Open a RED student's timeline to show individual baselines, signals, score breakdown and **Clinical Data Locked**.
3. In the simulator, add missed labs and an extension request to Kabir's seeded LMS drop: 25 → 55 → 80.
4. Open the generated task, mark the friendly check-in sent, and record a student response.
5. For deeper support, record consent before the simulated warm referral.
6. Complete follow-up, simulate two weeks of stabilization, and close the case.

---
design: design/calibration/pose-fix.md
module: calibration
parent: specification/calibration/calibration.md
depends-on: []
---

# pose-fix

**Design:** [design/calibration/pose-fix](../../design/calibration/pose-fix.md)

---

## Overview

A remembered pose is a snapshot of the headset and the Lighthouse trackers in
the headset's space, taken from the corrected frame. Applying it fits a rotation
about the vertical axis and a translation that put the trackers of the current
frame where the snapshot had them relative to the head, and composes that with
the correction in effect. The math is a pure function; `PoseFixController` holds
the poses and talks to `SessionStore` and `CorrectionStage`; `PoseFixPanel` shows
its snapshot and sends commands.

## Code Map

Paths are relative to `source/web/src/`.

| Type | Path | Role |
|------|------|------|
| Config | `calibration/poseFixConfig.ts` | `PoseFixConfig`, `DEFAULT_POSE_FIX_CONFIG` |
| Math | `calibration/solvePoseFix.ts` | `BodySnapshot`, `solvePoseFix` |
| Logic | `calibration/poseFixController.ts` | `PoseFixController`: remembered poses, blocking, applying |
| UI | `calibration/PoseFixPanel.tsx` | The Poses panel |
| Wiring | `app/services.ts` | The `poseFix` instance |
| Wiring | `app/routes.ts`, `app/TopTools.tsx`, `app/App.tsx` | The `#/poses` route, its button and its panel |

## Data Model

| Struct / record | Field | Type | Constraints | Description |
|-----------------|-------|------|-------------|-------------|
| `BodySnapshot` | `head` | `Pose` | `headsetFromHead` | The headset at one moment |
| `BodySnapshot` | `trackers` | `Record<string, Pose>` | `headsetFromTracker`, by device id; at least one in a remembered pose | Lighthouse trackers that were tracking, corrected |
| `RememberedPose` | `name` | `string` | Unique among the poses | Given by the user |
| `RememberedPose` | `rememberedAt` | `Date` | — | Wall-clock time |
| `RememberedPose` | `trackerCount` | `number` | ≥ 1 | Trackers in the snapshot |
| `PoseFixSolution` | `headsetFromCorrected` | `Pose` | Yaw and translation, meters | Maps the Lighthouse space as corrected now into the headset's space |
| `PoseFixSolution` | `trackerCount` | `number` | ≥ 1 | Trackers in both snapshots |
| `PoseFixSolution` | `mismatchMm` | `number` | ≥ 0 | RMS distance left after the fit, over the fitted points |
| `PoseFixSolution` | `turnDeg` | `number` | Counter-clockwise seen from above is positive | Yaw of the fix |
| `PoseFixSolution` | `movedMm` | `number` | ≥ 0 | Mean distance the fix moves the fitted trackers |
| `AppliedPoseFix` | `name`, `appliedAt`, `trackerCount`, `turnDeg`, `movedMm`, `mismatchMm` | — | — | The last fix applied under the current alignment |
| `PoseFixSnapshot` | `poses` | `readonly RememberedPose[]` | In the order first remembered | For React |
| `PoseFixSnapshot` | `blocked` | `PoseFixBlock \| null` | — | Why nothing can be remembered or applied now |
| `PoseFixSnapshot` | `applied` | `AppliedPoseFix \| null` | — | — |

`PoseFixBlock` is `'source-unavailable' | 'replay' | 'not-calibrated' |
'headset-not-tracking' | 'no-tracker'`, checked in that order. `PoseFixFailure`
is `{ reason: 'blocked' | 'unknown-pose' | 'trackers-not-tracking' }` or
`{ reason: 'mismatch', mismatchMm, limitMm }`.

## Contracts

### `solvePoseFix` — `calibration/solvePoseFix.ts`

| Direction | Signature | Description |
|-----------|-----------|-------------|
| Input | `solvePoseFix(remembered: BodySnapshot, now: BodySnapshot, leverMeters: number)` | Both snapshots in the headset's space; `leverMeters` is `orientationLeverMeters` |
| Output | `PoseFixSolution \| null` | Null when no tracker id is in both snapshots |

The solution, in two fits of one kind:

1. `nowFromRemembered`: the yaw and translation that take the remembered head to
   the head now. It says how the body moved as a whole, so a pose applies
   anywhere in the room.
2. `headsetFromCorrected`: the yaw and translation that take each tracker now to
   `nowFromRemembered ∘` its remembered pose.

A fit takes pairs of poses. The yaw is the least-squares turn in the horizontal
plane over the positions about their centroid and over three arms per device:
its local axes scaled to `leverMeters`. The arms let one device fix the turn and
weigh orientations against positions. The translation joins the centroids of the
positions. The residual is the RMS over the positions and the arm ends.

### `PoseFixController` — `calibration/poseFixController.ts`

| Member | Contract |
|--------|----------|
| `remember(name)` | Stores the snapshot of the latest frame under `name`, replacing a pose of that name. `false` when blocked or the frame has no tracking headset or tracker |
| `apply(name)` | Solves against the latest frame. Refuses with `trackers-not-tracking` when the solver returns null and with `mismatch` when `mismatchMm > maxMismatchMm`; otherwise calls `CorrectionStage.adjust(headsetFromCorrected ∘ headsetFromLighthouse)` and returns the `AppliedPoseFix` |
| `remove(name)` | Drops the pose |
| `getSnapshot`, `subscribe` | For React |

The controller reads the corrected frame from `SessionStore.frame`. Trackers are
the devices of the session with role `tracker` and tracking system `lighthouse`
whose sample is `tracking` with a pose; the headset is the device with role
`headset`. It drops the poses and the applied fix when the stage's `alignment`
count changes and when the store has no session.

`CorrectionStage.adjust` and the `alignment` count are specified in
[calibration](./calibration.md).

## UI

| Window / overlay component | State it owns | Events it handles | Notes |
|----------------------------|---------------|-------------------|-------|
| `PoseFixPanel` | The name being typed, the name error, the last failure | Remember pose, Apply, Remove | A floating panel under `#/poses`. An empty name is an error on the field. A refusal shows as a critical alert, the applied fix as a positive one; results are announced in the live region |

## Configuration

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `orientationLeverMeters` | `number` | `0.2` | Length of a device's arms in the yaw fit, meters |
| `maxMismatchMm` | `number` | `100` | A larger `mismatchMm` refuses the fix, millimeters |

Both are provisional (Q1).

## Edge Cases

- A pose is the place of the trackers relative to the head. A drift of the
  spaces and a change of the body that keeps the trackers in one shape look the
  same to the solver: both move the tracker set as a whole. `mismatchMm` only
  grows with a change of that shape. On the simulator the bottom of a squat
  reads as 144 mm of mismatch and would shift the correction by 408 mm.
- With the trackers of the remembered pose partly lost, the remaining ones are
  fitted; the fit of one tracker rests on its position and its orientation.
- A replay never has a correction, so the controller is blocked with `replay`.

## Verification

Automated tests that cover the behavior:

| Test | Path | What it proves |
|------|------|----------------|
| Solver | `source/web/src/calibration/solvePoseFix.test.ts` | A drift of the Lighthouse space is undone to within 1e-9 m and 1e-6 rad wherever the body stands and faces, with a nod of the head, with one tracker and with a tracker missing; another pose gives a mismatch above 100 mm; no common tracker gives null |
| Controller on the simulator | `source/web/src/calibration/poseFixController.test.ts` | After a headset jump of 12° and 250 mm a standing pose brings the correction within 0.5° and 10 mm of the simulator's true misalignment, also with the waist tracker lost; a squat is refused and the correction kept; blocking; replacing and removing poses; poses dropped with a new alignment and a new source |
| Stage | `source/web/src/calibration/correctionStage.test.ts` | `adjust` replaces the correction and keeps `alignment`; `apply` and `clear` raise it |
| Reset of measurements | `source/web/src/calibration/resetMeasurementsOnCorrectionChange.test.ts` | `adjust` keeps the reference and the skeleton fit |

Manual scenarios in a live session:

| Scenario | Hardware | Steps | Expected |
|----------|----------|-------|----------|
| Standing pose after a recenter | Quest 3 through Virtual Desktop, two base stations, three Vive trackers worn, one more joined to a controller as the measured pair | 1. Calibrate and set the pair reference. 2. Stand straight, remember "Standing". 3. Recenter the headset; note the pair figures. 4. Stand the same way, apply "Standing"; note the figures | The figures return near their value before the recenter; the offset in mm and degrees before and after, the distance from the calibration spot and the time since the calibration are recorded |
| Sitting and lying poses | The same | The same with a pose remembered sitting and one lying | The same; the spread over ten repeats of each pose answers design Q2 |
| Wrong pose | The same | Apply "Standing" while sitting | Refused with the mismatch and the limit; the figures do not change |

## Implementation Notes

- The fix is composed in the corrected space: `headsetFromLighthouse' =
  headsetFromCorrected ∘ headsetFromLighthouse`, both yaw and translation, so the
  correction stays a yaw and a translation.
- A snapshot is one frame; poses are not averaged over time.

## Open Items

| ID | Question | Why it matters | Proposed default | Answer |
|----|----------|----------------|------------------|--------|
| Q1 | Which `orientationLeverMeters` and `maxMismatchMm` fit real poses? | The lever trades the noise of tracker orientations on their straps against the noise of positions; the limit must pass a repeated pose and refuse another one | Take both from the recordings of design Q2 | — |
| Q2 | Does the yaw of the body come from the head alone, or also from the controllers? | The head turns freely on the neck (design E1); hands in a repeated place would add two points on the headset side | The head alone | — |

---
module: calibration
parent: design/calibration/calibration.md
depends-on: [design/calibration/initial-calibration.md]
code-anchor: source/web/src/calibration/
---

# Pose Fix

[Spec](../../specification/calibration/pose-fix.md)

---

## Goal

When the spaces have drifted apart during a session, the user restores the
alignment in seconds, without taking a tracker off and without repeating the
calibration: they take a body pose the product remembered while the spaces were
aligned, and press its button.

---

## Preconditions

| Requirement | Detail |
|-------------|--------|
| Calibration | The product's own correction is in effect ([initial calibration](./initial-calibration.md)) |
| Devices | The headset and at least one Lighthouse tracker worn on the body are tracked |
| Hardware | The first supported configuration: Quest 3 / 3S streamed with Virtual Desktop, base stations, Vive trackers on the body, no tracker on the headset |

---

## User Flow

1. Right after the calibration, with the trackers worn where they are used, the
   user takes a pose they can repeat: standing straight, sitting on their chair,
   lying on their bed.
2. The user names the pose and remembers it. They repeat this for every pose
   they want.
3. Later the trackers are visibly off. The user takes one of the remembered
   poses, looking the same way as when it was remembered, and applies it.
4. The trackers are back where the pose had them, and the product shows how much
   the correction changed.

---

## Behavior

### Remembering a Pose

- **R1** — The user gives a pose a name and remembers it. The product stores
  where the headset is and where every Lighthouse tracker that is tracking at
  that moment is.
- **R2** — A pose can be remembered only while a correction of the product is in
  effect and the headset and at least one Lighthouse tracker are tracking.
- **R3** — Any number of poses can be remembered. A pose remembered under a name
  that exists replaces the earlier one. The user can remove a pose.
- **R4** — The remembered poses belong to the alignment they were remembered
  under. A new calibration result, removing the calibration and a new data source
  drop them. Nothing is kept between launches.

### Applying a Pose

- **R5** — The user applies a remembered pose. At once the product replaces the
  correction so that the trackers are where the pose had them relative to the
  headset.
- **R6** — The body may stand anywhere in the room and face any direction: a pose
  is the place of the trackers relative to the head, not a place in the room.
- **R7** — The correction changes by a rotation about the vertical axis and a
  translation, and moves every device tracked by Lighthouse
  ([calibration](./calibration.md) R2).
- **R8** — Only the trackers that were tracking when the pose was remembered and
  are tracking now take part. When none of them is tracking, nothing is applied.
- **R9** — When the body is farther from the remembered pose than the limit, the
  pose is not applied, the correction stays as it was, and the user sees the
  distance and the limit.
- **R10** — After a pose is applied the user sees how far the correction turned,
  how far it moved the trackers, and how far the body was from the remembered
  pose.

### Interaction with Other Features

- Initial calibration — a pose fix restores the alignment the calibration made;
  it does not replace the calibration and is no more accurate than it
  ([initial-calibration](./initial-calibration.md)).
- Desynchronization figures and skeleton — a pose fix keeps the reference of the
  figures and the skeleton fit, so the figures show what the fix achieved
  ([desync-figures](../scene/desync-figures.md), [skeleton](../scene/skeleton.md)).
- Recording and replay — a replay cannot be corrected, so poses are neither
  remembered nor applied in it. A recording does not store the remembered poses
  ([recording-replay](../scene/recording-replay.md)).
- Where the correction applies — a pose fix changes the same correction as the
  calibration, so it reaches SteamVR and the games when the calibration does
  ([calibration](./calibration.md), Current State).

---

## Parameters

| Parameter | Value | Where it is set |
|-----------|-------|-----------------|
| Limit of the distance between the body and the remembered pose | 100 mm, provisional (Q2) | Config |

---

## States and Feedback

| State | What the user sees |
|-------|--------------------|
| Not available | Why: no data source, a replay, no calibration, the headset not tracking, or no Lighthouse tracker tracking. Remembering and applying are disabled |
| No pose remembered | A hint to take a pose and remember it |
| Poses remembered | A list: the name, the time it was remembered and the number of trackers, with Apply and Remove |
| Applied | The name and the time, the turn in degrees, the distance the trackers moved and the distance of the body from the remembered pose, in millimeters |
| Refused | The distance of the body from the remembered pose and the limit, or that none of the pose's trackers is tracking |

---

## Edge Cases

- **E1** — The head is turned differently than when the pose was remembered. The
  correction is turned wrongly by the same angle about the head; the error of a
  tracker grows with its distance from the head, 5° giving about 17 cm at 2 m.
- **E2** — The pose is not repeated exactly. The difference becomes an error of
  the correction. A change that moves the head but keeps the trackers in the same
  shape, such as crouching a little, is not caught by the limit of R9.
- **E3** — A tracker has slipped on its strap or was put on again since the pose
  was remembered. Its new place on the body becomes an error of the correction.
- **E4** — A tracker that is not worn, lying in the room, is tracking when a pose
  is remembered. It takes part, and the pose repeats only where it was remembered.
- **E5** — An occluded tracker reports a wrong pose as tracked
  ([Space Alignment Research](../../research/space-alignment.md), Lighthouse
  Side). A pose applied at that moment gives a wrong correction; lying down
  occludes trackers more often.
- **E6** — The controls are in the desktop window, out of reach while the user
  holds a pose in the headset; see Q1.

---

## Acceptance Criteria

Verifiable in a live session with the hardware named in Preconditions:

- **AC1** — After a calibration the user remembers a standing pose, recenters the
  headset so that the trackers are off, stands the same way and applies the pose.
  The trackers are back on the body. The offset between the physical and the
  virtual position of a tracker is stated in millimeters before and after,
  together with the distance from the calibration spot and the time since the
  calibration.
- **AC2** — The same holds for a pose remembered sitting and for one remembered
  lying.
- **AC3** — Applying the standing pose while sitting is refused, and the trackers
  stay where they were.
- **AC4** — After a new calibration the list of poses is empty.

---

## Open Items

| ID | Question | Why it matters | Proposed default | Answer |
|----|----------|----------------|------------------|--------|
| Q1 | How does the user remember and apply a pose while wearing the headset and holding the pose? | The desktop window is out of reach; the same question is open for the calibration ([initial-calibration](./initial-calibration.md) Q2) | — | — |
| Q2 | How repeatable are a standing, a sitting and a lying pose, and which limit separates a repeated pose from another one? | Decides the accuracy the fix can reach and the value of the limit | Measure on recordings with a joined pair; 100 mm until then | — |
| Q3 | Does a pose fix correct the turn, or only the translation? | The turn is taken from the direction of the head, which the neck changes freely (E1); a recenter of the headset changes the turn, creep hardly does | Turn and translation; settle by the measurement of Q2 | — |
| Q4 | Which trackers take part: every Lighthouse tracker that is tracking, or only those worn on the body? | A tracker lying in the room spoils the pose (E4); the product knows the body part of a tracker only when its role is set in SteamVR | Every tracker that is tracking | — |
| Q5 | Does the vertical part of the fix need its own limit? | Both spaces share the floor and gravity, so a large vertical shift is more likely a changed pose than drift (E2) | Fit the full translation | — |
| Q6 | Are remembered poses kept between launches? | Trackers are strapped on slightly differently each time; the calibration itself is not kept ([calibration](./calibration.md) Q4) | Not kept | — |

---

## Related Documents

- [Specification](../../specification/calibration/pose-fix.md) — solver, controller and panel
- [Calibration](./calibration.md) — shared rules and open items
- [Initial Calibration](./initial-calibration.md) — the alignment a pose fix restores
- [Skeleton](../scene/skeleton.md) — the body as the link between the two tracking systems
- [Space Alignment Research](../../research/space-alignment.md) — candidate methods for the alignment during a session

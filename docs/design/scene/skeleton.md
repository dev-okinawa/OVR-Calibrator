---
module: scene
parent: design/scene/scene.md
depends-on: []
code-anchor: source/web/src/skeleton
---

# Skeleton

---

## Goal

The user sees a body skeleton in the scene, driven by the headset, the
controllers and the worn trackers. The headset and controllers are tracked by one
system and the trackers by the other, and one body connects them: where the
skeleton cannot follow both, the trackers have moved away from the headset's
space. The skeleton makes the misalignment visible without any device pair joined
together, so the user can check a calibration or a pose fix. Its own calibration
takes the body proportions and where each tracker sits on its body part from a
standing pose.

---

## Preconditions

| Requirement | Detail |
|-------------|--------|
| Live scene | The [live scene](./live-scene.md) shows the headset, both controllers and the worn trackers |
| Trackers | Trackers are worn on the body and the scene knows which body part each is on |
| Body proportions | The skeleton's bone lengths match the user |

---

## Behavior

### Skeleton

- **R1** — The scene shows a humanoid skeleton with bones: head, spine, arms and
  legs, as in an avatar rig.
- **R2** — The head bone follows the headset. The hand bones follow the
  controllers.
- **R3** — A bone with a tracker on its body part follows that tracker.
- **R4** — The remaining bones are placed by inverse kinematics from the bones
  that follow devices.
- **R5** — The user can turn the skeleton on and off.
- **R6** — Before the skeleton is calibrated, it is shown with a default height:
  the head and the hands follow the headset and the controllers, the rest is
  placed by inverse kinematics, and the trackers drive no bone, since where each
  sits on the body is not known yet. No strain is shown before calibration.

### Calibration

- **R10** — The user calibrates the skeleton with a button in the interface,
  standing straight while the spaces are aligned.
- **R11** — The user calibrates the skeleton from inside the headset, without the
  monitor: standing in a T-pose, both arms stretched out to the sides at shoulder
  height, they press the triggers of both controllers together, twice in a row.
- **R12** — Two presses of both triggers outside a T-pose change nothing. The
  T-pose is what tells the gesture from triggers pressed in a game.
- **R13** — The interface shows what the last gesture did: it calibrated the
  skeleton, or it was refused because the body was not in a T-pose.

### Strain

- **R7** — Where the skeleton cannot follow all its devices at once — a tracker
  farther from the head than the body allows, a leg longer than its bones, a foot
  below the floor — the affected bones are marked, and a strain figure shows by
  how much.
- **R8** — Strain is shown as a current number and as a graph over the session so
  far.
- **R9** — While a device the skeleton follows is marked "tracking lost" or
  "disconnected", its bone is placed by inverse kinematics and takes no part in
  the strain figure.

### Interaction with Other Features

- The [desynchronization figures](./desync-figures.md) measure how far the spaces
  are apart exactly but need a joined device pair. Strain is coarse and needs
  none, so it is the check of a calibration or a pose fix when no pair is joined.

---

## Edge Cases

- **E1** — Crouching, bending, sitting and lying change the shape of the body
  without any drift. Strain from the pose itself must not be read as drift.
- **E2** — A controller out of the headset cameras' view gives a degraded hand
  pose; the arm then follows a wrong hand.
- **E3** — A tracker that slips on its strap moves relative to its bone and
  produces strain that is not drift.
- **E4** — A game uses the triggers, so the user can press both twice while
  playing. With the arms anywhere but in a T-pose nothing happens; a T-pose with
  two presses made in a game calibrates the skeleton again.
- **E5** — While the headset or a controller is not tracking, the gesture is not
  taken: the T-pose cannot be checked.

---

## Acceptance Criteria

Verifiable in a live session with the hardware named in Preconditions:

- **AC1** — The skeleton moves with the user: head, hands and every tracked body
  part match the user's own pose.
- **AC2** — With the spaces aligned, standing and walking keep strain near zero.
- **AC3** — After the headset is recentered away from its place, strain rises and
  the affected bones are marked.
- **AC4** — Standing in a T-pose with a game running, two presses of both
  triggers calibrate the skeleton: the interface shows the user's height and
  "Calibrated by the triggers".
- **AC5** — Two presses of both triggers with the arms down leave the skeleton as
  it was, and the interface says the body was not in a T-pose.

---

## Open Items

| ID | Question | Why it matters | Proposed default | Answer |
|----|----------|----------------|------------------|--------|
| Q1 | Which trackers are worn, and on which body parts? | Decides which bones follow a tracker and what strain can be measured | Waist and both feet | — |
| Q2 | Where do the bone lengths come from: an entered height, or a pose the user holds at the moment the spaces are aligned? | Wrong lengths produce constant strain | A pose held at the reference moment, which also fixes where each tracker sits on its bone | — |
| Q4 | Which amount of strain counts as drift rather than ordinary body motion? | Decides when the user is told the spaces have drifted | — ; to be taken from measurements in live sessions | — |
| Q5 | Does SteamVR report the triggers to the product while a game has the input focus, and which limits fit a real T-pose and a real double press? | Without the triggers the gesture does not exist in a game; wrong limits refuse a real T-pose or accept a pose from a game | The values of `skeletonGestureConfig.ts`, taken from the simulator | — |
| Q6 | How does the user in the headset learn that the gesture calibrated the skeleton or was refused? | The result is shown only in the interface on the monitor | A haptic pulse of the controllers | — |

---

## Related Documents

- [Scene](./scene.md) — shared rules and open items
- [Space Alignment Research](../../research/space-alignment.md) — the skeleton fit
  among the methods other tools use

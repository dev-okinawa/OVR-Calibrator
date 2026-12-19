# OVR Calibrator: Product Design Document

**Type:** VR utility
**Platforms:** First supported configuration — Quest 3 / 3S streamed with Virtual Desktop into SteamVR, SteamVR 2.0 base stations, Quest controllers in the hands, Vive trackers on the body or on objects

---

## Overview

### Concept in One Sentence

A utility that aligns the Lighthouse tracking space with the tracking space of a
headset that does not use Lighthouse: it calibrates the two spaces, calibrates the
body skeleton, and applies offsets that restore the alignment on a button.

### Problem

A user combines a non-Lighthouse headset (Quest, Pico or another inside-out
headset) with Lighthouse devices such as Vive trackers. The two tracking systems
have separate coordinate spaces, so the user calibrates them against each other
with a tool such as OpenVR Space Calibrator.

The calibration does not hold. Some time into the session the spaces drift apart:
the virtual position of the trackers no longer matches their physical position,
and the user has to stop and recalibrate by hand.

### Goal

The product does three things, using only the devices of the first supported
configuration:

1. the **initial calibration** of the two tracking spaces;
2. the **skeleton calibration**: the body proportions and where each tracker sits
   on its body part, taken from a standing pose ([skeleton](./scene/skeleton.md));
3. **applying offsets**: the **pose fix** restores the alignment from a remembered
   body pose by a button ([pose fix](./calibration/pose-fix.md)).

Everything else the product shows — the 3D scene, the simulator, the
desynchronization figures of a device pair, the graphs and the skeleton strain —
exists to do and to check these three things. The product does not align the
spaces by itself during a session; when they drift apart, the user applies a pose
fix or recalibrates. The drift causes and the methods other tools use are in
[Space Alignment Research](../research/space-alignment.md).

---

## Core Workflows

### Initial Calibration

The same procedure as in OpenVR Space Calibrator:

1. The user joins a Quest controller and a Vive tracker together.
2. The user waves the joined pair; the product computes the alignment of the two
   spaces from the motion.
3. The user detaches the tracker and puts it where it is used.

Requirements: [initial calibration](./calibration/initial-calibration.md).

### Session

After the initial calibration nothing is rigidly attached across the two tracking
systems, and the product does not align the spaces by itself. When the spaces have
drifted apart, the user takes a body pose the product remembered right after the
calibration and applies it with a button; the trackers return to where the pose
had them. Requirements: [pose fix](./calibration/pose-fix.md). The user can also
calibrate again.

### Calibration and Offsets in One Product

The product does the initial calibration and applies the offsets itself. Two
tools that change device poses in SteamVR conflict with each other, so the
product does not rely on another tool for calibration once it changes poses
itself.

Until the product changes poses, it only observes: the user calibrates in OpenVR
Space Calibrator and the scene shows and measures the result.

---

## Modules

| Module | Description | Index |
|--------|-------------|-------|
| `calibration` | The initial calibration of the two tracking spaces and the pose fix that restores the alignment during a session | [calibration/](./calibration/calibration.md) |
| `scene` | 3D view of every tracked device in both tracking spaces, with desynchronization figures, the skeleton and its calibration | [scene/](./scene/scene.md) |

---

## Interface and UX

### Key Screens

| Screen | Purpose | Main elements |
|--------|---------|---------------|
| **3D scene** | Show where the two tracking systems place every device, and whether they agree | Headset, controllers, trackers, base stations, play-area bounds and floor, motion trails, body skeleton, desynchronization figures |

The 3D scene is part of the product, not a development aid. It is available in a
desktop window on the PC and inside the headset; the desktop window comes first.
Its requirements are in the [scene module](./scene/scene.md).

---

## Technical Constraints

- No Lighthouse tracker is available for mounting on the headset. Alignment
  methods that need one are excluded.

---

## Risks and Open Items

| ID | Question or risk | Why it matters | Proposed default | Answer |
|----|------------------|----------------|------------------|--------|
| Q1 | Which headset, streaming software (Virtual Desktop, Steam Link, ALVR) and base station version (1.0 or 2.0) must be supported first? | Decides which setup the calibration, the skeleton calibration and the pose fix are built and tested for; the streaming software and the base station version affect what the runtime reports | — | Quest 3 / 3S, Virtual Desktop, base stations 2.0; Quest controllers in the hands plus Vive trackers |
| Q2 | Has continuous calibration with a tracker mounted on the headset been tried, and what is unsatisfactory about it? | It already solves the stated problem; the answer defines how this product must differ | — | Not tried: there is no spare tracker to mount on the headset |
| Q4 | Is extra hardware on the headset acceptable? | Excludes or allows the head-mounted tracker method | No extra hardware on the head | No: there is no spare tracker |

---

## Related Documents

- [Space Alignment Research](../research/space-alignment.md) — prior art, drift causes, methods other tools use
- [ADR 0005](../architecture/decisions/0005-product-scope.md) — the product scope

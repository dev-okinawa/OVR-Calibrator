---
adr: 0005
title: Product scope
date: 2026-12-19
superseded-by: —
---

# 0005 — Product scope

## Context

The product was started to keep the Lighthouse space and the headset's space
aligned automatically for a whole session. On the way to that it grew a 3D scene,
a recorder with replay for studying drift, drift figures, a skeleton, the
initial calibration and the pose fix. The automatic method was never chosen.

With the pose fix the user restores the alignment in one press, which is faster
than recalibrating and covers what the automatic alignment was meant to cover.
The user decided to narrow the product to what it does for them now.

## Decision

- The product does three things: the initial calibration of the two tracking
  spaces, the skeleton calibration, and applying offsets (the pose fix).
- Automatic alignment during a session is not a goal. When the spaces drift
  apart, the user applies a pose fix or recalibrates.
- Recording and replay are removed: the recorder, the recording file format,
  the replay source, the Record and Open recording buttons, the replay bar and
  the annotations kept in recordings.
- The 3D scene, the simulator, the desynchronization figures, the graphs and the
  skeleton strain stay, because they are how a calibration and a pose fix are
  done and checked.

This replaces the goal stated in ADR 0001 and the parts of ADR 0004 about the
recording file prefix, the recording format name and reading files written
under the former product name.

## Alternatives Considered

| Option | Why rejected |
|--------|--------------|
| Keep automatic alignment as a planned goal | No method was chosen, and the pose fix already answers the need with one press |
| Keep recording for measuring drift | Its purpose was choosing the automatic method; without that goal it is code to maintain with no user |
| Remove the figures, graphs and strain too | They give the numbers that show whether a calibration or a pose fix worked |

## Affected Systems

| System | Impact |
|--------|--------|
| Interface | No Record and Open recording buttons, no replay bar, no replay source; the source is SteamVR or the simulator |
| `source/web/src/recording/`, `source/web/src/sources/replay/` | Deleted |
| Figures, skeleton, calibration, pose fix | No replay state and no handling of time going backwards |
| Documentation | The goal is the three-part scope; the recording design page is deleted |

## Consequences

**Positive:**

- Less code and a product that says what it does.

**Negative / trade-offs:**

- A session cannot be captured and looked at later; drift is measured only live.
- Files recorded by earlier versions cannot be opened.
- The research on automatic alignment methods stays as background and is not
  acted on.

## References

- [Architecture index](../architecture.md)
- [ADR 0001](./0001-web-interface-node-core.md)
- [ADR 0004](./0004-product-name-ovr-calibrator.md)
- [Product design](../../design/design.md)

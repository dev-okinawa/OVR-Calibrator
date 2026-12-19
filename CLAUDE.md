# OVR Calibrator

A VR utility in the spirit of OpenVR Space Calibrator. It aligns the Lighthouse
tracking space with the tracking space of a headset that does not use Lighthouse
(Quest, Pico and other inside-out headsets), so that Lighthouse devices such as
Vive trackers appear in VR where they physically are.

## Problem

A one-time calibration does not hold. During a session the two tracking spaces
drift apart, the virtual position of the trackers stops matching their physical
position, and recalibrating by hand is slow.

## Goal

The product does three things (ADR 0005):

1. the initial calibration of the two tracking spaces, by the same procedure as
   OpenVR Space Calibrator;
2. the skeleton calibration: body proportions and where each tracker sits;
3. applying offsets: the pose fix restores the alignment from a remembered body
   pose by a button.

Everything else it shows — the 3D scene, the simulator, drift figures, graphs,
skeleton strain — exists to do and to check these. Automatic alignment during a
session, recording and replay are not part of the product.

Two tools that change device poses in SteamVR conflict, so the product is meant
to replace the calibration tool. Until the product changes poses in SteamVR, the
user calibrates in OpenVR Space Calibrator and the product only observes.

## State

The stack is chosen (ADR 0001): a web interface, a Node core, a native driver
later. The 3D scene in `source/web/` works on live SteamVR data through the core
in `source/core/` (run on a Quest 3 through Virtual Desktop) and on a simulated
data source. The initial calibration, the pose fix and the skeleton calibration
run in the interface; the skeleton can also be calibrated from the headset by a
T-pose and two presses of both triggers. The correction applies only to what the
interface shows and measures: changing poses in SteamVR needs the driver, which
is not started.

## Where to Look

- `docs/design/design.md` — concept, problem, goal and open product questions.
- `docs/design/calibration/calibration.md` — requirements and open questions of
  the product's own calibration.
- `docs/research/space-alignment.md` — prior art and drift causes; background.
- `docs/architecture/architecture.md` — components, data flow, conventions.
- `docs/specification/scene/scene.md` — code map and contracts of the interface.
- `source/` — all product code; commands are in `.claude/rules/toolchain.md`.
- `ui/` — the design workspace: the design kit, its Storybook and the UI
  contracts. The interface is designed there before it is implemented
  (`.claude/rules/workflow.md`, Interface Design First).

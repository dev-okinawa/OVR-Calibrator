---
layer: specification
module: scene
cross-link: design/scene/scene.md
---

# Specification — Scene

The web application in `source/web/`: structure, shared data model and the
contracts every part of the scene is built against.

**Layer:** `specification`

**Cross-link:** [design/scene](../../design/scene/scene.md)

---

## Children

| Child | Kind | Description | Doc |
|-------|------|-------------|-----|
| `live-scene` | leaf | The core, its WebSocket protocol and the live source | [live-scene](./live-scene.md) |

---

## Shared Rules and Current State

### Stack

Vite, TypeScript in strict mode, React for the application shell and panels,
three.js for the 3D scene, Vitest for tests. Decided in
[ADR 0001](../../architecture/decisions/0001-web-interface-node-core.md).

The interface is built from the Lit design kit `@ovr-calibrator/ui`, used as web
components inside React ([ADR 0002](../../architecture/decisions/0002-design-kit-web-components.md)).
The kit is vendored as a tarball in `source/vendor/`. `lit` and the IBM Plex Sans
and Mono fonts (`@fontsource/*`) come with it. The vendored kit is version 0.1.0;
its source is not in the repository, and the design workspace `ui/` holds no kit
yet.

### Code Map

All paths are under `source/web/src/`.

| Folder | Layer | Role |
|--------|-------|------|
| `domain/` | Types | Data types shared by everything: poses, devices, frames, sessions. No logic |
| `math/` | Math | Pure functions on vectors, quaternions and poses |
| `sources/` | Adapters | `PoseSource` and its implementations: `live/` (the core's WebSocket, see [live scene](./live-scene.md)) and `simulator/` (with its Settings tab) |
| `state/` | Application logic | `SessionStore`, the one place the active source feeds into |
| `calibration/` | Math, application logic, UI | The product's own calibration, the pose fix and the correction stage; see the [calibration specification](../calibration/calibration.md) |
| `figures/` | Math, UI | Desynchronization figures of a device pair, their pair choice and the Graphs panel (the kit's time chart) |
| `skeleton/` | Math, application logic, UI | Skeleton model, inverse kinematics, the skeleton calibration (`calibration.ts`), the trigger gesture that starts it from the headset (`skeletonGesture.ts`, `isTPose.ts`, `doublePressDetector.ts`, `skeletonGestureConfig.ts`), strain, its panel and its scene layer |
| `scene/` | UI | The three.js view: CSS2D `ui-device-mark` marks without text labels, a floor grid that fades with distance from the camera target, play-area pads and corner brackets, motion trails, height lines to the floor, a camera glide on Reset view; `SceneLayer`; `deviceView.ts`, the one presentation of a device (mark shape and code, short name, tooltip) that the scene, the dock and the panels share |
| `kit/` | UI | `kit.ts` registers the kit's elements and loads its fonts, once, before the first render; `jsx.d.ts` types the elements for JSX |
| `app/` | UI | The Stage shell, see Interface below: status chip, top tools, device dock, hash routes, panels, dialogs; the services |
| `styles/` | UI | `tokens.css` imports the kit's tokens and adds page-wide rules |

`math/`, and the math files of `figures/` and `skeleton/`, import nothing from
React, three.js or the DOM, so they run in tests and can move to the core.

### Data Model

Defined in `domain/types.ts`.

| Type | Meaning |
|------|---------|
| `Vec3` | `[x, y, z]` in meters |
| `Quat` | Unit quaternion `[x, y, z, w]` |
| `Pose` | A rigid transform `aFromB`: `position` and `rotation` |
| `DeviceInfo` | What stays fixed for a device: `id`, `role`, `trackingSystem`, `name`, `serial`, optional `bodyPart` |
| `DeviceSample` | One device at one moment: `id`, `state`, `pose` (`worldFromDevice`, last known when not tracking, null when never tracked), and `triggerPressed`, present and `true` while the trigger of a controller is pressed |
| `DeviceState` | `tracking`, `tracking-lost`, `disconnected` |
| `TrackingSystem` | `headset` or `lighthouse` |
| `PlayArea` | Bounds polygon on the floor with its tracking system |
| `SessionInfo` | `devices`, `playAreas`, `floorHeight` |
| `Frame` | `time` in seconds since the session started, and one `DeviceSample` per device of the session |

Coordinates are right-handed, +Y up, -Z forward, in meters.

### Contracts

#### `PoseSource` — `sources/source.ts`

| Member | Contract |
|--------|----------|
| `kind` | `simulated` or `live`; shown in the interface at all times |
| `start(listener)` | Begins producing data; called once |
| `stop()` | Stops; no listener call happens after it returns |
| `listener.onStatus` | `connecting`, `running` or `unavailable` with a message |
| `listener.onSession` | Called before the first frame and again whenever a device joins or leaves or a play area changes |
| `listener.onFrame` | Called for every frame in time order; each frame matches the most recent session |
| `listener.onOriginChange?` | Optional. `{ time, trackingSystem }`: the origin of one tracking system moved (a headset recenter); poses before and after are in different spaces. A source that cannot know it never calls it |

#### `SessionStore` — `state/sessionStore.ts`

| Member | Contract |
|--------|----------|
| `attach(source)` | Stops the previous source, clears the session, starts the new one. The application does not call it directly: `attachSource` (`app/services.ts`) calls `store.attach(stage.wrap(source))`, so every source passes the correction stage |
| `detach()` | Stops the source and clears the session and the frame |
| `getSnapshot`, `subscribe` | The slowly changing state for React: source kind, status, session, state of each device |
| `onStatus` | A status of `connecting` or `unavailable` clears the session and the frame, so no stale pose is drawn or measured |
| `frame` | The most recent frame, or null |
| `subscribeFrames(listener)` | Called for every frame with the frame and its session; frames never pass through React state |

#### `SceneLayer` — `scene/layer.ts`

Something drawn into the 3D scene on top of the devices. The scene view owns the
renderer and the camera and calls `attach(scene)` once,
`update(frame, session, camera)` on every animation frame that draws a frame,
after the camera has moved for it, `setVisible`, and `detach()`.

#### `SceneView` — `scene/SceneView.tsx`

A React component that fills its parent and owns a `SceneController`, which owns
the renderer, camera, controls and everything drawn. Frames are read from the
store on the animation frame, never through React state.

| Prop | Contract |
|------|----------|
| `store` | The `SessionStore` to draw; a new store rebuilds the view |
| `options` | `SceneOptions`, below |
| `layers` | Optional `SceneLayer`s; added when they appear in the list, detached when they leave it |
| `highlightDeviceIds` | Optional; devices whose marks are emphasized (the declared pair, the selected device, the calibration pair) |
| `resetViewSignal` | Optional; changing the number returns the camera to the default view (a short glide, at once with reduced motion) |
| `onDeviceClick` | Optional; called with the id of the mark that is clicked, not dragged over |

`SceneOptions` — `scene/sceneOptions.ts`:

| Field | Meaning |
|-------|---------|
| `showTrails` | Motion trails of moving devices |
| `trailSeconds` | How much history a trail keeps, seconds |
| `showPlayAreas` | Play-area pads and brackets |
| `showHeightLines` | A hairline from every device to the floor, ending in a small ring |

#### `SkeletonGesture` — `skeleton/skeletonGesture.ts`

Calibrates the skeleton from the headset ([skeleton](../../design/scene/skeleton.md),
R11 to R13). It reads every frame of the `SessionStore` and is created after the
`SkeletonStrain` of the same store, whose `latest.devices` it uses.

| Step | Rule |
|------|------|
| Press | Both triggers are down: a sample with `triggerPressed` of the device whose `bodyPart` is `left-hand`, and one of `right-hand`. A controller that is not tracking counts as not pressed |
| Double press | `createDoublePressDetector`: the second press starts from `minPressGapSeconds` to `maxPressGapSeconds` after the first. A shorter gap is a bounce of the first press; a longer one, or time starting again, makes the press a first one. After a double press two more presses are needed |
| T-pose | `isTPose` on the headset and both controllers: each hand at least `minHandReachMeters` from the head horizontally, its height within `handHeightToleranceMeters` of `shoulderBelowHeadMeters` below the headset, and the two arms at least `minArmSpreadDeg` apart seen from above. False when the head or a hand is not tracking |
| Result | In a T-pose `SkeletonStrain.calibrate()` runs and `getSnapshot().last` is `{ outcome: 'calibrated', time }`; otherwise the skeleton is untouched and the outcome is `not-t-pose`. `last` is null until the first double press and again when the store loses its session |

`SkeletonGestureConfig` — `skeleton/skeletonGestureConfig.ts`; the values are
provisional (design open item Q5):

| Field | Default | Meaning |
|-------|---------|---------|
| `minPressGapSeconds` | 0.1 | Least time between the starts of the two presses |
| `maxPressGapSeconds` | 1 | Most time between the starts of the two presses |
| `minHandReachMeters` | 0.5 | Least horizontal distance of a hand from the head |
| `shoulderBelowHeadMeters` | 0.25 | Where the hands are expected below the headset |
| `handHeightToleranceMeters` | 0.25 | How far a hand may be above or below that height |
| `minArmSpreadDeg` | 150 | Least angle between the arms seen from above |

The Skeleton tab of the Measurements panel shows the result: "Calibrated by the
triggers." or that both triggers were pressed twice outside a T-pose. The
simulator has the motion "Stand in a T-pose" and the button "Press both triggers
twice" (`doublePressTriggers`: two presses of both controllers, at the times of
`TRIGGER_PRESSES` in `sources/simulator/model.ts`).

Tests: `skeleton/isTPose.test.ts`, `skeleton/doublePressDetector.test.ts`, and
`skeleton/skeletonGesture.test.ts`, which runs the gesture on the simulator.

Manual scenario in a live session, pending:

```text
Hardware: Quest 3 through Virtual Desktop, both controllers, trackers on the waist and the feet, two base stations
Start state: the product calibrated, a VR game running and in focus, the Measurements panel open on the Skeleton tab
Steps: 1. Stand in a T-pose and press both triggers twice within a second.
       2. Lower the arms and press both triggers twice.
       3. Play for a few minutes, using the triggers as the game asks.
Expected: step 1 shows "Calibrated by the triggers" and the user's height; step 2 says the body was not in a T-pose and changes nothing; step 3 does not calibrate
Measure: the shown height against the user's height, in cm; the number of calibrations and refusals during step 3
Watch log for: errors in the browser console; no reaction at all in step 1 means the triggers do not reach the product
```

### Interface

`app/App.tsx` lays the interface out in the kit's `ui-stage`: the 3D scene fills
the stage and the controls float over it in named regions.

| Region | Content |
|--------|---------|
| Top left | The product plate (`ProductPlate`) and the status chip (`StatusChip`): the calibration, the drift of the declared pair and the data source; each part opens its panel |
| Top right | `TopTools`: the view toggles (trails, bounds, skeleton, height lines), then Poses, Measurements, Graphs and Settings |
| Panel | One floating panel at a time: Calibration, Poses, Measurements or Settings |
| Wide panel | Graphs |
| Bottom | The device dock (`DeviceDock`): a tile per device and the Calibrate action |
| Over the scene | Plates for connecting, no data and no devices (`ScenePlates`) |

The open panel is part of the address (`app/routes.ts`): `#/scene` is the scene
alone, and `#/calibration`, `#/poses`, `#/measurements`, `#/graphs` and `#/settings` open
the panel of that name; an unknown hash is `#/scene`. Dialogs (leaving a running
calibration, removing the calibration) are modal, and a polite live region
announces results.

States, texts, focus order and the behavior of each panel are defined by the
designer's UI contracts in the design workspace, `ui/docs/ui/`
([ADR 0006](../../architecture/decisions/0006-design-workspace-in-the-repository.md));
they are not copied here. The panels of the interface follow the scene and
calibration contracts of kit 0.1.0, which are not in the repository: for these
panels the code is the record until they are designed in `ui/`.

### Current State (as built)

Implemented and run on live data and on the simulator: the live source, the
default on launch, which takes devices and poses from SteamVR through the core
([live scene](./live-scene.md)), run on a Quest 3 through Virtual Desktop; Settings switches
between SteamVR and the simulator; the interface on the designer's Stage layout; the 3D view with `ui-device-mark` marks by role, tracking
system and state, trails, play areas, height lines, a fading floor grid and camera;
the simulator with motion presets, trigger presses, drift, jumps, tracking loss, disconnects and a
tracker joined to a controller, started with a demonstration misalignment of the
Lighthouse space (8° and 300 mm) so that a calibration has something to correct;
the product's own calibration and the pose fix, which correct the poses the
interface shows and measures ([calibration](../calibration/calibration.md));
desynchronization figures of a device pair; the skeleton, which until calibrated has the default
height of 1.7 m and follows only the headset and the controllers, and once
calibrated, by the button or by the trigger gesture, follows the trackers too and shows strain; the Graphs panel with the figures and the strain on one time axis.

Not implemented:

- the headset view.

Known limits:

- The strain tolerances in `skeleton/strain.ts` (`STRAIN_TUNING`) are provisional
  and were checked only against simulated motion.
- The trigger gesture was run only on the simulator. Whether SteamVR reports the
  triggers while a game has the input focus is not checked, and nothing in the
  headset tells the user what the gesture did (design open items Q5 and Q6 of
  the skeleton).
- The skeleton is drawn in three.js, not with the kit's `ui-spatial-view`, but
  the same way: `skeleton/rigBones.ts` lays a Unity humanoid rig (bones named
  after `HumanBodyBones`, 15 finger bones per hand, toes) over the solved joints,
  with the designer's spine segments, hand, finger and foot proportions;
  `skeleton/boneShape.ts` ports the kit's octahedral bone; `skeleton/skeletonLayer.ts`
  draws the silhouette and the camera-facing facet edges in pixel-wide lines
  with a ring at each joint, and a strained bone in the critical tone with a
  heavier outline. The model solves 16 joints; the extra bones only follow them,
  and strain marks a drawn bone through the model bone it belongs to (never a
  finger). The hands turn with the controllers; the feet point along the body,
  because how a tracker sits on its foot is not calibrated.

---

## Verification

Run from `source/`:

| Check | Command |
|-------|---------|
| Types | `npm run typecheck` |
| Unit tests | `npm test` |
| Production build | `npm run build` |
| Manual, in the browser | `npm run dev` (it starts the core too), then open `http://localhost:5173` |

---

## Dependencies

| Dependency | Direction | Notes |
|------------|-----------|-------|
| `react`, `react-dom` | uses | Panels and application shell |
| `three` | uses | 3D scene, including its CSS2D renderer for device marks |
| `@ovr-calibrator/ui` | uses | The design kit: web components and tokens; vendored tarball `source/vendor/ovr-calibrator-ui-0.1.0.tgz`, [ADR 0002](../../architecture/decisions/0002-design-kit-web-components.md) |
| `lit` | uses | Runtime of the kit's components |
| `@fontsource/ibm-plex-sans`, `@fontsource/ibm-plex-mono` | uses | The kit's fonts, loaded in `kit/kit.ts` |
| [calibration](../calibration/calibration.md) | uses | `CorrectionStage` between every source and `SessionStore`; the calibration panel and dialogs hosted by the shell |
| Core (`source/core/`) | uses | Live sessions and frames over a WebSocket; the interface imports its `protocol.ts` ([live scene](./live-scene.md)) |

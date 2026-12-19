# Architecture

The components of the product, how data flows between them, and where the code
lives. Decisions and their reasons are in [decisions/](./decisions/).

## Components

| Component | Location | State | Role |
|---|---|---|---|
| Interface | `source/web/` | Works on live data and simulated data | Web application: the 3D scene, calibration, pose fix, figures, skeleton; built from the design kit's web components |
| Core | `source/core/` | Reads devices, tracker roles and poses; run on a Quest 3 through Virtual Desktop | Background Node process that reads device poses from SteamVR and serves them over a local WebSocket ([live scene](../specification/scene/live-scene.md)) |
| Driver | — | Not started | Native SteamVR driver that applies the calibration and the pose fix to device poses |

The design kit is made in the design workspace `ui/`, which is not a component
of the product: the kit's source and Storybook, the brand and the UI contracts.
What the interface shows is designed and reviewed there before it is implemented;
the interface takes the built kit as a vendored tarball
([ADR 0002](./decisions/0002-design-kit-web-components.md),
[ADR 0006](./decisions/0006-design-workspace-in-the-repository.md)).

```mermaid
flowchart LR
  VR["SteamVR"]
  CORE["Core<br/>Node, koffi"]
  SIM["Simulator"]
  STAGE["Correction stage"]
  CAL["Calibration"]
  STORE["Session store"]
  UI["Scene, panels, figures, skeleton"]
  VR --> CORE
  CORE -- WebSocket --> STAGE
  SIM --> STAGE
  STAGE -- raw --> CAL
  CAL -- correction --> STAGE
  STAGE --> STORE
  STORE --> UI
  classDef hub fill:#1e3a5f,stroke:#7ec8e3,color:#fff
  classDef leaf fill:#2d2d44,stroke:#c9b1ff,color:#fff
  classDef ui fill:#3d2914,stroke:#ffb86c,color:#fff
  classDef data fill:#1a3320,stroke:#69ff94,color:#fff
  class STORE hub
  class SIM,CORE,CAL,STAGE leaf
  class UI ui
  class VR data
```

## Calibration and Pose Fix

The product computes two things: the initial calibration, from the motion of a
tracker joined to a controller, and the pose fix, which restores the alignment
from a remembered body pose. Both end in one transform between the two tracking
spaces, `headsetFromLighthouse`. Only a driver can apply it to SteamVR. The
skeleton calibration (body proportions and the place of each tracker on its body
part) is computed in the interface and changes no pose.

Until the core and the driver exist, the interface computes the initial
calibration and applies the correction to the poses it shows and measures,
through `CorrectionStage` between the source and the session store
([ADR 0003](./decisions/0003-calibration-in-the-interface.md),
[calibration specification](../specification/calibration/calibration.md)). During
a session the user restores the alignment from a remembered body pose
([pose fix](../specification/calibration/pose-fix.md)). Nothing aligns the spaces
without a user action ([ADR 0005](./decisions/0005-product-scope.md)).

## Data Flow

Every source of poses — the simulator and the live connection to the core —
implements one interface, `PoseSource`. A source emits a
session description (devices, play areas, floor) and a stream of frames (one
sample per device). The correction stage applies the calibration to the
Lighthouse devices and passes raw frames to the calibration; the session store
receives the corrected stream and passes it on; nothing
after the store knows which source is active, except that the interface always
shows the kind of source, so that simulated data is never taken for live data.

## Conventions

- Right-handed coordinates, +Y up, -Z forward, meters: the convention of OpenVR
  and of three.js.
- Rotations are unit quaternions `[x, y, z, w]`.
- A pose named `aFromB` maps a point given in space B into space A.
- Time is in seconds since the session started.

## Decisions

| ADR | Decision |
|---|---|
| [0001](./decisions/0001-web-interface-node-core.md) | Web interface, Node core, native driver |
| [0002](./decisions/0002-design-kit-web-components.md) | Design kit as web components in the interface |
| [0003](./decisions/0003-calibration-in-the-interface.md) | Calibration computed and applied in the interface |
| [0004](./decisions/0004-product-name-ovr-calibrator.md) | Product name OVR Calibrator; replaces the name item of 0001 |
| [0005](./decisions/0005-product-scope.md) | Product scope: calibration, skeleton calibration and pose fix; recording and automatic alignment removed |
| [0006](./decisions/0006-design-workspace-in-the-repository.md) | Design workspace in `ui/`; the interface is designed in Storybook before it is implemented |

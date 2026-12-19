---
adr: 0004
title: Product name OVR Calibrator
date: 2026-12-19
superseded-by: —
---

# 0004 — Product name OVR Calibrator

## Context

ADR 0001 named the product OVR Driftless, after the automatic alignment it is
meant to reach. What the product does today is calibration: the initial
calibration and the pose fix run in the interface, and the automatic alignment
is not started. The user asked for a name that says what the tool is.

A search of the web and of GitHub repositories on 2026-12-19 found no
application called OVR Calibrator. Trademarks were not checked. Two names are
close: Space Calibrator, the tool this product follows, and OVL Calibrator, a
base station alignment utility.

## Decision

- The product is called OVR Calibrator. This replaces the Name item of ADR 0001;
  the rest of ADR 0001 stands.
- `ovr-calibrator` is used in package names (`ovr-calibrator`,
  `@ovr-calibrator/core`, `@ovr-calibrator/web`), in recording file names and in
  the recording format name (`ovr-calibrator-recording`). The core reads its port
  from `OVR_CALIBRATOR_PORT`.
- The repository is `dev-okinawa/OVR-Calibrator`.
- Recordings written under the former name stay readable: the reader accepts the
  format name `ovr-driftless-recording` as well. The format version does not
  change, because the contents are the same.

## Alternatives Considered

| Option | Why rejected |
|--------|--------------|
| Keep OVR Driftless | Names a capability the product does not have yet |
| Rename the product but keep `ovr-driftless` in identifiers | Two names for one product in code and files, with no reader helped by it |
| Reject recordings with the former format name | Recordings made before the rename are the project's measurement data |

## Affected Systems

| System | Impact |
|--------|--------|
| Interface | Title, product plate and messages show the new name; recording files are named `ovr-calibrator-….jsonl` |
| Recording format | New files carry `ovr-calibrator-recording`; files with the former name still load |
| Core | The port variable is `OVR_CALIBRATOR_PORT`; `OVR_DRIFTLESS_PORT` is no longer read |
| Packages | Workspace and package names change; `package-lock.json` follows |
| Repository | New address; GitHub redirects the former one |

## Consequences

**Positive:**

- The name matches what the product does now and will still fit when the
  automatic alignment exists.

**Negative / trade-offs:**

- The name is close to Space Calibrator and OVL Calibrator and can be confused
  with them.
- A setup that sets `OVR_DRIFTLESS_PORT` falls back to the default port until the
  variable is renamed.
- Research notes cite a recording by the file name it was written with,
  `ovr-driftless-….jsonl`.

## References

- [Architecture index](../architecture.md)
- [ADR 0001](./0001-web-interface-node-core.md)

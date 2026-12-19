---
adr: 0006
title: Design workspace in the repository, interface designed first
date: 2026-12-19
superseded-by: —
---

# 0006 — Design workspace in the repository, interface designed first

## Context

The interface is built from a design kit of web components (ADR 0002). The kit
was made in a design workspace outside the repository, in a WSL folder of one
machine. A contributor could not open it, the UI contracts the specifications
refer to were not reachable from the repository, and nothing required a change
of the interface to be designed before it was coded.

The user moved the design workspace into the repository as `ui/`. It starts from
the empty Design Flow starter: it has the workflow, the Storybook setup and the
document templates, and no brand, kit or UI contracts. The sources of kit 0.1.0
and its contracts were not carried over. The interface keeps running on the
vendored tarball of kit 0.1.0.

## Decision

- The design workspace lives in `ui/`: the kit's source and Storybook in
  `ui/design/`, the project description, brand, UI contracts and handoffs in
  `ui/docs/`. It keeps its own rules, skills and agents in `ui/CLAUDE.md` and
  `ui/.claude/`, and is not a package of the `source/` npm workspace.
- A change to what the interface shows is designed in `ui/` and reviewed by the
  user in Storybook before it is implemented in `source/web/`. The order is in
  `.claude/rules/workflow.md`, Interface Design First.
- The interface still takes the kit as a vendored tarball (ADR 0002), now built
  from `ui/design/`.
- The kit package is named `@ovr-calibrator/ui`, in the scope of the product's
  other packages, and its tarball `source/vendor/ovr-calibrator-ui-<version>.tgz`.
  The vendored kit 0.1.0 was repacked under this name with no other change.

## Alternatives Considered

| Option | Why rejected |
|--------|--------------|
| Keep the design workspace outside the repository | Only one machine has it; the design and the interface are versioned apart, and specifications point at documents a reader cannot open |
| Add `ui/design/` to the `source/` npm workspace, or depend on it by path | Installing the interface would install Storybook and download Chromium, and the interface would build against whatever state the kit is in instead of a reviewed build |
| Design in the interface code directly | Appearance gets decided during implementation, without the states, the keyboard and focus checks and the review the Storybook stories give |

## Affected Systems

| System | Impact |
|--------|--------|
| Repository root | New folder `ui/` |
| `.claude/rules/` | Workflow gains the design-first order; toolchain lists the design workspace's commands and the kit update from `ui/design/` |
| `source/web/` | The kit dependency and its imports are renamed to `@ovr-calibrator/ui` |
| Specifications | References to UI contracts point into `ui/docs/ui/`; the contracts of kit 0.1.0 are not in the repository |

## Consequences

**Positive:**

- The design, its review evidence and the interface are in one repository and
  change together.
- What the interface shows is reviewed as stories, with all its states, before
  code is written for it.

**Negative / trade-offs:**

- A change of appearance takes two steps and a user review, also when it is
  small.
- Kit 0.1.0 has no source in the repository. The first kit built in `ui/`
  replaces it as a whole: every element the interface uses has to exist in the
  new kit, or the interface changes in the same step.
- The panels built on kit 0.1.0 have no UI contract in the repository; their
  code is the only record until they are designed in `ui/`.

## Follow-up

- Describe the project, the brand and the kit in `ui/`, then the screens.
- The kit's `package.json` still runs `playwright install chromium` on install
  (ADR 0002 follow-up), so the tarball is packed from a copy without its scripts.

## References

- [Architecture index](../architecture.md)
- [ADR 0002](./0002-design-kit-web-components.md)
- [Scene specification](../../specification/scene/scene.md)

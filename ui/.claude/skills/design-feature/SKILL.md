---
name: design-feature
description: Creates or updates interactive Storybook screens from a BRD or explicit screen request. Feature priorities supplied during setup remain brief input.
---

# Screen design

Follow [workflow.md](../../rules/workflow.md) for scope, source authority and missing requirements.

1. Read the feature BRD in full, its references, `docs/business/project.md` and any existing UI contract
   and handoff. Establish essential missing context with `configure-project`; clarify missing referenced
   documents or blocking behavior. Use `requirements-analyst` for complex scope.
   Without a BRD, draft one in `docs/business/` from [brd-template.md](../../../docs/_templates/brd-template.md) and index it.
2. Read the brand, layout catalog (layouts and page patterns), kit source/APIs and related stories. Reuse the project style or
   establish it with `design-style` within the screen request's scope.
3. Create/update the UI contract `docs/ui/<feature>.md` from [contract-template.md](../../../docs/_templates/contract-template.md): requirement-to-screen/state/story
   mapping, actions, transitions, guards, focus, responsive behavior and component inventory.
   Check the planned journey against [ux.md](../../rules/ux.md). Resolve blocking questions before
   dependent implementation.
4. Implement locally or delegate: missing or extended kit roles to `kit-builder`, screen views and
   scenarios to `ui-builder`, with explicit files each. Kit work precedes the screens that use it.
   Follow [components.md](../../rules/components.md) for kit selection, architecture and screen
   boundaries. Feature views, fixtures, stories and scenarios belong in `design/src/screens/<feature>/`.
5. Give meaningful presentation states selectable stories and transitions a deterministic, isolated,
   resettable scenario. User-action controls must work; simulation controls stay outside the product UI.
   Product data shared by several features (customers, accounts, orders) lives in one module in
   `design/src/screens/shared/`; feature fixtures derive from it so screens agree on the same records.
   Once there are two or more screens, keep one clickable app story (`Flows/App`) that switches between
   the screen flows through the product's own navigation and cross-links, so navigation is testable;
   add each new screen to it.
6. Record implementation choices that refine the contract (thresholds, column order, wording) in its
   "Implementation decisions" section; record the page pattern of a new kind of screen in the layout catalog
   using [layout-template.md](../../../docs/_templates/layout-template.md). Follow [verification.md](../../rules/verification.md) for source/browser checks. Record results in
   `docs/ui/<feature>.handoff.md` from [handoff-template.md](../../../docs/_templates/handoff-template.md).
   For substantial changes, use `ui-reviewer` for independent review and fix confirmed issues.

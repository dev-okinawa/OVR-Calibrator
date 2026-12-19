---
name: review-ui
description: Reviews UI screens or components against requirements, style and browser evidence. Applies fixes when requested; review-only requests return findings.
---

# UI review

Resolve the target from the conversation or screen name.

1. Read the BRD, UI contract, brand, layout docs, source and stories.
   Trace requirements to presentation and transitions; identify missing or invented behavior.
2. Apply [components.md](../../rules/components.md), [design-system.md](../../rules/design-system.md)
   and [ux.md](../../rules/ux.md).
   Perform the source/browser checks in [verification.md](../../rules/verification.md).
3. Use `ui-reviewer` for independent source review when useful; pass browser evidence.
4. Scale visual corrections to the [generated-design tells](generated-design-tells.md) found.
   Many tells across color, type, icons and copy point to the style: revise it through `design-style`.
   A few tells in a designed screen get polish within the existing brand; larger ideas become suggestions.
   A sound screen gets that verdict and at most three refinements with exact values; never change it
   only to make it different.
5. Report findings by severity with location, affected requirement and correction; distinguish defects,
   risks and unverified acceptance. If fixes were requested, implement confirmed issues and recheck.
   Apply visual fixes one layer at a time across the whole screen: spacing, color, icons, copy, type,
   layout, details, imagery, motion. Update the feature handoff with the review outcome.

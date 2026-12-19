---
name: design-style
description: Builds or refines the shared project style (tokens, baseline kit and its Storybook sample) from the brief and brand decisions. Missing direction is established with configure-project.
---

# Project style

Follow [workflow.md](../../rules/workflow.md) for scope and
[design-system.md](../../rules/design-system.md) for visual rules.

## Establish decisions

1. Read `docs/business/project.md`, `docs/design/brief.md`, `brand.md`, tokens and kit.
   Read feature BRDs when the change affects existing screens.
2. When the brief has no selected direction or `brand.md` lacks the decisions the sample needs,
   establish them with `configure-project` (style brief and brand direction) within this request's scope.
3. For a style change, update the affected decisions in `brand.md` and new wishes in `brief.md` before
   implementing, labelled designer-specified. Preserve unrelated decisions.

## Build the sample

4. Implement tokens and real kit components under [components.md](../../rules/components.md);
   delegate component groups to `kit-builder` with explicit files.
   Create/update `design/src/stories/project-style.stories.ts`, titled `Foundations/Project style`,
   with one `Overview` story. Show heading levels, body text, palette, spacing, buttons and fields together.
   Include sampled variants/sizes, focus, disabled and invalid states, and a readable narrow-screen view.
   Use product-relevant sample copy.
   Build the baseline kit with the style so later screens compose it: icon, button, link, heading, text,
   text field, select, checkbox, radio group, switch, segmented control, tabs, badge, alert, tooltip,
   dialog, drawer, table with sorting and pagination, panel, empty state and loading state.
   Show each of them in the sample.
5. Add a final "What you can change" section: colors, typography, shape, density, icons, motion and existing
   component variants/sizes. For each group show the current value, decision origin and an example phrase
   for changing it. Read values from token source instead of copying numbers; summarize the map in chat.
6. Follow [verification.md](../../rules/verification.md) and record the sample link and evidence in `brand.md`.
   Apply feedback to this same sample; a focused correction does not restart the style interview.

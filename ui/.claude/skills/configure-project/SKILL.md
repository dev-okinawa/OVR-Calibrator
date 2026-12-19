---
name: configure-project
description: Creates or reviews the project description, style brief and brand direction from chat or supplied materials, or changes project name/prefix. Use for project setup and identity changes.
---

# Project setup

Follow the scope boundaries in [workflow.md](../../rules/workflow.md) and the direction rules in
[design-system.md](../../rules/design-system.md). For a name/prefix-only request, go directly to Project identity.

Setup maintains three documents: `docs/business/project.md`, `docs/design/brief.md` and
`docs/design/brand.md`. Tokens, kit components and the style sample belong to `design-style`.
With each group of questions for a document, offer filling it in directly as an alternative: link the
document and its template from `docs/_templates/`, then continue from the saved file.

## Sources

1. Read `docs/business/project.md`, the business index, `project.config.json`, existing brief/brand and
   supplied materials. Treat missing files or unfilled starter text as gaps; preserve known decisions
   on existing projects. "Example" blocks and starter instructions illustrate a fictional product, not
   this one: never use them as project facts and leave them out of all three documents, including
   sections that are still empty; label an empty section as a gap with what it needs.
   Preserve authored wording and structure when translating to English.

## Product description

2. Establish purpose, business domain, audience and main task from available information.
   Ask small groups of related questions as needed instead of presenting the whole template.
   Ask only at product level; once these are known, continue with the style brief. Feature mechanics
   (pricing, forms, slots, payment, accounts) are BRD questions for `design-feature`, not setup questions
   or project gaps; record supplied details briefly.
3. Maintain `docs/business/project.md` from [project-template.md](../../../docs/_templates/project-template.md): overview, goals, audience, journeys, scope, domain terms,
   constraints/materials and open questions. In "Character and differentiation", capture the product's
   distinctive content/material, desired impression, voice, competitors and qualities of liked references.
   Unknowns may remain labelled as gaps. Detailed feature behavior belongs in BRDs.

## Style brief

4. Once purpose, audience and main task are known, ask one small group about character and visual inputs
   still missing: what only this product has, the desired impression, voice, what to avoid, brand assets
   (logo, colors, fonts) and references with the qualities liked in each. Reuse answers already recorded;
   references and a brandbook are optional. Inspect supplied references as design-system.md describes.
5. Maintain `docs/design/brief.md` from [brief-template.md](../../../docs/_templates/brief-template.md): route, inputs
   and wishes in the designer's terms. Record exact values (a color, a font, square corners) as given.

## Brand direction

6. Infer whether the designer supplied a direction, asks for a proposal or combines both. When the direction
   is open, offer up to three distinct named directions in words and recommend one; use `design-director`
   when separate style analysis helps. Proceed with the recommendation only when the user asked you to
   choose. Record the selected direction in the brief's "Direction" section.
7. Maintain `docs/design/brand.md` from [brand-template.md](../../../docs/_templates/brand-template.md): intent, palette roles,
   typography, spacing and density, shape, imagery/icons and interaction, in words with rationale,
   each labelled designer-specified or AI-proposed. Numeric values are set in the token source by
   `design-style`; "Visual sample" and "Review" stay pending until the sample exists.

## Recap

8. Summarize each document, link it and identify material gaps and the suggested next step, usually the
   style sample. Purpose, audience and main task are enough for a reviewable project draft; a logo,
   final name or minor content need not block it. A brand direction needs the user's choice or explicit
   delegation of the choice.

## Project identity

Synchronize a supplied project name with `project.config.json`. Keep the existing prefix unless the
user requests a change; it is not an onboarding question. Change the package name only when requested.

- Prefix format: `[a-z][a-z0-9]*`; custom element tags append a hyphen and role.
- Prefix changes require renaming affected tags, types, templates, tokens and docs, not just JSON.
  Exclude unrelated words and dependency code.
- Verify according to [verification.md](../../rules/verification.md); a source rename includes manifest
  regeneration and inspection of affected stories.

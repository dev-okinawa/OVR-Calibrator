---
paths:
  - "design/src/**"
  - "docs/design/**"
  - "docs/ui/**"
---

# Consistent design

Read the existing brand and `docs/design/layouts.md` before visual work. Maintain one shared project
style; establish missing style through `design-style`.
Use the token layers and screen boundary in [components.md](components.md).
Keep product UI separate from Storybook scenario controls and implementation notes.
Use realistic content, clear hierarchy and content-driven responsive behavior without inventing claims.

## Direction

- Ground the direction in the project's "Character and differentiation", brief and supplied references.
  Preserve designer-specified choices; propose only unspecified parts. Report conflicts such as
  contrast failures instead of silently substituting preferences.
- When direction is open, offer up to three distinct named ideas tied to the product's own material,
  with typography/color/shape character and a signature element. Recommend one; proceed with it when
  the user asked you to choose. Build one sample for the selected direction.
- Describe character in concrete words; clean, modern, sleek, minimal and premium fit every template.
  The product's world (its material, places, artifacts) tints the neutrals and suggests the accent.
- Keep the chrome quiet: navigation, controls and surfaces use neutrals and one accent. Put rich color
  and detail into one or two content moments the direction names, such as the main chart, a product
  object or real imagery.
- Record wishes/references in `docs/design/brief.md` and concrete decisions with rationale in
  `docs/design/brand.md`. Label decisions designer-specified or AI-proposed.
- For supplied references, inspect them with available browser/image tools and capture screenshots
  when possible. Record specific qualities to borrow or avoid; do not copy brand assets or entire layouts.

## Layouts

- Reuse the same shell for screens with the same purpose; a different title or card count does not
  justify a new layout. Build a different shell when the journey needs a different page structure.
- Record each implemented layout and, after the first screen of a kind, its page pattern in
  `docs/design/layouts.md` using [layout-template.md](../../docs/_templates/layout-template.md).
  Later screens of that kind follow the pattern; change the pattern, not single screens.
  Do not record proposed layouts as implemented.

## Composition and interface copy

- For a new style or major screen change, check the proposed hierarchy and composition against
  the brief before coding.
- Establish a clear visual priority; remove decoration that does not support content or interaction.
- Name actions by their outcome and use consistent terms. Errors and empty states explain
  the situation and the next available action.

## Generated-design tells

Check style samples, screens and reviews against
[generated-design-tells.md](../skills/review-ui/generated-design-tells.md): gradients and glows,
emoji icons, shouty or generic copy, off-scale spacing, filler charts, decorative imagery and looping
motion, each with its correction. Tells are defects unless the brief lists them as allowed exceptions.
Finish with the template check: if another product's name would fit the screen as well, push the
direction harder in copy, imagery and the signature element.

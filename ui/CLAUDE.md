# Design Flow

Standalone UI design workspace: Lit + TypeScript, previewed in Storybook.
One package in `design/`. Project documents, code and UI copy are English; chat in the user's language.
Read `project.config.json` for project identity and the public tag/token prefix.
The starter has no product BRD, brand or kit; `Start here` is workbench guidance.

Before planning visual work, read [design-system.md](.claude/rules/design-system.md);
before planning components or screens, read [components.md](.claude/rules/components.md).
Use Context7 for library/API documentation and API-dependent implementation.

## Source map

- Product: `docs/business/` (project description, BRD index and BRDs).
- Style and kit records: `docs/design/` (brief, brand, API vocabulary, layout catalog).
- UI contracts and handoffs: `docs/ui/`.
- Document templates: `docs/_templates/` (index in its README).
- Components and layouts: `design/src/components/`, `design/src/layouts/`.
- Feature views, fixtures, scenarios and stories: `design/src/screens/<feature>/`.
- Tokens: `design/src/tokens/tokens.css`; catalog and style stories: `design/src/stories/`.
- Public exports: `design/src/index.ts`; generated API catalog: `design/custom-elements.json`.
- From `design/`: `npm run dev` starts Storybook on port 6007.

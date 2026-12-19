# Architecture

Stack: Lit/Web Components, TypeScript, Vite and Storybook. One package in `design/`.
English throughout. All configuration and dependencies are local to this project.

The starter has no product requirements, brand tokens or implemented UI. `Start here` is a
workbench-only story; an empty API manifest and empty library entry are expected until the first
components are built.

## Sources of truth

| Source | Owns |
| --- | --- |
| `docs/business/project.md` | Product and business-domain context |
| Feature BRDs in `docs/business/` | Business behavior and requirement IDs |
| UI contracts `docs/ui/<feature>.md` | Screens, states and transitions, linked to requirement IDs |
| Handoffs `docs/ui/<feature>.handoff.md` | Coverage, checks, open decisions and approval |
| `docs/design/brief.md`, `brand.md` | Style wishes and visual decisions |
| `design/src/tokens/tokens.css` | Token values |
| Stories | Reviewable states |

## Layers

1. Foundations: primitive values, semantic tokens and component tokens for color, typography,
   spacing, radii and sizing.
2. Components: role-named primitives and composites with a shared API vocabulary, slots, events,
   CSS parts and native form participation.
3. Layouts: shared page structure without business data.
4. Screens: feature composition and user intent. No screen-owned appearance; arrangement CSS only.
5. Scenarios: local fixtures and transitions without a backend.

Components and layouts never import screens. Library exports contain the first three layers;
Storybook and fixtures are excluded from library output.

## Web Components

Shared kit tags use the prefix in `project.config.json` (initially `ui-`); screen tags describe their
feature. Changing the prefix requires a coordinated source rename.
Complex data uses DOM properties. Public custom events crossing shadow boundaries use `bubbles` and
`composed`; ordinary button activation uses `click`. Shared styling uses CSS custom properties;
targeted styling uses supported parts. `custom-elements.json` is generated from source.

## Screen pipeline

Who does what when a screen is created or changed. Agents are defined in `.claude/agents/`;
the coordinator is the main chat.

```mermaid
flowchart TD
  BRD["Feature BRD"] --> Coord["Coordinator<br/>UI contract docs/ui/&lt;feature&gt;.md"]
  Coord -. "complex scope" .-> RA["requirements-analyst"]
  Coord -- "missing kit role" --> KB["kit-builder<br/>component + stories"]
  Coord -- "assigned screen files" --> UB["ui-builder<br/>views, scenarios, stories"]
  KB --> Checks
  UB --> Checks["npm run check<br/>stories:check run folder"]
  Checks --> Walk["Coordinator walk-through<br/>Playwright MCP, Flows / App"]
  Walk --> UR["ui-reviewer<br/>BRD, contract, ux.md"]
  UR -- "confirmed findings" --> Coord
  UR --> Handoff["handoff docs/ui/&lt;feature&gt;.handoff.md<br/>human approval pending"]
```

## Verification and production

`npm run check` covers typecheck, the screen boundary, the tag prefix, a recorded style direction
before tokens and kit, and freshness of the generated `src/index.ts` and manifest;
`npm run stories:check` screenshots stories and fails on render errors, console errors or overflow;
`build` and `build:kit` build Storybook and the library. These checks do not prove BRD coverage,
accessibility or visual acceptance; browser checks are recorded separately.

The consuming app owns routing, data, auth, forms and persistence. Screens can remain Web Components
or be composed in React/Vue using the same kit. SSR/hydration needs target-stack validation; this
preview is client-rendered. Access-denied fixtures illustrate UI, not authorization.

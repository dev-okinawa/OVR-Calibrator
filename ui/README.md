# Design Flow

Design a website by talking to an AI. You describe the product; the AI records the project documents,
builds a UI kit and assembles interactive screens you review in Storybook.

The starter is empty: no sample product, brand or components. Documents, code and UI copy are English;
chat in any language.

## 0. Open the preview

Open this folder in Claude Code and ask: **"Start this project and give me the Storybook link."**

The AI installs what is needed and starts Storybook at [http://127.0.0.1:6007](http://127.0.0.1:6007).
Keep the chat and the preview side by side; saved changes appear in the preview automatically.

## 1. Set up the project

Start in your project chat: **"Let's start a new project. Help me describe the website."**

1. Describe the business, who the site is for and what visitors need to do.
2. Share the impression you want, brand materials or references, or ask the AI to propose a style.
   Without a direction, the AI offers up to three in words; pick one or let it choose.
3. Review the recap and open questions in chat, then decide the next step.

This stage produces three documents. You can also fill them in yourself from the templates, in any order
and your own words, then ask the AI to review them:

| Document | Contents | Template |
| --- | --- | --- |
| `docs/business/project.md` | The product, audience, goals, scope and character | [project-template.md](docs/_templates/project-template.md) |
| `docs/design/brief.md` | Your wishes, references and constraints, and the chosen direction | [brief-template.md](docs/_templates/brief-template.md) |
| `docs/design/brand.md` | Decisions on colors, typography, shape, spacing, icons and motion, with their reasons | [brand-template.md](docs/_templates/brand-template.md) |

Copy a template to the document's path and fill in what you know; leave the rest blank.
The examples in the templates describe a fictional bike repair workshop and are not decisions.
For example: **"I filled in docs/design/brief.md. Review it and propose the rest."**

Brand materials and references are welcome, but optional. It is fine to leave questions open.
The style sample and screens follow when you request them.

## 2. Build or update the style sample

When the documents are ready, ask: **"Build the style sample."**

The sample appears in Storybook under **Foundations / Project style**: headings, text, colors, buttons,
fields and the other base components together. Its last section, "What you can change", lists every
style setting with its current value and an example request. Exact values live in
`design/src/tokens/tokens.css`.

Refine the sample in chat and approve the style when it feels right. Full website screens follow
when requested.

## 3. Create screen designs from your brief

Add a feature document to `docs/business/`, then ask:
**"Create the screen designs from docs/business/catalog.md."** Use your actual filename. Any structure
works; [brd-template.md](docs/_templates/brd-template.md) is an optional starting point.
You can also describe the screen in chat; the AI then drafts the document for you to check.

The AI uses your requirements and the shared project style to build interactive screens, states and
missing kit components. It returns links for you to review in Storybook: **Screens** for each state
and **Flows** for the clickable journey.

For each feature you will find:

- `docs/business/<feature>.md`: what the feature must do (your requirements).
- `docs/ui/<feature>.md`: how the screens look and behave, state by state.
- `docs/ui/<feature>.handoff.md`: what was checked, what is pending and open questions.

## 4. Change what already exists

Ask in your own words. The change is saved in the design source and the documents, so it persists;
you do not need to repeat earlier answers. **Foundations / Kit catalog** lists every component that
already exists, so you can refer to them by name. For example:

- Style: **"Make the accent color teal."** **"Use a rounder font for headings."**
  **"Make everything more compact."**
- A component: **"Make table rows shorter."** **"Add a small size to the badge."**
  **"The search field should have a clear button."**
- A screen: **"On the catalog screen, move the filters above the title."**
  **"Add a price filter to the catalog."** **"Show the empty cart state."**
- Requirements: **"Out-of-stock products should be hidden; update the requirements and the screens."**
- A check: **"Review the catalog screen."** **"Check the checkout on a phone."**
- A preview: **"Show me the catalog screen."**

A change to a shared component or style applies everywhere it is used. Say **"only on this screen"**
when you want a local variation instead.

Changing an approved result sets it back to pending review until you approve it again.

## Example project

The `example/saas` branch is a finished project made with this starter: **Tidemark**, revenue analytics
for SaaS companies, with all documents, about 40 kit components and six screens connected in
**Flows / App**.

```sh
git checkout example/saas
cd design && npm ci && npm run dev
```

Then open [Flows / App](http://127.0.0.1:6007/?path=/story/flows-app--interactive).

## For developers

Requires Node.js 24. For a new client project, copy the whole folder, including `.claude/` and
`.mcp.json`, and open it as its own workspace in Claude Code.

Run from `design/`:

```sh
npm ci                              # dependencies and Chromium for story checks
npm run dev                         # Storybook on http://127.0.0.1:6007
npm run check                       # types, screen boundary, tag prefix, style direction, generated files
npm run stories:check -- <ids>      # screenshots at 1440 and 390 px; fails on errors or page overflow
npm run build                       # static Storybook
npm run build:kit                   # the kit as an ESM library with types and CSS tokens
```

The kit is standard Web Components built with Lit: it works in plain HTML, React or Vue and ships with
a Custom Elements Manifest. Screens and fixtures stay out of the library; the consuming app owns
routing, data, authorization and persistence. Tags and tokens use the prefix from
`project.config.json` (`ui-button`, `--ui-accent`); ask the AI to change it so existing source is
renamed consistently.

All document templates and what creates each one: [docs/_templates/README.md](docs/_templates/README.md).
How the pieces fit together: [docs/architecture.md](docs/architecture.md).
The rules the AI follows: [CLAUDE.md](CLAUDE.md) and `.claude/`.

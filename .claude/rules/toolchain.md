# Toolchain

All product code is under `source/`, an npm workspace with two packages: `web` (the
interface) and `core` (the SteamVR connection). Run every command from `source/`.
The design workspace is `ui/`, a separate package with its own commands (Design
Workspace below).
The project root holds only `README.md`, `CLAUDE.md`, `LICENSE`, `.gitignore`, `.github/`, `docs/`, `ui/` and `.claude/`; put
no code or package files there.

Node 24, npm 11.

## Commands

| Purpose | Command |
|---|---|
| Install dependencies | `npm install` |
| Type check, both packages | `npm run typecheck` |
| Unit tests, both packages (Vitest in `web`, `node --test` in `core`) | `npm test` |
| Production build | `npm run build` |
| Development server, `http://localhost:5173`; starts the core too | `npm run dev` |
| Development server with the core on a fake SteamVR, no VR hardware | `npm run dev:fake` |
| The core alone, `ws://127.0.0.1:47115` | `npm run core` |
| The core alone on a fake SteamVR | `npm run core:fake` |
| SteamVR pose probe; needs SteamVR running | `npm run probe` |

The core is TypeScript that Node runs directly, without a build: erasable syntax
only (no enums, no parameter properties), imports with the `.ts` extension.

Add a dependency to one package with `npm install <name> -w web` or `-w core`,
never at the workspace root.

## Design Workspace

`ui/` holds the design kit's source, its Storybook and the UI documents
(ADR 0006). It is not part of the `source/` npm workspace; run its commands from
`ui/design/`. Its rules are in `ui/CLAUDE.md` and `ui/.claude/`.

| Purpose | Command |
|---|---|
| Install dependencies and Chromium for story checks | `npm ci` |
| Storybook, `http://127.0.0.1:6007` | `npm run dev` |
| Type check, screen boundary, tag prefix, generated files | `npm run check` |
| Screenshots of stories; fails on errors or page overflow | `npm run stories:check -- <ids>` |
| Static Storybook | `npm run build` |
| The kit as an ESM library in `dist/` | `npm run build:kit` |

The interface takes the kit as a tarball vendored in `source/vendor/` (ADR 0002),
not from `ui/design/` by path. To update it, build the kit (`npm run build:kit`),
copy its `package.json` (without `scripts` and `devDependencies`),
`custom-elements.json`, `dist/` and `src/tokens/tokens.css` to a temporary
folder, run `npm pack --ignore-scripts --pack-destination <source>/vendor` there,
then `npm install ./vendor/ovr-calibrator-ui-<version>.tgz -w web` from `source/`.
The copy leaves out the kit's install script, which downloads Chromium.

## Done Means

A change to `source/web/` is not done until type check, unit tests and the
production build all pass; a change to `source/core/` until its type check and
unit tests pass. Read the output for errors and for new warnings in
touched files. A change to `ui/` is done by that workspace's own checks
(`ui/.claude/rules/verification.md`).

The development server keeps running until stopped; start it in the background
and stop it when the check is finished.

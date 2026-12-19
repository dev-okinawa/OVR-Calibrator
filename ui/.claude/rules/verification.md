# Review and evidence

## Checks by change

- Documents/instructions only: check consistency, references and metadata; application builds are unnecessary.
- UI/source changes: from `design/`, run `npm run check` (typecheck, screen boundary, tag prefix, style brief
  before tokens and kit, generated exports and manifest), then `npm run build` and `npm run build:kit`.
- `check` regenerates a stale `src/index.ts` or manifest and reports it; include the regenerated files.
- Scan product-like stories outside `screens/` (style sample, layout specimens) against the screen
  boundary manually. Unextracted violations without a recorded reason remain defects.
- Walk the journey in the app story as described in [ux.md](ux.md): follow everything that looks
  interactive, including navigation and cross-links, the failure paths, leaving and returning, back and reload.
- Inspect affected stories in a browser: desktop/mobile, long content, keyboard/focus (where focus lands after
  each action that removes or relabels the focused control; nothing sticky covers it), interactions,
  contrast, touch targets and reduced motion as relevant. Exercise required loading/error/retry/empty/denied
  states and full control surfaces. Check affected consumers of shared changes.
- Builders run `npm run stories:check -- <story ids or prefixes>` (1440 and 390, `--reduced-motion`):
  it writes screenshots and a report to a new run folder and fails on render errors, console errors or
  page overflow. Builders look at the screenshot of every state they changed, not only the report, and
  return the run folder. Reviews receive the latest run folder; older screenshots are not evidence.
- The coordinator uses the Playwright MCP server on the isolated story URL
  `http://127.0.0.1:6007/iframe.html?id=<story-id>&viewMode=story`: resize for desktop (1440) and
  mobile (390), emulate reduced motion, press keys for focus order, read console errors.
- Compare style samples with the recorded direction and
  [generated-design tells](../skills/review-ui/generated-design-tells.md) using desktop/mobile screenshots. Correct visible problems and recheck; report unresolved issues.

## Delivery

Record requirement coverage, executed checks, browser evidence, unresolved issues and human acceptance
separately. Source inspection or a successful build does not prove visual quality or accessibility.
Without browser tools, give exact stories and manual steps and mark visual review pending.
Do not replace screenshots to hide regressions.

Persist feature results in `docs/ui/<feature>.handoff.md` using
[handoff-template.md](../../docs/_templates/handoff-template.md).
Style-only evidence belongs in `docs/design/brand.md`.
Finish with visible changes, direct preview links when applicable and unverified items.
Commit, publish or deploy only when requested.

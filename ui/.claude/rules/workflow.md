# Requirements and workflow

## Scope and stages

Keep the active request across clarification turns. Run the stages needed for its deliverables:

| Request | Skill | Deliverable |
| --- | --- | --- |
| Describe/review the project, its style brief and brand, or change its identity | `configure-project` | Project description, brief and brand, or identity update |
| Build/refine the style sample or change the style | `design-style` | Tokens, baseline kit and one visual sample |
| Create/update screens | `design-feature` | UI contract, interactive stories and handoff |
| Review UI | `review-ui` | Findings; fixes when requested |

Setup answers about journeys update the description; visual preferences update the brief and brand.
Approval of setup documents does not request the sample or screens. A style-only request covers the sample,
not full screens.
An explicit screen request includes missing prerequisites and routine kit/layout decisions;
clarification does not revoke it or add stage-approval gates.
If a reply is ambiguous about changing scope, clarify before dependent work.
Preview startup alone does not request discovery or design.

## Sources

- Before product work, read `docs/business/project.md` and the relevant feature BRD.
  Find BRDs through `docs/business/README.md` and content search; read supplied files even if unindexed
  and add them to the index. Designer formats are accepted; preserve authored wording and structure.
- BRDs own business behavior; UI contracts own presentation and transitions; brand/layout docs own
  design decisions; tokens own values. Link states and actions to requirement IDs or section headings.
- Record assumptions and distinguish demo data from business rules. Resolve blocking gaps or conflicts
  with the user; never invent rules or rewrite requirements to fit the implementation.
- For an explicit screen request without a BRD, capture supplied requirements in a draft BRD first,
  using [brd-template.md](../../docs/_templates/brd-template.md).
  A style sample needs product context, not an invented feature or journey.

## Persistent edits

A designer's request to change colors, typography, components or layouts is a project change.
Save it in source and the owning documents in the same iteration; chat history is not a record.

- A shared component changes everywhere it is used, even when the request points to one screen.
  Update the shared implementation and inspect all consumers. Create a local variation only when
  the designer explicitly requests that scope.
- Shared colors, typography, spacing and geometry change through semantic tokens and the owning
  component or layout. Preserve unrelated roles: changing the primary action color does not redefine errors.
- Keep `docs/design/brand.md` aligned with style decisions and `brief.md` with wishes and constraints;
  numeric values stay in the token source. Update the layout catalog for changed shell structure.
- Update affected component stories, the style sample, screen stories, UI contracts and handoffs.
  Refresh JSDoc, exports and the manifest when APIs change. Update business documents only when
  the user changes business requirements.
- Remove superseded guidance. A focused correction does not restart discovery or ask for repeated permission.
- Record human approval only when explicitly given, with scope and date; changes to an approved result
  reset the affected scope to pending review.

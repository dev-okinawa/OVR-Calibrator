# Layout catalog entries

Entry formats for `docs/design/layouts.md`. Record only implemented layouts and patterns;
proposals stay in the UI contract until built.

## Layout entry

### Layout name (`<prefix>-layout-tag`)

- Purpose and screens: what kind of page it serves and which screens use it.
- Page anatomy: regions in order (header, navigation, main, aside, footer).
- Slots: each public slot, the kit components that fill it and the data screens supply.
- Width and spacing: content width, gutters, section spacing.
- Responsive behavior: what reflows, stacks or collapses and at which content-driven thresholds.
- Accessibility: landmarks, heading hierarchy, skip navigation, initial focus.
- Source and stories: file path and Storybook links.

## Page pattern entry

Recorded after the first screen of a kind; later screens of that kind follow it.

### Pattern name (for example, list page, detail page, settings form)

- Layout: which layout entry it uses.
- Header and meta line: title, subtitle, counts, dates, primary and secondary actions.
- Section order: the sequence of regions on the page.
- Lists: search, filters, sorting, pagination, selection and bulk actions, export.
- States: loading, empty, no results, error and partial data, each with its next action.
- Focus targets: where focus lands after load, filter, delete, save and errors.
- Announcements: live-region wording for results and completed actions.
- Screens: which screens follow this pattern, with story links.

# Generated-design tells

Catalog for style samples, screens and reviews. Each line pairs a tell with its usual correction.
Treat a tell as a defect unless the brief lists it as an allowed exception. Corrections go through
semantic tokens and the owning component or layout, not one-off values in a screen.

## Surfaces and color

- Hue-to-hue gradients (violet to blue, violet to pink) on backgrounds, cards, buttons or the active
  navigation item → one neutral surface; the accent only where it means something.
- Gradient text in headings, figures or the logo → solid primary text.
- Colored glows and shadows, glowing pills → depth from surface steps and hairlines; neutral, soft shadows.
- Radial color washes or blurred blobs behind content → remove.
- Neon or high-contrast colored borders → a hairline from the neutral ramp.
- Many near-identical tints for text → three text roles: primary, secondary, muted.
- Everything highlighted, so nothing leads → one accent used once or twice per screen.
- A timid palette spread evenly across many hues → dominant neutrals and one decisive accent.
- Glass cards with an inner highlight and a colored shadow → a plain raised surface with a hairline.
- Semantic colors used as decoration → green, red and amber only carry their meaning.

## Type

- Default families nobody chose (system UI, Inter, Roboto, Arial) → a family chosen for the
  direction's character, unless the brand specifies it.
- Headings at 800–900 weight; hierarchy carried by weight → hierarchy from size and color, few weights.
- All-caps eyebrows or labels with wide tracking that add no information → sentence case at normal
  tracking, or remove.
- Too many sizes and weights on one screen → steps from the type scale.
- Mixed number formats (`$48,210` beside `$124,860.40`, `07`) → one format per quantity, tabular figures.
- Negative letter spacing on small text → zero or slightly positive; tight tracking only for display sizes.
- Italic for emphasis → color or weight.
- Arbitrary headline word accents → one color for the whole headline.

## Icons

- Emoji as navigation icons, label decoration or status → one line icon set, or nothing.
- Emoji in pills and counts (`18 👤`) → the plain number.
- Icons in several sizes, strokes or their own colors → one size and stroke, the color of their text role.
- Icons off the column → the same icon box width and gap to the label in every row.
- A sparkle for anything AI → remove, or a plain icon only where it explains something.
- An icon before every title or section label → keep only icons that help recognition.

## Spacing and alignment

- Off-scale values (13px, 7px, 31px) → steps of the spacing scale.
- Rows of one list with different heights or gaps; sibling cards with different padding → one size.
- Groups closer to their neighbours than to their own items → smaller gaps inside a group, larger between groups.
- Icons, labels or figures nudged off their line → one column each; figures right-aligned.
- Big empty band above a section and cramped space below → balanced rhythm.

## Copy

- Greeting headlines (`Welcome back, Anna! 👋`) → the page, object or period as the title.
- Exclamation marks in interface text → plain statements.
- Changes without a reference (`+12%`) → `+12% vs last month`.
- Wordy placeholders (`Search anything...`) → `Search`.
- Hype words (seamless, effortless, supercharge, unlock, magic, all-in-one) and `AI-powered`
  everywhere → what the thing actually does.
- Trailing periods on headings, labels and buttons → none; multi-sentence paragraphs keep them.
- Placeholder-looking data (`$123,456`, `[X]`, `Lorem`) → plausible values.
- Unverifiable claims (`Trusted by 10,000+ teams`, `10x faster`, unsourced stars) → ask; keep only
  confirmed claims, stated quietly and specifically.
- `PRO`, `New ✨`, `Beta 🚀` badges on everything → remove, or one quiet text badge where the product needs it.

## Components and data

- Every element a full pill → radius by element size; inner radius = outer radius − padding, not below
  the smallest token step.
- Glowing pills for counts, plans, shortcuts or status → quiet text, a keycap for shortcuts, a status dot.
- Numbered markers on non-sequential content → no numbers.
- Identical cards side by side with the same content as the default structure → varied widths and kinds:
  compact stats above one main chart, a wide chart beside a narrow list.
- Stat cards padded with sparklines, mini bars or icons as filler → label, figure and change with its reference.
- A big-number hero with a small label and a gradient accent → a figure in the normal type scale with its context.
- Several same-size charts competing → one main chart; other data smaller and different in kind
  (ranked list, short table).
- Rainbow, glowing or pill-shaped bars; uppercase axis labels; every series in a shade of the accent →
  muted grid and labels, neutral steps, the accent on the one series or period that matters.
- A chart type that does not fit the data → trend as a line, comparison as bars, share as one stacked bar
  or a list with bars, single goal as a progress bar.
- Active state as a gradient with a glow → a small surface step with a hairline.
- Logo as a gradient tile, glossy orb or sparkle with a gradient wordmark → the product name in the
  interface family plus a flat one-color mark if one exists.

## Pages and heroes

- A pill badge above the headline (`✨ Introducing X 2.0`) → remove, or a quiet link for real news.
- A headline that fits any product → what this product does for whom, in its own nouns.
- Everything stacked and centered by default → an asymmetric split or text over a large product view.
- Three or more buttons, or chips and avatar rows under the actions → one primary, at most one secondary action.
- Feature cards with an emoji, a bold title and a vague line each → fewer features, concrete copy.
- An app shell shrunk into a narrow centered column → real app proportions with fluid content.

## Imagery

- Glossy blobs, orbs, nebulas, chrome liquid, floating cubes, glowing grids, robots or brains →
  the product itself or one concrete subject from the product's world.
- Text, buttons or logos baked into an image → real text in the page.
- An image with a hard edge on a background of a different color → edges matched to the page.
- A visual on every section → one visual where it helps.
- Dashboards and app screens get their richness from product content (a chart drawn with care, real
  objects, people, photos), not generated decoration.

## Motion

- Looping pulse, ping, shimmer or breathing glow on things that are not live → static.
- Transitions on all properties; hover scale on cards; bouncy springs → name the properties (color,
  background, border, opacity, transform); one easing curve; a small press scale at most.
- Everything entering on load from different directions → at most one short fade-and-rise with a small stagger.
- Parallax and elements floating on scroll → static layout.
- Animated width, height, top, left, margins or large blurs → transform and opacity.

## Template look

Not defects by themselves: these are what a cleaned-up screen falls back to when nobody decided.
Check for them after corrections.

- Pure grey page, a default font and the old brand color on one button, on a product whose world is
  warm or bright → neutrals tinted toward the product's world and an accent taken from it.
- A screen where another product's name would fit as well → push the direction harder in copy,
  imagery and the signature element.
- A hero or empty-state visual that is a generic picture or an empty box → a product preview built
  from the kit or a subject from the product's world.
- Every project with the same layout, type and palette → let the direction choose.

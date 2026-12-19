# UI contract: feature

BRD: [path]. Brand: [path]. Layout: [name].

## Sources and scope
Exact requirement IDs/sections. Unknowns and assumptions separately labelled.

## Screens and states
For each: ID, BRD requirement, entry condition, content, actions, story path/export,
mobile and long-content variants. Explain non-applicable states.

## Events and transitions
Document each event, source state, guard and destination or external effect.
Focus changes, cancel/retry and scenario reset where applicable.

## Components and layout
Mapping of each UI element to a kit component and its variant/size, chosen by role.
Extended components (new variant, size or slot) and new components, each with the reason.
Use the actual API from source or the generated catalog.
Screen-local fragments: each template fragment or non-arrangement style kept in the screen,
with the specific reason it is not a kit component. Empty when the screen only composes the kit.

## Implementation decisions
Choices made while building that refine this contract: responsive thresholds, column order, copy,
data derivations and demo simplifications, each with its reason. Keep this section current.

## Acceptance
Each BRD acceptance criterion and the story or transition that demonstrates it.
Results of checks belong in the handoff, not here.

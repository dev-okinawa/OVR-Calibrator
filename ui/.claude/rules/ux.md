# User experience

Design what users of this kind of product already expect, then what the brief adds. Use every screen
as its users would before delivery: anything that looks interactive works, and every state leaves a
clear way forward.

- Conventions: follow the established patterns of the product category and platform for structure,
  navigation, controls and wording. Deviate only for a reason recorded in the brief or contract.
- Nothing dead: every element that looks clickable does something sensible, every screen is reachable
  through the product's own navigation, and prototypes connect screens the way the product would.
- Continuity: saved data appears wherever the product shows it, across screens. The address reflects
  the current view, so back, forward and reload work; one router owns it.
- Orientation and feedback: users always know where they are, what is happening and what just
  happened; slow actions show progress, actions without a visible effect confirm their result.
  Sticky or fixed elements never cover the focused element or the content it scrolls to.
- Recovery: errors say what happened and how to fix it, keep the user's input and offer the next step.
  Destructive or irreversible actions state the consequence first; unsaved work is never lost silently.
- States: every region has a useful loading, empty, no-results, error and partial-data state, each with
  a next action.
- Effort: the main task takes the fewest steps; defaults fit the common case; large collections can be
  searched, filtered and sorted; repeated work can be done in bulk.
- Consistency: the same action has the same name, place and look everywhere; screens of a kind follow
  their page pattern and the product's domain terms.
- Content: say the specific thing (numbers with units and period, dates with context, names rather than
  IDs); shortened text stays available in full.
- Walk-through: before delivery, go through the main journey and its failure paths as each role, on
  desktop and phone, and fix friction; record deliberate trade-offs in the contract. A trade-off narrows
  what the prototype simulates; it never excuses lost input, a dead end or a missing state.

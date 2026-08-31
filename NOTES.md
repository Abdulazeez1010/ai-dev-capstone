# NOTES.md — FE-05 Accessible Component Fundamentals

Comparing hand-built `playground/` components (Disclosure, Tabs, Modal) against
shadcn/ui's `dialog` and `tabs`, both built on Base UI underneath.

## Gap 1: Focus trap and keyboard navigation are entirely absent from shadcn's
generated source — because they live in the underlying library, not the file
you can see

My `ModalDialog.tsx` hand-writes the focus trap: capturing focus on open,
querying all focusable elements inside the dialog, and manually cycling
Tab/Shift+Tab between the first and last one. Searching shadcn's generated
`dialog.tsx` for `focus`, `trap`, `Tab`, or `Escape` turns up nothing — none
of that logic is visible in the file. It's implemented inside the imported
`@base-ui/react/dialog` package instead. Same pattern in `tabs.tsx`: my
version hand-writes `ArrowRight`/`ArrowLeft` handling and roving `tabIndex`;
shadcn's generated `tabs.tsx` has no `ArrowRight`/`ArrowLeft`/`keydown`
references at all — that behavior comes from Base UI's `Tabs` primitive.

The practical lesson: shadcn's actual value isn't "pre-built accessible
components" in the way I assumed going in — it's a styling/composition layer
over a library (Base UI) that does the accessibility engineering. "Open code
you can read" is true of the file shadcn drops into your project, but the
interaction logic that matters most for this assignment's eval criteria
(keyboard operation, focus trapping) is one level deeper than that file.

## Gap 2: Portal rendering — a structural difference my version doesn't have
at all

shadcn's dialog wraps its content in a `DialogPortal` component, which
renders the dialog's DOM elsewhere in the tree (near `<body>`), not in place
where the component is written in JSX. My `ModalDialog` renders its
`<div role="dialog">` directly in the component tree, wherever that
component happens to sit.

This isn't just a stylistic difference — it has a real failure mode mine is
exposed to: if `ModalDialog` is ever rendered inside a parent container with
`overflow: hidden` or its own `z-index` stacking context (a card, a sidebar,
anything with clipped overflow), my dialog could get visually cut off or
trapped behind other content. A portal sidesteps this by escaping the parent
DOM structure entirely. I didn't consider this at all when hand-building the
modal, since the ARIA Authoring Practices pattern I coded against describes
the required *roles and keyboard behavior*, not *where in the DOM the markup
should physically live* — that's a rendering concern separate from the ARIA
spec.

## Smaller observations

- shadcn's dialog and tabs both use `data-open`/`data-closed` attributes
  (set by Base UI as state changes) paired with Tailwind animation utilities
  (`animate-in`, `fade-in-0`, `zoom-in-95` / `animate-out`, `fade-out-0`,
  `zoom-out-95`). My version has an instant, non-animated open/close — a
  real UX difference, though not an accessibility one.
- Both my hand-built components and shadcn's use real semantic elements
  (`<button>`, correct `role` attributes) rather than generic `<div>`s with
  ARIA roles bolted on — this part I got right without needing the library.

## Takeaway

Building these by hand first was worth it specifically because it made the
shadcn comparison legible: I could recognize exactly which pieces (focus
trap, arrow-key roving) I'd hand-written and go looking for their absence in
the generated source, rather than reading shadcn's code cold and not knowing
which parts mattered. The assignment's premise held up in practice — I
couldn't have spotted these two gaps without having implemented the same
behavior myself first.
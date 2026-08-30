# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

This repo is in scaffolding stage: no application code exists yet (no `package.json`). When you initialize the project, use the stack below and wire up standard scripts (`dev`, `build`, `start`, `lint`) via `create-next-app` with the TypeScript and Tailwind flags rather than hand-rolling config. Update this file with real commands (including how to run a single test) once a test runner is chosen and configured — do not leave stale/guessed commands here.

## Stack

- **Frontend**: React + TypeScript, Next.js (App Router unless a reason emerges to use Pages Router), Tailwind CSS
- **Backend**: Node.js/Express, only added when a need arises that Next.js API routes/route handlers can't cleanly cover (e.g. a standalone service). Prefer Next.js route handlers for backend needs that live alongside the frontend.

## Conventions

### Naming

- **Components**: PascalCase, one component per file, filename matches component name (`UserCard.tsx`).
- **Hooks**: camelCase prefixed with `use` (`useAuthSession.ts`).
- **Non-component files** (utils, lib, config): kebab-case (`format-date.ts`).
- **Folders**: kebab-case.
- **Variables/functions**: camelCase.
- **Types/interfaces**: PascalCase, no `I` prefix (`UserProfile`, not `IUserProfile`).
- **Constants**: UPPER_SNAKE_CASE for true constants (`MAX_RETRIES`); camelCase for config-like objects.
- **Tailwind**: prefer utility classes inline; extract to a component only when a class combination repeats across files, not preemptively.

### Commits

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<optional scope>): <description>
```

Common types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`. Use an imperative, present-tense description (`add`, not `added`/`adds`). Breaking changes get a `!` after the type/scope (`feat(api)!: ...`) plus a `BREAKING CHANGE:` footer.



## FE-03 drill rules

Learned from comparing a vague vs. precise AI prompt for a patient registration form (see WORKFLOW.md). Each rule ties to a specific bug it prevents.

1. **Every prompt for a DigiHealth-facing form must state the target locale (Nigeria) and the specific field list — never leave field selection to the model's default assumptions.** An unscoped prompt produced a US-shaped form with an SSN field and a ZIP code regex that rejected every valid Nigerian postal code while accepting a US one.

2. **If an AI reports it "fixed" an ambiguity by editing a test, verify the underlying component changed too.** One round's AI resolved an ambiguous `getByLabelText` test failure by switching to `getAllByLabelText(...)[index]` — but the two form fields it was disambiguating still shared an identical accessible name in the actual UI, confirmed via the browser's Accessibility inspector.

3. **A generated component isn't done until it's been run standalone in the browser, not just type-checked or unit-tested.** Both drill rounds compiled and passed tests in isolation while failing to render until an entry point (`index.html`/`main.tsx`) was added by hand.
# WORKFLOW.md — FE-03 AI-assisted workflow drill

**Feature:** Patient registration form for DigiHealth (Feature 1 — Patient Record Management).
**Round 1 prompt:** "Build a patient registration form." (single sentence, no context, fresh Claude Desktop session)
**Round 2 prompt:** DigiHealth context, Nigeria-specific field list, named validation library (react-hook-form + zod), accessibility constraints, example behavior, and an explicit verification step (write tests, run them, confirm passing) — fresh session, branched off `main` independently of round 1.

## Correctness

Round 1 produced a five-section wizard (Personal / Contact / Insurance / Emergency / Medical History) with real validation logic — email regex, phone regex, per-section required-field checks — but two specific bugs surfaced only through manual testing: date of birth accepted future dates (the check only verified presence, not range), and the ZIP code field used a US-only regex (`^\d{5}(-\d{4})?$`) that rejected every valid Nigerian postal code I tried, while accepting a US ZIP. That second bug is not cosmetic — it makes the form unusable for the country DigiHealth is actually built for, produced by a prompt that gave the model no geographic context at all.

Round 2, given the Nigerian field list explicitly, correctly rejected future dates of birth, validated Nigerian phone formats (`0XXXXXXXXXX` / `+234XXXXXXXXXX`) on both phone fields, and had no equivalent geography bug because there was no US-shaped field (ZIP/SSN/insurance) to get wrong in the first place — the prompt didn't give the model room to invent them.

## Accessibility

Round 1 associated labels correctly via the wrapping `<label>` pattern, and keyboard-only tabbing through the form worked. It never used `<fieldset>`/`<legend>` grouping, and error text had no `role="alert"` or `aria-live` wiring — errors were visually present but not confirmed to be announced to screen readers.

Round 2 explicitly added `aria-describedby` linking each input to a `role="alert"` error span, and wrapped each section in `<fieldset><legend>`. However, verifying this in the browser's Accessibility inspector showed the fix is incomplete: the two "Phone number" fields (contact section and emergency contact section) still compute to the **identical accessible name** — "Phone number," labeled by the `<label for=>` association alone. The `<legend>` text is not folded into the accessible name computation; it's read on landmark/region entry by some screen readers, not on every Tab stop. The AI's own summary flagged this ambiguity (it originally hit it in its own test authoring, via an ambiguous `getByLabelText` call) and described its `<fieldset>` fix as resolving it — testing showed it only partially does. A user tabbing linearly through the form with a screen reader still hears "Phone number" twice with no differentiator at the point they land on the field.

## Edge cases

Round 1: zero test coverage, so every edge case (future DOB, ZIP format, empty submission) was found by hand rather than caught automatically. Empty-field submission was correctly blocked.

Round 2 shipped with 6 passing vitest + RTL tests (required-field validation, future-DOB rejection, invalid-phone rejection, invalid-email rejection, successful submission, international phone format). Running the suite myself confirmed all 6 pass. Getting to a working test run required a clean `node_modules` reinstall first — switching git branches doesn't reset installed packages, and a version mismatch from round 1's install (React 19 got pulled in un-pinned) caused an ERESOLVE warning until I ran `rm -rf node_modules package-lock.json && npm install` fresh. That's an operational finding specific to comparing two AI-generated branches in the same repo, not a code bug in either round.

## Review effort

Round 1 took a minute to generate and looked complete at a glance — full multi-step wizard, animated progress bar, icon library. The real cost showed up afterward: the repo's `package.json` was essentially empty (no React, no build tool, no Tailwind, no test runner), so getting the generated file to even render required installing five packages, writing `vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `index.html`, and `main.jsx` by hand, plus fixing a Tailwind v4 PostCSS breaking change mid-setup. None of that setup cost was visible in the "output" — it only appeared once I tried to run it.

Round 2 took longer to write (the prompt itself is ~15x longer than round 1's) and still required its own dependency install and an `index.html`/`main.tsx` entry point the AI didn't provide — plus one avoidable debugging cycle from a wrong default-export/named-export guess on my part. But the component's actual logic — validation, accessibility wiring — needed no manual fixes; the gaps that remained (the phone-label ambiguity) were ones the tests couldn't catch by design, since RTL's `getByLabelText` matched them by visible label text same as a real user would, and it took a manual DevTools accessibility check to surface it, not the automated suite.

## The one thing worth remembering

Both rounds required real manual setup work that neither prompt anticipated — that surprised me going in; I expected round 2's precision to also cover environment/scaffolding, and it didn't, because I didn't ask it to. The bigger lesson is that round 2's verification step (6 green tests) created a false sense of "done" until I went and manually checked something outside what the tests covered — the accessible-name computation for the two phone fields. Passing tests confirm what you told the AI to test for; they say nothing about what you didn't think to specify. The AI even correctly flagged the ambiguity in its own summary and still shipped a fix that only partially worked — which is itself the clearest argument for treating a "tests pass" message as a starting point for verification, not the end of it.
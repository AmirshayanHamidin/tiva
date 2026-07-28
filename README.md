# Tiva

Tax and visa paperwork autopilot for immigrants. Built by an F-1 student who filed the 1040-NR the hard way.

**Live:** https://tivatax.netlify.app

![Tiva residency check result](shot_desktop_result.png)

## What the prototype does

- Determines US tax residency for tax year 2025: green card test, exempt individual rules (5 calendar years for F and J students, the 2 of 6 lookback for J teachers and researchers), the substantial presence test with exempt year days correctly excluded, and dual status detection for mid year arrivals.
- Produces the correct federal form checklist (Form 1040-NR, Form 8843, Form 1040) with plain language reasons.
- Flags the FICA refund most nonresident students never learn about (Form 843 + 8316).
- Applies student treaty benefits verified against IRS Publications 901 and 4011 for 15 countries, including honest "no treaty" answers for Iran, Vietnam, Taiwan and Nepal.
- Drafts a line by line 1040-NR tax estimate using 2025 figures, including the $15,750 standard deduction set retroactively by the One Big Beautiful Bill Act (Public Law 119-21) for India treaty students.

## Engineering

- `tiva_logic.js` — dependency free rules engine, every figure carries a source comment.
- `test_logic.js` — 40 automated checks covering residency edges, treaty math and bracket calculations verified by hand. Run with `node test_logic.js`.
- `index.html` — the entire product, one file, no build step. Sources for every figure are documented in `VERIFICATION.md`.

## Honest limits

Prototype quality: single filer rates only, all income treated as effectively connected, no itemized deductions, no state computation, closer connection exception and the J foreign employer exception out of scope. Not tax or legal advice.

## Roadmap

The return is the wedge, the relationship is the company: full interview flow producing an actual 1040-NR, then OPT applications, H-1B document preparation, and a decade of immigration paperwork in one place.


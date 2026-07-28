# TIVA — Sprint 3 Verification Report
July 27, 2026. Automated verification pass against official sources. All files in this folder are current.

## Corrections applied

1. Standard deduction, TY2025 single filers: was $15,000 in the code, corrected to $15,750.
   Reason: the One Big Beautiful Bill Act (Public Law 119-21, signed July 4, 2025) retroactively raised it.
   Sources: IRS OBBB provisions page (eitc.irs.gov), IRS newsroom IR-2025-103, Kiplinger.
   Effect: India treaty students now get the correct larger deduction, test updated (30,000 wages, taxable 14,250).

2. 2025 brackets confirmed correct, no change: 10% to 11,925, 12% to 48,475, 22% to 103,350,
   24% to 197,300, 32% to 250,525, 35% to 626,350, 37% above. Per Rev. Proc. 2024-40 figures, unchanged by OBBBA.

## Treaty table expanded and verified

Source: IRS Publication 901 quick reference table (Income Code 20, student wage exemptions) and IRS Publication 4011 (Rev. 10-2025).

Encoded with fixed wage exclusions: China 5,000 (Art. 20(c), no time limit, survives residency), Bangladesh 8,000,
South Korea 2,000, France 5,000, Germany 9,000 (4 year limit, retroactive loss caution shown in UI), Spain 5,000,
Thailand 3,000, Philippines 3,000, Pakistan 5,000. India: standard deduction path (Art. 21(2)).
Encoded as no treaty or no student wage article: Iran, Vietnam, Taiwan (explicitly excluded from the China treaty),
Nepal, Japan (2003 treaty covers only certain payments from abroad).

The country dropdown now lists all 15 plus Other, roughly the top international student origin countries.

## Benchmark status

40 of 40 checks passing, up from 34. New checks: Bangladesh and South Korea exclusion math, Vietnam no treaty,
Germany retroactive caution propagates to the UI line, Taiwan exclusion note, India at the corrected deduction.

## Not done in this pass, needs a human or a longer session

- Waitlist form endpoint (needs an account only the founder can create).
- The remaining checklist in TIVA_PLAN.md and SPRINT2_REPORT.md: deploy the NEW index.html, videos, submission before 7 PM.


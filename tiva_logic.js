// Tiva rules engine v2 — tax year 2025, based on IRS Pub 519. Simplifications noted inline.
// Student wage-exemption treaty table (Income Code 20), VERIFIED against IRS Pub 901 quick reference
// and IRS Pub 4011 (Rev. 10-2025). amt: fixed annual wage exclusion, 'STD': standard deduction instead,
// null: no student wage exemption. retro: benefits lost retroactively if limits exceeded.
var TREATIES = {
  CN: { amt: 5000, text: 'US-China treaty, Article 20(c): up to $5,000 of wages exempt per year for students, no time limit, and it survives becoming a resident. Qualifying scholarship grants can be fully exempt under Article 20(b). Not available to residents of Hong Kong, Macao or Taiwan.' },
  IN: { amt: 'STD', text: 'US-India treaty, Article 21(2): students from India can claim the standard deduction ($15,750 for 2025), which most other nonresidents cannot.' },
  BD: { amt: 8000, text: 'US-Bangladesh treaty, Article 21(2): up to $8,000 of wages exempt per year for students (2 year limit for apprentices).' },
  KR: { amt: 2000, text: 'US-South Korea treaty, Article 21(1): up to $2,000 of wages exempt per year for students, 5 year limit.' },
  FR: { amt: 5000, text: 'US-France treaty, Article 21(1): up to $5,000 of wages exempt per year for students, 5 year limit.' },
  DE: { amt: 9000, retro: true, text: 'US-Germany treaty, Article 20(4): up to $9,000 of wages exempt, 4 year limit, CAUTION, benefits are lost retroactively if limits are exceeded.' },
  ES: { amt: 5000, text: 'US-Spain treaty, Article 22(1): up to $5,000 of wages exempt per year for students, 5 year limit.' },
  TH: { amt: 3000, text: 'US-Thailand treaty, Article 22(1): up to $3,000 of wages exempt per year for students, 5 year limit.' },
  PH: { amt: 3000, text: 'US-Philippines treaty, Article 22(1): up to $3,000 of wages exempt per year for students, 5 year limit.' },
  PK: { amt: 5000, text: 'US-Pakistan treaty, Article XIII(1): up to $5,000 of wages exempt per year for students, no time limit.' },
  IR: { amt: null, text: 'There is no US-Iran income tax treaty. Full nonresident rules apply, no treaty relief.' },
  VN: { amt: null, text: 'There is no US-Vietnam income tax treaty in force. Full nonresident rules apply.' },
  TW: { amt: null, text: 'No US-Taiwan income tax treaty, and the US-China treaty explicitly excludes residents of Taiwan.' },
  NP: { amt: null, text: 'There is no US-Nepal income tax treaty. Full nonresident rules apply.' },
  JP: { amt: null, text: 'The US-Japan treaty (2003) has no wage exemption for students, only certain payments from abroad are covered (Article 19).' }
};
function isExemptStudentYear(firstYear, year) {
  if (!firstYear || year < firstYear) return false;
  return (year - firstYear + 1) <= 5; // F/J/M/Q students: any part of 5 calendar years (lifetime)
}
function determine(input) {
  var TY = 2025;
  var visa = input.visa, firstYear = +input.firstYear;
  var d25 = +input.d25 || 0, d24 = +input.d24 || 0, d23 = +input.d23 || 0;
  var hasIncome = !!input.hasIncome, country = input.country || 'OTHER';
  var greenCard = !!input.greenCard;
  var jPriorExemptYears = +input.jPriorExemptYears || 0; // of 2019-2024, for J researchers
  var notes = [];

  // Green card test trumps everything
  if (greenCard) {
    return {
      year: TY, status: 'RESIDENT ALIEN', resident: true, exempt: false, spt: null,
      forms: [{ name: 'Form 1040', why: 'Green card holders are resident aliens under the green card test, regardless of days present.' }],
      treaty: 'Treaty benefits for residents are limited by saving clauses. The full product checks yours.',
      notes: ['If you hold foreign bank accounts over $10,000 combined, FBAR (FinCEN 114) may also apply.']
    };
  }

  var exemptNow = false, e24 = false, e23 = false;
  if (visa === 'F1' || visa === 'J1S') {
    exemptNow = isExemptStudentYear(firstYear, TY);
    e24 = isExemptStudentYear(firstYear, 2024);
    e23 = isExemptStudentYear(firstYear, 2023);
    if (exemptNow) notes.push('You are an "exempt individual" for 2025 (first 5 calendar years as a student), so your days do not count toward the substantial presence test.');
  } else if (visa === 'J1R') {
    // Proper 2-of-6 lookback: not exempt in 2025 if exempt during any part of 2 of the preceding 6 calendar years
    exemptNow = jPriorExemptYears < 2;
    e24 = firstYear <= 2024 && (2024 - firstYear + 1) <= 2; // approximation for day-zeroing
    e23 = firstYear <= 2023 && (2023 - firstYear + 1) <= 2;
    if (exemptNow) notes.push('You are an "exempt individual" for 2025: you were exempt in fewer than 2 of the previous 6 calendar years (teacher/trainee rule, simplified, the foreign employer exception is in the full product).');
    else notes.push('Teacher/trainee lookback: exempt in 2 of the last 6 years already, so your days count in 2025.');
  }

  var resident, sptDetail = null;
  if (exemptNow) resident = false;
  else {
    var c24 = e24 ? 0 : d24, c23 = e23 ? 0 : d23;
    if (e24 || e23) notes.push('Days from your exempt individual years were excluded from the test, as the IRS requires.');
    var weighted = d25 + c24 / 3 + c23 / 6;
    resident = d25 >= 31 && weighted >= 183;
    sptDetail = { d25: d25, c24: Math.round((c24 / 3) * 10) / 10, c23: Math.round((c23 / 6) * 10) / 10, total: Math.round(weighted * 10) / 10 };
  }

  // Dual-status detection (heuristic)
  if (resident && firstYear === TY) {
    notes.push('Dual-status alert: your residency likely started partway through 2025, so 2025 is probably a dual-status year with a split return. The full product handles the split, talk to a professional for this year.');
  }

  var forms = [];
  if (resident) {
    forms.push({ name: 'Form 1040', why: 'You meet the substantial presence test, so you file as a resident for tax purposes.' });
    notes.push('If you hold foreign bank accounts over $10,000 combined, FBAR (FinCEN 114) may also apply.');
  } else {
    if (hasIncome) forms.push({ name: 'Form 1040-NR', why: 'Nonresident aliens with US income file this, not the regular 1040. TurboTax does not support it.' });
    if (exemptNow) forms.push({ name: 'Form 8843', why: 'Required for every exempt individual, even with zero income.' });
    if (!hasIncome && !exemptNow) forms.push({ name: 'Likely no federal filing', why: 'No US income and no exempt individual status generally means no federal return, but verify state rules.' });
  }
  if (!resident && hasIncome && (visa === 'F1' || visa === 'J1S')) {
    notes.push('FICA: nonresident students are exempt from Social Security and Medicare tax. If your employer withheld it, it is refundable (Form 843 + 8316).');
  }

  var t = TREATIES[country];
  var treaty = t ? t.text : 'The US has income tax treaties with roughly 66 countries. The full product checks yours automatically (see IRS Publication 901).';

  notes.push('State returns (like California) follow separate residency rules. Tiva will prepare those too.');

  return { year: TY, status: resident ? 'RESIDENT ALIEN' : 'NONRESIDENT ALIEN', resident: resident, exempt: exemptNow, spt: sptDetail, forms: forms, treaty: treaty, notes: notes };
}

// --- 2025 tax estimate (single / NR rates), prototype quality ---
var BRACKETS_2025 = [
  [0, 0.10], [11925, 0.12], [48475, 0.22], [103350, 0.24],
  [197300, 0.32], [250525, 0.35], [626350, 0.37]
];
// VERIFIED July 27, 2026: OBBBA (Public Law 119-21, signed July 4, 2025) retroactively raised the
// TY2025 standard deduction to $15,750 single / MFS (source: irs.gov OBBB provisions page, eitc.irs.gov).
// Brackets below match Rev. Proc. 2024-40 figures (10% top $11,925 ... 37% above $626,350), unchanged by OBBBA.
var STD_DEDUCTION_2025 = 15750;
function taxFromBrackets(taxable) {
  if (taxable <= 0) return 0;
  var tax = 0;
  for (var i = 0; i < BRACKETS_2025.length; i++) {
    var lo = BRACKETS_2025[i][0], rate = BRACKETS_2025[i][1];
    var hi = (i + 1 < BRACKETS_2025.length) ? BRACKETS_2025[i + 1][0] : Infinity;
    if (taxable > lo) tax += (Math.min(taxable, hi) - lo) * rate;
    else break;
  }
  return Math.round(tax);
}
function estimate1040NR(input) {
  var wages = Math.max(0, +input.wages || 0);
  var scholarship = Math.max(0, +input.scholarship || 0); // taxable, non-tuition portion
  var withheld = Math.max(0, +input.withheld || 0);
  var country = input.country || 'OTHER';
  var isStudent = !!input.isStudent;
  var lines = [];
  var treatyExclusion = 0, deduction = 0;

  lines.push({ label: 'Wages (W-2 box 1)', amt: wages });
  lines.push({ label: 'Taxable scholarship (1042-S, non tuition portion)', amt: scholarship });
  var gross = wages + scholarship;

  var tr = TREATIES[country];
  if (tr && typeof tr.amt === 'number' && isStudent) {
    treatyExclusion = Math.min(tr.amt, gross);
    lines.push({ label: 'Treaty exclusion (' + country + ' student article)' + (tr.retro ? ' CAUTION retroactive limits' : ''), amt: -treatyExclusion });
  }
  if (country === 'IN' && isStudent) {
    deduction = Math.min(STD_DEDUCTION_2025, Math.max(0, gross - treatyExclusion));
    lines.push({ label: 'Standard deduction, US-India Art. 21(2)', amt: -deduction });
  } else {
    lines.push({ label: 'Standard deduction', amt: 0, note: 'not available to most nonresidents' });
  }

  var taxable = Math.max(0, gross - treatyExclusion - deduction);
  var tax = taxFromBrackets(taxable);
  var balance = Math.round(withheld - tax);
  return {
    lines: lines,
    taxable: taxable,
    tax: tax,
    withheld: withheld,
    refund: balance >= 0 ? balance : 0,
    owed: balance < 0 ? -balance : 0
  };
}
if (typeof module !== 'undefined') module.exports = { determine: determine, estimate1040NR: estimate1040NR, taxFromBrackets: taxFromBrackets };


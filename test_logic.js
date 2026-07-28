var L = require('./tiva_logic.js');
function forms(r){ return r.forms.map(function(f){return f.name;}).join(', '); }
var pass = 0, total = 0;
function T(name, got, want){ total++; var ok = JSON.stringify(got)===JSON.stringify(want);
  console.log((ok?'PASS':'FAIL')+'  '+name+(ok?'':'  got='+JSON.stringify(got)+' want='+JSON.stringify(want))); if(ok)pass++; }

// --- Residency: F-1 students (5-year rule) ---
var r1 = L.determine({visa:'F1',firstYear:2024,d25:365,d24:140,d23:0,hasIncome:true,country:'CN'});
T('F1 yr2 status', r1.status, 'NONRESIDENT ALIEN');
T('F1 yr2 forms', forms(r1), 'Form 1040-NR, Form 8843');
var r2 = L.determine({visa:'F1',firstYear:2021,d25:365,d24:365,d23:365,hasIncome:true,country:'OTHER'});
T('F1 yr5 (2021 start) still exempt', r2.status, 'NONRESIDENT ALIEN');
var r3 = L.determine({visa:'F1',firstYear:2020,d25:365,d24:365,d23:365,hasIncome:true,country:'OTHER'});
T('F1 yr6 (2020 start) resident', r3.status, 'RESIDENT ALIEN');
T('F1 yr6 forms', forms(r3), 'Form 1040');
var r4 = L.determine({visa:'F1',firstYear:2019,d25:365,d24:365,d23:365,hasIncome:true,country:'OTHER'});
T('F1 2019 start, 2023 exempt-day zeroing (SPT=486.7)', r4.spt.total, 486.7);
var r5 = L.determine({visa:'F1',firstYear:2020,d25:20,d24:100,d23:0,hasIncome:true,country:'OTHER'});
T('F1 past exempt but <31 days = NR', r5.status, 'NONRESIDENT ALIEN');
T('F1 past exempt NR forms (no 8843)', forms(r5), 'Form 1040-NR');
var r6 = L.determine({visa:'F1',firstYear:2025,d25:200,d24:0,d23:0,hasIncome:false,country:'IR'});
T('F1 new, no income = 8843 only', forms(r6), 'Form 8843');
T('Iran = no treaty text', r6.treaty.indexOf('no US-Iran') > -1 || r6.treaty.indexOf('There is no US-Iran') > -1, true);

// --- J-1 students mirror F-1 ---
var r7 = L.determine({visa:'J1S',firstYear:2023,d25:365,d24:365,d23:200,hasIncome:true,country:'IN'});
T('J1 student yr3 = NR', r7.status, 'NONRESIDENT ALIEN');

// --- J-1 researchers: 2-of-6 lookback ---
var r8 = L.determine({visa:'J1R',firstYear:2025,jPriorExemptYears:0,d25:300,d24:0,d23:0,hasIncome:true,country:'OTHER'});
T('J1R yr1, 0 prior exempt = NR exempt', r8.status, 'NONRESIDENT ALIEN');
T('J1R yr1 forms', forms(r8), 'Form 1040-NR, Form 8843');
var r9 = L.determine({visa:'J1R',firstYear:2023,jPriorExemptYears:2,d25:365,d24:365,d23:365,hasIncome:true,country:'OTHER'});
T('J1R 2 prior exempt yrs = days count, resident', r9.status, 'RESIDENT ALIEN');
var r10 = L.determine({visa:'J1R',firstYear:2024,jPriorExemptYears:1,d25:365,d24:300,d23:0,hasIncome:true,country:'OTHER'});
T('J1R only 1 prior exempt = still exempt = NR', r10.status, 'NONRESIDENT ALIEN');

// --- H-1B / SPT mechanics ---
var r11 = L.determine({visa:'H1B',firstYear:2025,d25:365,d24:0,d23:0,hasIncome:true,country:'OTHER'});
T('H1B full year = resident', r11.status, 'RESIDENT ALIEN');
var r12 = L.determine({visa:'H1B',firstYear:2025,d25:60,d24:0,d23:0,hasIncome:true,country:'OTHER'});
T('H1B Nov arrival = NR', r12.status, 'NONRESIDENT ALIEN');
var r13 = L.determine({visa:'H1B',firstYear:2023,d25:100,d24:200,d23:150,hasIncome:true,country:'OTHER'});
T('H1B multiyear weighted (100+66.7+25=191.7) = resident', r13.status, 'RESIDENT ALIEN');
T('H1B weighted total', r13.spt.total, 191.7);
var r14 = L.determine({visa:'H1B',firstYear:2023,d25:100,d24:100,d23:100,hasIncome:true,country:'OTHER'});
T('H1B weighted 150 = NR', r14.status, 'NONRESIDENT ALIEN');

// --- Green card test ---
var r15 = L.determine({visa:'F1',firstYear:2024,d25:10,d24:0,d23:0,hasIncome:false,country:'CN',greenCard:true});
T('Green card trumps all = resident', r15.status, 'RESIDENT ALIEN');
T('Green card forms', forms(r15), 'Form 1040');

// --- Dual-status detection ---
var r16 = L.determine({visa:'H1B',firstYear:2025,d25:200,d24:0,d23:0,hasIncome:true,country:'OTHER'});
T('H1B mid-2025 arrival flags dual-status', r16.notes.join(' ').indexOf('Dual-status') > -1, true);
T('...and is resident', r16.status, 'RESIDENT ALIEN');
var r17 = L.determine({visa:'H1B',firstYear:2023,d25:365,d24:365,d23:365,hasIncome:true,country:'OTHER'});
T('Established resident, no dual-status flag', r17.notes.join(' ').indexOf('Dual-status') === -1, true);

// --- FICA note targeting ---
T('F1 NR w/ income gets FICA note', r1.notes.join(' ').indexOf('FICA') > -1, true);
T('H1B resident gets no FICA note', r11.notes.join(' ').indexOf('FICA') === -1, true);

// --- Tax estimate module ---
var e1 = L.estimate1040NR({wages:30000, scholarship:0, withheld:4000, country:'OTHER', isStudent:true});
T('Estimate: 30k other country tax', e1.tax, 3362);
T('Estimate: refund', e1.refund, 638);
var e2 = L.estimate1040NR({wages:30000, scholarship:0, withheld:2000, country:'CN', isStudent:true});
T('China: 5k excluded, taxable 25k', e2.taxable, 25000);
T('China: tax on 25k', e2.tax, 2762);
T('China: owes', e2.owed, 762);
var e3 = L.estimate1040NR({wages:30000, scholarship:0, withheld:2000, country:'IN', isStudent:true});
T('India: std deduction $15,750 (OBBBA), taxable', e3.taxable, 14250);
var e5 = L.estimate1040NR({wages:12000, scholarship:0, withheld:0, country:'BD', isStudent:true});
T('Bangladesh: $8,000 excluded', e5.taxable, 4000);
var e6 = L.estimate1040NR({wages:12000, scholarship:0, withheld:0, country:'KR', isStudent:true});
T('South Korea: $2,000 excluded', e6.taxable, 10000);
var e7 = L.estimate1040NR({wages:12000, scholarship:0, withheld:0, country:'VN', isStudent:true});
T('Vietnam: no treaty, nothing excluded', e7.taxable, 12000);
var e8 = L.estimate1040NR({wages:12000, scholarship:0, withheld:0, country:'DE', isStudent:true});
T('Germany: $9,000 excluded with retro caution', e8.taxable, 3000);
T('Germany line carries caution', e8.lines.some(function(l){return String(l.label).indexOf('CAUTION')>-1;}), true);
var rT = L.determine({visa:'F1',firstYear:2025,d25:200,d24:0,d23:0,hasIncome:true,country:'TW'});
T('Taiwan excluded from China treaty', rT.treaty.indexOf('Taiwan') > -1, true);
var e4 = L.estimate1040NR({wages:0, scholarship:8000, withheld:1120, country:'OTHER', isStudent:true});
T('Scholarship-only taxable', e4.taxable, 8000);
console.log('\n' + pass + '/' + total + ' checks passing');
process.exit(pass===total?0:1);


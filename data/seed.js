/* data/seed.js - All sample data of the mockup, ONE definition per seed function: seedEnts, seedInv, seedTasks, seedReturned, seedApproved
   (+ ownerEnts for the no-capital enterprise, and the reset / clearCache step that finishes the seed: penalty proofs, valuation jobs).
   No other file wraps a seed function. Flattened 23/11 (stage B1, output unchanged) from the seed parts of these old patches:
   review-2026-11-06 (was in shared/capital-common.js), review-2026-11-09-increase (shared/capital-increase.js), review-2026-11-09-owner-contact (data/seed-early.js + here),
   zzz-tranches-2026-11-10 (shared/tranches.js + here), zzzzzzzzz-no-capital-2026-11-12, zzzzzzzzzz-penalty-waive-2026-11-16, zzzzzzzzzzzz-moic-1611-2026-11-16,
   zzzzzzzzzzzzzzzzz-capital-by-type-2026-11-17, zzzzzzzzzzzzzzzzzzz-approve-sign-split-2026-11-18, z...-dec227-approver-bundle-2026-11-19,
   z...-d2-play-state-2026-11-20, z...-d3-every-case-2026-11-20, z...-d3-part2-2026-11-20.
   Load order: LAST file of build-order.json "js". The seed functions only run inside reset() / clearCache(), so everything they call exists by then;
   reset / clearCache at the end are ONE definition each (they also clear the bell and System Settings state); variants/multi-company.js wraps them once.
   Inside one seed function the steps keep the old wrap order: a later step reads what an earlier one built (copies of 1004 / 1010 / 1017),
   and the key order of every record is part of the output (headless _state.json).
   01/12: reset() starts on view 'public' (the public landing page, screens/public-portal.js) instead of 'login'.
   @vars: D, S, OWNER_ENTS, VALJOBS, USERS_SEED
   @patches: seedEnts, seedInv, seedTasks, seedReturned, seedApproved, ownerEnts, reset, clearCache
   (reads payNew, payAmt, fmt, render; window.__rcmsRv: tr, seedKit, payRows, capBy, shareholders, assignInstNo; window.__rcmsPen.seedProofs)

   Demo enterprises (case picker chips: window.__rcmsRv.caseGroups in shared/capital-common.js). O = in the owner account (OWNER_ENTS).
   ELN            name                              capital (LAK) / tranches                          status after seed           screens / scenarios
   ELN-2025-1001  Infinitech Sole Co., Ltd  O       1,000M, 300M paid                                PARTIAL                     owner-mycap (split, instalment 1 paid), inc-s4-partial; eBRS contact e-mail + mobile
   ELN-2025-1002  Vientiane Trading  O              450M, nothing paid                               PENDING, CAP-..000912 Checker  owner-mycap-waiting, inc-s2-checker*; e-mail only; fee invoice INV-2026-1181
   ELN-2025-1003  Savan Logistics Co., Ltd.         2,800M, 1,260M paid                              PARTIAL, CAP-..000915 Approver Approver / certificate cases
   ELN-2024-1004  Champasak Food Co., Ltd.  O       760M, 228M paid                                  OVERDUE 150 days            owner-mycap-overdue (tier 1 paid, tier 2 open); template of 1007..1013 and 1015..1017
   ELN-2025-1005  Luang Prabang Tourism  O          180M paid once                                   COMPLETED, signature 12 days owner-mycap-completed, inc-s3-*
   ELN-2025-1006  Khammouane Construction  O        5,400M, 1,620M paid                              PARTIAL, returned (000907)  owner-mycap-returned (Edit & resubmit)
   ELN-2025-1007  Pakse Bakery  O                   120M, 36M paid                                   OVERDUE 81 days             owner-mycap-overdue-t1 (tier 1 invoice, proof sent)
   ELN-2024-1008  Xieng Khouang Stone  O            600M, 180M paid                                  OVERDUE 142 days            owner-mycap-overdue-120 (tier 2)
   ELN-2024-1009  Nam Theun Mining  O               3,000M, 900M paid                                OVERDUE 180+ days           owner-mycap-suspended (eBRS SUSPENDED)
   ELN-2025-1010  Savannakhet Rice Mill  O          500M, nothing paid                               PENDING                     owner-mycap-pending, multi-item / asset / valuation cases, inc-s1/s2 (DEC-213); template of 1020
   ELN-2025-1011  Vientiane Furniture  O            400M = T1 250 + T2 80 + T3 70, all paid         COMPLETED, signature 2 days  owner-mycap-completed-2inst
   ELN-2025-1012  Bolaven Coffee  O                 300M, 90M paid                                   OVERDUE                     owner-mycap-overdue-paid (penalties paid, capital still outstanding)
   ELN-2025-1013  Luang Namtha Rubber  O            400M, nothing paid                               OVERDUE 76 days             owner-mycap-overdue-nopay; DEC-227 bundle (001103 passed, 001104 at the Checker)
   ELN-2025-1014  Champasak Logistics  O            800M, 240M paid                                  PARTIAL, rejected (000905)  owner-mycap-rejected
   ELN-2025-1015  Thakhek Trading  O                750M = T1 400 + T2 200 + T3 150, 120M paid       OVERDUE                     tr3-owner-mycap (T1 tier 2 / T2 grace / T3 not due), 2 drafts (DEC-087)
   ELN-2025-1016  Xayaboury Electrics  O            400M = T1 300 + T2 100, 90M paid                 OVERDUE, CAP-..000961 Checker  tr2-owner-mycap (4 penalty invoices), penalty waive
   ELN-2025-1017  Luang Prabang Coffee  O           600M = T1 300 + T2 100 + T3 80 + T4 120, 560M    INCREASE_PENDING            tr4-owner-declare-3paid (T1-T3 paid, unsigned); template of 1018
   ELN-2025-1018  Savannakhet Agri  O               500M = T1 300 + T2 200, 360M paid                PARTIAL                     approve / sign split (T1 paid, unsigned)
   ELN-2025-1020  Sedone Construction  O            no capital yet                                   PENDING (not in S.ents)     owner-mycap-nocap
   ELN-2025-1101..1124 (upstream mock rows, 1115 and 1122 in O): staff lists and queues; 1105 = DEC-235 bundle (001101 30% + 001102 70%);
                  000852 / 000855 / 000861 (1103 / 1106 / 1112) = pending rejects (DEC-144); 000855 / 000861 wait at the valuation firm (DEC-050). */
(function () {
  'use strict';
  var X = window.__rcmsRv = window.__rcmsRv || {};
  var M = 1000000, TODAY = '04/08/2026';   // the demo's fixed "now" (same constant the upstream app uses)

  /* =================== helpers =================== */
  function pad(n) { return ('0' + n).slice(-2); }
  function fmtDMY(ms) { var d = new Date(ms); return pad(d.getUTCDate()) + '/' + pad(d.getUTCMonth() + 1) + '/' + d.getUTCFullYear(); }
  function parseDMY(s) { var m = String(s || '').match(/(\d{2})\/(\d{2})\/(\d{4})/); return m ? Date.UTC(+m[3], +m[2] - 1, +m[1]) : 0; }
  function addDays(s, n) { var p = String(s).split('/'); return fmtDMY(Date.UTC(+p[2], +p[1] - 1, +p[0] + n)); }
  function daysBack(n, timePart) { return fmtDMY(parseDMY(TODAY) - n * 86400000) + (timePart ? ' ' + timePart : ''); }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  function byId(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
  function entOf(id) { return byId(S.ents || [], id); }
  function insertAfter(list, id, items) { list.splice.apply(list, [list.indexOf(byId(list, id)) + 1, 0].concat(items)); }
  // history rows (Capital & History); tr = tranche id, left out when not given
  function payRow(date, v, tr) {
    var h = { d: date, a: { lo: 'ຊຳລະທຶນງວດທີ 1', en: 'Capital instalment 1 received' }, m: 'cash', v: v, u: 'ນ. ສີວິໄລ', f: '2', ch: 'chCounter', st: 'complete' };
    if (tr) h.tr = tr;
    return h;
  }
  function overRow(date, tr) {
    var h = { d: date, a: { lo: 'ເຂົ້າສະຖານະເກີນກຳນົດ (ອັດຕະໂນມັດ)', en: 'Flagged overdue (automatic)' }, m: '', v: 0, u: 'System', f: '-', ch: '', st: 'complete' };
    if (tr) h.tr = tr;
    return h;
  }
  function incRow(date, from, to, tr) {
    return { d: date, a: { lo: D.lo.incHistAct.replace('{from}', fmt(from)).replace('{to}', fmt(to)), en: D.en.incHistAct.replace('{from}', fmt(from)).replace('{to}', fmt(to)) },
      m: '', v: 0, u: 'eBRS', f: '-', ch: '', st: 'complete', rvInc: { from: from, to: to, add: to - from }, tr: tr };
  }
  function pendingPayA() { return { lo: 'ບັນທຶກການຊຳລະທຶນ (ລໍກວດສອບ)', en: 'Capital payment recorded (pending verification)' }; }
  function confirmed(no, amt, d) { return { no: no, amt: amt, state: 'paid', meta: { lo: 'ຢືນຢັນແລ້ວ ' + d, en: 'Confirmed ' + d } }; }
  function overdueMeta(e) {   // instalment-card meta of an overdue enterprise (days of the oldest unpaid tranche); tiers DEC-071: 1-60 grace, 61-120 tier 1, 121-180 tier 2
    var d = X.tr.overDays(e), b = function (v) { return '<b style="color:var(--bad)">' + v + '</b>'; }, t2 = TIER2_AMT[e.type.en] || 5000000;
    if (d <= 60) return { lo: 'ເກີນກຳນົດ ' + d + ' ວັນ · ໄລຍະຜ່ອນຜັນ ຍັງບໍ່ມີຄ່າປັບ (ຄ່າປັບເລີ່ມມື້ທີ 61)', en: d + ' days overdue · grace period, no penalty yet (penalty starts on day 61)' };
    if (d <= 120) return { lo: 'ເກີນກຳນົດ ' + d + ' ວັນ · ຄ່າປັບຊ່ວງທີ 1 ' + b(fmt(500000) + ' ກີບ'), en: d + ' days overdue · tier 1 penalty ' + b(fmt(500000) + ' LAK') };
    if (d <= 180) return { lo: 'ເກີນກຳນົດ ' + d + ' ວັນ · ຄ່າປັບຊ່ວງທີ 2 ' + b(fmt(t2) + ' ກີບ'), en: d + ' days overdue · tier 2 penalty ' + b(fmt(t2) + ' LAK') };
    return { lo: 'ເກີນກຳນົດ ' + d + ' ວັນ · ອອກຄ່າປັບຄົບ 2 ຊ່ວງ · ໂຈະການນຳໃຊ້ໃບຢັ້ງຢືນຈົນກວ່າຈະຊຳລະ', en: d + ' days overdue · both penalty tiers invoiced · certificate use suspended until paid' };
  }
  var TIER2_AMT = { 'Sole proprietorship': 1000000, 'Partnership': 5000000, 'Limited company': 5000000 };   // DEC-071 (10/11): tier 2 = 1M sole proprietorship, 5M partnership and limited company
  var TYPES = { sole: { lo: 'ວິສາຫະກິດສ່ວນບຸກຄົນ', en: 'Sole proprietorship' }, part: { lo: 'ຫຸ້ນສ່ວນ', en: 'Partnership' }, co: { lo: 'ບໍລິສັດຈຳກັດ', en: 'Limited company' } };

  /* =================== the owner account =================== */
  // upstream: 1001, 1004, 1005, 1115, 1122; ELN-2025-1018 is added inside seedEnts (variants/multi-company.js restores this default list on reset)
  ['ELN-2025-1002', 'ELN-2025-1006', 'ELN-2025-1007', 'ELN-2024-1008', 'ELN-2024-1009', 'ELN-2025-1010', 'ELN-2025-1011', 'ELN-2025-1012', 'ELN-2025-1013', 'ELN-2025-1014',
    'ELN-2025-1017', 'ELN-2025-1015', 'ELN-2025-1016', 'ELN-2025-1020'].forEach(function (id) { if (OWNER_ENTS.indexOf(id) < 0) OWNER_ENTS.push(id); });

  /* =================== seedEnts =================== */
  // Upstream base kept (ELN-2025-1001..1006, 1101..1124); every other enterprise is built here.
  // replaces the wraps of seedEnts from: review-2026-11-06, review-2026-11-09-owner-contact, zzz-tranches-2026-11-10, zzzzzzzzz-no-capital-2026-11-12,
  // zzzzzzzzzzzz-moic-1611-2026-11-16, zzzzzzzzzzzzzzzzzzz-approve-sign-split-2026-11-18
  // 1007..1013: copies of ELN-2024-1004 with these fields (06/11 review, penalty cases)
  var COPIES_OF_1004 = [
    { id: 'ELN-2025-1007', lo: 'ປາກເຊ ເບເກີຣີ', en: 'Pakse Bakery', rep: 'ນ. ມະລິວັນ ສີຫາວົງ', type: 'sole', prov: { lo: 'ຈຳປາສັກ', en: 'Champasak' }, isic: '1071',
      cap: 120000000, paid: 36000000, status: 'OVERDUE', reg: '15/05/2025', due: '15/05/2026', h1: '18/09/2025', acct: 'APB 033-1-61207-2', taxris: '205771402' },
    { id: 'ELN-2024-1008', lo: 'ຫ້າງຫຸ້ນສ່ວນ ຫີນ ຊຽງຂວາງ', en: 'Xieng Khouang Stone Partnership', rep: 'ທ. ບຸນມີ ແສງດາວົງ', type: 'part', prov: { lo: 'ຊຽງຂວາງ', en: 'Xiengkhouang' }, isic: '0810',
      cap: 600000000, paid: 180000000, status: 'OVERDUE', reg: '15/03/2025', due: '15/03/2026', h1: '10/06/2025', acct: 'APB 071-2-30458-4', taxris: '206118803' },
    { id: 'ELN-2024-1009', lo: 'ບໍລິສັດ ນ້ຳເທີນ ບໍ່ແຮ່ ຈຳກັດ', en: 'Nam Theun Mining Co., Ltd.', rep: 'ທ. ສີສະຫວັດ ພົມມະຈັກ', type: 'co', prov: { lo: 'ຄຳມ່ວນ', en: 'Khammouane' }, isic: '0729',
      cap: 3000000000, paid: 900000000, status: 'OVERDUE', reg: '20/01/2025', due: '20/01/2026', h1: '25/04/2025', acct: 'APB 052-3-77120-9', taxris: '207340115' },
    { id: 'ELN-2025-1010', lo: 'ບໍລິສັດ ໂຮງສີເຂົ້າ ສະຫວັນນະເຂດ ຈຳກັດ', en: 'Savannakhet Rice Mill Co., Ltd.', rep: 'ນ. ຄຳຜຸຍ ວົງພະຈັນ', type: 'co', prov: { lo: 'ສະຫວັນນະເຂດ', en: 'Savannakhet' }, isic: '1061',
      cap: 500000000, paid: 0, status: 'PENDING', reg: '30/12/2025', due: '30/12/2026', h1: '', acct: 'APB 021-4-55902-6', taxris: '208055318' },
    { id: 'ELN-2025-1011', lo: 'ຫ້າງຫຸ້ນສ່ວນ ເຟີນິເຈີ ວຽງຈັນ', en: 'Vientiane Furniture Partnership', rep: 'ທ. ວິລະພົງ ສຸວັນນະລາດ', type: 'part', prov: { lo: 'ນະຄອນຫຼວງວຽງຈັນ', en: 'Vientiane Capital' }, isic: '3100',
      cap: 400000000, paid: 400000000, status: 'COMPLETED', reg: '12/03/2025', due: '12/03/2026', h1: '20/05/2025', h2: '15/01/2026', i1: 120000000, acct: 'APB 010-2-91344-7', taxris: '207882610' },
    { id: 'ELN-2025-1012', lo: 'ຫ້າງຫຸ້ນສ່ວນ ກາເຟ ບໍລະເວນ', en: 'Bolaven Coffee Partnership', rep: 'ນ. ພອນສະຫວັນ ໄຊຍະວົງ', type: 'part', prov: { lo: 'ຈຳປາສັກ', en: 'Champasak' }, isic: '0127',
      cap: 300000000, paid: 90000000, status: 'OVERDUE', reg: '25/03/2025', due: '25/03/2026', h1: '02/08/2025', acct: 'APB 033-1-70219-5', taxris: '205904417' },
    { id: 'ELN-2025-1013', lo: 'ຫ້າງຫຸ້ນສ່ວນ ຢາງພາລາ ຫຼວງນ້ຳທາ', en: 'Luang Namtha Rubber Partnership', rep: 'ທ. ຄຳພອນ ອິນທະວົງ', type: 'part', prov: { lo: 'ຫຼວງນ້ຳທາ', en: 'Luang Namtha' }, isic: '0129',
      cap: 400000000, paid: 0, status: 'OVERDUE', reg: '20/05/2025', due: '20/05/2026', h1: '', acct: 'APB 081-2-40733-1', taxris: '208120944' }
  ];
  function copyOf1004(e4, o) {
    var e = copy(e4);
    e.id = o.id; e.name = o.lo; e.nameEn = o.en; e.rep = o.rep; e.type = TYPES[o.type]; e.prov = o.prov; e.isic = o.isic;
    e.reg = o.reg; e.due = o.due; e.cap = o.cap; e.paid = o.paid; e.status = o.status; e.acct = o.acct; e.taxris = o.taxris; e.collateral = [];
    delete e.village; delete e.lat; delete e.lng; delete e.taxRegDate; delete e.district;
    if (o.status === 'COMPLETED') {   // 1011: paid in two instalments (re-split into 3 tranches at the end of seedEnts)
      e.insts = [confirmed(1, o.i1, o.h1), { no: 2, amt: o.cap - o.i1, state: 'paid', meta: { lo: 'ຢືນຢັນແລ້ວ ' + o.h2 + ' · ອອກໃບຢັ້ງຢືນແລ້ວ', en: 'Confirmed ' + o.h2 + ' · certificate issued' } }];
      e.hist = [payRow(o.h1, o.i1), { d: o.h2, a: { lo: 'ຊຳລະທຶນງວດທີ 2', en: 'Capital instalment 2 received' }, m: 'cash', v: o.cap - o.i1, u: 'ນ. ສີວິໄລ', f: '2', ch: 'chCounter', st: 'complete' }];
    } else if (o.status === 'PENDING') {   // 1010
      var i1 = Math.round(o.cap * 0.3);
      e.insts = [{ no: 1, amt: i1, state: 'due', meta: { lo: 'ຍັງບໍ່ມີການຊຳລະ', en: 'No payment received yet' } },
                 { no: 2, amt: o.cap - i1, state: 'wait', meta: { lo: 'ລໍຊຳລະງວດທີ 1 ກ່ອນ', en: 'Waiting on instalment 1' } }];
      e.hist = [];
    } else if (o.paid === 0) {   // 1013: never paid and overdue: one unpaid instalment for the whole capital
      e.insts = [{ no: 1, amt: o.cap, state: 'over', meta: overdueMeta(e) }];
      e.hist = [overRow(addDays(o.due, 1))];
    } else {
      e.insts = [confirmed(1, o.paid, o.h1), { no: 2, amt: o.cap - o.paid, state: 'over', meta: overdueMeta(e) }];
      e.hist = [payRow(o.h1, o.paid), overRow(addDays(o.due, 1))];
    }
    if (o.id === 'ELN-2025-1010') e.regSt = 'ACTIVE';   // 20/11 C15: was UNDER-LIQUIDATION, which clashed with the Pending Payment pill (no DEC forbids paying capital during liquidation: the simplest consistent seed is Active)
    if (o.id === 'ELN-2024-1009') e.regSt = 'SUSPENDED';   // A20: eBRS registration status (mock); capital status stays OVERDUE
    return e;
  }
  // ELN-2025-1014: copy of 1013 whose last request was REJECTED (PARTIAL 30% paid, not overdue); banner on the owner / Maker pages (R1)
  var REJ_REASON = { lo: 'ການໂອນເງິນເຮັດຈາກບັນຊີຂອງບໍລິສັດອື່ນ ບໍ່ແມ່ນບັນຊີທຶນຂອງວິສາຫະກິດ', en: "The transfer was made from another company's account, not the enterprise's capital account" };
  var REJ_INT = 'Source account holder is Savan Trading Co., Ltd. - no link to the enterprise';
  function ent1014(e13) {
    var rj = copy(e13);
    rj.id = 'ELN-2025-1014'; rj.name = 'ບໍລິສັດ ຈຳປາສັກ ຂົນສົ່ງ ຈຳກັດ'; rj.nameEn = 'Champasak Logistics Co., Ltd.'; rj.rep = 'ທ. ສຸກສະຫວັນ ວົງສາ';
    rj.type = TYPES.co; rj.prov = { lo: 'ຈຳປາສັກ', en: 'Champasak' }; rj.isic = '4923';
    rj.reg = '14/11/2025'; rj.due = '14/11/2026'; rj.cap = 800000000; rj.paid = 240000000; rj.status = 'PARTIAL';
    rj.acct = 'APB 033-1-88410-3'; rj.taxris = '209014776'; rj.collateral = [];
    rj.insts = [confirmed(1, 240000000, '20/12/2025'), { no: 2, amt: 560000000, state: 'due', meta: { lo: 'ຖືກປະຕິເສດ 02/08/2026', en: 'Rejected on 02/08/2026' } }];
    rj.hist = [
      payRow('20/12/2025', 240000000),
      { d: '01/08/2026', a: pendingPayA(), m: 'cash', v: 560000000, u: 'ທ. ສຸກສະຫວັນ ວົງສາ', f: '1', ch: '', st: 'pending' },
      { d: '02/08/2026', a: { lo: 'ປະຕິເສດຄຳຂໍ - ' + REJ_REASON.lo, en: 'Request rejected - ' + REJ_REASON.en }, m: '', v: 0, u: 'ນ. ສີວິໄລ', f: '-', ch: '', internal: REJ_INT, st: 'rejected' }];
    rj.rvRej = { ref: 'CAP-202608-000905', reason: copy(REJ_REASON), internal: REJ_INT, by: 'ນ. ສີວິໄລ', stage: 'checker', at: '02/08/2026' };
    return rj;
  }
  // 1015 / 1016 / 1017: tranche demo enterprises (10/11, DEC-071 / 074 / 079 / 081 / 083), copies of ELN-2024-1004
  function trancheEnts(e4) {
    function make(o) {
      var e = copy(e4);
      delete e.tranches; delete e.village; delete e.lat; delete e.lng; delete e.taxRegDate; delete e.district;
      Object.keys(o).forEach(function (k) { e[k] = o[k]; });
      e.collateral = []; e.status = 'OVERDUE';
      return e;
    }
    var over = { lo: 'ເກີນກຳນົດ - ເບິ່ງລາຍລະອຽດຕາມງວດດ້ານລຸ່ມ', en: 'Overdue - see the per-tranche details below' };   // one object, shared by 1015 and 1016
    // 1015: T1 registered (150-day class, tier 1 paid / tier 2 pending), T2 increase 20 days late (grace), T3 increase not due yet (reminder e-mail)
    var a = make({
      id: 'ELN-2025-1015', name: 'ບໍລິສັດ ທ່າແຂກ ການຄ້າ ຈຳກັດ', nameEn: 'Thakhek Trading Co., Ltd.', rep: 'ທ. ບຸນທະວີ ສີວົງສາ',
      type: { lo: 'ບໍລິສັດຈຳກັດ', en: 'Limited company' }, prov: { lo: 'ຄຳມ່ວນ', en: 'Khammouane' }, isic: '4690', acct: 'APB 052-3-61820-4', taxris: '209341205',
      reg: '10/03/2025', due: '10/03/2026', cap: 750000000, paid: 120000000,
      capChg: [{ date: '15/07/2025', from: 400000000, to: 600000000, src: 'eBRS' }, { date: '29/08/2025', from: 600000000, to: 750000000, src: 'eBRS' }], incDue: '29/08/2026',
      insts: [confirmed(1, 120000000, '20/05/2025'), { no: 2, amt: 630000000, state: 'over', meta: over }],
      hist: [payRow('20/05/2025', 120000000, 'T1'), incRow('15/07/2025', 400000000, 600000000, 'T2'), incRow('29/08/2025', 600000000, 750000000, 'T3'), overRow('11/03/2026', 'T1')]
    });
    // 18/11 DEC-201 (4): draft items fill their chosen types exactly (T2 cash 100M split; T3 cash 75M + asset 60M + labour 15M)
    // 10/11 (DEC-087) drafts per tranche: the owner saved one draft on T2 (split, min 30%) and one on T3 (pay in full)
    var dp = function (amt, k) { var c = payNew(k || 'cash', amt); c.touched = true; return c; };
    a.rvDrafts = [{ id: 'DRF-1101', byRole: 'owner', payMode: 'partial', tr: 'T2', pays: [dp(100000000)], savedAt: '03/08/2026 15:10', by: a.rep },
      { id: 'DRF-1102', byRole: 'owner', payMode: 'full', tr: 'T3', pays: [dp(75000000), dp(60000000, 'asset'), dp(15000000, 'labour')], savedAt: '04/08/2026 08:40', by: a.rep }];
    // 1016: two tranches, both in day 121-180: 4 penalty invoices (2 per tranche)
    var b = make({
      id: 'ELN-2025-1016', name: 'ຫ້າງຫຸ້ນສ່ວນ ເຄື່ອງໃຊ້ໄຟຟ້າ ໄຊຍະບູລີ', nameEn: 'Xayaboury Electrics Partnership', rep: 'ນ. ວັນດີ ພົມມະວົງ',
      type: { lo: 'ຫຸ້ນສ່ວນ', en: 'Partnership' }, prov: { lo: 'ໄຊຍະບູລີ', en: 'Xayaboury' }, isic: '4659', acct: 'APB 061-2-30914-8', taxris: '209577312',
      reg: '20/02/2025', due: '20/02/2026', cap: 400000000, paid: 90000000,
      capChg: [{ date: '15/03/2025', from: 300000000, to: 400000000, src: 'eBRS' }], incDue: '15/03/2026',
      insts: [confirmed(1, 90000000, '30/04/2025'), { no: 2, amt: 310000000, state: 'over', meta: over }],
      hist: [incRow('15/03/2025', 300000000, 400000000, 'T2'), payRow('30/04/2025', 90000000, 'T1'), overRow('21/02/2026', 'T1'), overRow('16/03/2026', 'T2')]
    });
    // 1017: four tranches, T1-T3 paid (T4 = the open increase); T4 instalment and signing state are set at the end of seedEnts
    var c4 = make({
      id: 'ELN-2025-1017', name: 'ບໍລິສັດ ຫຼວງພະບາງ ກາເຟ ຈຳກັດ', nameEn: 'Luang Prabang Coffee Co., Ltd.', rep: 'ນ. ຄຳແສນ ພົມມະວົງ',
      type: { lo: 'ບໍລິສັດຈຳກັດ', en: 'Limited company' }, prov: { lo: 'ຫຼວງພະບາງ', en: 'Luang Prabang' }, isic: '0127', acct: 'APB 044-2-90377-2', taxris: '209688104',
      reg: '12/09/2025', due: '12/09/2026', cap: 600000000, paid: 480000000,
      capChg: [{ date: '20/10/2025', from: 300000000, to: 400000000, src: 'eBRS' }, { date: '15/12/2025', from: 400000000, to: 480000000, src: 'eBRS' }, { date: '10/03/2026', from: 480000000, to: 600000000, src: 'eBRS' }], incDue: '10/03/2027',
      insts: [confirmed(1, 480000000, '10/01/2026'), { no: 2, amt: 120000000, state: 'due', meta: { lo: 'ງວດທີ 4 ຍັງບໍ່ໄດ້ຊຳລະ', en: 'Tranche 4 not paid yet' } }],
      hist: [payRow('01/10/2025', 300000000, 'T1'), incRow('20/10/2025', 300000000, 400000000, 'T2'), payRow('05/11/2025', 100000000, 'T2'), incRow('15/12/2025', 400000000, 480000000, 'T3'), payRow('10/01/2026', 80000000, 'T3'), incRow('10/03/2026', 480000000, 600000000, 'T4')]
    });
    c4.status = 'INCREASE_PENDING';
    return [a, b, c4];
  }
  // ELN-2025-1020 (12/11): registered in eBRS with registration data only (capital 0, no tranche / request / invoice / valuation job / draft). Kept OUT of S.ents
  // (single filter point), so Maker / Checker / Approver / Admin lists, counts and dashboards never see it; ownerEnts() below adds it back for the owner.
  // Its screens (empty capital sections, "ยังไม่มีทุน" chip) are in screens/owner-capital-detail.js, owner-enterprise-list.js, owner-mobile.js.
  var NC_ID = 'ELN-2025-1020', NC = { ent: null };
  Object.assign(D.en, {
    ncChip: 'No capital yet', ncProg: 'No registered capital yet',
    ncNote: 'This enterprise is registered but has no registered capital in eBRS yet. A capital payment can be declared once registered capital exists.',
    ncTranche: 'No capital tranches yet'
  });
  Object.assign(D.lo, {
    ncChip: 'ຍັງບໍ່ມີທຶນ', ncProg: 'ຍັງບໍ່ມີທຶນຈົດທະບຽນ',
    ncNote: 'ວິສາຫະກິດນີ້ລົງທະບຽນແລ້ວ ແຕ່ຍັງບໍ່ມີທຶນຈົດທະບຽນໃນ eBRS. ເມື່ອມີທຶນຈົດທະບຽນແລ້ວ ຈຶ່ງຈະສາມາດແຈ້ງຊຳລະທຶນໄດ້.',
    ncTranche: 'ຍັງບໍ່ມີງວດທຶນ'
  });
  function ent1020(e10) {
    var e = copy(e10);
    e.id = NC_ID; e.name = 'ບໍລິສັດ ເຊໂດນ ກໍ່ສ້າງ ຈຳກັດ'; e.nameEn = 'Sedone Construction Co., Ltd.'; e.rep = 'ທ. ບຸນເພັງ ແກ້ວມະນີ';
    e.isic = '4100'; e.acct = 'APB 021-4-77310-3'; e.taxris = '208301177';
    e.reg = '04/11/2026'; e.due = ''; e.cap = 0; e.paid = 0; e.status = 'PENDING';
    e.insts = []; e.hist = []; e.collateral = []; e.tranches = [];
    delete e.capChg; delete e.trPay; delete e.regSt; delete e.rvRet; delete e.rvRej; delete e.rvDrafts; delete e.incDue;
    e.noCap = true;
    return e;
  }
  // DEC-254 (24/11): Approve and Sign are one step, so there is no "approved but not signed" state: every fully paid tranche of a seeded enterprise carries its signed certificate (date = given day).
  function signTr(e, trId, cap, at) {
    e.certs = (e.certs || []).filter(function (c) { return c.tr !== trId; });
    e.certs.push({ tr: trId, ids: [trId], no: 'CERT-' + e.id.replace(/\D/g, '') + '-' + trId, amt: cap, at: at, by: 'ຫົວໜ້າພະແນກ', ref: '', mode: '' });
  }
  function trPayDate(e, trId) { var d = null; (e.hist || []).forEach(function (h) { if (h.st === 'complete' && Number(h.v) > 0 && h.tr === trId && (!d || parseDMY(h.d) >= parseDMY(d))) d = h.d; }); return d || TODAY; }
  // ELN-2025-1018 (16/11 moic review, 20/11 D1): copy of 1017 as it is after the tranche engine ran; T1 300M paid and signed, T2 (increase 300M -> 500M) 60M paid
  function ent1018(src) {
    var e = copy(src);
    e.id = 'ELN-2025-1018'; e.name = 'ບໍລິສັດ ສະຫວັນນະເຂດ ກະສິກຳ ຈຳກັດ'; e.nameEn = 'Savannakhet Agri Co., Ltd.'; e.rep = 'ທ. ສົມພອນ ແກ້ວມະນີ';
    e.prov = { lo: 'ສະຫວັນນະເຂດ', en: 'Savannakhet' }; e.isic = '0111'; e.acct = 'APB 033-2-71204-6'; e.taxris = '209702266';
    e.cap = 500 * M; e.paid = 360 * M; e.status = 'PARTIAL'; delete e.tranches; delete e.trPay;
    e.capChg = [{ date: '20/10/2025', from: 300 * M, to: 500 * M, src: 'eBRS' }]; e.incDue = '20/10/2026';
    e.insts = [{ no: 1, amt: 360 * M, state: 'paid', meta: { lo: 'ຢືນຢັນແລ້ວ 05/11/2025', en: 'Confirmed 05/11/2025' } }, { no: 2, amt: 140 * M, state: 'due', meta: { lo: 'ງວດທີ 2 ຍັງຊຳລະບໍ່ຄົບ', en: 'Tranche 2 not fully paid yet' } }];
    e.hist = [payRow('01/10/2025', 300 * M, 'T1'), incRow('20/10/2025', 300 * M, 500 * M, 'T2'), payRow('05/11/2025', 60 * M, 'T2')];
    e.certs = [];   // 20/11 D1: no certificate before every tranche is paid
    X.tr.ensure(e);
    signTr(e, 'T1', 300 * M, trPayDate(e, 'T1'));   // T1 fully paid and signed (DEC-254), T2 not fully paid
    return e;
  }

  var seedEntsUpstream = seedEnts;
  seedEnts = function () {
    var list = seedEntsUpstream();
    // ELN-2024-1004 re-dated (10/11): 150 days late = day 121-180 (tier 1 paid, tier 2 pending)
    var e4 = byId(list, 'ELN-2024-1004');
    e4.reg = '07/03/2025'; e4.due = '07/03/2026';
    e4.insts[1].meta = overdueMeta(e4);
    e4.hist.forEach(function (h) { if (/Flagged overdue/.test(h.a.en)) h.d = addDays(e4.due, 1); });
    insertAfter(list, 'ELN-2025-1006', COPIES_OF_1004.map(function (o) { return copyOf1004(e4, o); }));
    insertAfter(list, 'ELN-2025-1013', [ent1014(byId(list, 'ELN-2025-1013'))]);
    // 09/11 owner contact from eBRS, on some enterprises only (1002: e-mail only, the mobile stays empty)
    Object.assign(byId(list, 'ELN-2025-1001'), { email: 'info@infinitech.example.la', mobile: '+856 20 5555 1234' });
    byId(list, 'ELN-2025-1002').email = 'vientiane.trading@example.la';
    insertAfter(list, 'ELN-2025-1014', trancheEnts(e4));
    list.forEach(function (e) { X.tr.ensure(e); X.tr.syncStatus(e); });   // e.tranches for every enterprise, status from the tranches
    NC.ent = ent1020(byId(list, 'ELN-2025-1010'));   // not in the list: staff screens read S.ents
    var e17 = byId(list, 'ELN-2025-1017');
    insertAfter(list, 'ELN-2025-1017', [ent1018(e17)]);
    if (OWNER_ENTS.indexOf('ELN-2025-1018') < 0) OWNER_ENTS.push('ELN-2025-1018');
    // 1017: T1-T3 fully paid and signed (DEC-254, one certificate per tranche), T4 80 of 120 paid -> 67% (1/2 instalments)
    e17.certs = [];
    e17.trUpd = { T4: daysBack(20) };   // last approved instalment of T4 (Updated on)
    e17.trPay = { T1: 300 * M, T2: 100 * M, T3: 80 * M, T4: 80 * M }; e17.paid = 560 * M;
    e17.hist.push(payRow(e17.trUpd.T4, 80 * M, 'T4'));   // 20/11 D1: DEC-240 every LAK of Confirmed has a Completed row (hist stays in date order)
    e17.hist.sort(function (x, y) { return parseDMY(x.d) - parseDMY(y.d); });
    signTr(e17, 'T1', 300 * M, trPayDate(e17, 'T1')); signTr(e17, 'T2', 100 * M, trPayDate(e17, 'T2')); signTr(e17, 'T3', 80 * M, trPayDate(e17, 'T3'));
    e17.insts = [confirmed(1, 560 * M, e17.trUpd.T4), { no: 2, amt: 40 * M, state: 'due', meta: { lo: 'ງວດທີ 4 ຍັງຊຳລະບໍ່ຄົບ', en: 'Tranche 4 not fully paid yet' } }];
    // 1011: fully paid and signed (DEC-254); 3 tranches (T1 250M registered + two eBRS increases 80M / 70M = 400M) so the card shows several rows.
    // Capital & History rows per tranche; insts: the upstream only reads insts[0] / insts[1], so one entry per tranche is safe.
    var e11 = byId(list, 'ELN-2025-1011');
    e11.capChg = [{ date: '15/07/2025', from: 250 * M, to: 330 * M, src: 'eBRS' }, { date: '20/09/2025', from: 330 * M, to: 400 * M, src: 'eBRS' }];
    e11.tranches = [{ id: 'T1', kind: 'REGISTERED', cap: 250 * M, start: e11.reg, due: e11.due }, { id: 'T2', kind: 'INCREASE', cap: 80 * M, start: '15/07/2025', due: '15/07/2026' }, { id: 'T3', kind: 'INCREASE', cap: 70 * M, start: '20/09/2025', due: '20/09/2026' }];
    e11.trPay = { T1: 250 * M, T2: 80 * M, T3: 70 * M }; e11.paid = 400 * M;
    e11.hist = [payRow('20/05/2025', 250 * M, 'T1'), incRow('15/07/2025', 250 * M, 330 * M, 'T2'), payRow('10/09/2025', 80 * M, 'T2'), incRow('20/09/2025', 330 * M, 400 * M, 'T3'), payRow(daysBack(2), 70 * M, 'T3')];
    e11.insts = [confirmed(1, 250 * M, '20/05/2025'), confirmed(2, 80 * M, '10/09/2025'), confirmed(3, 70 * M, daysBack(2))];
    signTr(e11, 'T1', 250 * M, '20/05/2025'); signTr(e11, 'T2', 80 * M, '10/09/2025'); signTr(e11, 'T3', 70 * M, daysBack(2));
    var e5s = byId(list, 'ELN-2025-1005');   // fully paid, signed 12 days ago (its last pay row takes that day in seedApproved)
    X.tr.calc(e5s).forEach(function (r) { if (r.paid >= r.cap) signTr(e5s, r.id, r.cap, daysBack(12)); });
    return list;
  };
  var ownerEntsBase = ownerEnts;
  ownerEnts = function () {   // + ELN-2025-1020 for the owner (it is not in S.ents)
    var base = ownerEntsBase();
    if (S.role !== 'owner' || !NC.ent || OWNER_ENTS.indexOf(NC_ID) < 0) return base;
    return base.concat([NC.ent]);
  };

  /* =================== seedInv =================== */
  // replaces base seedInv + wraps from: review-2026-11-06, zzz-tranches-2026-11-10, z...-d3-part2-2026-11-20 (B21)
  // Penalty invoice of a tranche (DEC-071): issued on day 61 (tier 1) / day 121 (tier 2) after the tranche's due date, payable until day 120 / 180.
  // 1201, 1204, 1205 become PROOF_SENT at the end of reset (window.__rcmsPen.seedProofs, see below).
  //  id              enterprise       tranche tier  amount     issued        due           status     paid: [date, receipt, channel]
  var PENALTIES = [
    ['INV-2026-1185', 'ELN-2024-1004', 'T1', 1, 500000, '07/05/2026', '05/07/2026', 'PAID', ['15/07/2026', 'RCP-2026-0412', 'qr']],
    ['INV-2026-1191', 'ELN-2024-1004', 'T1', 2, 5000000, '06/07/2026', '03/09/2026', 'PENDING'],
    ['INV-2026-1201', 'ELN-2025-1007', 'T1', 1, 500000, '15/07/2026', '12/09/2026', 'PENDING'],
    ['INV-2026-1202', 'ELN-2024-1008', 'T1', 1, 500000, '15/05/2026', '13/07/2026', 'PAID', ['12/05/2026', 'RCP-2026-0388', 'counter']],
    ['INV-2026-1203', 'ELN-2024-1008', 'T1', 2, 5000000, '14/07/2026', '11/09/2026', 'PENDING'],
    ['INV-2026-1204', 'ELN-2024-1009', 'T1', 1, 500000, '22/03/2026', '20/05/2026', 'PENDING'],
    ['INV-2026-1205', 'ELN-2024-1009', 'T1', 2, 5000000, '21/05/2026', '19/07/2026', 'PENDING'],
    ['INV-2026-1206', 'ELN-2025-1012', 'T1', 1, 500000, '25/05/2026', '23/07/2026', 'PAID', ['20/07/2026', 'RCP-2026-0431', 'qr']],
    ['INV-2026-1207', 'ELN-2025-1012', 'T1', 2, 5000000, '24/07/2026', '21/09/2026', 'PAID', ['03/08/2026', 'RCP-2026-0450', 'counter']],
    ['INV-2026-1208', 'ELN-2025-1013', 'T1', 1, 500000, '20/07/2026', '17/09/2026', 'PENDING', null, 1],   // never paid any capital: penalty for instalment 1 (round 1)
    ['INV-2026-1220', 'ELN-2025-1015', 'T1', 1, 500000, '10/05/2026', '08/07/2026', 'PAID', ['20/05/2026', 'RCP-2026-0419', 'qr']],
    ['INV-2026-1221', 'ELN-2025-1015', 'T1', 2, 5000000, '09/07/2026', '06/09/2026', 'PENDING'],
    ['INV-2026-1222', 'ELN-2025-1016', 'T1', 1, 500000, '22/04/2026', '20/06/2026', 'PAID', ['30/04/2026', 'RCP-2026-0402', 'counter']],
    ['INV-2026-1223', 'ELN-2025-1016', 'T1', 2, 5000000, '21/06/2026', '19/08/2026', 'PENDING'],
    ['INV-2026-1224', 'ELN-2025-1016', 'T2', 1, 500000, '15/05/2026', '13/07/2026', 'PENDING'],
    ['INV-2026-1225', 'ELN-2025-1016', 'T2', 2, 5000000, '14/07/2026', '11/09/2026', 'PENDING']
  ];
  seedInv = function () {
    var fee = { lo: 'ຄ່າທຳນຽມຂຶ້ນທະບຽນ', en: 'Registration fee' };
    return [{ id: 'INV-2026-1180', ent: 'ELN-2025-1001', kind: 'fee', title: copy(fee), amt: 850000, due: '25/08/2026', status: 'PAID', paidAt: '12/08/2025', receipt: 'RCP-2025-0417', channel: 'chCounter' }]
      .concat(PENALTIES.map(function (p) {
        var pen = p[3] === 1 ? 'rvPen1' : 'rvPen2', paid = p[8];
        return { id: p[0], ent: p[1], kind: 'penalty', tier: p[3], tr: p[2], round: p[9] || 2, title: { lo: D.lo[pen], en: D.en[pen] },
          amt: p[4], due: p[6], iss: p[5], status: p[7], paidAt: paid ? paid[0] : null, receipt: paid ? paid[1] : null, channel: paid ? paid[2] : '' };
      }), [{ id: 'INV-2026-1181', ent: 'ELN-2025-1002', kind: 'fee', title: copy(fee), amt: 450000, due: '25/08/2026', status: 'PENDING', paidAt: null, receipt: null, channel: '' }]);   // B21: the fee row the Finance tab used to hard-code
  };

  /* =================== seedTasks =================== */
  // Upstream base kept (APR-2026-0912 ELN-2025-1002 at the Checker, APR-2026-0915 ELN-2025-1003 at the Approver, the 11xx mock tasks).
  // replaces the wraps of seedTasks from: review-2026-11-06, review-2026-11-09-increase, review-2026-11-09-owner-contact, zzzzzzzzzz-penalty-waive-2026-11-16,
  // zzzzzzzzzzzz-moic-1611-2026-11-16, z...-dec227-approver-bundle-2026-11-19
  var MAKER = 'ນ. ຄຳລາ', CHECKER = 'ນ. ສີວິໄລ';
  var A_SUBMIT = { lo: 'ຍື່ນຄຳຮ້ອງແຈ້ງຊຳລະທຶນ', en: 'Submitted a capital payment declaration' };
  var seedTasksUpstream = seedTasks;
  seedTasks = function () {
    var list = seedTasksUpstream(), K = X.seedKit;
    // 09/11 refs: APR-2026-0915 -> CAP-YYYYMM-NNNNNN of the submission month (DEC-195)
    list.forEach(function (x) { if (/^APR-/.test(x.ref)) x.ref = K.capRef(x.trail && x.trail[0] && x.trail[0].at, K.num(x.ref)); });
    // 09/11 increase: every task records the capital at submission (tasks added below have none)
    list.forEach(function (x) { if (x.capAtSubmit == null && x.ent) x.capAtSubmit = x.ent.cap; });
    // 09/11 owner contact on the submitted request (read-only row on the case card)
    list.forEach(function (tk) {
      var eid = tk.ent && tk.ent.id;
      if (eid === 'ELN-2025-1002' && /0*912$/.test(tk.ref)) tk.contact = { email: 'vientiane.trading@example.la', mobile: '+856 20 7788 4521', src: { email: 'ebrs', mobile: '' } };
      if (eid === 'ELN-2025-1003' && /0*915$/.test(tk.ref)) tk.contact = { email: 'savan.logistics@example.la', mobile: '', src: { email: '', mobile: '' } };
    });
    // 16/11 penalty waive (F): ELN-2025-1016 (pending penalties) in the Checker queue; 20/11 D3: one request pays one tranche (DEC-240) = T1's outstanding amount
    var e16 = entOf('ELN-2025-1016');
    if (e16) {
      var t1 = X.tr ? X.tr.calc(e16)[0] : null;
      list.push({ ref: 'CAP-202608-000961', ent: e16, amt: t1 ? t1.out : Math.max(1, e16.cap - e16.paid), tr: t1 ? t1.id : undefined, ptype: 'INSTALLMENT', mode: 'cash', by: MAKER, at: '09:12', stage: 'checker',
        files: [{ k: 'BANK_STATEMENT', name: 'bank-statement-1016.pdf' }],
        trail: [{ who: MAKER + ' (Maker)', act: copy(A_SUBMIT), at: '23/07/2026 09:12' }] });   // 12 days old: the Checker queue sorts oldest first, so the case shows on page 1
    }
    // 24/11 DEC-264: a Checker case with an asset of type Other (free documents, no type-specific fields): ELN-2025-1007 Pakse Bakery, asset = its whole eBRS asset share (40%), MOIC appraiser
    // 01/12 D4: the request is Declaration 2 of the tranche (36M cash paid), so it carries the whole remaining capital per type (DEC-294): cash 24M + the Other asset 48M + labour 12M = 84M
    //   (asset alone = 48M was below the amount required for the round: the Checker could never approve the seeded request)
    var e07 = entOf('ELN-2025-1007');
    if (e07 && !list.some(function (x) { return x.ref === 'CAP-202608-001201'; })) {
      var cb07 = X.capBy ? X.capBy(e07) : { cash: Math.round(e07.cap * 0.5), asset: Math.round(e07.cap * 0.4), labour: e07.cap - Math.round(e07.cap * 0.5) - Math.round(e07.cap * 0.4) };
      var oAmt = cb07.asset, cash07 = Math.max(0, cb07.cash - e07.paid);
      var rest07 = paysFor(e07, { cash: cash07, asset: 0, labour: cb07.labour }), pays07 = rest07.filter(function (p) { return p.type === 'cash'; });   // paysFor: the mock cash / labour items (module level; seedTasks' own `item` below is another helper)
      pays07.push({ type: 'asset', cat: 'other', firmType: 'moic', firmName: '', vals: { estimatedPrice: fmt(oAmt) }, shareholder: 'Mr. Somphone Vongsa', open: true, touched: false, err: '',
        files: [{ k: 'OTHER', name: 'cold-storage-equipment-list.pdf', size: '540 KB' }, { k: 'OTHER', name: 'purchase-invoice-scan.pdf', size: '1.1 MB' }, { k: 'OTHER', name: 'site-photos.jpg', size: '2.3 MB' }] });
      pays07 = pays07.concat(rest07.filter(function (p) { return p.type === 'labour'; }));
      list.push({ ref: 'CAP-202608-001201', ent: e07, amt: e07.cap - e07.paid, ptype: 'INSTALLMENT', mode: pays07.map(function (p) { return p.type; }).join(','), by: MAKER, at: '10:05', stage: 'checker',
        pays: pays07,
        files: [{ k: 'OTHER', name: 'cold-storage-equipment-list.pdf' }, { k: 'OTHER', name: 'purchase-invoice-scan.pdf' }, { k: 'OTHER', name: 'site-photos.jpg' }],
        trail: [{ who: MAKER + ' (Maker)', act: copy(A_SUBMIT), at: daysBack(3, '10:05') }] });
    }
    // 16/11 ageing (DEC-143): submitted N days ago
    var AGE = { 'CAP-202608-000912': 2, 'CAP-202608-000850': 6, 'CAP-202608-000851': 12,   // Checker queue
      'CAP-202608-000915': 6, 'CAP-202608-000864': 12, 'CAP-202608-000865': 2 };           // Approver queue
    list.forEach(function (x) {
      var n = AGE[x.ref], tr0 = x.trail && x.trail[0];
      if (n != null && tr0) tr0.at = daysBack(n, String(tr0.at || '').slice(11) || '09:00');
    });
    // 20/11 D1: three pending rejects (DEC-144 menu) aged 12 / 6 / 2 days = the existing Checker tasks of three PARTIAL enterprises (open request = outstanding), no new tasks
    ['CAP-202608-000852', 'CAP-202608-000855', 'CAP-202608-000861'].forEach(function (ref, i) {
      var x = list.filter(function (q) { return q.ref === ref; })[0];
      if (!x || !x.ent) return;
      var e = x.ent, n = [12, 6, 2][i], ext = 'Transfer evidence does not match the declared amount', day = daysBack(n);
      x.stage = 'approve'; x.rvRejPending = { ext: ext, int: 'Bank slip date is after the deadline', by: CHECKER, at: TODAY };
      x.trail = x.trail || [{ who: (x.by || MAKER) + ' (Maker)', act: copy(A_SUBMIT), at: TODAY + ' 09:0' + i }];
      x.trail[0].at = daysBack(n, String(x.trail[0].at || '').slice(11) || '09:0' + i);
      x.trail.push({ who: CHECKER + ' (Checker)', act: { lo: D.lo.mxHistRejReq + ' - ' + D.lo.mxRejReqDoneS, en: D.en.mxHistRejReq + ' - awaiting the Approver' }, at: TODAY + ' 10:1' + i });
      e.hist = e.hist || [];
      for (var k = e.hist.length - 1; k >= 0; k--) { var h = e.hist[k]; if (h && h.st === 'pending' && h.m && Number(h.v) > 0) { h.d = day; h.ref = h.ref || x.ref; break; } }   // the pay row this task is
      e.hist.push({ d: TODAY, a: { lo: D.lo.mxHistRejReq + ' - ' + ext, en: D.en.mxHistRejReq + ' - ' + ext }, m: '', v: 0, u: CHECKER, f: '-', ch: '', internal: 'Bank slip date is after the deadline', st: 'rejectpending', rvk: ['hlRejPend', 'p-warn'], ref: x.ref });
    });
    // 19/11 DEC-227 Approver bundle
    var mk = function (e, ref, pct, stage, no, at) {
      var amt = Math.round(e.cap * pct / 100), tk = { ref: ref, ent: e, amt: amt, mode: 'cash', ptype: 'INSTALLMENT', rvInstNo: no, tr: 'T1', by: MAKER, at: at, stage: stage,
        files: [{ k: 'doc0', lbl: 'ໃບນຳຝາກ', name: 'deposit-' + e.id.slice(-4) + '.pdf' }],
        trail: [{ who: MAKER + ' (Maker)', act: copy(A_SUBMIT), at: '04/08/2026 ' + at }] };
      if (stage === 'approve') tk.trail.push({ who: CHECKER + ' (Checker)', act: { lo: 'ກວດສອບແລ້ວ ສົ່ງຕໍ່ຜູ້ອະນຸມັດ', en: 'Verified and sent to the approver' }, at: '04/08/2026 10:2' + no });
      return tk;
    };
    var e0 = entOf('ELN-2025-1105');
    if (e0) {   // (a) 20/11 DEC-235: ELN-2025-1105 (staff-only, single tranche, never returned): two Checker-passed requests 30% + 70% = full tranche -> one bundle row (items + documents)
      list = list.filter(function (x) { return !(x.ent && x.ent.id === e0.id); });   // its old seeded task (CAP-202608-000854) goes; hist is rebuilt by seedApproved from the new tasks
      e0.hist = []; e0.paid = 0;
      var rq = [mk(e0, 'CAP-202608-001101', 30, 'approve', 1, '09:05'), mk(e0, 'CAP-202608-001102', 70, 'approve', 2, '09:15')];
      rq[1].amt = e0.cap - rq[0].amt;
      var cb = X.capBy ? X.capBy(e0) : { cash: Math.round(e0.cap * 0.5), asset: Math.round(e0.cap * 0.4), labour: e0.cap - Math.round(e0.cap * 0.5) - Math.round(e0.cap * 0.4) };
      var item = function (type, amt) {
        var q = payNew(type, amt); q.touched = true;
        if (type === 'cash') { q.acctNo = '010-2-45821-3'; q.acctName = e0.nameEn || e0.name; }
        else if (type === 'asset') { q.appraised = amt; q.firmName = q.firmName; }
        else { q.lb.name = 'Mr. Somphone Vongsa'; q.lb.idNo = 'LA-884201'; q.lb.months = '6'; }
        return q;
      };
      var f = function (nm, sz) { return { k: 'doc', lbl: nm, name: nm, size: sz }; };
      var c1 = Math.round(rq[0].amt / 2), a1 = rq[0].amt - c1;   // request 1: cash half + asset half
      rq[0].pays = [item('cash', c1), item('asset', a1)]; rq[0].mode = 'cash,asset';
      rq[0].files = [f('bank-slip-' + e0.id.slice(-4) + '-1.pdf', '312 KB'), f('title-deed-' + e0.id.slice(-4) + '.pdf', '1.1 MB'), f('appraisal-report-' + e0.id.slice(-4) + '.pdf', '2.4 MB')];
      rq[1].pays = [item('cash', cb.cash - c1), item('asset', cb.asset - a1), item('labour', cb.labour)]; rq[1].mode = 'cash,asset,labour';   // request 2: exactly the remainder per type
      rq[1].files = [f('bank-slip-' + e0.id.slice(-4) + '-2.pdf', '298 KB'), f('labour-contract.pdf', '740 KB'), f('title-deed-copy.pdf', '1.2 MB')];
      rq.forEach(function (x) { x.pays.forEach(function (q, k) { q.files = x.files.slice(k, k + 1); }); list.push(x); });
    }
    var e1 = entOf('ELN-2025-1013');
    if (e1) { list.push(mk(e1, 'CAP-202608-001103', 30, 'approve', 1, '09:25'), mk(e1, 'CAP-202608-001104', 70, 'checker', 2, '09:35')); }   // (b) 1 of 2 passed -> hidden from the Approver
    return list;
  };

  /* =================== seedReturned =================== */
  // replaces base seedReturned + wrap from: review-2026-11-06. ELN-2025-1006's returned case keeps its submission (e.rvRet) so "Edit & resubmit" has data.
  seedReturned = function () {
    var e = entOf('ELN-2025-1006'); if (!e) return;
    var reason = { lo: 'ຫຼັກຖານການໂອນບໍ່ຊັດເຈນ ຈຶ່ງກວດສອບບໍ່ໄດ້: ຈຳນວນເງິນ ແລະ ເລກບັນຊີຜູ້ໂອນຖືກຕັດອອກ ແລະ ບໍ່ກົງກັບໃບລາຍການທະນາຄານ. ກະລຸນາອັບໂຫຼດສຳເນົາໃບໂອນທີ່ເຕັມ ແລະ ອ່ານອອກໄດ້ ແລ້ວສົ່ງໃໝ່.', en: 'The transfer evidence is unclear and cannot be verified: the amount and the sender account number are cut off, and the slip does not match the bank statement. Please upload a full, readable copy of the slip and resubmit.' };   // long on purpose: the table cells truncate (A15), the banner / edit page show it in full
    var internal = 'Slip amount does not match the bank statement';
    e.hist.push({ d: '03/08/2026', a: { lo: 'ຕີກັບໃຫ້ແກ້ໄຂ - ' + reason.lo, en: 'Returned for correction - ' + reason.en }, m: 'cash', v: 0, u: CHECKER, f: '-', ch: '', st: 'returned', internal: internal });
    e.rvRet = { ref: 'CAP-202608-000907', reason: reason, internal: internal,
      by: CHECKER, sub: MAKER, stage: 'checker', at: '03/08/2026', round: 1,   // 23/11 DEC-251: sub = who submitted
      ch: 'online', split: false,
      pays: [{ type: 'cash', open: true, touched: false, err: '', amt: fmt(e.cap - e.paid), bank: 'BCEL', acctNo: '010-12-00-48206021', acctName: e.nameEn, docType: 'doc0',
        files: [{ k: 'doc0', lbl: 'Transfer slip', name: 'transfer-slip-1006.pdf', size: '312 KB' }] }] };
  };

  /* =================== seedApproved =================== */
  // replaces base seedApproved (its two display-only "signed today" rows on 1005 / 1006 were removed again by approve-sign-split: Signed counts come from
  // the certificate state) + wraps from: review-2026-11-06, z...-d2-play-state-2026-11-20, z...-d3-every-case-2026-11-20, z...-d3-part2-2026-11-20.
  // Runs last in reset / clearCache (after seedTasks / seedReturned): fixes that need both the enterprises and the tasks.
  function payRowsForTasks() {   // 06/11 + 20/11 D1 / D2
    var K = X.seedKit;
    //  a) a "returned" event with no submitted payment before it gets that payment row (one day earlier)
    S.ents.forEach(function (e) {
      var hist = e.hist || [], open = false;
      for (var i = 0; i < hist.length; i++) {
        var h = hist[i];
        if (!h || h.u === 'System') continue;
        if (K.isCapHist(h)) { open = h.st === 'pending'; continue; }
        if (K.isSigned(h)) { open = false; continue; }
        if (!K.isReturn(h)) continue;
        if (!open) {
          var next = hist.slice(i + 1).filter(function (x) { return K.isCapHist(x) && x.st === 'pending'; })[0];
          var v = next ? next.v : e.cap - e.paid;
          if (v > 0) { hist.splice(i, 0, { d: addDays(h.d, -1), a: pendingPayA(), m: h.m || 'cash', v: v, u: MAKER, f: '1', ch: 'chCounter', st: 'pending' }); i++; }
        }
        open = false;
      }
    });
    //  b) every seeded task gets its own pay row tagged with its ref (events follow their row); enterprises whose seed data already has an open row keep it
    var had = {};
    S.ents.forEach(function (e) { had[e.id] = X.payRows(e).some(function (r) { return r.st === 'pending' || r.st === 'approved'; }); });
    S.tasks.forEach(function (x) {
      var e = x.ent;
      if (!e) return;
      var hasRef = function (st) { return (e.hist || []).some(function (h) { return h && h.ref === x.ref && (st ? h.st === st : K.isCapHist(h)); }); };
      if (hasRef()) return;
      if (had[e.id]) {   // 20/11 D2: the seed already has an open pay row without ref: stamp it (same amount first, else the latest) and its events; never two refs on one row
        var hh = e.hist, pick = -1, k;
        for (k = hh.length - 1; k >= 0; k--) if (K.isCapHist(hh[k]) && hh[k].st === 'pending' && !hh[k].ref && Number(hh[k].v) === Number(x.amt)) { pick = k; break; }
        if (pick < 0) for (k = hh.length - 1; k >= 0; k--) if (K.isCapHist(hh[k]) && hh[k].st === 'pending' && !hh[k].ref) { pick = k; break; }
        if (pick >= 0) {
          hh[pick].ref = x.ref;
          for (k = pick + 1; k < hh.length && !K.isCapHist(hh[k]); k++) if (hh[k] && !hh[k].ref && (K.isVerified(hh[k]) || hh[k].st === 'rejectpending')) hh[k].ref = x.ref;
          return;
        }
      }
      var row = { d: '04/08/2026', a: pendingPayA(), m: x.mode, v: x.amt, u: x.by, f: (x.files || []).length, ch: x.ch === 'online' ? '' : 'chCounter', st: 'pending', ref: x.ref };
      if (x.ptype) row.pt = x.ptype;
      if (x.tr) row.tr = x.tr;
      e.hist.push(row);
      if (x.rvRejPending) {
        var rp = x.rvRejPending;
        e.hist.push({ d: '04/08/2026', a: { lo: D.lo.mxHistRejReq + ' - ' + rp.ext, en: D.en.mxHistRejReq + ' - ' + rp.ext }, m: '', v: 0, u: rp.by, f: '-', ch: '', internal: rp.int, st: 'rejectpending', rvk: ['hlRejPend', 'p-warn'], ref: x.ref });
      } else if (x.stage === 'approve') e.hist.push({ d: '04/08/2026', a: { lo: 'ກວດສອບໂດຍ Checker', en: 'Verified by the Checker' }, m: '', v: 0, u: CHECKER, f: '-', ch: '', st: 'complete', ref: x.ref });
    });
    //  c) 01/12 D4: ONE row per request. An upstream "submitted -> returned" pair right in front of a seeded request of the same amount is that request before it was
    //     resubmitted (DEC-093: a Return is fixed and resubmitted as the SAME request). The pair takes the ref and the open row is marked as the resubmission, so
    //     rvPayRows folds them (before: 11 enterprises of 1101..1113 showed a stale "Returned" row with no Edit next to the Pending row, also in the Maker workspace).
    S.tasks.forEach(function (x) {
      var e = x.ent, hh = e && e.hist, i = -1, k;
      if (!hh || e.rvRet) return;
      for (k = 0; k < hh.length; k++) if (hh[k] && hh[k].ref === x.ref && K.isCapHist(hh[k])) { i = k; break; }
      if (i < 2 || hh[i].rvResub) return;
      var ret = hh[i - 1], first = hh[i - 2];
      if (K.isReturn(ret) && !ret.ref && K.isCapHist(first) && first.st === 'pending' && !first.ref && Number(first.v) === Number(hh[i].v)) { first.ref = x.ref; ret.ref = x.ref; hh[i].rvResub = true; }
    });
    //     The stored returned / rejected request (e.rvRet / e.rvRej): its row and its Return / Reject event carry the request's ref too.
    S.ents.forEach(function (e) {
      var cl = e.rvRet || e.rvRej, hh = e.hist || [], k;
      if (!cl || !cl.ref || hh.some(function (h) { return h && h.ref === cl.ref; })) return;
      for (k = hh.length - 1; k > 0; k--) {
        if (hh[k] && !hh[k].ref && (hh[k].st === 'returned' || hh[k].st === 'rejected') && !(Number(hh[k].v) > 0) && K.isCapHist(hh[k - 1]) && !hh[k - 1].ref) { hh[k].ref = cl.ref; hh[k - 1].ref = cl.ref; break; }
      }
    });
  }

  /* 20/11 D3: every case of the case picker plays to its end with per-type amounts that agree with eBRS. Play-time requests are never touched.
     - The rule (DEC-164/165/208/235): per tranche, what each capital type gets over all its requests never goes above that type's eBRS amount
       (tranche capital split by the capBy shares); Declaration 2 must equal the remaining amount of every type.
     - Many seeds (upstream rows, 11xx mock tasks, D1 bundles, tranche demos) record a request as ONE type (mostly "cash") for its whole amount, e.g. ELN-2025-1005
       "Cash 180M" with an eBRS cash amount of 90M, ELN-2025-1013 Declaration 2 "Cash 280M" when only 80M cash is left.
     - Seeded tasks without a request type take the one their pay row shows (INSTALLMENT / ONETIME): a 30% Declaration 1 then waits at the Approver for the rest of
       its tranche like a played one (DEC-227 / DEC-229), instead of being approved alone.
     - Per enterprise and tranche, in history order: a paid row, an open request (task) or the stored returned submission (e.rvRet) whose split still fits the
       remaining per-type amounts is kept as it is; one that does not fit gets a split: the exact remaining amounts when it completes the tranche, else its amount
       spread over the remaining amounts. The new split is written to the request (task.pays / mode, e.rvRet.pays) and to its pay row (h.pays / h.m), with mock
       item details (shareholder, account, documents) so a Return -> resubmit or a later Declaration reads the same numbers. */
  var TYPES3 = ['cash', 'asset', 'labour'];
  function spread(amt, w) {   // amt over the weights w (labour takes the rounding rest)
    var out = { cash: 0, asset: 0, labour: 0 }, tot = w.cash + w.asset + w.labour || 1, left = amt;
    TYPES3.forEach(function (k, i) { var v = i === TYPES3.length - 1 ? left : Math.round(amt * w[k] / tot); out[k] = v; left -= v; });
    return out;
  }
  function partsOf(pays, m, v) {
    var o = { cash: 0, asset: 0, labour: 0 }, ms = String(m || '').split(',');
    if (pays && pays.length) { pays.forEach(function (p) { if (o[p.type] != null) o[p.type] += payAmt(p); }); return o; }
    if (ms.length === 1 && o[ms[0]] != null) { o[ms[0]] = v; return o; }
    return null;
  }
  function fits(p, room) { return !!p && TYPES3.every(function (k) { return p[k] <= room[k]; }); }
  function item(e, type, amt, n) {
    var p = payNew(type, amt), sh = X.shareholders ? X.shareholders(e) : [], id4 = e.id.slice(-4);
    p.touched = true; p.open = true; p.err = '';
    if (sh.length) p.shareholder = sh[n % sh.length];
    if (type === 'cash') {
      p.acctNo = '010-2-45821-3'; p.acctName = e.nameEn || e.name;
      p.files = [{ k: 'BANK_STATEMENT', lbl: 'Bank transfer statement', name: 'bank-statement-' + id4 + '.pdf', size: '312 KB' }];
    } else if (type === 'asset') {
      p.vals.deedNo = '4471-C';
      p.files = [{ k: 'TITLE_DEED', lbl: 'Title deed', name: 'title-deed-' + id4 + '.pdf', size: '1.1 MB' }, { k: 'OWNERSHIP_TRANSFER', lbl: 'Ownership transfer', name: 'ownership-transfer-' + id4 + '.pdf', size: '640 KB' }];
    } else {
      p.lb.name = 'Mr. Somphone Vongsa'; p.lb.idNo = 'LA-884201'; p.lb.months = '6';
      p.files = [{ k: 'PARTNERSHIP_AGREEMENT', lbl: 'Partnership agreement', name: 'labour-contract-' + id4 + '.pdf', size: '740 KB' }];
    }
    return p;
  }
  function paysFor(e, parts) {
    var n = 0, out = [];
    TYPES3.forEach(function (k) { if (parts[k] > 0) out.push(item(e, k, parts[k], n++)); });
    return out;
  }
  X.d3Pays = paysFor;   // screens.js: requests a screen builds itself (e.g. the 100% ONETIME request of the increase screens)
  function splitEnt(e) {
    var T = X.tr, cb = X.capBy ? X.capBy(e) : null;
    if (!T || !cb || !X.payRows) return;
    var trs = T.calc(e), room = {}, taken = {};
    trs.forEach(function (r) { room[r.id] = spread(r.cap, cb); taken[r.id] = 0; });
    function trOf(h, tk) {
      var id = h.tr || (tk && tk.tr);
      if (id && room[id]) return id;
      var r = trs.filter(function (q) { return taken[q.id] + h.v <= q.cap; })[0];   // legacy rows / requests: oldest tranche with room (as TR.calc applies e.paid)
      return r ? r.id : trs[trs.length - 1].id;
    }
    X.payRows(e).forEach(function (r) {
      var h = r.h, tk = r.ref ? S.tasks.filter(function (x) { return x.ref === r.ref && x.ent === e; })[0] : null;
      if (tk && !tk.ptype && r.pt) tk.ptype = r.pt;   // the request type its row already shows (most seeded tasks had none, so a split Declaration 1 reached the Approver alone, against DEC-227)
      var ret = r.st === 'returned' && e.rvRet && (!e.rvRet.ref || !r.ref || e.rvRet.ref === r.ref) ? e.rvRet : null;
      if (r.st === 'rejected' || (r.st === 'returned' && !ret)) return;
      var amt = tk ? tk.amt : ret && ret.pays ? ret.pays.reduce(function (a, p) { return a + payAmt(p); }, 0) : h.v;
      var id = trOf(h, tk), rm = room[id], cur = tk ? partsOf(tk.pays, tk.mode, amt) : ret ? partsOf(ret.pays, h.m, amt) : partsOf(h.pays, h.m, h.v);
      taken[id] += amt;
      if (!fits(cur, rm)) {
        var left = rm.cash + rm.asset + rm.labour;
        cur = amt >= left ? { cash: rm.cash, asset: rm.asset, labour: rm.labour } : spread(amt, rm);
        if (cur.cash + cur.asset + cur.labour !== amt) return;   // the request is larger than the tranche can take: leave the seed as it is
        var pays = paysFor(e, cur), mode = pays.map(function (p) { return p.type; }).join(',');
        if (tk) { tk.pays = pays; tk.mode = mode; }
        if (ret) ret.pays = copy(pays);
        h.pays = copy(pays); h.m = mode;
      }
      else if (tk && tk.pays && tk.pays.length && !(h.pays && h.pays.length)) h.pays = copy(tk.pays);   // the row keeps the request's split after approval
      TYPES3.forEach(function (k) { rm[k] = Math.max(0, rm[k] - cur[k]); });
    });
  }

  // 01/12 D4: a paid seed row is a COMPLETED request, so it reads like a played one: "By" = who submitted it (the Maker at the counter, not the Checker) and the History tab
  // has its "Verified by the Checker" and "Approved" events (before: one "Submitted" line under the Checker's name and nothing else). The two events carry no amount and no
  // open row, so the Capital tab (rvPayRows) ignores them; e.hist keeps its identity (splice).
  function completeTrail(e) {
    var K = X.seedKit, hh = e.hist || [], i, h, nx;
    for (i = hh.length - 1; i >= 0; i--) {
      h = hh[i]; nx = hh[i + 1];
      if (!h || !K.isCapHist(h) || h.st !== 'complete' || (nx && (K.isVerified(nx) || K.isSigned(nx)))) continue;
      if (h.u === CHECKER) h.u = MAKER;
      var ev = function (a, u, done) { var r = { d: h.d, a: a, m: '', v: 0, u: u, f: '-', ch: '', st: 'complete' }; if (h.ref) r.ref = h.ref; if (h.tr) r.tr = h.tr; if (done) r.rvDone = true; return r; };
      hh.splice(i + 1, 0, ev({ lo: 'ກວດສອບໂດຍ Checker', en: 'Verified by the Checker' }, CHECKER), ev({ lo: 'ອະນຸມັດ', en: 'Approved' }, 'ຫົວໜ້າພະແນກ', true));
    }
  }

  seedApproved = function () {
    payRowsForTasks();
    S.ents.forEach(function (e) { X.assignInstNo(e); });   // 20/11 D2 C2: one instalment number per request (shared/task-review.js)
    S.ents.forEach(function (e) { if (e && e.hist && e.cap > 0) splitEnt(e); });   // 20/11 D3 per-type split
    // 01/12 D4 (Black): an unpaid penalty blocks a declaration (DEC-259), so a seeded open request of an enterprise with unpaid penalty invoices was submitted BEFORE the
    // earliest of them was issued: 2 days earlier, same time of day (1007 -> 13/07/2026, 1013 -> 18/07/2026, 1016 -> 13/05/2026, after its tier-1 invoice paid on 30/04/2026).
    // Later events of the request (Checker pass, reject request) keep their own day. headless/audit.cjs checks the rule on every state.
    S.tasks.forEach(function (tk) {
      var e = tk.ent, t0 = tk.trail && tk.trail[0], first = 0;
      if (!e || !t0 || !t0.at) return;
      (S.invs || []).forEach(function (iv) {
        var d = iv.ent === e.id && iv.kind === 'penalty' && (iv.status === 'PENDING' || iv.status === 'PROOF_SENT') ? parseDMY(iv.iss) : 0;
        if (d && (!first || d < first)) first = d;
      });
      if (first && parseDMY(t0.at) >= first) t0.at = fmtDMY(first - 2 * 86400000) + String(t0.at).slice(10);
    });
    // 20/11 D3 Part 2 B18: every seeded request's pay row (and the rows after it) takes the day the request was submitted (trail[0].at), like the queue and the trail
    S.tasks.forEach(function (tk) {
      var at = tk.ref && tk.ent && tk.ent.hist && tk.trail && tk.trail[0] && tk.trail[0].at, m = /^(\d\d\/\d\d\/\d{4})/.exec(at || '');
      if (!m) return;
      tk.ent.hist.forEach(function (h) {
        if (h.ref !== tk.ref) return;
        if (h.st === 'pending') h.d = m[1]; else if (parseDMY(h.d) < parseDMY(m[1])) h.d = m[1];
      });
    });
    // 1005: fully paid and signed 12 days ago: its last pay row is that day (DEC-254: approving and signing are one step), so Capital & History and the certificate agree
    var e5 = entOf('ELN-2025-1005'), c5 = e5 && (e5.certs || []).slice(-1)[0];
    if (c5 && c5.at) {
      var last = null; (e5.hist || []).forEach(function (h) { if (h.st === 'complete' && h.v > 0) last = h; });
      if (last) last.d = c5.at;
    }
    S.ents.forEach(completeTrail);
  };

  /* =================== reset / clearCache: finish the seed =================== */
  // from: zzzzzzzzzzzz-moic-1611-2026-11-16, zzzzzzzzzzzzzzzzz-capital-by-type-2026-11-17, z...-d3-part2-2026-11-20 (B17, C11)
  // B17 Valuation jobs (S.valjobs) are tied to the open request they belong to (rvTaskRef / rvPayIdx = the request's asset item); amt = that item's amount, so a company's
  //     jobs never exceed its asset amount. A job whose company has no open request with an asset item is dropped (1001 x2, 1006, 1005 history, 1101, ...). A request already past
  //     the appraisal step (Checker / Approver stage) has its job accepted. Runs after reset() / clearCache() (S.valjobs is set after seedApproved), never touches jobs that
  //     already carry rvTaskRef (played requests).
  // DEC-050: requests whose asset item still waits for its valuation firm (APPRAISAL_PENDING) keep real open jobs in the default seed
  var OPEN_AT_FIRM = { 'CAP-202608-000861': 'doing', 'CAP-202608-000855': 'doing' };
  function fixJobs() {
    if (!S || !S.valjobs || !S.tasks) return false;
    var used = {};
    S.valjobs = S.valjobs.filter(function (j) {
      if (j.rvTaskRef) return true;
      var tk = S.tasks.filter(function (x) { return x.ent && x.ent.id === j.ent && (x.pays || []).some(function (p) { return p.type === 'asset'; }); })[0];
      if (!tk) return false;
      var idx = []; tk.pays.forEach(function (p, i) { if (p.type === 'asset') idx.push(i); });
      var k = used[tk.ref] || 0; if (k >= idx.length) return false;
      used[tk.ref] = k + 1;
      j.rvTaskRef = tk.ref; j.rvPayIdx = idx[k]; j.seeded = true; j.amt = payAmt(tk.pays[idx[k]]);
      if (tk.stage === 'checker' || tk.stage === 'approve') j.status = 'accepted';
      if (OPEN_AT_FIRM[tk.ref]) { j.status = OPEN_AT_FIRM[tk.ref]; j.net = 'in'; j.firm = 'Lao Valuation Co., Ltd.'; toAppraisal(tk); }
      if (tk.ref === 'CAP-202608-000855') {   // 23/11 DEC-252: one firm-returned asset in the default seed -> the enterprise is in the Maker's Returned tab (reason + firm), Fix = partial edit
        var why = 'Land title copy is not legible and the plot size does not match the title. Please attach a clear copy and correct the size.';
        j.status = 'returned'; j.files = []; j.remark = ''; j.retReason = { lo: why, en: why };
        tk.pays[idx[k]].ret = { reason: { lo: why, en: why }, by: j.firm, at: '03/08/2026' };
      }
      return true;
    });
    return true;
  }
  function toAppraisal(tk) {
    if (tk.stage === 'appraisal') return;
    tk.stage = 'appraisal';
    tk.trail = (tk.trail || []).slice(0, 1);
    var firms = []; S.valjobs.forEach(function (j) { if (j.rvTaskRef === tk.ref && firms.indexOf(j.firm) < 0) firms.push(j.firm); });
    tk.trail.push({ who: firms.join(', '), act: { lo: D.lo.rvTrailVal.replace('{firms}', firms.join(', ')), en: D.en.rvTrailVal.replace('{firms}', firms.join(', ')) }, at: (tk.trail[0] && tk.trail[0].at) || '04/08/2026 09:47' });
    var e = tk.ent; e.hist = (e.hist || []).filter(function (h) { return !(h.ref === tk.ref && h.st === 'complete' && !h.v); });
    e.hist.forEach(function (h) { if (h.ref === tk.ref && h.st === 'pending') h.a = { lo: D.lo.rvHistVal, en: D.en.rvHistVal }; });
  }
  // C11: the 3 proof-review penalty invoices (1201, 1204, 1205 PENDING -> PROOF_SENT, DEC-212) are seeded here, not lazily at the first Checker / Approver render,
  // so the Owner figures never depend on who opened a page first
  function seedProofsNow() { if (window.__rcmsPen && window.__rcmsPen.seedProofs) window.__rcmsPen.seedProofs(); }
  /* reset() / clearCache(): ONE definition each (23/11 stage B6). replaces base reset / clearCache (upstream) + wraps from: zzzz-notif-2026-11-10.js (bell read / deleted
     state S.nRead / S.nDel, shell/notifications.js), zzzzzz-admin-settings-2026-11-11.js (System Settings state, window.__rcmsRv.rwInit from screens/admin-settings.js) and
     the seed finish of this file. variants/multi-company.js still wraps each once (OWNER_ENTS default, S.d2). */
  reset = function () {
    S.form = null;   // 19/11 audit: payNew (drafts seeded in seedEnts, called while the old S is still current) reads the previous screen's S.form; a type typed there clamped the seeded draft amounts to 0
    S = { role: null, pick: null, view: 'public', mobile: false, sel: null, tab: 'ALL', mini: false,
      ents: seedEnts(), invs: seedInv(), tasks: [], taskI: 0, form: null, modal: null, notif: [],
      read: false, bell: false, umenu: false, setTab: 'param', finTab: 'fee', dashTab: 'queue', pg: {}, colf: {}, colDraft: {}, certCopy: false,
      valjobs: JSON.parse(JSON.stringify(VALJOBS)), users: JSON.parse(JSON.stringify(USERS_SEED)),
      backReasonInt: '', backReasonExt: '', loginStep: 'cred', loginUser: '', loginPass: '', loginErr: '', tx: null, valI: 0, valForm: { val: null, files: [], err: '', docErr: '' },
      advDraft: null, adv: { kw: '', regNo: '', etype: '', nameLo: '', nameEn: '', prov: '', isic: '', regFrom: '', regTo: '', updFrom: '', updTo: '' } };
    S.tasks = seedTasks(); seedReturned(); seedApproved();
    render();   // the login page; the state below is not read by it
    S.nRead = {}; S.nDel = {};
    S.rwset = X.rwInit(); S.setTab = 'param'; S.apilog = false;
    S.ro = false; S.rvPreviewed = {}; S.mxZoom = 100;   // 16/11 moic review state
    seedProofsNow(); if (fixJobs()) render();
  };
  clearCache = function () {
    S.rwset = X.rwInit(); S.nRead = {}; S.nDel = {};
    S.ents = seedEnts(); S.invs = seedInv(); S.tasks = seedTasks(); seedReturned(); seedApproved(); S.taskI = 0; S.form = null; S.modal = null; S.notif = [];
    S.read = false; S.bell = false; S.umenu = false; S.certCopy = false;
    S.valjobs = JSON.parse(JSON.stringify(VALJOBS)); S.users = JSON.parse(JSON.stringify(USERS_SEED));
    S.backReasonInt = ''; S.backReasonExt = ''; S.tx = null; S.valI = 0; S.valForm = { val: null, files: [], err: '', docErr: '' };
    S.adv = { kw: '', regNo: '', etype: '', nameLo: '', nameEn: '', prov: '', isic: '', regFrom: '', regTo: '', updFrom: '', updTo: '' }; S.advDraft = null;
    if (S.view === 'declare') S.view = S.sel ? 'detail' : 'dash';
    render();
    S.ppvSeeded = false; seedProofsNow(); if (fixJobs()) render();
  };

  (window.__rcmsRv = window.__rcmsRv || {}).payNewItem = function (type) { var p = payNew(type, 0); p.open = true; return p; };   // autofill.js (Alt+F) adds the missing type rows of Declaration 2
})();

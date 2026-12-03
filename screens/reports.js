/* screens/reports.js - code of screen reports. Screen states: screens/reports.states.js.
   Load order: build-order.json. Each "// ==== from patches/<file>" section is code moved from that old patch file (23/11, no logic change);
   a section marked "(part)" is one piece of a split file, and "dup" helpers in it are copies of tiny helpers of that old file. */
// ==== from patches/zzzzzzzzzzzzz-reports-2026-11-16.js ====
/* Shared patch (both designs): Reports page = ONE report, "Registered capital payment tracking report" (DEC-101, DEC-048), brief docs/project/reports-mockup-brief.md.
   Replaces upstream vRep (generic report picker). Sorts last. In-memory state S.rp only; upstream (Repo/FE/rcms-demo-app) untouched.
   Filter card (filterBar): ONE month field (24/11 DEC-265 replaced From / To month; 17/11 DEC-171 dropped name or TIN / notification type); applies on Search or Enter only.
   Default = 2026-03, the month of the sample rows' registration dates (so the table is not empty on open).
   Assumption: a row matches the month when its registration date, notice date or notified-to-MOIC date falls in it.
   @vars: D, S, LU
   @patches: vRep, bind
*/
(function () {
  'use strict';
  function defaults() { return { month: '2026-03', kw: '', type: '' }; }
  LU.check = LU.check || '<path d="M20 6 9 17l-5-5"/>';

  /* ---- text ---- */
  Object.assign(D.en, {
    rpTitle: 'Registered capital payment tracking report', rpTitleSub: 'ຕາຕະລາງຕິດຕາມການປະກອບທຶນຈົດທະບຽນວິສາຫະກິດ',
    rpMonth: 'Month', rpKw: 'Enterprise name or TIN', rpType: 'Notification type',
    rpAll: 'All', rpTPay: 'Capital payment', rpTDec: 'Capital decrease', rpTInc: 'Capital increase', rpTDis: 'Dissolution',
    rpNo: 'No.', rpReg: 'Registration date', rpNotice: 'Decrease / increase / dissolution notice date', rpEnt: 'Enterprise name', rpTin: 'TIN',
    rpGCap: 'Registered capital', rpCash: 'Cash', rpKind: 'In-kind', rpTot: 'Total', rpMoic: 'Notified to MOIC (date)',
    rpGType: 'Notification type', rpGPaid: 'Paid within the 1-year deadline', rpOwed: 'Still owed', rpGAdd: 'Additional payment', rpDate: 'Date',
    rpExport: 'Export', rpExpToast: 'Exported {n} rows as shown in the table', rpExpSub: 'Mockup only: no file is created',
    rpNotes: 'Notes', rpShow: 'Show notes', rpHide: 'Hide notes', rpEmpty: 'No enterprise in the selected month', rpEmptyS: 'Change the month and search again.',
    rpN1: 'Notified and paid in full within 1 year → MOIC issues the payment certificate.',
    rpN2: 'Notified and paid partly within 1 year → no certificate yet; follow up until the deadline.',
    rpN3: 'Not notified and not paid within 1 year → MOIC issues a summons.',
    rpN4: 'Decreased capital but not yet paid → follow up until the 1-year deadline; if not fully paid, issue a summons.',
    rpN5: 'Increased capital but not yet paid → follow up until the 1-year deadline; if not fully paid, issue a summons.',
    rpN6: 'Decreased capital and paid in full within 1 year → certificate.',
    rpN7: 'Increased capital and paid in full within 1 year → certificate.',
    rpN8: 'Dissolution → no amounts are calculated.'
  });
  Object.assign(D.lo, {
    rpTitle: 'ຕາຕະລາງຕິດຕາມການປະກອບທຶນຈົດທະບຽນວິສາຫະກິດ', rpTitleSub: 'Registered capital payment tracking report',
    rpMonth: 'ເດືອນ', rpKw: 'ຊື່ວິສາຫະກິດ ຫຼື ເລກ TIN', rpType: 'ປະເພດການແຈ້ງ',
    rpAll: 'ທັງໝົດ', rpTPay: 'ແຈ້ງຊຳລະທຶນ', rpTDec: 'ຫຼຸດທຶນ', rpTInc: 'ເພີ່ມທຶນ', rpTDis: 'ຍຸບເລີກ',
    rpNo: 'ລ/ດ', rpReg: 'ວັນທີຈົດທະບຽນ', rpNotice: 'ວັນທີແຈ້ງຫຼຸດ/ເພີ່ມທຶນ/ຍຸບເລີກ', rpEnt: 'ຊື່ວິສາຫະກິດ', rpTin: 'TIN',
    rpGCap: 'ທຶນຈົດທະບຽນ', rpCash: 'ເງິນສົດ', rpKind: 'ວັດຖຸ', rpTot: 'ລວມ', rpMoic: 'ວັນທີແຈ້ງ ຈທວ.',
    rpGType: 'ປະເພດການແຈ້ງ', rpGPaid: 'ຊຳລະພາຍໃນກຳນົດ 1 ປີ', rpOwed: 'ຕ້ອງຊຳລະເພີ່ມ', rpGAdd: 'ຊຳລະເພີ່ມ', rpDate: 'ວັນທີ',
    rpExport: 'ສົ່ງອອກ', rpExpToast: 'ສົ່ງອອກ {n} ແຖວ ຕາມທີ່ສະແດງໃນຕາຕະລາງ', rpExpSub: 'ສະເພາະ mockup: ບໍ່ໄດ້ສ້າງໄຟລ໌ຈິງ',
    rpNotes: 'ໝາຍເຫດ', rpShow: 'ສະແດງໝາຍເຫດ', rpHide: 'ເຊື່ອງໝາຍເຫດ', rpEmpty: 'ບໍ່ມີວິສາຫະກິດໃນເດືອນທີ່ເລືອກ', rpEmptyS: 'ປ່ຽນເດືອນ ແລ້ວຄົ້ນຫາອີກຄັ້ງ.',
    rpN1: 'ແຈ້ງ ແລະ ຊຳລະຄົບພາຍໃນ 1 ປີ → ຈທວ ອອກໃບຢັ້ງຢືນການຊຳລະທຶນ.',
    rpN2: 'ແຈ້ງ ແລະ ຊຳລະບາງສ່ວນພາຍໃນ 1 ປີ → ຍັງບໍ່ອອກໃບຢັ້ງຢືນ; ຕິດຕາມຈົນຮອດກຳນົດ.',
    rpN3: 'ບໍ່ແຈ້ງ ແລະ ບໍ່ຊຳລະພາຍໃນ 1 ປີ → ຈທວ ອອກໃບເອີ້ນພົບ.',
    rpN4: 'ຫຼຸດທຶນແຕ່ຍັງບໍ່ໄດ້ຊຳລະ → ຕິດຕາມຈົນຮອດກຳນົດ 1 ປີ; ຖ້າຊຳລະບໍ່ຄົບ ໃຫ້ອອກໃບເອີ້ນພົບ.',
    rpN5: 'ເພີ່ມທຶນແຕ່ຍັງບໍ່ໄດ້ຊຳລະ → ຕິດຕາມຈົນຮອດກຳນົດ 1 ປີ; ຖ້າຊຳລະບໍ່ຄົບ ໃຫ້ອອກໃບເອີ້ນພົບ.',
    rpN6: 'ຫຼຸດທຶນ ແລະ ຊຳລະຄົບພາຍໃນ 1 ປີ → ອອກໃບຢັ້ງຢືນ.',
    rpN7: 'ເພີ່ມທຶນ ແລະ ຊຳລະຄົບພາຍໃນ 1 ປີ → ອອກໃບຢັ້ງຢືນ.',
    rpN8: 'ຍຸບເລີກ → ບໍ່ຄິດໄລ່ຈຳນວນເງິນ.'
  });

  /* ---- sample data (kip, 2026) mirroring the Lao sheet; ent = id in S.ents; t = types; c = [cash, in-kind]; p = paid [cash, in-kind] ---- */
  var ROWS = [
    { ent: 'ELN-2025-1001', reg: '2026-03-23', notice: '',           moic: '2026-04-02', c: [250000, 250000], p: [250000, 250000], t: ['pay'] },
    { ent: 'ELN-2025-1002', reg: '2026-03-23', notice: '',           moic: '2026-04-02', c: [300000, 200000], p: [250000, 100000], t: ['pay'] },
    { ent: 'ELN-2025-1003', reg: '2026-03-23', notice: '',           moic: '',           c: [300000, 200000], p: [0, 0],           t: [] },
    { ent: 'ELN-2024-1004', reg: '2026-03-23', notice: '2026-03-24', moic: '',           c: [200000, 200000], p: [0, 0],           t: ['dec'] },
    { ent: 'ELN-2025-1005', reg: '2026-03-23', notice: '2026-03-25', moic: '',           c: [600000, 400000], p: [600000, 400000], t: ['inc'] },
    { ent: 'ELN-2025-1006', reg: '2026-03-23', notice: '2026-03-26', moic: '2026-04-02', c: [200000, 200000], p: [200000, 200000], t: ['pay', 'dec'] },
    { ent: 'ELN-2025-1101', reg: '2026-03-23', notice: '2026-03-27', moic: '2026-04-02', c: [600000, 400000], p: [600000, 400000], t: ['pay', 'inc'] },
    { ent: 'ELN-2025-1102', reg: '2026-03-23', notice: '2026-03-28', moic: '',           c: [500000, 500000], p: null,             t: ['dis'] }
  ];
  function st() { return S.rp || (S.rp = { draft: defaults(), applied: defaults(), notes: false }); }
  function dmy(iso) { return iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : ''; }
  function tinOf(id) { var f = window.__rcmsRv && window.__rcmsRv.tinOf; return f ? f(id) : id; }
  function entOf(id) { return S.ents.filter(function (e) { return e.id === id; })[0] || { id: id, name: id }; }
  function inRange(r, a) {
    return [r.reg, r.notice, r.moic].some(function (d) {
      if (!d) return false;
      var m = d.slice(0, 7);
      return !a.month || m === a.month;
    });
  }
  function filtered() {
    var a = st().applied, kw = (a.kw || '').trim().toLowerCase();
    return ROWS.filter(function (r) {
      var e = entOf(r.ent);
      if (!inRange(r, a)) return false;
      if (a.type && r.t.indexOf(a.type) < 0) return false;
      if (kw && (e.name + ' ' + (e.nameEn || '') + ' ' + e.id + ' ' + tinOf(e.id)).toLowerCase().indexOf(kw) < 0) return false;
      return true;
    });
  }

  /* ---- view ---- */
  vRep = function () {
    var s = st(), d = s.draft;
    function fld(k, lbl, ctl) { return '<div class="field"><label for="rp-' + k + '">' + lbl + '</label>' + ctl + '</div>'; }
    function inp(k, type) { return '<input' + (type ? ' type="' + type + '"' : '') + ' id="rp-' + k + '" data-rp="' + k + '" value="' + esc(d[k] || '') + '">'; }
    var panel = filterBar(fld('month', t('rpMonth'), inp('month', 'month')),   // 24/11 DEC-265: one Month field (was From / To month, DEC-171)
      'data-rpclear', 'data-rpsearch');

    var list = filtered();
    var pg = paginate('rp', list, JSON.stringify(s.applied));
    var chk = '<span class="rp-ck">' + luSvg('check') + '</span>';
    var dash = '<span class="rp-dash">-</span>';
    var rows = pg.items.map(function (r, i) {
      var e = entOf(r.ent), n = list.indexOf(r) + 1;
      // 01/12 D4: the money columns come from the store, so the report agrees with the enterprise's Capital Details (registered per type = capBy, confirmed per type = paidBy;
      // in-kind = asset + labour). Before: sample figures of the Lao sheet, e.g. 350,000 paid for an enterprise that has paid nothing. Dates and change types stay report samples.
      var RV = window.__rcmsRv || {}, cb = e.cap && RV.capBy ? RV.capBy(e) : null, pb = cb && RV.paidBy ? RV.paidBy(e) : null;
      r = { reg: r.reg, notice: r.notice, moic: r.moic, c: cb ? [cb.cash, cb.asset + cb.labour] : r.c, p: !r.p ? null : pb ? [pb.cash, pb.asset + pb.labour] : r.p,
        t: r.t.filter(function (k) { return k !== 'pay'; }).concat(pb && e.paid > 0 ? ['pay'] : !pb && r.t.indexOf('pay') >= 0 ? ['pay'] : []) };
      var cap = r.c[0] + r.c[1], dis = !r.p;
      var paid = dis ? 0 : r.p[0] + r.p[1], owed = cap - paid;
      function num(v) { return dis ? dash : fmt(v); }
      return '<tr><td class="num">' + n + '</td><td class="num">' + dmy(r.reg) + '</td><td class="num">' + dmy(r.notice) + '</td>' +
        '<td style="min-width:150px"><span class="co">' + esc(lang === 'en' && e.nameEn ? e.nameEn : e.name) + '</span></td><td class="num">' + tinOf(e.id) + '</td>' +
        '<td class="r num">' + fmt(r.c[0]) + '</td><td class="r num">' + fmt(r.c[1]) + '</td><td class="r num">' + fmt(cap) + '</td>' +
        '<td class="num">' + dmy(r.moic) + '</td>' +
        ['pay', 'dec', 'inc', 'dis'].map(function (k) { return '<td class="rp-c">' + (r.t.indexOf(k) >= 0 ? chk : '') + '</td>'; }).join('') +
        '<td class="r num">' + (dis ? dash : fmt(r.p[0])) + '</td><td class="r num">' + (dis ? dash : fmt(r.p[1])) + '</td><td class="r num">' + num(paid) + '</td>' +
        '<td class="r num"' + (!dis && owed > 0 ? ' style="font-weight:700;color:var(--bad)"' : '') + '>' + num(owed) + '</td>' +
        '<td class="num"></td><td class="r num"></td><td class="r num"></td></tr>';
    }).join('');
    function th(k, extra) { return '<th' + (extra || '') + '>' + t(k) + '</th>'; }
    var head = '<thead><tr>' + th('rpNo', ' rowspan="2"') + th('rpReg', ' rowspan="2"') + th('rpNotice', ' rowspan="2"') + th('rpEnt', ' rowspan="2"') + th('rpTin', ' rowspan="2"') +
      th('rpGCap', ' colspan="3" class="rp-g"') + th('rpMoic', ' rowspan="2"') + th('rpGType', ' colspan="4" class="rp-g"') + th('rpGPaid', ' colspan="4" class="rp-g"') + th('rpGAdd', ' colspan="3" class="rp-g"') + '</tr>' +
      '<tr>' + th('rpCash', ' class="r"') + th('rpKind', ' class="r"') + th('rpTot', ' class="r"') +
      th('rpTPay', ' class="rp-c"') + th('rpTDec', ' class="rp-c"') + th('rpTInc', ' class="rp-c"') + th('rpTDis', ' class="rp-c"') +
      th('rpCash', ' class="r"') + th('rpKind', ' class="r"') + th('rpTot', ' class="r"') + th('rpOwed', ' class="r"') +
      th('rpDate') + th('rpCash', ' class="r"') + th('rpKind', ' class="r"') + '</tr></thead>';
    var body = rows ? '<table class="tight rp-tbl">' + head + '<tbody>' + rows + '</tbody></table>' + pg.bar
      : '<div class="empty"><b>' + t('rpEmpty') + '</b>' + t('rpEmptyS') + '</div>';

    var notes = '<div class="rp-notes"><button type="button" class="lnkbtn tgl' + (s.notes ? ' open' : '') + '" data-rpnotes>' + t(s.notes ? 'rpHide' : 'rpShow') + luSvg('chevronDown') + '</button>' +
      (s.notes ? '<ol>' + [1, 2, 3, 4, 5, 6, 7, 8].map(function (n) { return '<li>' + t('rpN' + n) + '</li>'; }).join('') + '</ol>' : '') + '</div>';
    var inner = panel + '<div class="card"><div class="h" style="padding-bottom:14px"><h3>' + t('rpTitle') + '</h3><span class="cnt">' + list.length + ' / ' + ROWS.length + '</span>' +
      '<span style="margin-left:auto" class="acts"><button class="btn ghost sm" data-rpexport>' + luSvg('download') + t('rpExport') + '</button></span></div>' +
      '<div class="c" style="padding:0">' + body + '</div></div>' +
      '<div class="card rp-notecard"><div class="c">' + notes + '</div></div>';
    return shell(t('rpTitle'), '', inner);
  };

  /* ---- handlers ---- */
  var _bindRp = bind;
  bind = function () {
    _bindRp();
    if (S.view !== 'rep') return;
    var s = st();
    function search() { s.applied = JSON.parse(JSON.stringify(s.draft)); render(); }
    document.querySelectorAll('[data-rp]').forEach(function (el) {
      var k = el.getAttribute('data-rp'), txt = el.tagName === 'INPUT';
      el[txt ? 'oninput' : 'onchange'] = function () { s.draft[k] = el.value; };
      if (txt) el.onkeydown = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); search(); } };
    });
    document.querySelectorAll('[data-rpsearch]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); search(); }; });
    document.querySelectorAll('[data-rpclear]').forEach(function (b) { b.onclick = function () { s.draft = defaults(); s.applied = defaults(); render(); }; });
    document.querySelectorAll('[data-rpnotes]').forEach(function (b) { b.onclick = function () { s.notes = !s.notes; render(); }; });
    document.querySelectorAll('[data-rpexport]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); toast(t('rpExpToast').replace('{n}', filtered().length), t('rpExpSub'), true); }; });
  };
})();

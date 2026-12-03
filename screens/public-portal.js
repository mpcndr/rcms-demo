/* screens/public-portal.js - code of screen public-portal (view 'public' = hero start page + results page, view 'publicDetail' = read-only enterprise page: Enterprise Registration Details card + a Notes (disclaimer) box under it, DEC-334 item 5, view 'publicStats' = Statistics page holding the Nationwide overview (4 KPI chips + "Capital payment status" panel), moved off the results page 01/12 (DEC-334 item 4)): the PUBLIC landing page (team decision 01/12/2026, DEC-334 amended).
   Open to anyone without login; "Log in" (top right) goes to the existing Login page. NOT a role and NOT the External Agency portal (vPortal stays as is). No app shell.
   Nav menu "Search enterprises | Statistics" in every public header (hero too); the hero also has the link "View all statistics" -> 'publicStats'.
   Start (S.pp.q empty): DBD-DataWarehouse-style hero - brand gradient (--m-dark / --m / --m-600), logo + RCMS + system name + tagline, ONE search box (min 3 characters, trimmed; a shorter value shows a hint and the icon looks off),
   under it the 4 country KPI tiles (Enterprises, Complete, Overdue amber, Suspended red last; % paid removed after team review 01/12) (DEC-275), the "View all statistics" link, "Data as of" + ministry name. No donuts / table / footer on the hero.
   Results (S.pp.q set): compact header with the search box again -> results panel only (title with the query + hit count, no status tabs, 13-column table, pager, empty state) -> footer. Nationwide overview now lives on the Statistics page ('publicStats').
   Query rule: case-insensitive substring of the enterprise name (lo or en); when the query is digits only (spaces / dashes ignored, at least 3 digits) also a substring of the TIN.
   Numbers: X.sdCountry() (screens/summary-dashboard.js, 'admin' = nationwide): enterprises = sum of the payment donut; Complete / Overdue = payment counts 5 / 3; Suspended = overdue-duration bucket 5.
   Table rows = S.ents: name / nameEn, TIN = rvTinOf, type, prov, reg, due (while outstanding), cap, X.capBy split, paid, outstanding = cap - paid (derived), status pill. Row click -> 'publicDetail' (S.ppSel), Back returns to the results (query kept).
   03/12 DEC-344: 'publicStats' has two tabs - Capital payment statistics (the overview above, default) | Registration statistics (regTab: filters, 4 chips, status x enterprise-type table).
   03/12 DEC-345: 'publicDetail' redesigned - navy band with the name(s), one registration card (regDetailCard opt.pub, each value shown once), amber Remark strip, Notes in two columns.
   State: S.pp = { draft (typed), q (applied), hint, pg, size, st: { tab, mode, year, metric } (Statistics page) }. Wired in shell/render.js view() and the Login page (screens/signup.js: Home link + logo -> hero). Screen states: screens/public-portal.states.js.
   @vars: S, D
   @patches: bind
*/
(function () {
  var X = window.__rcmsRv = window.__rcmsRv || {};
  var TXT = {
    ppLogin: ['Log in', 'ເຂົ້າສູ່ລະບົບ'], ppHome: ['Home', 'ໜ້າຫຼັກ'],
    ppKEnt: ['Enterprises', 'ຈຳນວນວິສາຫະກິດ'], ppKComplete: ['Complete (fully paid)', 'ຊຳລະຄົບແລ້ວ'],
    ppKSusp: ['Suspended', 'ຖືກລະງັບ'], ppKOver: ['Overdue', 'ເກີນກຳນົດ'],
    ppP1: ['Capital payment status', 'ສະຖານະການຊຳລະທຶນ'], ppP1Sub: ['Nationwide: registered capital by type, and enterprises by payment status', 'ທົ່ວປະເທດ: ທຶນຈົດທະບຽນແຍກຕາມປະເພດ ແລະ ວິສາຫະກິດແຍກຕາມສະຖານະການຊຳລະ'],
    ppInKind: ['In-kind', 'ຊັບສິນ'],
    ppST: ['Search enterprises', 'ຄົ້ນຫາວິສາຫະກິດ'], ppSSub: ['Search by enterprise name or TIN', 'ຄົ້ນຫາດ້ວຍຊື່ວິສາຫະກິດ ຫຼື TIN'],
    ppName: ['Enterprise name', 'ຊື່ວິສາຫະກິດ'], ppTin: ['TIN', 'TIN'], ppNamePh: ['e.g. Savan', 'ຕົວຢ່າງ: Savan'], ppTinPh: ['10-digit TIN', 'TIN 10 ຕົວເລກ'],
    ppClear: ['Clear', 'ລ້າງ'], ppSearch: ['Search', 'ຄົ້ນຫາ'],
    ppCEnt: ['Enterprise', 'ວິສາຫະກິດ'], ppCType: ['Type', 'ປະເພດ'], ppCProv: ['Province', 'ແຂວງ'], ppCReg: ['Registered on', 'ວັນທີຈົດທະບຽນ'], ppCDue: ['Payment due', 'ກຳນົດຊຳລະ'],
    ppCCap: ['Registered capital (kip)', 'ທຶນຈົດທະບຽນ (ກີບ)'], ppCCash: ['Cash', 'ເງິນສົດ'], ppCKind: ['In-kind', 'ຊັບສິນ'], ppCLab: ['Labour', 'ແຮງງານ'],
    ppCPaid: ['Paid', 'ຊຳລະແລ້ວ'], ppCOut: ['Outstanding', 'ຍັງຄ້າງ'], ppCStatus: ['Status', 'ສະຖານະ'],
    ppNone: ['No enterprise matches this search', 'ບໍ່ພົບວິສາຫະກິດທີ່ກົງກັບການຄົ້ນຫາ'], ppNoneS: ['Check the name or TIN and try again', 'ກວດຊື່ ຫຼື TIN ແລ້ວລອງໃໝ່'],
    ppBack: ['Back', 'ກັບຄືນ'],
    ppTag: ['Search registered capital payment status of enterprises in Lao PDR', 'ຄົ້ນຫາສະຖານະການຊຳລະທຶນຈົດທະບຽນຂອງວິສາຫະກິດໃນ ສປປ ລາວ'],
    ppPh: ['Search by enterprise name or TIN (at least 3 characters)', 'ຄົ້ນຫາດ້ວຍຊື່ວິສາຫະກິດ ຫຼື TIN (ຢ່າງໜ້ອຍ 3 ຕົວອັກສອນ)'], ppMin3: ['Enter at least 3 characters', 'ກະລຸນາປ້ອນຢ່າງໜ້ອຍ 3 ຕົວອັກສອນ'],
    ppResFor: ['Search results for', 'ຜົນການຄົ້ນຫາ'], ppResSub: ['Enterprises whose name or TIN matches the search', 'ວິສາຫະກິດທີ່ຊື່ ຫຼື TIN ກົງກັບການຄົ້ນຫາ'],
    ppMin: ['Ministry of Industry and Commerce', 'ກະຊວງ ອຸດສາຫະກຳ ແລະ ການຄ້າ'], ppAsOf: ['Data as of', 'ຂໍ້ມູນ ນັບຮອດ'], ppOver: ['Nationwide overview', 'ພາບລວມທົ່ວປະເທດ'],
    ppNavSearch: ['Search enterprises', 'ຄົ້ນຫາວິສາຫະກິດ'], ppNavStats: ['Statistics', 'ສະຖິຕິ'],
    ppNoteH: ['Notes', 'ໝາຍເຫດ'],
    ppN1: ['Juristic person data : This is only general information that is disclosed to serve the public; it cannot be used as a legal reference.', 'ຂໍ້ມູນນິຕິບຸກຄົນ : ຂໍ້ມູນນີ້ເປັນພຽງຂໍ້ມູນທົ່ວໄປທີ່ເປີດເຜີຍເທົ່ານັ້ນ ເພື່ອປະໂຫຍດໃນການໃຫ້ບໍລິການປະຊາຊົນ ບໍ່ສາມາດນຳໄປໃຊ້ອ້າງອີງໄດ້ຕາມກົດໝາຍ.'],
    ppN2: ['Financial statement data : This data comes from the financial statements submitted by the juristic person; the actual facts should be looked into when assessing its standing.', 'ຂໍ້ມູນງົບການເງິນ : ຂໍ້ມູນນີ້ເປັນຂໍ້ມູນທີ່ໄດ້ຈາກການນຳສົ່ງງົບການເງິນຂອງນິຕິບຸກຄົນ ຂໍ້ເທັດຈິງເປັນສິ່ງທີ່ຄວນຊອກຫາໄວ້ພິຈາລະນາຖານະ.'],
    ppN3: ['"Years financial statements were submitted" shows only the latest financial years submitted, going back 5 years. For further checks, request the service through the RCMS system.', 'ຂໍ້ມູນ "ປີທີ່ສົ່ງງົບການເງິນ" ສະແດງສະເພາະປີງົບການເງິນຫຼ້າສຸດຍ້ອນຫຼັງ 5 ປີ ທີ່ໄດ້ມີການນຳສົ່ງ ຫາກຕ້ອງການກວດສອບຂໍ້ມູນເພີ່ມເຕີມສາມາດຂໍໃຊ້ບໍລິການຜ່ານລະບົບ RCMS.'],
    ppN4: ['"Business type in the latest financial statement" is the business type of the enterprise as stated in the latest year\'s, latest-version financial statement submitted.', 'ຂໍ້ມູນ "ປະເພດທຸລະກິດທີ່ສົ່ງງົບການເງິນປີຫຼ້າສຸດ" ຄື ປະເພດທຸລະກິດຂອງກິດຈະການຕາມທີ່ລະບຸໃນແບບນຳສົ່ງງົບການເງິນ ປີຫຼ້າສຸດ ແລະ ສະບັບຫຼ້າສຸດທີ່ໄດ້ນຳສົ່ງ.'],
    ppN5: ['"Business group" and "Business size" come from the latest year\'s, latest-version financial statement submitted, or from the registered capital when no financial statement has been submitted yet.', 'ຂໍ້ມູນ "ກຸ່ມທຸລະກິດ" ແລະ "ຂະໜາດທຸລະກິດ" ມາຈາກຂໍ້ມູນງົບການເງິນປີຫຼ້າສຸດ ແລະ ສະບັບຫຼ້າສຸດທີ່ໄດ້ນຳສົ່ງ ຫຼື ທຶນຈົດທະບຽນກໍລະນີຍັງບໍ່ນຳສົ່ງງົບການເງິນ.'],
    ppAllStats: ['View all statistics', 'ເບິ່ງສະຖິຕິທັງໝົດ'], ppStatsSub: ['Registered capital and capital payment status of all enterprises in Lao PDR', 'ທຶນຈົດທະບຽນ ແລະ ສະຖານະການຊຳລະທຶນຂອງວິສາຫະກິດທັງໝົດໃນ ສປປ ລາວ'],
    // 03/12 DEC-344: Registration statistics tab (LO texts are temporary translations, to confirm with the LO team)
    ppTabPay: ['Capital payment statistics', 'ສະຖິຕິການຊຳລະທຶນ'], ppTabReg: ['Registration statistics', 'ສະຖິຕິການຈົດທະບຽນ'],
    ppRegSub: ['Enterprise registrations by status and enterprise type, nationwide in Lao PDR', 'ການຈົດທະບຽນວິສາຫະກິດ ແຍກຕາມສະຖານະ ແລະ ປະເພດວິສາຫະກິດ ທົ່ວ ສປປ ລາວ'],
    ppCmp: ['Compare by', 'ປຽບທຽບຕາມ'], ppYearly: ['Yearly', 'ລາຍປີ'], ppMonthly: ['Monthly', 'ລາຍເດືອນ'], ppYear: ['Year', 'ປີ'], ppPeriod: ['Period', 'ໄລຍະ'],
    ppRpEnd: ['End year', 'ປີສິ້ນສຸດ'], ppRpPrev: ['Previous decade', 'ທົດສະວັດກ່ອນ'], ppRpNext: ['Next decade', 'ທົດສະວັດຖັດໄປ'], ppRpHint: ['Select up to 4 years', 'ເລືອກໄດ້ບໍ່ເກີນ 4 ປີ'],
    ppShow: ['Show data', 'ຂໍ້ມູນທີ່ສະແດງ'], ppMCount: ['No. of enterprises', 'ຈຳນວນວິສາຫະກິດ'], ppMCap: ['Registered capital (M LAK)', 'ທຶນຈົດທະບຽນ (ລ້ານກີບ)'],
    ppStNew: ['Newly registered', 'ຈົດທະບຽນໃໝ່'], ppStAct: ['Active', 'ດຳເນີນກິດຈະການຢູ່'], ppStDis: ['Dissolved', 'ເລີກກິດຈະການ'],
    ppStNewN: ['New in period', 'ໃໝ່ໃນໄລຍະ'], ppStActN: ['Balance at period end', 'ຍອດທ້າຍໄລຍະ'], ppStDisN: ['Closed in period', 'ປິດໃນໄລຍະ'],
    ppKAct: ['Active enterprises', 'ວິສາຫະກິດທີ່ດຳເນີນກິດຈະການ'], ppKNet: ['Net change', 'ປ່ຽນແປງສຸດທິ'], ppKNetS: ['Newly registered − dissolved', 'ຈົດທະບຽນໃໝ່ − ເລີກກິດຈະການ'],
    ppTblM: ['Monthly registration statistics', 'ສະຖິຕິການຈົດທະບຽນລາຍເດືອນ'], ppTblY: ['Yearly registration statistics', 'ສະຖິຕິການຈົດທະບຽນລາຍປີ'],
    // 03/12 DEC-346: no '·' separators in this tab's copy
    ppSubCount: ['Number of enterprises, by status and enterprise type', 'ຈຳນວນວິສາຫະກິດ ແຍກຕາມສະຖານະ ແລະ ປະເພດວິສາຫະກິດ'],
    ppSubCap: ['Registered capital in million LAK, by status and enterprise type', 'ທຶນຈົດທະບຽນ (ລ້ານກີບ) ແຍກຕາມສະຖານະ ແລະ ປະເພດວິສາຫະກິດ'],
    ppCEType: ['Enterprise type', 'ປະເພດວິສາຫະກິດ'], ppTot: ['Total', 'ລວມ']
  };
  Object.keys(TXT).forEach(function (k) { D.en[k] = TXT[k][0]; D.lo[k] = TXT[k][1]; });

  var AS_OF = '04/08/2026';   // the demo's fixed "now" (data/seed.js TODAY)
  var SIZES = [5, 10, 25];

  function P() {
    var p = S.pp = S.pp || {};
    ['draft', 'q'].forEach(function (k) { if (p[k] == null) p[k] = ''; });
    if (!p.pg) p.pg = 1; if (!p.size) p.size = 10;
    return p;
  }

  /* one row per seed enterprise; outstanding is derived (registered - paid) */
  function rows() {
    return S.ents.map(function (e) {
      var cb = X.capBy ? X.capBy(e) : { cash: Math.round(e.cap * 0.5), asset: Math.round(e.cap * 0.4), labour: e.cap - Math.round(e.cap * 0.5) - Math.round(e.cap * 0.4) };
      var out = Math.max(0, (e.cap || 0) - (e.paid || 0));
      return { e: e, id: e.id, tin: rvTinOf(e), name: lang === 'lo' ? e.name : (e.nameEn || e.name), other: lang === 'lo' ? (e.nameEn || '') : e.name,
        cap: e.cap || 0, cash: cb.cash, kind: cb.asset, lab: cb.labour, paid: e.paid || 0, out: out, due: out > 0 ? (e.due || '') : '', st: e.status };
    });
  }
  function searched() {
    var q = P().q.trim().toLowerCase(), qd = q.replace(/[\s-]/g, ''), byTin = qd.length >= 3 && /^\d+$/.test(qd);
    return rows().filter(function (r) {
      return String(r.e.name || '').toLowerCase().indexOf(q) >= 0 || String(r.e.nameEn || '').toLowerCase().indexOf(q) >= 0 || (byTin && r.tin.indexOf(qd) >= 0);
    });
  }

  /* ONE search box (hero + results header); the icon looks off while the trimmed value is under 3 characters */
  function box(big) {
    var p = P(), ok = p.draft.trim().length >= 3;
    return '<div class="pp-sbw' + (big ? ' big' : '') + '"><div class="pp-sb"><input id="ppQ" autocomplete="off" aria-label="' + esc(t('ppPh')) + '" placeholder="' + esc(t('ppPh')) + '" value="' + esc(p.draft) + '">' +
      '<button class="pp-sbtn' + (ok ? '' : ' off') + '" id="ppGo" data-ppgo="1" aria-label="' + t('ppSearch') + '">' + luSvg('search') + '</button></div>' +
      '<div class="pp-hint" id="ppHint">' + (p.hint && !ok ? t('ppMin3') : '') + '</div></div>';
  }
  function langSw() { return '<div class="lang"><span' + (lang === 'lo' ? ' class="on"' : '') + ' data-lang="lo">ລາວ</span><span' + (lang === 'en' ? ' class="on"' : '') + ' data-lang="en">EN</span></div>'; }
  function brand() { return '<div class="brand" data-ppreset="1" style="cursor:pointer"><img class="moic-logo" src="' + LOGO + '" alt="MOIC"><span><b>RCMS</b><small>' + t('sysName') + '</small></span></div>'; }
  function nav(active) {
    return '<nav class="pp-nav">' +
      '<a data-ppnav="search"' + (active === 'search' ? ' class="on"' : '') + '>' + t('ppNavSearch') + '</a>' +
      '<a data-ppnav="stats"' + (active === 'stats' ? ' class="on"' : '') + '>' + t('ppNavStats') + '</a>' +
      '</nav>';
  }
  function header(withBox, active) {
    return '<div class="pp-top">' + brand() + (withBox ? '<div class="pp-hb">' + box(false) + '</div>' : '') +
      '<div class="pp-rt">' + nav(active) + langSw() + '<button class="btn" data-pplogin="1">' + luSvg('user') + ' ' + t('ppLogin') + '</button></div></div>';
  }
  // 03/12 DEC-346: two items side by side, no '·' separator
  function footer() { return '<div class="pp-foot"><span>' + t('ppMin') + '</span><span>' + t('ppAsOf') + ' <span class="num">' + AS_OF + '</span></span></div>'; }

  function kpis() {
    var C = X.sdCountry(), chip = X.sdChip, U = t('sdUnitEnt');
    return '<div class="sd-strip s4">' + chip(t('ppKEnt'), fmt(C.ent), U, { total: 1 }) +
      chip(t('ppKComplete'), fmt(C.pay[4]), U, { dot: '#3BBB8F', col: '#3BBB8F' }) +
      chip(t('ppKOver'), fmt(C.pay[2]), U, { dot: '#E0A100', col: '#B7860B' }) +
      chip(t('ppKSusp'), fmt(C.od[4]), U, { dot: '#C8202E', col: '#C8202E' }) + '</div>';
  }
  function statusPanel() {
    var C = X.sdCountry(), U = t('sdUnitM'), tot = C.cash + C.item + C.labor, pc = function (v) { return Math.round(v / tot * 100) + '%'; };
    return X.sdPanel(t('ppP1'), t('ppP1Sub'),
      '<div class="sd-strip s4">' + X.sdChip(t('sdTotalCap'), fmt(tot), U, { total: 1, sub: '100%' }) + X.sdChip(t('sdCash'), fmt(C.cash), U, { dot: '#4096F8', sub: pc(C.cash) }) +
        X.sdChip(t('ppInKind'), fmt(C.item), U, { dot: '#2BAFA0', sub: pc(C.item) }) + X.sdChip(t('sdLabour'), fmt(C.labor), U, { dot: '#D9A441', sub: pc(C.labor) }) + '</div>' +
      '<div class="sd-two">' + X.sdSub(t('sdPayTitle'), t('sdPayNote'), X.sdPie(X.sdItems('sdPay', C.pay, C.payC), t('sdUnitEnt'), t('sdCtrEnt'))) +
        X.sdSub(t('sdOdTitle'), t('sdOdNote'), X.sdPie(X.sdItems('sdOd', C.od, C.odC), t('sdUnitEnt'), t('sdCtrNotPaid'))) + '</div>');
  }

  function pager(total, p) {
    var pages = Math.max(1, Math.ceil(total / p.size)); p.pg = Math.min(Math.max(1, p.pg), pages);
    var from = (p.pg - 1) * p.size, nums = [];
    for (var i = 1; i <= pages; i++) { if (i === 1 || i === pages || Math.abs(i - p.pg) <= 1) nums.push(i); else if (nums[nums.length - 1] !== '…') nums.push('…'); }
    return '<div class="pager"><div class="pg-info num">' + (total ? from + 1 : 0) + '–' + Math.min(from + p.size, total) + ' ' + t('pgOf') + ' ' + total + '</div>' +
      '<label class="pg-size">' + t('pgRows') + ' <select data-ppsize="1">' + SIZES.map(function (n) { return '<option value="' + n + '"' + (n === p.size ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>' +
      '<div class="pg-nav"><button class="pg" data-pppg="' + (p.pg - 1) + '" aria-label="' + t('pgPrev') + '"' + (p.pg <= 1 ? ' disabled' : '') + '>‹</button>' +
      nums.map(function (n) { return n === '…' ? '<span class="pg-gap">…</span>' : '<button class="pg num' + (n === p.pg ? ' on' : '') + '" data-pppg="' + n + '">' + n + '</button>'; }).join('') +
      '<button class="pg" data-pppg="' + (p.pg + 1) + '" aria-label="' + t('pgNext') + '"' + (p.pg >= pages ? ' disabled' : '') + '>›</button></div></div>';
  }
  function resultsPanel() {
    var p = P(), list = searched(), base = list;
    var pg = pager(list.length, p), page = list.slice((p.pg - 1) * p.size, p.pg * p.size);
    var th = function (k, r) { return '<th' + (r ? ' class="r"' : '') + '>' + t(k) + '</th>'; };
    var body = page.map(function (r) {
      return '<tr data-pprow="' + r.id + '"><td><div class="co">' + esc(r.name) + (r.other ? '<small>' + esc(r.other) + '</small>' : '') + '</div></td><td class="num">' + r.tin + '</td><td>' + esc(L(r.e.type)) + '</td><td>' + esc(L(r.e.prov)) + '</td>' +
        '<td class="num">' + esc(r.e.reg || '') + '</td><td class="num">' + (r.due ? esc(r.due) : '—') + '</td><td class="r num">' + fmt(r.cap) + '</td><td class="r num">' + fmt(r.cash) + '</td><td class="r num">' + fmt(r.kind) + '</td>' +
        '<td class="r num">' + fmt(r.lab) + '</td><td class="r num">' + fmt(r.paid) + '</td><td class="r num">' + fmt(r.out) + '</td><td>' + pill(r.st) + '</td></tr>';
    }).join('');
    var table = list.length ? '<div class="card pp-card"><div style="overflow-x:auto"><table class="tight pp-tbl"><thead><tr>' + th('ppCEnt') + th('ppTin') + th('ppCType') + th('ppCProv') + th('ppCReg') + th('ppCDue') + th('ppCCap', 1) + th('ppCCash', 1) +
        th('ppCKind', 1) + th('ppCLab', 1) + th('ppCPaid', 1) + th('ppCOut', 1) + th('ppCStatus') + '</tr></thead><tbody>' + body + '</tbody></table></div>' + pg + '</div>'
      : '<div class="card pp-card"><div class="empty doc"><b>' + t('ppNone') + '</b>' + t('ppNoneS') + '</div></div>';
    return '<div class="sd-panel"><div class="sd-dh"><span class="sd-ph">' + t('ppResFor') + ' \u201c' + esc(p.q.trim()) + '\u201d</span><span class="sd-badge">' + base.length + '</span></div><div class="sd-ps">' + t('ppResSub') + '</div>' + table + '</div>';
  }

  function tiles() {
    var C = X.sdCountry();
    var T = [[t('ppKEnt'), fmt(C.ent), '#283579', null, 'building2'], [t('ppKComplete'), fmt(C.pay[4]), '#3BBB8F', '#3BBB8F', 'circleCheck'],
      [t('ppKOver'), fmt(C.pay[2]), '#E0A100', '#B7860B', 'calendarClock'], [t('ppKSusp'), fmt(C.od[4]), '#C8202E', '#C8202E', 'ban']];
    return '<div class="pp-tiles">' + T.map(function (x) {
      return '<div class="pp-tile"><span class="pp-ti" style="color:' + x[2] + '">' + luSvg(x[4]) + '</span><b class="num"' + (x[3] ? ' style="color:' + x[3] + '"' : '') + '>' + x[1] + '</b><span class="pp-tl">' + x[0] + '</span></div>';
    }).join('') + '</div>';
  }

  /* =================== 03/12 DEC-344: Registration statistics tab (publicStats) ===================
     Mock numbers (no eBRS statistics feed yet). Rows = status (Newly registered / Active / Dissolved) x the 6 enterprise types of Admin › Parameter ENTERPRISE_TYPE, + a Total row each.
     Monthly 2026 has data Jan–Jul (demo "now" = 04/08/2026), later months show '–'. Other years and the yearly view are scaled from 2026 (mock).
     "Active" is a balance: its total column = the latest balance, not a sum. 03/12 DEC-346: no period text ("Jan – Jul 2026") in titles, chips or notes - the filters show it. Filters: Compare by (dropdown Monthly | Yearly, DEC-348),
     Year (monthly only), Show data (dropdown: No. of enterprises | Registered capital M LAK). State: S.pp.st = { tab: 'pay' | 'reg', mode, year, metric }. */
  var REG_TYPES = [['IND_ENT', 'Individual enterprise', 'ວິສາຫະກິດສ່ວນບຸກຄົນ'], ['LIM_COMP', 'Limited company', 'ບໍລິສັດຈໍາກັດ'],
    ['SLIM_COMP', 'Single-member limited company', 'ບໍລິສັດຈໍາກັດຜູ້ດຽວ'], ['PUB_COMP', 'Public company', 'ບໍລິສັດມະຫາຊົນ'],
    ['ORD_PART', 'Ordinary partnership', 'ຫ້າງຫຸ້ນສ່ວນສາມັນ'], ['LIM_PART', 'Limited partnership', 'ຫ້າງຫຸ້ນສ່ວນຈຳກັດ']];
  var REG_MON = { en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], lo: ['ມ.ກ.', 'ກ.ພ.', 'ມ.ນ.', 'ມ.ສ.', 'ພ.ພ.', 'ມິ.ຖ.', 'ກ.ລ.', 'ສ.ຫ.', 'ກ.ຍ.', 'ຕ.ລ.', 'ພ.ຈ.', 'ທ.ວ.'] };
  var REG_YEARS = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019], REG_YF = { 2019: 0.72, 2020: 0.76, 2021: 0.81, 2022: 0.86, 2023: 0.91, 2024: 0.97, 2025: 1.02, 2026: 1 };
  // 03/12 DEC-347: Yearly period = year range picker (antd RangePicker picker="year" look); a range spans at most 4 years (end year + up to 3 years back; fixed 03/12, was 5)
  var REG_Y_MIN = 2019, REG_Y_MAX = 2026, REG_SPAN = 3;   // REG_SPAN = years back from the end year (4-year range)
  // 2026 Jan–Jul per type, in REG_TYPES order; active = month-end balance
  var REG_DATA = {
    capital: {
      newly: [[412.35, 388.1, 401.72, 436.9, 395.44, 420.18, 447.6], [22912.14, 13636.89, 13787.82, 21034.68, 13172.59, 13645.14, 11776.32], [2140.5, 1986.3, 2055.75, 2210.4, 1932.6, 2088.95, 2175.3],
        [380, 0, 4648.94, 790, 360, 397.05, 40514.79], [1.02, 4.5, 2.3, 4.02, 1.79, 5.8, 2.61], [1082.44, 1059.59, 1060.7, 936.22, 1094.28, 1182.77, 1353.27]],
      closed: [[96.4, 72.1, 80.3, 85.6, 90.2, 101.5, 98.7], [12906.59, 2213.48, 4912.05, 4770.78, 65429.25, 6267.64, 6233.43], [612.3, 455.8, 498.2, 520.6, 640.1, 530.4, 545.9],
        [0, 0, 0, 72, 0, 0, 0], [1.8, 1.06, 0.16, 4.91, 0.12, 2.12, 0.9], [358.66, 318.34, 331.51, 366.5, 362.5, 537.6, 541.33]],
      start: [285400.55, 17448542.73, 1236820.4, 5581439.96, 1496.95, 424147.1]
    },
    count: {
      newly: [[520, 470, 495, 540, 480, 505, 530], [1180, 1050, 1120, 1240, 1010, 1090, 1150], [640, 590, 610, 660, 575, 620, 650], [2, 0, 1, 1, 1, 2, 3], [4, 6, 5, 7, 3, 8, 5], [310, 290, 300, 280, 305, 320, 330]],
      closed: [[260, 210, 225, 240, 235, 250, 255], [620, 410, 480, 470, 900, 450, 460], [300, 240, 260, 270, 330, 265, 270], [0, 0, 0, 1, 0, 0, 0], [3, 2, 1, 4, 1, 3, 2], [140, 120, 125, 130, 128, 150, 155]],
      start: [64200, 182000, 58300, 1120, 1850, 96400]
    }
  };
  function ST() {
    var p = P(), s = p.st = p.st || {};
    if (!s.tab) s.tab = 'pay'; if (!s.mode) s.mode = 'month'; if (!s.year) s.year = 2026; if (!s.metric) s.metric = 'capital';
    if (!s.yTo) { s.yTo = REG_Y_MAX; s.yFrom = REG_Y_MAX - REG_SPAN; }
    return s;
  }
  function regSum(a) { return a.reduce(function (x, y) { return x + (y || 0); }, 0); }
  function regLast(a) { for (var i = a.length - 1; i >= 0; i--) if (a[i] != null) return a[i]; return null; }
  function regSeries(metric, kind) {   // 2026 Jan–Jul per type
    var D0 = REG_DATA[metric];
    if (kind !== 'active') return D0[kind];
    return D0.start.map(function (st, i) { var a = st; return D0.newly[i].map(function (n, m) { a = a + n - D0.closed[i][m]; return a; }); });
  }
  function regRange(s) { var r = []; for (var y = s.yFrom; y <= s.yTo; y++) r.push(y); return r; }
  function regModel() {
    var s = ST(), cap = s.metric === 'capital', isM = s.mode === 'month', cols, data = {};
    var f2 = function (v) { return v == null ? '–' : cap ? v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : fmt(Math.round(v)); };
    ['newly', 'active', 'closed'].forEach(function (k) {
      var base = regSeries(s.metric, k);
      data[k] = base.map(function (a) {
        if (isM) {
          var f = REG_YF[s.year], b = a.map(function (v) { return v * f; });
          if (s.year === 2026) return b.concat([null, null, null, null, null]);
          var fill = k === 'active' ? b[6] : regSum(b) / 7;
          return b.concat([fill, fill, fill, fill, fill]);
        }
        return regRange(s).map(function (y) {
          if (y === 2026) return k === 'active' ? regLast(a) : regSum(a);
          return k === 'active' ? regLast(a) * REG_YF[y] * 0.96 : regSum(a) * 12 / 7 * REG_YF[y];
        });
      });
    });
    cols = isM ? REG_MON[lang === 'lo' ? 'lo' : 'en'].map(function (m) { return m + ' ' + String(s.year).slice(2); }) : regRange(s).map(String);
    var agg = function (k, r) { return k === 'active' ? regLast(r) : regSum(r); }, tot = {};
    var groups = [['newly', 'ppStNew', 'ppStNewN', '#3BBB8F'], ['active', 'ppStAct', 'ppStActN', '#4096F8'], ['closed', 'ppStDis', 'ppStDisN', '#CF5C71']];
    var rowsH = groups.map(function (g) {
      var rs = data[g[0]], totals = rs[0].map(function (_, c) { return rs[0][c] == null ? null : regSum(rs.map(function (r) { return r[c]; })); });
      tot[g[0]] = agg(g[0], totals);
      var cell = function (v) { return '<td class="num' + (v == null ? ' na' : '') + '">' + f2(v) + '</td>'; };
      return rs.map(function (r, i) {
        return '<tr>' + (i === 0 ? '<td class="pp-rs1 pp-rgrp" rowspan="' + (rs.length + 1) + '"><span class="pp-rgl"><i style="background:' + g[3] + '"></i>' + t(g[1]) + '</span><small>' + t(g[2]) + '</small></td>' : '') +
          '<td class="pp-rs2">' + esc(lang === 'lo' ? REG_TYPES[i][2] : REG_TYPES[i][1]) + '</td>' + r.map(cell).join('') + '<td class="num pp-rtot">' + f2(agg(g[0], r)) + '</td></tr>';
      }).join('') + '<tr class="pp-rsum"><td class="pp-rs2">' + t('ppTot') + '</td>' + totals.map(cell).join('') + '<td class="num pp-rtot">' + f2(tot[g[0]]) + '</td></tr>';
    }).join('');
    return { s: s, cap: cap, isM: isM, cols: cols, rowsH: rowsH, tot: tot, f2: f2 };
  }
  /* year range picker: a field "2023 → 2026" + a panel with a 12-year grid (decade, like antd); first click = one end, second click = the other end (order free).
     Disabled: years with no data (< REG_Y_MIN, > REG_Y_MAX) and, after the first click, years more than REG_SPAN away from it. */
  function regRangePicker(s) {
    var ic = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"></rect><path d="M16 2v4M8 2v4M3 10h18"></path></svg>';
    var arr = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>';
    var pk = s.rpPick, a = pk != null ? pk : s.yFrom, b = pk != null ? null : s.yTo;
    var field = '<button type="button" class="pp-rpi' + (s.rpOpen ? ' open' : '') + '" data-pprp="toggle" aria-haspopup="dialog" aria-expanded="' + !!s.rpOpen + '" aria-labelledby="ppRpL">' +
      '<span class="num' + (s.rpOpen && pk == null ? ' act' : '') + '">' + a + '</span><span class="pp-rpa">' + arr + '</span><span class="num' + (s.rpOpen && pk != null ? ' act' : '') + '">' + (b == null ? '<i>' + t('ppRpEnd') + '</i>' : b) + '</span><span class="pp-rpic">' + ic + '</span></button>';
    if (!s.rpOpen) return '<div class="pp-rp">' + field + '</div>';
    var d0 = s.rpDec, cells = '';
    for (var y = d0 - 1; y <= d0 + 10; y++) {
      var off = y < REG_Y_MIN || y > REG_Y_MAX || (pk != null && Math.abs(y - pk) > REG_SPAN);
      var lo = pk != null ? pk : s.yFrom, hi = pk != null ? pk : s.yTo;
      var cls = 'pp-rpc' + (y < d0 || y > d0 + 9 ? ' out' : '') + (off ? ' off' : '') + (y === lo || y === hi ? ' sel' : (y > lo && y < hi ? ' in' : ''));
      cells += '<button type="button" class="' + cls + '"' + (off ? ' disabled' : ' data-pprp="' + y + '"') + '>' + y + '</button>';
    }
    return '<div class="pp-rp">' + field + '<div class="pp-rpp" role="dialog" aria-label="' + esc(t('ppPeriod')) + '">' +
      '<div class="pp-rph"><button type="button" data-pprp="prev" aria-label="' + esc(t('ppRpPrev')) + '"' + (d0 - 1 <= REG_Y_MIN - 1 ? ' disabled' : '') + '>«</button><b class="num">' + d0 + '–' + (d0 + 9) + '</b>' +
      '<button type="button" data-pprp="next" aria-label="' + esc(t('ppRpNext')) + '"' + (d0 + 10 > REG_Y_MAX ? ' disabled' : '') + '>»</button></div>' +
      '<div class="pp-rpg">' + cells + '</div><div class="pp-rpf">' + t('ppRpHint') + '</div></div></div>';
  }
  function regFilters(s) {
    // 03/12 DEC-348: Compare by is a dropdown like Year / Show data (was a segmented control)
    var opt = function (v, k) { return '<option value="' + v + '"' + (s.mode === v ? ' selected' : '') + '>' + t(k) + '</option>'; };
    var yearSel = s.mode === 'month'
      ? '<div class="pp-ff"><label class="pp-fl" for="ppStYear">' + t('ppYear') + '</label><select id="ppStYear" class="sel" data-ppstyear="1">' +
        REG_YEARS.map(function (y) { return '<option value="' + y + '"' + (y === s.year ? ' selected' : '') + '>' + y + '</option>'; }).join('') + '</select></div>'
      : '<div class="pp-ff"><div class="pp-fl" id="ppRpL">' + t('ppPeriod') + '</div>' + regRangePicker(s) + '</div>';
    return '<div class="sd-panel pp-flt"><div class="pp-ff"><label class="pp-fl" for="ppStMode">' + t('ppCmp') + '</label><select id="ppStMode" class="sel" data-ppstmode="1">' + opt('month', 'ppMonthly') + opt('year', 'ppYearly') + '</select></div>' +
      yearSel +
      '<div class="pp-ff"><label class="pp-fl" for="ppStMetric">' + t('ppShow') + '</label><select id="ppStMetric" class="sel pp-fmet" data-ppstmetric="1">' +
        '<option value="count"' + (s.metric === 'count' ? ' selected' : '') + '>' + t('ppMCount') + '</option><option value="capital"' + (s.metric === 'capital' ? ' selected' : '') + '>' + t('ppMCap') + '</option></select></div>' +
      '<button class="btn ghost pp-fclr" data-ppstclear="1">' + t('ppClear') + '</button></div>';
  }
  function regTab() {
    var m = regModel(), U = m.cap ? t('sdUnitM') : t('sdUnitEnt'), net = m.tot.newly - m.tot.closed, chip = X.sdChip;
    var strip = '<div class="sd-strip s4">' + chip(t('ppKAct'), m.f2(m.tot.active), U, { total: 1, sub: t('ppStActN') }) +
      chip(t('ppStNew'), m.f2(m.tot.newly), U, { dot: '#3BBB8F', col: '#137A41' }) + chip(t('ppStDis'), m.f2(m.tot.closed), U, { dot: '#CF5C71', col: '#C8202E' }) +
      chip(t('ppKNet'), (net >= 0 ? '+' : '') + m.f2(net), U, { dot: '#8590D3', col: '#283579', sub: t('ppKNetS') }) + '</div>';
    var table = '<div class="pp-rtw"><table class="pp-rgt"><thead><tr><th class="pp-rs1">' + t('ppCStatus') + '</th><th class="pp-rs2">' + t('ppCEType') + '</th>' +
      m.cols.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '<th class="pp-rtot">' + t('ppTot') + (m.isM ? ' ' + m.s.year : '') + '</th></tr></thead><tbody>' + m.rowsH + '</tbody></table></div>';
    // 03/12: table runs edge to edge in its card (no side padding), header text padded above it - as the design canvas
    return regFilters(m.s) + strip + '<div class="sd-panel pp-rpanel"><div class="pp-rhd"><div class="sd-ph">' + t(m.isM ? 'ppTblM' : 'ppTblY') + '</div><div class="sd-ps">' + t(m.cap ? 'ppSubCap' : 'ppSubCount') + '</div></div>' + table + '</div>';
  }

  X.ppView = function () {
    if (!P().q) {   // hero start page
      return '<div class="pp-hero"><div class="pp-top">' + '<div class="pp-rt">' + nav('search') + langSw() + '<button class="btn pp-gh" data-pplogin="1">' + luSvg('user') + ' ' + t('ppLogin') + '</button></div></div>' +
        '<div class="pp-hc"><img class="pp-hlogo" src="' + LOGO + '" alt="MOIC"><div class="pp-hb1">RCMS</div><div class="pp-hb2">' + t('sysName') + '</div><div class="pp-hb3">' + t('ppTag') + '</div>' +
        box(true) + tiles() + '<a class="pp-allst" data-ppnav="stats">' + t('ppAllStats') + ' →</a>' + '<div class="pp-hf">' + t('ppAsOf') + ' <span class="num">' + AS_OF + '</span> · ' + t('ppMin') + '</div></div></div>';
    }
    return '<div class="pp-page">' + header(true, 'search') + '<div class="pp-body"><div class="pp-wrap">' + resultsPanel() + '</div></div>' + footer() + '</div>';
  };
  /* Statistics page ('publicStats'): the Nationwide overview that used to sit under the search results - 4 country KPI chips + "Capital payment status" panel (type strip + 2 donuts) */
  /* 03/12 DEC-344: two tabs (sd-tabs) under the title - "Capital payment statistics" (the overview above, unchanged, default tab) | "Registration statistics" (regTab) */
  X.ppStats = function () {
    var s = ST(), reg = s.tab === 'reg';
    var tab = function (k, lbl) { return '<button class="sd-tab' + (s.tab === k ? ' active' : '') + '" role="tab" aria-selected="' + (s.tab === k) + '" data-ppsttab="' + k + '">' + t(lbl) + '</button>'; };
    return '<div class="pp-page">' + header(false, 'stats') + '<div class="pp-body"><div class="pp-wrap">' +
      '<div><div class="pp-sec"><span class="pp-sech">' + t('ppOver') + '</span><span class="pp-secs">' + t('ppAsOf') + ' <span class="num">' + AS_OF + '</span></span></div>' +
      '<div class="pp-stsub">' + t(reg ? 'ppRegSub' : 'ppStatsSub') + '</div></div>' +
      '<div class="sd-tabs pp-sttabs" role="tablist">' + tab('pay', 'ppTabPay') + tab('reg', 'ppTabReg') + '</div>' +
      (reg ? regTab() : kpis() + statusPanel()) + '</div></div>' + footer() + '</div>';
  };
  /* Read-only enterprise page (DEC-334 item 5, 01/12): the staff / Owner Capital Details page cut down to the Enterprise Registration Details card only
     (regDetailCard, screens/enterprise-detail.js; registered capital row inside it, Remark as a full-width row at the bottom). Shareholding removed after the team review 01/12.
     No capital tiles, history, tabs, banners or actions.
     Title = name in the current language; under it the other-language name and the TIN (no capital status pill: that belongs to the capital summary, which is not shown). */
  /* Disclaimer box under the card (Black 01/12, text given in Lao; "label : text" items show the label bold). The two criteria links were removed (Black 02/12). */
  function notes() {
    var li = ['ppN1', 'ppN2', 'ppN3', 'ppN4', 'ppN5'].map(function (k) {
      var v = t(k), i = v.indexOf(' : ');
      return '<li>' + (i > 0 ? '<b>' + esc(v.slice(0, i)) + '</b> : ' + esc(v.slice(i + 3)) : esc(v)) + '</li>';
    }).join('');
    return '<div class="card pp-note"><div class="pp-note-h">' + t('ppNoteH') + '</div><ul>' + li + '</ul></div>';
  }
  /* 03/12 DEC-345 (public detail redesign): navy band under the header (brand gradient, as the hero) with Back, a building icon, the name in the current language
     and the other-language name under it. No TIN / type / status chips in the band: each value is shown ONCE on the page, in the card.
     The card (regDetailCard opt.pub) is lifted 24px into the band; it holds Identity (TIN, holder, entity type, ISIC) | Registration (date, status, capital, account) |
     Location, then the Remark as a full-width amber strip. Notes box under it (two columns on wide screens). */
  X.ppDetail = function () {
    var e = S.ents.filter(function (x) { return x.id === S.ppSel; })[0] || S.ents[0], other = lang === 'lo' ? e.nameEn : e.name;
    return '<div class="pp-page">' + header(false, 'search') +
      '<div class="pp-dband"><div class="pp-dbw"><button type="button" class="pp-dback" data-ppback="1">← ' + t('ppBack') + '</button>' +
        '<div class="pp-dbh"><span class="pp-dico">' + luSvg('building2') + '</span><div><div class="pp-dn">' + esc(lang === 'lo' ? e.name : (e.nameEn || e.name)) + '</div>' +
        (other ? '<div class="pp-ds">' + esc(other) + '</div>' : '') + '</div></div></div></div>' +
      '<div class="pp-body pp-dbody"><div class="pp-wrap pp-narrow">' + regDetailCard(e, { remarkBottom: true, pub: true }) + notes() + '</div></div>' + footer() + '</div>';
  };

  var _bind = bind;
  bind = function () {
    _bind.apply(this, arguments);
    var all = function (sel) { return document.querySelectorAll(sel); }, p = P();
    all('[data-pphome]').forEach(function (b) { b.onclick = function () { reset0(); go('public'); }; });
    if (S.view !== 'public' && S.view !== 'publicDetail' && S.view !== 'publicStats') return;
    function reset0() { p.q = ''; p.draft = ''; p.hint = false; p.pg = 1; }
    function again() { var el = document.querySelector('.pp-page'), top = el ? el.scrollTop : 0; render(); el = document.querySelector('.pp-page'); if (el) el.scrollTop = top; }
    all('[data-pplogin]').forEach(function (b) { b.onclick = function () { go('login'); }; });
    all('[data-ppreset]').forEach(function (b) { b.onclick = function () { reset0(); go('public'); }; });
    all('[data-ppback]').forEach(function (b) { b.onclick = function () { go('public'); }; });
    all('[data-ppnav]').forEach(function (b) { b.onclick = function () { if (b.dataset.ppnav === 'stats') { go('publicStats'); } else { reset0(); go('public'); } var el = document.querySelector('.pp-page, .pp-hero'); if (el) el.scrollTop = 0; }; });
    if (S.view === 'publicDetail') return;
    if (S.view === 'publicStats') {   // 03/12 DEC-344: tabs + registration filters
      var st = ST();
      all('[data-ppsttab]').forEach(function (b) { b.onclick = function () { st.tab = b.dataset.ppsttab; again(); }; });
      all('[data-ppstmode]').forEach(function (el) { el.onchange = function () { st.mode = el.value; st.rpOpen = false; st.rpPick = null; again(); }; });
      all('[data-ppstyear]').forEach(function (el) { el.onchange = function () { st.year = +el.value; again(); }; });
      all('[data-ppstmetric]').forEach(function (el) { el.onchange = function () { st.metric = el.value; again(); }; });
      all('[data-ppstclear]').forEach(function (b) { b.onclick = function () { st.mode = 'month'; st.year = 2026; st.metric = 'capital'; st.yTo = REG_Y_MAX; st.yFrom = REG_Y_MAX - REG_SPAN; st.rpOpen = false; st.rpPick = null; again(); }; });
      // 03/12 DEC-347: year range picker
      all('[data-pprp]').forEach(function (b) {
        b.onclick = function (ev) {
          ev.stopPropagation(); var v = b.dataset.pprp;
          if (v === 'toggle') { st.rpOpen = !st.rpOpen; st.rpPick = null; st.rpDec = Math.floor(st.yTo / 10) * 10; }
          else if (v === 'prev') st.rpDec -= 10;
          else if (v === 'next') st.rpDec += 10;
          else if (st.rpPick == null) st.rpPick = +v;
          else { var y = +v; st.yFrom = Math.min(y, st.rpPick); st.yTo = Math.max(y, st.rpPick); st.rpPick = null; st.rpOpen = false; }
          again();
        };
      });
      if (!X.ppRpDoc) {   // close the panel on an outside click or Escape (an unfinished pick is dropped, the old range stays)
        X.ppRpDoc = true;
        var close = function () { var s2 = S.pp && S.pp.st; if (S.view === 'publicStats' && s2 && s2.rpOpen) { s2.rpOpen = false; s2.rpPick = null; render(); } };
        document.addEventListener('mousedown', function (e) { if (!e.target.closest || !e.target.closest('.pp-rp')) close(); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
      }
      if (st.tab === 'pay') X.sdWirePies();
      return;
    }
    function submit() {
      var v = p.draft.trim();
      if (v.length < 3) { p.hint = true; document.getElementById('ppHint').textContent = t('ppMin3'); return; }
      p.q = v; p.draft = v; p.hint = false; p.pg = 1; render(); var el = document.querySelector('.pp-page'); if (el) el.scrollTop = 0;
    }
    var q = document.getElementById('ppQ');
    if (q) {
      q.oninput = function () {
        p.draft = q.value; var ok = q.value.trim().length >= 3;
        document.getElementById('ppGo').classList.toggle('off', !ok);
        if (ok) { p.hint = false; document.getElementById('ppHint').textContent = ''; }
      };
      q.onkeydown = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); submit(); } };
    }
    all('[data-ppgo]').forEach(function (b) { b.onclick = submit; });
    all('[data-pppg]').forEach(function (b) { b.onclick = function () { p.pg = +b.dataset.pppg; again(); }; });
    all('[data-ppsize]').forEach(function (s) { s.onchange = function () { p.size = +s.value; p.pg = 1; again(); }; });
    all('[data-pprow]').forEach(function (r) { r.onclick = function () { S.ppSel = r.dataset.pprow; go('publicDetail'); }; });
  };
})();

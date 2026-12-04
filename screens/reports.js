/* screens/reports.js - code of screen reports. Screen states: screens/reports.states.js.
   03/12 DEC-352: Reports page = FIVE report types (design canvas "Reports" artboards), replacing the one tracking report (DEC-101 / DEC-265).
   Filter card: Report type + filters of that type (row 1), Province (locked to the user's area) / District / Village + Clear / Search (row 2).
   04/12: no hint text under any filter (area, From eBRS, Leave empty to show all removed).
     1 Monthly capital tracking: paid        Registration date = month picker (current month by default, up to 3 months)
     2 Monthly capital tracking: overdue     Registered date (Before 09/09/2025 | On or after 09/09/2025) + Start date - End date
                                             (before: up to 08/09/2025; on or after: from 09/09/2025, up to 90 days; rules only, no hint shown)
     3 Penalty invoice report                as 1
     4 Task and process performance          Submit date = month picker (current month) + Task status (All by default)
     5 Enterprise and capital structure      Enterprise type + Enterprise status (from eBRS) + Start date - End date (empty = all, default null)
   Results card: report name + Export (no file type) + the report's table (multi-level headers, column spec 03/12) with mock rows.
   No '·' in on-screen copy (DEC-346). LO texts: table headers from the team's column spec; the rest are temporary translations.
   04/12: month filter (reports 1, 3, 4) = month RANGE field "YYYY-MM -> YYYY-MM" (default this month to this month, up to 3 months, no future month, always has a value so no * and no Clear).
   State: S.rq = { type, rs: 'YYYY-MM', re: 'YYYY-MM' | null, law, mpOpen, mpYear }.
   @vars: D, S, LU
   @patches: vRep, bind
*/
(function () {
  'use strict';
  var NOW = '2026-12';   // current month of the design
  function defaults(type) { return { type: type || '1', rs: NOW, re: NOW, law: 'after', mpOpen: false, mpYear: 2026 }; }
  function idx(k) { return +k.slice(0, 4) * 12 + (+k.slice(5)) - 1; }
  function st() { return S.rq || (S.rq = defaults()); }

  /* ---- text ---- */
  var TXT = {
    rqTitle: ['Reports', 'ລາຍງານ'],
    rqType: ['Report type', 'ປະເພດລາຍງານ'],
    rqT1: ['Monthly capital tracking: paid', 'ລາຍງານຕິດຕາມທຶນລາຍເດືອນ: ຊຳລະສຳເລັດ'],
    rqT2: ['Monthly capital tracking: overdue', 'ລາຍງານຕິດຕາມທຶນລາຍເດືອນ: ເກີນກຳນົດ'],
    rqT3: ['Penalty invoice report', 'ລາຍງານຂໍ້ມູນໃບແຈ້ງໜີ້ຄ່າປັບ'],
    rqT4: ['Task and process performance (6-monthly)', 'ລາຍງານຕິດຕາມວຽກ ແລະ ປະສິດທິພາບຂະບວນການ (ທຸກ 6 ເດືອນ)'],
    rqT5: ['Enterprise and capital structure', 'ລາຍງານຂໍ້ມູນວິສາຫະກິດ ແລະ ໂຄງສ້າງທຶນ'],
    rqRegMonth: ['Registration date', 'ວັນທີຂຶ້ນທະບຽນ'], rqSubMonth: ['Submit date', 'ວັນທີຍື່ນ'],
    rqLaw: ['Registered date', 'ວັນທີຈົດທະບຽນ'], rqLawB: ['Before 09/09/2025', 'ກ່ອນ 09/09/2025'], rqLawA: ['On or after 09/09/2025', 'ຕັ້ງແຕ່ 09/09/2025'],
    rqRange: ['Start date - End date', 'ວັນທີເລີ່ມ - ວັນທີສິ້ນສຸດ'], rqStart: ['Start date', 'ວັນທີເລີ່ມ'], rqEnd: ['End date', 'ວັນທີສິ້ນສຸດ'],
    rqAllHint: ['Leave empty to show all', 'ບໍ່ເລືອກ ສະແດງທັງໝົດ'],
    rqTask: ['Task status', 'ສະຖານະວຽກ'], rqAll: ['All', 'ທັງໝົດ'], rqProg: ['In progress', 'ກຳລັງດຳເນີນການ'], rqDone: ['Completed', 'ສຳເລັດແລ້ວ'],
    rqEType: ['Enterprise type', 'ປະເພດວິສາຫະກິດ'], rqESt: ['Enterprise status', 'ສະຖານະວິສາຫະກິດ'], rqEbrs: ['From eBRS', 'ຈາກ eBRS'],
    rqProv: ['Province', 'ແຂວງ'], rqDist: ['District', 'ເມືອງ'], rqVil: ['Village', 'ບ້ານ'],
    rqAllDist: ['All my districts', 'ທຸກເມືອງທີ່ຮັບຜິດຊອບ'], rqAllVil: ['All villages', 'ທຸກບ້ານ'],
    rqArea: ['Only the areas you are responsible for', 'ສະເພາະເຂດທີ່ຮັບຜິດຊອບ'],
    rqClear: ['Clear', 'ລ້າງ'], rqSearch: ['Search', 'ຄົ້ນຫາ'], rqExport: ['Export', 'ສົ່ງອອກ'],
    rqExpToast: ['Exported as shown in the table', 'ສົ່ງອອກຕາມທີ່ສະແດງໃນຕາຕະລາງ'], rqExpSub: ['Mockup only: no file is created', 'ສະເພາະ mockup: ບໍ່ໄດ້ສ້າງໄຟລ໌ຈິງ'],
    rqSelMonths: ['Select a month range', 'ເລືອກຊ່ວງເດືອນ'], rqEndM: ['End month', 'ເດືອນສິ້ນສຸດ'], rqUpTo3: ['Up to 3 months', 'ສູງສຸດ 3 ເດືອນ'], rqPickEnd: ['Select the end month (up to 3 months)', 'ເລືອກເດືອນສິ້ນສຸດ (ສູງສຸດ 3 ເດືອນ)'], rqThisMonth: ['This month', 'ເດືອນນີ້'], rqOf3: ['{n} of 3 selected', 'ເລືອກ {n} ຈາກ 3'],
    rqPrevY: ['Previous year', 'ປີກ່ອນ'], rqNextY: ['Next year', 'ປີຖັດໄປ'],
    // table headers (LO = the team's column spec 03/12)
    hNo: ['No.', 'ລ/ດ'], hReg: ['Registration date', 'ວັນທີຂຶ້ນທະບຽນວິສາຫະກິດ'], hInc: ['Capital increase notice date', 'ວັນທີແຈ້ງ ເພີ່ມທຶນ'],
    hName: ['Enterprise name', 'ຊື່ວິສາຫະກິດ'], hTin: ['Enterprise code, TIN', 'ລະຫັດວິສາຫະກິດ, ເລກປະຈໍາຕົວຜູ້ເສຍອາກອນ'],
    hNameLo: ['Enterprise name (Lao)', 'ຊື່ວິສາຫະກິດລາວ'], hNameEn: ['Enterprise name (English)', 'ຊື່ວິສາຫະກິດອັງກິດ'],
    hCap: ['Registered capital', 'ທຶນຈົດທະບຽນ'], hCash: ['Cash', 'ເປັນເງິນ'], hCash2: ['Cash', 'ເປັນເງິນສົດ'], hKind: ['In-kind', 'ເປັນວັດຖຸ'], hLab: ['Labour', 'ແຮງງານ'],
    hTot: ['Total', 'ທັງໝົດ'], hTot2: ['Total', 'ທຶນທັງໝົດ'], hDom: ['Domestic', 'ທຶນພາຍໃນ'], hFor: ['Foreign', 'ທຶນພາຍນອກ'],
    hSub: ['Capital submission date', 'ວັນທີຍື່ນ ປະກອບທຶນ'], hBy: ['Submitted by (Owner / Maker)', 'ຜູ້ທຳລາຍການຍື່ນປະກອບທຶນ Owner/Maker'],
    hDoneD: ['Capital completed date (document signed)', 'ວັນປະກອບທຶນສຳເລັດ (ວັນທີລົງນາມເອກະສານສຳລັດ)'], hAppr: ['Approved by (Approver)', 'ຜູ້ອະນຸມັດຍື່ນປະກອບທຶນ Approver'],
    hLoc: ['Head office location', 'ທີ່ຕັ້ງສໍານັກງານ'], hEst: ['Established date', 'ວັນສ້າງຕັ້ງວິສາຫະກິດ'],
    hPen: ['Penalty', 'ຄ່າປັບ'], hPen1: ['Penalty period 1', 'ປັບໄລຍະທີ່ 1'], hPen2: ['Penalty period 2', 'ປັບໄລຍະທີ່ 2'], hPSt: ['Payment status', 'ສະຖານະຊຳລະ ຄ່າປັບ'],
    hDecl: ['Capital declaration', 'ແຈ້ງປະກອບທຶນ'], hNotif: ['Notified date (ຈທວ)', 'ວັນເດືອນປີແຈ້ງ ຈທວ'], hVal: ['Asset valuation confirmed', 'ວັນທີຢືນຢັນປະເມີນຊັບສິນ'],
    hChk: ['Checker approved', 'ວັນທີ Checker ອະນຸມັດ'], hApv: ['Approver confirmed', 'ວັນທີ Approver ຢືນຢັນ'], hSign: ['Signed date', 'ວັນທີລົງນາມສຳເລັດ'],
    hIssue: ['Report issued date', 'ວັນທີອອກລາຍງານ'], hDur: ['Total duration (days)', 'ໄລຍະເວລາລວມ ຂອງລາຍການ (ວັນ)'],
    hEType: ['Enterprise type', 'ປະເພດວິສາຫະກິດ'], hESt: ['Enterprise status', 'ສະຖານະວິສາຫະກິດ'], hCSt: ['Capital payment status', 'ສະຖານະປະກອບທຶນ']
  };
  Object.keys(TXT).forEach(function (k) { D.en[k] = TXT[k][0]; D.lo[k] = TXT[k][1]; });

  var MON = { en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], lo: ['ມ.ກ.', 'ກ.ພ.', 'ມ.ນ.', 'ມ.ສ.', 'ພ.ພ.', 'ມິ.ຖ.', 'ກ.ລ.', 'ສ.ຫ.', 'ກ.ຍ.', 'ຕ.ລ.', 'ພ.ຈ.', 'ທ.ວ.'] };
  function mon() { return MON[lang === 'lo' ? 'lo' : 'en']; }
  function mlbl(k) { return mon()[+k.slice(5) - 1] + ' ' + k.slice(0, 4); }
  var ETYPES = ['Individual enterprise', 'Limited company', 'Single-member limited company', 'Public company', 'Ordinary partnership', 'Limited partnership'];
  var ESTAT = ['Active', 'Suspended', 'Under liquidation', 'Deactivated', 'Merged'];

  /* ---- table headers per report (h = key, rs/cs, cls g = grouped centred, r = right) ---- */
  function th(k, rs, cs, cls) { return '<th' + (rs > 1 ? ' rowspan="' + rs + '"' : '') + (cs > 1 ? ' colspan="' + cs + '"' : '') + (cls ? ' class="' + cls + '"' : '') + '>' + t(k) + '</th>'; }
  function tr(cells) { return '<tr>' + cells.join('') + '</tr>'; }
  function head(type) {
    var cash3 = [th('hTot', 1, 1, 'r'), th('hDom', 1, 1, 'r'), th('hFor', 1, 1, 'r')];
    var loc = [th('rqProv'), th('rqDist'), th('rqVil')];
    var cap4 = [th('hTot2', 1, 1, 'r'), th('hCash2', 1, 1, 'r'), th('hKind', 1, 1, 'r'), th('hLab', 1, 1, 'r')];
    var H = {
      '1': [[th('hNo', 3), th('hReg', 3), th('hInc', 3), th('hName', 3), th('hTin', 3), th('hCap', 1, 6, 'g'), th('hSub', 3), th('hBy', 3), th('hDoneD', 3), th('hAppr', 3)],
            [th('hCash', 1, 3, 'g'), th('hKind', 2, 1, 'r'), th('hLab', 2, 1, 'r'), th('hTot', 2, 1, 'r')], cash3],
      '2': [[th('hNo', 2), th('hTin', 2), th('hNameLo', 2), th('hNameEn', 2), th('hCap', 1, 4, 'g'), th('hLoc', 1, 3, 'g'), th('hEst', 2)], cap4.concat(loc)],
      '3': [[th('hNo', 2), th('hTin', 2), th('hNameLo', 2), th('hNameEn', 2), th('hCap', 1, 4, 'g'), th('hLoc', 1, 3, 'g'), th('hEst', 2), th('hPen', 1, 4, 'g')],
            cap4.concat(loc, [th('hPen1', 1, 1, 'r'), th('hPSt'), th('hPen2', 1, 1, 'r'), th('hPSt')])],
      '4': [[th('hNo', 2), th('hTin', 2), th('hNameLo', 2), th('hNameEn', 2), th('hLoc', 1, 3, 'g'), th('hDecl', 1, 4, 'g'), th('hNotif', 2), th('hVal', 2), th('hChk', 2), th('hApv', 2), th('hSign', 2), th('hIssue', 2), th('hDur', 2, 1, 'r')],
            loc.concat([th('hCash', 1, 1, 'r'), th('hKind', 1, 1, 'r'), th('hLab', 1, 1, 'r'), th('hTot', 1, 1, 'r')])],
      '5': [[th('hNo', 3), th('hReg', 3), th('hInc', 3), th('hTin', 3), th('hNameLo', 3), th('hNameEn', 3), th('hEType', 3), th('hESt', 3), th('hCSt', 3), th('hLoc', 1, 3, 'g'), th('hCap', 1, 6, 'g')],
            [th('rqProv', 2), th('rqDist', 2), th('rqVil', 2), th('hCash', 1, 3, 'g'), th('hKind', 2, 1, 'r'), th('hLab', 2, 1, 'r'), th('hTot', 2, 1, 'r')], cash3]
    };
    return '<thead>' + H[type].map(tr).join('') + '</thead>';
  }

  /* ---- mock rows (same as the design canvas); COLS = cell class per column: n = mono number, r = right aligned, b = bold ---- */
  var NR = 'n r', IN = 'ບໍລິສັດ ອິນຟີນິເທັກ ຈຳກັດຜູ້ດຽວ', CH = 'ບໍລິສັດ ອາຫານ ຈຳປາສັກ ຈຳກັດ';
  var COLS = {
    '1': ['', 'n', 'n', 'b', 'n', NR, NR, NR, NR, NR, NR, 'n', '', 'n', ''],
    '2': ['', 'n', '', 'b', NR, NR, NR, NR, '', '', '', 'n'],
    '3': ['', 'n', '', 'b', NR, NR, NR, NR, '', '', '', 'n', NR, '', NR, ''],
    '4': ['', 'n', '', 'b', '', '', '', NR, NR, NR, NR, 'n', 'n', 'n', 'n', 'n', 'n', NR],
    '5': ['', 'n', 'n', 'n', '', 'b', '', '', '', '', '', '', NR, NR, NR, NR, NR, NR]
  };
  var ROWS = {
    '1': [['1', '23/03/2026', '-', 'Infinitech Sole Co., Ltd', '0020251001', '500,000,000', '500,000,000', '0', '500,000,000', '0', '1,000,000,000', '25/03/2026', 'Owner', '02/04/2026', 'Khamla S.'],
          ['2', '23/03/2026', '24/03/2026', 'Champasak Food Co., Ltd.', '0020241004', '380,000,000', '300,000,000', '80,000,000', '380,000,000', '0', '760,000,000', '26/03/2026', 'Maker', '03/04/2026', 'Khamla S.']],
    '2': [['1', '0020251001', IN, 'Infinitech Sole Co., Ltd', '1,000,000,000', '500,000,000', '500,000,000', '0', 'Vientiane Capital', 'Chanthabuly', 'Ban Hai Sok', '16/10/2024'],
          ['2', '0020241004', CH, 'Champasak Food Co., Ltd.', '760,000,000', '380,000,000', '380,000,000', '0', 'Champasak', 'Pakse', 'Ban Wat Luang', '05/01/2024']],
    '3': [['1', '0020251001', IN, 'Infinitech Sole Co., Ltd', '1,000,000,000', '500,000,000', '500,000,000', '0', 'Vientiane Capital', 'Chanthabuly', 'Ban Hai Sok', '16/10/2024', '1,000,000', 'Paid', '2,000,000', 'Unpaid'],
          ['2', '0020241004', CH, 'Champasak Food Co., Ltd.', '760,000,000', '380,000,000', '380,000,000', '0', 'Champasak', 'Pakse', 'Ban Wat Luang', '05/01/2024', '1,000,000', 'Unpaid', '-', '-']],
    '4': [['1', '0020251001', IN, 'Infinitech Sole Co., Ltd', 'Vientiane Capital', 'Chanthabuly', 'Ban Hai Sok', '300,000,000', '0', '0', '300,000,000', '20/03/2026', '-', '24/03/2026', '25/03/2026', '25/03/2026', '26/03/2026', '6'],
          ['2', '0020241004', CH, 'Champasak Food Co., Ltd.', 'Champasak', 'Pakse', 'Ban Wat Luang', '228,000,000', '150,000,000', '0', '378,000,000', '02/03/2026', '09/03/2026', '12/03/2026', '13/03/2026', '13/03/2026', '16/03/2026', '14']],
    '5': [['1', '16/10/2024', '-', '0020251001', IN, 'Infinitech Sole Co., Ltd', 'Limited company', 'Active', 'Partially paid', 'Vientiane Capital', 'Chanthabuly', 'Ban Hai Sok', '500,000,000', '500,000,000', '0', '500,000,000', '0', '1,000,000,000'],
          ['2', '05/01/2024', '24/03/2026', '0020241004', CH, 'Champasak Food Co., Ltd.', 'Limited company', 'Active', 'Pending payment', 'Champasak', 'Pakse', 'Ban Wat Luang', '380,000,000', '300,000,000', '80,000,000', '380,000,000', '0', '760,000,000']]
  };

  /* ---- filter fields ---- */
  var IC_CAL = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"></rect><path d="M16 2v4M8 2v4M3 10h18"></path></svg>';
  var IC_ARR = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>';
  function sel(id, lbl, opts, extra) {
    return '<div><label class="rq-fl" for="' + id + '">' + lbl + '</label><select id="' + id + '" class="rq-in"' + (extra || '') + '>' + opts + '</select></div>';
  }
  function opt(v, l, on) { return '<option value="' + esc(v) + '"' + (on ? ' selected' : '') + '>' + esc(l) + '</option>'; }
  function monthField(s, lblKey) {   // 04/12: month range "YYYY-MM -> YYYY-MM" (as the design canvas)
    var panel = '', choosing = s.rs && !s.re;
    if (s.mpOpen) {
      var cells = mon().map(function (m, i) {
        var k = s.mpYear + '-' + String(i + 1).padStart(2, '0');
        var off = k > NOW || (choosing && idx(k) >= idx(s.rs) && idx(k) - idx(s.rs) > 2);
        var edge = k === s.rs || k === s.re, inside = s.rs && s.re && idx(k) > idx(s.rs) && idx(k) < idx(s.re);
        return '<button type="button" class="rq-mc' + (edge ? ' on' : inside ? ' in' : '') + (k === NOW ? ' now' : '') + '"' + (off ? ' disabled' : ' data-rqm="' + k + '"') + '>' + m + '</button>';
      }).join('');
      panel = '<div class="rq-mp" role="dialog" aria-label="' + esc(t('rqSelMonths')) + '"><div class="rq-mph"><button type="button" data-rqy="-1" aria-label="' + esc(t('rqPrevY')) + '">‹</button><b class="num">' + s.mpYear + '</b>' +
        '<button type="button" data-rqy="1" aria-label="' + esc(t('rqNextY')) + '">›</button></div><div class="rq-mpg">' + cells + '</div>' +
        '<div class="rq-mpf"><span>' + t(choosing ? 'rqPickEnd' : 'rqUpTo3') + '</span><button type="button" data-rqmthis="1">' + t('rqThisMonth') + '</button></div></div>';
    }
    var ARR = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>';
    return '<div class="rq-mf"><div class="rq-fl" id="rqMonthL">' + t(lblKey) + '</div><button type="button" class="rq-mrange' + (s.mpOpen ? ' open' : '') + '" data-rqmp="1" aria-haspopup="dialog" aria-expanded="' + !!s.mpOpen + '" aria-labelledby="rqMonthL">' +
      '<span class="num">' + esc(s.rs || '') + '</span>' + ARR + '<span class="num' + (s.re ? '' : ' ph') + '">' + (s.re ? esc(s.re) : t('rqEndM')) + '</span><span class="rq-ic">' + IC_CAL + '</span></button>' + panel + '</div>';
  }
  function rangeField(hint) {
    return '<div><div class="rq-fl" id="rqRangeL">' + t('rqRange') + '</div><button type="button" class="rq-range" aria-labelledby="rqRangeL"><span>' + t('rqStart') + '</span>' + IC_ARR + '<span>' + t('rqEnd') + '</span><span class="rq-ic">' + IC_CAL + '</span></button>' +
      '</div>';   // 04/12: no hint under filters
  }
  function filters(s) {
    var ty = s.type, row = [sel('rqType', t('rqType'), ['1', '2', '3', '4', '5'].map(function (v) { return opt(v, t('rqT' + v), v === ty); }).join(''), ' data-rqtype="1"')];
    if (ty === '1' || ty === '3') row.push(monthField(s, 'rqRegMonth'));
    if (ty === '4') row.push(monthField(s, 'rqSubMonth'), sel('rqTask', t('rqTask'), opt('all', t('rqAll'), true) + opt('prog', t('rqProg')) + opt('done', t('rqDone'))));
    if (ty === '2') row.push(sel('rqLaw', t('rqLaw'), opt('before', t('rqLawB'), s.law === 'before') + opt('after', t('rqLawA'), s.law !== 'before'), ' data-rqlaw="1"'), rangeField(false));
    if (ty === '5') row.push(
      '<div><label class="rq-fl" for="rqEType">' + t('rqEType') + '</label><select id="rqEType" class="rq-in">' + opt('', t('rqAll'), true) + ETYPES.map(function (x) { return opt(x, x); }).join('') + '</select></div>',
      '<div><label class="rq-fl" for="rqESt">' + t('rqESt') + '</label><select id="rqESt" class="rq-in">' + opt('', t('rqAll'), true) + ESTAT.map(function (x) { return opt(x, x); }).join('') + '</select></div>',
      rangeField(true));
    var tip = '<span class="rq-tip" tabindex="0" aria-label="' + esc(t('rqArea')) + '"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4M12 8h.01"></path></svg><span class="rq-tt" role="tooltip">' + t('rqArea') + '</span></span>';
    var area = '<div><div class="rq-fl"><label for="rqProv">' + t('rqProv') + '</label>' + tip + '</div><select id="rqProv" class="rq-in" disabled>' + opt('vte', 'Vientiane Capital', true) + '</select></div>' +   // 04/12: area note as an info icon tooltip on Province
      sel('rqDist', t('rqDist'), opt('', t('rqAllDist'), true) + opt('chanthabuly', 'Chanthabuly') + opt('sikhottabong', 'Sikhottabong')) +
      sel('rqVil', t('rqVil'), opt('', t('rqAllVil'), true) + opt('haisok', 'Ban Hai Sok') + opt('phonsinuan', 'Ban Phonsinuan')) +
      '<div class="rq-acts"><button type="button" class="rq-clear" data-rqclear="1">' + t('rqClear') + '</button><button type="button" class="rq-search" data-rqsearch="1">' +
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>' + t('rqSearch') + '</button></div>' +
      '';
    return '<section class="rq-flt" aria-label="Filters"><div class="rq-row">' + row.join('') + '</div><div class="rq-row rq-row2">' + area + '</div></section>';
  }

  /* ---- view ---- */
  vRep = function () {
    var s = st(), ty = s.type;
    var body = ROWS[ty].map(function (r) { return '<tr>' + r.map(function (v, i) { return '<td class="' + (COLS[ty][i] || '') + '">' + esc(v) + '</td>'; }).join('') + '</tr>'; }).join('');
    var results = '<section class="rq-res"><div class="rq-resh"><h2>' + t('rqT' + ty) + '</h2><button type="button" class="rq-exp" data-rqexport="1">' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"></path></svg>' + t('rqExport') + '</button></div>' +
      '<div class="rq-tw"><table class="rq-rt">' + head(ty) + '<tbody>' + body + '</tbody></table></div></section>';
    return shell(t('rqTitle'), '', '<div class="rq-page">' + filters(s) + results + '</div>');
  };

  /* ---- handlers ---- */
  var _bindRq = bind;
  bind = function () {
    _bindRq();
    if (S.view !== 'rep') return;
    var s = st();
    function all(q) { return document.querySelectorAll(q); }
    all('[data-rqtype]').forEach(function (el) { el.onchange = function () { S.rq = defaults(el.value); render(); }; });
    all('[data-rqlaw]').forEach(function (el) { el.onchange = function () { s.law = el.value; }; });
    all('[data-rqmp]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); if (s.mpOpen && !s.re) s.re = s.rs; s.mpOpen = !s.mpOpen; render(); }; });
    all('[data-rqm]').forEach(function (b) {
      b.onclick = function (ev) {   // 1st click = start month, 2nd click = end month (same or later, up to 3 months) and closes
        ev.stopPropagation(); var k = b.dataset.rqm;
        if (s.rs && !s.re && idx(k) >= idx(s.rs)) { s.re = k; s.mpOpen = false; } else { s.rs = k; s.re = null; }
        render();
      };
    });
    all('[data-rqy]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); s.mpYear = Math.min(2026, s.mpYear + (+b.dataset.rqy)); render(); }; });
    all('[data-rqmthis]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); s.rs = NOW; s.re = NOW; s.mpYear = 2026; s.mpOpen = false; render(); }; });
    all('[data-rqclear]').forEach(function (b) { b.onclick = function () { S.rq = defaults(s.type); render(); }; });
    all('[data-rqsearch]').forEach(function (b) { b.onclick = function () { s.mpOpen = false; render(); }; });
    all('[data-rqexport]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); toast(t('rqExpToast'), t('rqExpSub'), true); }; });
    if (!window.__rqDoc) {   // close the month panel on an outside click
      window.__rqDoc = true;
      document.addEventListener('mousedown', function (e) {
        if (S.view === 'rep' && S.rq && S.rq.mpOpen && !(e.target.closest && e.target.closest('.rq-mf'))) { if (!S.rq.re) S.rq.re = S.rq.rs; S.rq.mpOpen = false; render(); }
      });
    }
  };
})();

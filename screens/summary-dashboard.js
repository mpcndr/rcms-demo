/* screens/summary-dashboard.js - code of screen summary-dashboard (view 'sdash', vSummaryDash): "Summary dashboard" of registered capital and requests.
   23/11 DEC-284: ported from a teammate's static design (dashboard-ui/index.html, only the "Dashboard สรุปทุนจดทะเบียน & คำร้อง" part: no sidebar / topbar / role toggle /
   APPRAISAL tab / EXTERNAL search table). Content follows the user's AREA LEVEL, not the role: S.sdLevel = 'district' | 'province' | 'central' overrides the default
   (Checker / Approver / Maker = district, Super Admin = approver + S.ro = central). No area selector on the page. Admin (S.role === 'admin') sees the system dashboard instead
   (user chips, users by role, Login Log, External API Log tabs). Numbers = the design's mock numbers (keys district / province / admin = country).
   Highlight: click a legend row or a donut slice to dim the others (DOM only, no drill-down). Menus route to view 'sdash' (shell/nav.js, other file).
   Screen states: screens/summary-dashboard.states.js.
   01/12: window.__rcmsRv.sdPie / sdChip / sdPanel / sdSub / sdItems / sdWirePies / sdCountry are exposed for the public landing page (screens/public-portal.js); the page itself renders as before.
   14/12 DEC-374: Login Log and External API Log filter on Search / Clear; date errors show under each date field. External API Log: dates default to the last month,
   required, up to 31 days. Login Log: dates start empty and are optional (a range needs both ends, up to 31 days).
   @vars: S, D
   @patches: bind
*/
(function () {
  // ---- texts: key -> [en, lo] (filled into D.en / D.lo) ----
  var TXT = {
    sdTitle: ['Summary dashboard', 'ແຜງສະຫຼຸບ'],
    sdPageTitle: ['Registered capital & request summary', 'ສະຫຼຸບທຶນຈົດທະບຽນ ແລະ ຄຳຮ້ອງ'],
    sdAllCountry: ['Nationwide', 'ທົ່ວປະເທດ'],
    sdAllProv: ['All provinces', 'ທຸກແຂວງ'],
    sdAllDist: ['All districts', 'ທຸກເມືອງ'],
    sdP1: ['Company capital payment status', 'ສະຖານະການຊຳລະທຶນບໍລິສັດ'],
    sdP1Sub: ['Registered capital by type, and enterprises by payment status', 'ທຶນຈົດທະບຽນແຍກຕາມປະເພດ ແລະ ຈຳນວນວິສາຫະກິດແຍກຕາມສະຖານະການຊຳລະ'],
    sdPayTitle: ['Payment status', 'ສະຖານະການຊຳລະ'],
    sdPayNote: ['Enterprises by payment status of the registered capital', 'ຈຳນວນວິສາຫະກິດແຍກຕາມສະຖານະການຊຳລະທຶນຈົດທະບຽນ'],
    sdOdTitle: ['Payment period · Overdue', 'ໄລຍະເວລາຊຳລະ · Overdue'],
    sdOdNote: ['Enterprises not fully paid, by days overdue / penalty step', 'ວິສາຫະກິດທີ່ຍັງຊຳລະບໍ່ຄົບ ແຍກຕາມເກີນກຳນົດ / ຄ່າປັບ'],
    sdP2: ['Capital composition request status', 'ສະຖານະລາຍການປະກອບທຶນຈົດທະບຽນ'],
    sdP2Sub: ['Asset / cash / labour items by review stage, and the non-cash capital composition', 'ລາຍການຊັບສິນ / ເງິນ / ແຮງງານ ແຍກຕາມຂັ້ນຕອນພິຈາລະນາ ແລະ ອົງປະກອບທຶນທີ່ບໍ່ແມ່ນເງິນສົດ'],
    sdItemTitle: ['Items by review stage', 'ລາຍການແຍກຕາມຂັ້ນຕອນພິຈາລະນາ'],
    sdNcTitle: ['Non-cash capital composition', 'ອົງປະກອບທຶນທີ່ບໍ່ແມ່ນເງິນສົດ'],
    sdNcNote: ['Non-cash capital by type, in million LAK', 'ທຶນທີ່ບໍ່ແມ່ນເງິນສົດແຍກຕາມປະເພດ ເປັນລ້ານກີບ'],
    sdOperating: ['Operating enterprises', 'ວິສາຫະກິດທີ່ດຳເນີນກິດຈະການ'],
    sdTotalCap: ['Total registered capital', 'ທຶນຈົດທະບຽນລວມ'],
    sdCash: ['Cash', 'ເງິນສົດ'], sdAsset: ['Asset', 'ຊັບສິນ'], sdLabour: ['Labour', 'ແຮງງານ'],
    sdComposed: ['Capital composed', 'ທຶນປະກອບແລ້ວ'], sdInternal: ['Domestic capital', 'ທຶນພາຍໃນ'], sdForeign: ['Foreign capital', 'ທຶນຕ່າງປະເທດ'],
    sdIntExt: ['Domestic + foreign', 'ພາຍໃນ + ຕ່າງປະເທດ'],
    sdUnitEnt: ['enterprises', 'ວິສາຫະກິດ'], sdUnitItems: ['items', 'ລາຍການ'], sdUnitM: ['M LAK', 'ລ້ານກີບ'], sdUnitPpl: ['users', 'ຄົນ'],
    sdCtrEnt: ['Total enterprises', 'ວິສາຫະກິດທັງໝົດ'], sdCtrNotPaid: ['Not fully paid', 'ຍັງຊຳລະບໍ່ຄົບ'], sdCtrItems: ['Total items', 'ລາຍການທັງໝົດ'], sdCtrValue: ['Total value', 'ມູນຄ່າລວມ'],
    sdCtrUsers: ['All users', 'ຜູ້ໃຊ້ທັງໝົດ'],
    sdHint: ['Click a row or slice to highlight it', 'ກົດແຕ່ລະລາຍການເພື່ອເນັ້ນສ່ວນຂອງກຣາຟ'],
    sdPay1: ['Pending payment', 'ລໍຖ້າຊຳລະທຶນ'], sdPay2: ['Pending additional capital payment', 'ລໍຖ້າຊຳລະທຶນສ່ວນເພີ່ມ'], sdPay3: ['Overdue', 'ເກີນກຳນົດ'],
    sdPay4: ['Partially paid', 'ຊຳລະທຶນບາງສ່ວນ'], sdPay5: ['Fully paid', 'ຊຳລະທຶນຄົບແລ້ວ'],
    sdOd1: ['Due within 30 days', 'ໃກ້ຄົບກຳນົດ (≤30 ວັນ)'], sdOd2: ['Overdue', 'ເກີນກຳນົດ'], sdOd3: ['Penalty 1', 'ປັບຄັ້ງທີ 1'], sdOd4: ['Penalty 2', 'ປັບຄັ້ງທີ 2'], sdOd5: ['Enterprise suspended', 'ລະງັບວິສາຫະກິດ'],
    sdIt1: ['Pending review', 'ລໍຖ້າພິຈາລະນາ'], sdIt2: ['Pending valuation', 'ລໍຖ້າປະເມີນມູນຄ່າ'], sdIt3: ['Valuation completed', 'ປະເມີນມູນຄ່າແລ້ວ'], sdIt4: ['Approved', 'ອະນຸມັດແລ້ວ'],
    sdIt5: ['Returned for revision', 'ສົ່ງກັບໃຫ້ແກ້ໄຂ'], sdIt6: ['Completed', 'ດຳເນີນການສຳເລັດ'], sdIt7: ['Rejected', 'ບໍ່ຜ່ານການພິຈາລະນາ'],
    sdNc1: ['Vehicles', 'ຍານພາຫະນະ'], sdNc2: ['Buildings', 'ສິ່ງປຸກສ້າງ'], sdNc3: ['Land', 'ທີ່ດິນ'], sdNc4: ['Labour capital', 'ທຶນແຮງງານ'], sdNc5: ['Machinery', 'ເຄື່ອງຈັກ'],
    sdDetail: ['Detailed summary', 'ສະຫຼຸບລາຍການແບບລະອຽດ'],
    sdDetailD: ['District level: you see only your own district', 'ລະດັບເມືອງ: ເຫັນສະເພາະເມືອງຂອງຕົນ'],
    sdDetailP: ['Province level: you see every district of your province', 'ລະດັບແຂວງ: ເຫັນທຸກເມືອງໃນແຂວງຂອງຕົນ'],
    sdDetailC: ['Central level: every province nationwide; click + to expand its districts', 'ລະດັບສູນກາງ: ທຸກແຂວງທົ່ວປະເທດ ກົດ + ເພື່ອເບິ່ງເມືອງ'],
    sdColArea: ['Area', 'ພື້ນທີ່'], sdColEnt: ['Enterprises', 'ຈຳນວນບໍລິສັດ'], sdColCap: ['Registered capital (M LAK)', 'ທຶນຈົດທະບຽນ (ລ້ານກີບ)'],
    sdColPaid: ['Paid (M LAK)', 'ຊຳລະແລ້ວ (ລ້ານກີບ)'], sdColPct: ['% paid', '% ຊຳລະ'],
    sdSav: ['Savannakhet Province', 'ແຂວງ ສະຫວັນນະເຂດ'], sdCha: ['Champasak Province', 'ແຂວງ ຈຳປາສັກ'], sdLpb: ['Luang Prabang Province', 'ແຂວງ ຫຼວງພະບາງ'],
    sdDKay: ['Kaysone Phomvihane District', 'ເມືອງ ໄກສອນພົມວິຫານ'], sdDCpn: ['Champhone District', 'ເມືອງ ຈຳພອນ'], sdDAtp: ['Atsaphangthong District', 'ເມືອງ ອາດສະພັງທອງ'],
    sdDXon: ['Xonnabouly District', 'ເມືອງ ຊົນນະບູລີ'], sdDHat: ['Hat Uboun District', 'ເມືອງ ຫາດອຸບົນ'], sdDPak: ['Pakse District', 'ເມືອງ ປາກເຊ'], sdDSan: ['Sanasomboun District', 'ເມືອງ ຊະນະສົມບູນ'],
    sdDLpb: ['Luang Prabang District', 'ເມືອງ ຫຼວງພະບາງ'], sdDNam: ['Nambak District', 'ເມືອງ ນໍ້າບາກ'],
    // admin
    sdAdmTitle: ['System users status', 'ສະຖານະຜູ້ໃຊ້ລະບົບ'],
    sdAdmSub: ['Admin scope: system administration only, no business or registered-capital data', 'ຂອບເຂດຂອງ Admin: ດູແລລະບົບ ບໍ່ເຫັນຂໍ້ມູນທຸລະກິດ / ທຶນຈົດທະບຽນ'],
    sdAdmTotal: ['Total users in the system', 'ຜູ້ໃຊ້ທັງໝົດໃນລະບົບ'], sdAdmOnline: ['Users online now', 'ຜູ້ໃຊ້ອອນລາຍດຽວນີ້'],
    sdTabUsers: ['User overview', 'ພາບລວມຜູ້ໃຊ້'], sdTabApi: ['External API Log', 'External API Log'],
    sdRoleTitle: ['Users by role', 'ຜູ້ໃຊ້ແຍກຕາມ Role'], sdRoleSub: ['Number of users by permission', 'ຈຳນວນຜູ້ໃຊ້ໃນລະບົບ ແບ່ງຕາມສິດ'],
    sdRoleMaker: ['Officer who records / submits requests', 'ເຈົ້າໜ້າທີ່ບັນທຶກ / ຍື່ນຄຳຮ້ອງ'], sdRoleChecker: ['Officer who checks requests', 'ເຈົ້າໜ້າທີ່ກວດສອບຄຳຮ້ອງ'],
    sdRoleApprover: ['Officer who approves requests', 'ເຈົ້າໜ້າທີ່ອະນຸມັດຄຳຮ້ອງ'], sdRoleAppraisal: ['Asset valuation officer', 'ເຈົ້າໜ້າທີ່ປະເມີນມູນຄ່າຊັບສິນ'],
    sdRoleAdmin: ['System administrator', 'ຜູ້ດູແລລະບົບ'], sdRoleSuper: ['Senior executive', 'ຜູ້ບໍລິຫານລະດັບສູງ'],
    sdLoginLog: ['Login Log', 'Login Log'], sdLoginSub: ['Latest sign-in records', 'ບັນທຶກການເຂົ້າສູ່ລະບົບຫຼ້າສຸດ'],
    sdSearchUser: ['Search user...', 'ຄົ້ນຫາຜູ້ໃຊ້...'], sdAllActions: ['All actions', 'ທຸກ Action'], sdTo: ['to', 'ຫາ'],
    sdSearchBtn: ['Search', 'ຄົ້ນຫາ'], sdClear: ['Clear', 'ລ້າງ'], sdFrom: ['Start date', 'ວັນທີເລີ່ມ'], sdToLbl: ['End date', 'ວັນທີສິ້ນສຸດ'],   // 14/12 DEC-374
    sdErrFrom: ['Select a start date', 'ເລືອກວັນທີເລີ່ມ'], sdErrTo: ['Select an end date', 'ເລືອກວັນທີສິ້ນສຸດ'],
    sdErrOrder: ['The end date must be on or after the start date', 'ວັນທີສິ້ນສຸດຕ້ອງບໍ່ກ່ອນວັນທີເລີ່ມ'], sdErrRange: ['Select a range of up to 31 days', 'ເລືອກຊ່ວງບໍ່ເກີນ 31 ມື້'],
    sdColTime: ['Time', 'ເວລາ'], sdColUser: ['User', 'ຜູ້ໃຊ້'], sdColRole: ['Role', 'Role'], sdColAction: ['Action', 'Action'],
    sdNoRows: ['No records match the search', 'ບໍ່ພົບລາຍການທີ່ກົງກັບການຄົ້ນຫາ'],
    sdApiTitle: ['External API Log', 'External API Log'], sdApiSub: ['Latest external API calls (eBRS / Gateway / MinIO)', 'ບັນທຶກການເອີ້ນ API ພາຍນອກຫຼ້າສຸດ (eBRS / Gateway / MinIO)'],
    sdApiSearch: ['Search endpoint / Trace ID...', 'ຄົ້ນຫາ endpoint / Trace ID...'], sdAllStatus: ['All statuses', 'ທຸກສະຖານະ'],
    sdApi2: ['2xx Success', '2xx ສຳເລັດ'], sdApi4: ['4xx Client Error', '4xx Client Error'], sdApi5: ['500 Server Error', '500 Server Error'], sdApiD: ['502/503 Timeout / Down', '502/503 Timeout / ລ່ວມ'],
    sdApiS2: ['API success (2xx)', 'API ສຳເລັດ (2xx)'], sdApiS4: ['Needs retry (4xx)', 'ຕ້ອງລອງໃໝ່ (4xx)'], sdApiS5: ['Server error (500)', 'Server Error (500)'], sdApiSD: ['Timeout / down (502/503)', 'Timeout / ລ່ວມ (502/503)'],
    sdColTrace: ['Trace ID', 'Trace ID'], sdColEp: ['Endpoint', 'Endpoint'], sdColMethod: ['Method', 'Method'], sdColStatus: ['Status', 'ສະຖານະ'], sdColLat: ['Latency', 'Latency'],
    sdRows: ['Rows per page', 'ແຖວຕໍ່ໜ້າ'], sdOf: ['of', 'ຈາກ'],
    sdMock: ['All figures are mock data', 'ຂໍ້ມູນທັງໝົດເປັນຂໍ້ມູນຕົວຢ່າງ']
  };
  Object.keys(TXT).forEach(function (k) { D.en[k] = TXT[k][0]; D.lo[k] = TXT[k][1]; });

  // ---- mock data (the design's numbers; keys district / province / admin = country) ----
  var COL = { gray: '#9092B4', yellow: '#FBA039', green: '#3BBB8F', red: '#CF5C71', purple: '#6951B2', blue: '#4096F8', navy: '#283579', teal: '#2BAFA0', rose: '#D86AA6', amber: '#D9A441' };
  var CAP = { district: { cash: 11200, item: 6800, labor: 500 }, province: { cash: 26000, item: 15800, labor: 1200 }, admin: { cash: 61000, item: 38000, labor: 3000 } };
  var ORIGIN = { district: [5200, 2100], province: [12000, 4800], admin: [28000, 12000] };   // RCMS composed capital: domestic / foreign (DEC-254)
  var PAY = { district: [10, 5, 4, 15, 56], province: [22, 10, 9, 34, 135], admin: [50, 24, 20, 80, 326] };
  var PAY_C = [COL.gray, COL.amber, COL.red, COL.yellow, COL.green];
  var OD = { district: [15, 10, 6, 3, 1], province: [33, 22, 13, 7, 2], admin: [78, 52, 30, 14, 4] };
  var OD_C = [COL.gray, COL.yellow, COL.amber, COL.red, COL.purple];
  var ITEM = { district: [14, 20, 16, 12, 8, 45, 5], province: [32, 46, 38, 28, 18, 104, 14], admin: [75, 108, 90, 65, 42, 240, 30] };
  var ITEM_C = [COL.gray, COL.blue, COL.teal, COL.green, COL.yellow, COL.purple, COL.red];
  var NC = { district: [900, 2200, 3400, 500, 300], province: [2100, 5000, 7900, 1200, 800], admin: [5500, 12000, 19000, 3000, 1500] };
  var NC_C = [COL.blue, COL.teal, COL.purple, COL.amber, COL.gray];
  // area tree: weights split the level totals (cards of panel 1) across the child rows, so the table always adds up to the cards
  var PROVS = [
    { k: 'sdSav', w: 60, d: [['sdDKay', 38], ['sdDCpn', 22], ['sdDAtp', 18], ['sdDXon', 12], ['sdDHat', 10]] },
    { k: 'sdCha', w: 25, d: [['sdDPak', 65], ['sdDSan', 35]] },
    { k: 'sdLpb', w: 15, d: [['sdDLpb', 70], ['sdDNam', 30]] }
  ];
  var PAID_RATIO = { district: 0.74, province: 0.71, admin: 0.69 };
  function split(v, ws) {   // integer split of v by weights ws, sums exactly to v (largest remainder)
    var tw = ws.reduce(function (a, b) { return a + b; }, 0), out = ws.map(function (w) { return Math.floor(v * w / tw); }), left = v - out.reduce(function (a, b) { return a + b; }, 0);
    ws.map(function (w, i) { return [v * w / tw - out[i], i]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, left).forEach(function (x) { out[x[1]]++; });
    return out;
  }
  function splitAgg(a, ws) { var e = split(a[0], ws), c = split(a[1], ws), p = split(a[2], ws); return ws.map(function (_, i) { return [e[i], c[i], p[i]]; }); }
  function levelTotal(k) {   // [enterprises, capital, paid] = the panel-1 cards
    var c = CAP[k], cap = c.cash + c.item + c.labor;
    return [PAY[k].reduce(function (a, b) { return a + b; }, 0), cap, Math.round(cap * PAID_RATIO[k])];
  }

  var ROLES = [['MAKER', 48, COL.blue, 'sdRoleMaker'], ['CHECKER', 32, COL.teal, 'sdRoleChecker'], ['APPROVER', 15, COL.purple, 'sdRoleApprover'],
    ['APPRAISAL', 9, COL.amber, 'sdRoleAppraisal'], ['ADMIN', 4, COL.rose, 'sdRoleAdmin'], ['SUPER_ADMIN', 2, COL.navy, 'sdRoleSuper']];
  var API_SUM = [['sdApiS2', 85, COL.green], ['sdApiS4', 8, COL.yellow], ['sdApiS5', 4, COL.red], ['sdApiSD', 3, COL.rose]];
  var LOGIN_LOG = [
    ['2026-11-18 09:44:02', 'Saykham I.', 'MAKER', 'login'], ['2026-11-18 09:41:18', 'Phetsamone K.', 'APPROVER', 'login'], ['2026-11-18 09:30:04', 'Vilaysack P.', 'APPRAISAL', 'login'],
    ['2026-11-18 09:21:37', 'Khamla V.', 'ADMIN', 'login'], ['2026-11-18 09:15:09', 'Bounta S.', 'SUPER_ADMIN', 'login'], ['2026-11-17 18:32:40', 'Saykham I.', 'MAKER', 'logout'],
    ['2026-11-17 17:50:11', 'Phetsamone K.', 'APPROVER', 'logout'], ['2026-11-17 09:12:55', 'Saykham I.', 'MAKER', 'login'], ['2026-11-17 09:05:30', 'Phetsamone K.', 'APPROVER', 'login'],
    ['2026-11-16 16:40:02', 'Khamla V.', 'ADMIN', 'logout']];
  var API_LOG = [
    ['2026-11-18 09:42:11', 'trc-8f3a21c9', 'GET', '/api/ebrs/enterprise/{tin}', 200, 'OK', 182], ['2026-11-18 09:40:55', 'trc-91b4e0d2', 'POST', '/api/gateway/ums/login', 200, 'OK', 95],
    ['2026-11-18 09:38:20', 'trc-04c7f188', 'GET', '/api/ebrs/enterprise/{tin}', 500, 'Internal Error', 2210], ['2026-11-18 09:35:02', 'trc-7a2d9e45', 'POST', '/api/minio/upload', 200, 'OK', 340],
    ['2026-11-18 09:30:47', 'trc-55e1b3a0', 'GET', '/api/ebrs/reference-data', 200, 'OK', 120], ['2026-11-18 09:28:15', 'trc-c39f0271', 'POST', '/api/gateway/ums/refresh-token', 401, 'Unauthorized', 60],
    ['2026-11-18 09:20:03', 'trc-2e8a6d14', 'GET', '/api/ebrs/enterprise/{tin}', 503, 'Service Unavailable', 30000], ['2026-11-17 22:05:40', 'trc-b6710fca', 'GET', '/api/ebrs/reference-data', 502, 'Bad Gateway', 15000],
    ['2026-11-17 14:12:18', 'trc-d44a8821', 'POST', '/api/gateway/ums/login', 200, 'OK', 88]];

  // ---- level of the logged-in account (S.sdLevel overrides; the page has no area selector) ----
  var LEVEL_BY_ROLE = { maker: 'district', checker: 'district', approver: 'district' };   // default accounts = one district of one province
  function sdLevel() {
    if (S.sdLevel) return S.sdLevel;
    if (S.role === 'approver' && S.ro) return 'central';   // Super Admin (approver + read-only)
    return LEVEL_BY_ROLE[S.role] || 'district';
  }
  function dk(level) { return level === 'central' ? 'admin' : level; }

  // ---- pieces ----
  function pct(v, tot) { return tot ? Math.round(v / tot * 100) : 0; }
  function chip(label, val, unit, o) {
    o = o || {};
    return '<div class="sd-chip' + (o.total ? ' total' : '') + '"><div class="sd-cl">' + (o.dot ? '<i style="background:' + o.dot + '"></i>' : '') + label + '</div>' +
      '<div><span class="sd-cv"' + (o.col ? ' style="color:' + o.col + '"' : '') + '>' + val + '</span><span class="sd-cu">' + (unit || '') + '</span></div>' +
      (o.sub ? '<div class="sd-cs">' + o.sub + '</div>' : '') + '</div>';
  }
  /* donut + legend rows; items = [{l, n, c, d}] */
  function pie(items, unit, center) {
    var total = items.reduce(function (a, r) { return a + r.n; }, 0), R = 70, C = 2 * Math.PI * R, off = 0, arcs = '';
    items.forEach(function (it, i) {
      var len = total ? it.n / total * C : 0, gap = len > 0 ? 2.5 : 0, d = Math.max(len - gap, 0);
      arcs += '<circle class="sd-seg" data-sdi="' + i + '" cx="92" cy="92" r="' + R + '" fill="none" stroke="' + it.c + '" stroke-width="24" stroke-dasharray="' + d + ' ' + (C - d) +
        '" stroke-dashoffset="' + (-off) + '" transform="rotate(-90 92 92)"><title>' + it.l + ': ' + fmt(it.n) + ' ' + unit + ' (' + pct(it.n, total) + '%)</title></circle>';
      off += len;
    });
    return '<div class="sd-pie">' +
      '<div class="sd-donut"><svg viewBox="0 0 184 184" role="img" aria-label="' + center + '">' + arcs + '</svg><div class="sd-dc"><b>' + fmt(total) + '</b><span>' + center + '</span></div></div>' +
      '<div><div class="sd-leg">' + items.map(function (it, i) {
        var p = pct(it.n, total);
        return '<div class="sd-lr" data-sdi="' + i + '"><div class="sd-lt"><i style="background:' + it.c + '"></i><span class="sd-ll">' + it.l + (it.d ? '<small>' + it.d + '</small>' : '') +
          '</span><b>' + fmt(it.n) + ' ' + unit + ' (' + p + '%)</b></div><div class="sd-trk"><div style="width:' + p + '%;background:' + it.c + '"></div></div></div>';
      }).join('') + '</div><div class="sd-hint">' + t('sdHint') + '</div></div></div>';
  }
  function items(keys, nums, cols) { return nums.map(function (n, i) { return { l: t(keys + (i + 1)), n: n, c: cols[i] }; }); }
  function panel(title, sub, body) { return '<div class="sd-panel"><div class="sd-ph">' + title + '</div><div class="sd-ps">' + sub + '</div>' + body + '</div>'; }
  function sub(title, note, body) { return '<div><div class="sd-sh">' + title + '</div><div class="sd-sn">' + note + '</div>' + body + '</div>'; }

  function pctCell(a) { return pct(a[2], a[1]) + '%'; }
  function areaRow(cls, label, a, tog) {
    return '<tr class="sd-' + cls + '"><td class="sd-l"><span class="sd-lf">' + (tog || '<span class="sd-sp"></span>') + label + '</span></td><td>' + fmt(a[0]) + '</td><td>' + fmt(a[1]) + '</td><td>' + fmt(a[2]) + '</td><td>' + pctCell(a) + '</td></tr>';
  }
  function drill(level) {
    var rows = '', n = 0, tot = levelTotal(dk(level)), S1 = PROVS[0];
    function drows(p, agg, cls) { var parts = splitAgg(agg, p.d.map(function (d) { return d[1]; })); return p.d.map(function (d, i) { n++; return areaRow(cls, t(d[0]), parts[i]); }).join(''); }
    if (level === 'central') {
      var pa = splitAgg(tot, PROVS.map(function (p) { return p.w; }));
      rows += areaRow('l0', t('sdAllCountry') + ' (ALL)', tot);
      PROVS.forEach(function (p, i) {
        var open = (S.sdExp || {})[p.k]; n++;
        rows += areaRow('l1', t(p.k), pa[i], '<span class="sd-tg" data-sdexp="' + p.k + '">' + (open ? '−' : '+') + '</span>');
        if (open) rows += drows(p, pa[i], 'l2');
      });
    } else if (level === 'province') {
      rows += areaRow('l0', t(S1.k), tot) + drows(S1, tot, 'l1');
    } else {
      n++; rows += areaRow('l1', t(S1.d[0][0]), tot);
    }
    return { rows: rows, n: n };
  }
  function crumb(level) {
    var segs = level === 'central' ? [t('sdAllCountry'), t('sdAllProv') + ' (' + PROVS.length + ')']
      : level === 'province' ? [t('sdSav'), t('sdAllDist') + ' (' + PROVS[0].d.length + ')'] : [t('sdSav'), t('sdDKay')];
    return '<div class="sd-crumb">' + segs.join('<span>›</span>') + '</div>';
  }

  function businessView() {
    var level = sdLevel(), k = dk(level), c = CAP[k], tot = c.cash + c.item + c.labor, pay = PAY[k], ent = pay.reduce(function (a, b) { return a + b; }, 0), o = ORIGIN[k], oT = o[0] + o[1];
    var U = t('sdUnitM'), dr = drill(level);
    var p1 = panel(t('sdP1'), t('sdP1Sub'),
      '<div class="sd-strip s5">' + chip(t('sdOperating'), fmt(ent), t('sdUnitEnt'), { total: 1 }) + chip(t('sdTotalCap'), fmt(tot), U, { total: 1, sub: '100%' }) +
        chip(t('sdCash'), fmt(c.cash), U, { dot: COL.blue, sub: pct(c.cash, tot) + '%' }) + chip(t('sdAsset'), fmt(c.item), U, { dot: COL.teal, sub: pct(c.item, tot) + '%' }) +
        chip(t('sdLabour'), fmt(c.labor), U, { dot: COL.amber, sub: pct(c.labor, tot) + '%' }) + '</div>' +
      '<div class="sd-two">' + sub(t('sdPayTitle'), t('sdPayNote'), pie(items('sdPay', pay, PAY_C), t('sdUnitEnt'), t('sdCtrEnt'))) +
        sub(t('sdOdTitle'), t('sdOdNote'), pie(items('sdOd', OD[k], OD_C), t('sdUnitEnt'), t('sdCtrNotPaid'))) + '</div>');
    var p2 = panel(t('sdP2'), t('sdP2Sub'),
      '<div class="sd-strip s3">' + chip(t('sdComposed'), fmt(oT), U, { total: 1, sub: t('sdIntExt') }) + chip(t('sdInternal'), fmt(o[0]), U, { dot: COL.blue, sub: pct(o[0], oT) + '%' }) +
        chip(t('sdForeign'), fmt(o[1]), U, { dot: COL.teal, sub: pct(o[1], oT) + '%' }) + '</div>' +
      '<div class="sd-two">' + sub(t('sdItemTitle'), '', pie(items('sdIt', ITEM[k], ITEM_C), t('sdUnitItems'), t('sdCtrItems'))) +
        sub(t('sdNcTitle'), t('sdNcNote'), pie(items('sdNc', NC[k], NC_C), U, t('sdCtrValue'))) + '</div>');
    var tbl = '<div class="sd-panel sd-card"><div class="sd-dh"><span class="sd-ph">' + t('sdDetail') + '</span><span class="sd-badge">' + dr.n + '</span></div>' +
      '<div class="sd-ps">' + t(level === 'central' ? 'sdDetailC' : level === 'province' ? 'sdDetailP' : 'sdDetailD') + '</div>' +
      '<div style="overflow-x:auto"><table class="sd-tbl"><thead><tr><th class="sd-l">' + t('sdColArea') + '</th><th>' + t('sdColEnt') + '</th><th>' + t('sdColCap') + '</th><th>' + t('sdColPaid') + '</th><th>' + t('sdColPct') + '</th></tr></thead><tbody>' +
      dr.rows + '</tbody></table></div></div>';
    return '<div class="sd-stack">' + p1 + p2 + tbl + '</div><div class="sd-mock">' + t('sdMock') + '</div>';
  }

  // ---- Admin view ----
  // 14/12 DEC-374: Login Log / External API Log filter with Search / Clear (no live filtering). Draft fields (lq, la, lf, lt / aq, as, af, at) are what the inputs show;
  // the table uses the last searched set (lApp / aApp). Dates default to the last month (LOG_TODAY - 1 month + 1 day .. LOG_TODAY), both required, range <= 31 days.
  var LOG_TODAY = '2026-11-18';   // mockup log data ends 18/11/2026 (the rest of the mockup runs on 04/08/2026), so "today" for the logs is the newest log day
  var MAX_DAYS = 31;
  function isoAdd(iso, days) { var d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); }
  function monthBack(iso) { var d = new Date(iso + 'T00:00:00Z'); d.setUTCMonth(d.getUTCMonth() - 1); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); }
  function dayDiff(a, b) { return Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 864e5); }
  function defRange(kind) { return kind === 'l' ? { f: '', t: '' } : { f: monthBack(LOG_TODAY), t: LOG_TODAY }; }   // 14/12: Login Log opens with empty dates (dates optional)
  function A() {   // a state may seed only some keys (e.g. { tab: 'api' }); the rest take the defaults
    var a = S.sdA = S.sdA || {};
    if (!a.lApp) {
      var rl = defRange('l'), r = defRange('a'), d = { tab: 'users', lq: '', la: 'all', lf: rl.f, lt: rl.t, lp: 1, ls: 10, aq: '', as: 'all', af: r.f, at: r.t, ap: 1, asz: 10, lErr: null, aErr: null };
      Object.keys(d).forEach(function (k) { if (a[k] === undefined) a[k] = d[k]; });
      a.lApp = { q: a.lq, a: a.la, f: a.lf, t: a.lt }; a.aApp = { q: a.aq, s: a.as, f: a.af, t: a.at };
    }
    return a;
  }
  // returns null or { f: i18n key under Start date, t: i18n key under End date } (inline per field)
  // External API Log: both dates required. Login Log: dates optional, but a range needs both ends.
  function dateErr(kind, f, to) {
    if (!f && !to) return kind === 'l' ? null : { f: 'sdErrFrom', t: 'sdErrTo' };
    if (!f) return { f: 'sdErrFrom' };
    if (!to) return { t: 'sdErrTo' };
    if (to < f) return { t: 'sdErrOrder' };
    if (dayDiff(f, to) + 1 > MAX_DAYS) return { t: 'sdErrRange' };
    return null;
  }
  function errLine(key) { return key ? '<div class="sd-ferr" role="alert">' + t(key) + '</div>' : ''; }
  // date inputs: min / max keep the picker inside today and 31 days of the other field
  function dateInputs(kind, f, to, err) {
    err = err || {};
    var fMin = to ? isoAdd(to, -(MAX_DAYS - 1)) : '', fMax = to || LOG_TODAY, tMin = f || '', tMax = f ? (isoAdd(f, MAX_DAYS - 1) < LOG_TODAY ? isoAdd(f, MAX_DAYS - 1) : LOG_TODAY) : LOG_TODAY;
    var id = kind === 'l' ? ['sdLf', 'sdLt'] : ['sdAf', 'sdAt'];
    return '<span class="sd-df"><input type="date" class="sd-in' + (err.f ? ' sd-bad' : '') + '" id="' + id[0] + '" value="' + f + '"' + (fMin ? ' min="' + fMin + '"' : '') + ' max="' + fMax + '" aria-label="' + t('sdFrom') + '">' + errLine(err.f) + '</span>' +
      '<span class="sd-sep">' + t('sdTo') + '</span><span class="sd-df"><input type="date" class="sd-in' + (err.t ? ' sd-bad' : '') + '" id="' + id[1] + '" value="' + to + '"' + (tMin ? ' min="' + tMin + '"' : '') + ' max="' + tMax + '" aria-label="' + t('sdToLbl') + '">' + errLine(err.t) + '</span>';
  }
  function ctlBtns(kind) {
    return '<span class="sd-btns"><button type="button" class="btn sm sd-fbtn" data-sdsearch="' + kind + '">' + luSvg('search') + t('sdSearchBtn') + '</button>' +
      '<button type="button" class="btn ghost sm sd-fbtn" data-sdclear="' + kind + '">' + luSvg('brushCleaning') + t('sdClear') + '</button></span>';
  }
  function badge(txt, col, bg) { return '<span class="sd-st" style="color:' + col + ';background:' + bg + '"><i style="background:' + col + '"></i>' + txt + '</span>'; }
  function footer(total, page, size, kind) {
    var pages = Math.max(1, Math.ceil(total / size)), s = total ? (page - 1) * size + 1 : 0, e = Math.min(page * size, total);
    return '<div class="sd-tf"><div class="sd-tr">' + s + '–' + e + ' ' + t('sdOf') + ' ' + total + '</div><div class="sd-tc"><span>' + t('sdRows') + '</span>' +
      '<select class="sd-in sd-tsel" data-sdsize="' + kind + '">' + [5, 10, 25].map(function (n) { return '<option value="' + n + '"' + (n === size ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select>' +
      '<button class="sd-arw" data-sdpg="' + kind + ':' + (page - 1) + '"' + (page <= 1 ? ' disabled' : '') + '>‹</button><span class="sd-pgb">' + page + '</span>' +
      '<button class="sd-arw" data-sdpg="' + kind + ':' + (page + 1) + '"' + (page >= pages ? ' disabled' : '') + '>›</button></div></div>';
  }
  function loginRes() {
    var a = A(), ap = a.lApp, q = ap.q.trim().toLowerCase();
    var rows = LOGIN_LOG.filter(function (r) { var d = r[0].slice(0, 10);
      return (!q || r[1].toLowerCase().indexOf(q) >= 0) && (a.la === 'all' || r[3] === a.la) && (!a.lf || d >= a.lf) && (!a.lt || d <= a.lt); })
      .sort(function (x, y) { return x[0] < y[0] ? 1 : -1; });
    var pages = Math.max(1, Math.ceil(rows.length / a.ls)); a.lp = Math.min(a.lp, pages);
    var body = rows.slice((a.lp - 1) * a.ls, a.lp * a.ls).map(function (r) {
      var on = r[3] === 'login';
      return '<tr><td class="sd-l">' + r[0] + '</td><td class="sd-l">' + r[1] + '</td><td class="sd-l">' + r[2] + '</td><td class="sd-l">' + badge(on ? 'Login' : 'Logout', on ? '#137A41' : '#5F6782', on ? '#E4F2EA' : '#EEF0F5') + '</td></tr>';
    }).join('') || '<tr><td colspan="4" class="sd-l sd-dash">' + t('sdNoRows') + '</td></tr>';
    return { n: rows.length, html: '<div style="overflow-x:auto;margin-top:12px"><table class="sd-tbl"><thead><tr><th class="sd-l">' + t('sdColTime') + '</th><th class="sd-l">' + t('sdColUser') +
      '</th><th class="sd-l">' + t('sdColRole') + '</th><th class="sd-l">' + t('sdColAction') + '</th></tr></thead><tbody>' + body + '</tbody></table></div>' + footer(rows.length, a.lp, a.ls, 'l') };
  }
  function bucket(s) { return s < 300 ? '2xx' : s < 500 ? '4xx' : (s === 502 || s === 503 || s === 504) ? 'down' : '500'; }
  function apiRes() {
    var a = A(), ap = a.aApp, q = ap.q.trim().toLowerCase();
    var rows = API_LOG.filter(function (r) { var d = r[0].slice(0, 10);
      return (!q || r[3].toLowerCase().indexOf(q) >= 0 || r[1].toLowerCase().indexOf(q) >= 0) && (ap.s === 'all' || bucket(r[4]) === ap.s) && (!ap.f || d >= ap.f) && (!ap.t || d <= ap.t); })
      .sort(function (x, y) { return x[0] < y[0] ? 1 : -1; });
    var pages = Math.max(1, Math.ceil(rows.length / a.asz)); a.ap = Math.min(a.ap, pages);
    var BC = { '2xx': ['#137A41', '#E4F2EA'], '4xx': ['#B4610A', '#FDF0DE'], 'down': ['#D86AA6', '#FBEAF1'], '500': ['#C8202E', '#FDE9EA'] };
    var body = rows.slice((a.ap - 1) * a.asz, a.ap * a.asz).map(function (r) {
      var c = BC[bucket(r[4])];
      return '<tr><td class="sd-l">' + r[0] + '</td><td class="sd-l"><code>' + r[1] + '</code></td><td class="sd-l"><code>' + r[3] + '</code></td><td class="sd-l">' + r[2] + '</td><td class="sd-l">' +
        badge(r[4] + ' ' + r[5], c[0], c[1]) + '</td><td>' + fmt(r[6]) + ' ms</td></tr>';
    }).join('') || '<tr><td colspan="6" class="sd-l sd-dash">' + t('sdNoRows') + '</td></tr>';
    return { n: rows.length, html: '<div style="overflow-x:auto;margin-top:12px"><table class="sd-tbl"><thead><tr><th class="sd-l">' + t('sdColTime') + '</th><th class="sd-l">' + t('sdColTrace') + '</th><th class="sd-l">' +
      t('sdColEp') + '</th><th class="sd-l">' + t('sdColMethod') + '</th><th class="sd-l">' + t('sdColStatus') + '</th><th>' + t('sdColLat') + '</th></tr></thead><tbody>' + body + '</tbody></table></div>' +
      footer(rows.length, a.ap, a.asz, 'a') };
  }
  function adminView() {
    var a = A(), total = ROLES.reduce(function (s, r) { return s + r[1]; }, 0), lr = loginRes(), ar = apiRes();
    var head = panel(t('sdAdmTitle'), t('sdAdmSub'), '<div class="sd-strip s2">' + chip(t('sdAdmTotal'), fmt(110), t('sdUnitPpl'), { total: 1 }) + chip(t('sdAdmOnline'), fmt(23), t('sdUnitPpl'), { dot: COL.green }) + '</div>');
    var tabs = '<div class="sd-tabs"><button class="sd-tab' + (a.tab === 'users' ? ' active' : '') + '" data-sdtab="users">' + t('sdTabUsers') + '</button>' +
      '<button class="sd-tab' + (a.tab === 'api' ? ' active' : '') + '" data-sdtab="api">' + t('sdTabApi') + '</button></div>';
    var roles = panel(t('sdRoleTitle'), t('sdRoleSub'), pie(ROLES.map(function (r) { return { l: r[0], n: r[1], c: r[2], d: t(r[3]) }; }), t('sdUnitPpl'), t('sdCtrUsers')));
    var lsel = '<select class="sd-in" id="sdLa"><option value="all">' + t('sdAllActions') + '</option><option value="login"' + (a.la === 'login' ? ' selected' : '') + '>Login</option><option value="logout"' + (a.la === 'logout' ? ' selected' : '') + '>Logout</option></select>';
    var login = '<div class="sd-panel sd-card"><div class="sd-dh"><span class="sd-ph">' + t('sdLoginLog') + '</span><span class="sd-badge" id="sdLn">' + lr.n + '</span></div><div class="sd-ps">' + t('sdLoginSub') + '</div>' +
      '<div class="sd-ctl' + (a.lErr ? ' sd-haserr' : '') + '"><input class="sd-in sd-q" id="sdLq" placeholder="' + t('sdSearchUser') + '" value="' + esc(a.lq) + '">' + lsel + dateInputs('l', a.lf, a.lt, a.lErr) + ctlBtns('l') + '</div><div id="sdLres">' + lr.html + '</div></div>';
    var ssel = '<select class="sd-in" id="sdAs">' + [['all', t('sdAllStatus')], ['2xx', t('sdApi2')], ['4xx', t('sdApi4')], ['500', t('sdApi5')], ['down', t('sdApiD')]].map(function (o) {
      return '<option value="' + o[0] + '"' + (a.as === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>';
    var api = '<div class="sd-panel sd-card"><div class="sd-dh"><span class="sd-ph">' + t('sdApiTitle') + '</span><span class="sd-badge" id="sdAn">' + ar.n + '</span></div><div class="sd-ps">' + t('sdApiSub') + '</div>' +
      '<div class="sd-strip s4">' + API_SUM.map(function (s) { return chip(t(s[0]), s[1], '%', { dot: s[2], col: s[2] }); }).join('') + '</div>' +
      '<div class="sd-ctl' + (a.aErr ? ' sd-haserr' : '') + '"><input class="sd-in sd-q" id="sdAq" placeholder="' + t('sdApiSearch') + '" value="' + esc(a.aq) + '">' + ssel + dateInputs('a', a.af, a.at, a.aErr) + ctlBtns('a') + '</div><div id="sdAres">' + ar.html + '</div></div>';
    return '<div class="sd-stack">' + head + tabs + (a.tab === 'users' ? roles + login : api) + '</div><div class="sd-mock">' + t('sdMock') + '</div>';
  }

  window.vSummaryDash = vSummaryDash;
  function vSummaryDash() {
    var sys = S.role === 'admin' || (S.ro && S.role === 'approver' && S.sdSys);   // 02/12 DEC-343: the Super Admin also opens the Admin view (menu System overview, shell/nav.js sets S.sdSys)
    var body = '<div class="sd-page">' + (sys ? adminView() : businessView()) + '</div>';
    return shell(sys ? t('sdAdmTitle') : t('sdTitle'), '', body);
  }
  window.__rcmsRv = window.__rcmsRv || {};
  window.__rcmsRv.sdLevel = sdLevel;
  // hooks for screens/public-portal.js (public landing page): the same pieces and the country-level ('admin' key) numbers
  window.__rcmsRv.sdPie = pie; window.__rcmsRv.sdChip = chip; window.__rcmsRv.sdPanel = panel; window.__rcmsRv.sdSub = sub; window.__rcmsRv.sdItems = items; window.__rcmsRv.sdWirePies = wirePies;
  window.__rcmsRv.sdCountry = function () {
    var c = CAP.admin, lt = levelTotal('admin'), od = OD.admin;
    return { ent: lt[0], cap: lt[1], paid: lt[2], cash: c.cash, item: c.item, labor: c.labor, pay: PAY.admin, payC: PAY_C, od: od, odC: OD_C };
  };

  /* highlight of the donuts: click a legend row or a slice, dim the others; click again to clear (also used by the public landing page) */
  function wirePies() {
    document.querySelectorAll('.sd-pie').forEach(function (box) {
      var act = null, els = box.querySelectorAll('[data-sdi]');
      function apply() { els.forEach(function (el) {
        var dim = act !== null && +el.dataset.sdi !== act;
        if (el.classList.contains('sd-seg')) el.style.opacity = dim ? '0.25' : '1'; else el.classList.toggle('dim', dim); }); }
      els.forEach(function (el) { el.onclick = function () { var i = +el.dataset.sdi; act = act === i ? null : i; apply(); }; });
    });
  }

  // ---- events (bind wrap; only acts on the elements of this page) ----
  var _bind = bind;
  bind = function () {
    _bind.apply(this, arguments);
    if (S.view !== 'sdash') return;
    wirePies();   // highlight: click a legend row or a slice, dim the others; click again to clear
    document.querySelectorAll('[data-sdexp]').forEach(function (el) { el.onclick = function () { S.sdExp = S.sdExp || {}; S.sdExp[el.dataset.sdexp] = !S.sdExp[el.dataset.sdexp]; render(); }; });
    document.querySelectorAll('[data-sdtab]').forEach(function (el) { el.onclick = function () { A().tab = el.dataset.sdtab; render(); }; });
    // admin filters: update the result block in place so the search box keeps focus
    function refresh(kind) {
      var r = kind === 'l' ? loginRes() : apiRes(), host = document.getElementById(kind === 'l' ? 'sdLres' : 'sdAres'), n = document.getElementById(kind === 'l' ? 'sdLn' : 'sdAn');
      if (host) { host.innerHTML = r.html; wirePaging(); }
      if (n) n.textContent = r.n;
    }
    function wirePaging() {
      document.querySelectorAll('[data-sdpg]').forEach(function (el) { el.onclick = function () {
        var p = el.dataset.sdpg.split(':'), a = A(); if (p[0] === 'l') a.lp = +p[1]; else a.ap = +p[1]; refresh(p[0]); }; });
      document.querySelectorAll('[data-sdsize]').forEach(function (el) { el.onchange = function () {
        var a = A(); if (el.dataset.sdsize === 'l') { a.ls = +el.value; a.lp = 1; } else { a.asz = +el.value; a.ap = 1; } refresh(el.dataset.sdsize); }; });
    }
    // 14/12 DEC-374: inputs only change the draft; Search (or Enter in the text box) applies it, Clear resets to the defaults. Clearing a date (x) leaves it empty.
    function field(id, key, ev, rerender) {
      var el = document.getElementById(id); if (!el) return;
      el[ev] = function () { A()[key] = el.value; if (rerender) render(); };   // date change re-renders so the other picker's min / max follow
    }
    function search(kind) {
      var a = A(), L = kind === 'l', f = L ? a.lf : a.af, to = L ? a.lt : a.at, err = dateErr(kind, f, to);
      if (L) a.lErr = err; else a.aErr = err;
      if (!err) {
        if (L) { a.lApp = { q: a.lq, a: a.la, f: f, t: to }; a.lp = 1; } else { a.aApp = { q: a.aq, s: a.as, f: f, t: to }; a.ap = 1; }
      }
      render();
    }
    function clear(kind) {
      var a = A(), r = defRange(kind);
      if (kind === 'l') { a.lq = ''; a.la = 'all'; a.lf = r.f; a.lt = r.t; a.lErr = null; a.lp = 1; a.lApp = { q: '', a: 'all', f: r.f, t: r.t }; }
      else { a.aq = ''; a.as = 'all'; a.af = r.f; a.at = r.t; a.aErr = null; a.ap = 1; a.aApp = { q: '', s: 'all', f: r.f, t: r.t }; }
      render();
    }
    field('sdLq', 'lq', 'oninput'); field('sdLa', 'la', 'onchange'); field('sdLf', 'lf', 'onchange', 1); field('sdLt', 'lt', 'onchange', 1);
    field('sdAq', 'aq', 'oninput'); field('sdAs', 'as', 'onchange'); field('sdAf', 'af', 'onchange', 1); field('sdAt', 'at', 'onchange', 1);
    ['sdLq', 'sdAq'].forEach(function (id) { var el = document.getElementById(id); if (el) el.onkeydown = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); search(id === 'sdLq' ? 'l' : 'a'); } }; });
    document.querySelectorAll('[data-sdsearch]').forEach(function (b) { b.onclick = function () { search(b.dataset.sdsearch); }; });
    document.querySelectorAll('[data-sdclear]').forEach(function (b) { b.onclick = function () { clear(b.dataset.sdclear); }; });
    wirePaging();
  };
})();

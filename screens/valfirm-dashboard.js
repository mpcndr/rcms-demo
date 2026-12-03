/* screens/valfirm-dashboard.js - code of screen valfirm-dashboard (view 'valdash', vValDash): Dashboard of the valuation firm (role valfirm = Appraiser).
   01/12 Black: the firm gets a dashboard built from the "APPRAISAL (ผู้ประเมินมูลค่า)" tab of the team's dashboard design (dashboard-ui/index.html); this replaces the
   "no dashboard for the valuation firm" part of DEC-284. One full-width panel: scope line (asset items only: no cash, no labour capital, no per-area / per-officer data),
   3 chips (total value to appraise / pending appraisal / appraisal completed) and a donut + ranked legend of the declared value per asset type (click = highlight only).
   Numbers are computed at render time from this firm's own jobs, S.valjobs.filter(j => j.firm === who().n), so they move when a job is submitted and differ per firm.
   Job status -> bucket (statuses of screens/valfirm-jobs.js FJ map): PENDING = doing | outapprove | returned (not submitted yet: In progress / returned to the firm's owner);
   COMPLETED = wait | accepted (the firm has submitted: Completed). Value = j.amt (declared value). The pieces (chip / pie / panel / wirePies) come from
   screens/summary-dashboard.js through window.__rcmsRv.sdChip / sdPie / sdPanel / sdWirePies, called at render time (same look as the staff dashboard).
   Only S.role === 'valfirm' gets it (Super Admin = approver + S.ro does not). Screen states: screens/valfirm-dashboard.states.js.
   @vars: S, D
   @patches: vValDash, bind
*/
(function () {
  var X = window.__rcmsRv = window.__rcmsRv || {};
  var TXT = {
    vdTitle: ['Assets to appraise - summary', 'ສະຫຼຸບຊັບສິນທີ່ຕ້ອງປະເມີນມູນຄ່າ'],
    vdScope: ['Only the asset items assigned to your firm are shown. Cash and labour capital, and data by area or officer, are not included.',
      'ສະແດງສະເພາະລາຍການຊັບສິນທີ່ມອບໝາຍໃຫ້ບໍລິສັດຂອງທ່ານ ບໍ່ລວມເງິນສົດ ແລະ ທຶນແຮງງານ ແລະ ຂໍ້ມູນຕາມພື້ນທີ່ ຫຼື ເຈົ້າໜ້າທີ່'],
    vdTotal: ['Total value to appraise', 'ມູນຄ່າລວມທີ່ຕ້ອງປະເມີນ'],
    vdPending: ['Pending appraisal', 'ລໍຖ້າປະເມີນມູນຄ່າ'],
    vdDone: ['Appraisal completed', 'ປະເມີນມູນຄ່າແລ້ວ'],
    vdUnitItems: ['items', 'ລາຍການ'],
    vdUnit: ['LAK', 'ກີບ'],
    vdEmpty: ['No asset items are assigned to your firm yet.', 'ຍັງບໍ່ມີລາຍການຊັບສິນທີ່ມອບໝາຍໃຫ້ບໍລິສັດຂອງທ່ານ']
  };
  Object.keys(TXT).forEach(function (k) { D.en[k] = TXT[k][0]; D.lo[k] = TXT[k][1]; });

  function typeLbl(k) { return (X.assetTypeLbl || {})[k]; }   // asset-type label keys: the one map of the job list (screens/valfirm-jobs.js ASSET_TYPE_LBL), read at render time
  var TYPE_COL = { land: '#2BAFA0', building: '#4096F8', car: '#FBA039', machine: '#6951B2' }, OTHER_COL = '#9092B4';
  var PENDING = { doing: 1, outapprove: 1, returned: 1 };   // everything else (wait, accepted) = submitted by the firm

  function stats() {
    var me = who().n, jobs = (S.valjobs || []).filter(function (j) { return j.firm === me; });
    var st = { total: 0, pending: 0, done: 0, byType: {} };
    jobs.forEach(function (j) {
      st.total += j.amt || 0;
      if (PENDING[j.status]) st.pending++; else st.done++;
      var k = typeLbl(j.type) ? j.type : 'other';
      st.byType[k] = (st.byType[k] || 0) + (j.amt || 0);
    });
    st.count = jobs.length;
    return st;
  }

  vValDash = function () {   // ONE definition: replaces the upstream vValDash (overview of jobs by status / asset type)
    var st = stats(), U = t('vdUnit'), body;
    var strip = '<div class="sd-strip s3">' + X.sdChip(t('vdTotal'), fmt(st.total), U, { total: 1, sub: '100%' }) +
      X.sdChip(t('vdPending'), fmt(st.pending), t('vdUnitItems'), { dot: '#4096F8' }) +
      X.sdChip(t('vdDone'), fmt(st.done), t('vdUnitItems'), { dot: '#3BBB8F' }) + '</div>';
    var items = Object.keys(st.byType).filter(function (k) { return st.byType[k] > 0; }).map(function (k) {
      return { l: typeLbl(k) ? t(typeLbl(k)) : '-', n: st.byType[k], c: TYPE_COL[k] || OTHER_COL };
    }).sort(function (a, b) { return b.n - a.n; });
    body = strip + (st.count && items.length ? X.sdPie(items, U, t('vdTotal')) : '<div class="vd-empty">' + t('vdEmpty') + '</div>');
    return shell(t('nvDash'), '', '<div class="sd-page"><div class="sd-stack">' + X.sdPanel(t('vdTitle'), t('vdScope'), body) + '</div></div>');
  };
  X.valDashStats = stats;

  var _bind = bind;
  bind = function () {
    _bind.apply(this, arguments);
    if (S.view !== 'valdash') return;
    X.sdWirePies();   // highlight only: click a legend row or a slice, dim the others
  };
})();

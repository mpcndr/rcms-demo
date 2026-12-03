/* shared/staff-dashboards.js - Parts shared by the Maker / Checker / Approver dashboards and queues: the "Due soon" order of vStaffDash, the legacy
   queue page vQueue, the queue-age column (DEC-143, window.__rcmsRv.queueByAge / queueAgeCell) and the labels cCapNo / cCapType.
   Serves maker-dashboard, checker-dashboard, approver-dashboard. (23/11 stage B6: the vMakerDash wraps moved into screens/maker-dashboard.js.)
   @patches: vStaffDash, vQueue
*/
// ==== from patches/review-2026-11-06.js (part; dup helpers: rvFirmType, rvApprDone; rvSortBy / rvParseDT / rvNum / rvTaskKey / RV_DB / rvLbl / rvDbPill: one copy in core/helpers.js since 01/12) ====
(function () {
  var _vStaffDash = vStaffDash;
  vStaffDash = function () {   // "Due soon" takes the first 5 non-completed enterprises: feed it most-urgent-first
    var save = S.ents;
    S.ents = rvSortBy(save, function (e) { return [-parseD(e.due)]; });
    try { return _vStaffDash(); } finally { S.ents = save; }
  };
  // 11/11 DEC-089: asset appraiser = 'moic' (MOIC Checker reviews the declared value) | 'in' | 'out'; undefined counts as 'moic'
  function rvFirmType(p) { return p && (p.firmType === 'in' || p.firmType === 'out') ? p.firmType : 'moic'; }
  // Checker / Approver queue: stage pill + the DB status of what is in the queue (checker queue = PENDING, approver queue = APPROVED)
  // 08/11: an asset request waiting for the Checker (the valuation firm already confirmed every item, DEC-030) is APPRAISAL_COMPLETED, not PENDING
  // 11/11 DEC-089: only when at least one asset item went through an appraiser (In / Out network); MOIC-only assets stay PENDING at the Checker
  function rvApprDone(tk) { return !!tk && tk.stage === 'checker' && taskPays(tk).some(function (p) { return p.type === 'asset' && rvFirmType(p) !== 'moic'; }); }
  /* Legacy queue page (vTask without a task): vQueue, ONE definition (23/11 stage B3).
     replaces base vQueue (upstream) + wraps from: review-2026-11-06.js (L1 newest submission first; DB status pill after the stage pill), review-2026-11-08-zz-capital-no.js,
     review-2026-11-08-zz-capital-type-head.js. (The 16/11 moic REJECT_PENDING pill wrap never matched these rows - the enterprise cell carries a <small> - and was dropped.) */
  vQueue = function () {
    var isC = S.role === 'checker', stage = isC ? 'checker' : 'approve', mine = [];
    S.tasks.forEach(function (x, i) { if (x.stage === stage) mine.push([x, i]); });
    mine = rvSortBy(mine, function (p) { return rvTaskKey(p[0]); });
    var rows = mine.map(function (p) {
      var x = p[0], code = isC ? (rvApprDone(x) ? 'APPRAISAL_COMPLETED' : 'PENDING') : 'APPROVED';   // checker queue = PENDING (APPRAISAL_COMPLETED after a firm, DEC-030 / DEC-089), approver queue = APPROVED
      return '<tr data-task="' + p[1] + '"><td style="padding-left:16px" class="num">' + x.ref + '</td>' +
        '<td><span class="co">' + x.ent.name + '<small>' + x.ent.id + '</small></span></td>' +
        '<td>' + modeLbl(x.mode) + '</td>' +
        '<td class="r num">' + fmt(x.amt) + '</td><td>' + x.by + '</td><td class="num">' + x.at + '</td>' +
        '<td class="r" style="padding-right:16px"><span class="pill p-rev">' + (isC ? t('stageChecker') : t('stageApprover')) + '</span> ' + rvDbPill(code) + '</td></tr>';
    }).join('');
    var inner = rows ? '<div class="card"><div class="c" style="padding:0"><table><thead><tr>' +
      '<th style="padding-left:16px">' + t('cCapNo') + '</th><th>' + t('cEnt') + '</th><th>' + t('cCapType') + '</th>' +
      '<th class="r">' + t('cAmt') + ' (LAK)</th><th>' + t('cBy') + '</th><th>' + t('cTime') + '</th>' +
      '<th class="r" style="padding-right:16px">' + t('cStatus') + '</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>' +
      '<div style="font-size:11.5px;color:var(--muted);margin-top:12px">' + t('taskOpen') + '</div>'
      : '<div class="card"><div class="empty"><b>' + (isC ? t('noTaskC') : t('noTaskA')) + '</b>' + (isC ? t('noTaskCS') : t('noTaskAS')) + '</div></div>';
    return shell(isC ? t('queueTitle') : t('queueApprove'), '', inner);
  };
  /* DEC-143 queue ageing (Checker + Approver queues, from zzzzzzzzzzzz-moic-1611-2026-11-16.js, was a listCard wrap): oldest submission first,
     a "Submitted" column with an age pill (>= 5 days yellow, >= 10 red). Used by screens/checker-dashboard.js and screens/approver-dashboard.js. */
  var TODAY = '04/08/2026';   // the demo's fixed "now" (same constant the upstream app uses)
  function parseDMY(s) { var m = String(s || '').match(/(\d{2})\/(\d{2})\/(\d{4})/); return m ? Date.UTC(+m[3], +m[2] - 1, +m[1]) : 0; }
  function ageDays(x) { var tr0 = x.trail && x.trail[0]; return tr0 ? Math.max(0, Math.round((parseDMY(TODAY) - parseDMY(tr0.at)) / 86400000)) : 0; }
  function ageBadge(n) {
    if (n < 5) return '';
    return ' <span class="mx-age ' + (n >= 10 ? 'red' : 'yel') + '" title="' + esc(t('mxAgeTip')) + '">' + rvFill(t('mxAgeDays'), { n: n }) + '</span>';
  }
  window.__rcmsRv.queueByAge = function (list) {   // [[task, i]] -> oldest submission first, then the lower ref number
    return list.slice().sort(function (a, b) { return (parseDMY(a[0].trail[0].at) - parseDMY(b[0].trail[0].at)) || (rvNum(a[0].ref) - rvNum(b[0].ref)); });
  };
  window.__rcmsRv.queueAgeCell = function (x) { return '<td class="num" style="white-space:nowrap">' + (x.trail[0].at || '').slice(0, 10) + ageBadge(ageDays(x)) + '</td>'; };
})();

D.en.cCapNo = 'Capital no.'; D.lo.cCapNo = 'ເລກທີທຶນ';   // 09/11: label of a capital request reference (CAP-YYYYMM-NNNNNN, DEC-195); cRef ("Reference") stays for invoices, receipts, VAL- jobs, rate tables

// ==== from patches/review-2026-11-08-zz-capital-type-head.js ====
/* 08/11: the "Channel" column header / filter label of the Checker + Approver dashboard lists and the legacy queue lists capital types, so it reads
   "Capital type" / "ປະເພດທຶນ" there (vCheckerDash, vApproverDash, vQueue use cCapType directly since 23/11). cMode stays "Channel" (case page row, Owner history).
   (The 09/11 zz-ck-list "plain card / no Time column" rules are built into vCheckerDash / vApproverDash since 23/11.) */
D.en.cCapType = 'Capital type'; D.lo.cCapType = 'ປະເພດທຶນ';

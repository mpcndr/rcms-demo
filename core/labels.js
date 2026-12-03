/* core/labels.js - Status tables and pills (ST / HST): labels and colours of capital, history and queue statuses.
   Load order: build-order.json. Each "// ==== from patches/<file>" section is code moved from that old patch file (23/11, no logic change);
   a section marked "(part)" is one piece of a split file, and "dup" helpers in it are copies of tiny helpers of that old file. */
// ==== from patches/review-2026-11-06.js (part; dup helpers: RV_HST_DB) ====
/* replaces base histPill (upstream)
   @patches: histPill
*/
(function () {
  var RV_HST_DB = { pending: 'PENDING', approved: 'APPROVED', complete: 'COMPLETED', returned: 'RETURNED', rejected: 'REJECTED' };
  histPill = function (s) {       // history pill = DB status code, tooltip = what it means
    var k = HST[s] ? s : 'complete', x = HST[k];
    return '<span class="pill ' + x[1] + '" title="' + esc(t('rvDb' + RV_HST_DB[k])) + '">' + t(x[0]) + '</span>';
  };
})();

// ==== from patches/review-2026-11-08-pills.js ====
/* Shared patch (both designs): 08/11 status pill colours - one word = one colour everywhere.
   PENDING = slate + clock (p-pend, waiting, not disabled), APPROVED = navy (p-rev), COMPLETED = green (p-ok), RETURNED = amber (p-warn), REJECTED = red (p-bad).
   Enterprise paid_status: PENDING takes the same slate+clock; PARTIAL / OVERDUE unchanged. CSS: review-2026-11-08-pills.css.
   The history legend / Approval History tab maps live in review-2026-11-06.js (RV_DB, rvPayRows pill kinds), changed there.
   @vars: ST, HST
*/
ST.PENDING = ['kPending', 'p-pend'];            // pill(st) for enterprise paid_status
HST.pending = ['hstPending', 'p-pend'];         // histPill('pending') = capital PENDING
HST.returned = ['hstReturned', 'p-warn'];       // RETURNED is amber, not red (REJECTED stays red)

// ==== 24/11 DEC-258: the overdue payment status shows its penalty stage (Owner pages) ====
/* e.status stays OVERDUE in the data (filters, counts, staff pages are unchanged); the stage is derived at render time:
   no unpaid penalty invoice -> OVERDUE · unpaid tier-1 -> PENALTY_1 · unpaid tier-2 -> PENALTY_2 · a tranche past day 180 with an unpaid penalty -> SUSPEND.
   "Unpaid" = PENDING or PROOF_SENT (proof uploaded, not yet confirmed). All four use the Overdue pill colour (p-bad); the text tells the stage.
   Used by: screens/owner-enterprise-list.js (Status column), screens/owner-capital-detail.js (pill next to Capital Details, Declare lock, My Invoices).
   English labels are still open in DEC-258. @vars: D, S */
(function () {
  var X = window.__rcmsRv = window.__rcmsRv || {};
  Object.assign(D.en, { stOver: 'Overdue', stPen1: 'Penalty 1', stPen2: 'Penalty 2', stSusp: 'Suspended' });
  Object.assign(D.lo, { stOver: 'ເກີນກຳນົດ', stPen1: 'ຄ່າປັບ 1', stPen2: 'ຄ່າປັບ 2', stSusp: 'ຖືກໂຈະ' });
  var KEY = { OVERDUE: 'stOver', PENALTY_1: 'stPen1', PENALTY_2: 'stPen2', SUSPEND: 'stSusp' };
  X.unpaidPens = function (e) {
    return S.invs.filter(function (x) { return x.ent === e.id && x.kind === 'penalty' && (x.status === 'PENDING' || x.status === 'PROOF_SENT'); });
  };
  X.overStage = function (e) {   // null when the enterprise is not OVERDUE
    if (!e || e.status !== 'OVERDUE') return null;
    var unp = X.unpaidPens(e);
    if (!unp.length) return 'OVERDUE';
    if (X.tr && X.tr.calc(e).some(function (r) { return r.st === 'susp'; })) return 'SUSPEND';
    return unp.some(function (x) { return x.tier >= 2; }) ? 'PENALTY_2' : 'PENALTY_1';
  };
  X.stageName = function (st) { return t(KEY[st] || 'stOver'); };
  X.penLocked = function (e) { var st = X.overStage(e); return !!st && st !== 'OVERDUE'; };   // DEC-259: unpaid penalty blocks Declare / increase
  X.statusPill = function (e, extra) {   // payment status pill of an enterprise: the stage word for OVERDUE, the usual pill otherwise
    var st = X.overStage(e);
    return st ? '<span class="pill p-bad' + (extra ? ' ' + extra : '') + '" data-stage="' + st + '">' + X.stageName(st) + '</span>' : pill(e.status);
  };
})();

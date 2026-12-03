/* core/helpers.js - small helpers used by several layers (23/11 stage B3 / B6: one copy instead of a copy per old patch file; 01/12: + rvParseDT / rvNum / rvSortBy / rvTaskKey, RV_DB / rvLbl / rvDbPill, rvValPill).
   Function declarations: visible to every file of the mockup layer (they all run in the app closure). */
// fill('{a} of {b}', {a: 1, b: 2}) -> '1 of 2' (every occurrence of each key)
function rvFill(s, o) { Object.keys(o).forEach(function (k) { s = s.split('{' + k + '}').join(o[k]); }); return s; }
// index just after the </div> that closes the <div ...> starting at index i of h; -1 when unbalanced
function rvDivEndAt(h, i) {
  var re = /<div\b|<\/div>/g, d = 0, m; re.lastIndex = i;
  while ((m = re.exec(h))) { d += m[0] === '</div>' ? -1 : 1; if (d === 0) return m.index + 6; }
  return -1;
}
function rvEntOf(id) { return S.ents.filter(function (e) { return e.id === id; })[0]; }
// invoice status pill (fee / penalty): DEC-064 waived = neutral; 16/11 DEC-099 PROOF_SENT = the Maker uploaded a walk-in proof (Checker -> Approver, DEC-123)
function rvInvPill(iv) {
  if (iv.status === 'WAIVED') return '<span class="pill p-idle">' + t('ivWaived') + '</span>';
  if (iv.status === 'PROOF_SENT') return '<span class="pill p-proof" title="' + esc(t('ppSentTip')) + '">' + t('ppSent') + '</span>';
  return iv.status === 'PENDING' ? '<span class="pill p-warn">' + t('ivDue') + '</span>' : '<span class="pill p-ok">' + t('ivPaid') + '</span>';
}
// DEC-134: the TIN shown for an enterprise = a 10-digit number derived from its ELN no. (mock)
function rvTinOf(x) { var id = typeof x === 'string' ? x : (x && x.id) || '', d = id.replace(/\D/g, ''); return d ? ('00' + d).slice(-10) : id; }
/* =================== L1: every list shows the latest items first (07/11) =================== */
// rvParseDT('dd/mm/yyyy hh:mm') -> yyyymmddhhmm (no time: yyyymmdd0000), so same-day items order by the clock.
function rvParseDT(s) {
  var m = String(s || '').match(/^(\d\d)\/(\d\d)\/(\d{4})(?:\s+(\d\d):(\d\d))?/);
  return m ? Number(m[3] + m[2] + m[1]) * 10000 + (m[4] ? Number(m[4]) * 100 + Number(m[5]) : 0) : 0;
}
function rvNum(s) { var m = String(s || '').match(/(\d+)\D*$/); return m ? Number(m[1]) : 0; }   // APR-2026-0915 -> 915
// Stable sort, every key descending (negate a key for ascending); ties -> the later-inserted item first. Items are kept as they are
// (index pairs [task,i] / [u,i] stay intact), so data-task / data-valjob / data-toggleuser keep pointing at the original index.
function rvSortBy(list, keyFn) {
  return list.map(function (x, i) { return { x: x, i: i, k: [].concat(keyFn(x, i)) }; }).sort(function (p, q) {
    for (var j = 0; j < p.k.length; j++) if (p.k[j] !== q.k[j]) return q.k[j] - p.k[j];
    return q.i - p.i;
  }).map(function (o) { return o.x; });
}
function rvTaskKey(x) { var tr = x && x.trail && x.trail[0]; return [(x && x.rvNew) || 0, rvParseDT(tr ? tr.at : ''), rvNum(x && x.ref)]; }
// Submission status codes (rcms_wf_capital.status). pill colour per code.
var RV_DB = { DRAFT: 'p-idle', APPRAISAL_PENDING: 'p-appr', APPRAISAL_COMPLETED: 'p-appr', PENDING: 'p-pend', APPROVED: 'p-rev', COMPLETED: 'p-ok', RETURNED: 'p-warn', REJECTED: 'p-bad' };   // 08/11: one word = one colour (PENDING slate+clock, RETURNED amber, REJECTED red)
function rvLbl(code) { return t('rvLbl' + code); }   // 08/11: capital item status shown as a label (the code stays in tooltips / dev notes)
function rvDbPill(code) { return '<span class="pill ' + RV_DB[code] + ' rv-db" title="' + esc(t('rvDb' + code)) + '">' + esc(rvLbl(code)) + '</span>'; }
// valuation job status pill from a [text key, pill class] pair (VAL_LBL, or the firm's own labels FIRM_LBL in screens/valfirm-jobs.js)
function rvValPill(lbl) { return '<span class="pill ' + lbl[1] + '">' + t(lbl[0]) + '</span>'; }

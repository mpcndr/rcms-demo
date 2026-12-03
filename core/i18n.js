/* core/i18n.js - t() (one definition) and small dictionary (D) additions used across screens.
   Load order: build-order.json. Each "// ==== from patches/<file>" section is code moved from that old patch file (23/11, no logic change);
   a section marked "(part)" is one piece of a split file, and "dup" helpers in it are copies of tiny helpers of that old file. */
// ==== from patches/review-2026-11-08-zz-labour-name.js ====
/* Shared patch (both designs): 09/11 the capital type "Labour capital" / "ທຶນແຮງງານ" is shortened to "Labour" / "ແຮງງານ".
   Dict key modeLabour is the only label behind the capital type (modeLbl() in lists / history / cert modal / case chips, ptLabel() in the pay block title
   and the declare "Capital type" select, the dashboard filter options). Other labour labels (docLabourAgree, lbMonths, skLabour ...) are untouched.
   @vars: D
*/
D.en.modeLabour = 'Labour';
D.lo.modeLabour = 'ແຮງງານ';

// ==== t(): ONE definition (23/11 stage B5) ====
/* replaces base t (upstream) + wraps from: zzzzzzzzzzzz-moic-1611 (DEC-139), zzzzzzzzzzzzzzzz-review-1711 (DEC-156), zzzzzzzzzzzzzzzzzz-real-sync (O2.7).
   @patches: t
*/
(function () {
  var X = window.__rcmsRv = window.__rcmsRv || {};
  t = function (k) {
    // DEC-156: the Owner reads only "Pending" (no stage, no "Waiting on") while the open task is a Checker reject request
    if (S.role === 'owner' && S.sel && (k === 'stageApprover' || k === 'stageChecker' || k === 'stageAppraisal' || k === 'waitingOn')) {
      var tk = pendingOf(S.sel);
      if (tk && tk.rvRejPending) return k === 'waitingOn' ? '' : t('rvPendOnly');
    }
    var key = k === 'rvReason' && !(S.role === 'owner' || S.role === 'newuser') ? 'mxExtBanner' : k;   // DEC-139: staff see the "External note" label on the banner line
    var r = (D[lang] && D[lang][key]) || D.en[key] || key;
    // O2.7: {tr} of the remaining-balance hint (non-tranche picker path) = the label of the enterprise's only tranche
    if (k === 'rvHintFinal' && S.view === 'declare' && X.tr) {
      var e = S.ents.filter(function (x) { return x.id === S.sel; })[0], rows = e ? X.tr.calc(e) : [];
      return r.replace('{tr}', rows[0] ? esc(L(rows[0].lbl)) : '');
    }
    return r;
  };
})();

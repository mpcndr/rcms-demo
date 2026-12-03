/* shared/task-review.js - Checker / Approver review page: vTask (ONE definition), approve(), certificate rows and the done / certificate modals.
   Serves checker-task-review, approver-task-review (and the request View page for the stepper, documents-viewers for the certificate modal).
   Checker-only parts of the page: screens/checker-task-review.js (window.__rcmsRv.ckTask); Approver-only parts: screens/approver-task-review.js (window.__rcmsRv.apTask).
   Load order: build-order.json. Each "// ==== from patches/<file>" section is code moved from that old patch file (23/11); stage B3 (23/11) folded the vTask wraps
   into one definition and removed the dead preview / sign-per-tranche paths. */
// ==== from patches/review-2026-11-06.js (part) ====
(function () {
  stepCircles = function () { return ''; };   // 06/11 review: the 1-2-3 stepper is removed everywhere (DEC-142: the viewer's stepper below has its own copy)
})();

// ==== review page (vTask) ====
/* replaces base vTask (upstream) + wraps from: review-2026-11-06.js (S7 case card, Checker / Approver decide card, no totals bar / evidence note / application-documents card),
   review-2026-11-08-zz-capital-no.js, tranches (which tranche the request pays), review-2026-11-09-owner-contact.js, zzzzz-docs-2026-11-10.js (petition card),
   zzzzzzzz-checker-gate-2026-11-11.js, zzzzzzzzzz-penalty-waive-2026-11-16.js, zzzzzzzzzzzz-moic-1611-2026-11-16.js (stepper, reject-pending banner, Approver decide card),
   zzzzzzzzzzzzzzzzzz-real-sync-2026-11-17.js (cancel note, real enterprise card), zzzzzzzzzzzzzzzzzzz-approve-sign-split-2026-11-18.js, dec215-216 (read-only Penalties
   for the Approver), dec213-over-appraisal.
   Page = [reject-pending banner][viewer stepper][Checker cancel note] then the card stack: tranche banner, enterprise card, capital summary, [Checker gate alert]
   [over-appraisal note], Case detail, petition form, Capital being paid, [Penalties], decide card. */
(function () {
  var X = window.__rcmsRv = window.__rcmsRv || {};

  /* ---- DEC-142 stepper: the read-only Ministry viewer only (S.ro, corrected 17/11); also on the request View page (vTxDetail) ---- */
  function stepCirclesOrig(steps) {   // copy of upstream stepCircles (U:2533), disabled for everyone else
    return '<div class="card" style="margin-bottom:16px"><div class="c"><div class="stepc">' + steps.map(function (s, i) {
      var state = s[0], label = s[1];
      var circle = '<div class="scwrap"><div class="sc ' + state + '">' + (state === 'done' ? '✓' : (i + 1)) + '</div><div class="scl' + (state === 'now' ? ' on' : '') + '">' + label + '</div></div>';
      var line = i < steps.length - 1 ? '<div class="scline' + (state === 'done' ? ' done' : '') + '"></div>' : '';
      return circle + line;
    }).join('') + '</div></div></div>';
  }
  function needsAppraisal(pays) { return (pays || []).some(function (p) { return p.type === 'asset' && X.firmType(p) !== 'moic'; }); }
  function stepper(o) {   // o: {appr, at:'sub'|'appraisal'|'checker'|'approver'|'done', ret, rej}; steps are a placeholder (DEC-174: Appraisal only for in/out-network assets)
    if (!S.ro) return '';
    var list;
    if (o.rej) list = [['sub', t('mxStSubmitted')], ['rej', t('mxStRejected')]];
    else {
      list = [['sub', t('mxStSubmitted') + (o.ret ? ' · ' + t('mxStReturned') : '')]];
      if (o.appr) list.push(['appraisal', t('mxStAppraisal')]);
      list.push(['checker', t('mxStChecker')], ['approver', t('mxStApprover')], ['done', t('mxStCompleted')]);
    }
    var cur = o.rej ? 1 : o.at === 'done' ? list.length : list.map(function (s) { return s[0]; }).indexOf(o.at);
    if (cur < 0) cur = 0;
    return stepCirclesOrig(list.map(function (s, i) { return [i < cur ? 'done' : i === cur ? 'now' : '', s[1]]; }));
  }
  function taskAt(tk) { return tk.stage === 'appraisal' ? 'appraisal' : tk.stage === 'checker' ? 'checker' : 'approver'; }

  // request View page (screens/request-view.js): the viewer's stepper above the card stack
  X.reqStepper = function (e, row) {
    var tk = row.ref ? S.tasks.filter(function (x) { return x.ref === row.ref; })[0] : null, pays = tk ? taskPays(tk) : (row.h && row.h.pays) || [];
    var o = { appr: needsAppraisal(pays) };
    if (row.st === 'returned') { o.at = 'sub'; o.ret = true; }
    else if (row.st === 'rejected') o.rej = true;
    else if (row.st === 'complete') o.at = 'done';
    else o.at = tk ? taskAt(tk) : (row.st === 'approved' ? 'approver' : 'checker');
    return stepper(o);
  };

  /* ---- cards of the review page ---- */
  function trBanner(tk) {   // 10/11 tranches: which tranche the request pays (enterprises with 2+ tranches)
    var e = tk.ent;
    if (X.tr.raw(e).length < 2) return '';
    return '<div class="rv-banner" data-rvstate="tr-task" style="background:#EEF3FB;border-color:#C9D8EF"><span class="ni">' + luSvg('info') + '</span><div class="nt"><b class="rv-bh1">' +
      L({ lo: D.lo.trTaskHdr, en: D.en.trTaskHdr }) + ': ' + esc(X.tr.label(e, X.tr.taskTr(e, tk))) + '</b></div></div>';
  }
  function realRegCard(h) {   // 17/11 real-sync S3: the enterprise card as the real ReviewCaseView shows it (applied to entBrief(), which other pages show unchanged)
    var k = h.indexOf('<h3>' + t('regCardTitle') + '</h3>');
    if (k < 0) return h;
    var i = h.lastIndexOf('<div class="card"', k), end = i < 0 ? -1 : rvDivEndAt(h, i);
    if (end < 0) return h;
    var c = h.slice(i, end)
      .replace(/<span style="margin-left:auto;font-size:11px;color:var\(--muted\)">[^<]*<\/span>/, '')   // the real card has no "Last synced"
      .replace('class="lnkbtn tgl"', 'class="lnkbtn tgl" style="margin-left:auto"')
      .replace(/<span class="pill [^"]*"[^>]*>([^<]*)<\/span>/g, '$1')                    // status = plain text
      .replace(/<a class="lnk"[^>]*>([^<]*)<\/a>/, '$1');                                  // map = plain "lat, lng"
    return h.slice(0, i) + c + h.slice(end);
  }
  function overInfo(tk) {   // DEC-213: an appraised asset worth more than its declared value - the excess is not counted as capital
    if (!tk.pays) return null;
    var apr = 0, cnt = 0, over = false;
    tk.pays.forEach(function (p) {
      if (p.type !== 'asset') return;
      var c = payAmt(p), a = p.appraised != null ? Number(p.appraised) || 0 : c;
      apr += a; cnt += c; if (p.appraised != null && a > c) over = true;
    });
    if (!over) return '';
    var b = function (n) { return '<b class="num">' + fmt(n) + '</b>'; };
    var txt = esc(t('d213Over')).replace('{apr}', b(apr)).replace('{rem}', b(tk.assetRem != null ? tk.assetRem : cnt)).replace('{cnt}', b(cnt)).replace('{exc}', b(apr - cnt));
    return '<div class="ck-alert ck-info" role="status" data-dec213="over"><span class="ck-ic">' + luSvg('info') + '</span><div class="ck-body"><div class="ck-d">' + txt + '</div></div></div>';
  }
  // Case detail: the amount submitted is the focal point; capital no. + channel (+ the Owner contact the Maker entered, 09/11) below it
  X.realRegCard = function (h) { return realRegCard(h); };   // 03/12: also used by the waive request page (shared/waive-request.js)
  function caseCard(tk, below) {
    var types = [];
    taskPays(tk).forEach(function (p) { if (types.indexOf(p.type) < 0) types.push(p.type); });
    var counter = tk.ch ? tk.ch === 'counter' : /Maker/.test(((tk.trail || [])[0] || {}).who || '');
    var row = function (k, v) { return '<div class="rv-case-row"><span class="rv-case-k">' + k + '</span><span class="rv-case-v">' + v + '</span></div>'; };
    var oc = tk.contact && (tk.contact.email || tk.contact.mobile) ? row(t('ocRow'), [tk.contact.email, tk.contact.mobile].filter(Boolean).map(esc).join(' · ')) : '';
    return '<div class="card"><div class="h"><h3>' + t('reqDetail') + '</h3></div><div class="c"><div class="rv-case-box">' +
      '<div class="rv-case-hero"><div class="rv-case-lbl">' + t('rvAmtRound') + (below ? X.ckTask.belowTag() : '') + '</div>' +
      '<div class="rv-case-amt"><span class="num">' + fmt(tk.amt) + '</span><span class="rv-case-cur"> LAK</span></div>' +
      '<div class="rv-case-chips">' + types.map(function (ty) { return '<span class="rv-case-chip">' + ptLabel(ty) + '</span>'; }).join('') + '</div>' +   // 09/11: no channel chip
      '<div class="rv-case-hint">' + t('rvAmtSub') + '</div></div>' +
      '<div class="rv-case-info">' +
      row(t('cCapNo'), '<span class="num">' + tk.ref + '</span>' + (Number(tk.rvRound) > 1 ? ' <span class="rv-chip">' + t('rvRound').replace('{n}', tk.rvRound) + '</span>' : '')) +
      row(t('cMode'), counter ? t('chCounter') : t('chOnlineShort')) + oc + '</div></div></div></div>';
  }
  function petCard(tk) {   // 10/11: the signed petition form = its own read-only card above "Capital being paid" (replaces upstream's "Application documents" card)
    var files = tk.petition && tk.petition.length ? tk.petition : [{ k: 'PETITION', name: 'petition-form-signed.pdf', size: '210 KB' }];
    return '<div class="card rv-petcard" data-rvstate="petition-card"><div class="h"><h3>' + t('ptTitle') + '</h3></div><div class="c" style="padding-top:16px">' +
      X.thumbGroups([{ lbl: t('ptFileLbl'), req: 1, files: files }]) + '</div></div>';
  }
  // Penalties of the enterprise (16/11 DEC-098); DEC-215 (19/11): only the Checker waives, the Approver's card is read-only. 17/11 DEC-157: also on the enterprise page.
  function pens(e) { return S.invs.filter(function (x) { return x.ent === e.id && x.kind === 'penalty'; }).sort(function (a, b) { return (a.tr || '').localeCompare(b.tr || '') || (a.tier || 0) - (b.tier || 0); }); }
  function trLbl(e, iv) { try { return X.tr && iv.tr ? X.tr.label(e, iv.tr) : '-'; } catch (x) { return '-'; } }
  function tierLbl(iv) { return iv.tier ? t(iv.tier === 1 ? 'rvTier1' : 'rvTier2') : L(iv.title); }
  function penCard(e, ro, gap) {   // gap: bottom margin (enterprise page)
    var pad = ro ? ' style="padding-right:16px"' : '';
    var rows = pens(e).map(function (iv) {
      var act = '', sub = '';
      // 03/12 DEC-354: no Waive button (the Maker requests, Checker then Approver decide in the Waive requests tab); a row with an open request opens it
      var W = window.__rcmsWr;
      if (W && iv.wr && iv.status === 'PENDING' && iv.wr.st === (S.role === 'approver' ? 'CHECKED' : 'REQUESTED') && !S.ro) act = '<button class="btn ghost sm" data-wropen="' + iv.id + '">' + t('ppvReview') + '</button>';
      if (W) sub = W.sub(iv);
      if (!sub && iv.status === 'WAIVED' && iv.waivedBy) sub = '<div class="hint" style="margin-top:4px;white-space:normal">' + t('pwBy').replace('{who}', t(iv.waivedBy === 'approver' ? 'pwApprover' : 'pwChecker')).replace('{why}', esc(iv.waiveReason || '')) + '</div>';
      return '<tr><td style="padding-left:16px" class="num">' + iv.id + '</td><td>' + tierLbl(iv) + '</td><td>' + esc(trLbl(e, iv)) + '</td>' +
        '<td class="r num">' + fmt(iv.amt) + '</td><td class="r"' + pad + '>' + (window.__rcmsWr ? window.__rcmsWr.pill(iv) : rvInvPill(iv)) + sub + '</td>' + (ro ? '' : '<td class="r pw-act" style="padding-right:16px">' + act + '</td>') + '</tr>';
    }).join('');
    if (!rows) return '';
    return '<div class="card pw-card" data-pwcard="1"' + (gap ? ' style="margin-bottom:16px"' : '') + '><div class="h"><h3>' + t('pwCard') + '</h3></div><div class="c" style="padding:12px 0 0">' +
      '<table><thead><tr><th style="padding-left:16px">' + t('pwInv') + '</th><th>' + t('pwTier') + '</th><th>' + t('pwTranche') + '</th><th class="r">' + t('pwAmt') + ' (LAK)</th><th class="r"' + pad + '>' + t('cStatus') + '</th>' +
      (ro ? '' : '<th class="r" style="padding-right:16px">' + t('pwAction') + '</th>') + '</tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="pw-foot">' + luSvg('info') + '<span>' + t('pwFeeNote') + '</span></div></div></div>';
  }
  window.__rcmsPw = { penCard: penCard, trLbl: trLbl, tierLbl: tierLbl };   // enterprise detail page (DEC-157), penalty-waive modals
  // V34b: separate Checker / Approver action sets; each button states the DB status it produces. 09/11: buttons only, right-aligned. Checker gate below the minimum: forward disabled.
  function decideCard(tk, below) {
    var isC = tk.stage === 'checker';
    var act = function (cls, attr, label, code, dis) {
      return '<div class="rv-act"><button class="btn ' + cls + '" ' + attr + '="1"' + (dis ? ' disabled aria-disabled="true" title="' + esc(t('ckBtnTip')) + '"' : ' title="' + esc(t('rvDb' + code)) + '"') + '>' + label + '</button></div>';
    };
    return '<div class="card decide rv-dec ' + (isC ? 'rv-dec-ck' : 'rv-dec-ap') + '"><div class="c"><div class="rv-acts">' +
      act('rv-ret', 'data-openback', t('sendBack'), 'RETURNED') + act('danger', 'data-rvreject', t('rvRejectBtn'), 'REJECTED') +
      (isC ? act('', 'data-fwd', t('rvActVerify'), 'APPROVED', below) : act('', 'data-sign', t('rvActApprove'), 'COMPLETED')) + '</div></div></div>';
  }

  /* 01/12 DEC-323 (+ DEC-177): one person cannot act on two steps of the same request. Actors are already recorded: tk.by + tk.ch 'counter' = the Maker who submitted / resubmitted (a live submit's trail label is the channel text, not "Maker"; seeds say "<name> (Maker)"),
     trail "<name> (Checker)" at Forward and at Reject request, so nothing new is recorded. X.selfActed(tk) = the earlier step the signed-in person did on this request: 'maker' (Checker or Approver page),
     'checker' (Approver page, also the confirm of a Reject the same person requested) or ''. Single-role accounts never match. The page is then view only (no claim bar, no decide card) + info banner. */
  function selfActed(tk) {
    if (!tk || S.ro || (S.role !== 'checker' && S.role !== 'approver') || !X.multiAcct || !X.multiAcct()) return '';   // only a multi-role account (shell/accounts.js) can have done another step; a single-role account is never blocked, whatever name a seed or picker state put in tk.by
    var me = who().n, did = function (role) {
      return (tk.trail || []).some(function (q) { var w = String(q.who || ''); return w.slice(-(role.length + 3)) === ' (' + role + ')' && w.slice(0, -(role.length + 3)) === me; });
    };
    return did('Maker') || (tk.ch === 'counter' && tk.by === me) ? 'maker' : S.role === 'approver' && did('Checker') ? 'checker' : '';
  }
  X.selfActed = selfActed;
  Object.assign(D.en, { saMakerT: 'You submitted this request as Maker, so you cannot review or approve it.', saCheckerT: 'You reviewed this request as Checker, so you cannot approve it.', saSub: 'One person cannot act on two steps of the same request.' });
  Object.assign(D.lo, { saMakerT: 'ທ່ານໄດ້ຍື່ນຄຳຂໍນີ້ໃນຖານະ Maker ຈຶ່ງບໍ່ສາມາດກວດສອບ ຫຼື ອະນຸມັດຄຳຂໍນີ້ໄດ້.', saCheckerT: 'ທ່ານໄດ້ກວດສອບຄຳຂໍນີ້ໃນຖານະ Checker ຈຶ່ງບໍ່ສາມາດອະນຸມັດໄດ້.', saSub: 'ຜູ້ດຽວບໍ່ສາມາດດຳເນີນການສອງຂັ້ນຕອນຂອງຄຳຂໍດຽວກັນໄດ້.' });
  X.selfBanner = function (kind) {
    return kind ? '<div class="rv-banner info" data-rvstate="selfacted" role="status"><span class="ni">' + luSvg('info') + '</span><div class="nt"><b class="rv-bh1">' + t(kind === 'maker' ? 'saMakerT' : 'saCheckerT') + '</b><div class="rv-bsub">' + t('saSub') + '</div></div></div>' : '';
  };

  vTask = function () {
    var tk = S.tasks[S.taskI];
    if (!tk) return vQueue();
    var blk = selfActed(tk);
    var e = tk.ent, staff = S.role === 'checker' || S.role === 'approver', g = X.ckTask.gate(tk), pays = taskPays(tk);
    var ent = (S.ents || []).filter(function (q) { return q.id === e.id; })[0] || e;
    var top = (tk.stage === 'approve' && tk.rvRejPending ? X.apTask.rejBanner(tk) : '') + stepper({ appr: needsAppraisal(pays), at: taskAt(tk) }) + X.ckTask.cancelNote(tk);
    var roView = (S.taskRo === S.taskI && tk.stage === 'checker') || !!blk;   // 25/11 DEC-308: Checker row click = view only (no decide card, no waive buttons)
    var decide = tk.stage === 'approve' && (tk.rvRejPending || S.role === 'approver') ? (blk ? '' : X.apTask.decide(tk)) : S.ro || roView ? '' : decideCard(tk, g && g.below);   // DEC-141: the viewer gets no buttons
    var inner = X.selfBanner(blk) + (tk.stage === 'approve' && !blk ? X.apTask.claimBar(tk) : '') + top + '<div class="vstack rv-task-stack">' + trBanner(tk) + realRegCard(entBrief(e)) + X.capBlock(ent) +
      X.ckTask.alert(g) + (staff ? overInfo(tk) || '' : '') + caseCard(tk, g && g.below) + petCard(tk) +
      '<div class="card"><div class="h"><h3>' + t('dcSec2') + '</h3></div><div class="c" style="padding-top:16px">' + X.payGroups(pays, payCardView) + '</div></div>' +
      X.histCard(e, { ref: tk.ref, pays: pays, by: tk.by, at: tk.trail && tk.trail[0] && tk.trail[0].at, counter: false, st: tk.stage === 'approve' ? 'approved' : 'pending', tk: tk }) +   // DEC-299: per-request History (collapsed)
      (staff ? penCard(e, S.role === 'approver' || roView) : '') + decide + '</div>';
    return shell(tk.ref, [tk.stage === 'checker' ? t('ckTitle') : t('apTitle'), S.ro ? S.saFrom || 'saApprover' : 'dash'], inner);   // 25/11 DEC-310: Super Admin goes back to the workspace the row came from
  };
})();

// ==== from patches/review-2026-11-08-zz-cert-modal.js ====
/* Shared patch (both designs): 09/11 ONE "approved" modal after the Approver approves (replaces upstream 'done' modal's kv rows + View dashboard / View certificate buttons).
   Top: check icon, "Approved", enterprise name, "Status changed to <status>" (as upstream). Then, only when the approval made the enterprise COMPLETED, the capital deposit
   certificate details (the same 8 rows as the certinfo modal, built by rvCertRows) and Download PDF (placeholder PDF). Then one muted line (notifSent + apiSent).
   Buttons: COMPLETED -> Download PDF (primary) + Close (ghost); any other status (e.g. Partially Paid) -> Close (primary) only. Close stays on the Approver dashboard.
   Since DEC-254 (24/11) this modal shows after the Approver SIGNS (Approve -> certificate preview -> OTP, shared/approver-signing.js opens it), so its approve() wrapper
   and the old 'certinfo' modal (no flow opened it) were removed 23/11.
   Uses rvMockPdf / rvSaveBlob from review-2026-11-08-zz-file-open.js (function declarations in the same closure).
   @vars: D, S
   @patches: vModal
*/
Object.assign(D.en, {
  ciNo: 'Certificate no.', ciAmt: 'Amount approved (LAK)', ciAt: 'Approved at', ciBy: 'Approved by'
});
Object.assign(D.lo, {
  ciNo: 'ເລກທີ່ໃບຢັ້ງຢືນ', ciAmt: 'ຈຳນວນເງິນທີ່ອະນຸມັດ (ກີບ)', ciAt: 'ອະນຸມັດເມື່ອ', ciBy: 'ອະນຸມັດໂດຍ'
});
function rvCertName(c) { return 'capital-certificate-' + String(c.ref || 'CAP').replace(/[^A-Za-z0-9-]/g, '') + '.pdf'; }
function rvCertRows(c) {   // + the 16/11 moic wrap (DEC-134 TIN value, DEC-138 stored certificate no. and tranche row)
  var row = function (k, v) { return '<div><span class="k">' + k + '</span><span class="v">' + v + '</span></div>'; };
  return '<div class="kv" style="text-align:left">' +
    row(t('ciNo'), '<span class="num">' + (c.no && c.ref ? c.no : esc(String(c.ref || '').replace(/^CAP-/, 'CERT-'))) + '</span>') +
    (c.tr ? row(t('mxTranche'), esc(c.tr)) : '') +
    row(t('cEnt'), esc(c.ent || '-')) +
    row(t('regNo'), '<span class="num">' + esc(window.__rcmsRv.tinOf(c.reg || '') || '-') + '</span>') +
    row(t('cCapNo'), '<span class="num">' + esc(c.ref || '-') + '</span>') +
    row(t('cCapType'), modeLbl(c.mode)) +
    row(t('ciAmt'), '<span class="num">' + fmt(c.amt) + '</span>') +
    row(t('ciAt'), '<span class="num">' + esc(c.at || '-') + '</span>') +
    row(t('ciBy'), esc(c.by || '-')) + '</div>';
}
var _vModalCi = vModal;
vModal = function () {
  var m = S.modal;
  if (m && m.type === 'done' && m.cert) {
    var c = m.cert, full = !!m.complete;
    return '<div class="veil" id="veil"><div class="modal" style="text-align:center">' +
      '<div style="width:54px;height:54px;border-radius:50%;background:var(--okbg);color:var(--ok);font-size:25px;display:flex;align-items:center;justify-content:center;margin:0 auto 15px">\u2713</div>' +
      '<h3>' + t('doneT') + '</h3><p>' + m.name + '<br>' + t('statusTo') + ' ' + m.status + '</p>' +
      (full ? '<div style="text-align:left;margin:16px 0 4px"><div style="font-weight:600;font-size:13px;margin-bottom:8px">' + t('certIssued') + '</div>' + rvCertRows(c) + '</div>' : '') +
      '<div class="hint" style="margin:' + (full ? '12px' : '4px') + ' 0 16px;color:var(--muted);font-size:12px">' + t('notifSent') + ' \u00b7 ' + t('apiSent') + '</div>' +
      (full ? '<div class="mx-signed">' + luSvg('signature') + '<div><b>' + t('mxSignedMark') + '</b><span>' + t('mxSignedBy') + ' ' + esc(c.by || '') + ' · <span class="num">' + esc(c.at || '') + '</span></span></div>' +
        '<button type="button" class="btn sm ghost" data-mxcertview="done">' + luSvg('eye') + t('mxCView') + '</button></div>' : '') +   // DEC-136 signed & stamped mark + viewer (was added by the moic-1611 vModal wrap)
      '<div class="acts">' + (full ? '<button class="btn" style="flex:1" data-certpdf="1">' + t('dlPdf') + '</button><button class="btn ghost" data-close>' + t('close') + '</button>'
        : '<button class="btn" style="flex:1" data-close>' + t('close') + '</button>') + '</div></div></div>';
  }
  return _vModalCi();
};

// ==== from patches/review-2026-11-09-valgroup.js ====
/* Shared patch (both designs): 09/11 valuation jobs of a capital request.
   1) Return (Checker / Approver) and Reject clear ALL valuation jobs of the request at once. (The valuation firm's own Return only flags that one asset: review-2026-11-08-z-capital-flow.js.)
   2) The upstream toast "Awaiting acceptance by the Checker" (jobSubmittedS) is dropped for jobs created from a declaration (no Checker-accept step any more).
   @vars: S
   @patches: bind, toast
*/
(function () {
  'use strict';
  function clearJobs(ref) { if (ref) S.valjobs = S.valjobs.filter(function (j) { return j.rvTaskRef !== ref; }); }

  var _bind = bind;
  bind = function () {
    _bind();
    var all = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
    all('[data-certpdf]').forEach(function (b) {   // cert modal (above): Download PDF
      b.onclick = function () { var name = rvCertName((S.modal && S.modal.cert) || {}); rvSaveBlob(rvMockPdf(name), name); };
    });
    all('[data-submitjob]').forEach(function (b) {   // no "awaiting acceptance by the Checker" toast for jobs from a declaration
      var old = b.onclick;
      b.onclick = function (ev) {
        var j = S.valjobs[Number(b.dataset.submitjob)];
        if (!j || !j.rvTaskRef) return old && old.call(b, ev);
        var cur = toast;
        toast = function (a, b) { if (a === t('jobSubmitted') && b === t('jobSubmittedS')) return; return cur.apply(this, arguments); };   // same title as rvJobDone, so match the subtitle too
        try { return old && old.call(b, ev); } finally { toast = cur; }
      };
    });
    all('[data-back]').forEach(function (b) {   // Checker / Approver Return: every job of the request goes at once
      var prev = b.onclick;
      b.onclick = function (ev) {
        var x = S.tasks[S.taskI], res = prev && prev.call(b, ev);
        if (x && S.tasks.indexOf(x) < 0) { clearJobs(x.ref); }
        return res;
      };
    });
    all('[data-rvrejok]').forEach(function (b) {   // Reject leaves the same stale jobs otherwise
      var prev = b.onclick;
      b.onclick = function (ev) {
        var x = S.tasks[S.taskI], res = prev && prev.call(b, ev);
        if (x && S.tasks.indexOf(x) < 0) { clearJobs(x.ref); }
        return res;
      };
    });
  };
})();

// ==== from patches/zzzzzzzz-checker-gate-2026-11-11.js (part A: value labels; the Checker gate itself is in screens/checker-task-review.js) ====
/* 11/11 (meeting with พี่ทีม / พี่หยก): asset estimated-price field = "Est. value (LAK)" (labour value + cash amount stay "Value (LAK)"); where the appraised value shows
   (read-only item card of an appraised asset, valuation-firm result input) = "Appraised value (LAK)"; valuation-firm job page "Declared value" -> "Est. value (LAK)".
   @vars: D, ASSET_FIELDS
*/
(function () {
  'use strict';
  /* =================== text =================== */
  Object.assign(D.en, {
    valDeclared: 'Est. value', valPrice: 'Appraised value (LAK)',
    ckApprLbl: 'Appraised value (LAK)', ckEstShort: 'Est. value'
  });
  Object.assign(D.lo, {
    valDeclared: 'ມູນຄ່າປະມານ', valPrice: 'ມູນຄ່າປະເມີນ (ກີບ)',
    ckApprLbl: 'ມູນຄ່າປະເມີນ (ກີບ)', ckEstShort: 'ມູນຄ່າປະມານ'
  });

  /* =================== A1: asset estimated-price field label (owner / maker form + read-only card both read ASSET_FIELDS) =================== */
  Object.keys(ASSET_FIELDS).forEach(function (g) {
    ASSET_FIELDS[g].forEach(function (f) {
      if (f[0] === 'landEstimatedPrice' || f[0] === 'estimatedPrice' || f[0] === 'totalPrice') f[1] = { lo: 'ມູນຄ່າປະມານ (ກີບ)', en: 'Est. value (LAK)' };
    });
  });
})();

// ==== from patches/zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz-d2-play-state-2026-11-20.js (part; dup helpers: X, taskOf, EV_ST, isEvent, clone, instIdx, DEF_APPROVED) ====
/* Shared patch (20/11 D2): history events made during play carry the ref of the request they act on, so rvPayRows (review-2026-11-06.js) pairs
   Verified / Approved / Return / Reject rows to the right pay row (a split-tranche bundle has several open requests at once). Sorts last.
   - approve(i) (one definition below): the history row it adds gets tk.ref and rvDone = true.
   - Inline Checker handlers ([data-fwd] forward, [data-back] return) cannot be reassigned: a capture-phase click listener snapshots the acted task (S.tasks[S.taskI]) and
     hist.length before the handlers run; a bubble-phase pass plus a setTimeout(0) pass stamp ref on the event rows added since (no money, no ref yet).
   - C2: ONE instalment number per request (h.rvInstNo / tk.rvInstNo), fixed at submit (X.postSubmit, shared/declare-form.js) and at seed end (seedApproved) by X.assignInstNo.
   - C6/C10: e.insts follows the acted request (approve / Return / Reject touch only that request's instalment card, upstream always wrote insts[1]).
   - C12 / B5 / C13: list pills (Maker "mkPend", Owner list) for reject-pending and held-at-tranche requests; Approver queue wording is "review", not "sign".
   @vars: S, D
   @patches: approve
*/
(function () {
  var X = window.__rcmsRv = window.__rcmsRv || {};
  var EV_ST = { complete: 1, returned: 1, rejected: 1, rejectpending: 1, rejectcancel: 1 };
  function isEvent(h) { return !!h && !h.ref && !h.m && !(Number(h.v) > 0) && h.u !== 'System' && !h.rvInc && EV_ST[h.st] === 1; }
  function taskOf(ref) { return ref ? S.tasks.filter(function (q) { return q.ref === ref; })[0] : null; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ---------- C2: instalment number, once per request ---------- */
  // no = number kept on the row / its earlier rows (resubmit) / the task, else 1 + earlier INSTALLMENT requests of the same tranche that are not RETURNED / REJECTED
  X.assignInstNo = function (e) {
    if (!e || !X.payRows) return;
    var rows = X.payRows(e);
    rows.forEach(function (r, ri) {
      var h = r.h, tk = taskOf(r.ref);
      if (r.pt !== 'INSTALLMENT') return;
      if (!h.rvInstNo) {
        var no = 0;
        (e.hist || []).forEach(function (q) { if (q && q.ref && q.ref === r.ref && q.rvInstNo && !no) no = q.rvInstNo; });
        if (!no && tk && tk.rvInstNo) no = tk.rvInstNo;
        if (!no) {
          var trK = h.tr || (tk && tk.tr) || '', n = 0;
          for (var k = 0; k < ri; k++) {
            var o = rows[k];
            if (o.pt === 'INSTALLMENT' && o.st !== 'returned' && o.st !== 'rejected' && (o.h.tr || (taskOf(o.ref) || {}).tr || '') === trK) n++;
          }
          no = n + 1;
        }
        h.rvInstNo = no;
      }
      if (tk && !tk.rvInstNo) tk.rvInstNo = h.rvInstNo;
    });
  };
  // (the instalment-card snapshot around a submit is part of X.preSubmit / X.postSubmit in shared/declare-form.js since 23/11)

  /* ---------- C6/C10: e.insts follows the acted request ---------- */
  function instIdx(tk, insts) {   // which instalment card the request is: its number, else the card in review, else the first unpaid one
    if (!insts || !tk) return -1;
    var k;
    if (tk.rvInstNo && tk.rvInstNo - 1 < insts.length) return tk.rvInstNo - 1;
    for (k = 0; k < insts.length; k++) if (insts[k].state === 'review') return k;
    for (k = 0; k < insts.length; k++) if (insts[k].state !== 'paid' && insts[k].amt > 0) return k;
    return -1;
  }
  var DEF_APPROVED = { lo: 'ອະນຸມັດໂດຍ ຫົວໜ້າພະແນກ 04/08/2026', en: 'Approved by the division head on 04/08/2026' };

  /* ---------- approve(i): ONE definition (23/11 stage B3) ---------- */
  /* replaces base approve (upstream) + wraps from: review-2026-11-06.js (ONETIME: one paid card), capital-increase (status in the increase cycle), tranches (the request
     pays its own tranche; OVERDUE per tranche), review-2026-11-08-zz-cert-modal.js + zzzzzzzzzzzz-moic-1611 (done modal with a per-tranche certificate: superseded by
     DEC-202), zzzzzzzzzzzzzzzzzzz-approve-sign-split (DEC-202), this d2 patch (ref / rvDone, instalment card of the acted request) and d3-part2 (the toast names the
     status the pages show). State changes run in the order the old wrappers ran them. */
  approve = function (i) {
    var x = S.tasks[i];
    if (!x) return;
    var e = x.ent, ref = x.ref, me = who().n;
    var one = (x.ptype || (e.paid === 0 && x.amt >= e.cap ? 'ONETIME' : 'INSTALLMENT')) === 'ONETIME';
    var chg = e.capChg && e.capChg.length ? e.capChg[e.capChg.length - 1] : null, was = e.status;   // 09/11 increase capital
    var n = e.hist ? e.hist.length : 0, insts0 = e.insts, snap = insts0 ? clone(insts0) : null, idx = instIdx(x, snap);
    // upstream: paid, status, instalment 2, history row, notification; the request leaves the queue.
    // DEC-254 (24/11): Approve and Sign are one step; the Approver's sign flow (shared/approver-signing.js) calls approve(i) after the OTP and then opens the done modal with the signed certificate
    e.paid += x.amt;
    e.status = e.paid >= e.cap ? 'COMPLETED' : 'PARTIAL';
    if (e.insts[1]) { e.insts[1].state = 'paid'; e.insts[1].meta = { lo: 'ອະນຸມັດໂດຍ ຫົວໜ້າພະແນກ 04/08/2026', en: 'Approved by the division head on 04/08/2026' }; }
    e.hist.push({ d: '04/08/2026', a: { lo: 'ອະນຸມັດ', en: 'Approved' }, m: '', v: 0, u: me, f: '1', ch: '', st: 'complete' });
    S.notif.unshift({ t: { lo: 'ທຶນຈົດທະບຽນຄົບຖ້ວນແລ້ວ', en: 'Registered capital fully paid' }, s: { lo: 'ອະນຸມັດແລ້ວ', en: 'Approved' }, x: '10:12', c: 'var(--ok)' });
    S.tasks.splice(i, 1);
    S.sel = e.id; S.view = 'dash';
    if (one) {   // V34: a ONETIME request collapses the instalments into one paid card (no instalment 2)
      delete e.rvInstsBak;
      e.insts = [{ no: 1, amt: e.cap, state: 'paid', meta: { lo: 'ຊຳລະຄັ້ງດຽວເຕັມຈຳນວນ · ອະນຸມັດໂດຍ ຫົວໜ້າພະແນກ 04/08/2026 · ລົງລາຍເຊັນດິຈິຕອນແລ້ວ',
        en: 'Paid in full in one payment · approved by the division head on 04/08/2026 · digitally signed' } }];
    }
    if (chg) {   // 09/11 increase capital: status in the increase cycle; instalment 1 = paid so far, 2 = the rest of the increase
      var st = e.paid >= e.cap ? 'COMPLETED' : was === 'INCREASE_PENDING' ? (e.paid <= chg.from ? 'INCREASE_PENDING' : 'PARTIAL') : e.status;
      e.status = st;
      delete e.rvInstsBak;
      e.insts = [{ no: 1, amt: e.paid, state: 'paid', meta: { lo: 'ຊຳລະທຶນຢືນຢັນແລ້ວ · ອະນຸມັດໂດຍ ຫົວໜ້າພະແນກ · ລົງລາຍເຊັນດິຈິຕອນແລ້ວ', en: 'Approved by the division head · digitally signed' } },
        e.paid < e.cap ? { no: 2, amt: e.cap - e.paid, state: 'due', meta: { lo: D.lo.incInstMeta, en: D.en.incInstMeta } } : { no: 2, amt: 0, state: 'na', meta: { lo: '', en: '' } }];
    }
    if (x.tr && x.amt > 0) { e.trPay = e.trPay || {}; e.trPay[x.tr] = (e.trPay[x.tr] || 0) + x.amt; }   // 10/11: an approved request pays its own tranche
    if (X.tr.raw(e).length > 1) X.tr.syncStatus(e);   // the enterprise status follows the tranches (OVERDUE)
    if (ref) {   // 20/11 D2: the row pairs with its request; e.insts follows the acted request (upstream always wrote insts[1])
      var h = e.hist[n];
      if (isEvent(h)) { h.ref = ref; h.rvDone = true; }
      if (snap && e.insts === insts0 && insts0.length === snap.length && idx >= 0) {
        var up1 = snap.length > 1 && snap[1].state !== 'paid' && insts0[1].state === 'paid' ? insts0[1].meta : null;
        insts0.forEach(function (c, j) { if (j !== idx && JSON.stringify(c) !== JSON.stringify(snap[j])) insts0[j] = snap[j]; });
        if (insts0[idx].state !== 'paid') { insts0[idx].state = 'paid'; insts0[idx].meta = up1 || DEF_APPROVED; }
      }
      if (e.insts && e.paid >= e.cap) e.insts.forEach(function (c) { if (c.amt > 0 && c.state !== 'paid') { c.state = 'paid'; c.meta = DEF_APPROVED; } });
    }
    S.modal = null;
    render(); toast(t('apvDone'), t('statusTo') + ' ' + stName(e.status), true);
  };

  /* ---------- Checker forward / Return / Reject (inline handlers): ref + insts ---------- */
  var snap = null;
  function stamp() {
    if (!snap) return;
    var h = snap.e.hist || [], ended = false;
    for (var k = snap.n; k < h.length; k++) if (isEvent(h[k])) { h[k].ref = snap.ref; if (h[k].st === 'returned' || h[k].st === 'rejected') ended = true; }
    if (ended && !snap.fixed && snap.insts && snap.e.insts === snap.insts0 && snap.insts0.length === snap.insts.length && snap.insts.length > 1) {
      snap.fixed = true;
      var idx = instIdx(snap.tk, snap.insts);
      if (idx >= 0 && idx !== 1) {   // upstream sent insts[1] back to 'due': put it as it was, and send the acted request's card instead
        var ins = snap.insts0, up1 = JSON.stringify(ins[1]) !== JSON.stringify(snap.insts[1]) ? ins[1] : null;
        ins.forEach(function (c, j) { if (j !== idx && JSON.stringify(c) !== JSON.stringify(snap.insts[j])) ins[j] = snap.insts[j]; });
        if (up1 && ins[idx].state !== 'paid') { ins[idx].state = up1.state; ins[idx].meta = up1.meta; }
      }
    }
  }
  document.addEventListener('click', function () {
    var tk = S && S.view === 'task' ? S.tasks[S.taskI] : null;
    snap = tk && tk.ent && tk.ref ? { e: tk.ent, n: (tk.ent.hist || []).length, ref: tk.ref, tk: { ptype: tk.ptype, rvInstNo: tk.rvInstNo }, insts0: tk.ent.insts, insts: tk.ent.insts ? clone(tk.ent.insts) : null } : null;
    if (!snap) return;
    var mine = snap;
    setTimeout(function () { var keep = snap; snap = mine; stamp(); snap = keep === mine ? null : keep; }, 0);
  }, true);
  document.addEventListener('click', stamp, false);   // after the target's inline handler (when it did not stop the event)

  /* ---------- C13: the Approver queue is for review; Approve opens the certificate preview and signs in the same step (DEC-254) ---------- */
  D.en.apSign = 'Review'; D.lo.apSign = 'ກວດສອບ';
  D.en.nxAp = 'items waiting for your approval'; D.lo.nxAp = 'ລາຍການລໍໃຫ້ທ່ານອະນຸມັດ';
  D.en.nxStartAp = 'Start review'; D.lo.nxStartAp = 'ເລີ່ມກວດສອບ';
  D.lo.apQueue = 'ຄິວລໍອະນຸມັດ';
  D.en.mxConfirmRej = 'Confirm reject'; D.lo.mxConfirmRej = 'ຢືນຢັນການປະຕິເສດ';
})();

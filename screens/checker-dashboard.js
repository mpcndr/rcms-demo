/* screens/checker-dashboard.js - code of screen checker-dashboard: vCheckerDash, ONE definition (23/11 stage B3). Screen states: screens/checker-dashboard.states.js.
   replaces base vCheckerDash (upstream) + wraps from: review-2026-11-06.js (A15 reason ellipsis: only the removed "Returned by me" list had it), review-2026-11-08-zz-capital-no.js,
   review-2026-11-08-zz-capital-type-head.js, review-2026-11-08-zz-ck-list.js (no Time column, no "hot" card), review-2026-11-08-zz-no-high-value.js, d3-part2 (no "Returned by me").
   23/11 stage B6: the columns and pills that listCard wraps used to add by post-processing are in the rows here: queue = oldest first + "Submitted" age column (DEC-143,
   window.__rcmsRv.queueByAge / queueAgeCell from shared/staff-dashboards.js), "Pending reject" pill and "Appraised Completed" pill (DEC-050, d3-part2 B17);
   23/11 DEC-283: one page, in-page tabs (S.dashTab) like the Maker workspace: queue = To verify, penproofs = Penalty proofs (card of screens/penalty-proofs.js), certslips = Certificate fee slips (17/12 DEC-377, screens/cert-slips.js), atAp = Forwarded - pending approval (grey count).
   25/11 DEC-308: To verify - the Review button asks first (modal 'Start reviewing this request?', reserved 15 min, other Checkers do not see it) then opens the editable review page; a row click opens the review page view-only (S.taskRo); no count badge on the Forwarded card title.
   01/12 DEC-336 / DEC-337: the table has no Action column and no Review button, and no "Submit by" filter; a row click opens the read-only review page, which carries a text button "Review" (checker-task-review.js)
   -> the claim modal below (S.modal ckClaim, idx = the task) -> Start reviewing = S.taskRo = null (the page becomes decidable); Cancel stays read-only. Forwarded rows stay view-only.
   "Forwarded - pending approval" = Status column (DEC-133: Pending reject / Pending approval) with "Waiting for full tranche" (DEC-227, window.__rcmsRv.apbWait from screens/approver-bundle.js). */
Object.assign(D.en, { ckTabVerify: 'To verify', ckTabFwd: 'Forwarded - pending approval', ckColAction: 'Action' });
Object.assign(D.lo, { ckTabVerify: 'ລໍຖ້າກວດສອບ', ckTabFwd: 'ສົ່ງຕໍ່ແລ້ວ - ລໍຖ້າອະນຸມັດ', ckColAction: 'ການດຳເນີນການ' });   // 23/11 DEC-283; 25/11: ckColAction = queue Action column header
vCheckerDash = function () {
  var X = window.__rcmsRv;
  S.taskRo = null;   // 25/11 DEC-308: a stale view-only flag never leaks into the next review page
  if (['queue', 'penproofs', 'certslips', 'waivereq', 'atAp'].indexOf(S.dashTab) < 0) S.dashTab = 'queue';   // 17/12 DEC-377: + Certificate fee slips   // 03/12 DEC-354: + Waive requests tab   // 20/11 d3-part2: no "Returned by me"; 23/11 DEC-283: three tabs, default To verify
  var me = who().n, myQ = [], atAp = [];
  S.tasks.forEach(function (x, i) { if (x.stage === 'checker') myQ.push([x, i]); else if (x.stage === 'approve') atAp.push([x, i]); });
  // 08/11: no "High value" pill, 09/11: no "Assets" pill (the Capital type column says it); the unpaid-penalty pill stays
  function flags(x) { return S.invs.some(function (iv) { return iv.ent === x.ent.id && iv.kind === 'penalty' && iv.status === 'PENDING'; }) ? ' <span class="pill p-bad">' + t('penaltyAmt') + '</span>' : ''; }
  var modeOpts = [['cash', t('modeCash')], ['asset', t('modeAsset')], ['labour', t('modeLabour')]];
  // 09/11: capital ref = "Capital no." (DEC-195), the Channel column lists capital types = "Capital type"
  var taskFields = [['ref', t('cCapNo')], ['ent', t('cEnt')], ['reg', t('regNo')], ['mode', t('cCapType'), modeOpts, '', modeMatch(function (p) { return p[0].mode; })]];   // 01/12 DEC-336: no "Submit by" filter (the Submit by column stays)
  function taskVals(p) { var x = p[0]; return { ref: x.ref, ent: x.ent.name + ' ' + (x.ent.nameEn || ''), reg: x.ent.id, mode: x.mode, by: x.by }; }
  var card;
  if (S.dashTab === 'penproofs') {
    card = X.ppvCard();
  } else if (S.dashTab === 'certslips') {   // 17/12 DEC-377 (screens/cert-slips.js)
    card = X.csCard();
  } else if (S.dashTab === 'waivereq') {   // 03/12 DEC-354 (shared/waive-request.js)
    card = window.__rcmsWr.card('checker');
  } else if (S.dashTab === 'atAp') {   // 09/11: no stage-pill column (listCard adds the Status column, DEC-133)
    var waitPill = '<span class="pill p-proof" title="' + esc(t('ckWaitTrTip')) + '">' + t('ckWaitTr') + '</span>';
    card = listCard({ key: 'ckAtAp', title: t('ckAtApprover'), empty: t('ckNoApprover'), all: atAp, fields: taskFields, vals: taskVals,
      heads: [[t('cCapNo')], [t('cEnt')], [t('regNo')], [t('cCapType')], [t('cAmt'), 1], [t('cStatus')], [t('cBy')]],
      row: function (p) {
        var x = p[0], id = x.ent.id, wait = X.apbWait(x.ref);
        var rj = S.tasks.some(function (q) { return q.ent.id === id && q.stage === 'approve' && q.rvRejPending; });
        return '<tr data-open="' + id + '"><td style="padding-left:16px" class="num">' + x.ref + '</td>' +
          '<td><span class="co">' + x.ent.name + '</span></td><td class="num">' + id + '</td>' +
          '<td>' + modeLbl(x.mode) + '</td><td class="r num">' + fmt(x.amt) + '</td>' +
          '<td>' + (rj ? X.rejPendPill() : wait ? waitPill : '<span class="pill p-idle">' + t('ckMAtAp') + '</span>') + '</td>' +
          '<td style="padding-right:16px">' + x.by + '</td>' + (rj && wait ? '<td>' + waitPill + '</td>' : '') + '</tr>';
      } });
    card = card.replace(/(<h3>[^<]*<\/h3>)<span class="cnt"[^>]*>[^<]*<\/span>/, '$1');   // 25/11 DEC-308: no count badge next to the title (the tab pill shows it)
  } else {   // 09/11: plain card (no "hot" highlight), no Time column
    var appraised = function (x) { var jobs = S.valjobs.filter(function (j) { return j.rvTaskRef === x.ref; }); return jobs.length && jobs.every(function (j) { return j.status === 'accepted'; }); };
    // key ckQueueAge: own pager / filter state, out of the newest-first sort table of listCard
    card = listCard({ key: 'ckQueueAge', title: t('ckQueue'), empty: t('ckNoQueue'), all: X.queueByAge(myQ), fields: taskFields, vals: taskVals,
      heads: [[t('cCapNo')], [t('cEnt')], [t('regNo')], [t('cCapType')], [t('cAmt'), 1], [t('mxSubmitted')], [t('cBy')]],
      row: function (p) {
        var x = p[0];
        return '<tr data-task="' + p[1] + '"><td style="padding-left:16px" class="num">' + x.ref + '</td>' +
          '<td><span class="co">' + x.ent.name + '</span>' + (x.rvRejPending ? ' ' + X.rejPendPill() : '') +
          (appraised(x) ? ' <span class="pill p-ok">' + t('rvLblAPPRAISAL_COMPLETED') + '</span>' : '') + flags(x) + '</td><td class="num">' + x.ent.id + '</td>' +
          '<td>' + modeLbl(x.mode) + '</td><td class="r num">' + fmt(x.amt) + '</td>' + X.queueAgeCell(x) +
          '<td style="padding-right:16px">' + x.by + '</td></tr>';   // 01/12 DEC-336: no Action column / Review button in the table; Review lives on the read-only review page
      } });
    card = card.replace(/(<h3>[^<]*<\/h3>)<span class="cnt"[^>]*>[^<]*<\/span>/, '$1');   // 25/11: no count badge next to the title (the pager shows the total)
  }
  var tabBar = '<div class="ftabs">' + [['queue', t('ckTabVerify'), myQ.length], ['penproofs', t('ppvMenu'), X.ppvPending()], ['certslips', t('csMenu'), X.csPending()], ['waivereq', t('wrMenu'), window.__rcmsWr.pending('checker')], ['atAp', t('ckTabFwd'), atAp.length, 1]].map(function (tb) {   // same pill tab strip as the Maker workspace
    return '<div class="ft' + (S.dashTab === tb[0] ? ' on' : '') + '" data-subtab="dash:' + tb[0] + '">' + tb[1] + ' <b class="num"' + (tb[3] ? ' style="color:var(--muted)"' : '') + '>' + tb[2] + '</b></div>';
  }).join('') + '</div>';
  return shell(t('ckTitle'), '', '<div class="toolbar">' + tabBar + '</div>' + card, '', t('mkGreeting') + ' <b>' + me + '</b>');
};

// 25/11 DEC-308: Review reserves the request for 15 minutes (BE claim with timeout; other Checkers no longer see it), so a confirm modal comes first (same pattern as the Maker Fix, DEC-306).
// "Start reviewing" opens the editable review page; a row click opens it view-only (S.taskRo = row index, read by vTask in shared/task-review.js).
Object.assign(D.en, { ckClTitle: 'Start reviewing this request?', ckClMsg: '{item} will be reserved for you for {min} minutes. Other Checkers will not see it in their lists until you decide, cancel or the time runs out.', ckClOk: 'Start reviewing' });
Object.assign(D.lo, { ckClTitle: 'ເລີ່ມກວດສອບຄຳຂໍນີ້ບໍ?', ckClMsg: '{item} ຈະຖືກຈອງໄວ້ໃຫ້ທ່ານ {min} ນາທີ. Checker ຄົນອື່ນຈະບໍ່ເຫັນລາຍການນີ້ ຈົນກວ່າທ່ານຈະຕັດສິນ, ຍົກເລີກ ຫຼື ໝົດເວລາ.', ckClOk: 'ເລີ່ມກວດສອບ' });
(function () {
  var CK_CLAIM_MIN = 15;
  var _vModal = vModal;
  vModal = function () {
    var m = S.modal;
    if (!m || m.type !== 'ckClaim') return _vModal.apply(this, arguments);
    if (m.first && !m.name) {   // picker state: the first row of the To verify queue
      var q = window.__rcmsRv.queueByAge(S.tasks.map(function (x, i) { return [x, i]; }).filter(function (p) { return p[0].stage === 'checker'; }))[0];
      if (q) { m.idx = q[1]; m.name = q[0].ent.name; m.ref = q[0].ref; }
    }
    var item = '<b>' + (m.ref ? '<span class="num">' + esc(m.ref) + '</span> · ' : '') + esc(m.name || '') + '</b>';
    return '<div class="veil" id="veil"><div class="modal" style="max-width:460px"><h3>' + t('ckClTitle') + '</h3>' +
      '<p>' + t('ckClMsg').replace('{item}', item).replace('{min}', '<b class="num">' + CK_CLAIM_MIN + '</b>') + '</p>' +
      '<div class="acts"><button class="btn" data-ckclaimok="1">' + t('ckClOk') + '</button><button class="btn ghost" data-close>' + t('cancel') + '</button></div></div></div>';   // .acts is row-reverse: primary on the right
  };
  var _bind = bind;
  bind = function () {
    _bind.apply(this, arguments);
    var sa = S.ro && S.role === 'approver' && S.view === 'saChecker';   // 25/11 DEC-310: Super Admin sees this workspace view only: no Review / claim, a row click opens the review page view-only
    // 01/12 DEC-336: "Review" button of the read-only review page (To verify rows only) -> claim modal; Start reviewing makes the same page decidable, Cancel (data-close) leaves it read-only
    if (!S.ro && S.role === 'checker' && S.view === 'task') {
      document.querySelectorAll('[data-ckrvstart]').forEach(function (b) {
        b.onclick = function () {
          var tk = S.tasks[S.taskI];
          S.modal = { type: 'ckClaim', idx: S.taskI, name: tk ? tk.ent.name : '', ref: tk ? tk.ref : '', onTask: 1 }; render();
        };
      });
      document.querySelectorAll('[data-ckclaimok]').forEach(function (b) {
        b.onclick = function () { S.modal = null; S.taskRo = null; render(); };
      });
    }
    if (!sa && (S.view !== 'dash' || S.role !== 'checker')) return;
    if (S.dashTab !== 'queue') return;
    if (!sa) document.querySelectorAll('[data-ckclaimok]').forEach(function (b) {   // only the picker state (claim modal over the queue without a row) still opens the page from here
      b.onclick = function () {
        var m = S.modal, idx = m && m.idx;
        if (idx == null) { var f = document.querySelector('tr[data-task]'); idx = f ? +f.dataset.task : null; }   // picker state without idx
        S.modal = null;
        if (idx == null) { render(); return; }
        S.taskI = idx; S.taskRo = null; go('task');
      };
    });
    document.querySelectorAll('tr[data-task]').forEach(function (r) {   // replaces the shared row handler on this tab: row click = review page, view only
      r.style.cursor = 'pointer';
      r.onclick = function () { S.taskI = +r.dataset.task; S.taskRo = S.taskI; go('task'); };
    });
  };
})();

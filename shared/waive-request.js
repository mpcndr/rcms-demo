/* shared/waive-request.js - 03/12 DEC-354: penalty waive = Maker request + 2-step approval (replaces DEC-098 / DEC-157 / DEC-215: the Checker no longer waives alone).
   Spec: docs/decisions/2026-12-03-DEC-353-354-pay-plans-and-waive-request.md (from the team's "waive request flow" md).
   Flow: Maker [Waive] (same button and modal as the old Checker Waive: invoice summary, full amount, reason *, no document) on a Pending Payment penalty row
         -> iv.wr.st 'REQUESTED' (Checker queue) -> Checker Approve -> 'CHECKED' (Approver queue) -> Approver Approve -> 'APPROVED', invoice WAIVED.
         Checker or Approver Reject (reason *) -> 'REJECTED', goes straight back to the Maker (no Cancel reject step); the invoice stays Pending Payment,
         the Maker sees "Waive rejected by {role}: {reason}" and can ask the Owner to pay (Upload proof of payment, unchanged) or request again.
   The invoice status stays 'PENDING' while a request is open (locks / penalty counts unchanged, md Q1), only the pill of the staff cards changes:
   'Waive requested' / 'Waive checked'. The Owner sees Pending Payment only (md Q3). 1 request = 1 invoice, full amount only (Proposal).
   Record: iv.wr = { st, byName, at, reason, checker: { name, at, dec, note }, approver: { ... }, rejRole }; earlier rejected requests in iv.wrHist.
   Queues: tab "Waive requests" of the Checker workspace (wr.st REQUESTED) and of the Approver workspace (CHECKED), same look as Penalty proofs (fs-* table, Pending / Done chips).
   Review PAGE 'wrTask' like Pending approval (read-only + claim bar Review -> 'wrclaim' modal -> Decision card: Approve, optional Checker note / Reject) and reject modal 'wrreject' (reason *). Seed (lazy, first staff queue render): INV-2026-1223 REQUESTED, INV-2026-1225 CHECKED.
   Shared through window.__rcmsWr: pill(iv), sub(iv), makerAct(iv), card(role), pending(role), seed().
   @vars: S, D, LU, ACCTS
   @patches: vModal, bind
*/
(function () {
  'use strict';
  var TODAY = '04/08/2026', TIME = '11:20';
  var TX = {
    wrSteps: ['The request goes to the Checker, then the Approver.', 'ຄຳຂໍຈະສົ່ງໃຫ້ Checker ແລ້ວຕໍ່ດ້ວຍ Approver.'],
    wrSent: ['Waive request sent', 'ສົ່ງຄຳຂໍຍົກເວັ້ນແລ້ວ'], wrSentS: ['Waiting for the Checker', 'ລໍຖ້າ Checker'],
    wrStReq: ['Waive requested', 'ຂໍຍົກເວັ້ນແລ້ວ'], wrStChk: ['Waive checked', 'Checker ຜ່ານແລ້ວ'],
    wrStRej: ['Rejected', 'ປະຕິເສດ'], wrStApr: ['Waived', 'ຍົກເວັ້ນແລ້ວ'], wrStFwd: ['Forwarded', 'ສົ່ງຕໍ່ແລ້ວ'],
    wrReqTip: ['Waiting for the Checker', 'ລໍຖ້າ Checker'], wrChkTip: ['Waiting for the Approver', 'ລໍຖ້າ Approver'],
    wrRejHint: ['Waive rejected by {role}: {why}', 'ການຂໍຍົກເວັ້ນຖືກປະຕິເສດໂດຍ {role}: {why}'],
    wrWaivedBy: ['Approved by Checker {c} and Approver {a}', 'ອະນຸມັດໂດຍ Checker {c} ແລະ Approver {a}'],
    wrWhy: ['Reason: {why}', 'ເຫດຜົນ: {why}'],
    wrMenu: ['Waive requests', 'ຄຳຂໍຍົກເວັ້ນ'], wrQTitle: ['Penalty waive requests', 'ຄຳຂໍຍົກເວັ້ນຄ່າປັບໄໝ'], wrEmpty: ['No waive requests in this list', 'ບໍ່ມີຄຳຂໍຍົກເວັ້ນໃນລາຍການນີ້'],
    wrColReqBy: ['Requested by', 'ຂໍໂດຍ'], wrColReqAt: ['Requested at', 'ຂໍເມື່ອ'], wrColTin: ['TIN', 'TIN'],
    wrRevTitle: ['Waive request', 'ຄຳຂໍຍົກເວັ້ນ'], wrBack: ['Waive requests', 'ຄຳຂໍຍົກເວັ້ນ'],
    wrInvCard: ['Penalty invoice', 'ໃບແຈ້ງໜີ້ຄ່າປັບໄໝ'], wrReqCard: ['Waive request', 'ຄຳຂໍຍົກເວັ້ນ'], wrDecCard: ['Decision', 'ການຕັດສິນ'],
    wrCbCk: ['This waive request is waiting for verification.', 'ຄຳຂໍຍົກເວັ້ນນີ້ກຳລັງລໍຖ້າການກວດສອບ.'], wrCbAp: ['This waive request is waiting for approval.', 'ຄຳຂໍຍົກເວັ້ນນີ້ກຳລັງລໍຖ້າການອະນຸມັດ.'],
    wrClTitle: ['Start reviewing this request?', 'ເລີ່ມກວດສອບຄຳຂໍນີ້ບໍ?'],
    wrClMsg: ['{item} will be reserved for you for {min} minutes. Other {role}s will not see it in their lists until you decide, cancel or the time runs out.', '{item} ຈະຖືກຈອງໄວ້ໃຫ້ທ່ານ {min} ນາທີ. {role} ຄົນອື່ນຈະບໍ່ເຫັນລາຍການນີ້ ຈົນກວ່າທ່ານຈະຕັດສິນ, ຍົກເລີກ ຫຼື ໝົດເວລາ.'], wrReason: ['Reason from the Maker', 'ເຫດຜົນຈາກ Maker'],
    wrCkBox: ['Checker result', 'ຜົນຂອງ Checker'], wrCkApproved: ['Approved', 'ອະນຸມັດ'],
    wrNote: ['Note (optional)', 'ໝາຍເຫດ (ບໍ່ບັງຄັບ)'], wrNotePh: ['Visible to the Approver', 'Approver ຈະເຫັນໝາຍເຫດນີ້'],
    wrRejTitle: ['Reject waive request', 'ປະຕິເສດຄຳຂໍຍົກເວັ້ນ'], wrRejLbl: ['Reason *', 'ເຫດຜົນ *'], wrRejPh: ['Tell the Maker why the request is rejected', 'ບອກ Maker ວ່າເປັນຫຍັງຈຶ່ງປະຕິເສດ'],
    wrRejNote: ['The penalty stays outstanding and the request goes back to the Maker.', 'ຄ່າປັບໄໝຍັງຄ້າງຊຳລະ ແລະ ຄຳຂໍຈະສົ່ງກັບຄືນໃຫ້ Maker.'],
    wrFwd: ['Waive request forwarded', 'ສົ່ງຕໍ່ຄຳຂໍຍົກເວັ້ນແລ້ວ'], wrFwdS: ['Waiting for the Approver', 'ລໍຖ້າ Approver'],
    wrRejd: ['Waive request rejected', 'ປະຕິເສດຄຳຂໍຍົກເວັ້ນແລ້ວ'], wrRejdS: ['Sent back to the Maker', 'ສົ່ງກັບຄືນໃຫ້ Maker ແລ້ວ'],
    wrDone: ['Penalty waived', 'ຍົກເວັ້ນຄ່າປັບໄໝແລ້ວ'], wrDoneS: ['The penalty is no longer outstanding', 'ຄ່າປັບໄໝນີ້ບໍ່ຄ້າງຊຳລະແລ້ວ']
  };
  Object.keys(TX).forEach(function (k) { D.en[k] = TX[k][0]; D.lo[k] = TX[k][1]; });

  function invOf(id) { return S.invs.filter(function (x) { return x.id === id; })[0]; }
  function entOf(iv) { return S.ents.filter(function (x) { return x.id === iv.ent; })[0]; }
  function entName(e) { return e ? (lang === 'lo' ? e.name : (e.nameEn || e.name)) : '-'; }
  function acctName(id) { var a = ACCTS.filter(function (x) { return x.id === id; })[0]; return a ? a.nm : id; }
  function open(iv) { return iv.kind === 'penalty' && iv.status === 'PENDING' && iv.wr && (iv.wr.st === 'REQUESTED' || iv.wr.st === 'CHECKED'); }
  function roleLbl(r) { return t(r === 'approver' ? 'pwApprover' : 'pwChecker'); }

  /* lazy seed: two requests of ELN-2025-1016 so both queues have a row (like the Penalty proofs seed) */
  function seed() {
    if (S.wrSeeded) return;
    S.wrSeeded = true;
    var put = function (id, st, why, at) {
      var iv = invOf(id); if (!iv || iv.status !== 'PENDING' || iv.wr) return;
      iv.wr = { st: st, byName: acctName('maker'), at: at, reason: why };
      if (st === 'CHECKED') iv.wr.checker = { name: acctName('checker'), at: '04/08/2026 09:40', dec: 'APPROVE', note: 'Flood report from the district office checked' };
    };
    put('INV-2026-1223', 'REQUESTED', 'Factory closed for 3 months after the flood; owner asks for a waiver', '04/08/2026 10:05');
    put('INV-2026-1225', 'CHECKED', 'Late payment caused by the bank system outage in June', '03/08/2026 14:30');
  }

  /* pieces used by the penalty cards (shared/task-review.js penCard, screens/enterprise-detail.js makerPenCard) */
  function staffSeed() { if (S.role === 'checker' || S.role === 'approver') seed(); }   // staff pages show the seeded requests from the first paint
  function pill(iv) {
    staffSeed();
    if (open(iv)) return iv.wr.st === 'REQUESTED' ? '<span class="pill p-warn" title="' + esc(t('wrReqTip')) + '">' + t('wrStReq') + '</span>' : '<span class="pill p-proof" title="' + esc(t('wrChkTip')) + '">' + t('wrStChk') + '</span>';
    return rvInvPill(iv);
  }
  function sub(iv) {
    staffSeed();
    if (iv.kind !== 'penalty') return '';
    var h = function (s) { return '<div class="hint" style="margin-top:4px;white-space:normal">' + s + '</div>'; };
    if (iv.status === 'WAIVED' && iv.wr && iv.wr.st === 'APPROVED')
      return h(esc(t('wrWaivedBy').replace('{c}', iv.wr.checker.name).replace('{a}', iv.wr.approver.name))) + h(esc(t('wrWhy').replace('{why}', iv.wr.reason)));
    if (iv.status === 'PENDING' && iv.wr && iv.wr.st === 'REJECTED') {
      var by = iv.wr[iv.wr.rejRole] || {};
      return h(esc(t('wrRejHint').replace('{role}', roleLbl(iv.wr.rejRole)).replace('{why}', by.note || '')));
    }
    return '';
  }
  function makerAct(iv) {   // Maker penalty row: Request waive + Upload proof of payment on a Pending Payment row without an open request
    if (iv.status !== 'PENDING' || open(iv)) return '';
    return '<button class="btn ghost sm" data-wrreq="' + iv.id + '">' + luSvg('badgePercent') + t('pwWaive') + '</button>';
  }

  /* queue card (tab of the Checker / Approver workspace) */
  function stPill(iv) {
    var w = iv.wr;
    if (w.st === 'REJECTED') return '<span class="pill p-bad">' + t('wrStRej') + '</span>';
    if (w.st === 'APPROVED') return '<span class="pill p-ok">' + t('wrStApr') + '</span>';
    if (w.st === 'CHECKED') return S.role === 'checker' ? '<span class="pill p-idle">' + t('wrStFwd') + '</span>' : '<span class="pill p-warn">' + t('ppvStPending') + '</span>';
    return '<span class="pill p-warn">' + t('ppvStPending') + '</span>';
  }
  function rowsFor(role) {   // every request this role has seen; pending = waiting for this role
    seed();
    var all = S.invs.filter(function (iv) { return iv.kind === 'penalty' && iv.wr; });
    var mine = role === 'approver' ? all.filter(function (iv) { return iv.wr.st !== 'REQUESTED' && !(iv.wr.st === 'REJECTED' && iv.wr.rejRole === 'checker'); }) : all;
    var isPend = function (iv) { return open(iv) && iv.wr.st === (role === 'approver' ? 'CHECKED' : 'REQUESTED'); };
    return { pend: mine.filter(isPend), done: mine.filter(function (iv) { return !isPend(iv); }) };
  }
  function card(role) {
    var tab = S.wrTab === 'done' ? 'done' : 'pending', r = rowsFor(role), list = tab === 'pending' ? r.pend : r.done;
    var chip = function (k, lbl, n) { return '<button type="button" class="fs-chip' + (tab === k ? ' on' : '') + '" data-wrtab="' + k + '">' + t(lbl) + ' <span>' + n + '</span></button>'; };
    var pg = paginate('wr' + role + tab, list, tab);
    var body = list.length ? '<table><thead><tr><th style="padding-left:16px">' + t('ppvColInv') + '</th><th>' + t('ppvColEnt') + '</th><th>' + t('wrColTin') + '</th><th>' + t('pwTier') + '</th><th class="r">' + t('ppvColAmt') + '</th><th>' + t('wrColReqBy') + '</th><th>' + t('wrColReqAt') + '</th><th style="padding-right:16px">' + t('cStatus') + '</th></tr></thead><tbody>' +
      pg.items.map(function (iv) {
        var e = entOf(iv);
        return '<tr class="fs-row" data-wropen="' + iv.id + '"><td style="padding-left:16px" class="num">' + iv.id + '</td><td><b>' + esc(entName(e)) + '</b></td><td class="num">' + iv.ent + '</td><td>' + window.__rcmsPw.tierLbl(iv) +
          '</td><td class="r num">' + fmt(iv.amt) + '</td><td>' + esc(iv.wr.byName) + '</td><td class="num">' + iv.wr.at + '</td><td style="padding-right:16px">' + stPill(iv) + '</td></tr>';
      }).join('') + '</tbody></table>' + pg.bar : '<div class="empty">' + t('wrEmpty') + '</div>';
    return '<div class="card" data-wrcard="' + role + '"><div class="h"><h3>' + t('wrQTitle') + '</h3></div><div class="c" style="padding:12px 0 0"><div class="fs-chips">' + chip('pending', 'ppvPending', r.pend.length) + chip('done', 'ppvDone', r.done.length) + '</div>' + body + '</div></div>';
  }
  window.__rcmsWr = { pill: pill, sub: sub, makerAct: makerAct, card: card, seed: seed, pending: function (role) { return rowsFor(role).pend.length; } };

  /* modals: 'wrreq' (Maker), 'wrreject' (Checker / Approver); the review is a page (below) */
  function summary(iv, e) {
    return '<div class="pw-sum"><span class="k">' + t('pwInv') + '</span><b class="num">' + iv.id + '</b><span class="k">' + t('pwTranche') + '</span><span>' + esc(window.__rcmsPw.trLbl(e, iv)) + '</span>' +
      '<span class="k">' + t('pwTier') + '</span><span>' + window.__rcmsPw.tierLbl(iv) + '</span><span class="k">' + t('pwAmt') + '</span><b class="num">' + fmt(iv.amt) + ' LAK</b></div>';
  }
  var _vModal = vModal;
  vModal = function () {
    var m = S.modal, iv = m && /^wr(req|review|reject)$/.test(m.type) ? invOf(m.inv) : null;
    if (!iv) return _vModal.apply(this, arguments);
    var e = entOf(iv), w = iv.wr;
    if (m.type === 'wrreq') {   // 03/12 (fix): same modal as the old Checker Waive modal (no document); Confirm now sends the request to the Checker
      var ok = !!(m.reason || '').trim();
      return '<div class="veil" id="veil"><div class="modal"><h3>' + t('pwTitle') + '<span class="pw-prop" title="' + esc(t('pwPropTip')) + '">' + t('pwProp') + '</span></h3>' +
        summary(iv, e) + '<div class="hint" style="margin:-4px 0 10px">' + t('pwFull') + '</div>' +
        '<div class="field"><label>' + t('pwReason') + '</label><textarea id="wrReason" rows="3" placeholder="' + esc(t('pwReasonPh')) + '">' + esc(m.reason || '') + '</textarea></div>' +
        '<div class="pw-propt">' + t('pwPropTxt') + '</div><div class="hint" style="margin-top:8px">' + t('wrSteps') + '</div>' +
        '<div class="acts" style="margin-top:14px"><button class="btn danger" id="wrOk"' + (ok ? '' : ' disabled') + '>' + t('confirm') + '</button><button class="btn ghost" data-close>' + t('cancel') + '</button></div></div></div>';
    }
    if (m.type === 'wrreject') {
      return '<div class="veil" id="veil"><div class="modal" style="max-width:480px"><h3>' + t('wrRejTitle') + '</h3>' + summary(iv, e) +
        '<div class="field"><label>' + t('wrRejLbl') + '</label><textarea id="wrRejReason" rows="3" placeholder="' + esc(t('wrRejPh')) + '">' + esc(m.reason || '') + '</textarea></div>' +
        '<div class="hint">' + t('wrRejNote') + '</div>' +
        '<div class="acts" style="margin-top:14px"><button class="btn danger" id="wrRejOk"' + ((m.reason || '').trim() ? '' : ' disabled') + '>' + t('ppvReject') + '</button><button class="btn ghost" data-wrback="' + iv.id + '">' + t('cancel') + '</button></div></div></div>';
    }
    return _vModal.apply(this, arguments);
  };

  /* 03/12 (fix): review PAGE (S.view 'wrTask', S.wrSel = invoice id) like Pending approval: opens read-only with the claim bar (first element of the page,
     text + "Review" button) -> claim modal 'wrclaim' (15 min, other Checkers / Approvers do not see it) -> Start reviewing (S.wrRev = id) -> Decision card (Checker note, Approve / Reject). */
  var _vModal2 = vModal;
  vModal = function () {
    var m = S.modal;
    if (!m || m.type !== 'wrclaim') return _vModal2.apply(this, arguments);
    var iv = invOf(m.inv); if (!iv) return '';
    var item = '<b><span class="num">' + esc(iv.id) + '</span> ' + esc(entName(entOf(iv))) + '</b>';
    return '<div class="veil" id="veil"><div class="modal" style="max-width:460px"><h3>' + t('wrClTitle') + '</h3>' +
      '<p>' + t('wrClMsg').replace('{item}', item).replace('{min}', '<b class="num">15</b>').replace('{role}', roleLbl(S.role)) + '</p>' +
      '<div class="acts"><button class="btn" data-wrclaimok="' + iv.id + '">' + t('ppvClOk') + '</button><button class="btn ghost" data-close>' + t('cancel') + '</button></div></div></div>';
  };
  function mine(iv) { return !S.ro && open(iv) && iv.wr.st === (S.role === 'approver' ? 'CHECKED' : 'REQUESTED'); }
  function page() {
    var iv = invOf(S.wrSel);
    if (!iv || !iv.wr) { S.view = 'dash'; S.dashTab = 'waivereq'; return vDash(); }
    var e = entOf(iv), w = iv.wr, role = S.role === 'approver' ? 'approver' : 'checker', can = mine(iv), claimed = can && S.wrRev === iv.id;
    var kv = function (k, v, cls) { return '<div><span class="k">' + k + '</span><span class="v' + (cls ? ' ' + cls : '') + '">' + v + '</span></div>'; };
    var card = function (h, body) { return '<div class="card"><div class="h"><h3>' + h + '</h3></div><div class="c">' + body + '</div></div>'; };
    var claim = can && !claimed ? window.__rcmsRv.claimBar(role === 'approver' ? 'wrCbAp' : 'wrCbCk', '<button class="btn" data-wrclaim="' + iv.id + '">' + t('ppvReview') + '</button>') : '';
    var inv = card(t('wrInvCard'), '<div class="kv">' + kv(t('ppvColEnt'), esc(entName(e)) + '<div class="fs-sub num">' + iv.ent + '</div>') + kv(t('ppvColInv'), '<span class="num">' + iv.id + '</span>') +
      kv(t('pwTier'), window.__rcmsPw.tierLbl(iv)) + kv(t('pwTranche'), esc(window.__rcmsPw.trLbl(e, iv))) + kv(t('ppvColAmt'), fmt(iv.amt) + ' LAK', 'num') +
      kv(t('ppvIssued'), iv.iss || '-', 'num') + kv(t('ppvDue'), iv.due || '-', 'num') + '</div><div class="hint" style="margin-top:8px">' + t('pwFull') + '</div>');
    var rej = w.st === 'REJECTED' ? kv(t('wrStRej'), esc(roleLbl(w.rejRole) + ': ' + ((w[w.rejRole] || {}).note || ''))) : '';
    var req = card(t('wrReqCard') + ' ' + stPill(iv), '<div class="kv">' + kv(t('wrColReqBy'), esc(w.byName) + ' (Maker)') + kv(t('wrColReqAt'), w.at, 'num') + kv(t('wrReason'), esc(w.reason)) + rej + '</div>' +
      (w.checker && w.checker.dec === 'APPROVE' ? '<div class="wr-ckbox"><b>' + t('wrCkBox') + '</b><div>' + t('wrCkApproved') + ' ' + esc(w.checker.name) + ' <span class="num">' + w.checker.at + '</span></div>' +
        (w.checker.note ? '<div class="fs-sub">' + esc(w.checker.note) + '</div>' : '') + '</div>' : ''));
    var dec = claimed ? card(t('wrDecCard'), (role === 'checker' ? '<div class="field"><label>' + t('wrNote') + '</label><textarea rows="2" id="wrNote" placeholder="' + esc(t('wrNotePh')) + '">' + esc(S.wrNote || '') + '</textarea></div>' : '') +
      '<div class="acts" style="margin-top:12px"><button class="btn" data-wrdo="approve">' + t('ppvApprove') + '</button><button class="btn danger" data-wrdo="reject">' + t('ppvReject') + '</button></div>') : '';
    var inner = claim + '<div class="vstack wr-page">' + inv + req + dec + '</div>';
    var sv = S.view; S.view = 'dash';   // sidebar: keep the workspace lit
    try { return shell(t('wrRevTitle') + ' <small class="num">' + esc(iv.id) + '</small>', [t('wrBack'), 'dash'], inner, '', esc(entName(e))); } finally { S.view = sv; }
  }
  window.__rcmsRv.wrView = page;

  var _bind = bind;
  bind = function () {
    _bind.apply(this, arguments);
    var each = function (q, fn) { document.querySelectorAll(q).forEach(fn); }, $1 = function (q) { return document.querySelector(q); };
    var at = function () { return TODAY + ' ' + TIME; };
    each('[data-wrreq]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.modal = { type: 'wrreq', inv: b.dataset.wrreq, reason: '' }; render(); }; });
    each('[data-wrtab]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.wrTab = b.dataset.wrtab; render(); }; });
    each('[data-wropen]', function (r) { r.onclick = function (ev) { ev.stopPropagation(); S.wrSel = r.dataset.wropen; S.wrRev = null; S.wrNote = ''; S.dashTab = 'waivereq'; S.view = 'wrTask'; S.modal = null; render(); }; });
    each('[data-wrclaim]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.modal = { type: 'wrclaim', inv: b.dataset.wrclaim }; render(); }; });
    each('[data-wrclaimok]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.wrRev = b.dataset.wrclaimok; S.modal = null; render(); }; });
    if (S.view === 'wrTask') {
      var nt = $1('#wrNote'); if (nt) nt.oninput = function () { S.wrNote = nt.value; };
      var piv = invOf(S.wrSel), back = function () { S.wrRev = null; S.wrNote = ''; S.view = 'dash'; S.dashTab = 'waivereq'; };
      each('[data-wrdo]', function (b) {
        b.onclick = function (ev) {
          ev.stopPropagation(); if (!piv || !piv.wr || S.wrRev !== piv.id) return;
          var role = S.role === 'approver' ? 'approver' : 'checker';
          if (b.dataset.wrdo === 'reject') { S.modal = { type: 'wrreject', inv: piv.id, reason: '' }; render(); return; }
          piv.wr[role] = { name: who().n, at: at(), dec: 'APPROVE', note: (S.wrNote || '').trim() };
          if (role === 'checker') { piv.wr.st = 'CHECKED'; back(); toast(t('wrFwd'), t('wrFwdS'), true); render(); return; }
          piv.wr.st = 'APPROVED'; piv.status = 'WAIVED'; piv.waivedBy = 'approver'; piv.waiveReason = piv.wr.reason; piv.waivedAt = TODAY;
          back(); toast(t('wrDone'), t('wrDoneS'), true); render();
        };
      });
    }
    var m = S.modal; if (!m) return;
    var iv = invOf(m.inv);
    if (m.type === 'wrreq') {
      var ta = $1('#wrReason'), ok = $1('#wrOk');
      if (ta) ta.oninput = function () { m.reason = ta.value; if (ok) ok.disabled = !ta.value.trim(); };
      if (ok) ok.onclick = function () {
        var why = (m.reason || '').trim(); if (!iv || !why) return;
        if (iv.wr) (iv.wrHist = iv.wrHist || []).push(iv.wr);   // keep the rejected request
        iv.wr = { st: 'REQUESTED', byName: who().n, at: at(), reason: why };
        S.modal = null; toast(t('wrSent'), t('wrSentS'), true); render();
      };
    }
    if (m.type === 'wrreject') {
      var rt = $1('#wrRejReason'), rk = $1('#wrRejOk');
      if (rt) rt.oninput = function () { m.reason = rt.value; if (rk) rk.disabled = !rt.value.trim(); };
      each('[data-wrback]', function (b) { b.onclick = function () { S.modal = null; render(); }; });   // Cancel: back to the claimed page
      if (rk) rk.onclick = function () {
        var why = (m.reason || '').trim(); if (!iv || !iv.wr || !why) return;
        var role = S.role === 'approver' ? 'approver' : 'checker';
        iv.wr[role] = { name: who().n, at: at(), dec: 'REJECT', note: why }; iv.wr.st = 'REJECTED'; iv.wr.rejRole = role;   // straight back to the Maker, invoice stays PENDING
        S.modal = null; S.wrRev = null; S.view = 'dash'; S.dashTab = 'waivereq'; toast(t('wrRejd'), t('wrRejdS'), false); render();
      };
    }
  };
})();

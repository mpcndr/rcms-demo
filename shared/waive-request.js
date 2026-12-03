/* shared/waive-request.js - 03/12 DEC-354: penalty waive = Maker request + 2-step approval (replaces DEC-098 / DEC-157 / DEC-215: the Checker no longer waives alone).
   Spec: docs/decisions/2026-12-03-DEC-353-354-pay-plans-and-waive-request.md (from the team's "waive request flow" md).
   Flow: Maker [Request waive] on a Pending Payment penalty row (modal: invoice summary, full amount, reason *, supporting document optional)
         -> iv.wr.st 'REQUESTED' (Checker queue) -> Checker Approve -> 'CHECKED' (Approver queue) -> Approver Approve -> 'APPROVED', invoice WAIVED.
         Checker or Approver Reject (reason *) -> 'REJECTED', goes straight back to the Maker (no Cancel reject step); the invoice stays Pending Payment,
         the Maker sees "Waive rejected by {role}: {reason}" and can ask the Owner to pay (Upload proof of payment, unchanged) or request again.
   The invoice status stays 'PENDING' while a request is open (locks / penalty counts unchanged, md Q1), only the pill of the staff cards changes:
   'Waive requested' / 'Waive checked'. The Owner sees Pending Payment only (md Q3). 1 request = 1 invoice, full amount only (Proposal).
   Record: iv.wr = { st, byName, at, reason, file, checker: { name, at, dec, note }, approver: { ... }, rejRole }; earlier rejected requests in iv.wrHist.
   Queues: tab "Waive requests" of the Checker workspace (wr.st REQUESTED) and of the Approver workspace (CHECKED), same look as Penalty proofs (fs-* table, Pending / Done chips).
   Review modal 'wrreview' (Approve, optional note / Reject) and reject modal 'wrreject' (reason *). Seed (lazy, first staff queue render): INV-2026-1223 REQUESTED, INV-2026-1225 CHECKED.
   Shared through window.__rcmsWr: pill(iv), sub(iv), makerAct(iv), card(role), pending(role), seed().
   @vars: S, D, LU, ACCTS
   @patches: vModal, bind
*/
(function () {
  'use strict';
  var TODAY = '04/08/2026', TIME = '11:20', DOC = 'supporting-letter.pdf', DOC_SIZE = '284 KB';
  var TX = {
    wrBtn: ['Request waive', 'ຂໍຍົກເວັ້ນ'],
    wrTitle: ['Request penalty waive', 'ຂໍຍົກເວັ້ນຄ່າປັບໄໝ'],
    wrReasonPh: ['Why should this penalty be waived?', 'ເປັນຫຍັງຈຶ່ງຄວນຍົກເວັ້ນຄ່າປັບໄໝນີ້?'],
    wrDoc: ['Supporting document (optional)', 'ເອກະສານປະກອບ (ບໍ່ບັງຄັບ)'],
    wrProp: ['Proposal: reason required, full amount only, supporting document optional. Awaiting confirmation.', 'ຂໍ້ສະເໜີ: ບັງຄັບເຫດຜົນ, ຍົກເວັ້ນເຕັມຈຳນວນເທົ່ານັ້ນ, ເອກະສານປະກອບບໍ່ບັງຄັບ. ລໍຖ້າການຢືນຢັນ.'],
    wrSteps: ['The request goes to the Checker, then the Approver.', 'ຄຳຂໍຈະສົ່ງໃຫ້ Checker ແລ້ວຕໍ່ດ້ວຍ Approver.'],
    wrSubmit: ['Submit', 'ສົ່ງ'],
    wrSent: ['Waive request sent', 'ສົ່ງຄຳຂໍຍົກເວັ້ນແລ້ວ'], wrSentS: ['Waiting for the Checker', 'ລໍຖ້າ Checker'],
    wrStReq: ['Waive requested', 'ຂໍຍົກເວັ້ນແລ້ວ'], wrStChk: ['Waive checked', 'Checker ຜ່ານແລ້ວ'],
    wrStRej: ['Rejected', 'ປະຕິເສດ'], wrStApr: ['Waived', 'ຍົກເວັ້ນແລ້ວ'], wrStFwd: ['Forwarded', 'ສົ່ງຕໍ່ແລ້ວ'],
    wrReqTip: ['Waiting for the Checker', 'ລໍຖ້າ Checker'], wrChkTip: ['Waiting for the Approver', 'ລໍຖ້າ Approver'],
    wrRejHint: ['Waive rejected by {role}: {why}', 'ການຂໍຍົກເວັ້ນຖືກປະຕິເສດໂດຍ {role}: {why}'],
    wrWaivedBy: ['Approved by Checker {c} and Approver {a}', 'ອະນຸມັດໂດຍ Checker {c} ແລະ Approver {a}'],
    wrWhy: ['Reason: {why}', 'ເຫດຜົນ: {why}'],
    wrMenu: ['Waive requests', 'ຄຳຂໍຍົກເວັ້ນ'], wrQTitle: ['Penalty waive requests', 'ຄຳຂໍຍົກເວັ້ນຄ່າປັບໄໝ'], wrEmpty: ['No waive requests in this list', 'ບໍ່ມີຄຳຂໍຍົກເວັ້ນໃນລາຍການນີ້'],
    wrColReqBy: ['Requested by', 'ຂໍໂດຍ'], wrColReqAt: ['Requested at', 'ຂໍເມື່ອ'], wrColTin: ['TIN', 'TIN'],
    wrRevTitle: ['Review waive request', 'ກວດຄຳຂໍຍົກເວັ້ນ'], wrReason: ['Reason from the Maker', 'ເຫດຜົນຈາກ Maker'], wrNoDoc: ['No document attached', 'ບໍ່ມີເອກະສານແນບ'],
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
      iv.wr = { st: st, byName: acctName('maker'), at: at, reason: why, file: st === 'CHECKED' ? DOC : '' };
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
    return '<button class="btn ghost sm" data-wrreq="' + iv.id + '">' + luSvg('badgePercent') + t('wrBtn') + '</button>';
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

  /* modals: 'wrreq' (Maker), 'wrreview' (Checker / Approver), 'wrreject' */
  function summary(iv, e) {
    return '<div class="pw-sum"><span class="k">' + t('pwInv') + '</span><b class="num">' + iv.id + '</b><span class="k">' + t('pwTranche') + '</span><span>' + esc(window.__rcmsPw.trLbl(e, iv)) + '</span>' +
      '<span class="k">' + t('pwTier') + '</span><span>' + window.__rcmsPw.tierLbl(iv) + '</span><span class="k">' + t('pwAmt') + '</span><b class="num">' + fmt(iv.amt) + ' LAK</b></div>';
  }
  var _vModal = vModal;
  vModal = function () {
    var m = S.modal, iv = m && /^wr(req|review|reject)$/.test(m.type) ? invOf(m.inv) : null;
    if (!iv) return _vModal.apply(this, arguments);
    var e = entOf(iv), w = iv.wr;
    if (m.type === 'wrreq') {
      var ok = !!(m.reason || '').trim();
      return '<div class="veil" id="veil"><div class="modal"><h3>' + t('wrTitle') + '<span class="pw-prop" title="' + esc(t('wrProp')) + '">' + t('pwProp') + '</span></h3>' +
        '<div class="pw-ent">' + esc(entName(e)) + ' <span class="num">' + iv.ent + '</span></div>' + summary(iv, e) + '<div class="hint" style="margin:-4px 0 10px">' + t('pwFull') + '</div>' +
        '<div class="field"><label>' + t('pwReason') + '</label><textarea id="wrReason" rows="3" placeholder="' + esc(t('wrReasonPh')) + '">' + esc(m.reason || '') + '</textarea></div>' +
        '<div class="field"><label>' + t('wrDoc') + '</label>' + (m.file ? '<div class="pw-file-row">' + luSvg('upload') + '<b>' + m.file + '</b><span class="sz">' + DOC_SIZE + '</span><button class="btn ghost sm" data-wrdocrm="1">' + t('ppRemove') + '</button></div>'
          : '<div class="drop" data-wrdoc="1"><span class="dropIcon">' + luSvg('upload') + '</span><b>' + t('dropT') + '</b></div>') + '</div>' +
        '<div class="pw-propt">' + t('wrSteps') + ' ' + t('wrProp') + '</div>' +
        '<div class="acts" style="margin-top:14px"><button class="btn" id="wrOk"' + (ok ? '' : ' disabled') + '>' + t('wrSubmit') + '</button><button class="btn ghost" data-close>' + t('cancel') + '</button></div></div></div>';
    }
    if (m.type === 'wrreject') {
      return '<div class="veil" id="veil"><div class="modal" style="max-width:480px"><h3>' + t('wrRejTitle') + '</h3>' + summary(iv, e) +
        '<div class="field"><label>' + t('wrRejLbl') + '</label><textarea id="wrRejReason" rows="3" placeholder="' + esc(t('wrRejPh')) + '">' + esc(m.reason || '') + '</textarea></div>' +
        '<div class="hint">' + t('wrRejNote') + '</div>' +
        '<div class="acts" style="margin-top:14px"><button class="btn danger" id="wrRejOk"' + ((m.reason || '').trim() ? '' : ' disabled') + '>' + t('ppvReject') + '</button><button class="btn ghost" data-wrback="' + iv.id + '">' + t('cancel') + '</button></div></div></div>';
    }
    // wrreview
    var role = S.role === 'approver' ? 'approver' : 'checker', can = !S.ro && open(iv) && w.st === (role === 'approver' ? 'CHECKED' : 'REQUESTED');
    var kv = function (k, v, cls) { return '<div><span class="k">' + k + '</span><span class="v' + (cls ? ' ' + cls : '') + '">' + v + '</span></div>'; };
    var ck = w.checker && w.checker.dec === 'APPROVE' && role === 'approver' ? '<div class="wr-ckbox"><b>' + t('wrCkBox') + '</b><div>' + t('wrCkApproved') + ' ' + esc(w.checker.name) + ' <span class="num">' + w.checker.at + '</span></div>' +
      (w.checker.note ? '<div class="fs-sub">' + esc(w.checker.note) + '</div>' : '') + '</div>' : '';
    var rej = w.st === 'REJECTED' ? kv(t('wrStRej'), esc(roleLbl(w.rejRole) + ': ' + ((w[w.rejRole] || {}).note || ''))) : '';
    return '<div class="veil" id="veil"><div class="modal fs-modal"><h3>' + t('wrRevTitle') + ' <span class="num">' + iv.id + '</span> ' + stPill(iv) + '</h3>' +
      '<div class="kv">' + kv(t('ppvColEnt'), esc(entName(e)) + '<div class="fs-sub num">' + iv.ent + '</div>') + kv(t('ppvColInv'), '<span class="num">' + iv.id + '</span> ' + window.__rcmsPw.tierLbl(iv)) +
      kv(t('pwTranche'), esc(window.__rcmsPw.trLbl(e, iv))) + kv(t('ppvColAmt'), fmt(iv.amt) + ' LAK', 'num') + kv(t('ppvIssued'), iv.iss || '-', 'num') + kv(t('ppvDue'), iv.due || '-', 'num') +
      kv(t('wrColReqBy'), esc(w.byName) + ' (Maker)') + kv(t('wrColReqAt'), w.at, 'num') + kv(t('wrReason'), esc(w.reason)) +
      kv(t('wrDoc').replace(/ \(.*\)/, ''), w.file ? '<span class="wr-doc">' + luSvg('receipt') + esc(w.file) + ' <span class="fs-sub">' + DOC_SIZE + '</span></span>' : t('wrNoDoc')) + rej + '</div>' + ck +
      '<div class="hint" style="margin-top:10px">' + t('pwFull') + '</div>' +
      (can && role === 'checker' ? '<div class="field" style="margin-top:12px"><label>' + t('wrNote') + '</label><textarea rows="2" id="wrNote" placeholder="' + esc(t('wrNotePh')) + '">' + esc(m.note || '') + '</textarea></div>' : '') +
      '<div class="acts" style="margin-top:16px">' + (can ? '<button class="btn" data-wrdo="approve">' + t('ppvApprove') + '</button><button class="btn danger" data-wrdo="reject">' + t('ppvReject') + '</button>' : '') +
      '<button class="btn ghost" data-close>' + t('ppvClose') + '</button></div></div></div>';
  };

  var _bind = bind;
  bind = function () {
    _bind.apply(this, arguments);
    var each = function (q, fn) { document.querySelectorAll(q).forEach(fn); }, $1 = function (q) { return document.querySelector(q); };
    var at = function () { return TODAY + ' ' + TIME; };
    each('[data-wrreq]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.modal = { type: 'wrreq', inv: b.dataset.wrreq, reason: '', file: '' }; render(); }; });
    each('[data-wrtab]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.wrTab = b.dataset.wrtab; render(); }; });
    each('[data-wropen]', function (r) { r.onclick = function () { S.modal = { type: 'wrreview', inv: r.dataset.wropen, note: '' }; render(); }; });
    var m = S.modal; if (!m) return;
    var iv = invOf(m.inv);
    if (m.type === 'wrreq') {
      var ta = $1('#wrReason'), ok = $1('#wrOk');
      if (ta) ta.oninput = function () { m.reason = ta.value; if (ok) ok.disabled = !ta.value.trim(); };
      each('[data-wrdoc]', function (d) { d.onclick = function () { m.file = DOC; render(); }; });
      each('[data-wrdocrm]', function (d) { d.onclick = function () { m.file = ''; render(); }; });
      if (ok) ok.onclick = function () {
        var why = (m.reason || '').trim(); if (!iv || !why) return;
        if (iv.wr) (iv.wrHist = iv.wrHist || []).push(iv.wr);   // keep the rejected request
        iv.wr = { st: 'REQUESTED', byName: who().n, at: at(), reason: why, file: m.file || '' };
        S.modal = null; toast(t('wrSent'), t('wrSentS'), true); render();
      };
    }
    if (m.type === 'wrreview') {
      var nt = $1('#wrNote'); if (nt) nt.oninput = function () { m.note = nt.value; };
      each('[data-wrdo]', function (b) {
        b.onclick = function (ev) {
          ev.stopPropagation(); if (!iv || !iv.wr) return;
          var role = S.role === 'approver' ? 'approver' : 'checker';
          if (b.dataset.wrdo === 'reject') { S.modal = { type: 'wrreject', inv: iv.id, reason: '', note: m.note }; render(); return; }
          iv.wr[role] = { name: who().n, at: at(), dec: 'APPROVE', note: (m.note || '').trim() };
          if (role === 'checker') { iv.wr.st = 'CHECKED'; S.modal = null; toast(t('wrFwd'), t('wrFwdS'), true); render(); return; }
          iv.wr.st = 'APPROVED'; iv.status = 'WAIVED'; iv.waivedBy = 'approver'; iv.waiveReason = iv.wr.reason; iv.waivedAt = TODAY;
          S.modal = null; toast(t('wrDone'), t('wrDoneS'), true); render();
        };
      });
    }
    if (m.type === 'wrreject') {
      var rt = $1('#wrRejReason'), rk = $1('#wrRejOk');
      if (rt) rt.oninput = function () { m.reason = rt.value; if (rk) rk.disabled = !rt.value.trim(); };
      each('[data-wrback]', function (b) { b.onclick = function () { S.modal = { type: 'wrreview', inv: b.dataset.wrback, note: m.note || '' }; render(); }; });
      if (rk) rk.onclick = function () {
        var why = (m.reason || '').trim(); if (!iv || !iv.wr || !why) return;
        var role = S.role === 'approver' ? 'approver' : 'checker';
        iv.wr[role] = { name: who().n, at: at(), dec: 'REJECT', note: why }; iv.wr.st = 'REJECTED'; iv.wr.rejRole = role;   // straight back to the Maker, invoice stays PENDING
        S.modal = null; toast(t('wrRejd'), t('wrRejdS'), false); render();
      };
    }
  };
})();

/* shared/waive-request.js - 03/12 DEC-354: penalty waive = Maker request + 2-step approval (replaces DEC-098 / DEC-157 / DEC-215: the Checker no longer waives alone).
   Spec: docs/decisions/2026-12-03-DEC-353-354-pay-plans-and-waive-request.md (from the team's "waive request flow" md).
   Flow: Maker [Waive] (same button and modal as the old Checker Waive: invoice summary, full amount, reason *, no document) on a Pending Payment penalty row
         -> iv.wr.st 'REQUESTED' (Checker queue) -> Checker Approve -> 'CHECKED' (Approver queue) -> Approver Approve -> 'APPROVED', invoice WAIVED.
         Checker or Approver Reject (reason *) -> 'REJECTED', goes straight back to the Maker (no Cancel reject step); the invoice stays Pending Payment,
         the Maker sees "Waive rejected by {role}: {reason}" and can ask the Owner to pay (Upload proof of payment, unchanged) or request again.
   The invoice status stays 'PENDING' while a request is open (locks / penalty counts unchanged, md Q1), only the pill of the staff cards changes:
   'Waive requested' / 'Waive checked'. The Owner sees Pending Payment only (md Q3). 1 request = 1 invoice, full amount only (Proposal).
   Record: iv.wr = { st, byName, at, reason, checker: { name, at, dec, note }, approver: { ... }, rejRole }; one record per invoice (a new request replaces a rejected one, only the latest reason is kept).
   Queues: tab "Waive requests" of the Checker workspace (wr.st REQUESTED) and of the Approver workspace (CHECKED), same look as Penalty proofs (fs-* table, Pending / Done chips).
   Review MODAL 'wrreview' like Penalty payment proofs (read-only + Review -> 'wrclaim' -> reason field + Approve / Reject, reason required to reject). Seed (lazy, first staff queue render): INV-2026-1223 REQUESTED, INV-2026-1225 CHECKED.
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
    wrAmtLbl: ['Penalty to waive', 'ຄ່າປັບໄໝທີ່ຂໍຍົກເວັ້ນ'], wrResult: ['Waive result', 'ຜົນການຂໍຍົກເວັ້ນ'], wrInvTitle: ['Penalty invoice', 'ໃບແຈ້ງໜີ້ຄ່າປັບໄໝ'], wrWaivedLast: ['Approved by {n} (Approver)', 'ອະນຸມັດໂດຍ {n} (Approver)'], wrActApr: ['Approved by {n} ({r})', 'ອະນຸມັດໂດຍ {n} ({r})'], wrActRej: ['Rejected by {n} ({r})', 'ປະຕິເສດໂດຍ {n} ({r})'],
    wrCbCk: ['This waive request is waiting for verification.', 'ຄຳຂໍຍົກເວັ້ນນີ້ກຳລັງລໍຖ້າການກວດສອບ.'], wrCbAp: ['This waive request is waiting for approval.', 'ຄຳຂໍຍົກເວັ້ນນີ້ກຳລັງລໍຖ້າການອະນຸມັດ.'],
    wrClTitle: ['Start reviewing this request?', 'ເລີ່ມກວດສອບຄຳຂໍນີ້ບໍ?'],
    wrClMsg: ['{item} will be reserved for you for {min} minutes. Other {role}s will not see it in their lists until you decide, cancel or the time runs out.', '{item} ຈະຖືກຈອງໄວ້ໃຫ້ທ່ານ {min} ນາທີ. {role} ຄົນອື່ນຈະບໍ່ເຫັນລາຍການນີ້ ຈົນກວ່າທ່ານຈະຕັດສິນ, ຍົກເລີກ ຫຼື ໝົດເວລາ.'], wrReason: ["Maker's waive reason", 'ເຫດຜົນຂໍຍົກເວັ້ນຂອງ Maker'],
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
  function card(role) {   // 03/12 (fix): same list card as "Pending reject" (filters + table + pager, only the requests waiting for this role, oldest first, row opens the page)
    var list = rowsFor(role).pend.slice().sort(function (a, b) { return a.wr.at < b.wr.at ? -1 : 1; });
    var c = listCard({ key: 'wrQ' + role, title: t('wrQTitle'), empty: t('wrEmpty'), all: list,
      fields: [['inv', t('ppvColInv')], ['ent', t('cEnt')], ['reg', t('regNo')]],
      vals: function (iv) { var e = entOf(iv); return { inv: iv.id, ent: e ? e.name + ' ' + (e.nameEn || '') : '', reg: iv.ent }; },
      heads: [[t('ppvColInv')], [t('cEnt')], [t('regNo')], [t('pwTier')], [t('cAmt'), 1], [t('wrColReqBy')], [t('mxSubmitted')]],
      row: function (iv) {
        var e = entOf(iv);
        return '<tr data-wropen="' + iv.id + '"><td style="padding-left:16px" class="num">' + iv.id + '</td><td><span class="co">' + esc(e ? e.name : '') + '</span></td><td class="num">' + iv.ent + '</td>' +
          '<td>' + window.__rcmsPw.tierLbl(iv) + '</td><td class="r num">' + fmt(iv.amt) + '</td><td>' + esc(iv.wr.byName) + '</td><td class="num" style="padding-right:16px;white-space:nowrap">' + iv.wr.at.slice(0, 10) + '</td></tr>';
      } });
    return c.replace(/(<h3>[^<]*<\/h3>)<span class="cnt"[^>]*>[^<]*<\/span>/, '$1');   // no count badge next to the title (as Pending reject)
  }
  window.__rcmsWr = { pill: pill, sub: sub, makerAct: makerAct, card: card, seed: seed, pending: function (role) { return rowsFor(role).pend.length; } };

  Object.assign(D.en, { wrLead: 'The full amount of this penalty is waived. The request goes to the Checker, then the Approver.', wrErr: 'Enter the reason' });
  Object.assign(D.lo, { wrLead: 'ຍົກເວັ້ນຄ່າປັບໄໝນີ້ເຕັມຈຳນວນ. ຄຳຮ້ອງຈະສົ່ງໄປ Checker ແລ້ວ Approver.', wrErr: 'ກະລຸນາໃສ່ເຫດຜົນ' });
  /* modals: 'wrreq' (Maker); the Checker / Approver review modal is below */
  function summary(iv, e) {
    return '<div class="pw-sum"><span class="k">' + t('pwInv') + '</span><b class="num">' + iv.id + '</b><span class="k">' + t('pwTranche') + '</span><span>' + esc(window.__rcmsPw.trLbl(e, iv)) + '</span>' +
      '<span class="k">' + t('pwTier') + '</span><span>' + window.__rcmsPw.tierLbl(iv) + '</span><span class="k">' + t('pwAmt') + '</span><b class="num">' + fmt(iv.amt) + ' LAK</b></div>';
  }
  var _vModal = vModal;
  vModal = function () {
    var m = S.modal, iv = m && m.type === 'wrreq' ? invOf(m.inv) : null;
    if (!iv) return _vModal.apply(this, arguments);
    var e = entOf(iv), w = iv.wr;
    if (m.type === 'wrreq') {   // 21/12 17:40 DEC-396: same look as Request certificate / Upload proof of payment (cs-up): lead, key-value rows, Reason, Close / Submit; no Proposal tag
      var row = function (k, v, cls) { return '<div><span class="k">' + k + '</span><span class="v' + (cls ? ' ' + cls : '') + '">' + v + '</span></div>'; };
      return '<div class="veil" id="veil"><div class="modal cs-up"><h3>' + t('pwTitle') + '</h3><p>' + t('wrLead') + '</p>' +
        '<div class="kv">' + row(t('cEnt'), esc(entName(e))) + row(t('pwInv'), esc(iv.id), 'num') + row(t('pwTranche'), esc(window.__rcmsPw.trLbl(e, iv))) +
        row(t('pwTier'), window.__rcmsPw.tierLbl(iv)) + row(t('pwAmt'), fmt(iv.amt) + ' LAK', 'num') + '</div>' +
        '<div class="field" style="margin-top:16px"><label for="wrReason">' + t('pwReason') + '</label><textarea id="wrReason" rows="3" placeholder="' + esc(t('pwReasonPh')) + '">' + esc(m.reason || '') + '</textarea>' +
        (m.err ? '<div class="hint err">' + t('wrErr') + '</div>' : '') + '</div>' +
        '<div class="acts" style="margin-top:16px"><button class="btn" id="wrOk">' + t('ppOk') + '</button><button class="btn ghost" data-close>' + t('close') + '</button></div></div></div>';   // .acts is row-reverse: Close / Submit
    }
    return _vModal.apply(this, arguments);
  };

  /* 03/12 (fix 2): review = MODAL, same play as Penalty payment proofs: row click opens 'wrreview' READ-ONLY (Review + Close) -> claim modal 'wrclaim'
     ("Start reviewing this request?", 15 min, Cancel = back to the read-only modal) -> Start reviewing (S.wrRev = id) -> reason field + Approve / Reject / Close (reason required to reject). */
  function mine(iv) { return !S.ro && open(iv) && iv.wr.st === (S.role === 'approver' ? 'CHECKED' : 'REQUESTED'); }
  function lastAct(iv) {   // 04/12: "Waive result" = the latest action only (Checker or Approver), '' when nobody has acted yet
    var w = iv.wr; if (!w) return '';
    var r = w.approver ? 'approver' : w.checker ? 'checker' : null; if (!r) return '';
    var d = w[r], line = esc(t(d.dec === 'APPROVE' ? 'wrActApr' : 'wrActRej').replace('{n}', d.name).replace('{r}', roleLbl(r))) + ' <span class="num">' + esc(d.at) + '</span>';
    if (d.dec === 'REJECT' && d.note) line += '<div style="margin-top:4px">' + esc(t('wrWhy').replace('{why}', d.note)) + '</div>';   // 04/12: reject reason on its own line under the action
    return line;
  }
  function infoModal(iv) {   // 03/12: penalty row click (Maker / Checker / Approver cards) = read-only info, Close only; waive part = the latest request only
    var e = entOf(iv), w = iv.wr;
    var kv = function (k, v, cls) { return '<div><span class="k">' + k + '</span><span class="v' + (cls ? ' ' + cls : '') + '">' + v + '</span></div>'; };
    var res = '';
    if (w) {
      res = lastAct(iv);   // 04/12: who acted last (name, role, date) only; no row while nobody has acted
    }
    return '<div class="veil" id="veil"><div class="modal fs-modal"><h3>' + t('wrInvTitle') + ' · <span class="num">' + iv.id + '</span> ' + pill(iv) + '</h3>' +
      '<div class="kv">' + kv(t('ppvColEnt'), esc(entName(e)) + '<div class="fs-sub num">' + iv.ent + '</div>') + kv(t('pwTier'), window.__rcmsPw.tierLbl(iv)) +
      kv(t('pwTranche'), esc(window.__rcmsPw.trLbl(e, iv))) + kv(t('ppvColAmt'), fmt(iv.amt) + ' LAK', 'num') + kv(t('ppvIssued'), iv.iss || '-', 'num') + kv(t('ppvDue'), iv.due || '-', 'num') +
      (w ? kv(t('wrReason'), esc(w.reason)) + kv(t('wrColReqBy'), esc(w.byName) + ' (Maker) <span class="num">' + esc(w.at) + '</span>') + (res ? kv(t('wrResult'), res) : '') : '') + '</div>' +
      '<div class="acts" style="margin-top:16px"><button class="btn ghost" data-close>' + t('ppvClose') + '</button></div></div></div>';
  }
  var _vModal2 = vModal;
  vModal = function () {
    var m = S.modal;
    if (m && m.type === 'wrclaim') {
      var civ = invOf(m.inv); if (!civ) return '';
      var item = '<b><span class="num">' + esc(civ.id) + '</span> · ' + esc(entName(entOf(civ))) + '</b>';
      return '<div class="veil" id="veil"><div class="modal" style="max-width:460px"><h3>' + t('wrClTitle') + '</h3>' +
        '<p>' + t('wrClMsg').replace('{item}', item).replace('{min}', '<b class="num">15</b>').replace('{role}', roleLbl(S.role)) + '</p>' +
        '<div class="acts"><button class="btn" data-wrclaimok="' + civ.id + '">' + t('ppvClOk') + '</button><button class="btn ghost" data-wrclaimno="' + civ.id + '">' + t('cancel') + '</button></div></div></div>';
    }
    if (m && m.type === 'wrinfo') { var fiv = invOf(m.inv); return fiv ? infoModal(fiv) : ''; }
    if (!m || m.type !== 'wrreview') return _vModal2.apply(this, arguments);
    var iv = invOf(m.inv); if (!iv || !iv.wr) return '';
    var e = entOf(iv), w = iv.wr, can = mine(iv), on = can && S.wrRev === iv.id;
    var kv = function (k, v, cls) { return '<div><span class="k">' + k + '</span><span class="v' + (cls ? ' ' + cls : '') + '">' + v + '</span></div>'; };
    var foot = on
      ? '<button class="btn" data-wrdo="approve">' + t('ppvApprove') + '</button><button class="btn danger" data-wrdo="reject">' + t('ppvReject') + '</button><button class="btn ghost" data-close>' + t('ppvClose') + '</button>'
      : (can ? '<button class="btn" data-wrclaim="' + iv.id + '">' + t('ppvReview') + '</button>' : '') + '<button class="btn ghost" data-close>' + t('ppvClose') + '</button>';
    return '<div class="veil" id="veil"><div class="modal fs-modal"><h3>' + t('wrRevTitle') + ' · <span class="num">' + iv.id + '</span> ' + stPill(iv) + '</h3>' +
      '<div class="fs-slip"><span class="fs-ico">' + luSvg('badgePercent') + '</span><div><b>' + t('wrAmtLbl') + ' <span class="num">' + fmt(iv.amt) + ' LAK</span></b><div class="fs-sub">' + t('pwFull') + '</div></div></div>' +
      '<div class="wr-why"><div class="wr-why-h">' + t('wrReason') + '</div><div class="wr-why-t">' + esc(w.reason) + '</div>' +   // 03/12: reason right under the amount, plain style
      '<div class="wr-why-by">' + esc(w.byName) + ' (Maker) <span class="num">' + esc(w.at) + '</span></div></div>' +
      '<div class="kv">' + kv(t('ppvColEnt'), esc(entName(e)) + '<div class="fs-sub num">' + iv.ent + '</div>') + kv(t('ppvColInv'), '<span class="num">' + iv.id + '</span> · ' + window.__rcmsPw.tierLbl(iv)) +
      kv(t('pwTranche'), esc(window.__rcmsPw.trLbl(e, iv))) + kv(t('ppvColAmt'), fmt(iv.amt) + ' LAK', 'num') + kv(t('ppvIssued'), iv.iss || '-', 'num') + kv(t('ppvDue'), iv.due || '-', 'num') +
      (lastAct(iv) ? kv(t('wrResult'), lastAct(iv)) : '') + '</div>' +   // 04/12: Waive result instead of History (no history table in the backend)
      (on ? '<div class="field" style="margin-top:14px"><label>' + t('ppvReasonLbl') + '</label><textarea rows="3" data-wrrsn placeholder="' + esc(t('wrRejPh')) + '">' + esc(S.wrReason || '') + '</textarea>' +
        (S.wrErr ? '<div class="fs-err">' + t('ppvReasonErr') + '</div>' : '') + '</div>' : '') +
      '<div class="acts" style="margin-top:16px">' + foot + '</div></div></div>';
  };

  var _bind = bind;
  bind = function () {
    _bind.apply(this, arguments);
    var each = function (q, fn) { document.querySelectorAll(q).forEach(fn); }, $1 = function (q) { return document.querySelector(q); };
    var at = function () { return TODAY + ' ' + TIME; };
    each('[data-wrreq]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.modal = { type: 'wrreq', inv: b.dataset.wrreq, reason: '' }; render(); }; });
    each('[data-wrtab]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.wrTab = b.dataset.wrtab; render(); }; });
    each('[data-wropen]', function (r) { r.onclick = function (ev) { ev.stopPropagation(); S.wrRev = null; S.wrReason = ''; S.wrErr = false; S.modal = { type: 'wrreview', inv: r.dataset.wropen }; render(); }; });
    each('[data-wrinfo]', function (r) { r.onclick = function (ev) { if (ev.target.closest && ev.target.closest('button, a')) return; S.modal = { type: 'wrinfo', inv: r.dataset.wrinfo }; render(); }; });
    each('[data-wrclaim]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.modal = { type: 'wrclaim', inv: b.dataset.wrclaim }; render(); }; });
    each('[data-wrclaimok]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.wrRev = b.dataset.wrclaimok; S.modal = { type: 'wrreview', inv: S.wrRev }; render(); }; });
    each('[data-wrclaimno]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.modal = { type: 'wrreview', inv: b.dataset.wrclaimno }; render(); }; });   // Cancel: back to the read-only modal
    each('[data-wrrsn]', function (ta) { ta.oninput = function () { S.wrReason = ta.value; }; });
    each('[data-wrdo]', function (b) {
      b.onclick = function (ev) {
        ev.stopPropagation();
        var piv = S.modal && invOf(S.modal.inv); if (!piv || !piv.wr || S.wrRev !== piv.id) return;
        var role = S.role === 'approver' ? 'approver' : 'checker', done = function () { S.modal = null; S.wrRev = null; S.wrReason = ''; S.wrErr = false; };
        if (b.dataset.wrdo === 'reject') {
          var why = (S.wrReason || '').trim();
          if (!why) { S.wrErr = true; render(); return; }
          piv.wr[role] = { name: who().n, at: at(), dec: 'REJECT', note: why }; piv.wr.st = 'REJECTED'; piv.wr.rejRole = role;   // straight back to the Maker, invoice stays PENDING
          done(); render(); toast(t('wrRejd'), t('wrRejdS'), false); return;
        }
        piv.wr[role] = { name: who().n, at: at(), dec: 'APPROVE', note: '' };
        if (role === 'checker') { piv.wr.st = 'CHECKED'; done(); render(); toast(t('wrFwd'), t('wrFwdS'), true); return; }
        piv.wr.st = 'APPROVED'; piv.status = 'WAIVED'; piv.waivedBy = 'approver'; piv.waiveReason = piv.wr.reason; piv.waivedAt = TODAY;
        done(); render(); toast(t('wrDone'), t('wrDoneS'), true);
      };
    });
    var m = S.modal; if (!m) return;
    var iv = invOf(m.inv);
    if (m.type === 'wrreq') {
      var ta = $1('#wrReason'), ok = $1('#wrOk');
      if (ta) ta.oninput = function () { m.reason = ta.value; };
      if (ok) ok.onclick = function () {
        var why = (m.reason || '').trim(); if (!iv) return;
        if (!why) { m.err = true; render(); return; }   // DEC-396: inline error as the other modals
        // 03/12: one waive record per invoice; a new request replaces the rejected one (only the latest reason is kept)
        iv.wr = { st: 'REQUESTED', byName: who().n, at: at(), reason: why };
        S.modal = null; toast(t('wrSent'), t('wrSentS'), true); render();
      };
    }
  };
})();

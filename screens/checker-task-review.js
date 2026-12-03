/* screens/checker-task-review.js - Checker-only parts of the review page (vTask itself is ONE definition in shared/task-review.js and calls window.__rcmsRv.ckTask).
   Screen states: screens/checker-task-review.states.js.
   - 11/11 Checker gate (meeting with พี่ทีม / พี่หยก): basis total = sum of payAmt() over the request items (appraised for firm-appraised assets, declared for MOIC / cash / labour).
     Total below the round's minimum -> orange alert above Case detail + "Below required" tag on the Amount submitted label + "Verify & forward" disabled (Return / Reject stay).
     ONETIME with 30% <= total < outstanding -> blue info alert; "Verify & forward" turns the task into INSTALLMENT instalment 1.
     Only tasks that carry tk.ptype are gated (every real submission does; the seeded demo tasks have none).
   - 17/11 real-sync: "Reject cancelled" note (the Approver cancelled this request's reject) above the page.
   Moved here from shared/task-review.js on 23/11 (stage B3); the bind wrap is the only [data-fwd] handler wrapper, so its place in the chain does not matter. */
(function () {
  'use strict';
  var X = window.__rcmsRv = window.__rcmsRv || {};
  Object.assign(D.en, {
    ckBelowTag: 'Below required', ckAlertT: 'Below the amount required for this round',
    ckAlertB: 'Total after appraisal {amt} LAK is below the required {min} LAK ({rule}). It cannot be forwarded - return it so the owner can add assets or correct the values, or reject it.',
    ckRule30: 'minimum 30% for Declaration 1', ckRuleOut: 'the remaining capital for Declaration 2',
    ckBtnTip: 'Total is below the amount required for this round',
    ckInfo: 'Below the outstanding capital: when forwarded, this request becomes Declaration 1 (Declaration 2 = {rest} LAK, must complete the rest).',
    ckPtChg: 'Payment type changed: One-time → Instalment (total below the outstanding capital)', hlPtChg: 'Payment type changed'
  });
  Object.assign(D.lo, {
    ckBelowTag: 'ຕ່ຳກວ່າທີ່ກຳນົດ', ckAlertT: 'ຕ່ຳກວ່າຍອດທີ່ຕ້ອງການສຳລັບຮອບນີ້',
    ckAlertB: 'ຍອດລວມຫຼັງປະເມີນ {amt} ກີບ ຕ່ຳກວ່າຍອດທີ່ຕ້ອງການ {min} ກີບ ({rule}). ບໍ່ສາມາດສົ່ງຕໍ່ໄດ້ - ກະລຸນາສົ່ງກັບໃຫ້ເຈົ້າຂອງເພີ່ມຊັບສິນ ຫຼື ແກ້ໄຂມູນຄ່າ ຫຼື ປະຕິເສດຄຳຮ້ອງ.',
    ckRule30: 'ຂັ້ນຕ່ຳ 30% ສຳລັບການແຈ້ງຄັ້ງທີ 1', ckRuleOut: 'ທຶນຄົງເຫຼືອສຳລັບການແຈ້ງຄັ້ງທີ 2',
    ckBtnTip: 'ຍອດລວມຕ່ຳກວ່າຍອດທີ່ຕ້ອງການສຳລັບຮອບນີ້',
    ckInfo: 'ຕ່ຳກວ່າທຶນຄົງຄ້າງ: ເມື່ອສົ່ງຕໍ່ ຄຳຮ້ອງນີ້ຈະກາຍເປັນການແຈ້ງຄັ້ງທີ 1 (ການແຈ້ງຄັ້ງທີ 2 = {rest} ກີບ ຕ້ອງແຈ້ງໃຫ້ຄົບ).',
    ckPtChg: 'ປ່ຽນປະເພດການຊຳລະ: ຄັ້ງດຽວ → ແບ່ງງວດ (ຍອດລວມຕ່ຳກວ່າທຶນຄົງຄ້າງ)', hlPtChg: 'ປ່ຽນປະເພດການຊຳລະ'
  });

  function nz(v) { return Number(v) || 0; }
  // null = no gate (not the Checker stage, or a seeded task without tk.ptype)
  function gate(tk) {
    if (!tk || tk.stage !== 'checker' || S.role !== 'checker' || !tk.ptype || !tk.ent) return null;
    var e = tk.ent, total = tk.pays ? payTotal(tk.pays) : nz(tk.amt);
    var base = nz(tk.capAtSubmit) || e.cap, out = Math.max(0, base - e.paid);   // outstanding capital at submit
    var trRow = tk.tr && X.tr ? X.tr.calc(e).filter(function (r) { return r.id === tk.tr; })[0] : null;
    if (trRow) out = trRow.out;   // 20/11 D3: a request of one tranche is measured against that tranche (DEC-240), not the whole enterprise
    var c = e.capChg && e.capChg[e.capChg.length - 1];
    var min30 = (e.paid > 0 && c) ? Math.round((c.to - c.from) * 0.3) : Math.round(base * 0.3);   // = rvSplitMin(e): 30% of the new capital (of the increase when something was already paid)
    var req, rule;   // DEC-235 (19/11, DEC-216): Declaration 1 >= 30% of the round (not cumulative); Declaration 2 must complete the rest
    if (tk.ptype === 'ONETIME') { req = min30; rule = 'ckRule30'; }   // tk.rvMin of a one-time request is the full outstanding amount, so it is not used here
    else {
      // 20/11 D3: rvMin 0 = submitted while another request of the enterprise (same tranche) was still open (DEC-197 / DEC-235: Declaration 2 filed before
      // Declaration 1 is approved) -> Declaration 2, required = outstanding minus those other requests
      var others = (S.tasks || []).filter(function (x) { return x !== tk && x.ent === e && (tk.tr || '') === (x.tr || ''); }).reduce(function (a, x) { return a + nz(x.amt); }, 0);
      var rm = nz(tk.rvMin), inst = rm > 0 ? (rm < out ? 1 : 2) : (e.paid > 0 || others > 0 ? 2 : 1);
      req = rm > 0 ? rm : (inst === 1 ? min30 : Math.max(0, out - others)); rule = inst === 1 ? 'ckRule30' : 'ckRuleOut';
    }
    var below = total < req;
    return { total: total, req: req, out: out, rule: rule, below: below, partial: tk.ptype === 'ONETIME' && !below && total < out, rest: Math.max(0, out - total) };
  }
  function alertBox(cls, ic, title, body) {
    return '<div class="ck-alert ' + cls + '" role="alert"><span class="ck-ic">' + luSvg(ic) + '</span><div class="ck-body">' + (title ? '<div class="ck-t">' + title + '</div>' : '') + '<div class="ck-d">' + body + '</div></div></div>';
  }
  // alert above Case detail: below the minimum (warn) / ONETIME that becomes Declaration 1 (info)
  function alert(g) {
    if (!g || (!g.below && !g.partial)) return '';
    if (g.below) return alertBox('ck-warn', 'triangleAlert', esc(t('ckAlertT')),
      esc(t('ckAlertB')).replace('{amt}', '<b class="num">' + fmt(g.total) + '</b>').replace('{min}', '<b class="num">' + fmt(g.req) + '</b>').replace('{rule}', esc(t(g.rule))));
    return alertBox('ck-info', 'info', '', esc(t('ckInfo')).replace('{rest}', '<b class="num">' + fmt(g.rest) + '</b>'));
  }
  // 17/11 real-sync: the Approver cancelled this request's reject -> note with the Approver's internal note
  function cancelNote(tk) {
    if (S.role !== 'checker' || tk.stage !== 'checker' || tk.rvRejPending || !tk.trail || !tk.ent) return '';
    var tr = tk.trail.filter(function (x) { return x.act && x.act.en === D.en.mxHistRejCancel; }).pop();
    if (!tr) return '';
    var hh = (tk.ent.hist || []).filter(function (x) { return x.st === 'rejectcancel' && x.internal; }).pop();
    if (!hh) return '';
    var who = String(tr.who || '').replace(/ \(Approver\)$/, '');
    return '<div class="rv-banner warn mx-rjr" data-rvstate="cancelinfo"><span class="ni">' + luSvg('triangleAlert') + '</span><div class="nt"><b class="rv-bh1">' + t('rsCancelTitle') + '</b>' +
      '<div class="rv-bmut">' + esc(who) + ' · <span class="num">' + esc(tr.at || hh.d || '') + '</span></div>' +
      '<div class="rv-bsub"><b>' + t('rsIntNote') + ':</b> ' + esc(hh.internal) + '</div></div></div>';
  }
  X.ckTask = { gate: gate, alert: alert, cancelNote: cancelNote, belowTag: function () { return ' <span class="ck-tag">' + esc(t('ckBelowTag')) + '</span>'; } };

  // ONETIME below the outstanding capital: on Verify & forward the request becomes Instalment 1 (instalment cards: 1 = forwarded total in review, 2 = the rest due)
  function toInstalment(tk, g) {
    var e = tk.ent, me = who().n;
    tk.ptype = 'INSTALLMENT'; delete tk.rvInstNo;
    (e.hist || []).forEach(function (h) { if (h && h.ref === tk.ref && h.st === 'pending') h.pt = 'INSTALLMENT'; });
    if (X.assignInstNo) X.assignInstNo(e);   // 20/11 D2: instalment no. by the shared rule (not hardcoded 1)
    tk.rvInstNo = tk.rvInstNo || 1;
    // 11/11: instalment 1 = the forwarded total (in review), instalment 2 = the rest (due); the plan stashed at submit is dropped
    delete e.rvInstsBak;
    e.insts = [{ no: 1, amt: tk.amt, state: 'review', meta: { lo: 'ສົ່ງກວດສອບແລ້ວ 04/08/2026 09:47', en: 'Sent for verification on 04/08/2026 09:47' } },
      { no: 2, amt: g.rest, state: 'due', meta: { lo: 'ຍັງບໍ່ມີການຊຳລະ', en: 'No payment received yet' } }];
    var ev = { lo: D.lo.ckPtChg, en: D.en.ckPtChg };
    tk.trail.push({ who: me + ' (Checker)', act: ev, at: '04/08/2026 10:03' });
    e.hist.push({ d: '04/08/2026', a: ev, m: '', v: 0, u: me, f: '-', ch: '', st: 'appraisal', rvk: ['hlPtChg', 'p-rev'] });
  }
  /* 24/11 DEC-262 + DEC-067: Approve (data-fwd, "Verify & forward") opens a confirm modal "Forward to approver?" with an optional comment.
     The comment goes on the "Verified by the Checker" history row (h.internal, staff only like the Return / Reject internal note): shown by historySection
     (shared/capital-common.js) in the Capital tab under the Verified line and in the Approval History tab's Note column. Cancel closes with no change. */
  Object.assign(D.en, {
    ckFwTitle: 'Forward to approver?', ckFwText: 'The request is verified and sent to the Approver. The comment is saved in the request\'s History.',
    ckFwCmt: 'Comment', ckFwPh: 'Add a comment for the History', ckFwOk: 'Forward', ckFwCmtLbl: 'Checker comment'
  });
  Object.assign(D.lo, {
    ckFwTitle: 'ສົ່ງຕໍ່ຫາຜູ້ອະນຸມັດບໍ?', ckFwText: 'ຄຳຂໍຈະຖືກກວດສອບແລ້ວສົ່ງຕໍ່ໃຫ້ຜູ້ອະນຸມັດ. ຄຳເຫັນຈະຖືກບັນທຶກໃນປະຫວັດຂອງຄຳຂໍ.',
    ckFwCmt: 'ຄຳເຫັນ', ckFwPh: 'ເພີ່ມຄຳເຫັນໃນປະຫວັດ', ckFwOk: 'ສົ່ງຕໍ່', ckFwCmtLbl: 'ຄຳເຫັນຂອງ Checker'
  });
  var _vModal = vModal;
  vModal = function () {
    var m = S.modal;
    if (m && m.type === 'ckFwd') {
      return '<div class="veil" id="veil"><div class="modal" style="max-width:460px"><h3>' + t('ckFwTitle') + '</h3><p>' + t('ckFwText') + '</p>' +
        '<div class="field" style="margin-top:12px;margin-bottom:8px"><label>' + t('ckFwCmt') + '</label>' +
        '<textarea id="ckFwdCmtTxt" rows="3" placeholder="' + esc(t('ckFwPh')) + '">' + esc(S.ckFwdCmt || '') + '</textarea></div>' +
        '<div class="acts" style="margin-top:14px"><button class="btn" data-ckfwdok="1">' + t('ckFwOk') + '</button>' +
        '<button class="btn ghost" data-close>' + t('cancel') + '</button></div></div></div>';
    }
    return _vModal();
  };
  /* 01/12 DEC-336: a To-verify request opened by a row click is read-only (S.taskRo = row index); its page content starts with a claim bar (X.claimBar) holding a text button "Review" (no icon, data-ckrvstart).
     The click handler and the claim modal live in screens/checker-dashboard.js (Start reviewing sets S.taskRo = null = the decidable page; Cancel stays read-only).
     Forwarded rows (stage 'approve') and the Super Admin view get no button. vTask (shared/task-review.js) passes no header slot, so shell is wrapped for the one call. */
  var _vTask = vTask;
  vTask = function () {
    var tk = S.tasks[S.taskI];
    if (!tk || tk.stage !== 'checker' || S.role !== 'checker' || S.ro || S.taskRo !== S.taskI || X.selfActed(tk)) return _vTask.apply(this, arguments);   // DEC-323: a request this person submitted as Maker gets no claim bar
    var _shell = shell;
    shell = function (title, crumb, inner, right, sub) { return _shell(title, crumb, X.claimBar('cbCk', '<button class="btn" data-ckrvstart="1">' + t('ckOpen') + '</button>') + inner, right, sub); };   // 01/12: claim bar = first element of the page content
    try { return _vTask.apply(this, arguments); } finally { shell = _shell; }
  };
  var _bind = bind, fwdOld = null;
  bind = function () {
    _bind();
    document.querySelectorAll('[data-fwd]').forEach(function (b) {
      fwdOld = b.onclick;   // the existing forward logic (upstream handler), run by the modal's Forward button
      b.onclick = function () {
        var tk = S.tasks[S.taskI], g = gate(tk);
        if (g && g.below) return;   // gate (the button is disabled; this guards a stale handler)
        S.ckFwdCmt = ''; S.modal = { type: 'ckFwd' }; render();
      };
    });
    var cm = document.getElementById('ckFwdCmtTxt'); if (cm) cm.oninput = function () { S.ckFwdCmt = cm.value; };
    document.querySelectorAll('[data-ckfwdok]').forEach(function (b) {
      b.onclick = function (ev) {
        var tk = S.tasks[S.taskI], g = gate(tk), cmt = (S.ckFwdCmt || '').trim();
        if (!tk || (g && g.below)) { S.modal = null; return render(); }
        if (g && g.partial) toInstalment(tk, g);
        var e = tk.ent, n = e.hist ? e.hist.length : 0;
        S.modal = null; S.ckFwdCmt = '';
        var res = fwdOld && fwdOld.call(b, ev);
        if (cmt) for (var k = n; k < e.hist.length; k++) if (e.hist[k] && /Verified by the Checker/.test((e.hist[k].a || {}).en || '')) e.hist[k].internal = cmt;
        return res;
      };
    });
  };
})();

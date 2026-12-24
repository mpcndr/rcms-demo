/* shared/penalty-waive.js - Penalty waive (16/11) and its removal on the task page (DEC-215/216): waive / proof modals.
   Serves enterprise-detail, checker-task-review, approver-task-review, owner-invoices.
   Load order: build-order.json. Each "// ==== from patches/<file>" section is code moved from that old patch file (23/11, no logic change);
   a section marked "(part)" is one piece of a split file, and "dup" helpers in it are copies of tiny helpers of that old file. */
// ==== from patches/zzzzzzzzzz-penalty-waive-2026-11-16.js (part; + the 19/11 dec215-216 Approver rule: no waive modal) ====
/* Shared patch (both designs): 16/11 customer answers (Agenda 2) - penalty waive + walk-in proof of payment.
   Loads after zzzzzzzzz-no-capital (name order). Wrap pattern; in-memory state only; upstream (Repo/FE/rcms-demo-app) untouched.
   DEC-098: a penalty CAN be waived by the MOIC Checker and the Approver (button in their case page). System fees (APB) can NOT be waived (DEC-073).
            Our PROPOSAL (not confirmed): reason required, full waive only.
   DEC-123 (16/11 later): the proof now goes Checker -> Approver, see zzzzzzzzzzz-penalty-review-2026-11-16.js (iv.pr review record); the 'no verifier' wording below is superseded.
   DEC-099: walk-in (owner does not self-serve): the MOIC Maker's only penalty action = "Upload proof of payment". Who verifies the proof is OPEN -> only a
            pending state (status PROOF_SENT), no verify / approve control anywhere.
   A  Checker + Approver case page: "Penalties" card before the decide card - built by vTask (shared/task-review.js); DEC-215: read-only for the Approver.
   B  Waive modal S.modal={type:'pwaive',inv}.   C  Maker detail penalty card: "Upload proof of payment" per PENDING row.
   D  Proof modal S.modal={type:'pproof',inv}.   E  PROOF_SENT pill (rvStatusPill) + Owner My Invoices row (no Pay button).
   @vars: D, LU
   F  17/11: seedTasks puts ELN-2025-1016 (3 pending penalties) in the Checker queue as CAP-202608-000961, so the Waive card is reachable from the menu.
   @patches: vModal, bind
*/
(function () {
  'use strict';
  var TODAY = '04/08/2026', BANK_FILE = 'bank-slip.pdf', BANK_SIZE = '312 KB';

  Object.assign(D.en, {
    pwCard: 'Penalties', pwAction: 'Action', pwWaive: 'Waive', pwBy: 'Waived by {who} · {why}', pwChecker: 'Checker', pwApprover: 'Approver',
    pwFeeNote: 'System fees (APB) cannot be waived — only penalties.',
    pwTitle: 'Waive penalty', pwFull: 'Full amount is waived', pwReason: 'Reason *', pwReasonPh: 'Why is this penalty waived?',
    pwProp: 'Proposal', pwPropTip: 'Proposal: reason required, full waive only — awaiting confirmation', pwPropTxt: 'Proposal: reason required, full waive only — awaiting confirmation',
    pwTranche: 'Tranche', pwTier: 'Late period', pwAmt: 'Amount', pwInv: 'Reference',   /* 24/12 11:08 DEC-403: Tier -> Late period, Invoice -> Reference */ pwDone: 'Penalty waived', pwDoneS: 'The penalty is no longer outstanding',
    ppWalkin: 'Walk-in: if the owner does not pay by QR themselves, upload the proof of payment.', ppBtn: 'Upload proof of payment',
    ppTitle: 'Upload proof of payment', ppLead: 'Pay this penalty, then upload the payment slip. The Checker verifies it.', ppSlip: 'Upload payment slip', ppErr: 'Upload the payment slip', ppOk: 'Submit', ppNoteL: 'Note', ppNote: 'Note (optional)', ppNotePh: 'e.g. paid in cash at the counter', ppRemove: 'Remove',
    ppSent: 'Proof sent · pending check', ppSentTip: 'Waiting for the Checker, then the Approver (DEC-123, status names are a proposal)', ppDone: 'Proof uploaded — pending check', ppDoneS: 'It goes to the Checker, then the Approver',
    ppFile: 'Proof: {f}'
  });
  Object.assign(D.lo, {
    pwCard: 'ຄ່າປັບໄໝ', pwAction: 'ການດຳເນີນການ', pwWaive: 'ຍົກເວັ້ນ', pwBy: 'ຍົກເວັ້ນໂດຍ {who} · {why}', pwChecker: 'Checker', pwApprover: 'Approver',
    pwFeeNote: 'ຄ່າທຳນຽມລະບົບ (APB) ບໍ່ສາມາດຍົກເວັ້ນໄດ້ — ຍົກເວັ້ນໄດ້ສະເພາະຄ່າປັບໄໝ.',
    pwTitle: 'ຍົກເວັ້ນຄ່າປັບໄໝ', pwFull: 'ຍົກເວັ້ນເຕັມຈຳນວນ', pwReason: 'ເຫດຜົນ *', pwReasonPh: 'ເປັນຫຍັງຈຶ່ງຍົກເວັ້ນຄ່າປັບໄໝນີ້?',
    pwProp: 'ຂໍ້ສະເໜີ', pwPropTip: 'ຂໍ້ສະເໜີ: ບັງຄັບເຫດຜົນ, ຍົກເວັ້ນເຕັມຈຳນວນເທົ່ານັ້ນ — ລໍຖ້າການຢືນຢັນ', pwPropTxt: 'ຂໍ້ສະເໜີ: ບັງຄັບເຫດຜົນ, ຍົກເວັ້ນເຕັມຈຳນວນເທົ່ານັ້ນ — ລໍຖ້າການຢືນຢັນ',
    pwTranche: 'ສ່ວນທຶນ', pwTier: 'ໄລຍະຊ້າ', pwAmt: 'ຈຳນວນເງິນ', pwInv: 'ເລກອ້າງອີງ', pwDone: 'ຍົກເວັ້ນຄ່າປັບໄໝແລ້ວ', pwDoneS: 'ຄ່າປັບໄໝນີ້ບໍ່ຄ້າງຊຳລະແລ້ວ',
    ppWalkin: 'ລູກຄ້າມາເຄົາເຕີ: ຖ້າເຈົ້າຂອງບໍ່ຊຳລະດ້ວຍ QR ເອງ ໃຫ້ອັບໂຫຼດຫຼັກຖານການຊຳລະ.', ppBtn: 'ອັບໂຫຼດຫຼັກຖານການຊຳລະ',
    ppTitle: 'ອັບໂຫຼດຫຼັກຖານການຊຳລະ', ppLead: 'ຊຳລະຄ່າປັບໄໝນີ້ ແລ້ວອັບໂຫຼດສະລິບການຊຳລະ. Checker ຈະກວດສອບ.', ppSlip: 'ອັບໂຫຼດສະລິບການຊຳລະ', ppErr: 'ກະລຸນາອັບໂຫຼດສະລິບການຊຳລະ', ppOk: 'ສົ່ງ', ppNoteL: 'ໝາຍເຫດ', ppNote: 'ໝາຍເຫດ (ບໍ່ບັງຄັບ)', ppNotePh: 'ເຊັ່ນ ຊຳລະເງິນສົດທີ່ເຄົາເຕີ', ppRemove: 'ລຶບອອກ',
    ppSent: 'ສົ່ງຫຼັກຖານແລ້ວ · ລໍຖ້າກວດສອບ', ppSentTip: 'ລໍຖ້າ Checker ແລ້ວຕໍ່ດ້ວຍ Approver (DEC-123, ຊື່ສະຖານະເປັນຂໍ້ສະເໜີ)', ppDone: 'ອັບໂຫຼດຫຼັກຖານແລ້ວ — ລໍຖ້າກວດສອບ', ppDoneS: 'ສົ່ງຕໍ່ໃຫ້ Checker ແລ້ວ Approver',
    ppFile: 'ຫຼັກຖານ: {f}'
  });

  // lucide badge-percent (the real lucide path data); upload / info / triangleAlert already exist in LU
  LU.qrCode = '<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>';
  LU.receipt = '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>';
  LU.badgePercent = '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m15 9-6 6"/><path d="M9 9h.01"/><path d="M15 15h.01"/>';
  function invOf(id) { return S.invs.filter(function (x) { return x.id === id; })[0]; }
  function trLbl(e, iv) { return window.__rcmsPw.trLbl(e, iv); }   // shared/task-review.js (Penalties card)
  function tierLbl(iv) { return window.__rcmsPw.tierLbl(iv); }
  function dropWaiveModal() { if (S.role === 'approver' && S.modal && S.modal.type === 'pwaive') S.modal = null; }   // DEC-215 (19/11): only the Checker waives

  /* E: Owner My Invoices - Status / Action columns live in review-2026-11-06.js vOwnerDash (16/11 user review) */

  /* B + D: modals */
  function summary(iv, e) {
    if (iv.kind === 'sysfee') {   // 21/12 DEC-386: rejected submission fee slip -> Invoice, Ref no (the held request), Type, Amount + the reject reason + View request
      return '<div class="pw-sum"><span class="k">' + t('pwInv') + '</span><b class="num">' + iv.id + '</b>' +
        (iv.task ? '<span class="k">' + t('invSubReq') + '</span><b class="num">' + esc(iv.task) + '</b>' : '') +
        '<span class="k">' + t('invTyHead') + '</span><span>' + t('invTySub') + '</span><span class="k">' + t('pwAmt') + '</span><b class="num">' + fmt(iv.amt) + ' LAK</b></div>' +
        /* 21/12 DEC-387: no reason box here - the return reason is the banner of the request page (View request) */
        (iv.task ? '<div style="margin:0 0 12px"><button type="button" class="btn ghost sm" data-sbfview="' + esc(iv.id) + '">' + luSvg('fileText') + t('sbfViewReq') + '</button></div>' : '');
    }
    return '<div class="pw-sum"><span class="k">' + t('pwInv') + '</span><b class="num">' + iv.id + '</b>' +
      (e ? '<span class="k">' + t('pwTranche') + '</span><span>' + esc(trLbl(e, iv)) + '</span>' : '') +
      '<span class="k">' + t('pwTier') + '</span><span>' + tierLbl(iv) + '</span><span class="k">' + t('pwAmt') + '</span><b class="num">' + fmt(iv.amt) + ' LAK</b></div>';
  }
  var _vModalPw = vModal;
  vModal = function () {
    dropWaiveModal();
    var m = S.modal, iv = m && (m.type === 'pwaive' || m.type === 'pproof') ? invOf(m.inv) : null;
    if (!iv) return _vModalPw();
    var e = S.ents.filter(function (x) { return x.id === iv.ent; })[0];
    if (m.type === 'pwaive') {
      var ok = !!(m.reason || '').trim();
      return '<div class="veil" id="veil"><div class="modal"><h3>' + t('pwTitle') + '<span class="pw-prop" title="' + esc(t('pwPropTip')) + '">' + t('pwProp') + '</span></h3>' +
        summary(iv, e) + '<div class="hint" style="margin:-4px 0 10px">' + t('pwFull') + '</div>' +
        '<div class="field"><label>' + t('pwReason') + '</label><textarea id="pwReason" rows="3" placeholder="' + esc(t('pwReasonPh')) + '">' + esc(m.reason || '') + '</textarea></div>' +
        '<div class="pw-propt">' + t('pwPropTxt') + '</div>' +
        '<div class="acts" style="margin-top:14px"><button class="btn danger" id="pwOk" data-pwok="1"' + (ok ? '' : ' disabled') + '>' + t('confirm') + '</button><button class="btn ghost" data-close>' + t('cancel') + '</button></div></div></div>';
    }
    /* 21/12 16:41 DEC-394: same look as Request certificate / Submission fee (cs-up): lead, key-value rows, Upload payment slip (drop zone + file chip with x),
       Note, Close / Submit; Submit without a file = the inline error (no disabled button) */
    var row = function (k, v, cls) { return '<div><span class="k">' + k + '</span><span class="v' + (cls ? ' ' + cls : '') + '">' + v + '</span></div>'; };
    return '<div class="veil" id="veil"><div class="modal cs-up"><h3>' + t('ppTitle') + '</h3><p>' + t('ppLead') + '</p>' +
      '<div class="kv">' + row(t('cEnt'), esc(e ? (lang === 'lo' ? e.name : e.nameEn || e.name) : '')) + row(t('pwInv'), esc(iv.id), 'num') +
      (e ? row(t('pwTranche'), esc(trLbl(e, iv))) : '') + row(t('pwTier'), tierLbl(iv)) + row(t('pwAmt'), fmt(iv.amt) + ' LAK', 'num') + '</div>' +
      '<div class="field" style="margin-top:16px"><label>' + t('ppSlip') + '</label>' +
      '<div class="drop" data-ppdrop="1" role="button" tabindex="0"><span class="dropIcon">' + luSvg('upload') + '</span><b>' + t('dropT') + '</b></div>' +
      (m.file ? '<div class="cs-file"><span>' + esc(m.file) + ' · ' + BANK_SIZE + '</span><button type="button" class="cs-frm" data-pprm="1" aria-label="' + esc(t('ppRemove')) + '">' + luSvg('x') + '</button></div>' : '') +
      (m.err ? '<div class="hint err">' + t('ppErr') + '</div>' : '') + '</div>' +
      '<div class="field" style="margin-top:12px"><label for="ppNote">' + t('ppNoteL') + '</label><textarea id="ppNote" rows="3" placeholder="' + esc(t('ppNotePh')) + '">' + esc(m.note || '') + '</textarea></div>' +
      '<div class="acts" style="margin-top:16px"><button class="btn" data-ppok="1">' + t('ppOk') + '</button><button class="btn ghost" data-close>' + t('close') + '</button></div></div></div>';   // .acts is row-reverse: Close / Submit
  };

  var _bindPw = bind;
  bind = function () {
    dropWaiveModal();
    _bindPw();
    var $1 = function (s) { return document.querySelector(s); }, all = function (s) { return document.querySelectorAll(s); };
    all('[data-waive]').forEach(function (b) { b.onclick = function () { S.modal = { type: 'pwaive', inv: b.getAttribute('data-waive'), reason: '' }; render(); }; });
    all('[data-pproof]').forEach(function (b) { b.onclick = function () { S.modal = { type: 'pproof', inv: b.getAttribute('data-pproof'), file: '', note: '' }; render(); }; });
    var m = S.modal;
    if (!m) return;
    if (m.type === 'pwaive') {
      var ta = $1('#pwReason'), ok = $1('#pwOk');
      if (ta) ta.oninput = function () { m.reason = ta.value; if (ok) ok.disabled = !ta.value.trim(); };
      if (ok) ok.onclick = function () {
        var iv = invOf(m.inv), why = (m.reason || '').trim();
        if (!iv || !why) return;
        iv.status = 'WAIVED'; iv.waivedBy = S.role; iv.waiveReason = why; iv.waivedAt = TODAY;
        S.modal = null; toast(t('pwDone'), t('pwDoneS'), true); render();
      };
    }
    if (m.type === 'pproof') {
      var nt = $1('#ppNote'); if (nt) nt.oninput = function () { m.note = nt.value; };
      var dr = $1('[data-ppdrop]'); if (dr) dr.onclick = function () { m.file = BANK_FILE; m.err = false; render(); };
      var rm = $1('[data-pprm]'); if (rm) rm.onclick = function () { m.file = ''; render(); };
      var go2 = $1('[data-ppok]');
      if (go2) go2.onclick = function () {
        var iv = invOf(m.inv); if (!iv) return;
        if (!m.file) { m.err = true; render(); return; }   // DEC-394: inline error as Request certificate
        if (iv.kind === 'sysfee' && window.__rcmsRv.sbfReupload) { window.__rcmsRv.sbfReupload(iv, m.file, (m.note || '').trim()); S.modal = null; toast(t('sbfReSent'), t('sbfReSentS'), true); render(); return; }   // 21/12 DEC-386
        iv.status = 'PROOF_SENT'; iv.proofFile = m.file; iv.proofAt = TODAY; iv.proofNote = (m.note || '').trim();
        if (window.__rcmsPen) window.__rcmsPen.create(iv, S.role === 'owner' ? 'owner' : 'maker', m.file, iv.proofNote);   // 16/11 DEC-123: review record for the Checker -> Approver (zzzzzzzzzzz-penalty-review)
        S.modal = null; toast(t('ppDone'), t('ppDoneS'), true); render();
      };
    }
  };
})();

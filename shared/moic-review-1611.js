/* shared/moic-review-1611.js - 16/11 MOIC review: certificate data (window.__rcmsRv.mx for screens.js), reject-pending pills, the Approver confirm / certificate modals and their buttons.
   Serves approver-dashboard, approver-task-review, enterprise-detail, owner-capital-detail, documents-viewers.
   Load order: build-order.json. Each "// ==== from patches/<file>" section is code moved from that old patch file (23/11, no logic change);
   a section marked "(part)" is one piece of a split file, and "dup" helpers in it are copies of tiny helpers of that old file. */
// ==== from patches/zzzzzzzzzzzz-moic-1611-2026-11-16.js (part; dup helpers: X, ent, trInfo, certNo, rejPendPill, certData, TODAY, certOf) ====
/* Shared patch (both designs): 16/11 MOIC answers (Tim's evening update), DEC-133 .. DEC-143. DEC-132 (Labour like an asset) was removed 17/11 by DEC-174: Labour flows like Cash again (DEC-029). Sorts last, so it wraps everything else. Every item is OUR PROPOSAL / placeholder
   until the team confirms; names and thresholds are marked "placeholder" below. In-memory state only, upstream (Repo/FE/rcms-demo-app) untouched.
   DEC-134 TIN           every "Registration no." label is "TIN" (D keys); the displayed value is a derived 10-digit TIN (tinOf(id), '00' + digits of the ELN id) in every text node of the page
                         (DOM pass after render); the id stays the data key. Search matches the TIN (listCard vals; Maker list filter translates a full TIN typed in the TIN field).
                         TODO DEC-134: sign-up input placeholders still read ELN-2025-xxxx; typed values are still ELN ids; the QR verify modal input; no real TIN in seed data.
   DEC-136 Preview cert  Approver, request that brings its capital TRANCHE to 100% (DEC-138 follow-up: certificates are per tranche): "Preview certificate" button, modal type 'certPreview'
                         (PDF-viewer look, unsigned = "PREVIEW - NOT SIGNED" watermark), "Approve & sign" stays disabled until S.rvPreviewed[ref]. Done modal shows "Signed & stamped".
   DEC-138 Under 100%    request does not complete its tranche: button "Approve" (no preview / OTP), no certificate. Info line says which path applies.
                         (18/11 DEC-198 / DEC-202: no Preview certificate / Approve & sign / confirm modal any more - the page is in screens/approver-task-review.js.)
   DEC-138 per tranche   certificates per tranche: e.certs = [{tr, no, amt, at, by}] (derived from history when absent); "Capital certificates" card on the Owner and staff detail pages.
   DEC-139 notes         Return + Reject modals: "Internal note (staff only)" + "External note (shown to Owner)"; staff banners / history show both with labels (t() maps rvReason for staff);
                         Owner surfaces keep showing the external note only.
   DEC-133 Reject        Checker "Reject" does not close the request: task.rvRejPending = {ext,int,by,at}, stage -> approve, hist row st 'rejectpending' (staff only), queue pill REJECT_PENDING.
                         Approver: "Confirm reject" (runs the normal reject handler) / "Cancel reject" (modal, note required, back to the Checker queue, placeholder: restarts at the Checker).
                         DEVIATION from the brief: the pending state lives on the TASK, not on e.rvRej (e.rvRej is read as a final reject by the banner, notifications and history code).
   DEC-142 Stepper       stepCircles re-enabled (copy of upstream) for the read-only Ministry viewer ONLY (S.ro, corrected 17/11): task page and request View page. Steps (placeholder): Submitted, Appraisal (only when an Asset item goes to an in/out-network firm; DEC-174), Checker, Approver, Completed.
   DEC-143 Ageing        Checker + Approver queues: "Submitted" column + age badge in calendar days (>=5 yellow, >=10 red, placeholder), oldest first, legend under the table. Demo "today" is the app's fixed
                         date 04/08/2026; seeded tasks are re-dated 2 / 6 / 12 days back in seedTasks.
   DEC-141 Viewer        ACCTS 'viewer' = Approver alias (S.role stays 'approver', S.ro = true); body class .ro-mode hides actions; "View only" badge in the top bar.
   DEC-135 (partial)     Maker enterprise list: Cash / Asset / Labour columns from a deterministic split (labour always "-", tooltip "Not provided by eBRS yet").
   DEC-137 superseded by DEC-200 (18/11): no shareholders in the declare flow
   DEC-144 Reject menu   17/11 call with BE: a SEPARATE Approver menu "Awaiting Approve Reject" (S.dashTab 'rejq', right after the Awaiting-approval menu, count shown). It lists only tasks with
                         rvRejPending (same list card as the Approver queue: columns, Submitted + age badge + legend, REJECT_PENDING pill). The normal queue ('queue') and its count no longer show them.
                         After Cancel-ok or Approve the Approver lands on 'rejq'. Viewer (S.ro) sees the menu; rows open read-only. No Checker-side "my pending rejects" list (unresolved).
                         Overview KPI "Awaiting my approval" (count, value, next-up note) also leaves pending rejects out.
                         17/11 pm (user): the 'rejq' rows carry NO REJECT_PENDING pill after the enterprise (every row is a reject); three seeded pending rejects (2 / 6 / 12 days) show the
                         age colours. Checker "Awaiting approval" (ckAtAp) gets a Status column (before "By"): "Awaiting approval" or the REJECT_PENDING pill, instead of the pill after the name.
   DEC-145 Reject review 17/11: Approver task page of a pending reject: the decide card has ONLY "Cancel" (class rv-ret, data-mxrejcancel, existing cancel modal) and "Approve" (class '', data-mxrejconfirm,
                         existing confirm logic), each with a title tooltip. The Checker's reject reason is a component at the TOP of the page (above the stepper): heading, Checker + date, External note,
                         Internal note, and a provisional tag "Position & layout pending BE agreement" (open question 8 in questions-to-ask.md). Viewer: no buttons. Cancel modal note rule unchanged.
   @vars: D, S, LU, ACCTS, OWNER_ENTS
   @patches: vModal, bind
   (the rules above for t, render, menus, vApproverDash, who, switchRole, reset, shell, vList, listCard, vTask, vTxDetail, vDetail, vOwnerDash, approve, the seeds, historySection and vQueue
    live in those functions' single definitions since 23/11 stage B1-B6; this file keeps the texts, the certificate data / preview and the modals + handlers below)
*/
(function () {
  'use strict';
  var X = window.__rcmsRv = window.__rcmsRv || {};
  var TODAY = '04/08/2026';   // the demo's fixed "now" (same constant the upstream app uses)

  /* =================== text =================== */
  Object.assign(D.en, {
    /* DEC-134 */
    regNo: 'TIN', fltRegNo: 'TIN', kwPh: 'Search by name or TIN', search: 'Search by name or TIN', suRegNo: 'Enterprise TIN',
    qrVerifyNote: 'No login required · search by name or TIN',
    /* DEC-139 */
    reasonIntLbl: 'Internal note (staff only)', reasonExtLbl: 'External note (shown to Owner)', rvRejReason: 'External note (shown to Owner)',
    rvIntNote: 'Internal note (staff only): ', mxExtBanner: 'External note (shown to Owner): ',
    /* DEC-136 / 138 */
    mxPreviewCert: 'Preview certificate', mxApproveSign: 'Approve & sign', mxPreviewFirst: 'Preview the certificate first',
    mxConfT: 'Approve this payment?', mxConfMsg: 'Approve this payment? {tr} will be {pct}% paid. No certificate is issued until this tranche is 100% paid.',
    mxPdfPage: 'Page 1 / 1', mxWm: 'PREVIEW – NOT SIGNED', mxCertTitle: 'Capital deposit certificate', mxOrg: 'Lao PDR · Ministry of Industry and Commerce',
    mxCertNo: 'Certificate no.', mxTranche: 'Capital tranche', mxPaidPct: 'Total paid (this tranche)', mxSignBox: 'Signature', mxStampBox: 'Stamp',
    mxSignedMark: 'Signed & stamped', mxSignedBy: 'Signed by', mxPdfZoomIn: 'Zoom in', mxPdfZoomOut: 'Zoom out', mxPdfClose: 'Close',
    mxCertCard: 'Capital certificates', mxCTranche: 'Tranche', mxCAmt: 'Amount (LAK)', mxCSigned: 'Signed', mxCSigner: 'Signed by', mxCDoc: 'Certificate',
    mxCNone: 'No certificate yet ({pct}% paid)', mxCView: 'View', mxCDl: 'Download', mxCType: 'Capital type',
    /* DEC-133 */
    hlRejPend: 'Reject requested', hlRejCancel: 'Reject cancelled', stRejPend: 'Pending reject',
    mxRejReqBtn: 'Send reject request', mxRejHint: 'A reject by the Checker must be confirmed by the Approver. The Owner sees Pending reject until then.',
    mxRejReqDone: 'Reject request sent', mxRejReqDoneS: 'Waiting for the Approver to confirm',
    mxRejBanner: 'The Checker {name} asks to reject {ref}', mxRejBannerS: 'Confirm to close the request and notify the Owner, or cancel to send it back to the Checker queue.',
    mxConfirmRej: 'Confirm reject', mxCancelRej: 'Cancel reject', mxCancelRejT: 'Cancel the reject request',
    mxCancelRejHint: 'The request goes back to the Checker queue as a new pending item (placeholder: the flow restarts at the Checker).',
    mxCancelNote: 'Note (staff only) *', mxCancelDone: 'Reject cancelled', mxCancelDoneS: 'The request is back in the Checker queue',
    mxHistRejReq: 'Reject requested by Checker', mxHistRejCancel: 'Reject cancelled by Approver',
    /* DEC-144 / 145 */
    mxMenuRejQ: 'Awaiting Approve Reject', mxRejQTitle: 'Awaiting Approve Reject', mxRejQEmpty: 'No reject requests waiting for approval',
    mxRjrHead: "Checker's reject reason", mxRjrTag: 'Position & layout pending BE agreement',
    mxRjrTagTip: 'Open question 8 in questions-to-ask.md \u2014 top or bottom, and its look, to be agreed with BE',
    mxApproveRejTip: "Approve the Checker's reject (closes the request, notifies the Owner)", mxCancelRejTip: 'Cancel the reject (the request goes back to the Checker)',
    /* DEC-142 */
    mxStSubmitted: 'Submitted', mxStAppraisal: 'Appraisal', mxStChecker: 'Checker', mxStApprover: 'Approver', mxStCompleted: 'Completed', mxStReturned: 'Returned', mxStRejected: 'Rejected',
    /* DEC-143 */
    mxSubmitted: 'Submitted', mxAgeDays: '{n} d', mxAgeTip: 'Calendar days since submission', mxLegend5: '5+ days', mxLegend10: '10+ days',
    /* DEC-141 */
    mxViewOnly: 'View only',
    /* DEC-135 */
    mxNoEbrs: 'Not provided by eBRS yet',
  });
  Object.assign(D.lo, {
    regNo: 'TIN', fltRegNo: 'ເລກປະຈຳຕົວຜູ້ເສຍອາກອນ (TIN)', kwPh: 'ຄົ້ນຫາດ້ວຍຊື່ ຫຼື ເລກ TIN', search: 'ຄົ້ນຫາດ້ວຍຊື່ ຫຼື ເລກ TIN', suRegNo: 'ເລກປະຈຳຕົວຜູ້ເສຍອາກອນ (TIN) ຂອງວິສາຫະກິດ',
    qrVerifyNote: 'ບໍ່ຈຳເປັນຕ້ອງເຂົ້າສູ່ລະບົບ · ຄົ້ນຫາດ້ວຍຊື່ ຫຼື ເລກ TIN',
    reasonIntLbl: 'ໝາຍເຫດພາຍໃນ (ສະເພາະເຈົ້າໜ້າທີ່)', reasonExtLbl: 'ໝາຍເຫດພາຍນອກ (ສະແດງໃຫ້ Owner)', rvRejReason: 'ໝາຍເຫດພາຍນອກ (ສະແດງໃຫ້ Owner)',
    rvIntNote: 'ໝາຍເຫດພາຍໃນ (ສະເພາະເຈົ້າໜ້າທີ່): ', mxExtBanner: 'ໝາຍເຫດພາຍນອກ (ສະແດງໃຫ້ Owner): ',
    mxPreviewCert: 'ເບິ່ງໃບຢັ້ງຢືນກ່ອນ', mxApproveSign: 'ອະນຸມັດ ແລະ ລົງລາຍເຊັນ', mxPreviewFirst: 'ກະລຸນາເບິ່ງໃບຢັ້ງຢືນກ່ອນ',
    mxConfT: 'ອະນຸມັດການຊຳລະນີ້ບໍ?', mxConfMsg: 'ອະນຸມັດການຊຳລະນີ້ບໍ? {tr} ຈະຊຳລະແລ້ວ {pct}%. ຍັງບໍ່ອອກໃບຢັ້ງຢືນຈົນກວ່າງວດນີ້ຈະຄົບ 100%.',
    mxPdfPage: 'ໜ້າ 1 / 1', mxWm: 'ຕົວຢ່າງ – ຍັງບໍ່ໄດ້ລົງລາຍເຊັນ', mxCertTitle: 'ໃບຢັ້ງຢືນການຝາກທຶນ', mxOrg: 'ສປປ ລາວ · ກະຊວງອຸດສາຫະກຳ ແລະ ການຄ້າ',
    mxCertNo: 'ເລກທີ່ໃບຢັ້ງຢືນ', mxTranche: 'ງວດທຶນ', mxPaidPct: 'ຊຳລະແລ້ວທັງໝົດ (ງວດນີ້)', mxSignBox: 'ລາຍເຊັນ', mxStampBox: 'ຕາປະທັບ',
    mxSignedMark: 'ລົງລາຍເຊັນ ແລະ ປະທັບຕາແລ້ວ', mxSignedBy: 'ລົງລາຍເຊັນໂດຍ', mxPdfZoomIn: 'ຂະຫຍາຍ', mxPdfZoomOut: 'ຫຍໍ້', mxPdfClose: 'ປິດ',
    mxCertCard: 'ໃບຢັ້ງຢືນທຶນ', mxCTranche: 'ງວດ', mxCAmt: 'ຈຳນວນເງິນ (ກີບ)', mxCSigned: 'ລົງລາຍເຊັນ', mxCSigner: 'ລົງລາຍເຊັນໂດຍ', mxCDoc: 'ໃບຢັ້ງຢືນ',
    mxCNone: 'ຍັງບໍ່ມີໃບຢັ້ງຢືນ (ຊຳລະແລ້ວ {pct}%)', mxCView: 'ເບິ່ງ', mxCDl: 'ດາວໂຫຼດ', mxCType: 'ປະເພດທຶນ',
    hlRejPend: 'ຂໍປະຕິເສດ', hlRejCancel: 'ຍົກເລີກການປະຕິເສດ', stRejPend: 'ປະຕິເສດ – ລໍຖ້າອະນຸມັດ',
    mxRejReqBtn: 'ສົ່ງຄຳຂໍປະຕິເສດ', mxRejHint: 'ການປະຕິເສດຂອງ Checker ຕ້ອງໃຫ້ Approver ຢືນຢັນ. Owner ຈະເຫັນ ປະຕິເສດ – ລໍຖ້າອະນຸມັດ ຈົນກວ່າຈະຢືນຢັນ.',
    mxRejReqDone: 'ສົ່ງຄຳຂໍປະຕິເສດແລ້ວ', mxRejReqDoneS: 'ລໍຖ້າ Approver ຢືນຢັນ',
    mxRejBanner: 'Checker {name} ຂໍປະຕິເສດຄຳຂໍ {ref}', mxRejBannerS: 'ຢືນຢັນເພື່ອປິດຄຳຂໍ ແລະ ແຈ້ງ Owner ຫຼື ຍົກເລີກເພື່ອສົ່ງກັບໄປຄິວ Checker.',
    mxConfirmRej: 'ຢືນຢັນປະຕິເສດ', mxCancelRej: 'ຍົກເລີກການປະຕິເສດ', mxCancelRejT: 'ຍົກເລີກຄຳຂໍປະຕິເສດ',
    mxCancelRejHint: 'ຄຳຂໍຈະກັບໄປຄິວ Checker ເປັນລາຍການລໍຖ້າໃໝ່ (ຂໍ້ສະເໜີ: ເລີ່ມຂັ້ນຕອນໃໝ່ທີ່ Checker).',
    mxCancelNote: 'ໝາຍເຫດ (ສະເພາະເຈົ້າໜ້າທີ່) *', mxCancelDone: 'ຍົກເລີກການປະຕິເສດແລ້ວ', mxCancelDoneS: 'ຄຳຂໍກັບໄປຢູ່ຄິວ Checker',
    mxHistRejReq: 'Checker ຂໍປະຕິເສດ', mxHistRejCancel: 'Approver ຍົກເລີກການປະຕິເສດ',
    mxMenuRejQ: 'Awaiting Approve Reject', mxRejQTitle: 'Awaiting Approve Reject', mxRejQEmpty: 'ບໍ່ມີຄຳຂໍປະຕິເສດທີ່ລໍຖ້າອະນຸມັດ',
    mxRjrHead: 'ເຫດຜົນທີ່ Checker ຂໍປະຕິເສດ', mxRjrTag: 'ຕຳແໜ່ງ ແລະ ໜ້າຕາ ລໍຖ້າຕົກລົງກັບ BE',
    mxRjrTagTip: 'ຄຳຖາມຄ້າງຂໍ້ 8 ໃນ questions-to-ask.md \u2014 ຢູ່ເທິງ ຫຼື ລຸ່ມ ແລະ ໜ້າຕາ ຕ້ອງຕົກລົງກັບ BE',
    mxApproveRejTip: 'ອະນຸມັດການປະຕິເສດຂອງ Checker (ປິດຄຳຂໍ ແລະ ແຈ້ງ Owner)', mxCancelRejTip: 'ຍົກເລີກການປະຕິເສດ (ຄຳຂໍກັບໄປຫາ Checker)',
    mxStSubmitted: 'ຍື່ນຄຳຂໍ', mxStAppraisal: 'ປະເມີນມູນຄ່າ', mxStChecker: 'Checker', mxStApprover: 'Approver', mxStCompleted: 'ສຳເລັດ', mxStReturned: 'ສົ່ງກັບ', mxStRejected: 'ປະຕິເສດ',
    mxSubmitted: 'ວັນທີຍື່ນ', mxAgeDays: '{n} ມື້', mxAgeTip: 'ຈຳນວນມື້ປະຕິທິນນັບແຕ່ວັນຍື່ນ', mxLegend5: '5 ມື້ຂຶ້ນໄປ', mxLegend10: '10 ມື້ຂຶ້ນໄປ',
    mxViewOnly: 'ອ່ານຢ່າງດຽວ',
    mxNoEbrs: 'ຍັງບໍ່ມີຂໍ້ມູນຈາກ eBRS',
  });
  [['eye', '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>'],
    ['x', '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'],
    ['zoomIn', '<circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="11" x2="11" y1="8" y2="14"/><line x1="8" x2="14" y1="11" y2="11"/>'],
    ['zoomOut', '<circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="8" x2="14" y1="11" y2="11"/>'],
    ['eyeOff2', '']].forEach(function (p) { if (!LU[p[0]]) LU[p[0]] = p[1]; });
  function ent(id) { return S.ents.filter(function (e) { return e.id === id; })[0]; }
  var tinOf = rvTinOf;   // core/helpers.js
  X.tinOf = tinOf;
  function trInfo(tk) {   // the capital tranche a request pays, and where it stands after this approval
    var e = tk.ent, rows = X.tr.calc(e), id = tk.tr;
    if (!id) { var r0 = rows.filter(function (q) { return q.out > 0; })[0]; id = r0 ? r0.id : 'T1'; }
    var row = rows.filter(function (q) { return q.id === id; })[0] || rows[0], after = row.paid + (tk.amt || 0);
    return { id: id, row: row, lbl: L(row.lbl), pct: Math.min(100, Math.round(after / row.cap * 100)), full: after >= row.cap };
  }
  function certNo(e, trId) { return 'CERT-' + e.id.replace(/\D/g, '') + '-' + trId; }
  function certOf(e, r) {   // stored certificate of a fully paid tranche, else derived from the history
    var rec = (e.certs || []).filter(function (c) { return c.tr === r.id; })[0];
    if (rec) return rec;
    var h = (e.hist || []).filter(function (x) { return x.tr === r.id && x.st === 'complete' && Number(x.v) > 0; }).slice(-1)[0] || (e.hist || []).filter(function (x) { return x.st === 'complete' && Number(x.v) > 0; }).slice(-1)[0];
    return { tr: r.id, no: certNo(e, r.id), amt: r.cap, at: h ? h.d : r.due, by: 'ຫົວໜ້າພະແນກ' };
  }

  /* =================== viewer role (DEC-141) =================== */
  // viewer role (DEC-141): ACCTS entry, who(), switchRole() and the login mapping are in shell/accounts.js
  function rejPendPill() { return '<span class="pill p-rejp" title="REJECT_PENDING">' + t('stRejPend') + '</span>'; }
  X.rejPendPill = rejPendPill;   // 21/11: the d2 list wrapper (own closure) reuses it
  var _rowPill = X.rowPill;   // 20/11 D1: Capital & history row of a pending reject shows REJECT_PENDING to the Checker / Approver (21/11 DEC-246: Owner / Maker too)
  X.rowPill = function (r) {
    if (r && (r.st === 'pending' || r.st === 'approved') && r.ref && (S.role === 'checker' || S.role === 'approver' || S.role === 'owner' || S.role === 'maker')) {
      var tk = S.tasks.filter(function (q) { return q.ref === r.ref; })[0];
      if (tk && tk.rvRejPending) return rejPendPill();
    }
    return _rowPill ? _rowPill.apply(this, arguments) : null;
  };

  /* =================== modals: certificate PDF viewer, confirm, cancel reject, Checker reject wording =================== */
  function certData(tk) {
    var e = tk.ent, ti = trInfo(tk);
    return { ref: tk.ref, no: certNo(e, ti.id), ent: e.name, reg: e.id, tr: ti.lbl, mode: tk.mode, amt: tk.amt, pct: 100, by: '', at: '' };
  }
  function certPage(c, signed, z) {
    var row = function (k, v) { return '<div class="mx-pr"><span class="k">' + k + '</span><span class="v">' + v + '</span></div>'; };
    var zf = (z || 100) / 100;
    return '<div class="mx-pgw" style="width:' + Math.round(560 * zf) + 'px;height:' + Math.round(760 * zf) + 'px"><div class="mx-page" style="transform:scale(' + zf + ')">' +
      (signed ? '' : '<div class="mx-wm">' + t('mxWm') + '</div>') +
      '<div class="mx-pg-h"><div class="mx-seal">MOIC</div><div><div class="mx-pg-org">' + t('mxOrg') + '</div><div class="mx-pg-ti">' + t('mxCertTitle') + '</div></div></div>' +
      '<div class="mx-pg-body">' + row(t('mxCertNo'), '<span class="num">' + esc(c.no) + '</span>') + row(t('cEnt'), esc(c.ent)) +
      row(t('regNo'), '<span class="num">' + tinOf(c.reg) + '</span>') + row(t('mxTranche'), esc(c.tr || '-')) +
      (c.ref ? row(t('cCapNo'), '<span class="num">' + esc(c.ref) + '</span>') : '') + (c.mode ? row(t('mxCType'), modeLbl(c.mode)) : '') +
      row(t('ciAmt'), '<span class="num">' + fmt(c.amt) + '</span>') + row(t('mxPaidPct'), '<b>' + (c.pct || 100) + '%</b>') +
      (signed ? row(t('ciAt'), '<span class="num">' + esc(c.at) + '</span>') : '') + '</div>' +
      '<div class="mx-pg-sig"><div class="mx-box"><div class="mx-bl">' + t('mxSignBox') + '</div>' + (signed ? '<div class="mx-sign">' + esc(c.by) + '</div><div class="mx-bs">' + esc(c.at) + '</div>' : '') + '</div>' +
      '<div class="mx-box stamp"><div class="mx-bl">' + t('mxStampBox') + '</div>' + (signed ? '<div class="mx-stamp">MOIC<br>' + luSvg('signature') + '</div>' : '') + '</div></div></div></div>';
  }
  var _vModal = vModal;
  vModal = function () {
    var m = S.modal;
    if (m && m.type === 'certPreview') {
      var c = m.cert || {}, name = 'capital-certificate-' + String(c.ref || c.no || 'CAP').replace(/[^A-Za-z0-9-]/g, '') + '.pdf', z = S.mxZoom || 100;
      return '<div class="veil" id="veil"><div class="mx-pdf" role="dialog"><div class="mx-pdftb"><span class="mx-pdfn">' + luSvg('fileText') + '<b>' + esc(name) + '</b></span>' +
        '<span class="mx-pdfpg">' + t('mxPdfPage') + '</span><span class="mx-pdfz"><button type="button" data-mxzoom="-25" title="' + esc(t('mxPdfZoomOut')) + '">' + luSvg('zoomOut') + '</button>' +
        '<span class="num">' + z + '%</span><button type="button" data-mxzoom="25" title="' + esc(t('mxPdfZoomIn')) + '">' + luSvg('zoomIn') + '</button></span>' +
        (m.signKey && !m.signed ? '<button type="button" class="btn sm ghost mx-signgo" data-close>' + t('cancel') + '</button><button type="button" class="btn sm mx-signgo" data-mxsignstart="1">' + luSvg('signature') + t('mxSignBtn') + '</button>' : '') +   // the unsigned preview carries the Sign button (was the approver-signing vModal wrap)
        '<button type="button" class="mx-pdfx" data-close title="' + esc(t('mxPdfClose')) + '">' + luSvg('x') + '</button></div>' +
        '<div class="mx-pdfbody">' + certPage(c, !!m.signed, z) + '</div></div></div>';
    }
    if (m && m.type === 'mxCancelRej') {
      return '<div class="veil" id="veil"><div class="modal"><h3>' + t('mxCancelRejT') + '</h3><div class="hint" style="margin:-4px 0 10px">' + t('mxCancelRejHint') + '</div>' +
        '<div class="field"><label>' + t('mxCancelNote') + '</label><textarea id="mxCancelTxt" rows="3">' + esc(S.mxCancelNote || '') + '</textarea></div>' +
        (m.err ? '<div class="hint err">' + m.err + '</div>' : '') +
        '<div class="acts" style="margin-top:14px"><button class="btn" data-mxcancelok="1">' + t('confirm') + '</button><button class="btn ghost" data-close>' + t('cancel') + '</button></div></div></div>';
    }
    // (DEC-133 Checker reject-request wording: rvReject modal in shared/declare-form.js; DEC-136 signed mark: 'done' modal in shared/task-review.js)
    return _vModal();
  };

  /* =================== handlers =================== */
  var _bind = bind;
  bind = function () {
    _bind();
    var $1 = function (s) { return document.querySelector(s); }, all = function (s, f) { Array.prototype.slice.call(document.querySelectorAll(s)).forEach(f); };
    var cur = function () { return S.tasks[S.taskI]; };
    // (DEC-136 Preview certificate / DEC-138 confirm modal removed 23/11: DEC-198 / DEC-202 dropped both buttons; Approve is handled in shared/approver-signing.js)
    all('[data-mxzoom]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.mxZoom = Math.max(50, Math.min(200, (S.mxZoom || 100) + Number(b.getAttribute('data-mxzoom')))); render(); }; });
    // certificates list / done modal: open the signed PDF viewer, download the mock PDF
    var certFrom = function (key) {
      if (key === 'done') return S.modal && S.modal.cert ? Object.assign({}, S.modal.cert, { reg: S.modal.cert.reg }) : null;
      var p = key.split('|'), e = ent(p[0]), r = e && X.tr.calc(e).filter(function (q) { return q.id === p[1]; })[0];
      if (!r) return null;
      var c = certOf(e, r), rec = (e.certs || []).filter(function (q) { return q.tr === r.id; })[0] || {};
      return { ref: rec.ref || '', no: c.no, ent: e.name, reg: e.id, tr: L(r.lbl), mode: rec.mode || '', amt: c.amt, pct: 100, by: c.by, at: c.at };
    };
    all('[data-mxcertview]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); var c = certFrom(b.getAttribute('data-mxcertview')); if (!c) return; S.mxZoom = 100; S.modal = { type: 'certPreview', cert: c, signed: true }; render(); }; });
    all('[data-mxcertdl]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); var c = certFrom(b.getAttribute('data-mxcertdl')); if (!c) return; var nm = 'capital-certificate-' + c.no.replace(/[^A-Za-z0-9-]/g, '') + '.pdf'; rvSaveBlob(rvMockPdf(nm), nm); }; });
    // DEC-133: the Checker's reject only asks the Approver
    all('[data-rvrejok]', function (b) {
      var old = b.onclick;
      b.onclick = function (ev) {
        if (S.role !== 'checker') return old && old.call(b, ev);
        if (!(S.rvRejExt || '').trim()) { S.modal.err = t('errRequired'); return render(); }
        var x = cur(); if (!x) { S.modal = null; return render(); }
        var e = x.ent, ext = S.rvRejExt.trim(), int = (S.rvRejInt || '').trim(), by = who().n;
        x.rvRejPending = { ext: ext, int: int, by: by, at: TODAY };
        x.stage = 'approve';
        x.trail.push({ who: by + ' (Checker)', act: { lo: D.lo.mxHistRejReq + ' - ' + D.lo.mxRejReqDoneS, en: D.en.mxHistRejReq + ' - awaiting the Approver' }, at: TODAY + ' 11:20' });
        e.hist.push({ d: TODAY, a: { lo: D.lo.mxHistRejReq + ' - ' + ext, en: D.en.mxHistRejReq + ' - ' + ext }, m: '', v: 0, u: by, f: '-', ch: '', internal: int, st: 'rejectpending', rvk: ['hlRejPend', 'p-warn'], ref: x.ref });   // 20/11 D2: ref
        S.rvRejExt = ''; S.rvRejInt = ''; S.modal = null;
        toast(t('mxRejReqDone'), t('mxRejReqDoneS')); go('dash');
      };
    });
    all('[data-mxrejconfirm]', function (b) {   // finalize through the normal reject handler, then restore the Checker as the rejecting party
      b.onclick = function () {
        var x = cur(), p = x && x.rvRejPending; if (!x || !p) return;
        S.dashTab = 'rejq';   // DEC-144: after confirming, the Approver lands back on the Awaiting Approve Reject list
        S.rvRejExt = p.ext; S.rvRejInt = p.int; S.modal = { type: 'rvReject', err: '' }; render();
        var ok = $1('[data-rvrejok]'); if (!ok || !ok.onclick) return;
        var e = x.ent; ok.onclick();
        if (e.rvRej && e.rvRej.ref === x.ref) { e.rvRej.by = p.by; e.rvRej.stage = 'checker'; }
        var hh = e.hist[e.hist.length - 1]; if (hh && hh.st === 'rejected') hh.rvBy = 'checker';
      };
    });
    all('[data-mxrejcancel]', function (b) { b.onclick = function () { S.mxCancelNote = ''; S.modal = { type: 'mxCancelRej', err: '' }; render(); }; });
    var ct = $1('#mxCancelTxt'); if (ct) ct.oninput = function () { S.mxCancelNote = ct.value; };
    all('[data-mxcancelok]', function (b) {
      b.onclick = function () {
        if (!(S.mxCancelNote || '').trim()) { S.modal.err = t('errRequired'); return render(); }
        var x = cur(); if (!x) { S.modal = null; return render(); }
        var e = x.ent, note = S.mxCancelNote.trim(), by = who().n;
        delete x.rvRejPending; x.stage = 'checker';   // placeholder: restarts at the Checker, the submit date (and so the age) is kept
        x.trail.push({ who: by + ' (Approver)', act: { lo: D.lo.mxHistRejCancel, en: D.en.mxHistRejCancel }, at: TODAY + ' 11:40' });
        e.hist.push({ d: TODAY, a: { lo: D.lo.mxHistRejCancel + ' - ' + note, en: D.en.mxHistRejCancel + ' - ' + note }, m: '', v: 0, u: by, f: '-', ch: '', internal: note, st: 'rejectcancel', rvk: ['hlRejCancel', 'p-idle'], ref: x.ref });   // 20/11 D2: ref
        S.mxCancelNote = ''; S.modal = null; S.dashTab = 'rejq';
        toast(t('mxCancelDone'), t('mxCancelDoneS'), true); go('dash');
      };
    });
  };

  X.mx = { certData: certData, trInfo: trInfo, tinOf: tinOf };   // for screens.js
})();

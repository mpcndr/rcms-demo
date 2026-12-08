/* shared/capital-flow.js - Capital request flow engine (08/11): valuation jobs, drafts, owner notifications, appraised values (payAmt), window.__rcmsRv.preSubmit / postSubmit / partSubmit hooks.
   Serves owner-declare-payment, maker-declare-payment, owner-drafts, valfirm-jobs, request-view, checker/approver task review.
   Load order: build-order.json. Each "// ==== from patches/<file>" section is code moved from that old patch file (23/11, no logic change);
   a section marked "(part)" is one piece of a split file, and "dup" helpers in it are copies of tiny helpers of that old file. */
// ==== from patches/review-2026-11-08-z-capital-flow.js (part; dup helpers: X, DATE, taskOf, copy, fill, ev2, logEv, syncHist, retCount, draftsOf, visDrafts, multiTr, draftFor, overOf) ====
/* Shared patch (both designs): 08/11 review of the Capital payment flow (asset -> valuer -> Checker -> Approver, drafts).
   Loads last (name sorts after the other 08/11 patches). Uses the wrap pattern; the hooks it needs inside review-2026-11-06.js are exported on
   window.__rcmsRv (rowPill / jobDone / notify are consumed there; draftPre / draftPost / partResubmit by X.preSubmit / postSubmit / partSubmit in shared/declare-form.js, restoreInsts / pendSum / dbPill ... are read here).
   LOCAL mockup layer; upstream (Repo/FE/rcms-demo-app) is untouched. In-memory state only.
   @vars: D
   @patches: payAmt, bind
   (the F-rules below for vFin, regDetailCard, vOwnerList, bizNotifs, historySection, vValJobDetail, vTxDetail, render, menus, vMakerDash live in those functions' single
    definitions since 23/11 stage B1-B6, in the file of their screen; this file keeps the texts, the flow engine hooks and the handlers)
   Rules (IDs from the 08/11 brief):
     F1  Status chain shown to the owner (Capital tab pill, legend, tooltips). Asset: APPRAISAL_PENDING n/m (item status APPRAISAL_COMPLETED once valued) -> PENDING (Checker) -> APPROVED (Checker verified, Approver) -> COMPLETED. Cash / labour: PENDING -> APPROVED -> COMPLETED.
         Terminal: RETURNED, REJECTED. DRAFT (grey) for F8.
     F2  "Capital Under Review" (DEC-031) = sum of the enterprise's in-flight requests (task stages appraisal, checker, approve = APPRAISAL_PENDING / APPRAISAL_COMPLETED / PENDING / APPROVED); Outstanding Capital = cap - paid (DEC-032). rvPendSum sums tk.amt, and
         tk.amt is the appraised value once an item's job is done (F3). Drafts / returned / rejected are not in S.tasks, so they never count.
     F3  Appraised value replaces the declared amount: pay.appraised (payAmt() returns it), tk.amt = payTotal(pays), the hist row amount follows; the pay card
         shows the declared value struck through -> appraised value (+ tag). No page-level banner.
     F4  (DEC-023 owner-accept step withdrawn 08/11) Last valuation job done -> stage 'checker' straight away (Checker queue -> Approver), an approval-log event
         "appraisal completed - forwarded to the Checker" and an info-only owner notification (S.notif).
     F5  tk.rvMin = the minimum used at submit (rvInst().min). (11/11, DEC-056: the auto-Return when the appraised total < rvMin was removed - no code in this file or in the other patches
         returns a request automatically any more, and the valuation firm gets no min / disable / warning.) The minimum is enforced at the Checker instead: the gate in
         patches/zzzzzzzz-checker-gate-2026-11-11.js disables "Verify & forward" when the total after appraisal is below the amount required for the round.
     F6  Valuer job detail: "Return" shows on EVERY 'doing' job (11/11; DEC-054) + required-reason modal. 09/11-11/11: the firm's Return flags ONLY that asset (job status 'returned', pay.ret, reason shown to the owner);
         the request stays in the appraisal phase and the other assets are unaffected (no whole-request Return). On a seeded job (no rvTaskRef, no owner-side request) it only marks the job returned with the reason.
         No Reject for the valuer.
     F7  Return from Valuer / Checker / Approver goes to the owner / maker; resubmit restarts at 'appraisal' for asset requests (submit handler, unchanged) and
         creates new valuation jobs. Reject = Checker + Approver only. Owner notification on Return and Reject (window.__rcmsRv.notify).
     F8  (drafts are private to the creator side: d.byRole = owner | maker, see visDrafts) Declare: "Save draft" next to Submit (e.rvDrafts, id DRF-xxxx, savedAt); drafts are rows with a DRAFT pill in the Capital tab; a draft row opens a read-only Draft View page (S.tx.draft) with
         Edit draft / Delete draft; the edit form also has Delete draft. DEC-065 (09/11): at most ONE draft per enterprise per side (byRole) - Declare / "new request" opens
         (continues) the existing draft, Save draft updates it in place (same id); there is no multi-select / bulk delete;
         submitting a draft removes it and re-validates against the current state (in-progress request -> warning modal with "Submit anyway";
         split plan no longer allowed -> blocked with a message). Drafts count in no figure.
     F10 Maker "Drafts" sub-menu under Dashboard (DEC-035): S.dashTab === 'drafts' lists the drafts of every enterprise (newest first; one per enterprise), row -> Draft View (back returns here); no select mode.
     F9  Approval History tab: appraisal events (firm assigned, each firm's result declared -> appraised, forwarded to the Checker, auto-return / valuer return). */
(function () {
  'use strict';
  var X = window.__rcmsRv = window.__rcmsRv || {};
  var DATE = '04/08/2026';

  /* =================== text =================== */
  // TODO(i18n): the Lao strings are English placeholders, except where the brief gave Thai wording (reasons / appraisal notification).
  var EN = {
    hlAppr: 'Appraisal', cfAdjTag: 'adjusted to appraisal',
    cfApprNotifT: 'Appraisal of {ref} is complete - the request was sent to the Checker', cfApprNotifS: 'Total after appraisal: {amt} LAK. No action needed.',
    cfRetNotifT: 'Request {ref} was returned for correction', cfRejNotifT: 'Request {ref} was rejected',
    cfOverInfo: 'The total after appraisal exceeds the outstanding capital by {n} LAK - the request still goes ahead; submit a capital increase for the excess later.',
    cfEvAssigned: 'Valuation firm assigned: {firms}', cfEvAppr: 'Appraisal submitted by {firm}: declared {decl} -> appraised {apr} LAK', cfEvForward: 'Appraisal completed - forwarded to the Checker (total {amt} LAK)',
    cfValRet: 'Return', cfValRetTitle: 'Return this asset to the owner', cfValRetPh: 'Reason shown to the owner *', cfValRetDone: 'Asset returned to the owner', cfValRetDoneS: 'The owner can correct this asset and resubmit it; the other assets are not affected',
    valReturned: 'Returned to owner', cfValWait: 'Waiting for the owner to correct this asset', cfRetFlag: 'Returned', cfRetBy: 'Returned by {firm}',
    cfRetTip1: '1 asset in this request was returned by the valuation firm - edit it and resubmit', cfRetTipN: '{n} assets in this request were returned by the valuation firm - edit them and resubmit',
    cfAssetRetBanner: 'An asset was returned by the valuation firm - edit the returned asset and resubmit', cfAssetRetBannerStaff: 'An asset was returned by the valuation firm', cfAssetRetNotifT: 'An asset in request {ref} was returned by the valuation firm',
    cfEvAssetRet: 'Asset returned by {firm}: {asset}', cfEvAssetResub: 'Returned asset corrected and resubmitted to {firm}',
    cfPartTitle: 'Edit the returned asset', cfPartSub: 'Only the returned asset can be changed; the other items are locked.', cfPartTrail: 'Returned asset corrected and resubmitted',
    cfPartSent: 'Resubmitted to the valuation firm', cfPartSentS: 'Only the returned asset was sent again',
    cfSaveDraft: 'Save draft', cfDraftSaved: 'Draft saved', cfDraftSavedS: 'It is listed in the Capital tab with the DRAFT status',
    cfDraftRow: 'Draft', cfDelete: 'Delete', cfDelTitle: 'Delete this draft?', cfDelMsg: 'Draft {id} will be removed. This cannot be undone.', cfDelDone: 'Draft deleted',
    cfInProgTitle: 'Another request is in progress', cfInProgMsg: 'You already have request {ref} in progress. Submitting this draft creates another request.', cfSubmitAnyway: 'Submit anyway',
    cfSplitBad: 'This draft uses the Split plan, which is no longer available (a request or payment already exists). Edit the draft before submitting.',
    cfChain: 'Asset: Pending Appraisal > Appraised Completed > Pending Review (Checker) > Approved (Approver) > Completed  ·  Cash / labour: Pending Review > Approved > Completed  ·  Returned / Rejected end the request',
    cfSavedAt: 'Saved'
  };
  Object.assign(D.en, EN);
  Object.assign(D.lo, EN, {
    cfChain: 'ຊັບສິນ: ລໍຖ້າປະເມີນມູນຄ່າ > ປະເມີນມູນຄ່າສຳເລັດແລ້ວ > ລໍຖ້າພິຈາລະນາ (Checker) > ອະນຸມັດແລ້ວ (Approver) > ດຳເນີນການສຳເລັດແລ້ວ  ·  ເງິນສົດ / ແຮງງານ: ລໍຖ້າພິຈາລະນາ > ອະນຸມັດແລ້ວ > ດຳເນີນການສຳເລັດແລ້ວ  ·  ສົ່ງກັບໃຫ້ແກ້ໄຂ / ປະຕິເສດ ຈະສິ້ນສຸດຄຳຂໍ',
    cfApprNotifT: 'ຜົນປະເມີນ {ref} ສຳເລັດແລ້ວ — ຄຳຂໍຖືກສົ່ງໄປ Checker ແລ້ວ', cfApprNotifS: 'ຍອດລວມຫຼັງປະເມີນ: {amt} LAK. ບໍ່ຕ້ອງດຳເນີນການໃດ.',
    cfEvForward: 'ປະເມີນສຳເລັດ — ສົ່ງຕໍ່ໃຫ້ Checker (ຍອດລວມ {amt} LAK)',
    cfOverInfo: 'ຍອດຫຼັງປະເມີນເກີນທຶນຄ້າງຊຳລະ {n} LAK — ຄຳຂໍຍັງດຳເນີນຕໍ່ໄດ້ ສ່ວນເກີນໃຫ້ຍື່ນເພີ່ມທຶນພາຍຫຼັງ.'
  });
  Object.assign(D.lo, {
    cfValRetTitle: 'ສົ່ງຊັບສິນນີ້ກັບຄືນໃຫ້ເຈົ້າຂອງ', cfValRetPh: 'ເຫດຜົນທີ່ສະແດງໃຫ້ເຈົ້າຂອງ *', cfValRetDone: 'ສົ່ງຊັບສິນກັບຄືນໃຫ້ເຈົ້າຂອງແລ້ວ', cfValRetDoneS: 'ເຈົ້າຂອງສາມາດແກ້ໄຂຊັບສິນນີ້ແລ້ວສົ່ງໃໝ່ ຊັບສິນອື່ນບໍ່ໄດ້ຮັບຜົນກະທົບ',
    valReturned: 'ສົ່ງກັບໃຫ້ເຈົ້າຂອງ', cfValWait: 'ລໍຖ້າເຈົ້າຂອງແກ້ໄຂຊັບສິນນີ້', cfRetFlag: 'ຖືກສົ່ງກັບ', cfRetBy: 'ສົ່ງກັບໂດຍ {firm}',
    cfRetTip1: 'ຊັບສິນ {n} ລາຍການໃນຄຳຂໍນີ້ຖືກບໍລິສັດປະເມີນສົ່ງກັບ – ແກ້ໄຂແລ້ວສົ່ງໃໝ່', cfRetTipN: 'ຊັບສິນ {n} ລາຍການໃນຄຳຂໍນີ້ຖືກບໍລິສັດປະເມີນສົ່ງກັບ – ແກ້ໄຂແລ້ວສົ່ງໃໝ່',
    cfAssetRetBanner: 'ມີຊັບສິນຖືກບໍລິສັດປະເມີນສົ່ງກັບ — ແກ້ໄຂຊັບສິນທີ່ຖືກສົ່ງກັບແລ້ວສົ່ງໃໝ່', cfAssetRetBannerStaff: 'ມີຊັບສິນຖືກບໍລິສັດປະເມີນສົ່ງກັບ', cfAssetRetNotifT: 'ຊັບສິນໃນຄຳຂໍ {ref} ຖືກບໍລິສັດປະເມີນສົ່ງກັບ',
    cfEvAssetRet: 'ບໍລິສັດ {firm} ສົ່ງຊັບສິນກັບ: {asset}', cfEvAssetResub: 'ແກ້ໄຂຊັບສິນທີ່ຖືກສົ່ງກັບແລ້ວ ສົ່ງໃໝ່ໃຫ້ {firm}',
    cfPartTitle: 'ແກ້ໄຂຊັບສິນທີ່ຖືກສົ່ງກັບ', cfPartSub: 'ແກ້ໄຂໄດ້ສະເພາະຊັບສິນທີ່ຖືກສົ່ງກັບ ລາຍການອື່ນຖືກລັອກ.', cfPartTrail: 'ແກ້ໄຂຊັບສິນທີ່ຖືກສົ່ງກັບແລ້ວສົ່ງໃໝ່',
    cfPartSent: 'ສົ່ງໃໝ່ໃຫ້ບໍລິສັດປະເມີນແລ້ວ', cfPartSentS: 'ສົ່ງໃໝ່ສະເພາະຊັບສິນທີ່ຖືກສົ່ງກັບ',
    cfValRet: 'ສົ່ງກັບ', submitJob: 'ສົ່ງ', submitDeclare: 'ສົ່ງ', rvResubmit: 'ສົ່ງໃໝ່'
  });
  VAL_LBL.returned = ['valReturned', 'p-warn'];   // 09/11: a valuation job returned to the owner (asset-level Return)
  // 08/11 wording sync: payment type short labels (Capital tab sub-label), Overdue label in sentences, finance status words
  Object.assign(D.en, { cfPtONETIME: 'Pay once 100%', cfPtINSTALLMENT: 'Instalment', cfPendPay: 'Pending Payment', cfPaidS: 'Paid', rvBan120Sub: 'Status stays Overdue.', ovRiskS: 'Overdue or unpaid penalty' });
  Object.assign(D.lo, { cfPtONETIME: 'ຈ່າຍຄັ້ງດຽວ 100%', cfPtINSTALLMENT: 'ແບ່ງງວດ', cfPendPay: 'ລໍຖ້າຊຳລະ', cfPaidS: 'ຊຳລະແລ້ວ', rvBan120Sub: 'ສະຖານະຍັງເປັນ ເກີນກຳນົດ.' });
  // (the OVERDUE -> status label rule of the owner notifications is in bizNotifs, shell/notifications.js)
  Object.assign(D.en, { submitJob: 'Submit', submitDeclare: 'Submit', rvResubmit: 'Resubmit' });   // 08/11 labels: Submit / Resubmit (valuer card title + button, Maker/Owner declare)
  var EN2 = {
    cfDraftView: 'Draft request', cfDraftId: 'Draft ID', cfDraftAmt: 'Amount saved in draft', cfDraftSavedOn: 'Saved on', cfDraftStatus: 'Status',
    cfEditDraft: 'Edit draft', cfDeleteDraft: 'Delete draft', cfClickOpen: 'Draft · click to open', cfDraftGone: 'This draft no longer exists.',
    cfMDrafts: 'Drafts', cfMDraftsCard: 'Saved drafts', cfMDraftsSub: 'Capital payment drafts saved but not submitted', cfMNoDrafts: 'No drafts', cfMColPlan: 'Payment plan', cfMColType: 'Capital type', cfMColAmt: 'Amount (LAK)', cfMColBy: 'Saved by',
    cfPlanOnce: 'Pay once 100%', cfPlanI1: 'Instalment 1', cfPlanI2: 'Instalment 2'
  };
  Object.assign(D.en, EN2);
  Object.assign(D.lo, {
    cfDraftView: 'ຮ່າງຄຳຂໍ', cfDraftId: 'ລະຫັດຮ່າງ', cfDraftAmt: 'ຈຳນວນທີ່ບັນທຶກໃນຮ່າງ', cfDraftSavedOn: 'ວັນທີບັນທຶກ', cfDraftStatus: 'ສະຖານະ',
    cfEditDraft: 'ແກ້ໄຂຮ່າງ', cfDeleteDraft: 'ລຶບຮ່າງ', cfClickOpen: 'ຮ່າງ · ກົດເພື່ອເປີດ', cfDraftGone: 'ບໍ່ພົບຮ່າງນີ້ແລ້ວ.',
    cfMDrafts: 'ສະບັບຮ່າງ', cfMDraftsCard: 'ຮ່າງທີ່ບັນທຶກໄວ້', cfMDraftsSub: 'ຮ່າງການແຈ້ງຊຳລະທຶນທີ່ບັນທຶກໄວ້ ແຕ່ຍັງບໍ່ໄດ້ສົ່ງ', cfMNoDrafts: 'ບໍ່ມີຮ່າງ', cfMColPlan: 'ຮູບແບບການຊຳລະ', cfMColType: 'ປະເພດທຶນ', cfMColAmt: 'ຈຳນວນ (LAK)', cfMColBy: 'ຜູ້ບັນທຶກ',
    cfPlanOnce: 'ຊຳລະຄັ້ງດຽວ 100%', cfPlanI1: 'ງວດທີ່ 1', cfPlanI2: 'ງວດທີ່ 2',
    cfDelTitle: 'ລຶບຮ່າງນີ້ບໍ?', cfDelMsg: 'ຮ່າງ {id} ຈະຖືກລຶບ. ການລຶບນີ້ບໍ່ສາມາດຍົກເລີກໄດ້.', cfDelDone: 'ລຶບຮ່າງແລ້ວ', cfDelete: 'ລຶບ'
  });
  LU.trash2 = '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>';
  // ONETIME: the minimum is the full amount (100%); otherwise (split first instalment) the 30% minimum wording
  // round 4: "Payment" -> "Capital item" on the Declare blocks. payN = block chip ("Capital item 1"); cfAddItem = the add button (resubmit form uses the same vDeclare).
  Object.assign(D.en, { payN: 'Capital item', cfAddItem: 'Add capital item', errNoPay: 'Add at least one capital item', rvCovered: 'Capital items already cover the outstanding amount' });
  Object.assign(D.lo, { payN: 'ລາຍການທຶນທີ', cfAddItem: 'ເພີ່ມລາຍການທຶນ', errNoPay: 'ກະລຸນາເພີ່ມລາຍການທຶນຢ່າງໜ້ອຍ 1 ລາຍການ', rvCovered: 'ລາຍການທຶນຄົບຍອດຄ້າງຊຳລະແລ້ວ' });

  /* =================== helpers =================== */
  function taskOf(ref) { return S.tasks.filter(function (x) { return x.ref === ref; })[0] || null; }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  function fill(s, o) { Object.keys(o).forEach(function (k) { s = s.split('{' + k + '}').join(o[k]); }); return s; }
  function ev2(key, o) { return { lo: fill(D.lo[key], o), en: fill(D.en[key], o) }; }
  // history event for the Approval History tab (F9): st 'appraisal' is ignored by the Capital-tab row logic, rvk = [label key, pill class]
  function logEv(e, a, u, rvk) { e.hist.push({ d: DATE, a: a, m: '', v: 0, u: u, f: '-', ch: '', st: 'appraisal', rvk: rvk }); }
  // keep the history row of the open request in step with the task (amount, pays)
  function syncHist(tk) {
    var h = null; (tk.ent.hist || []).forEach(function (x) { if (x && x.ref === tk.ref && x.st === 'pending' && Number(x.v) > 0) h = x; });
    if (h) { h.v = tk.amt; h.pays = copy(tk.pays); }
  }
  // DEC-028: how far the request total (after appraisal) is above the outstanding capital (0 when it fits)
  function overOf(tk) {
    if (!tk) return 0;
    var e = tk.ent, outst = e.cap - e.paid - (X.pendSum(e) - tk.amt);
    return tk.amt > outst ? tk.amt - outst : 0;
  }
  function notify(kind, e, ref, text) {
    var o = { ref: ref };
    if (kind === 'ret') S.notif.unshift({ t: ev2('cfRetNotifT', o), s: { lo: text, en: text }, x: '10:06', c: 'var(--warn)' });
    else if (kind === 'aret') S.notif.unshift({ t: ev2('cfAssetRetNotifT', o), s: { lo: text, en: text }, x: '10:06', c: 'var(--warn)' });
    else if (kind === 'rej') S.notif.unshift({ t: ev2('cfRejNotifT', o), s: { lo: text, en: text }, x: '10:06', c: 'var(--bad)' });
    else if (kind === 'appr') {
      var sub = ev2('cfApprNotifS', { amt: fmt(text) }), ov = overOf(taskOf(ref));
      if (ov > 0) { var oi = ev2('cfOverInfo', { n: fmt(ov) }); sub = { lo: sub.lo + ' ' + oi.lo, en: sub.en + ' ' + oi.en }; }   // DEC-028
      S.notif.unshift({ t: ev2('cfApprNotifT', o), s: sub, x: '10:05', c: 'var(--warn)' });
    }
  }
  X.notify = notify;
  X.syncHist = syncHist;
  // 09/11: Capital table only (called from historySection): amber line under the row pill while an asset of that request is returned by its firm
  function retCount(tk) { return tk && tk.stage === 'appraisal' ? (tk.pays || []).filter(function (p) { return p.ret; }).length : 0; }
  X.assetRetIcon = function (r) {   // 09/11: icon only, in the Activity cell; the text is a CSS tooltip (hover/focus)
    var n = r && r.st === 'pending' && r.ref ? retCount(taskOf(r.ref)) : 0;
    if (!n) return '';
    var tip = esc(fill(t(n === 1 ? 'cfRetTip1' : 'cfRetTipN'), { n: n }));
    return '<span class="cf-retic" tabindex="0" role="img" aria-label="' + tip + '" data-cftip="' + tip + '">' + luSvg('triangleAlert') + '</span>';
  };

  /* F3 + DEC-213: the amount a pay block counts (one definition; replaces base payAmt + wraps from: review-2026-11-08-z-capital-flow.js, zzzz...-dec213-over-appraisal-2026-11-19.js).
     An appraised asset counts its appraised value (F3), capped at the remaining Asset amount of its tranche once that cap is set (pay.capAt, DEC-213).
     The appraisal-adjusted header amount of the read-only pay card was dropped (the header shows no amount since 08/11); its "Returned" strip is in payCardView (shared/declare-form.js). */
  function declOf(p) {   // upstream payAmt: the declared amount (cash paid / labour value / asset estimated price)
    if (p.type === 'cash') return numOf(p.amt);
    if (p.type === 'labour') return numOf((p.lb || {}).value);
    return numOf((p.vals || {})[ASSET_PRICE_KEY[p.cat]]);
  }
  payAmt = function (p) {
    if (p && p.type === 'asset' && p.appraised != null) { var v = Number(p.appraised) || 0; return p.capAt != null ? Math.min(v, Number(p.capAt) || 0) : v; }
    return declOf(p);
  };

  /* =================== F1: row pill =================== */
  X.rowPill = function (r, noBtn) {
    if (!r || r.st !== 'pending' || !r.ref) return null;
    var tk = taskOf(r.ref); if (!tk) return null;
    if (tk.stage === 'appraisal') {
      var jobs = S.valjobs.filter(function (j) { return j.rvTaskRef === r.ref; }), done = jobs.filter(function (j) { return j.status === 'accepted'; }).length;
      return '<span class="pill p-appr rv-db" title="' + esc(t('rvDbAPPRAISAL_PENDING')) + '">' + esc(X.lbl('APPRAISAL_PENDING'))   /* 09/11: no done/total count for the business owner */ + '</span>';
    }
    // 08/11: every asset item confirmed -> the request waits for the Checker as APPRAISAL_COMPLETED (not PENDING); cash / labour-only stay PENDING
    if (X.apprDone && X.apprDone(tk)) return '<span class="pill p-appr rv-db" title="' + esc(t('rvDbAPPRAISAL_COMPLETED')) + '">' + esc(X.lbl('APPRAISAL_COMPLETED')) + '</span>';
    return null;
  };

  /* =================== F3-F5, F9: a valuation job is done =================== */
  X.jobDone = function (j) {
    j.status = 'accepted';
    var tk = taskOf(j.rvTaskRef), last = false, e = tk && tk.ent;
    if (tk) {
      var pay = (tk.pays || [])[j.rvPayIdx];
      if (pay) { pay.declared = declOf(pay); pay.appraised = j.amt; }
      tk.amt = payTotal(tk.pays); syncHist(tk);
      logEv(e, ev2('cfEvAppr', { firm: j.firm, decl: fmt(pay ? pay.declared : j.amt), apr: fmt(j.amt) }), j.firm, ['hlAppr', 'p-appr']);
      last = S.valjobs.filter(function (x) { return x.rvTaskRef === j.rvTaskRef; }).every(function (x) { return x.status === 'accepted'; });
      if (last && tk.stage === 'appraisal') {
        tk.trail.push({ who: j.firm, act: { lo: D.lo.rvApprDone, en: D.en.rvApprDone }, at: DATE + ' 10:05' });
        tk.stage = 'checker'; syncHist(tk); notify('appr', e, tk.ref, tk.amt);   // F4 (DEC-023 withdrawn): straight to the Checker queue
        logEv(e, ev2('cfEvForward', { amt: fmt(tk.amt) }), 'System (appraisal)', ['hlAppr', 'p-appr']);
      }
    }
    toast(last ? t('rvApprDone') : t('rvJobDone'), t('rvJobDoneS'), true);
    render();
  };

  /* =================== 09/11: partial resubmit of the returned asset(s) =================== */
  // Called through X.partSubmit (shared/declare-form.js) when the form is a partial edit (f.rvPartial = request ref, f.editable = item indexes).
  // Only the edited items change; their valuation jobs (same id / number) go back to the firm. No new task, no new capital ref, other jobs untouched.
  X.partResubmit = function (e, f) {
    var tk = taskOf(f.rvPartial);
    if (!tk) { S.form = null; return go(S.role === 'owner' ? 'mycap' : 'detail'); }
    var ed = f.editable || [], bad = false;
    ed.forEach(function (i) { var p = f.pays[i]; p.err = payErr(p); if (p.err) { bad = true; p.open = true; } });
    if (bad) return render();
    var subWho = who().n, firms = [], toMoic = false;
    ed.forEach(function (i) {
      var np = copy(f.pays[i]); delete np.err; delete np.touched; delete np.ret; delete np.appraised; delete np.declared; np.open = true;
      tk.pays[i] = np;
      var cat = ['land', 'building', 'car', 'machine'].indexOf(np.cat) >= 0 ? np.cat : 'land', vl = np.vals || {};
      var desc = vl.address || vl.buildingName || vl.manufactory || vl.machineName || vl.licenseNo || vl.deedNo || '';
      if (X.firmType(np) === 'moic') {   // 11/11 DEC-092: switched to MOIC -> its valuation job disappears from the firm's list (no status / message to the firm); the Checker checks the item
        S.valjobs = S.valjobs.filter(function (j) { return !(j.rvTaskRef === tk.ref && j.rvPayIdx === i); }); toMoic = true; return;
      }
      S.valjobs.forEach(function (j) {
        if (j.rvTaskRef !== tk.ref || j.rvPayIdx !== i) return;
        var out = np.firmType === 'out';
        j.status = out ? 'outapprove' : 'doing'; j.amt = payAmt(np); j.type = cat; j.net = out ? 'out' : 'in';
        j.firm = np.firmName || j.firm; j.asset = desc ? { lo: desc, en: desc } : { lo: D.lo[cat + 'Type'] || cat, en: D.en[cat + 'Type'] || cat };
        j.files = []; j.remark = ''; delete j.retReason;
        if (firms.indexOf(j.firm) < 0) firms.push(j.firm);
      });
    });
    tk.amt = payTotal(tk.pays);
    tk.files = []; tk.pays.forEach(function (p) { (p.files || []).forEach(function (x) { tk.files.push(x); }); });
    tk.trail.push({ who: subWho, act: { lo: D.lo.cfPartTrail, en: D.en.cfPartTrail }, at: DATE + ' 09:47' });
    syncHist(tk);
    if (firms.length) logEv(tk.ent, ev2('cfEvAssetResub', { firm: firms.join(', ') }), subWho, ['hlAppr', 'p-appr']);
    // 11/11 DEC-092: no In/Out job still pending (every remaining job accepted, or none left) -> forward to the Checker now, same end state as the last appraisal job completing (X.jobDone)
    var toChecker = toMoic && tk.stage === 'appraisal' && S.valjobs.filter(function (x) { return x.rvTaskRef === tk.ref; }).every(function (x) { return x.status === 'accepted'; });
    if (toChecker) {
      tk.trail.push({ who: subWho, act: { lo: D.lo.rvApprDone, en: D.en.rvApprDone }, at: DATE + ' 09:48' });
      tk.stage = 'checker'; syncHist(tk); notify('appr', tk.ent, tk.ref, tk.amt);
      logEv(tk.ent, ev2('cfEvForward', { amt: fmt(tk.amt) }), 'System (appraisal)', ['hlAppr', 'p-appr']);
    }
    var from = f.rvFromView; S.form = null;
    if (toChecker) toast(t('sentCheck'), t('sentCheckS'), true); else toast(t('cfPartSent'), t('cfPartSentS'), true);
    if (from) { S.tx = from; go('tx'); } else go(S.role === 'owner' ? 'mycap' : 'detail');
  };

  /* =================== F8: drafts =================== */
  var draftSeq = 1000;
  function draftsOf(e) { return e.rvDrafts || (e.rvDrafts = []); }
  // Drafts are private to the side that created them (d.byRole = 'owner' | 'maker'): every read / open / delete goes through visDrafts
  function visDrafts(e) { return draftsOf(e).filter(function (d) { return d.byRole === S.role; }); }
  // 10/11 (DEC-087): drafts are PER TRANCHE for an enterprise with more than one tranche (d.tr = tranche id, max 1 per tranche per side); single-tranche enterprises keep one draft (d.tr undefined)
  function multiTr(e) { return !!(X.tr && e && X.tr.raw(e).length > 1); }
  function draftFor(e, tr) { return visDrafts(e).filter(function (d) { return (d.tr || '') === (tr || ''); })[0] || null; }
  X.draftFor = draftFor; X.multiTr = multiTr;
  // re-validate a draft on submit (called from X.preSubmit, shared/declare-form.js)
  X.draftPre = function (e, f) {
    if (!f.rvDraftId) return true;
    var pend = S.tasks.filter(function (x) { return x.ent.id === e.id; })[0];
    if (!(X.tr && X.tr.ctx(e, f)) && (f.rvDraftMode || f.payMode) === 'partial' && ((e.paid > 0 && !(X.incSplit && X.incSplit(e, 0))) || pend)) { f.err = t('cfSplitBad'); render(); return false; }
    if (pend && !f.rvInProgOk) { S.modal = { type: 'cfInProg', ref: pend.ref }; render(); return false; }
    return true;
  };
  X.draftPost = function (e, f, tk) {   // called from X.postSubmit (shared/declare-form.js)
    if (f.rvDraftId) e.rvDrafts = draftsOf(e).filter(function (d) { return d.id !== f.rvDraftId; });
    f.rvDraftId = null; f.rvInProgOk = false;
    if (tk && tk.stage === 'appraisal') {
      var firms = []; S.valjobs.forEach(function (j) { if (j.rvTaskRef === tk.ref && firms.indexOf(j.firm) < 0) firms.push(j.firm); });
      logEv(e, ev2('cfEvAssigned', { firms: firms.join(', ') }), 'System (appraisal)', ['hlAppr', 'p-appr']);
    }
  };
  /* =================== handlers =================== */
  var _bind = bind;
  bind = function () {
    _bind();
    var all = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
    var sd = document.getElementById('cfSaveDraft');   // F8: save the whole form
    if (sd) sd.onclick = function () {
      var e = S.ents.filter(function (x) { return x.id === S.sel; })[0], f = S.form;
      if (!f.pays.length) { f.err = t('errNoPay'); return render(); }
      var snap = { byRole: S.role, payMode: f.payMode, tr: multiTr(e) ? f.tr : undefined, pays: copy(f.pays).map(function (p) { delete p.err; return p; }), savedAt: DATE + ' 09:47', by: who().n, contact: f.contact ? copy(f.contact) : null, petition: f.petition ? copy(f.petition) : [] };   // 09/11 owner contact (review-2026-11-09-owner-contact.js)
      var ex = (f.rvDraftId ? visDrafts(e).filter(function (d) { return d.id === f.rvDraftId && (d.tr || '') === (snap.tr || ''); })[0] : null) || draftFor(e, snap.tr);   // one draft per enterprise (single tranche) / per tranche (DEC-087) per side - always update it in place (same id)
      if (ex) Object.assign(ex, snap); else draftsOf(e).push(Object.assign({ id: 'DRF-' + (++draftSeq) }, snap));
      var fromDrafts = f.rvFromView && f.rvFromView.back === 'dash' && S.role === 'maker';
      S.form = null; toast(t('cfDraftSaved'), t('cfDraftSavedS'), true);
      if (fromDrafts) { S.tx = null; S.dashTab = 'drafts'; go('dash'); } else go(S.role === 'owner' ? 'mycap' : 'detail');
    };
    function openDraft(e, d, fromView) {   // Edit / continue a draft in the Declare form; fromView = opened from the Draft View page (Cancel returns there)
      S.sel = e.id; S.entOpen = false;
      S.form = { payMode: d.payMode, tr: d.tr, pays: copy(d.pays).map(function (q) { q.open = true; q.touched = false; q.err = ''; return q; }), err: '', rvDraftId: d.id, rvDraftMode: d.payMode, contact: d.contact ? copy(d.contact) : null, petition: d.petition ? copy(d.petition) : [] };
      if (fromView && S.tx && S.tx.draft) S.form.rvFromView = { ent: e.id, draft: d.id, back: S.tx.back };
      go('declare');
    }
    all('[data-cfdraftgo]').forEach(function (b) {   // Edit draft; a 3rd part 'v' = opened from the Draft View page
      b.onclick = function (ev) {
        ev.stopPropagation();
        var p = b.dataset.cfdraftgo.split('|'), e = X.ent(p[0]), d = e && visDrafts(e).filter(function (x) { return x.id === p[1]; })[0]; if (!d) return;
        openDraft(e, d, p[2] === 'v');
      };
    });
    // DEC-065: Declare / "new request" entry (data-pay / data-selfpay, upstream handlers) continues the side's existing draft instead of starting a 2nd one
    all('[data-pay],[data-selfpay]').forEach(function (b) {
      var orig = b.onclick;
      b.onclick = function (ev) {
        var e = b.hasAttribute('data-selfpay') ? ownerEnt() : S.ents.filter(function (x) { return x.id === S.sel; })[0], d = null;
        if (e && multiTr(e)) { var rows = X.tr.calc(e).filter(function (r) { return X.tr.payRule(e, r.id).mode !== 'BLOCKED'; }); d = rows[0] ? draftFor(e, rows[0].id) : null; }   // 10/11: the picker defaults to the first selectable tranche; its draft opens if it has one
        else d = e && visDrafts(e)[0];
        if (d) { if (ev && ev.stopPropagation) ev.stopPropagation(); return openDraft(e, d, false); }
        return orig && orig.apply(this, arguments);
      };
    });
    all('[data-cfdraftrow]').forEach(function (tr) {   // draft row: open the Draft View page
      tr.onclick = function () {
        var p = tr.dataset.cfdraftrow.split('|'), e = X.ent(p[0]); if (!e || !visDrafts(e).some(function (x) { return x.id === p[1]; })) return;
        S.sel = e.id; S.tx = { ent: e.id, draft: p[1], back: S.view }; go('tx');
      };
    });
    all('[data-cfdraftdel]').forEach(function (b) {
      b.onclick = function (ev) { ev.stopPropagation(); var p = b.dataset.cfdraftdel.split('|'); S.modal = { type: 'cfDelDraft', ent: p[0], id: p[1] }; render(); };
    });
    all('[data-cfdelok]').forEach(function (b) {
      b.onclick = function () {
        var m = S.modal, e = X.ent(m.ent), ids = [m.id];
        if (e) e.rvDrafts = draftsOf(e).filter(function (d) { return ids.indexOf(d.id) < 0 || d.byRole !== S.role; });
        if (S.form && ids.indexOf(S.form.rvDraftId) >= 0) S.form = null;
        S.modal = null;
        toast(t('cfDelDone'), '', true);
        if (S.view === 'declare' || (S.view === 'tx' && S.tx && S.tx.draft)) {   // deleted from the edit form / Draft View: back to the Capital page
          var toDrafts = S.view === 'tx' && S.tx && S.tx.back === 'dash' && S.role === 'maker';
          S.tx = null; if (e) S.sel = e.id;
          if (toDrafts) { S.dashTab = 'drafts'; go('dash'); } else go(S.role === 'owner' ? 'mycap' : 'detail');
        } else render();
      };
    });
    all('[data-cfinprogok]').forEach(function (b) {
      b.onclick = function () {
        if (S.form) S.form.rvInProgOk = true; S.modal = null; render();
        var sb = document.getElementById('submitDeclare'); if (sb && sb.onclick) sb.onclick();
      };
    });
    all('[data-cfpedit]').forEach(function (b) {   // 09/11: Edit on a request with returned asset(s): the declare form opens with only the returned asset(s) editable
      b.onclick = function (ev) {
        ev.stopPropagation();
        var pr = b.dataset.cfpedit.split('|'), e = S.ents.filter(function (x) { return x.id === pr[0]; })[0], tk = taskOf(pr[1]);
        if (!e || !tk) return;
        var ed = []; (tk.pays || []).forEach(function (p, k) { if (p.ret) ed.push(k); });
        if (!ed.length) return;
        var pays = copy(tk.pays).map(function (p) { p.open = true; p.touched = false; p.err = ''; return p; });
        S.sel = e.id; S.entOpen = false;
        S.form = { payMode: tk.ptype === 'INSTALLMENT' ? 'partial' : 'full', pays: pays, err: '', rvPartial: tk.ref, editable: ed };
        if (S.tx && S.view === 'tx') S.form.rvFromView = { ent: S.tx.ent, idx: S.tx.idx, back: S.tx.back };
        go('declare');
      };
    });
    all('[data-cfvalret]').forEach(function (b) {   // F6
      b.onclick = function () { S.cfValRetTxt = ''; S.modal = { type: 'cfValRet', ji: Number(b.dataset.cfvalret), err: '' }; render(); };
    });
    var vt = document.getElementById('cfValRetTxt'); if (vt) vt.oninput = function () { S.cfValRetTxt = vt.value; };
    all('[data-cfvalretok]').forEach(function (b) {
      b.onclick = function () {
        var txt = (S.cfValRetTxt || '').trim();
        if (!txt) { S.modal.err = t('errRequired'); return render(); }
        var j = S.valjobs[S.modal.ji], tk = j && taskOf(j.rvTaskRef);
        if (!tk) {   // 11/11: seeded job (no owner-side request) - only mark the job returned
          if (!j) { S.modal = null; return render(); }
          j.status = 'returned'; j.files = []; j.remark = ''; j.retReason = { lo: txt, en: txt };
          S.cfValRetTxt = ''; S.modal = null; S.valI = 0; toast(t('cfValRetDone'), t('cfValRetDoneS'), true); return go('valfirm');
        }
        // 09/11: valuation jobs are independent - only this asset goes back to the owner; the request stays in the appraisal phase (task, stage and pill unchanged)
        var pay = (tk.pays || [])[j.rvPayIdx], rs = { lo: txt, en: txt };
        j.status = 'returned'; j.files = []; j.remark = ''; j.retReason = rs;
        if (pay) pay.ret = { reason: { lo: txt, en: txt }, by: j.firm, at: DATE };
        logEv(tk.ent, ev2('cfEvAssetRet', { firm: j.firm, asset: L(j.asset) }), j.firm, ['hlAppr', 'p-appr']);
        notify('aret', tk.ent, tk.ref, txt);
        S.cfValRetTxt = ''; S.modal = null; S.valI = 0; toast(t('cfValRetDone'), t('cfValRetDoneS'), true); go('valfirm');
      };
    });
  };
})();

// ==== from patches/zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz-dec213-over-appraisal-2026-11-19.js (part; dup helpers: X, TYPES, spread) ====
/* Shared patch: DEC-213 (19/11, Black) - the appraiser's value of an Asset item is HIGHER than the remaining (outstanding) Asset amount of the tranche.
   The request is NOT returned; Checker and Approver approve as normal. The amount counted as paid capital is capped at the remaining Asset amount of the tranche;
   the full appraised value is kept (pay.appraised, shown in the "Appraised value" cell). Replaces the DEC-028 "excess ... submit a capital increase later" text (cfOverInfo):
   with the cap the counted total never exceeds the outstanding amount, so the old banner / notification line no longer fires.
   A) When a valuation job is done (window.__rcmsRv.jobDone, wrapped) the item gets pay.capAt = remaining Asset of the tranche (minus the other asset items of the request) and tk.assetRem.
      payAmt (defined once above) then returns min(appraised, capAt) for an appraised asset, so every total built on payAmt / payTotal / tk.amt (summary rows, history row, "after this request"
      tranche progress and outstanding on the Approver page, approve result, notifications) uses the counted amount: the tranche shows Asset complete, never over 100%.
      Remaining Asset of the tranche = tranche capital by registered shares (capBy) - tranche paid by the same shares (same assumption as the per-type exact patch) - asset items of the
      enterprise's other open requests. Not applied: a request whose Asset items were never appraised (declared amount is used as is), seeded tasks without pays.
   B) Info message (not an error, not a warning, no button blocked, never suggests a capital increase): appraised value / remaining Asset of the tranche / amount counted / excess not counted.
      Reuses the ck-alert ck-info box of the Checker gate. Shown on the Checker task page and the Approver task page (above the Case detail card) and on the Owner / Maker request View page.
   Future idea (not built): "excess credit".
   @vars: S, D
   (the info box is drawn by vTask, shared/task-review.js, and vTxDetail, screens/request-view.js; this section wraps window.__rcmsRv.jobDone, an object member, not build-checked)
   (reads t, fmt, esc, luSvg)
*/
(function () {
  'use strict';
  var X = window.__rcmsRv = window.__rcmsRv || {};
  var TYPES = ['cash', 'asset', 'labour'];

  Object.assign(D.en, {
    d213Over: 'Appraised value {apr} LAK is above the remaining Asset capital of this tranche ({rem} LAK). {cnt} LAK is counted as capital; the excess {exc} LAK is not counted as capital.'
  });
  Object.assign(D.lo, {
    d213Over: 'ມູນຄ່າປະເມີນ {apr} ກີບ ສູງກວ່າທຶນຊັບສິນທີ່ເຫຼືອຂອງສ່ວນທຶນນີ້ ({rem} ກີບ). ນັບເປັນທຶນ {cnt} ກີບ; ສ່ວນເກີນ {exc} ກີບ ບໍ່ນັບເປັນທຶນ.'
  });

  function spread(amt, cb) {   // split over the three types by the registered shares (labour takes the rounding rest)
    var out = { cash: 0, asset: 0, labour: 0 }, cap = cb.cash + cb.asset + cb.labour || 1, left = amt;
    TYPES.forEach(function (k, i) { var v = i === TYPES.length - 1 ? left : Math.round(amt * cb[k] / cap); out[k] = v; left -= v; });
    return out;
  }
  function assetRemOf(tk) {   // remaining Asset amount of the tranche this request pays
    var e = tk.ent, cb = X.capBy ? X.capBy(e) : { cash: Math.round(e.cap * 0.5), asset: Math.round(e.cap * 0.4), labour: e.cap - Math.round(e.cap * 0.5) - Math.round(e.cap * 0.4) };
    var rows = X.tr ? X.tr.calc(e) : [], id = tk.tr, row = id ? rows.filter(function (q) { return q.id === id; })[0] : rows.filter(function (q) { return q.out > 0; })[0];
    row = row || rows[0] || { cap: e.cap, paid: e.paid };
    var rem = spread(row.cap, cb).asset - spread(row.paid, cb).asset;
    S.tasks.forEach(function (x) {
      if (x === tk || !x.ent || x.ent.id !== e.id) return;
      (x.pays || []).forEach(function (p) { if (p.type === 'asset') rem -= payAmt(p); });
    });
    return Math.max(0, rem);
  }
  var _jobDone213 = X.jobDone;
  X.jobDone = function (j) {
    var tk = S.tasks.filter(function (x) { return x.ref === j.rvTaskRef; })[0], pay = tk && (tk.pays || [])[j.rvPayIdx];
    if (pay && pay.type === 'asset' && tk.ent) {
      var rem = assetRemOf(tk), others = 0;
      tk.pays.forEach(function (p) { if (p !== pay && p.type === 'asset') others += payAmt(p); });
      tk.assetRem = rem; pay.capAt = Math.max(0, rem - others);
    }
    return _jobDone213.apply(this, arguments);
  };
})();

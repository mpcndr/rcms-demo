/* shared/declare-form.js - Declare Capital Payment form shared by owner-declare-payment and maker-declare-payment (Maker-only parts: screens/maker-declare-payment.js),
   plus the pay blocks it is built from (payNew / payErr / payHead / payCardEdit / payCardView; payCardView is also the read-only item card of request-view and the task review).
   23/11 stage B2: every function here is ONE definition that renders the final markup (it replaces the 06/11 base in shared/capital-common.js and the wrap chains of the old
   patches named in each comment); shared/declare-form-base.js and the declare parts of shared/tranches.js and shared/capital-flow.js were merged in.
   Submit itself stays in the capital-common bind (#submitDeclare); it calls X.preSubmit / X.partSubmit / X.postSubmit defined at the end of this file.
   @vars: D, ASSET_FIELDS
   @patches: payNew, payErr, payHead, payCardEdit, payCardView, vDeclare, vModal, bind
   (reads S, t, L, esc, fmt, numOf, luSvg, ptLabel, tglBtn, entBrief, shell, render, toast, payAmt, payTotal, fileSize, fileSizeMock, PAY_BANKS, PAY_SKILLS, PAY_ICON, MASTER, ASSET_PRICE_KEY, ASSET_REQ;
    window.__rcmsRv: inst, pendSum, canPartial, capBlock, resubBlock, incSplit, firmType, docOpts, thumbGroups, maxFiles, suffix, tr, ent, payRows, draftFor, draftPre, draftPost, partResubmit, oc*) */
(function () {
  var X = window.__rcmsRv = window.__rcmsRv || {};
  var TYPES = ['cash', 'asset', 'labour'];

  /* =================== text (kept in the old patch order: later keys override earlier ones) =================== */
  // 08/11 value-label: one neutral amount label "Value (LAK)" for the labour value, the asset estimated price and the cash amount (dict keys unchanged)
  D.en.lbValue = 'Value (LAK)';
  D.lo.lbValue = 'ມູນຄ່າ (ກີບ)';
  D.en.dcAmtPaid = 'Value (LAK)';
  D.lo.dcAmtPaid = 'ມູນຄ່າ (ກີບ)';
  Object.keys(ASSET_FIELDS).forEach(function (g) {
    ASSET_FIELDS[g].forEach(function (f) {
      if (f[0] === 'landEstimatedPrice' || f[0] === 'estimatedPrice') f[1] = { lo: 'ມູນຄ່າ (ກີບ)', en: 'Value (LAK)' };
    });
  });
  // 10/11 petition form (customer sheet "Capital payment notification form")
  Object.assign(D.en, {
    ptTitle: 'Capital payment notification form', ptFileLbl: 'Signed application form',
    ptSub: 'Download the form for your enterprise type, fill it in, sign it and upload the scan here. One form per declaration.',
    ptDownload: 'Download form', ptFormSole: 'Sole proprietorship', ptFormPart: 'Partnership', ptFormCo: 'Company',
    ptToast: 'Downloading form: {type} (mock)', ptErr: 'Please upload the capital payment notification form.',
    ptDlTip: 'Form for: {type}', ptDlTpl: 'Download form template', rvSrcShown: 'Source of capital'
  });
  Object.assign(D.lo, {
    ptTitle: 'ຄຳຮ້ອງແຈ້ງການຊຳລະທຶນ', ptFileLbl: 'ຄຳຮ້ອງທີ່ເຊັນແລ້ວ',
    ptSub: 'ດາວໂຫຼດແບບຟອມຕາມປະເພດວິສາຫະກິດ ຕື່ມຂໍ້ມູນ ເຊັນ ແລ້ວອັບໂຫຼດສຳເນົາທີ່ນີ້ ຕໍ່ການແຈ້ງຊຳລະ 1 ຄັ້ງ ໃຊ້ 1 ແບບຟອມ.',
    ptDownload: 'ດາວໂຫຼດແບບຟອມ', ptFormSole: 'ວິສາຫະກິດສ່ວນບຸກຄົນ', ptFormPart: 'ຫຸ້ນສ່ວນ', ptFormCo: 'ບໍລິສັດ',
    ptToast: 'ກຳລັງດາວໂຫຼດແບບຟອມ: {type} (ຕົວຢ່າງ)', ptErr: 'ກະລຸນາອັບໂຫຼດຄຳຮ້ອງແຈ້ງການຊຳລະທຶນ.',
    ptDlTip: 'ແບບຟອມສຳລັບ: {type}', ptDlTpl: 'ດາວໂຫຼດແບບຟອມ', rvSrcShown: 'ແຫຼ່ງທີ່ມາຂອງທຶນ'
  });
  // 11/11 DEC-089 MOIC (Checker) as the third appraiser choice
  Object.assign(D.en, { moicOpt: 'MOIC (Checker)', moicHint: 'MOIC Checker reviews the declared value — no appraisal document needed.', moicApprLbl: 'Appraiser', moicApprVal: 'MOIC (Checker)' });
  Object.assign(D.lo, { moicOpt: 'MOIC (Checker)', moicHint: 'MOIC Checker ກວດສອບມູນຄ່າທີ່ແຈ້ງ — ບໍ່ຕ້ອງແນບເອກະສານປະເມີນ.', moicApprLbl: 'ຜູ້ປະເມີນ', moicApprVal: 'MOIC (Checker)' });
  // 17/11 DEC-164/165 registered capital per type
  Object.assign(D.en, {
    cbtLine: 'Registered capital by type (eBRS):', cbtLineOut: 'Capital to pay by type (this tranche):', cbtNone: 'not registered, cannot be paid', cbtNoOpt: ' (no registered capital)',
    cbtOver: '{type}: {amt} LAK entered, over the registered {type} capital of {cap} LAK', cbtOverTotal: 'Total {amt} LAK is over the outstanding capital of {rem} LAK',
    cbtBlocked: 'Fix the items above before submitting. To pay a different amount per type, change the registered capital in eBRS and wait for the sync.',
    cbtTitle: 'Submit is blocked: an amount is over the registered capital'
  });
  Object.assign(D.lo, {
    cbtLine: 'Registered capital by type (eBRS):', cbtLineOut: 'ທຶນທີ່ຕ້ອງຊຳລະແຍກຕາມປະເພດ (ສ່ວນທຶນນີ້):', cbtNone: 'not registered, cannot be paid', cbtNoOpt: ' (no registered capital)',
    cbtOver: '{type}: {amt} ກີບ · ເກີນທຶນຈົດທະບຽນ ({cap} ກີບ)', cbtOverTotal: 'Total {amt} LAK is over the outstanding capital of {rem} LAK',
    cbtBlocked: 'Fix the items above before submitting. To pay a different amount per type, change the registered capital in eBRS and wait for the sync.',
    cbtTitle: 'Submit is blocked: an amount is over the registered capital'
  });
  // 17/11 real-sync with rcms-web develop 9caaefb (list in docs/project/mockup-sync-2026-11-17.md); Lao strings copied from the real lo.json as they are
  Object.assign(D.en, { rsWaitAppraiser: 'Waiting on Valuation (Appraiser)…', rsWaitChecker: 'Waiting on Verification (Checker)…', rsWaitApprover: 'Waiting on Approval (Approver)…' });
  Object.assign(D.lo, { rsWaitAppraiser: 'ລໍຢູ່ຂັ້ນ ປະເມີນ (Appraiser)…', rsWaitChecker: 'ລໍຢູ່ຂັ້ນ ກວດສອບ (Checker)…', rsWaitApprover: 'ລໍຢູ່ຂັ້ນ ອະນຸມັດ (Approver)…' });
  Object.assign(D.en, {
    rsCSaved: 'Saved on', rsCPayType: 'Payment type', rsCTranche: 'Tranche', rsCStatus: 'Status', rsCBy: 'Submit by', rsPtOnce: 'Pay once 100%', rsPtInst: 'Instalment {no}',
    rsDraftTitle: 'Draft request', rsResubTitle: 'Edit payment request {no}', rsPayReq: 'Payment request {no}', submitDeclare: 'Submit', rvResubmit: 'Submit'
  });
  Object.assign(D.lo, {
    rsCSaved: 'Saved on', rsCPayType: 'ປະເພດການຊຳລະ', rsCTranche: 'Tranche', rsCStatus: 'ສະຖານະ', rsCBy: 'ຜູ້ສົ່ງເລື່ອງ', rsPtOnce: 'ຊຳລະຄັ້ງດຽວ 100%', rsPtInst: 'ງວດທີ່ {no}',
    rsDraftTitle: 'Draft request', rsResubTitle: 'Edit payment request {no}', rsPayReq: 'ຄຳຂໍຊຳລະທຶນ {no}', submitDeclare: 'ສົ່ງ', rvResubmit: 'ສົ່ງ'
  });
  Object.assign(D.en, {
    rsSwTitle: 'Switch tranche?', rsSwContent: 'Unsaved changes on this tranche will be lost.', rsSwOk: 'Switch', rsSwCancel: 'Stay',
    rvPlanChip2: 'Remaining balance of the selected tranche', rvPlanChipMore: 'Remaining balance of the selected tranche',
    trRemainRule: 'Remaining balance of {tr}: pay the full {amt} LAK. The plan is locked.', rvHintFinal: 'Remaining balance of {tr}: pay the full {amt} LAK. The plan is locked.',
    rvErrOver: 'Amount exceeds the outstanding amount ({amt} LAK)', cbtOverTotal: 'Amount exceeds the outstanding amount ({rem} LAK)',
    rvErrBelowMin: 'Payments total {total} LAK is below the minimum for instalment 1 ({amt} LAK)', rvErrBelow: 'Payments total {total} LAK is below the amount to pay ({amt} LAK)'
  });
  Object.assign(D.lo, {
    rsSwTitle: 'ປ່ຽນງວດບໍ?', rsSwContent: 'ຂໍ້ມູນທີ່ຍັງບໍ່ໄດ້ບັນທຶກຂອງງວດນີ້ຈະເສຍໄປ.', rsSwOk: 'ປ່ຽນ', rsSwCancel: 'ຢູ່ຕໍ່',
    rvPlanChip2: 'ຍອດຄົງເຫຼືອຂອງງວດທີ່ເລືອກ', rvPlanChipMore: 'ຍອດຄົງເຫຼືອຂອງງວດທີ່ເລືອກ',
    trRemainRule: 'ຍອດຄົງເຫຼືອຂອງ {tr}: ຊຳລະເຕັມ {amt} ກີບ. ລັອກແຜນການຊຳລະ.', rvHintFinal: 'ຍອດຄົງເຫຼືອຂອງ {tr}: ຊຳລະເຕັມ {amt} ກີບ. ລັອກແຜນການຊຳລະ.',
    rvErrOver: 'ຈຳນວນເກີນຍອດຄ້າງຊຳລະ ({amt} ກີບ)', cbtOverTotal: 'ຈຳນວນເກີນຍອດຄ້າງຊຳລະ ({rem} ກີບ)',
    rvErrBelowMin: 'ຍອດລວມ {total} ກີບ ຕ່ຳກວ່າຂັ້ນຕ່ຳຂອງງວດທີ່ 1 ({amt} ກີບ)', rvErrBelow: 'ຍອດລວມ {total} ກີບ ຕ່ຳກວ່າຈຳນວນທີ່ຕ້ອງຊຳລະ ({amt} ກີບ)'
  });
  Object.assign(D.en, { rsCancelTitle: "Approver's cancel reason", rsIntNote: 'Internal note (staff only)' });   // S10 (Checker task page)
  Object.assign(D.lo, { rsCancelTitle: 'ເຫດຜົນທີ່ Approver ຍົກເລີກ', rsIntNote: 'ໝາຍເຫດພາຍໃນ (ສະເພາະເຈົ້າໜ້າທີ່)' });
  Object.assign(D.en, { rsFjIn: 'In progress', rsFjDone: 'Completed', rsFjRet: 'Returned to owner' });   // Q-black-04 (firm job statuses)
  Object.assign(D.lo, { rsFjIn: 'ກຳລັງປະເມີນ', rsFjDone: 'ສຳເລັດແລ້ວ', rsFjRet: 'ສົ່ງຄືນເຈົ້າຂອງ' });
  // 18/11 DEC-201 per-type line, field errors, DEC-203 add asset after a Return
  Object.assign(D.en, { xtLine: '{type}: entered {amt} LAK — must be exactly {need} LAK (eBRS)' });
  Object.assign(D.lo, { xtLine: '{type}: {amt} ກີບ · ຈຳນວນທີ່ຕ້ອງຊຳລະ {need} ກີບ (eBRS)' });   // 20/11 C7: only words the Lao dictionary already uses
  Object.assign(D.en, { fieldReq: 'This field is required' });
  Object.assign(D.lo, { fieldReq: 'This field is required' });
  Object.assign(D.en, { raAddAsset: 'Add asset item', raNewPill: 'New item' });
  Object.assign(D.lo, { raAddAsset: 'ເພີ່ມລາຍການຊັບສິນ', raNewPill: 'ລາຍການໃໝ່' });
  // 18/11 DEC-208 (shareholders, Declaration 1 / 2) + 19/11 DEC-237 shareholding card texts (cards: screens/request-view.js, screens/enterprise-detail.js)
  Object.assign(D.en, {
    d1Line: 'Declaration 1 of 2 — declare any amount, up to the eBRS amount per type. The next declaration must complete the rest.',
    d2Line: 'Declaration 2 of 2 (final) — each type must equal its remaining amount.',
    d2Short: '{type}: {rem} LAK still to declare', d2Rest: 'Remaining:',
    shLbl: 'Shareholder', shPh: 'Select shareholder', shHelp: 'From eBRS',
    shTitle: 'Declared by shareholder', shTotal: 'Total', shTotalCol: 'Total (LAK)',
    shEmpty: 'Select a shareholder on each capital item to see the breakdown.',
    dcSec2Sub2: 'Add the capital items and pick the shareholder for each.',
    shCard: 'Shareholding', shThis: 'This declaration (LAK)', shToDate: 'Declared to date (LAK)', shPct: '% of registered capital', shNot: 'Not yet declared',
    shNote: 'Amounts per shareholder come straight from eBRS: every capital round, paid in full or not. % against total registered capital.', shEbrsAmt: 'Capital (LAK)', shNone: 'No declaration yet.',
    shPctRound: '% of round capital', shNoteRound: '% counts approved declarations of this capital round against the round\'s capital (eBRS). Not-yet-approved requests are not counted.', shUnspec: 'Unspecified'
  });
  Object.assign(D.lo, {
    d1Line: 'ແຈ້ງທຶນຄັ້ງທີ 1 ຈາກ 2 — ແຈ້ງຈຳນວນໃດກໍໄດ້ ບໍ່ເກີນຈຳນວນຂອງ eBRS ຕໍ່ປະເພດ. ການແຈ້ງຄັ້ງຕໍ່ໄປຕ້ອງແຈ້ງສ່ວນທີ່ເຫຼືອໃຫ້ຄົບ.',
    d2Line: 'ແຈ້ງທຶນຄັ້ງທີ 2 ຈາກ 2 (ຄັ້ງສຸດທ້າຍ) — ແຕ່ລະປະເພດຕ້ອງເທົ່າກັບຈຳນວນທີ່ເຫຼືອ.',
    d2Short: '{type}: ຍັງຕ້ອງແຈ້ງອີກ {rem} ກີບ', d2Rest: 'ຍອດທີ່ເຫຼືອ:',
    shLbl: 'ຜູ້ຖືຫຸ້ນ', shPh: 'ເລືອກຜູ້ຖືຫຸ້ນ', shHelp: 'ຈາກ eBRS',
    shTitle: 'ແຈ້ງທຶນໂດຍຜູ້ຖືຫຸ້ນ', shTotal: 'ລວມ', shTotalCol: 'ລວມ (ກີບ)',
    shEmpty: 'ເລືອກຜູ້ຖືຫຸ້ນໃນແຕ່ລະລາຍການທຶນ ເພື່ອເບິ່ງລາຍລະອຽດ.',
    dcSec2Sub2: 'ເພີ່ມລາຍການທຶນ ແລະ ເລືອກຜູ້ຖືຫຸ້ນຂອງແຕ່ລະລາຍການ.',
    shCard: 'ຜູ້ຖືຫຸ້ນ', shThis: 'ການແຈ້ງຄັ້ງນີ້ (ກີບ)', shToDate: 'ແຈ້ງແລ້ວລວມເຖິງປັດຈຸບັນ (ກີບ)', shPct: '% ຂອງທຶນຈົດທະບຽນ', shNot: 'ຍັງບໍ່ໄດ້ແຈ້ງ',
    shNote: 'ຍອດຂອງຜູ້ຖືຫຸ້ນແຕ່ລະຄົນດຶງມາຈາກ eBRS ໂດຍກົງ: ທຸກຮອບທຶນ ບໍ່ວ່າຈະຊຳລະຄົບແລ້ວ ຫຼື ບໍ່. % ທຽບກັບທຶນຈົດທະບຽນທັງໝົດ.', shEbrsAmt: 'ທຶນ (ກີບ)', shNone: 'ຍັງບໍ່ມີການແຈ້ງທຶນ.',
    shPctRound: '% ຂອງທຶນຮອບນີ້', shNoteRound: '% ນັບຈາກການແຈ້ງທຶນທີ່ອະນຸມັດແລ້ວຂອງຮອບທຶນນີ້ ທຽບກັບທຶນຂອງຮອບ (eBRS). ຄຳຂໍທີ່ຍັງບໍ່ອະນຸມັດບໍ່ນັບ.', shUnspec: 'ບໍ່ໄດ້ລະບຸ'
  });
  // 19/11 DEC-216 minimum of Declaration 1, 20/11 Nid restyle
  Object.assign(D.en, { d1Min: 'Declaration 1 · minimum 30% of this tranche = {amt} LAK', d1ErrMin: 'Declaration 1 total {total} LAK is below the minimum of 30% of this tranche ({amt} LAK)' });
  Object.assign(D.lo, { d1Min: 'ແຈ້ງທຶນຄັ້ງທີ 1 · ຂັ້ນຕ່ຳ 30% ຂອງງວດນີ້ = {amt} ກີບ', d1ErrMin: 'ຍອດລວມການແຈ້ງຄັ້ງທີ 1 {total} ກີບ ຕ່ຳກວ່າຂັ້ນຕ່ຳ 30% ຂອງງວດນີ້ ({amt} ກີບ)' });
  Object.assign(D.en, { ndRule: 'PDF, JPG, PNG · up to 5 files per document · 15 MB per file' });
  // 24/11: Pay once / Split radio cards on "Capital being paid" (Declaration 2: Split disabled with the reason)
  Object.assign(D.en, { pcOnce: 'Pay once 100%', pcOnceSub: 'Pay the full <b class="num">{amt}</b> LAK in one go.', pcSplit: 'Split into 2 instalments',
    pcSplitSub: 'Instalment 1 now, at least 30% (<b class="num">{min}</b> LAK). Instalment 2 settles the rest.',
    pcOnceNo: 'Not available: instalment 1 is already {st}.', pcSplit2: 'Instalment 2 settles the remaining <b class="num">{amt}</b> LAK (instalment 1: <b class="num">{paid}</b> LAK).',
    pcInfo2: 'This is the 2nd declaration (instalment 2 of 2): each capital type must equal its remaining amount.', pcPaid: 'paid', pcSent: 'submitted' });
  Object.assign(D.lo, { pcOnce: 'ຊຳລະຄັ້ງດຽວ 100%', pcOnceSub: 'ຊຳລະເຕັມ <b class="num">{amt}</b> ກີບ ໃນຄັ້ງດຽວ.', pcSplit: 'ແບ່ງຊຳລະ 2 ງວດ',
    pcSplitSub: 'ງວດທີ 1 ດຽວນີ້ ຢ່າງໜ້ອຍ 30% (<b class="num">{min}</b> ກີບ). ງວດທີ 2 ຊຳລະສ່ວນທີ່ເຫຼືອ.',
    pcOnceNo: 'ເລືອກບໍ່ໄດ້: ງວດທີ 1 {st}ແລ້ວ.', pcSplit2: 'ງວດທີ 2 ຊຳລະສ່ວນທີ່ເຫຼືອ <b class="num">{amt}</b> ກີບ (ງວດທີ 1: <b class="num">{paid}</b> ກີບ).',
    pcInfo2: 'ນີ້ແມ່ນການແຈ້ງຄັ້ງທີ 2 (ງວດທີ 2 ຈາກ 2): ທຶນແຕ່ລະປະເພດຕ້ອງເທົ່າກັບຈຳນວນທີ່ເຫຼືອ.', pcPaid: 'ຊຳລະ', pcSent: 'ສົ່ງ' });
  /* 03/12 DEC-353: the plan options come from the backend (mock of the BE list below), so options can be added or removed in one place.
     FULL = Pay once 100% (payMode 'full'), SPLIT = 2 instalments, instalment 1 at least 30% ('partial'), CUSTOM = new, the amount is chosen by the user ('custom').
     The CUSTOM rule (minimum, number of instalments) is decided by the backend and is not confirmed yet: the mockup applies no minimum, only "not more than the remaining amount". */
  var PAY_PLANS = [{ code: 'FULL', mode: 'full' }, { code: 'SPLIT', mode: 'partial' }, { code: 'CUSTOM', mode: 'custom' }];
  X.payPlans = function () { return PAY_PLANS; };
  Object.assign(D.en, { pcCustom: 'Custom amount', pcCustomSub: 'Pay the amount you choose now and the rest later. The conditions are set by the system.' });
  Object.assign(D.lo, { pcCustom: 'ກຳນົດເອງ', pcCustomSub: 'ຊຳລະຕາມຈຳນວນທີ່ທ່ານກຳນົດໃນຕອນນີ້ ແລະ ສ່ວນທີ່ເຫຼືອພາຍຫຼັງ. ເງື່ອນໄຂກຳນົດໂດຍລະບົບ.' });
  Object.assign(D.lo, { ndRule: 'PDF, JPG, PNG · ບໍ່ເກີນ 5 ໄຟລ໌ຕໍ່ເອກະສານ · 15 MB ຕໍ່ໄຟລ໌' });
  // 24/11 DEC-264: asset type "Other" (LAND / BUILDING / VEHICLE / MACHINE / OTHER). Only the field every asset type has (the value) + free documents; other fields pending the team lead.
  D.en.otherType = 'Other'; D.lo.otherType = 'ອື່ນໆ';
  // 26/11 DEC-312: Other = free-text description + value (required) + any documents
  ASSET_FIELDS.other = [['description', { lo: 'ຄຳອະທິບາຍ', en: 'Description' }, 'text'], ['estimatedPrice', { lo: 'ມູນຄ່າ (ກີບ)', en: 'Value (LAK)' }, 'number']];
  ASSET_REQ.other = 'estimatedPrice';
  ASSET_PRICE_KEY.other = 'estimatedPrice';
  // 24/11 DEC-253: submission fee row above Submit (amount = a setting with no admin UI in the mockup since DEC-303, X.subFee in screens/admin-settings.js, default 0 = no pay step)
  Object.assign(D.en, {
    sbfLbl: 'Submission fee', sbfPay: 'Pay by QR', sbfPaid: 'Paid', sbfNeed: 'Press Submit to pay this fee by QR; the request is sent once it is paid.', sbfTitle: 'Submission fee',
    sbfRejHead: 'Submission fee slip rejected · {ref} · by Checker on {date}', sbfRetTitle: 'Submission fee slip rejected', sbfDetTitle: 'Submission fee', sbfDetSlip: 'Payment slip', sbfDetAt: 'Uploaded at', sbfDetRcp: 'Receipt no.', sbfDetRej: 'Reject reason', sbfDetRjBy: 'Rejected by', sbfDetRjAt: 'Rejected at', sbfHistRet: 'Returned for correction - submission fee slip rejected', sbfRejNext: 'Edit the request if needed and submit it again. The submission fee slip is asked for again as the last step.', sbfReUp: 'Upload new slip', sbfViewReq: 'View request', sbfReSent: 'Payment slip sent', sbfReSentS: 'The Checker verifies the new slip.',
    sbfSent: 'Request sent', sbfSentS: 'The Checker verifies the submission fee slip first, then checks the request.',
    sbfInv: 'Submission fee', sbfBack: 'Back', sbfOk: 'Submission fee paid', sbfOkS: 'You can now submit the request.', sbfBlocked: 'Pay the submission fee first',
    sbfUpLead: 'This request has a submission fee. Pay it, then upload the payment slip to submit the request.', sbfUpSlip: 'Upload payment slip', sbfUpNote: 'Note',
    sbfUpErr: 'Upload the payment slip', sbfUpOk: 'Submit', sbfUpDone: 'Payment slip sent with the request'
  });
  Object.assign(D.lo, {
    sbfLbl: 'ຄ່າທຳນຽມຍື່ນຄຳຮ້ອງ', sbfPay: 'ຈ່າຍດ້ວຍ QR', sbfPaid: 'ຈ່າຍແລ້ວ', sbfNeed: 'ກົດສົ່ງແລ້ວຈະມີ QR ໃຫ້ຈ່າຍຄ່າທຳນຽມນີ້; ຈ່າຍແລ້ວຄຳຮ້ອງຈະຖືກສົ່ງ.', sbfTitle: 'ຄ່າທຳນຽມຍື່ນຄຳຮ້ອງ',
    sbfRejHead: 'ສະລິບຄ່າທຳນຽມຍື່ນຄຳຮ້ອງຖືກປະຕິເສດ · {ref} · ໂດຍ Checker ວັນທີ {date}', sbfRetTitle: 'ສະລິບຄ່າທຳນຽມຍື່ນຄຳຮ້ອງຖືກປະຕິເສດ', sbfDetTitle: 'ຄ່າທຳນຽມຍື່ນຄຳຮ້ອງ', sbfDetSlip: 'ສະລິບການຊຳລະ', sbfDetAt: 'ອັບໂຫຼດເມື່ອ', sbfDetRcp: 'ເລກໃບຮັບເງິນ', sbfDetRej: 'ເຫດຜົນທີ່ປະຕິເສດ', sbfDetRjBy: 'ປະຕິເສດໂດຍ', sbfDetRjAt: 'ປະຕິເສດເມື່ອ', sbfHistRet: 'ຕີກັບໃຫ້ແກ້ໄຂ - ສະລິບຄ່າທຳນຽມຍື່ນຄຳຮ້ອງຖືກປະຕິເສດ', sbfRejNext: 'ແກ້ໄຂຄຳຮ້ອງຖ້າຈຳເປັນ ແລ້ວຍື່ນໃໝ່. ລະບົບຈະຂໍສະລິບຄ່າທຳນຽມອີກຄັ້ງເປັນຂັ້ນຕອນສຸດທ້າຍ.', sbfReUp: 'ອັບໂຫຼດສະລິບໃໝ່', sbfViewReq: 'ເບິ່ງຄຳຮ້ອງ', sbfReSent: 'ສົ່ງສະລິບແລ້ວ', sbfReSentS: 'Checker ຈະກວດສອບສະລິບໃໝ່.',
    sbfSent: 'ສົ່ງຄຳຮ້ອງແລ້ວ', sbfSentS: 'ເຈົ້າໜ້າທີ່ກວດສອບສະລິບຄ່າທຳນຽມຍື່ນຄຳຮ້ອງກ່ອນ ແລ້ວຈຶ່ງກວດຄຳຮ້ອງ.',
    sbfInv: 'ຄ່າທຳນຽມຍື່ນຄຳຮ້ອງ', sbfBack: 'ກັບຄືນ', sbfOk: 'ຈ່າຍຄ່າທຳນຽມຍື່ນຄຳຮ້ອງແລ້ວ', sbfOkS: 'ຕອນນີ້ສາມາດສົ່ງຄຳຮ້ອງໄດ້.', sbfBlocked: 'ກະລຸນາຈ່າຍຄ່າທຳນຽມຍື່ນຄຳຮ້ອງກ່ອນ',
    sbfUpLead: 'ຄຳຮ້ອງນີ້ມີຄ່າທຳນຽມຍື່ນຄຳຮ້ອງ. ຊຳລະແລ້ວອັບໂຫຼດສະລິບການຊຳລະ ເພື່ອສົ່ງຄຳຮ້ອງ.', sbfUpSlip: 'ອັບໂຫຼດສະລິບການຊຳລະ', sbfUpNote: 'ໝາຍເຫດ',
    sbfUpErr: 'ກະລຸນາອັບໂຫຼດສະລິບການຊຳລະ', sbfUpOk: 'ສົ່ງ', sbfUpDone: 'ສົ່ງສະລິບການຊຳລະພ້ອມຄຳຮ້ອງແລ້ວ'
  });

  /* Sign-up (Owner), not Declare: the same 3 documents for every enterprise type (10/11 customer sheet, zzzzz-docs-2026-11-10.js). Kept at this load position:
     moving it to screens/signup.js changed the multi-enterprise sign-up step 3 (23/11 trial). */
  SU_DOC.REG_DOC_SET = { lo: 'ຊຸດເອກະສານການຈົດທະບຽນວິສາຫະກິດ (ສຳເນົາ) - ຢືນຢັນວິສາຫະກິດ ແລະ ທຶນຈົດທະບຽນ', en: 'Enterprise registration document set (copy) - confirms the enterprise and its registered capital' };
  SU_DOC.POA_WITH_ID = { lo: 'ໜັງສືມອບສິດ ພ້ອມສຳເນົາບັດປະຈຳຕົວ, ປຶ້ມສຳມະໂນຄົວ ຫຼື ໜັງສືຜ່ານແດນ', en: 'Power of attorney with copy of ID card, family book or passport' };
  SU_DOC.SHARE_CERT = { lo: 'ໃບຫຸ້ນ (ສຳເນົາ)', en: 'Share certificate (copy)' };
  SU_ETYPES.forEach(function (et) { et.docs = [['REG_DOC_SET'], ['POA_WITH_ID'], ['SHARE_CERT', 1]]; });
  // step 3: the 75db59f model (one drop box + one file per document, 15 MB per DEC-114)
  Object.assign(D.lo, { suFileRule: 'PDF, JPG, PNG ບໍ່ເກີນ 15 MB ຕໍ່ໄຟລ໌', suErrSize: 'ໄຟລ໌ໃຫຍ່ເກີນ 15 MB' });
  Object.assign(D.en, { suFileRule: 'PDF, JPG, PNG up to 15 MB per file', suErrSize: 'File is larger than 15 MB' });

  // Old shape [[key, optional]] per document (null for an Owner who has not picked the enterprise type yet), read by variants/multi-company.js
  X.suDocs = function (su) {
    if (su.role === 'owner') { var et = suEtype(su.etype); return et ? et.docs : null; }
    return [[su.idType === 'pp' ? 'passport' : 'idCard'], ['staffCard']];
  };

  X.noClamp = true;   // 17/11 O2.11: no auto-adjust of the cash amount (the capital-common clamp skips itself); Submit shows the real inline errors instead
  X.noMin = true;     // DEC-208/216: the capital-common submit never blocks on its old minimum; the Declaration 1 minimum is X.min30

  /* =================== helpers =================== */
  function curEnt() { return S.ents.filter(function (x) { return x.id === S.sel; })[0]; }
  function taskOf(ref) { return S.tasks.filter(function (x) { return x.ref === ref; })[0]; }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  function blank(v) { return !String(v == null ? '' : v).trim(); }
  function total(pays) { return pays.reduce(function (a, p) { return a + payAmt(p); }, 0); }
  function sumOf(pays, type, skip) { return pays.reduce(function (a, p) { return a + (p !== skip && p.type === type ? payAmt(p) : 0); }, 0); }
  function inForm() { return S.view === 'declare' && S.form && S.form.pays && curEnt(); }
  function inDeclare() { return S.view === 'declare' && S.form && S.form.pays && (S.role === 'owner' || S.role === 'maker'); }
  function belowMinText() { return t('rvErrBelow').split('{total}')[0]; }
  function lines(l) { return l.map(function (x) { return '<div>' + x + '</div>'; }).join(''); }
  function tx(k) { return L({ lo: D.lo[k], en: D.en[k] }); }
  function B(lo, en) { return { lo: lo, en: en }; }

  /* =================== rules: registered capital per type (DEC-164/165), Declaration 1 / 2 (DEC-208/216/235) =================== */
  // registered capital per type from eBRS (e.capBy when a screen sets it); else cash 50% / asset 40% / labour 10% of e.cap, labour takes the rounding rest
  function capBy(e) {
    if (e.capBy) return e.capBy;
    var c = Math.round(e.cap * 0.5), a = Math.round(e.cap * 0.4);
    return { cash: c, asset: a, labour: e.cap - c - a };
  }
  X.capBy = capBy;
  X.paidBy = function (e) { return paidBy(e); };   // 01/12: per-type split under the capital tiles (capital-common rvTypeSplit)
  X.pendBy = function (e, cb, tr) { return pendBy(e, cb, tr); };
  // 01/12 DEC-331: Cash split by source of capital (p.src 'dom' default | 'for') under the capital tiles
  function capSrc(e) {   // registered cash per source (eBRS field not known yet): e.capSrc when a screen sets it, else mock 80% domestic / rest foreign
    if (e.capSrc) return e.capSrc;
    var c = capBy(e).cash, d = Math.round(c * 0.8);
    return { dom: d, fgn: c - d };
  }
  function srcSpread(amt, cs) { var tot = cs.dom + cs.fgn || 1, d = Math.round(amt * cs.dom / tot); return { dom: d, fgn: amt - d }; }
  function srcAdd(out, p) { var a = payAmt(p); if (p.src === 'for') out.fgn += a; else out.dom += a; return a; }
  function paidSrc(e, cs) {
    var want = paidBy(e).cash, out = { dom: 0, fgn: 0 }, sum = 0, pm = paidMap(e);
    (e.hist || []).forEach(function (h, hi) {
      if (!isPaid(h, hi, pm)) return;
      if (h.pays && h.pays.length) h.pays.forEach(function (p) { if (p.type === 'cash') sum += srcAdd(out, p); });
      else if (String(h.m) === 'cash') { out.dom += h.v; sum += h.v; }
    });
    return sum === want ? out : srcSpread(want, cs);
  }
  function pendSrc(e, cs) {
    var want = pendBy(e, capBy(e)).cash, out = { dom: 0, fgn: 0 }, sum = 0;
    (S.tasks || []).filter(function (x) { return x.ent && x.ent.id === e.id; }).forEach(function (x) {
      if (x.pays && x.pays.length) x.pays.forEach(function (p) { if (p.type === 'cash') sum += srcAdd(out, p); });
    });
    return sum === want ? out : srcSpread(want, cs);
  }
  X.cashSrc = function (e) {
    var cs = capSrc(e), pd = paidSrc(e, cs), pn = pendSrc(e, cs);
    return { total: cs, confirmed: pd, out: { dom: Math.max(0, cs.dom - pd.dom - pn.dom), fgn: Math.max(0, cs.fgn - pd.fgn - pn.fgn) }, review: pn };   // 18/12 DEC-379: Outstanding leaves out Under review
  };
  function spread(amt, cb) {   // split an amount over the three types by the registered shares (labour takes the rounding rest)
    var out = { cash: 0, asset: 0, labour: 0 }, cap = cb.cash + cb.asset + cb.labour || 1, left = amt;
    TYPES.forEach(function (k, i) { var v = i === TYPES.length - 1 ? left : Math.round(amt * cb[k] / cap); out[k] = v; left -= v; });
    return out;
  }
  function paidMap(e) {   // 20/11 D2: paired status of each pay row (rvPayRows), not the raw h.st (a row approved during play stays raw 'pending')
    var m = {};
    (X.payRows ? X.payRows(e) : []).forEach(function (r) { m[r.idx] = r.st === 'complete' ? 1 : 0; });
    return m;
  }
  function isPaid(h, idx, m) { return !!h && h.v > 0 && !!h.m && (m[idx] === 1 || (m[idx] === undefined && h.st === 'complete')); }
  function paidBy(e) {   // what earlier declarations paid per type (row pays when present, else a one-type row; otherwise e.paid spread by capBy)
    var cb = capBy(e), out = { cash: 0, asset: 0, labour: 0 }, sum = 0, pm = paidMap(e);
    if (!(e.paid > 0)) return out;
    (e.hist || []).forEach(function (h, hi) {
      if (!isPaid(h, hi, pm)) return;
      if (h.pays && h.pays.length) h.pays.forEach(function (p) { if (out[p.type] != null) { var a = payAmt(p); out[p.type] += a; sum += a; } });
      else { var ms = String(h.m).split(','); if (ms.length === 1 && out[ms[0]] != null) { out[ms[0]] += h.v; sum += h.v; } }
    });
    if (sum !== e.paid) out = spread(e.paid, cb);
    return out;
  }
  function pendBy(e, cb, tr) {   // requests still in review per type; tr = only that tranche (DEC-197 point 2: Declaration 1 and 2 can be pending together)
    var out = { cash: 0, asset: 0, labour: 0 };
    (S.tasks || []).filter(function (x) { return x.ent && x.ent.id === e.id && (!tr || !X.tr || X.tr.taskTr(e, x) === tr); }).forEach(function (x) {
      var ms = String(x.mode || '').split(',').filter(function (m) { return out[m] != null; });
      if (x.pays && x.pays.length) x.pays.forEach(function (p) { if (out[p.type] != null) out[p.type] += payAmt(p); });
      else if (ms.length === 1) out[ms[0]] += x.amt;
      else { var sp = spread(x.amt, cb); TYPES.forEach(function (k) { out[k] += sp[k]; }); }
    });
    return out;
  }
  function partsOf(h) {
    var o = { cash: 0, asset: 0, labour: 0 }, ms = String(h.m || '').split(',');
    if (h.pays && h.pays.length) { h.pays.forEach(function (p) { if (o[p.type] != null) o[p.type] += payAmt(p); }); return o; }
    if (ms.length === 1 && o[ms[0]] != null) { o[ms[0]] = h.v; return o; }
    return null;
  }
  // 20/11 D3: per-type paid of ONE tranche = its paid rows (row.tr; untagged legacy rows fill the oldest tranche first, as TR.calc does);
  // the tranche paid spread by the capBy shares only when those rows do not add up to the tranche's paid amount
  function trPaidBy(e, row, cb) {
    var pm = paidMap(e), rows = X.tr ? X.tr.calc(e) : [], acc = {}, late = [];
    rows.forEach(function (r) { acc[r.id] = { cash: 0, asset: 0, labour: 0, sum: 0, room: r.paid }; });
    function put(id, h, parts) { var a = acc[id]; TYPES.forEach(function (k) { a[k] += parts[k]; }); a.sum += h.v; }
    (e.hist || []).forEach(function (h, hi) {
      if (!isPaid(h, hi, pm)) return;
      var parts = partsOf(h);
      if (!parts) { acc.bad = true; return; }
      if (h.tr && acc[h.tr]) put(h.tr, h, parts); else late.push([h, parts]);
    });
    late.forEach(function (q) {
      var r = rows.filter(function (x) { return acc[x.id].sum + q[0].v <= acc[x.id].room; })[0];
      if (r) put(r.id, q[0], q[1]); else acc.bad = true;
    });
    var a = acc[row.id];
    return a && !acc.bad && a.sum === row.paid ? a : spread(row.paid, cb);
  }
  function needBy(e, ins) {   // remaining eBRS amount per type for this declaration (tranche: tranche capital by capBy shares)
    var cb = capBy(e), out = {};
    if (ins.cx) {
      var cs = spread(ins.cx.row.cap, cb), ps = trPaidBy(e, ins.cx.row, cb);
      var pt = ins.pend > 0 ? pendBy(e, cb, ins.cx.tr) : { cash: 0, asset: 0, labour: 0 };
      TYPES.forEach(function (k) { out[k] = Math.max(0, cs[k] - ps[k] - pt[k]); });
      return out;
    }
    var paid = paidBy(e), pb = ins.pend > 0 ? pendBy(e, cb) : { cash: 0, asset: 0, labour: 0 };
    TYPES.forEach(function (k) { out[k] = Math.max(0, (cb[k] || 0) - paid[k] - pb[k]); });
    return out;
  }
  // Declaration 2 = the enterprise / tranche already has a first declaration (approved or pending): payRule mode / !rvCanPartial
  function isDecl2(e, ins) {
    if (ins.cx) return ins.cx.rule.mode !== 'CHOOSE';
    return ins.pend > 0 || (e.paid > 0 && !(X.incSplit && X.incSplit(e, 0)));
  }
  function ruleOf(e, f) {   // null when no per-type rule applies (no form, blocked tranche)
    if (!e || !f || !f.pays) return null;
    var ins = X.inst && X.inst(e, f);
    if (!ins || (ins.cx && ins.cx.rule.mode === 'BLOCKED')) return null;
    return ins;
  }
  // DEC-208: Declaration 1 -> per type <= remaining eBRS amount (cbtOver); Declaration 2 -> each type must equal its remaining amount (d2Short under, xtLine over)
  X.cbtRule = function (e, f) {
    var ins = ruleOf(e, f); if (!ins) return null;
    var need = needBy(e, ins), d2 = isDecl2(e, ins);
    return {
      exact: true,
      line: function (k, v) {
        var nd = need[k] || 0;
        if (d2) {
          if (v === nd) return '';
          if (v < nd) return t('d2Short').replace('{type}', ptLabel(k)).replace('{rem}', fmt(nd - v));
          return nd > 0 ? t('xtLine').replace('{type}', ptLabel(k)).replace('{amt}', fmt(v)).replace('{need}', fmt(nd))
            : t('cbtOver').replace(/\{type\}/g, ptLabel(k)).replace('{amt}', fmt(v)).replace('{cap}', fmt(nd));
        }
        return v > nd ? t('cbtOver').replace(/\{type\}/g, ptLabel(k)).replace('{amt}', fmt(v)).replace('{cap}', fmt(nd)) : '';
      }
    };
  };
  // 20/11 D3 Part 2: autofill (Alt+F) asks for the amount each type still has to pay
  X.needByType = function (e, f) { var ins = ruleOf(e, f); return ins ? { d2: isDecl2(e, ins), need: needBy(e, ins) } : null; };
  // DEC-165 per-type lines (the eBRS cap per type when no rule applies), then the total over the outstanding amount
  X.cbtBlockers = function (e, f) {
    var cb = capBy(e), out = [], rule = X.cbtRule(e, f);
    TYPES.forEach(function (k) {
      var v = sumOf(f.pays, k);
      if (rule && rule.exact) { var ex = rule.line(k, v); if (ex) out.push(ex); return; }
      if (v > (cb[k] || 0)) out.push(t('cbtOver').replace(/\{type\}/g, ptLabel(k)).replace('{amt}', fmt(v)).replace('{cap}', fmt(cb[k] || 0)));
    });
    var ins = X.inst && X.inst(e, f), tot = total(f.pays);
    if (!(rule && rule.exact) && ins && !(ins.cx && ins.cx.rule.mode === 'BLOCKED') && tot > ins.remain) out.push(t('cbtOverTotal').replace('{amt}', fmt(tot)).replace('{rem}', fmt(ins.remain)));
    return out;
  };
  // DEC-216: Declaration 1 total (all types) >= 30% of the tranche capital (increase tranche: the increase; no picker: the latest increase when something is paid, else the capital).
  // null when there is no minimum (Declaration 2, blocked tranche, partial return form)
  X.min30 = function (e, f) {
    if (!e || !f || f.rvPartial) return null;
    var ins = X.inst && X.inst(e, f);
    if (!ins || (ins.cx && ins.cx.rule.mode === 'BLOCKED') || isDecl2(e, ins) || f.payMode !== 'partial') return null;   // 24/11: Split only
    var base;
    if (ins.cx) base = ins.cx.row.cap;
    else { var c = e.capChg && e.capChg[e.capChg.length - 1]; base = (e.paid > 0 && c) ? (c.to - c.from) : e.cap; }
    return Math.min(Math.round(base * 0.3), ins.remain);
  };
  // Error lists shown after a Submit click (DEC-185 (3) + DEC-184 (4)): totalLines -> box #declTotalErr under the capital items, errLines -> #declErrList above the Submit row
  X.totalLines = function (e, f) {
    if (!f.pays.length) return [t('errNoPay')];
    var ins = X.inst && X.inst(e, f), out = [];
    if (ins && !(ins.cx && ins.cx.rule.mode === 'BLOCKED') && total(f.pays) > ins.remain && !X.cbtBlockers(e, f).length) out.push(t('rvErrOver').replace('{amt}', fmt(ins.remain)));
    var mn = X.min30(e, f);   // 19/11 DEC-216 minimum joins the same box
    if (ins && !f.rvPartial && f.payMode !== 'partial' && f.payMode !== 'custom' && !isDecl2(e, ins) && !(ins.cx && ins.cx.rule.mode === 'BLOCKED') && payTotal(f.pays) < ins.remain) out.push(t('rvErrBelow').replace('{total}', fmt(payTotal(f.pays))).replace('{amt}', fmt(ins.remain)));   // 24/11 Pay once = the full amount
    if (mn != null && payTotal(f.pays) < mn) out.push(t('d1ErrMin').replace('{total}', fmt(payTotal(f.pays))).replace('{amt}', fmt(mn)));
    return out;
  };
  X.errLines = function (e, f) { return f.pays.length ? X.cbtBlockers(e, f) : []; };

  // mock eBRS shareholder list (a screen may set e.shareholders = ['name', ...])
  var DEFAULT_SH = ['Mr. Somphone Vongsa', 'Ms. Keo Phommachanh', 'Mr. Bounmy Sengdara'];
  X.shareholders = function (e) { return e && e.shareholders && e.shareholders.length ? e.shareholders : DEFAULT_SH; };

  /* =================== pay blocks =================== */
  // New item: upstream payNew + cash source 'dom' (10/11) + asset appraiser MOIC (DEC-089) + DEC-164 type / room of the registered capital per type.
  // replaces base payNew + wraps from: zzzzz-docs-2026-11-10.js, zzzzzzz-moic-2026-11-11.js, zzzzzzzzzzzzzzzzz-capital-by-type-2026-11-17.js
  payNew = function (type, left) {
    if (inForm()) {   // DEC-164: never a zero-capital type; the prefilled amount stays within the type's room
      var cb = capBy(curEnt());
      if (!(cb[type] > 0)) { var alt = TYPES.filter(function (k) { return cb[k] > 0; })[0]; if (alt) type = alt; }
      left = Math.min(left, Math.max(0, (cb[type] || 0) - sumOf(S.form.pays, type)));
    }
    var v = left > 0 ? fmt(left) : '', p = { type: type, open: true, touched: false, err: '', files: [] };
    if (type === 'cash') { p.amt = v; p.src = 'dom'; p.bank = 'APB'; p.acctNo = ''; p.acctName = ''; }
    else if (type === 'labour') p.lb = { name: '', idNo: '', skill: 'skTech', role: '', months: '', value: v };
    else { p.cat = 'land'; p.firmType = 'moic'; p.firmName = ''; p.vals = {}; p.vals[ASSET_PRICE_KEY.land] = v; }   // DEC-089: new asset items start as MOIC (no firm)
    return p;
  };
  // helper for screens.js / autofill.js: make an asset item go to an in-network appraiser (the pre-DEC-089 default)
  X.asInNet = function (p) {
    p.firmType = 'in';
    p.firmName = (MASTER.valfirms.filter(function (vf) { return vf.net === 'in'; })[0] || {}).nm || '';
    return p;
  };

  // Field checks of one block, then its required documents (one box per document type, S1). Upstream's own document test is not used.
  function itemErr(p) {
    if (p.type === 'cash') {
      if (!payAmt(p)) return t('errAmt');
      if (blank(p.bank) || blank(p.acctNo) || blank(p.acctName)) return t('errPayFields');
    } else if (p.type === 'labour') {
      var lb = p.lb || {};
      if (blank(lb.name) || blank(lb.idNo) || blank(lb.skill)) return t('errPayFields');
      if (!payAmt(p)) return t('errAmt');
    } else {
      if (blank((p.vals || {})[ASSET_REQ[p.cat]])) return t('errAssetField');
      if (!payAmt(p)) return t('errAmt');
    }
    var miss = X.docOpts(p).filter(function (o) { return o.req && !p.files.some(function (x) { return x.k === o.k; }); });
    return miss.length ? t('errFile') + ' - ' + t('reqLbl') + ': ' + miss.map(function (o) { return o.lbl; }).join(', ') : '';
  }
  // 18/11 field errors: { <data-pf path>: message } (amount fields errAmt, other required fields fieldReq)
  function fieldErrs(p) {
    var o = {}, req = t('fieldReq'), amt = t('errAmt');
    if (p.type === 'cash') {
      if (!payAmt(p)) o.amt = amt;
      if (blank(p.bank)) o.bank = req;
      if (blank(p.acctNo)) o.acctNo = req;
      if (blank(p.acctName)) o.acctName = req;
    } else if (p.type === 'labour') {
      var lb = p.lb || {};
      if (blank(lb.name)) o['lb.name'] = req;
      if (blank(lb.idNo)) o['lb.idNo'] = req;
      if (blank(lb.skill)) o['lb.skill'] = req;
      if (!payAmt(p)) o['lb.value'] = amt;
    } else {
      var v = p.vals || {};
      if (blank(v[ASSET_REQ[p.cat]])) o['vals.' + ASSET_REQ[p.cat]] = req;
      if (!payAmt(p)) o['vals.' + ASSET_PRICE_KEY[p.cat]] = amt;
    }
    return o;
  }
  // replaces base payErr + wraps from: review-2026-11-06.js (documents per box), zzzzzzzzzzzzzzzzzzzzz-field-errors-2026-11-18.js (p.ferr for the field-level errors)
  payErr = function (p) {
    var r = itemErr(p);
    if (!r) { delete p.ferr; return r; }
    var fe = fieldErrs(p);
    if (!Object.keys(fe).length && r.indexOf(t('errFile')) === 0) fe.files = r;
    p.ferr = fe;
    return r;
  };

  // Block header. No amount since 08/11 (value-label); newPill = "New item" pill of an asset added after a Return (DEC-203).
  // replaces base payHead + wraps from: review-2026-11-08-zz-value-label.js (and the .pamt strip of its payCardView wrap)
  payHead = function (p, i, n, editable, newPill, no) {   // `no` = display number inside a type group (read-only view, X.payGroups); default i + 1
    return '<div class="pblk-h"><div class="pl"><span class="pt">' + luSvg(PAY_ICON[p.type]) + ptLabel(p.type) + '</span>' +
      '<span class="pn">' + t('payN') + ' ' + (typeof no === 'number' ? no : i + 1) + '</span>' + (newPill ? '<span class="pill p-proof" data-ranew="1" style="margin-left:8px">' + t('raNewPill') + '</span>' : '') +
      (editable && n > 1 ? '<button type="button" class="lnkbtn prm" data-rmpay="' + i + '">' + t('payRemove') + '</button>' : '') + '</div>' +
      '<div class="pr">' + tglBtn('data-tglpay="' + i + '"', p.open !== false) + '</div></div>';
  };

  /* Nid upload slots (20/11 nid-declare C1): one .upslot per document type, an Attach button carrying the drop hook, attached files as chips.
     dropAttr(k) / rmAttr(k, fileIndex) = the data-* hooks the capital-common bind (items) or the bind below (petition) look for. */
  function upChip(f, rm) {
    return '<span class="upchip" data-file="' + esc(f.name) + '" title="' + esc(f.name) + '" style="cursor:pointer">' + luSvg('circleCheck') +
      '<span class="nm">' + esc(f.name) + '</span><small>' + esc(f.size || fileSizeMock(f.name)) + '</small>' +
      '<span class="frm" ' + rm + ' title="' + esc(t('cancel')) + '">✕</span></span>';
  }
  function upList(opts, allFiles, dropAttr, rmAttr, row) {
    var max = X.maxFiles || 5;
    return '<div class="uplist">' + opts.map(function (o) {
      var files = [];
      allFiles.forEach(function (f, idx) { if (f.k === o.k) files.push(upChip(f, rmAttr(o.k, idx))); });
      var n = files.length, full = n >= max;   // 10/11: up to 5 files per slot; a full slot has no Attach button
      return '<div class="upslot' + (row ? ' ' + row.cls : '') + '"' + (row ? ' data-rvstate="' + row.state + '"' : '') + '>' +
        '<div class="uphead"><span class="uplbl">' + o.lbl + (o.req ? ' *' : ' <span class="upopt">' + t('suOptional') + '</span>') + '</span>' +
        '<span class="upcnt num">' + n + '/' + max + '</span>' +
        (full ? '' : '<button type="button" class="upbtn" ' + dropAttr(o.k) + '>' + luSvg('upload') + t('upAttach') + '</button>') + '</div>' +
        (n ? '<div class="upfiles">' + files.join('') + '</div>' : '') +
        (full ? '<div class="hint nd-full" data-rvstate="limit-reached">' + t('rvLimitReached').replace('{n}', n).replace('{max}', max) + '</div>' : '') +
        (row && row.err ? row.err : '') + '</div>';
    }).join('') + '</div>';
  }
  function itemDocs(p, i) {   // S1 + Nid: the document boxes of one capital item (types by payment type / asset category, Other on every type)
    return '<div class="nd-grp"><b>' + t('fDocs') + '</b></div><div class="hint uprule">' + t('ndRule') + '</div>' +
      upList(X.docOpts(p), p.files, function (k) { return 'data-rvdrop="' + i + '|' + k + '"'; }, function (k, idx) { return 'data-rvrm="' + i + '|' + k + '|' + idx + '"'; });
  }
  function reqPaths(p) {   // fields payErr / the field errors check: their labels end with " *" (Nid C3)
    return p.type === 'cash' ? ['amt', 'bank', 'acctNo', 'acctName'] : p.type === 'labour' ? ['lb.name', 'lb.idNo', 'lb.skill', 'lb.value']
      : ['vals.' + ASSET_REQ[p.cat], 'vals.' + ASSET_PRICE_KEY[p.cat]];
  }

  /* One editable capital item on Declare (also the partial return form and a new asset added after a Return).
     o.lockMethod: payment type select disabled (partial form, DEC-203 new asset); o.newPill: "New item" pill.
     replaces base payCardEdit + wraps from: review-2026-11-06.js (S1 upload boxes, S6 labour remark, cash source, DEC-089 appraiser radio),
     zzzzzzzzzzzzzzzzz-capital-by-type-2026-11-17.js (DEC-164 zero-capital types hidden), zzzzzzzzzzzzzzzzzzzzz-field-errors-2026-11-18.js,
     zzzzzzzzzzzzzzzzzzzzzzzzzzz-dec208-shareholders-2026-11-18.js (shareholder select), zzzz...-nid-declare-2026-11-20.js (C1 upload slots, C3 " *") */
  payCardEdit = function (p, i, n, o) {
    o = o || {};
    // 18/11 field errors: after a Submit click (S.form.tried) each failing field gets .ferr + its message; the block-level text stays only for missing documents
    var fe = null, blockErr = p.err;
    if (p.ferr && S.form && S.form.tried) {
      fe = fieldErrs(p);
      if (!Object.keys(fe).length) { var r = itemErr(p); if (r && r.indexOf(t('errFile')) === 0) fe.files = r; }
      p.ferr = fe;
      if (!Object.keys(fe).length) { delete p.ferr; fe = null; } else blockErr = fe.files || '';
    }
    var req = reqPaths(p);
    var id = function (path) { return 'pf-' + i + '-' + path.replace('.', '-'); };
    var field = function (path, lbl, ctl) {
      var er = fe && fe[path];
      if (req.indexOf(path) >= 0 && !/\*\s*$/.test(lbl)) lbl += ' *';
      return '<div class="field' + (er ? ' ferr' : '') + '"><label for="' + id(path) + '">' + lbl + '</label>' + ctl + (er ? '<div class="hint err ferr-msg">' + er + '</div>' : '') + '</div>';
    };
    var inp = function (path, lbl, val, q) {
      q = q || {};
      return field(path, lbl, '<input id="' + id(path) + '" data-pf="' + i + '|' + path + '"' + (q.num ? ' class="num" inputmode="numeric"' : '') +
        (q.ph ? ' placeholder="' + esc(q.ph) + '"' : '') + ' value="' + esc(val || '') + '">' + (q.hint || ''));
    };
    var sel = function (path, lbl, opts, cur) {
      return field(path, lbl, '<select id="' + id(path) + '" data-pf="' + i + '|' + path + '">' +
        opts.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === cur ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>');
    };
    var adjHint = '';
    if (p.rvAdj) {
      var adjE = curEnt();
      adjHint = '<div class="hint rv-adj">' + (p.rvAdj === 'min' || p.rvAdj === 'full'
        ? t(p.rvAdj === 'min' ? 'rvAmtAdjMin' : 'rvAmtAdjFull').replace('{min}', fmt(adjE ? X.inst(adjE, S.form).min : 0))
        : t('rvAmtAdjMax').replace('{max}', fmt(p.rvAdjMax || 0))) + '</div>';
    }
    var body = '';
    if (p.type === 'cash') {
      body = '<div class="g4">' + inp('amt', t('dcAmtPaid') + ' *', p.amt, { num: 1, hint: adjHint }) +
        sel('bank', t('bankCode') + ' *', PAY_BANKS.map(function (b) { return [b[0], b[1] ? t(b[1]) : b[0]]; }), p.bank) +
        inp('acctNo', t('fromAcctNo') + ' *', p.acctNo, { ph: t('fromAcctNoPh') }) + inp('acctName', t('fromAcctName') + ' *', p.acctName, { ph: t('fromAcctNamePh') }) + '</div>' +
        '<div class="field rv-src"><label>' + t('rvSrcLbl') + ' *</label><div class="radrow">' +   // 10/11: capital source; the document list follows it
        '<label><input type="radio" name="src' + i + '" data-rvsrc="' + i + '|dom"' + (p.src === 'for' ? '' : ' checked') + '>' + t('rvSrcDom') + '</label>' +
        '<label><input type="radio" name="src' + i + '" data-rvsrc="' + i + '|for"' + (p.src === 'for' ? ' checked' : '') + '>' + t('rvSrcFor') + '</label></div></div>' +
        itemDocs(p, i);
    } else if (p.type === 'labour') {
      var lb = p.lb || {};
      body = '<div class="g4">' + inp('lb.name', t('lbName') + ' *', lb.name) + inp('lb.idNo', t('lbId') + ' *', lb.idNo) +
        sel('lb.skill', t('lbSkill') + ' *', PAY_SKILLS.map(function (k) { return [k, t(k)]; }), lb.skill) + inp('lb.role', t('lbRole'), lb.role) +
        inp('lb.months', t('lbMonths'), lb.months, { num: 1 }) + inp('lb.value', t('lbValue') + ' *', lb.value, { num: 1 }) + '</div>' +
        '<div class="field"><label for="pf-' + i + '-remark">' + t('rvRemark') + '</label><textarea id="pf-' + i + '-remark" rows="3" data-rvremark="' + i + '" placeholder="' + esc(t('rvRemarkPh')) + '">' + esc(lb.remark || '') + '</textarea></div>' +   // S6: remark above the uploads
        itemDocs(p, i);
    } else {
      var ft = X.firmType(p), inNet = ft === 'in', moic = ft === 'moic';   // 11/11 DEC-089: MOIC (Checker) | In-network | Out-network; DEC-092: a firm-returned asset may switch to MOIC
      body = '<div class="g4">' + (p.cat === 'other' ? '' : sel('cat', t('assetCategory'), ['land', 'building', 'car', 'machine'].map(function (k) { return [k, t(k + 'Type')]; }), p.cat)) +   // DEC-300: Other is its own group (no category select there, and none offers Other)

        // 04/12: valuation firm type is a dropdown (was 3 radios): MOIC (Checker) | In-network | Out-of-network
        '<div class="field"><label for="pf-' + i + '-firmType">' + t('firmNet') + '</label><select id="pf-' + i + '-firmType" data-pfirmsel="' + i + '">' +
        [['moic', t('moicOpt')], ['in', t('inNet')], ['out', t('outNetShort')]].map(function (o) { return '<option value="' + o[0] + '"' + (ft === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>' +
        (moic ? '<div class="field rv-moic-hint"><span class="hint">' + t('moicHint') + '</span></div>' : inNet ? sel('firmName', t('firmNameLbl'), MASTER.valfirms.filter(function (vf) { return vf.net === 'in'; }).map(function (vf) { return [vf.nm, vf.nm]; }), p.firmName)
          : inp('firmName', t('firmNameLbl'), p.firmName, { ph: t('firmNamePh') })) +
        ASSET_FIELDS[p.cat].map(function (af) { return inp('vals.' + af[0], L(af[1]), (p.vals || {})[af[0]], { num: af[2] === 'number' }); }).join('') + '</div>' +
        (p.cat === 'other' ? dnNote('รีวิว 24/11', NOTE_OTHER) : '') + itemDocs(p, i);
    }
    // DEC-208: shareholder select = first field of the item (required, shown after a Submit click like the field errors)
    var sh = '';
    if (inDeclare() && !S.form.rvPartial && S.form.pays.indexOf(p) >= 0) {
      var e = curEnt(), shErr = S.form.tried && blank(p.shareholder), list = e ? X.shareholders(e) : [];
      var opts = '<option value=""' + (blank(p.shareholder) ? ' selected' : '') + '>' + t('shPh') + '</option>' + list.concat(blank(p.shareholder) || (e && list.indexOf(p.shareholder) >= 0) ? [] : [p.shareholder]).map(function (nm) {
        return '<option value="' + esc(nm) + '"' + (nm === p.shareholder ? ' selected' : '') + '>' + esc(nm) + '</option>';
      }).join('');
      sh = '<div class="field' + (shErr ? ' ferr' : '') + '"><label for="pf-' + i + '-shareholder">' + t('shLbl') + ' *</label><select id="pf-' + i + '-shareholder" data-pf="' + i + '|shareholder">' + opts + '</select>' +
        '<div class="hint dec208-help">' + t('shHelp') + '</div>' + (shErr ? '<div class="hint err ferr-msg">' + t('fieldReq') + '</div>' : '') + '</div>';
    }
    // 25/11 DEC-300: the payment type comes from the group the item sits in (no per-item type select); `sh` = shareholder select only
    var method = sh ? '<div class="g4">' + sh + '</div>' : '';
    return '<div class="pblk">' + payHead(p, i, n, true, o.newPill, o.no) + (p.open !== false ? method + body : '') +
      (blockErr ? '<div class="hint err">' + blockErr + '</div>' : '') + '</div>';
  };

  /* 25/11 appraisal vs declared (read-only asset item): appraised < declared -> muted "Shortfall" cell (declared - appraised; the counted amount is the appraised value).
     Appraised > declared: no cell - the Checker rejects and the owner re-declares via eBRS (DEC-302 replaced the DEC-301 "Excess value" cell). Equal / not appraised -> nothing. */
  Object.assign(D.en, { shortLbl: 'Shortfall', grpItem1: 'item', grpItemN: 'items' });
  Object.assign(D.lo, { shortLbl: 'ສ່ວນທີ່ຂາດ', grpItem1: 'ລາຍການ', grpItemN: 'ລາຍການ' });
  function apprExtra(p) {
    if (!p || p.type !== 'asset' || p.appraised == null) return '';
    var decl = numOf((p.vals || {})[ASSET_PRICE_KEY[p.cat]]), apr = Number(p.appraised) || 0;
    if (!decl || apr >= decl) return '';
    return '<div class="rv-short" style="opacity:.65"><span class="k">' + t('shortLbl') + '</span><span class="v num">' + fmt(decl - apr) + '</span></div>';
  }
  /* 25/11 payments grouped by type, always Cash > Asset > Labour > Other (Other = asset with cat 'other', DEC-264). pays stays a flat array: grouped at render time only.
     renderItem(p, origIndex, numberInGroup) -> HTML (origIndex = position in `pays`, for data-* hooks). Each non-empty group = sub-header (label, count, subtotal) + its items. */
  Object.assign(D.en, { grpAdd: 'Add', grpEmpty: 'No items yet' });
  Object.assign(D.lo, { grpAdd: 'ເພີ່ມ', grpEmpty: 'ຍັງບໍ່ມີລາຍການ' });
  var GRP_KEY = function (p) { return p.type === 'asset' && p.cat === 'other' ? 'other' : p.type; };
  X.grpKey = GRP_KEY;
  X.grpNo = function (pays, i) { var n = 0; for (var k = 0; k <= i; k++) if (GRP_KEY(pays[k]) === GRP_KEY(pays[i])) n++; return n; };
  /* o (edit form, DEC-300): { allowed: function (g) -> bool } = show ALL allowed groups even when empty (header + "No items yet" + Add button each, data-addpay="<group>");
     a group that is not allowed and has no items is hidden. Without o: read-only, only non-empty groups. */
  X.payGroups = function (pays, renderItem, o) {
    return ['cash', 'asset', 'labour', 'other'].map(function (g) {
      var items = [];
      (pays || []).forEach(function (p, i) { if (GRP_KEY(p) === g) items.push({ p: p, i: i }); });
      if (!items.length && !(o && o.allowed(g))) return '';
      var sum = items.reduce(function (a, x) { return a + (Number(payAmt(x.p)) || 0); }, 0), lbl = g === 'other' ? t('otherType') : ptLabel(g);
      if (o) {   // 25/11 edit form: each group is its own card (icon + label + count + subtotal); empty = dashed "No items yet" box with the group's Add button
        var add = '<button type="button" class="btn ghost" data-addpay="' + g + '">' + luSvg('plus') + t('grpAdd') + ' ' + lbl + '</button>';
        return '<div class="pgrp pgrp-card" data-pgrp="' + g + '"><div class="pgrp-h"><span class="pgrp-ic">' + luSvg(PAY_ICON[g === 'other' ? 'asset' : g]) + '</span>' +
          '<b>' + lbl + '</b><span class="pgrp-cnt">' + items.length + ' ' + t(items.length === 1 ? 'grpItem1' : 'grpItemN') + '</span>' +
          '<span class="num pgrp-sum">' + fmt(sum) + ' LAK</span></div>' +
          (items.length ? '<div class="pgrp-items">' + items.map(function (x, n) { return renderItem(x.p, x.i, n + 1); }).join('') + '</div><div class="pgrp-add">' + add + '</div>'
            : '<div class="pgrp-empty" data-pgrp-empty="' + g + '"><span>' + t('grpEmpty') + '</span>' + add + '</div>') + '</div>';
      }
      return '<div class="pgrp" data-pgrp="' + g + '"><div class="pgrp-h" style="display:flex;align-items:baseline;gap:10px;margin:4px 0 10px;padding-bottom:6px;border-bottom:1px solid var(--line,#E4E6EF)">' +
        '<b>' + lbl + '</b><span style="color:var(--muted,#6B7290);font-size:12px">' + items.length + ' ' + t(items.length === 1 ? 'grpItem1' : 'grpItemN') + '</span>' +
        '<span class="num" style="margin-left:auto;font-weight:600">' + fmt(sum) + ' LAK</span></div>' +
        (items.length ? items.map(function (x, n) { return renderItem(x.p, x.i, n + 1); }).join('') : '<div class="hint" style="margin:0 0 10px">' + t('grpEmpty') + '</div>') +
        (o ? '<button type="button" class="btn ghost" data-addpay="' + g + '" style="margin:4px 0 20px">' + luSvg('plus') + t('grpAdd') + ' ' + lbl + '</button>' : '') + '</div>';
    }).join('');
  };

  /* Read-only capital item (Checker / Approver case page, request View, draft View, locked items of the partial return form).
     replaces base payCardView + wraps from: review-2026-11-06.js (labour remark), review-2026-11-08-z-capital-flow.js ("Returned" strip; its appraisal-adjusted header amount was never shown),
     review-2026-11-08-zz-value-label.js (no header amount, documents as sectioned thumbnails, "Value (LAK)"), zzzzz-docs-2026-11-10.js (capital source line),
     zzzzzzz-moic-2026-11-11.js (MOIC appraiser cell), zzzzzzzz-checker-gate-2026-11-11.js (appraised value cell), zzzzzzzzzzzzzzzzzzzzzz-return-add-asset-2026-11-18.js (new asset stays editable).
     The shareholder cell is added by screens/request-view.js. */
  payCardView = function (p, i, no) {   // `no` (number only; map() passes the array as 3rd arg) = item number inside its type group
    // DEC-203: an asset added after a Return is an editable block in the partial form (Remove shown, type locked, "New item" pill)
    if (p && p.rvAdded && S.view === 'declare' && S.form && S.form.rvPartial && S.form.pays && S.form.pays.indexOf(p) >= 0) return payCardEdit(p, i, 2, { lockMethod: true, newPill: true });
    var cell = function (k, v) { return '<div><span class="k">' + k + '</span><span class="v">' + (v == null || v === '' ? '-' : esc(v)) + '</span></div>'; };
    var sh = X.shCell(p, i);   // DEC-208: shareholder = first cell of the item (screens/request-view.js)
    var docs = function () {   // 09/11: one thumbnail row per document type of the declare form (rvDocOpts order); unknown / seeded keys join "Other documents"
      if (!(p.files && p.files.length)) return '<div><div class="pv" style="grid-template-columns:1fr"><div><span class="k">' + t('fDocs') + '</span></div></div><div class="hint">' + t('noFiles') + '</div></div>';
      var opts = X.docOpts(p), known = opts.map(function (o) { return o.k; }), groups = [];
      var unk = p.files.filter(function (f) { return known.indexOf(f.k) < 0; });
      opts.forEach(function (o) {
        var fs = p.files.filter(function (f) { return f.k === o.k; });
        if (o.k === 'other' || o.k === 'OTHER') fs = fs.concat(unk);
        if (fs.length) groups.push({ lbl: o.lbl, req: o.req, files: fs });
      });
      if (unk.length && !groups.some(function (g) { return g.files.indexOf(unk[0]) >= 0; })) groups.push({ lbl: t('docOther'), files: unk });
      return X.thumbGroups(groups);
    };
    var body = '';
    if (p.open !== false) {
      if (p.type === 'cash') {
        var bk = PAY_BANKS.filter(function (b) { return b[0] === p.bank; })[0];
        body = '<div class="pv">' + sh + cell(t('dcAmtPaid'), fmt(payAmt(p))) + cell(t('bankCode'), bk && bk[1] ? t(bk[1]) : p.bank) + cell(t('fromAcctNo'), p.acctNo) + cell(t('fromAcctName'), p.acctName) + '</div>' +
          '<div class="pv" style="grid-template-columns:1fr;margin-bottom:10px"><div><span class="k">' + t('rvSrcShown') + '</span><span class="v">' + t(p.src === 'for' ? 'rvSrcFor' : 'rvSrcDom') + '</span></div></div>' + docs();   // 10/11 source of capital as a line
      } else if (p.type === 'labour') {
        var lb = p.lb || {};
        body = '<div class="pv">' + sh + cell(t('lbName'), lb.name) + cell(t('lbId'), lb.idNo) + cell(t('lbSkill'), lb.skill ? t(lb.skill) : '') + cell(t('lbRole'), lb.role) +
          cell(t('lbMonths'), lb.months) + cell(t('lbValue'), fmt(payAmt(p))) + '</div>' +
          (lb.remark ? '<div><div class="pv" style="grid-template-columns:1fr"><div><span class="k">' + t('rvRemark') + '</span><span class="v">' + esc(lb.remark) + '</span></div></div></div>' : '') + docs();
      } else {
        var priceKey = ASSET_PRICE_KEY[p.cat];
        body = '<div class="pv">' + sh + cell(t('assetCategory'), t(p.cat + 'Type')) +
          (X.firmType(p) === 'moic' ? cell(t('moicApprLbl'), t('moicApprVal'))   // DEC-089: MOIC asset = "Appraiser: MOIC (Checker)", no firm
            : cell(t('firmNet'), p.firmType === 'out' ? t('outNetShort') : t('inNet')) + cell(t('firmNameLbl'), p.firmName)) +
          ASSET_FIELDS[p.cat].filter(function (af) { return (p.vals || {})[af[0]]; }).map(function (af) {
            return cell(L(af[1]).replace(/ \*$/, ''), p.vals[af[0]]) +
              (af[0] === priceKey && p.appraised != null ? '<div><span class="k">' + t('ckApprLbl') + '</span><span class="v num">' + fmt(Number(p.appraised) || 0) + '</span></div>' : '');   // 11/11 checker gate: appraised value
          }).join('') + apprExtra(p) + '</div>' + docs();
      }
    }
    var ret = p.ret ? '<div class="cf-retstrip"><span class="pill p-warn">' + t('cfRetFlag') + '</span><span class="cf-retwho">' + t('cfRetBy').split('{firm}').join(esc(p.ret.by || '')) + '</span>' +
      '<span class="cf-retwhy">' + esc(L(p.ret.reason) || '') + '</span></div>' : '';   // 09/11: asset returned by its valuation firm (flag + reason under the header)
    return '<div class="pblk">' + payHead(p, i, 0, false, false, no) + ret + body + '</div>';
  };

  /* =================== Declare page =================== */
  function formKey(e) {   // petition form of the enterprise type
    var en = (e && e.type && e.type.en) || '';
    return /sole/i.test(en) ? 'ptFormSole' : /partner/i.test(en) ? 'ptFormPart' : 'ptFormCo';
  }
  X.petMock = function () { return [{ k: 'PETITION', name: 'petition-form-signed.pdf', size: '210 KB' }]; };

  // 10/11 tranche picker (DEC-082/084/087): more than one tranche = the full list is ALWAYS shown (paid / in-review ones disabled); its draft chip per tranche
  function trPicker(e, f, cx) {
    var T = X.tr, locked = !!(f.rvResub || f.rvPartial), dm = function (s) { return String(s).slice(0, 5); };
    return '<div class="card rv-trpicker" data-rvstate="tr-picker"><div class="c" style="padding:16px"><div class="fsec"><div class="fsh"><span class="n">' + tx('trPickTitle') + '</span></div>' +
      '<div class="fsub" style="margin:4px 0 12px">' + tx('trPickSub') + '</div>' +
      cx.rows.map(function (r) {
        var dr = X.draftFor && X.draftFor(e, r.id);
        return T.item(e, r, { radio: true, on: r.id === cx.tr, locked: locked, rule: T.payRule(e, r.id, cx.ex),
          draft: dr ? ' <span class="rv-chip">' + L(B('ຮ່າງ ' + dm(dr.savedAt || ''), 'Draft saved ' + dm(dr.savedAt || ''))) + '</span>' : '' });
      }).join('') +
      '<div class="audit" style="margin:4px 0 8px">' + L(B('ແຕ່ລະງວດມີວັນຄົບກຳນົດ (ວັນຈົດທະບຽນ / ວັນເພີ່ມທຶນ + 1 ປີ) ຍອດຊຳລະ ແລະ ການນັບມື້ເກີນກຳນົດຂອງຕົນເອງ. ເງິນທີ່ຊຳລະຕັດງວດທີ່ເລືອກ. ການເພີ່ມທຶນຫຼັງຄົບກຳນົດບໍ່ເລີ່ມນັບໃໝ່.', 'Each tranche has its own due date (registration / increase date + 1 year), paid amount and overdue clock. A payment goes to the selected tranche. Increasing the capital after the deadline does not restart the clock.')) + '</div><div class="rv-note-draft">' + '<div class="dn-note"><span class="dn-tag">รีวิว 10/11</span><span class="dn-txt">Draft แยกต่อก้อนทุน (DEC-087, ผู้ใช้ 10/11) · เข้าหน้าแล้วเลือก radio แรกที่เลือกได้ · คลิกก้อนไหนเปิด draft ของก้อนนั้น · 1 คำขอจ่ายได้ 1 ส่วนทุน (DEC-082) · แผนชำระ (เต็ม / แบ่ง 30-70) คิดจากทุนของส่วนทุนที่เลือก และแก้ไม่ได้หลังส่ง (DEC-080/084)</span></div></div>' +
      '</div></div></div>';
  }
  // 10/11 petition: ONE signed notification form per declaration, its own card above "Capital being paid" (Nid C2: "1. <title> *" + Download link; DEC-225/233 row = one upload slot)
  function petCard(f) {
    return '<div class="card rv-petcard" data-rvstate="petition-card"><div class="c" style="padding:16px"><div class="fsec"><div class="fsh"><span class="n">' + t('ptTitle') + '</span>' +
      '<button type="button" class="lnkbtn dlform" data-ptdl="1" title="">' + luSvg('download') + t('ptDownload') + '</button></div>' +
      '<div class="fsub" style="margin:4px 0 16px">' + t('ptSub') + ' · ' + t('ndRule').replace(/ · /g, ' - ') + '</div>' +
      upList([{ k: 'PETITION', lbl: t('ptFileLbl'), req: 1 }], f.petition || [], function (k) { return 'data-ptdrop="' + k + '"'; }, function (k, idx) { return 'data-ptrm="' + idx + '"'; },
        { cls: 'rv-petrow', state: 'petition', err: f.petErr ? '<div class="hint err">' + f.petErr + '</div>' : '' }) + '</div></div></div>';
  }
  // DEC-208: "Declared by shareholder" table (no percentages), re-rendered with the form
  function shSummary(e, f) {
    var names = X.shareholders(e).slice(), rows = {}, order = [];
    f.pays.forEach(function (p) {
      if (blank(p.shareholder)) return;
      if (!rows[p.shareholder]) { rows[p.shareholder] = { cash: 0, asset: 0, labour: 0 }; order.push(p.shareholder); }
      rows[p.shareholder][p.type] += payAmt(p);
    });
    var list = names.filter(function (n) { return rows[n]; }).concat(order.filter(function (n) { return names.indexOf(n) < 0; }));
    var body, grand = { cash: 0, asset: 0, labour: 0 };
    if (!list.length) body = '<div class="dec208-empty">' + t('shEmpty') + '</div>';
    else {
      var th = '<tr><th>' + t('shLbl') + '</th>' + TYPES.map(function (k) { return '<th class="r">' + ptLabel(k) + '</th>'; }).join('') + '<th class="r">' + t('shTotalCol') + '</th></tr>';
      var trs = list.map(function (n) {
        var r = rows[n], s = r.cash + r.asset + r.labour;
        TYPES.forEach(function (k) { grand[k] += r[k]; });
        return '<tr><td>' + esc(n) + '</td>' + TYPES.map(function (k) { return '<td class="r num">' + fmt(r[k]) + '</td>'; }).join('') + '<td class="r num"><b>' + fmt(s) + '</b></td></tr>';
      }).join('');
      var gs = grand.cash + grand.asset + grand.labour;
      trs += '<tr class="tot"><td>' + t('shTotal') + '</td>' + TYPES.map(function (k) { return '<td class="r num">' + fmt(grand[k]) + '</td>'; }).join('') + '<td class="r num"><b>' + fmt(gs) + '</b></td></tr>';
      body = '<table class="dec208-tbl"><thead>' + th + '</thead><tbody>' + trs + '</tbody></table>';
    }
    return '<div class="dec208-sum" data-dec208="summary"><div class="dec208-h">' + t('shTitle') + '</div>' + body + '</div>';
  }
  // 19/11 DEC-224: "dirty" = any change since entering the tranche (payMode + items, contact fields, signed-form files)
  function normPays(f) {
    var c = f.contact ? { e: String(f.contact.email || '').trim(), m: String(f.contact.mobile || '').trim() } : null;
    var pt = (f.petition || []).map(function (x) { return [x.k, x.name || x.n || '', x.size || x.sz || '']; });
    return JSON.stringify({ m: f.payMode, p: (f.pays || []).map(function (p) { var q = Object.assign({}, p); delete q.open; delete q.err; delete q.touched; delete q.rvAdj; delete q.rvAdjMax; return q; }), c: c, pt: pt });
  }

  var NOTE06 = 'ปรับตามรีวิว 06/11: กล่องเอกสารแยกตามประเภทการชำระ/ประเภททรัพย์ มีช่อง Other ทุกประเภท (S1) · การ์ดยอดทุนด้านบน (S2) · ตัดส่วน Payment transaction details: แผนชำระแสดงบนสุดของ Capital being paid (S3) · แบ่งงวดแสดงขั้นต่ำเป็นข้อมูล ไม่ต้องกรอกยอดงวด · ยอดรวมต่ำกว่าขั้นต่ำ → error ตอน Submit · ยอดเงินสดเติมให้ตามยอดที่ต้องจ่าย ไม่ปรับยอดให้อัตโนมัติ (17/11: กรอกต่ำกว่าขั้นต่ำหรือเกินยอดคงเหลือ → ขึ้น error ตอน Submit ไม่ปรับยอดให้) · ตัดแถบสรุปล่าง (S4) · ยอดเกินยอดคงเหลือ/ทุนต่อประเภท กด Submit ไม่ได้ (S5 แทนที่ด้วย DEC-165, 17/11) · Remark แรงงานอยู่เหนือส่วนอัปโหลด (S6) · ตัดกล่อง Amount to pay (ซ้ำกับการ์ดด้านบน) เหลือข้อความช่วงยอดที่กรอกได้ใต้ตัวเลือกแผนชำระ (A2 รอบ 2) · มีรายการรออนุมัติก็แจ้งชำระเพิ่มได้ ยอดสูงสุด = ทุน − อนุมัติแล้ว − รออนุมัติ (คอมเมนต์พี่ฉัตร รอบ 2) · เลือกทรัพย์สิน → ส่งไปบริษัทประเมินก่อน ครบแล้วค่อยถึง Checker (08/11)';
  var NOTE17 = 'ปรับ 17/11 (DEC-164/165): จ่ายได้เฉพาะประเภททุนที่ eBRS กำหนด · ยอดต่อประเภทเกินทุนประเภทนั้น → กด Submit ไม่ได้ (แทน DEC-015 เตือนแล้วยอมให้ส่ง) · 19/11 DEC-208/216: ต่อประเภทไม่เกินยอด eBRS (ไม่ต้องเท่า) · Declare ครั้งที่ 1 รวมทุกประเภท ≥ 30% ของรอบทุน · ครั้งที่ 2 ต้องครบทุกประเภท';
  var NOTE_OTHER = 'ประเภททรัพย์สิน "Other" (DEC-264): แสดงเฉพาะช่องที่ทุกประเภททรัพย์ใช้ร่วมกัน (ประเภท · ผู้ประเมิน · มูลค่า) + ช่องคำอธิบาย free text (DEC-312) + แนบเอกสารอะไรก็ได้หลายไฟล์ให้ Checker ตรวจ · มูลค่าบังคับกรอก';
  function dnNote(tag, text) { return '<div class="dn-note"><span class="dn-tag">' + tag + '</span><span class="dn-txt">' + text + '</span></div>'; }

  /* DEC-253 submission fee: shown above Submit on a new request (Owner, and the Maker for a walk-in). Amount = X.subFee (no admin UI in the mockup since DEC-303, default 0 LAK).
     0 -> "Submission fee 0 LAK", Submit as before. > 0 -> (01/12) Submit opens the QR modal once the form is valid (same APB QR look as the e-receipt / registration fee);
     a click on the QR = paid (f.sbf.paid), then the submit goes on by itself;
     the paid fee is pushed into S.invs as a PAID sysfee invoice (My Invoices lists it by its title). Not on a resubmit / partial edit (no new request). */
  function sbfAmt() { var r = feeRetIv(); return r ? r.amt : X.subFee ? X.subFee() : 0; }
  function feeRetIv() { var e = curEnt(), r = e && e.rvRet; return r && r.sbfInv ? S.invs.filter(function (x) { return x.id === r.sbfInv; })[0] || null : null; }   // 21/12 DEC-388
  function sbfOn(f) { return !!f && !f.rvPartial && (!f.rvResub || !!feeRetIv()); }   // DEC-388: a request returned for its fee slip asks for the slip again
  function sbfPaid(f) { return !!(f.sbf && f.sbf.paid && f.sbf.amt === sbfAmt()); }
  function sbfBlocked(f) { return sbfOn(f) && sbfAmt() > 0 && !sbfPaid(f); }
  // 21/12 DEC-383: no fee row above Submit any more. Submit asks the backend whether a fee is due (mockup: X.subFee() > 0); if so the slip-upload modal opens (type 'sbfup')
  function sbfRow(f) { return ''; }
  function sbfNextInv() {
    var n = 0; S.invs.forEach(function (x) { var m = /^INV-SUB-2026-(\d+)$/.exec(x.id); if (m) n = Math.max(n, Number(m[1])); });
    return 'INV-SUB-2026-' + ('000' + (n + 1)).slice(-4);
  }

  /* The Declare Capital Payment page (Owner + Maker), new / draft / resubmit after Return (f.rvResub) / partial edit of firm-returned assets (f.rvPartial).
     replaces base vDeclare (review-2026-11-06.js) + wraps from: review-2026-11-08-z-capital-flow.js (Save / Delete draft), review-2026-11-09-owner-contact.js (Maker box),
     zzz-tranches-2026-11-10.js (picker), zzzzz-docs-2026-11-10.js (petition card), zzzzzzzzzzzzzzzzz-capital-by-type-2026-11-17.js (per-type line, error boxes, 17/11 note),
     zzzzzzzzzzzzzzzzzz-real-sync-2026-11-17.js (resubmit title / back link, tranche snapshot), zzzzzzzzzzzzzzzzzzzz-per-type-exact-2026-11-18.js (default row),
     zzzzzzzzzzzzzzzzzzzzzz-return-add-asset-2026-11-18.js, zzzzzzzzzzzzzzzzzzzzzzzzzzz-dec208-shareholders-2026-11-18.js (declaration line, shareholder table),
     zzzzzzzzzzzzzzzzzzzzzzzzzzzzzz-dec215-216-2026-11-19.js (30% line), zzzz...-nid-declare-2026-11-20.js (Nid look: numbered cards, upload slots) */
  vDeclare = function () {
    var f = S.form, e = curEnt();
    if (X.noMin && f && f.err && f.err.indexOf(belowMinText()) === 0) f.err = '';   // DEC-208/216: a preset below-min text of the old rule is dropped
    // DEC-201 default row: a new form (not a draft / resubmit / partial edit) opens with ONE empty item of the first payable type, once per tranche (f.rowInit)
    if (e && f.pays && !f.pays.length && f.rowInit !== String(f.tr) && !f.rvResub && !f.rvPartial && !f.rvDraftId && (S.role === 'owner' || S.role === 'maker')) {
      f.rowInit = String(f.tr);
      var cb0 = capBy(e);
      f.pays.push(payNew(TYPES.filter(function (x) { return cb0[x] > 0; })[0] || 'cash', 0));
    }
    if (f && !f.rvPartial && !f.petition) f.petition = f.rvResub ? X.petMock() : [];   // the resubmit form keeps its signed form

    var cx = X.tr && X.tr.ctx(e, f), pendSum = cx ? cx.pend : X.pendSum(e), remain = cx ? cx.rule.max : e.cap - e.paid - pendSum;
    var isOwner = S.role === 'owner', isMaker = S.role === 'maker', canPartial = cx ? cx.rule.mode === 'CHOOSE' : X.canPartial(e, pendSum);   // 09/11 increase capital: a raised capital may split again
    if (!canPartial && f.payMode !== 'full') f.payMode = 'full';   // the internal plan (never a user choice since DEC-208; X.preSubmit normalises it)
    var resub = !!(f.rvResub && e.rvRet), part = !!f.rvPartial, ed = f.editable || [], n = f.pays.length, tot = payTotal(f.pays);
    if (isMaker && X.ocInit) X.ocInit(e, f);

    // "Capital being paid": plan line, items, add / totals, errors
    var plan;
    // 24/11 DEC-287 plan radio cards. Declaration 1: Pay once (default) / Split both open. Declaration 2 (instalment 1 paid or submitted): Split shown selected and locked,
    // Pay once disabled, info line (f.payMode stays 'full' inside: the remaining amount is one request, see capital-flow cfSplitBad). Partial edit: both locked on the request's plan.
    var opt = function (m, title, sub, on, off) {
      return '<button type="button" class="pc-opt' + (on ? ' on' : '') + '"' + (off ? ' disabled' : ' data-dcplan="' + m + '"') + '><span class="pc-rad"></span><span><b>' + title + '</b><span class="pc-sub">' + sub + '</span></span></button>';
    };
    var cur = f.payMode === 'partial' || f.payMode === 'custom' ? f.payMode : 'full', TTL = { full: 'pcOnce', partial: 'pcSplit', custom: 'pcCustom' };
    if (part) plan = '<div class="pc-plan" data-dcplan-box="1">' + PAY_PLANS.map(function (p) { return opt(p.mode, t(TTL[p.mode]), '', cur === p.mode, true); }).join('') + '</div><div class="hint" style="margin:-8px 0 16px">' + t('rvPlanLocked') + '</div>';
    else {
      var ins = X.inst(e, f), d2 = isDecl2(e, ins), mn = d2 ? null : X.min30(e, Object.assign({}, f, { payMode: 'partial' }));
      if (d2) f.payMode = 'full';
      var base = ins.cx ? ins.cx.row.cap : ((e.paid > 0 && e.capChg && e.capChg.length) ? e.capChg[e.capChg.length - 1].to - e.capChg[e.capChg.length - 1].from : e.cap);
      var st = t(ins.pend > 0 ? 'pcSent' : 'pcPaid'), amt = fmt(ins.remain);
      plan = '<div class="pc-plan" data-dcplan-box="1">' +
        PAY_PLANS.map(function (p) {   // DEC-353: one card per plan of the backend list
          if (p.mode === 'full') return d2 ? opt('full', t('pcOnce'), t('pcOnceNo').replace('{st}', st), false, true) : opt('full', t('pcOnce'), t('pcOnceSub').replace('{amt}', amt), cur === 'full');
          if (p.mode === 'partial') return d2 ? opt('partial', t('pcSplit'), t('pcSplit2').replace('{amt}', amt).replace('{paid}', fmt(Math.max(0, base - ins.remain))), true, true) : opt('partial', t('pcSplit'), t('pcSplitSub').replace('{min}', fmt(mn || 0)), cur === 'partial');
          return opt(p.mode, t('pcCustom'), d2 ? t('pcOnceNo').replace('{st}', st) : t('pcCustomSub'), !d2 && cur === p.mode, d2);
        }).join('') + '</div>' +
        (d2 ? '<div class="rv-info" data-dcplan-info="2" style="margin:-4px 0 16px">' + luSvg('info') + '<span>' + t('pcInfo2') + '</span></div>' : '');
    }
    var cbt = '', tail = '', errList = '';
    if (!part) {
      var cb = capBy(e), tl = f.tried ? X.totalLines(e, f) : [], bl = f.tried ? X.errLines(e, f) : [];
      var nbT = X.needByType(e, f), cbLbl = 'cbtLine';   // 21/12 14:39 DEC-391: the box shows the per-type amounts the check uses (this tranche's outstanding), not the whole eBRS split, once they differ
      if (nbT && !nbT.d2 && TYPES.some(function (k) { return (nbT.need[k] || 0) !== (cb[k] || 0); })) { cb = nbT.need; cbLbl = 'cbtLineOut'; }   // DEC-185 (3) + DEC-184 (4): Submit is never disabled; the error boxes show only after a Submit click
      cbt = '<div class="rv-info" data-cbt="line" style="margin:-8px 0 16px">' + luSvg('info') + '<span>' + t(cbLbl) + ' ' +   // DEC-164: registered capital by type
        TYPES.map(function (k) { return cb[k] > 0 ? ptLabel(k) + ' <b class="num">' + fmt(cb[k]) + '</b>' : ptLabel(k) + ' – ' + t('cbtNone'); }).join(' · ') + ' LAK</span></div>';
      tail = (tot >= remain ? '<div class="hint" style="margin:' + (n ? '16px' : '0') + ' 0 0">' + t('rvCovered') + '</div>' : '') +   // 08/11: Add capital item is always available
        (tl.length ? '<div class="hint err" data-cbt="total" id="declTotalErr" style="margin:0 0 12px">' + lines(tl) + '</div>' : '') + shSummary(e, f);
      if (bl.length) errList = '<div class="hint err" data-cbt="blocked" id="declErrList" style="margin:0 0 12px">' + lines(bl) + '</div>';
    }
    var sec2 = '<div class="fsh"><span class="n">' + t('dcSec2') + '</span></div>' + plan +
      '<div class="fsub" style="margin:4px 0 16px">' + t('dcSec2Sub2') + '</div>' + cbt +
      X.payGroups(f.pays, function (p, i, no) {
        if (!part) return payCardEdit(p, i, n, { no: no });
        return ed.indexOf(i) < 0 ? payCardView(p, i, no) : payCardEdit(p, i, 1, { lockMethod: true, no: no });   // partial edit: only the returned asset(s) are editable (no Remove, no type switch)
      }, part ? null : { allowed: function (g) { var c = capBy(e); return (c[g === 'other' ? 'asset' : g] || 0) > 0; } }) + tail +
      (f.err ? '<div class="hint err decl-ferr" style="margin-top:10px">' + f.err + '</div>' : '') +
      (part ? '<button type="button" class="btn ghost" data-addnewasset="1" style="margin:16px 0 16px">' + luSvg('plus') + t('raAddAsset') + '</button>' : '');   // DEC-203: new assets after a Return
    var foot = '<div class="pfoot">' + (f.rvFromView ? '<button class="btn ghost" data-rvcancelview="1">' + t('cancel') + '</button>'
        : '<button class="btn ghost" data-nav="' + (isOwner ? 'mycap' : 'detail') + '">' + t('cancel') + '</button>') +
      (f.rvResub || f.rvPartial ? '' : (f.rvDraftId ? '<button class="btn ghost danger" type="button" data-cfdraftdel="' + e.id + '|' + esc(f.rvDraftId) + '">' + t('cfDeleteDraft') + '</button>' : '') +
        '<button class="btn ghost" type="button" id="cfSaveDraft">' + t('cfSaveDraft') + '</button>') +   // F8 / DEC-065 drafts (not on a resubmit)
      '<button class="btn" id="submitDeclare">' + t(resub || part ? 'rvResubmit' : 'submitDeclare') + '</button></div>';
    var partBlock = !part ? '' : '<div class="rv-banner warn rv-resub" data-rvstate="partial"><span class="ni">' + luSvg('triangleAlert') + '</span><div class="nt"><b class="rv-bh1">' + t('cfPartTitle') + '</b>' +
      ed.map(function (i) { var p = f.pays[i], r = p.ret || {}; return '<div class="rv-bsub"><b>' + t('payN') + ' ' + X.grpNo(f.pays, i) + ' · ' + t((p.cat || 'land') + 'Type') + ': </b>' + esc(L(r.reason) || '') + '</div>'; }).join('') +
      '<div class="rv-bmut">' + t('cfPartSub') + '</div></div></div>';
    var note17 = part ? '' : dnNote('รีวิว 17/11', NOTE17);   // sits above the first form card: the Maker's Owner contact box, else (Owner) the enterprise card
    var inner = '<div class="vstack nid-decl">' + (resub ? X.resubBlock(e) : '') + partBlock + dnNote('รีวิว 06/11', NOTE06) + (isMaker ? '' : note17) +
      entBrief(e) + X.capBlock(e, { noDue: !!cx }) +   // 10/11: with the tranche picker the due dates sit in the tranche cards
      (isMaker ? note17 + X.ocBox(f) : '') + (cx ? trPicker(e, f, cx) : '') + (part ? '' : petCard(f)) +
      '<div class="card"><div class="c" style="padding:16px"><div class="fsec">' + sec2 + '</div>' + errList + sbfRow(f) + foot + '</div></div></div>';

    var h;
    if (f.rvResub || f.rvPartial) {   // O5.1: "Edit payment request {capitalNo}", back link "Payment request {capitalNo}" (to the View page when opened from it)
      var no = (typeof f.rvPartial === 'string' && f.rvPartial) || (e.rvRet && e.rvRet.ref) || '-';
      h = shell(esc(t('rsResubTitle').replace('{no}', no)), [esc(t('rsPayReq').replace('{no}', no)), 'mycap'], inner);
      if (f.rvFromView) h = h.replace('<div class="crumb" data-nav="mycap">', '<div class="crumb" data-rvcancelview="1">');   // shell() builds the crumb with data-nav only
    } else h = shell(t('declareTitle'), [e.name, isOwner ? 'mycap' : 'detail'], inner);
    if (f.pays && (!f.rvSnap || f.rvSnap.tr !== String(f.tr))) f.rvSnap = { tr: String(f.tr), v: normPays(f) };   // O2.4: state on entering this tranche = "no unsaved input"
    return h;
  };

  /* modals: 100% in Split mode (A2), Checker reject (rvReject), switch tranche (O2.4), delete draft / request in progress (F8, 23/11 stage B6 from the old
     capital-flow section of screens/valfirm-jobs.js). The over-amount confirm (S5) was removed 17/11 (DEC-165).
     replaces the vModal wraps from: review-2026-11-06.js (part), zzzzzzzzzzzzzzzzzz-real-sync-2026-11-17.js, review-2026-11-08-z-capital-flow.js (part) */
  var _vModal = vModal;
  vModal = function () {
    var m = S.modal;
    if (m && m.type === 'rvOnce') {
      return '<div class="veil" id="veil"><div class="modal" style="max-width:460px"><h3>' + t('rvOnceTitle') + '</h3>' +
        '<p>' + t('rvOnceMsgSplit').replace('{amt}', '<b class="num">' + fmt(m.amt) + '</b>') + '</p>' +
        '<div class="acts"><button class="btn" data-rvonceok="1">' + t('confirm') + '</button>' +
        '<button class="btn ghost" data-close>' + t('cancel') + '</button></div></div></div>';
    }
    if (m && m.type === 'rvReject') {
      var ck = S.role === 'checker';   // DEC-133: the Checker only requests the reject (hint + button label, was added by the moic-1611 vModal wrap)
      return '<div class="veil" id="veil"><div class="modal"><h3>' + t('rvRejTitle') + '</h3>' +
        '<p>' + t('rvRejText') + '</p>' + (ck ? '<div class="hint" style="margin:4px 0 0">' + t('mxRejHint') + '</div>' : '') +
        '<div class="field" style="margin-top:12px;margin-bottom:8px"><label>' + t('rvRejReason') + ' *</label>' +
        '<textarea id="rvRejExtTxt" rows="2" placeholder="' + esc(t('rvRejReason')) + '">' + esc(S.rvRejExt || '') + '</textarea></div>' +
        '<div class="field" style="margin-bottom:8px"><label>' + t('reasonIntLbl') + '</label>' +
        '<textarea id="rvRejIntTxt" rows="2" placeholder="' + esc(t('reasonIntPh')) + '">' + esc(S.rvRejInt || '') + '</textarea></div>' +
        (m.err ? '<div class="hint err">' + m.err + '</div>' : '') +
        '<div class="acts" style="margin-top:14px"><button class="btn danger" data-rvrejok="1">' + t(ck ? 'mxRejReqBtn' : 'rvRejectBtn') + '</button>' +
        '<button class="btn ghost" data-close>' + t('cancel') + '</button></div></div></div>';
    }
    if (m && (m.type === 'sbfup' || m.type === 'sbfqr')) {   // 21/12 DEC-383: submission fee = upload the payment slip, same modal as Request certificate (DEC-377); replaces the QR (DEC-253)
      var reIv = m.re ? S.invs.filter(function (x) { return x.id === m.re; })[0] : null;   // 21/12 DEC-385: re-upload after a rejected slip
      var ue = reIv ? (S.ents.concat(typeof ownerEnts === 'function' ? ownerEnts() : []).filter(function (x) { return x.id === reIv.ent; })[0]) : curEnt(), row = function (k, v, cls) { return '<div><span class="k">' + k + '</span><span class="v' + (cls ? ' ' + cls : '') + '">' + v + '</span></div>'; };
      return '<div class="veil" id="veil"><div class="modal cs-up">' +
        '<h3>' + t('sbfTitle') + '</h3><p>' + t('sbfUpLead') + '</p>' + (reIv && reIv.cs ? '<div class="rv-banner cs-rej" role="alert"><span class="ni">' + luSvg('triangleAlert') + '</span><div class="nt"><b class="rv-bh1">' + t('sbfRejHead').replace('{ref}', '<span class="num">' + esc(reIv.task || reIv.id) + '</span>').replace('{date}', '<span class="num">' + esc(sbfRejLast(reIv).at || '') + '</span>') + '</b><div class="rv-bsub"><b>' + t('rvReason') + '</b>' + esc(reIv.cs.reason || '') + '</div></div></div>' : '') +
        '<div class="kv">' + row(t('cEnt'), esc(ue ? (lang === 'lo' ? ue.name : ue.nameEn || ue.name) : '')) + row(t('sbfLbl'), fmt(reIv ? reIv.amt : sbfAmt()) + ' LAK', 'num') + (!reIv && feeRetIv() ? sbfRejRows(feeRetIv(), row) : '') + (reIv && reIv.task ? row(t('csReq'), esc(reIv.task), 'num') : '') + '</div>' +
        '<div class="field" style="margin-top:16px"><label>' + t('sbfUpSlip') + '</label>' +
        '<div class="drop" data-sbfdrop="1" role="button" tabindex="0"><span class="dropIcon">' + luSvg('upload') + '</span><b>' + t('suDropT') + '</b></div>' +
        (m.file ? '<div class="cs-file"><span>' + esc(m.file) + ' · 284 KB</span><button type="button" class="cs-frm" data-sbfrm="1" aria-label="' + esc(t('cancel')) + '">' + luSvg('x') + '</button></div>' : '') +
        (m.err ? '<div class="hint err">' + t('sbfUpErr') + '</div>' : '') + '</div>' +
        '<div class="field" style="margin-top:12px"><label for="sbfNote">' + t('sbfUpNote') + '</label><textarea id="sbfNote" rows="3" placeholder="' + esc(t('sbfUpNote')) + '">' + esc(m.note || '') + '</textarea></div>' +
        '<div class="acts" style="margin-top:16px"><button class="btn" data-sbfok="1">' + t('sbfUpOk') + '</button><button class="btn ghost" data-close>' + t('close') + '</button></div></div></div>';   // .acts is row-reverse: Close / Submit
    }
    if (m && m.type === 'sbfinv') {   // 21/12 DEC-388: row click in My Invoices & Receipts = submission fee detail; Close + View request
      var dv = S.invs.filter(function (x) { return x.id === m.inv; })[0];
      if (dv) {
        var dr = function (k, v, cls) { return '<div><span class="k">' + k + '</span><span class="v' + (cls ? ' ' + cls : '') + '">' + v + '</span></div>'; };
        var dpill = dv.status === 'PAID' ? '<span class="pill p-ok">' + t('ivPaid') + '</span>' : dv.cs && dv.cs.st === 'REJECTED' ? '<span class="pill p-bad">' + t('invSubRej') + '</span>' : rvInvPill(dv);
        return '<div class="veil" id="veil"><div class="modal fs-modal"><h3>' + t('sbfDetTitle') + ' <span class="num">' + esc(dv.id) + '</span></h3>' +
          '<div class="kv">' + dr(t('pwInv'), esc(dv.id), 'num') + (dv.task ? dr(t('invSubReq'), esc(dv.task), 'num') : '') + dr(t('invTyHead'), t('invTySub')) +
          dr(t('pwAmt'), fmt(dv.amt) + ' LAK', 'num') + dr(t('cStatus'), dpill) + dr(t('sbfDetSlip'), ((dv.cs && dv.cs.file) || dv.proofFile) ? '<a href="#" class="num slip-lnk" data-slipopen="' + esc((dv.cs && dv.cs.file) || dv.proofFile) + '" title="' + esc(t('fileTipOpen')) + '">' + luSvg('download') + esc((dv.cs && dv.cs.file) || dv.proofFile) + '</a>' : '-') +   /* 21/12 14:31 DEC-390: the slip opens (image / PDF in a new tab) */
          dr(t('sbfDetAt'), esc((dv.cs && dv.cs.at) || '-'), 'num') + (dv.receipt ? dr(t('sbfDetRcp'), esc(dv.receipt), 'num') : '') + sbfRejRows(dv, dr) + '</div>' +
          '<div class="acts" style="margin-top:16px">' + (dv.task ? '<button class="btn" data-sbfview="' + esc(dv.id) + '">' + luSvg('fileText') + t('sbfViewReq') + '</button>' : '') +
          '<button class="btn ghost" data-close>' + t('close') + '</button></div></div></div>';   // .acts is row-reverse: Close / View request
      }
    }
    if (m && m.type === 'rsSwitchTr') {
      return '<div class="veil" id="veil"><div class="modal" style="max-width:420px"><h3 style="display:flex;align-items:center;gap:8px"><span style="color:var(--accent-ink,#B7791F);display:inline-flex">' + luSvg('triangleAlert') + '</span>' + t('rsSwTitle') + '</h3>' +
        '<p>' + t('rsSwContent') + '</p>' +
        '<div class="acts"><button class="btn ghost" data-close>' + t('rsSwCancel') + '</button><button class="btn" data-rsswok="1">' + t('rsSwOk') + '</button></div></div></div>';
    }
    if (m && m.type === 'cfDelDraft') {   // F8 delete draft (handlers: shared/capital-flow.js bind)
      return '<div class="veil" id="veil"><div class="modal" style="max-width:440px"><h3>' + t('cfDelTitle') + '</h3><p>' + rvFill(t('cfDelMsg'), { id: esc(m.id) }) + '</p>' +
        '<div class="acts"><button class="btn danger" data-cfdelok="1">' + t('cfDelete') + '</button><button class="btn ghost" data-close>' + t('cancel') + '</button></div></div></div>';
    }
    if (m && m.type === 'cfInProg') {   // Submit while another request of the enterprise is in progress (shared/capital-flow.js X.preSubmit)
      return '<div class="veil" id="veil"><div class="modal" style="max-width:480px"><h3>' + t('cfInProgTitle') + '</h3><p>' + rvFill(t('cfInProgMsg'), { ref: '<b class="num">' + esc(m.ref) + '</b>' }) + '</p>' +
        '<div class="acts"><button class="btn" data-cfinprogok="1">' + t('cfSubmitAnyway') + '</button><button class="btn ghost" data-close>' + t('cancel') + '</button></div></div></div>';
    }
    return _vModal();
  };

  /* O2.4 + DEC-224: switch tranche = that tranche's saved draft, else an empty start; contact + petition belong to the tranche's own draft */
  function doSwitch(nu) {
    var f = S.form, e = curEnt();
    if (!f || !e) return;
    var d = X.draftFor && X.draftFor(e, nu);
    delete f.trWork;
    f.rvOnceOk = false; f.rvOnceAmt = undefined;
    if (d) { f.payMode = d.payMode; f.pays = copy(d.pays).map(function (q) { q.open = true; q.touched = false; q.err = ''; return q; }); f.rvDraftId = d.id; f.rvDraftMode = d.payMode; }
    else { f.payMode = 'full'; f.pays = []; f.rvDraftId = null; f.rvDraftMode = null; }
    f.contact = d && d.contact ? copy(d.contact) : null;
    f.petition = d && d.petition ? copy(d.petition) : [];
    f.tried = false; f.ocErr = null;
    f.tr = nu; f.err = ''; f.rvSnap = null; S.modal = null; render();   // the snapshot is taken by vDeclare after this render, so a fresh tranche is never dirty
  }

  /* handlers of the Declare page. replaces the bind wraps from: review-2026-11-08-zz-money-format.js, review-2026-11-09-owner-contact.js, zzzzz-docs-2026-11-10.js,
     zzzzzzzzzzzzzzzzzz-real-sync-2026-11-17.js, zzzzzzzzzzzzzzzzzzzzzz-return-add-asset-2026-11-18.js (the zzz-tranches switch handler was dead: real-sync replaced it) */
  var _bind = bind;
  bind = function () {
    _bind.apply(this, arguments);
    document.querySelectorAll('[data-pfirmsel]').forEach(function (el) {   // 04/12: same effect as the old [data-pfirm] radios
      el.onchange = function () {
        var p = S.form && S.form.pays[Number(el.dataset.pfirmsel)]; if (!p) return;
        p.firmType = el.value; p.firmName = el.value === 'in' ? MASTER.valfirms.filter(function (vf) { return vf.net === 'in'; })[0].nm : ''; p.touched = true; render();
      };
    });
    var f = S.form, all = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
    // 09/11 money inputs (cash amount, labour value, asset value): thousands separators while typing; the previous oninput still stores the text and re-renders
    all('[data-pf]').forEach(function (el) {
      if (el.tagName !== 'INPUT' || !el.classList.contains('num')) return;
      var parts = el.dataset.pf.split('|'), p = f && f.pays[Number(parts[0])], path = parts[1];
      if (!p || !(path === 'amt' || path === 'lb.value' || path === 'vals.' + ASSET_PRICE_KEY[p.cat])) return;
      var prev = el.oninput;
      el.oninput = function (ev) {
        var raw = el.value, pos = el.selectionStart == null ? raw.length : el.selectionStart;
        var digitsBefore = raw.slice(0, pos).replace(/[^0-9]/g, '').length, v = numOf(raw), out = v ? fmt(v) : '';
        if (out !== raw) {
          el.value = out;
          var c = 0, np = out.length;
          for (var k = 0; k < out.length; k++) { if (/[0-9]/.test(out.charAt(k))) c++; if (c === digitsBefore) { np = k + 1; break; } }
          if (digitsBefore === 0) np = 0;
          try { el.setSelectionRange(np, np); } catch (x) {}
        }
        return prev ? prev.call(el, ev) : undefined;
      };
    });
    if (X.ocBind) X.ocBind();   // Maker: Owner contact fields
    // petition: download (mock), attach, remove
    all('[data-dcplan]').forEach(function (b) { b.onclick = function () { S.form.payMode = b.dataset.dcplan; S.form.err = ''; render(); }; });   // 24/11 plan radio cards
    all('[data-ptdl]').forEach(function (b) {
      b.onclick = function () { toast(t('ptToast').replace('{type}', t(formKey(curEnt()))), '', true); };
    });
    all('[data-ptdrop]').forEach(function (el) {
      if (!f) return;
      var max = X.maxFiles || 5;
      var push = function (name, size) {
        if (!f.petition) f.petition = [];
        if (f.petition.length >= max) return;
        f.petition.push({ k: 'PETITION', name: name, size: size || fileSizeMock(name) });
      };
      var done = function () { f.petErr = ''; render(); };
      var mock = function () { return X.suffix('petition-form-signed.pdf', f.petition || [], 'PETITION'); };
      el.onclick = function () { push(mock()); done(); };
      el.ondragover = function (ev) { ev.preventDefault(); el.classList.add('drag'); };
      el.ondragleave = function () { el.classList.remove('drag'); };
      el.ondrop = function (ev) {
        ev.preventDefault(); el.classList.remove('drag');
        var dt = ev.dataTransfer && ev.dataTransfer.files;
        if (dt && dt.length) { for (var j = 0; j < dt.length; j++) push(dt[j].name, fileSize(dt[j].size)); } else push(mock());
        done();
      };
    });
    all('[data-ptrm]').forEach(function (b) {
      b.onclick = function (ev) { ev.stopPropagation(); if (f && f.petition) f.petition.splice(Number(b.dataset.ptrm), 1); render(); };
    });
    // 21/12 DEC-383: Submit (valid form, fee due) opens the slip modal; Submit in the modal = the slip goes with the request (fee invoice PROOF_SENT in My Invoices), then the submit goes on
    function sbfKeep() { var n = document.getElementById('sbfNote'); if (n && S.modal) S.modal.note = n.value; }
    all('[data-sbfdrop]').forEach(function (b) { b.onclick = function () { sbfKeep(); S.modal.file = 'submission-fee-slip.jpg'; S.modal.err = false; render(); }; });   // mock: a click attaches a sample slip (21/12 DEC-390: an image)
    all('[data-sbfrm]').forEach(function (b) { b.onclick = function () { sbfKeep(); S.modal.file = ''; render(); }; });
    all('[data-sbfre]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.modal = { type: 'pproof', inv: b.dataset.sbfre, file: '', note: '' }; render(); }; });   // 21/12 DEC-385 / DEC-386: the same Upload proof of payment modal as a penalty
    all('[data-slipopen]').forEach(function (a) { a.onclick = function (ev) { ev.preventDefault(); ev.stopPropagation(); X.slipOpen(a.dataset.slipopen); }; });   // DEC-390
    all('[data-sbfinv]').forEach(function (r) { r.onclick = function (ev) { if (ev.target.closest('button')) return; S.modal = { type: 'sbfinv', inv: r.dataset.sbfinv }; render(); }; });   // DEC-388
    all('[data-sbfview]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); var iv = S.invs.filter(function (x) { return x.id === b.dataset.sbfview; })[0]; if (iv && !X.sbfOpenReq(iv)) toast(t('sbfViewReq'), iv.task, false); }; });
    all('[data-sbfok]').forEach(function (b) {
      b.onclick = function () {
        sbfKeep();
        var m = S.modal;
        if (m.re) {   // 21/12 DEC-385: new slip for the rejected one (same invoice) -> back to the Checker's Approve fee, the request stays held
          if (!m.file) { m.err = true; render(); return; }
          var riv = S.invs.filter(function (x) { return x.id === m.re; })[0]; if (!riv) return;
          X.sbfReupload(riv, m.file, m.note);
          S.modal = null; render(); toast(t('sbfReSent'), t('sbfReSentS'), true); return;
        }
        var g = S.form, e = curEnt(); if (!g || !e) return;
        if (!m.file) { m.err = true; render(); return; }
        var reIv = feeRetIv();   // 21/12 DEC-388: resubmission after a rejected fee slip -> the same invoice gets the new slip
        if (reIv) { X.sbfReupload(reIv, m.file, m.note || ''); g.sbf = { paid: true, amt: reIv.amt, inv: reIv.id, slip: m.file, note: m.note || '' }; S.modal = null; render(); var sb0 = document.getElementById('submitDeclare'); if (sb0 && sb0.onclick) sb0.onclick(); return; }
        var id = sbfNextInv(), amt = sbfAmt();
        var at = '04/08/2026 09:47';   // 21/12 DEC-384: the slip record (iv.cs) puts the fee in the Checker's Approve fee tab (screens/cert-slips.js)
        S.invs.push({ id: id, ent: e.id, kind: 'sysfee', title: { lo: D.lo.sbfInv, en: D.en.sbfInv }, amt: amt, iss: '04/08/2026', due: '04/08/2026', status: 'PROOF_SENT', proofAt: '04/08/2026', proofFile: m.file, proofNote: m.note || '', tr: g.tr,
          cs: { st: 'PENDING', by: S.role === 'maker' ? 'maker' : 'owner', name: who().n, file: m.file, note: m.note || '', at: at, reason: '', trail: [{ act: 'up', at: at, name: who().n }] } });
        g.sbf = { paid: true, amt: amt, inv: id, slip: m.file, note: m.note || '' };
        S.modal = null; render();
        var sb = document.getElementById('submitDeclare'); if (sb && sb.onclick) sb.onclick();   // the request is sent with the slip
      };
    });
    // O2.4: picking another tranche asks "Switch tranche?" only when the form has unsaved input
    all('[data-trpick]').forEach(function (inp) {
      inp.onchange = function () {
        var g = S.form; if (!g || inp.disabled) return;
        var nu = inp.dataset.trpick;
        if (nu === g.tr) return;
        if (!(g.rvSnap && normPays(g) !== g.rvSnap.v)) return doSwitch(nu);
        S.modal = { type: 'rsSwitchTr', nu: nu }; render();   // Stay / close: f.tr is unchanged, the radio is redrawn on the current tranche
      };
    });
    all('[data-rsswok]').forEach(function (b) {
      b.onclick = function () { var nu = S.modal && S.modal.nu; if (nu) doSwitch(nu); };
    });
    // DEC-203: Add asset item on the partial return form (always an Asset: the per-type room of payNew is bypassed)
    all('[data-addnewasset]').forEach(function (b) {
      b.onclick = function () {
        if (!(S.form && S.form.rvPartial)) return;
        var sv = S.view, p;
        S.view = '__raNew';
        try { p = payNew('asset', 0); } finally { S.view = sv; }
        p.type = 'asset'; p.rvAdded = true; p.open = true; p.touched = false; p.err = '';
        S.form.pays.push(p); S.form.err = ''; render();
      };
    });
  };

  /* =================== Submit hooks (called by the #submitDeclare handler in shared/capital-common.js) =================== */
  // Submit click: scroll to the first visible error in page order (field error, total box, per-type list); instant scroll after the render settles, re-checked at 400ms
  function scrollToFirst() {
    function go(final) {
      var el = document.querySelector('.field.ferr, .pblk > .hint.err, #declTotalErr, #declErrList'); if (!el) return;
      var sc = el.parentElement;
      while (sc && sc !== document.body && !(sc.scrollHeight > sc.clientHeight && /(auto|scroll)/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
      if (!sc || sc === document.body) { el.scrollIntoView({ block: 'center' }); return; }
      var r = el.getBoundingClientRect(), sr = sc.getBoundingClientRect();
      if (final && r.top >= sr.top && r.bottom <= sr.bottom) return;
      sc.scrollTop = Math.max(0, r.top - sr.top + sc.scrollTop - sc.clientHeight / 2 + el.offsetHeight / 2);
    }
    requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(function () { go(false); setTimeout(function () { go(true); }, 400); }, 60); }); });
  }
  function itemErrs(f) { if (!f.pays.length) f.err = t('errNoPay'); else f.pays.forEach(function (p) { p.err = payErr(p); if (p.err) p.open = true; }); }   // one Submit shows every error
  /* false = stop the submit. Order: signed form (10/11), Owner contact (Maker, 09/11), draft re-validation (F8), amount errors (O2.11), per-type / total lists (DEC-185),
     shareholder on every item (DEC-208, + internal plan), Declaration 1 minimum (DEC-216).
     replaces the X.preSubmit chain from: review-2026-11-08-z-capital-flow.js (base, now X.draftPre), review-2026-11-09-owner-contact.js, zzzzz-docs-2026-11-10.js,
     zzzzzzzzzzzzzzzzzz-real-sync-2026-11-17.js, zzzzzzzzzzzzzzzzzzzz-per-type-exact-2026-11-18.js, zzzzzzzzzzzzzzzzzzzzzzzzzzz-dec208-shareholders-2026-11-18.js, ...-dec215-216-2026-11-19.js
     + the 20/11 d2-play-state snapshot of the instalment cards (X.postSubmit puts back every card but the request's own) */
  var instPre = null;
  X.preSubmit = function (e, f) {
    instPre = e && e.insts ? { e: e, insts0: e.insts, snap: copy(e.insts) } : null;   // before the submit handler writes insts[1] = 'review'
    f.tried = true;
    var r;
    if (f.rvResub && !f.petition) f.petition = X.petMock();
    if (!f.rvPartial && !(f.petition && f.petition.length)) {
      f.petErr = t('ptErr'); itemErrs(f); render();
      var box = document.querySelector('.rv-petrow'); if (box && box.scrollIntoView) box.scrollIntoView({ block: 'center' });
      r = false;
    } else if (X.ocBlocked && X.ocBlocked(f)) r = false;
    else r = X.draftPre(e, f);
    if (r === false && X.inst && f.pays && f.pays.length && !(f.err && f.err.indexOf(t('cbtBlocked')) >= 0)) {   // O2.11: the amount errors are always recomputed, never stale
      var ins = X.inst(e, f), v = payTotal(f.pays), err = '';
      if (!(ins.cx && ins.cx.rule.mode === 'BLOCKED')) {
        err = v > ins.remain ? t('rvErrOver').replace('{amt}', fmt(ins.remain)) : '';   // (X.noMin: no below-minimum text here)
        if (err && ins.cx && X.tr) err += ' (' + X.tr.label(e, ins.cx.tr) + ')';
      }
      f.err = err; render();
    }
    if (X.totalLines(e, f).concat(X.errLines(e, f)).length) { f.err = ''; render(); scrollToFirst(); r = false; }
    else if (r === false) scrollToFirst();
    if (r === false && f.err && f.err.indexOf(belowMinText()) === 0) { f.err = ''; render(); }
    var miss = f.rvPartial ? [] : f.pays.filter(function (p) { return blank(p.shareholder); });
    if (miss.length) {
      f.tried = true; miss.forEach(function (p) { p.open = true; });
      if (r !== false) { f.err = ''; render(); requestAnimationFrame(function () { setTimeout(function () { var el = document.querySelector('.field.ferr'); if (el) el.scrollIntoView({ block: 'center' }); }, 60); }); }
      return false;
    }
    if (r === false) return false;
    if (e && !f.rvPartial) {   // valid: keep the internal plan consistent with the amount (never a user choice)
      var ins2 = X.inst && X.inst(e, f);
      if (ins2 && !isDecl2(e, ins2) && (f.payMode === 'partial' || f.payMode === 'custom') && total(f.pays) >= ins2.remain) f.payMode = 'full';   // 24/11: the user's choice; Split with the full amount = ONETIME
    }
    var mn = X.min30(e, f);
    if (mn != null && payTotal(f.pays) < mn) { f.tried = true; render(); return false; }   // safety net; normally caught by X.totalLines
    return r;
  };
  /* 21/12 DEC-383 (11:53): the submission fee is the LAST step before the request is sent. The submit handler (#submitDeclare, shared/capital-common.js) calls X.sbfGate
     only after every check passed (signed form, items, shareholders, amounts / tranche, the "pay in full?" confirm). Fee due and no slip yet -> open the slip modal and stop;
     Submit in the modal attaches the slip and runs the submit handler again (all checks again, then this gate passes). */
  /* 21/12 DEC-385: a rejected submission fee slip = the returned-request banner (rv-banner warn): head, Reason, next step, [Upload new slip] (Owner / Maker).
     Shown on the Maker / staff enterprise page (X.statusBanner, shared/capital-common.js) and the Owner's Capital Details (screens/owner-capital-detail.js). */
  function sbfRejOf(e) { return e ? S.invs.filter(function (iv) { return iv.kind === 'sysfee' && iv.ent === e.id && iv.cs && iv.cs.st === 'REJECTED'; }).pop() : null; }
  function sbfRejLast(iv) { return (iv.cs.trail || []).filter(function (x) { return x.act === 'reject'; }).pop() || {}; }
  X.sbfRejBanner = function (e) {
    var iv = sbfRejOf(e); if (!iv) return '';
    var last = sbfRejLast(iv), canUp = false;   // 21/12 DEC-388: no action on the banner
    return '<div class="rv-banner warn" data-rvstate="feerej"><span class="ni">' + luSvg('triangleAlert') + '</span><div class="nt"><b class="rv-bh1">' +
      t('sbfRejHead').replace('{ref}', '<span class="num">' + esc(iv.task || iv.id) + '</span>').replace('{date}', '<span class="num">' + esc(last.at || '') + '</span>') + '</b>' +
      '<div class="rv-bsub"><b>' + t('rvReason') + '</b>' + esc(iv.cs.reason || '') + '</div><div class="rv-bsub">' + t('sbfRejNext') + '</div></div>' +
      (canUp ? '<div class="acts"><button class="btn ghost" data-sbfre="' + esc(iv.id) + '">' + t('sbfReUp') + '</button></div>' : '') + '</div>';
  };
  X.sbfReupload = function (riv, file, note) {   // 21/12 DEC-386: new slip for a rejected submission fee (same invoice) -> Pending in Approve fee again; the request stays held
    var rat = '04/08/2026 11:20';
    riv.status = 'PROOF_SENT'; riv.proofFile = file; riv.proofNote = note || ''; riv.proofAt = '04/08/2026';
    riv.cs.st = 'PENDING'; riv.cs.file = file; riv.cs.note = note || ''; riv.cs.at = rat; riv.cs.name = who().n; riv.cs.reason = '';
    (riv.cs.trail = riv.cs.trail || []).push({ act: 'up', at: rat, name: who().n });
  };
  X.sbfOpenReq = function (iv) {   // 21/12 DEC-386: View request = the Payment request page of the held request (its Capital & History row, matched by ref)
    var e = X.ent ? X.ent(iv.ent) : null; if (!e || !iv.task) return false;
    var idx = e.rvRet && e.rvRet.ref === iv.task && X.curRetIdx ? X.curRetIdx(e) : -1;   // DEC-388: a returned request opens its returned View page
    if (idx < 0) (e.hist || []).forEach(function (h, i) { if (h.ref === iv.task) idx = i; });
    if (idx < 0) return false;
    S.modal = null; S.sel = e.id; S.tx = { ent: e.id, idx: idx, back: S.view }; go('tx'); return true;
  };
  /* 21/12 14:29 DEC-389: Reject reason / Rejected by / Rejected at rows in the Submission fee modals (My Invoices detail, the slip modal of a resubmission) */
  function sbfRejRows(iv, row) {
    var last = iv && iv.cs ? sbfRejLast(iv) : null;
    if (!last || !last.at) return '';
    var why = iv.cs.st === 'REJECTED' ? iv.cs.reason : last.reason;   // a new slip clears cs.reason; the reject line keeps it
    return row(t('sbfDetRej'), esc(why || '-'))   /* 14:39: plain text, not red */ + row(t('sbfDetRjBy'), esc(last.name || '-'), 'num') + row(t('sbfDetRjAt'), esc(last.at), 'num');
  }
  /* 21/12 14:31 DEC-390: open a payment slip in a NEW TAB - an image (jpg / png) as the picture itself, a PDF as the PDF (documents-viewers rvFileOpen); others download.
     Mock: the real uploaded File when the session has one (window.__rvRealFiles), otherwise a drawn sample slip. Synchronous window.open, so popup blockers allow it. */
  X.slipOpen = function (name) {
    name = String(name || 'payment-slip.pdf');
    var real = (window.__rvRealFiles || {})[name];
    if (!/\.(jpe?g|png)$/i.test(name)) { if (typeof rvFileOpen === 'function') rvFileOpen(name); return; }
    if (real) { window.open(URL.createObjectURL(real), '_blank'); return; }
    var cv = document.createElement('canvas'); cv.width = 720; cv.height = 1000;
    var cx = cv.getContext('2d');
    cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, 720, 1000);
    cx.fillStyle = '#1F3A8A'; cx.fillRect(0, 0, 720, 120);
    cx.fillStyle = '#ffffff'; cx.font = 'bold 34px sans-serif'; cx.fillText('BCEL One · Transfer slip', 40, 75);
    cx.fillStyle = '#1b1f24'; cx.font = '24px sans-serif';
    [['Status', 'Successful'], ['Date', '04/08/2026 09:40'], ['From', '010-12-00-48251005'], ['To', 'MOIC fee account'], ['Amount', '50,000 LAK'], ['Reference', 'TRX-20260804-0995'], ['File', name]].forEach(function (r, i) {
      cx.fillStyle = '#6b7280'; cx.fillText(r[0], 40, 210 + i * 80); cx.fillStyle = '#1b1f24'; cx.fillText(r[1], 300, 210 + i * 80);
    });
    cx.fillStyle = '#9aa1ab'; cx.font = '18px sans-serif'; cx.fillText('RCMS mockup - sample slip image', 40, 960);
    var src = cv.toDataURL(/\.png$/i.test(name) ? 'image/png' : 'image/jpeg', 0.9);
    var html = '<!DOCTYPE html><title>' + esc(name) + '</title><body style="margin:0;background:#0e0e0e;display:flex;align-items:center;justify-content:center;min-height:100vh"><img src="' + src + '" alt="' + esc(name) + '" style="max-width:100%;max-height:100vh"></body>';
    window.open(URL.createObjectURL(new Blob([html], { type: 'text/html' })), '_blank');
  };
  X.sbfReqBanner = function (e, ref) {   // 21/12 DEC-387: the reason of a returned submission fee = a banner on the request page (as a returned request), with Upload proof of payment
    var iv = e && ref ? S.invs.filter(function (x) { return x.kind === 'sysfee' && x.task === ref && x.cs && x.cs.st === 'REJECTED'; }).pop() : null;
    if (!iv) return '';
    var last = sbfRejLast(iv), canUp = false;   // 21/12 DEC-388: no action on the banner
    return '<div class="rv-banner warn" data-rvstate="feeret"><span class="ni">' + luSvg('triangleAlert') + '</span><div class="nt"><b class="rv-bh1">' + t('sbfRetTitle') + '</b>' +
      '<div class="rv-bmeta"><span class="num">' + esc(iv.id) + '</span> · ' + esc(last.name || 'Checker') + ' · <span class="num">' + esc(last.at || '') + '</span></div>' +
      '<div class="rv-bsub"><b>' + t('rvReason') + '</b>' + esc(iv.cs.reason || '') + '</div><div class="rv-bsub">' + t('sbfRejNext') + '</div></div>' +
      (canUp ? '<div class="acts"><button class="btn ghost" data-sbfre="' + esc(iv.id) + '">' + luSvg('upload') + t('ppBtn') + '</button></div>' : '') + '</div>';
  };
  /* 21/12 DEC-388: a rejected submission fee slip returns the held request to the submitter, the same way as a Checker Return:
     e.rvRet (+ sbfInv), a "Returned for correction" history row, the task leaves the queues. The submitter edits anything and submits again (same checks, fee slip last). */
  X.sbfRetReq = function (iv, tk) {
    var e = tk ? tk.ent : (X.ent ? X.ent(iv.ent) : null); if (!e) return;
    var reason = iv.cs.reason || '', ref = tk ? tk.ref : iv.task, pays = tk ? copy(tk.pays || []) : [];
    pays.forEach(function (p) { delete p.appraised; delete p.declared; delete p.ret; p.open = true; p.touched = false; p.err = ''; });
    e.rvRet = { ref: ref, pays: pays.length ? pays : undefined, reason: { lo: reason, en: reason }, internal: '', by: who().n, sub: tk ? tk.by : '', stage: 'checker', at: '04/08/2026',
      round: tk && tk.rvRound || 1, ch: tk ? tk.ch : 'online', split: tk ? e.paid === 0 && (tk.rvDecl != null ? tk.rvDecl : tk.amt) < e.cap : false, ptype: tk ? tk.ptype : 'INSTALLMENT', sbfInv: iv.id };
    e.rvRej = null;
    e.hist.push({ d: '04/08/2026', a: { lo: D.lo.sbfHistRet + ' - ' + reason, en: D.en.sbfHistRet + ' - ' + reason }, m: tk ? tk.mode : '', v: 0, u: who().n, f: '-', ch: '', st: 'returned', rvBy: 'checker', ref: ref });
    if (tk) { var i = S.tasks.indexOf(tk); if (i >= 0) S.tasks.splice(i, 1); }
    if (X.restoreInsts) X.restoreInsts(e, { lo: 'ຖືກຕີກັບໃຫ້ແກ້ໄຂ 04/08/2026', en: 'Returned for correction on 04/08/2026' });
    if (X.notify) X.notify('ret', e, ref, reason);
  };
  X.sbfLink = function (tk) {   // 21/12 DEC-384: after the submit, the fee invoice points at its request (tk.ref)
    if (!tk || !tk.sbfInv) return;
    S.invs.forEach(function (iv) { if (iv.id === tk.sbfInv) { iv.task = tk.ref; iv.tr = iv.tr || tk.tr; } });
  };
  X.sbfGate = function (f) {
    if (!sbfBlocked(f)) return false;
    S.modal = { type: 'sbfup', submit: true }; render();
    return true;
  };
  // after a submit: the signed form goes to the task and its history row, the Maker's owner contact is kept, then the draft / appraisal log (X.draftPost), the instalment number + cards (20/11 D2)
  X.postSubmit = function (e, f, tk) {
    if (tk && f.petition) {
      tk.petition = copy(f.petition);
      var lh = e.hist && e.hist[e.hist.length - 1]; if (lh) lh.petition = copy(f.petition);
    }
    f.petErr = '';
    if (X.ocPost) X.ocPost(e, f, tk);
    var r = X.draftPost(e, f, tk);
    X.assignInstNo(e);   // 20/11 D2 C2: one instalment number per request (shared/task-review.js)
    var p = instPre; instPre = null;   // C6/C10: (re)submit - only the request's own instalment card goes to review
    if (p && p.e === e && e.insts === p.insts0 && p.insts0.length === p.snap.length && p.snap.length > 1 && tk && tk.rvInstNo && tk.rvInstNo - 1 < p.snap.length) {   // (re)submit: only the request's own card goes to review
      var idx = tk.rvInstNo - 1, ins = p.insts0, up1 = JSON.stringify(ins[1]) !== JSON.stringify(p.snap[1]) ? ins[1] : null;
      if (idx !== 1) {
        ins.forEach(function (c, j) { if (j !== idx && JSON.stringify(c) !== JSON.stringify(p.snap[j])) ins[j] = p.snap[j]; });
        if (up1 && ins[idx].state !== 'paid') { ins[idx].state = up1.state; ins[idx].meta = up1.meta; }
      }
    }
    return r;
  };
  /* partial resubmit (09/11) of the firm-returned asset(s): new assets added after the Return (DEC-203) are validated and appended with their valuation jobs (In / Out only, DEC-089).
     replaces the X.partSubmit wraps from: review-2026-11-09-owner-contact.js, zzzzzzzzzzzzzzzzzzzzzz-return-add-asset-2026-11-18.js (base: X.partResubmit, shared/capital-flow.js) */
  X.partSubmit = function (e, f) {
    var adds = []; (f.pays || []).forEach(function (p, i) { if (p && p.rvAdded) adds.push(i); });
    var tk = taskOf(f.rvPartial), ed0 = f.editable || [], made = [];
    if (adds.length) {
      f.editable = ed0.concat(adds);   // the base validates and copies every index in f.editable (tk.pays[i] = copy -> appended)
      if (tk) adds.forEach(function (i) {
        var p = f.pays[i];
        if (X.firmType(p) === 'moic') return;
        var nmax = S.valjobs.reduce(function (a, j) { return Math.max(a, Number((String(j.id).match(/(\d+)$/) || [0, 0])[1]) || 0); }, 0);
        var cat = ['land', 'building', 'car', 'machine'].indexOf(p.cat) >= 0 ? p.cat : 'land', vl = p.vals || {};
        var desc = vl.address || vl.buildingName || vl.manufactory || vl.machineName || vl.licenseNo || vl.deedNo || '';
        var out = p.firmType === 'out', firm = p.firmName || (MASTER.valfirms[0] || {}).nm;
        var job = { id: 'VAL-2026-0' + (nmax + 1), ent: e.id, type: cat, asset: desc ? { lo: desc, en: desc } : { lo: D.lo[cat + 'Type'] || cat, en: D.en[cat + 'Type'] || cat },
          firm: firm, net: out ? 'out' : 'in', amt: payAmt(p), status: out ? 'outapprove' : 'doing', files: [], rvTaskRef: tk.ref, rvPayIdx: i };
        S.valjobs.push(job); made.push(job);
      });
    }
    var r;
    if (!(X.ocBlocked && X.ocBlocked(f))) {   // Maker: Owner contact checked first, then copied to the task once sent
      var c = f.contact ? copy(f.contact) : null;
      r = X.partResubmit(e, f);
      if (tk && c && S.role === 'maker' && !S.form) { tk.contact = c; e.ocContact = copy(c); }
    }
    if (adds.length) {
      if (S.form === f) { S.valjobs = S.valjobs.filter(function (j) { return made.indexOf(j) < 0; }); f.editable = ed0; }   // blocked by validation: undo
      else if (tk) adds.forEach(function (i) { if (tk.pays[i]) delete tk.pays[i].rvAdded; });
    }
    return r;
  };
})();

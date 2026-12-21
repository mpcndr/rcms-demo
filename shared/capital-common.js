/* shared/capital-common.js - the capital layer several screens share (was capital-base.js, the 06/11 review base layer; renamed 23/11 stage B4).
   What lives here: capital texts (LO + EN), status / sort helpers, the request rows of the Capital tab (rvPayRows) and their pills, the Capital & history card
   (historySection: Owner Capital Details + staff enterprise page), the capital summary block (capSummary, rvCapBlock), the returned / rejected banner and the
   edit-and-resubmit path, document slots of a capital item (rvDocOpts / rvDocRows), instalment rules (rvInst), the valuer's declared-documents tiles
   (window.__rcmsRv.valDeclDocs, drawn by vValJobDetail in screens/valfirm-jobs.js), the Maker "Returned" list (makerReturned), and the shared bind: upload slots,
   Return / Reject handlers, the Declare submit (#submitDeclare), the valuation firm's result. Screen pages are in screens/<slug>.js and read the helpers through
   window.__rcmsRv (exported at the end). Loaded right after core/ (build-order.json). Each function it assigns is ONE definition that replaces the upstream base
   (historySection, capSummary, makerReturned, payReplace; 23/11 stage B4 / B6); its bind is the first link of the bind chain. */
// ==== from patches/review-2026-11-06.js (part) ====
/* Shared patch (both designs): changes from the 06/11 design review. Injected inside the app IIFE by build.mjs,
   before the variant js. Everything here is a LOCAL mockup layer; upstream (Repo/FE/rcms-demo-app) is untouched.
   @vars: ST, D, LU, HST, FILE_SIZES
   @patches: makerReturned, historySection, capSummary, payReplace, bind
   Rules recorded 06/11 (after the DB owner review; source of truth = Repo/BE/rcms-ums-db-migration V34__add_rcms_capital_workflow.sql):
     V34a Statuses follow the DB. Capital submission (rcms_wf_capital.status): PENDING (waiting for Checker), APPROVED (Checker verified,
          waiting for Approver), COMPLETED (Approver approved), RETURNED, REJECTED; payment_type ONETIME | INSTALLMENT. Enterprise
          (rcms_ms_enterprise.paid_status): PENDING, PARTIAL, COMPLETED (V38 renamed COMPLETE -> COMPLETED), OVERDUE, INCREASE_PENDING. History pills, queue pills and
          the enterprise label use these codes (SUSPENDED is NOT a paid_status: 07/11 it moved to the eBRS registration status e.regSt). Summary card "Approved" -> "Paid".
     V34b Checker and Approver have separate action sets on the review page (Return -> RETURNED, Reject -> REJECTED, Verify ->
          APPROVED for the Checker, Approve -> COMPLETED for the Approver); each button shows the status it produces.
     V34c Full amount in Split mode = ONETIME. FE: info notice on Declare + normalised on submit (payMode full, ptype ONETIME). The BE
          checks the same rule: declared total == remaining amount means payment_type ONETIME, whatever plan the user picked.
          Real split (total < remaining, min 30%) = INSTALLMENT.
   Index of changes
     P8  (removed 07/11) SUSPENDED as a capital status; registration status (eBRS) is separate, see A20 (e.regSt)
     P9  penalty rules: tier 1 = day 1-60 flat 500,000, tier 2 = day 61-120 by enterprise type, one invoice per tier per round
     P10 owner page: no aggregate Pay-by-QR button, pay each invoice in My Invoices
     P11 My Invoices: Ref | Item (+tier/instalment chips) | Amount | Deadline | Status, unpaid first
     (A3) seed data: ELN-2024-1004 re-dated, new ELN-2025-1007..1010, penalty invoices per rules (moved to data/seed.js 23/11)
     (A4) pay-button rules by status (OVERDUE open) + notes; (A5) vOwnerDash; (A6) vDetail penalties card
     (A7) Fin penalty tab; (A8) Settings penalty card
     S1  Declare: one upload box per document type (by payment type / asset category, an Other box on every type; Required / Optional), several files per type
     S2  Declare: capital summary row (Total Registered / Confirmed / Capital Under Review / Outstanding Capital)
     S2b one capital summary block on every capital page (owner mycap, maker detail, declare, checker/approver task) - bar + Total Registered / Confirmed / Capital Under Review (4-stage sum, DEC-031) / Outstanding Capital (cap - paid, DEC-032); Unpaid, penalty and due-date cards removed (due date is in the bar caption)
     S3  Declare: no "Payment transaction details" section; the plan (toggle / read-only chip + one-line hint instead of the old info box) sits on top of "Capital being paid"; instalment amount = sum of the payment blocks; "+ Payment" hidden once the outstanding amount is covered
     S4  Declare: bottom summary bar removed (still on the Checker/Approver page)
     S5  (replaced 17/11 by DEC-165: any amount over the outstanding amount, or a type over its registered capital, blocks Submit - see zzzzzzzzzzzzzzzzz-capital-by-type-2026-11-17.js; the old warn + confirm modal is gone)
     S6  Labour block: optional remark (above the upload boxes), shown to Checker/Approver
     S7  Checker/Approver case card: "Paid (approved)" / "Amount submitted (this round)" with sub-lines
     R1  Return (keeps the submission: e.rvRet) / Reject (closes it: e.rvRej) / Edit & resubmit (same ref, round N+1)
   08/11 asset -> valuer (DEC-004): a request with an Asset item goes to the chosen valuation firm first (task stage 'appraisal', request stays PENDING;
        one S.valjobs entry per asset, rvTaskRef = request ref). The firm's result = job accepted (APPRAISAL_COMPLETED); when every job of the request is done the
        task moves to the Checker. Cash / labour-only requests go straight to the Checker. No Checker "accept valuation" step. */
(function () {
  'use strict';
  var X = window.__rcmsRv = window.__rcmsRv || {};   // hooks other files call (exported at the end of this file and next to some helpers)

  /* =================== text (LO + EN) =================== */
  Object.assign(D.en, {
    rvOverNote: 'Overdue {n} days - penalty tier {k}. The capital certificate is not issued until the penalties are paid. Contact the office or the website for help.',
    rvOver120: 'Past day 180 - no new penalty invoice; certificate use is suspended until the capital is paid (Article 17). Status stays Overdue.',
    rvPayEach: ' - pay each item in My Invoices below',
    rvPen1: 'Late capital payment penalty - tier 1 (day 61-120 after the due date)',
    rvPen2: 'Late capital payment penalty - tier 2 (day 121-180 after the due date)',
    rvTier1: 'Late 61-120 days', rvTier2: 'Late 121-180 days', rvLate120: 'Late > 180 days', rvTierCol: 'Late period',
    rvForInst: 'For instalment {n}', rvForInstCol: 'For instalment', trCol: 'Tranche', rvCapPaid: 'Capital paid',
    rvCapOver: 'Capital for instalment {round} is still outstanding ({amt} LAK) - {n} days past the due date ({due}).',
    rvLatePen: 'Late-payment penalty for days {range} applies.', rvRange3: '1-60 and 61-120',
    penRate: 'Late capital payment penalty',
    rvSetTier: 'Late period', rvSetPeriod: 'Entity type', rvSetAmt: 'Penalty (LAK)', rvSetAll: 'All enterprise types',
    rvSetD1: 'Day 61-120', rvSetD2: 'Day 121-180',
    rvSetHint: 'Each capital tranche (the registered capital and every capital increase) has its own due date = registration / increase date + 1 year, its own overdue clock, and at most 2 penalty invoices. Day 1-60 after the due date: grace period, no penalty (reminder only). Day 61-120: tier 1. Day 121-180: tier 2. After day 180: no new invoice, certificate use is suspended until paid (Article 17). Changing the capital after the deadline does not restart the clock. Unpaid penalties stay outstanding, no interest.',
    rvAddFile: 'Add another file', rvFile1: '1 file', rvFilesN: '{n} files', rvNoFilesYet: 'No files uploaded yet', fileImage: 'Image',
    rvSrcLbl: 'Source of capital', rvSrcDom: 'Domestic', rvSrcFor: 'Foreign',
    rvFileLimit: 'Up to 5 files · max 15 MB each', rvLimitReached: 'Limit reached ({n}/{max})',
    dkBankStmt: 'Bank transfer statement (commercial bank)', dkBolImport: 'Bank of Lao PDR capital import confirmation (copy)', dkBolLetter: 'Letter from the Bank of Lao PDR (copy)',
    dkTransferVeh: 'Ownership transfer from the Department of Transport', dkTransfer: 'Ownership transfer document (copy)', dkValuation: 'Valuation report',
    dkEncumb: 'Encumbrance-free certificate', dkMortgageFree: 'Mortgage-free certificate', dkTitleSite: 'Land title of the site', dkPermit: 'Construction permit',
    dkTitleDeed: 'Title deed (front/back) / land-use permit', dkCadastral: 'Cadastral map', dkPartnership: 'Partnership establishment agreement',
    docSlip: 'Transfer slip', docBankStmt: 'Bank statement', docOther: 'Other documents', docDeedCopy: 'Copy of title deed', docSaleAgree: 'Sale and purchase agreement',
    docBldOwn: 'Building ownership document', carType: 'Vehicle', docVehReg: 'Copy of vehicle / boat / aircraft registration', docReceiptCopy: 'Copy of receipt', docLicenceCopy: 'Copy of licence',
    rvRemark: 'Remark / additional information', rvRemarkPh: 'Any additional details about this labour contribution',
    rvCapTotal: 'Total', rvApproved: 'Confirmed', rvAwaiting: 'Under Review', rvOutstanding: 'Outstanding', rvT_cash: 'Cash', rvT_asset: 'Asset', rvT_labour: 'Labour',   // 23/11 DEC-250: short labels, same words as the capital hero
    rvActFull: 'Full Capital Payment Submitted', rvActInst1: 'First Capital Payment Installment Submitted', rvActInst2: 'Second Capital Payment Installment Submitted', ivDue: 'Pending Payment', ivWaived: 'Waived', ivPaid: 'Paid',
    rvDue: 'Due', rvDaysLeftN: '{n} days left', rvDaysOverN: '{n} days overdue',
    rvAmtAdjMin: 'Adjusted to the minimum for instalment 1 ({min} LAK)',
    rvAmtAdjMax: 'Adjusted to the outstanding amount ({max} LAK)',
    rvAmtAdjFull: 'Adjusted to the amount to pay ({min} LAK)',
    rvCovered: 'Payments already cover the outstanding amount',
    rvPlanChipMore: 'Additional payment', rvHintPend: 'Up to {amt} LAK — {pend} LAK is still under review and already deducted.',
    rvLak: 'LAK', rvPlanChip2: 'Split into 2 instalments · Instalment 2 (final)',
    rvHintSplit: 'Enter {min} – {max} LAK for instalment 1 (minimum 30%). The rest is paid in instalment 2.', rvHintOnce: 'Pay the full {amt} LAK in one go.', rvHintFinal: 'Final instalment: pay the full {amt} LAK (instalment 1 paid {paid} LAK, {p1}%).',
    rvPlanLock: 'The plan is locked once a transaction is approved',
    rvErrBelow: 'Payments total {total} LAK is below the amount to pay ({amt} LAK)',
    rvErrBelowMin: 'Payments total {total} LAK is below the minimum for instalment 1 ({amt} LAK)',
    rvErrOver: 'Amount exceeds the outstanding amount ({amt} LAK)',
    rvOverShort: 'Overdue {n} days - penalty tier {k}.',
    rvCert: 'The capital certificate is not issued until the penalties are paid. Contact the office or the website for help.',
    rvBanT: 'Unpaid late-payment penalties: {x} LAK',
    rvBanOver: 'Overdue {n} days (due {d}) · penalty tier {k}', rvBanOver120: 'Overdue {n} days (due {d}) · past 120 days',
    rvBan120Sub: 'Status stays Overdue.',
    rvBanDays: 'Overdue {n} days (due {d})',
    rvBanPaid: 'Penalties paid in full · outstanding capital {x} LAK still to be paid', rvBanPaidSub: 'The certificate is issued once the capital is paid in full.', rvItem1: '1 item', rvItemN: '{n} items', rvGoInv: 'View in My Invoices',
    rvAmtRound: 'Amount submitted (this round)', rvAmtSub: 'Waiting for this review',
    hstRejected: 'Rejected', rvRound: 'Round {n}',
    rvRetHead: 'Returned for correction · {ref} · by {stage} on {date}',
    rvRejHead: 'Request {ref} was rejected on {date}',
    rvIntNote: 'Internal note: ',
    rvResubBtn: 'Edit & resubmit', rvRejClosed: 'This request is closed. You can submit a new declaration.',
    rvViewRet: 'View returned item', rvRetTitle: 'Returned for correction', rvRetMeta: '{ref} · by {name} ({stage}) · {date}', rvResubmit: 'Resubmit for verification',
    rvResubmitted: 'Capital payment resubmitted',
    rvRejectBtn: 'Reject', rvRejTitle: 'Reject this request?',
    rvRejText: 'The request will be closed. The applicant can submit a new declaration.',
    rvRejReason: 'Reason (shown to the business owner)', rvRejDone: 'Request rejected', rvRejDoneS: 'The applicant has been notified with the reason'
  });
  Object.assign(D.lo, {
    rvOverNote: 'ເກີນກຳນົດ {n} ວັນ - ຄ່າປັບຊ່ວງທີ {k}. ຈະບໍ່ອອກໃບຢັ້ງຢືນທຶນຈົນກວ່າຈະຊຳລະຄ່າປັບຄົບ. ຕິດຕໍ່ຫ້ອງການ ຫຼື ເວັບໄຊເພື່ອຂໍຄວາມຊ່ວຍເຫຼືອ.',
    rvOver120: 'ເກີນມື້ທີ 180 - ບໍ່ອອກໃບແຈ້ງໜີ້ຄ່າປັບໃໝ່; ໂຈະການນຳໃຊ້ໃບຢັ້ງຢືນຈົນກວ່າຈະຊຳລະທຶນ (ມາດຕາ 17). ສະຖານະຍັງເປັນ ເກີນກຳນົດ.',
    rvPayEach: ' - ຊຳລະແຕ່ລະລາຍການໃນໃບແຈ້ງໜີ້ຂອງຂ້ອຍດ້ານລຸ່ມ',
    rvPen1: 'ຄ່າປັບຊຳລະທຶນຊ້າ - ຊ່ວງ 1 (ມື້ 61-120 ຫຼັງຄົບກຳນົດ)',
    rvPen2: 'ຄ່າປັບຊຳລະທຶນຊ້າ - ຊ່ວງ 2 (ມື້ 121-180 ຫຼັງຄົບກຳນົດ)',
    rvTier1: 'ຊ້າ 61-120 ວັນ', rvTier2: 'ຊ້າ 121-180 ວັນ', rvLate120: 'ຊ້າເກີນ 180 ວັນ', rvTierCol: 'ໄລຍະທີ່ຊ້າ',
    rvForInst: 'ສຳລັບງວດທີ {n}', rvForInstCol: 'ສຳລັບງວດທີ', trCol: 'ງວດ', rvCapPaid: 'ທຶນທີ່ຊຳລະແລ້ວ',
    rvCapOver: 'ທຶນງວດທີ {round} ຍັງຄ້າງຊຳລະ ({amt} ກີບ) - ເລີຍກຳນົດ {n} ວັນ (ຄົບກຳນົດ {due}).',
    rvLatePen: 'ມີຄ່າປັບຊຳລະຊ້າສຳລັບມື້ {range}.', rvRange3: '1-60 ແລະ 61-120',
    penRate: 'ຄ່າປັບຊຳລະທຶນຊ້າ',
    rvSetTier: 'ໄລຍະທີ່ຊ້າ', rvSetPeriod: 'ປະເພດນິຕິບຸກຄົນ', rvSetAmt: 'ຄ່າປັບ (ກີບ)', rvSetAll: 'ທຸກປະເພດວິສາຫະກິດ',
    rvSetD1: 'ມື້ 61-120', rvSetD2: 'ມື້ 121-180',
    rvSetHint: 'ແຕ່ລະງວດ (ທຶນຈົດທະບຽນ ແລະ ທຶນທີ່ເພີ່ມທຸກຄັ້ງ) ມີວັນຄົບກຳນົດຂອງຕົນເອງ = ວັນຈົດທະບຽນ / ວັນເພີ່ມທຶນ + 1 ປີ, ນັບມື້ເກີນກຳນົດແຍກກັນ ແລະ ມີໃບແຈ້ງໜີ້ຄ່າປັບສູງສຸດ 2 ໃບ. ມື້ 1-60 ຫຼັງຄົບກຳນົດ: ໄລຍະຜ່ອນຜັນ ບໍ່ມີຄ່າປັບ (ແຈ້ງເຕືອນເທົ່ານັ້ນ). ມື້ 61-120: ຊ່ວງ 1. ມື້ 121-180: ຊ່ວງ 2. ເກີນມື້ 180: ບໍ່ອອກໃບແຈ້ງໜີ້ໃໝ່ ໂຈະການນຳໃຊ້ໃບຢັ້ງຢືນຈົນກວ່າຈະຊຳລະ (ມາດຕາ 17). ການປ່ຽນແປງທຶນຫຼັງກຳນົດບໍ່ເລີ່ມນັບໃໝ່. ຄ່າປັບທີ່ຍັງບໍ່ຊຳລະຍັງຄ້າງຢູ່ ບໍ່ມີດອກເບ້ຍ.',
    rvAddFile: 'ເພີ່ມໄຟລ໌ອີກ', rvFile1: '1 ໄຟລ໌', rvFilesN: '{n} ໄຟລ໌', rvNoFilesYet: 'ຍັງບໍ່ມີໄຟລ໌ທີ່ອັບໂຫຼດ', fileImage: 'ຮູບພາບ',
    rvSrcLbl: 'ແຫຼ່ງທີ່ມາຂອງທຶນ', rvSrcDom: 'ພາຍໃນປະເທດ', rvSrcFor: 'ຕ່າງປະເທດ',
    rvFileLimit: 'ສູງສຸດ 5 ໄຟລ໌ · ແຕ່ລະໄຟລ໌ບໍ່ເກີນ 15 MB', rvLimitReached: 'ຄົບຈຳນວນສູງສຸດແລ້ວ ({n}/{max})',
    dkBankStmt: 'ໃບແຈ້ງການໂອນເງິນຜ່ານທະນາຄານການຄ້າ', dkBolImport: 'ໃບຢັ້ງຢືນການນຳເຂົ້າທຶນຈາກທະນາຄານແຫ່ງ ສປປ ລາວ (ສຳເນົາ)', dkBolLetter: 'ໜັງສືຈາກທະນາຄານແຫ່ງ ສປປ ລາວ (ສຳເນົາ)',
    dkTransferVeh: 'ການໂອນກຳມະສິດຈາກກົມການຂົນສົ່ງ', dkTransfer: 'ເອກະສານໂອນກຳມະສິດ (ສຳເນົາ)', dkValuation: 'ລາຍງານການປະເມີນມູນຄ່າ',
    dkEncumb: 'ໃບຢັ້ງຢືນວ່າບໍ່ມີພາລະຜູກພັນ', dkMortgageFree: 'ໃບຢັ້ງຢືນບໍ່ຕິດຈຳນອງ', dkTitleSite: 'ໃບຕາດິນຂອງທີ່ຕັ້ງ', dkPermit: 'ໃບອະນຸຍາດກໍ່ສ້າງ',
    dkTitleDeed: 'ໃບຕາດິນ (ໜ້າ/ຫຼັງ) / ໃບອະນຸຍາດນຳໃຊ້ທີ່ດິນ', dkCadastral: 'ແຜນທີ່ຕາດິນ', dkPartnership: 'ສັນຍາສ້າງຕັ້ງຫຸ້ນສ່ວນ',
    docSlip: 'ສະລິບໂອນ', docBankStmt: 'ໃບແຈ້ງຍອດບັນຊີທະນາຄານ', docOther: 'ເອກະສານອື່ນໆ', docDeedCopy: 'ສຳເນົາໃບຕາດິນ', docSaleAgree: 'ສັນຍາຊື້-ຂາຍ',
    docBldOwn: 'ເອກະສານສະແດງກຳມະສິດສິ່ງປຸກສ້າງ', carType: 'ພາຫະນະ', docVehReg: 'ສຳເນົາປື້ມທະບຽນລົດ / ເຮືອ / ເຮືອບິນ', docReceiptCopy: 'ສຳເນົາໃບຮັບເງິນ', docLicenceCopy: 'ສຳເນົາໃບອະນຸຍາດ',
    rvRemark: 'ໝາຍເຫດ / ຂໍ້ມູນເພີ່ມເຕີມ', rvRemarkPh: 'ລາຍລະອຽດເພີ່ມເຕີມກ່ຽວກັບການປະກອບທຶນດ້ວຍແຮງງານ',
    rvCapTotal: 'ທັງໝົດ', rvApproved: 'ຢືນຢັນແລ້ວ', rvAwaiting: 'ຢູ່ລະຫວ່າງການພິຈາລະນາ', rvOutstanding: 'ຄົງເຫຼືອ', rvT_cash: 'ເງິນສົດ', rvT_asset: 'ຊັບສິນ', rvT_labour: 'ແຮງງານ',
    rvActFull: 'ຍື່ນຊຳລະທຶນທັງໝົດ 100%', rvActInst1: 'ຍື່ນຊຳລະທຶນງວດທີ 1', rvActInst2: 'ຍື່ນຊຳລະທຶນງວດທີ 2', ivDue: 'ລໍຖ້າຊຳລະຄ່າປັບໄໝ', ivWaived: 'ຍົກເວັ້ນຄ່າປັບໃໝ', ivPaid: 'ຊຳລະຄ່າປັບໄໝແລ້ວ',
    rvDue: 'ຄົບກຳນົດ', rvDaysLeftN: 'ເຫຼືອ {n} ວັນ', rvDaysOverN: 'ກາຍກຳນົດ {n} ວັນ',
    rvAmtAdjMin: 'ປັບເປັນຂັ້ນຕ່ຳຂອງງວດທີ່ 1 ({min} ກີບ)',
    rvAmtAdjMax: 'ປັບເປັນຍອດຄ້າງຊຳລະ ({max} ກີບ)',
    rvAmtAdjFull: 'ປັບເປັນຈຳນວນທີ່ຕ້ອງຊຳລະ ({min} ກີບ)',
    rvCovered: 'ຍອດທີ່ແຈ້ງຄົບຍອດຄ້າງຊຳລະແລ້ວ',
    rvPlanChipMore: 'ຊຳລະເພີ່ມເຕີມ', rvHintPend: 'ສູງສຸດ {amt} ກີບ — {pend} ກີບ ກຳລັງລໍຖ້າພິຈາລະນາ ແລະ ຖືກຫັກອອກແລ້ວ.',
    rvLak: 'ກີບ', rvPlanChip2: 'ແບ່ງຊຳລະ 2 ງວດ · ງວດທີ່ 2 (ງວດສຸດທ້າຍ)',
    rvHintSplit: 'ກະລຸນາປ້ອນ {min} – {max} ກີບ ສຳລັບງວດທີ່ 1 (ຂັ້ນຕ່ຳ 30%). ຍອດທີ່ເຫຼືອຊຳລະໃນງວດທີ່ 2.', rvHintOnce: 'ຊຳລະເຕັມ {amt} ກີບ ໃນຄັ້ງດຽວ.', rvHintFinal: 'ງວດສຸດທ້າຍ: ຊຳລະເຕັມ {amt} ກີບ (ງວດທີ່ 1 ຊຳລະແລ້ວ {paid} ກີບ, {p1}%).',
    rvPlanLock: 'ແຜນການຊຳລະຈະຖືກລັອກເມື່ອມີລາຍການທີ່ອະນຸມັດແລ້ວ',
    rvErrBelow: 'ຍອດລວມ {total} ກີບ ຕ່ຳກວ່າຈຳນວນທີ່ຕ້ອງຊຳລະ ({amt} ກີບ)',
    rvErrBelowMin: 'ຍອດລວມ {total} ກີບ ຕ່ຳກວ່າຂັ້ນຕ່ຳຂອງງວດທີ່ 1 ({amt} ກີບ)',
    rvErrOver: 'ຈຳນວນເກີນຍອດຄ້າງຊຳລະ ({amt} ກີບ)',
    rvOverShort: 'ເກີນກຳນົດ {n} ວັນ - ຄ່າປັບຊ່ວງທີ {k}.',
    rvCert: 'ຈະບໍ່ອອກໃບຢັ້ງຢືນທຶນຈົນກວ່າຈະຊຳລະຄ່າປັບຄົບ. ຕິດຕໍ່ຫ້ອງການ ຫຼື ເວັບໄຊເພື່ອຂໍຄວາມຊ່ວຍເຫຼືອ.',
    rvBanT: 'ຄ່າປັບຊຳລະຊ້າທີ່ຍັງບໍ່ໄດ້ຊຳລະ: {x} ກີບ',
    rvBanOver: 'ເກີນກຳນົດ {n} ວັນ (ຄົບກຳນົດ {d}) · ຄ່າປັບຊ່ວງທີ {k}', rvBanOver120: 'ເກີນກຳນົດ {n} ວັນ (ຄົບກຳນົດ {d}) · ເກີນ 120 ວັນ',
    rvBan120Sub: 'ສະຖານະຍັງເປັນ ເກີນກຳນົດ.',
    rvBanDays: 'ເກີນກຳນົດ {n} ວັນ (ຄົບກຳນົດ {d})',
    rvBanPaid: 'ຊຳລະຄ່າປັບຄົບແລ້ວ · ຍັງຕ້ອງຊຳລະທຶນຄົງເຫຼືອ {x} ກີບ', rvBanPaidSub: 'ຈະອອກໃບຢັ້ງຢືນເມື່ອຊຳລະທຶນຄົບຖ້ວນ.', rvItem1: '1 ລາຍການ', rvItemN: '{n} ລາຍການ', rvGoInv: 'ເບິ່ງໃນໃບແຈ້ງໜີ້ຂອງຂ້ອຍ',
    rvAmtRound: 'ຈຳນວນທີ່ຍື່ນ (ຮອບນີ້)', rvAmtSub: 'ລໍການກວດສອບຮອບນີ້',
    hstRejected: 'ປະຕິເສດ', rvRound: 'ຮອບທີ {n}',
    rvRetHead: 'ຖືກຕີກັບໃຫ້ແກ້ໄຂ · {ref} · ໂດຍ {stage} ວັນທີ {date}',
    rvRejHead: 'ຄຳຂໍ {ref} ຖືກປະຕິເສດ ວັນທີ {date}',
    rvIntNote: 'ໝາຍເຫດພາຍໃນ: ',
    rvResubBtn: 'ແກ້ໄຂ ແລະ ຍື່ນໃໝ່', rvRejClosed: 'ຄຳຂໍນີ້ຖືກປິດແລ້ວ. ທ່ານສາມາດຍື່ນແຈ້ງຊຳລະໃໝ່ໄດ້.',
    rvViewRet: 'ເບິ່ງລາຍການທີ່ຖືກສົ່ງກັບ', rvRetTitle: 'ຖືກຕີກັບໃຫ້ແກ້ໄຂ', rvRetMeta: '{ref} · ໂດຍ {name} ({stage}) · {date}', rvResubmit: 'ຍື່ນໃໝ່ເພື່ອກວດສອບ',
    rvResubmitted: 'ຍື່ນແຈ້ງຊຳລະທຶນໃໝ່',
    rvRejectBtn: 'ປະຕິເສດ', rvRejTitle: 'ປະຕິເສດຄຳຂໍນີ້ບໍ?',
    rvRejText: 'ຄຳຂໍຈະຖືກປິດ. ຜູ້ຍື່ນສາມາດຍື່ນແຈ້ງຊຳລະໃໝ່ໄດ້.',
    rvRejReason: 'ເຫດຜົນ (ສະແດງໃຫ້ຜູ້ປະກອບການເຫັນ)', rvRejDone: 'ປະຕິເສດຄຳຂໍແລ້ວ', rvRejDoneS: 'ແຈ້ງຜູ້ຍື່ນພ້ອມເຫດຜົນແລ້ວ'
  });

  Object.assign(D.en, {
    stageAppraisal: 'Valuation (Appraiser)',
    rvSentVal: 'Sent to the valuation firm', rvSentValS: 'Once every asset is appraised, the request goes straight to the Checker',
    rvTrailVal: 'Sent for appraisal: {firms}', rvHistVal: 'Capital payment recorded (waiting for appraisal)',
    rvInstVal: 'Sent for appraisal on 04/08/2026 09:47', rvApprDone: 'Appraisal completed - forwarded to the Checker',
    rvJobDone: 'Valuation result submitted', rvJobDoneS: 'This item is now Appraised Completed',
    rvJobFirmOk: 'Firm approved', rvJobFirmOkS: 'The firm can now record the valuation result'
  });
  Object.assign(D.lo, {
    stageAppraisal: 'ປະເມີນ (Appraiser)',
    rvSentVal: 'ສົ່ງໃຫ້ບໍລິສັດປະເມີນແລ້ວ', rvSentValS: 'ເມື່ອປະເມີນຄົບທຸກລາຍການ ຄຳຂໍຈະຖືກສົ່ງຕໍ່ໃຫ້ Checker ທັນທີ',
    rvTrailVal: 'ສົ່ງໃຫ້ບໍລິສັດປະເມີນ: {firms}', rvHistVal: 'ບັນທຶກການຊຳລະທຶນ (ລໍຜົນປະເມີນ)',
    rvInstVal: 'ສົ່ງປະເມີນແລ້ວ 04/08/2026 09:47', rvApprDone: 'ປະເມີນຄົບແລ້ວ - ສົ່ງຕໍ່ໃຫ້ Checker',
    rvJobDone: 'ສົ່ງຜົນປະເມີນແລ້ວ', rvJobDoneS: 'ລາຍການນີ້ປະເມີນມູນຄ່າສຳເລັດແລ້ວ',
    rvJobFirmOk: 'ອະນຸມັດບໍລິສັດແລ້ວ', rvJobFirmOkS: 'ບໍລິສັດສາມາດບັນທຶກຜົນປະເມີນໄດ້ແລ້ວ'
  });

  /* =================== helpers =================== */
  // 08/11: a task waiting for the valuation firm(s) has stage 'appraisal' (not in the Checker / Approver queues)
  function rvPendOnlyFor(x) { return !!x && !!x.rvRejPending && (S.role === 'maker' || S.role === 'owner'); }   // 20/11 D2: DEC-133/156 a reject request waiting for the Approver reads "Pending" to the Maker / Owner
  function rvHeldAtAp(x) { return !!x && x.stage === 'approve' && !x.rvRejPending && !!window.__rcmsRv.apbWait && window.__rcmsRv.apbWait(x.ref); }   // 20/11 D2: DEC-241 passed, waits for the rest of the tranche
  function rvWaitTxt(x) {   // 20/11 D2: name the request that is actually moving; a held one (passed, waits for the tranche) reads APPROVED, never "Approval (Approver)"
    var mov = x && x.ent ? S.tasks.filter(function (q) { return q.ent === x.ent && !rvHeldAtAp(q); })[0] : x;
    return mov ? t('waitingOn') + ' ' + rvStageLbl(mov) + '…' : rvLbl('APPROVED');
  }
  X.pendOnlyFor = rvPendOnlyFor; window.__rcmsRv.heldAtAp = rvHeldAtAp;   // 20/11 D2: for the list wrappers in the d2 patch
  function rvStageLbl(x) { return rvPendOnlyFor(x) ? t('rvPendOnly') : x.stage === 'appraisal' ? t('stageAppraisal') : x.stage === 'checker' ? t('stageChecker') : t('stageApprover'); }
  function rvDbNote(text) {   // same markup as rvNote, DB-mapping tag (08/11)
    return '<div class="dn-note"><span class="dn-tag">DB 08/11</span><span class="dn-txt">' + text + '</span></div>';
  }
  function rvDbTag(text) { return '<span class="rv-dbtag">' + text + '</span>'; }
  // newest-first helpers rvParseDT / rvNum / rvSortBy: core/helpers.js (01/12)
  // 09/11: capital request refs are CAP-YYYYMM-NNNNNN (DEC-195, 18/11: submission year+month + 6-digit running number per month; was CAP-YYYYMMDD-NNNNN). Converted at data level: seeds (seedTasks in data/seed.js, via window.__rcmsRv.seedKit), new submissions (bind).
  function rvCapRef(d, n) { var m = String(d || '').match(/(\d{2})\/(\d{2})\/(\d{4})/) || ['', '04', '08', '2026']; return 'CAP-' + m[3] + m[2] + '-' + ('000000' + n).slice(-6); }
  // 09/11: next running number = highest CAP number seen anywhere (tasks, enterprise history / returned / rejected refs, drafts) + 1, so a new request never collides with a seed
  function rvNextCapNo() {
    var mx = 918 - 1, see = function (r) { if (r && /^CAP-/.test(r)) mx = Math.max(mx, rvNum(r)); };
    (S.tasks || []).forEach(function (x) { see(x.ref); });
    (S.ents || []).forEach(function (e) {
      (e.hist || []).forEach(function (h) { see(h && h.ref); });
      see(e.rvRet && e.rvRet.ref); see(e.rvRej && e.rvRej.ref);
      (e.rvDrafts || []).forEach(function (d) { see(d && d.ref); });
    });
    return mx + 1;
  }
  var rvSeq = 0;   // submitted at runtime (rvNew) always above the seeded mock tasks, whose clock times run past the demo's 'now'
  window.__rcmsRv.sortBy = rvSortBy; window.__rcmsRv.parseDT = rvParseDT;   // for variants/multi-company.js (own IIFE)
  function rvEll(text, inl) {   // A15: long free text in a table cell - one line with an ellipsis, full text on hover
    return '<span class="rv-ell' + (inl ? ' rv-ell-i' : '') + '" title="' + esc(text) + '">' + esc(text) + '</span>';
  }

  /* =================== P8: (removed 07/11) SUSPENDED is not a capital status; eBRS registration status = e.regSt =================== */
  ST.COMPLETE = ST.COMPLETED;
  ST.INCREASE_PENDING = ['kIncPending', 'p-warn'];
  LU.image = '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>';
  /* =================== A4/A5: owner page =================== */
  // Demo aid: one chip per sample case; each links to its screen-index entry (#id@lang, screens.js listens to hashchange).
  // 09/11: chips are grouped (label + one wrapping row each). Entry = [enterpriseId, screenId, label].
  var RV_CASE_GROUPS = [
    ['Flow ปกติ', [
      ['ELN-2025-1020', 'owner-mycap-nocap', 'ยังไม่มีทุน'], ['ELN-2025-1010', 'owner-mycap-pending', 'ยังไม่เคยจ่าย'], ['ELN-2025-1002', 'owner-mycap-waiting', 'ยื่นแล้ว รอตรวจ'],
      ['ELN-2025-1001', 'owner-mycap', 'แบ่งจ่าย จ่ายงวด 1 แล้ว'], ['ELN-2025-1005', 'owner-mycap-completed', 'จ่ายครั้งเดียวครบ'],
      ['ELN-2025-1011', 'owner-mycap-completed-2inst', 'แบ่งจ่าย 2 งวดครบ']]],
    ['หลายรายการ (หลาย capital item / หลายทรัพย์สิน)', [
      ['ELN-2025-1010', 'owner-mycap-multi-submitted', 'หลายรายการ + ทรัพย์สิน 3 ชิ้น'], ['ELN-2025-1010', 'owner-tx-multi-items', 'ดูคำขอ 5 รายการ'],
      ['ELN-2025-1010', 'owner-mycap-multi-asset-returned', 'อาคารถูกตีกลับ 1 ชิ้น'], ['ELN-2025-1010', 'valfirm-list-multi', '→ บริษัทประเมิน: 3 งาน'],
      ['ELN-2025-1010', 'checker-task-multi-appraised', '→ Checker: ประเมินครบ 3 ชิ้น']]],
    ['ส่งกลับ / ปฏิเสธ', [
      ['ELN-2025-1006', 'owner-mycap-returned', 'ถูกส่งกลับให้แก้ไข'], ['ELN-2025-1014', 'owner-mycap-rejected', 'ถูกปฏิเสธ (Reject)']]],
    ['ค้างชำระ', [
      ['ELN-2025-1013', 'owner-mycap-overdue-nopay', 'ไม่เคยจ่ายทุน (76 วัน ช่วง 1)'], ['ELN-2025-1007', 'owner-mycap-overdue-t1', 'ค่าปรับช่วง 1 ค้าง (81 วัน)'],
      ['ELN-2024-1004', 'owner-mycap-overdue', 'ช่วง 1 จ่ายแล้ว ช่วง 2 ค้าง (150 วัน)'], ['ELN-2025-1012', 'owner-mycap-overdue-paid', 'ค่าปรับจ่ายครบ ทุนยังค้าง'],
      ['ELN-2024-1008', 'owner-mycap-overdue-120', 'ช่วง 2 (142 วัน)'], ['ELN-2024-1009', 'owner-mycap-suspended', 'เกิน 180 วัน + eBRS ถูกระงับ (ทุนยัง Overdue)'],
      ['ELN-2025-1015', 'tr3-owner-mycap', '3 ส่วนทุน (ช่วง 2 / ผ่อนผัน / ยังไม่ครบกำหนด)'], ['ELN-2025-1016', 'tr2-owner-mycap', '2 ส่วนทุน (ค่าปรับครบ 4 ใบ)']]],
    ['เพิ่มทุน', [
      ['ELN-2025-1010', 'inc-s1-pending', 'S1 ยังไม่จ่าย → เพิ่มทุน'], ['ELN-2025-1010', 'inc-s2-appraisal', 'S2 รอผู้ประเมิน → เพิ่มทุน'],
      ['ELN-2025-1002', 'inc-s2-checker', 'S2 รอ Checker → เพิ่มทุน'], ['ELN-2025-1002', 'inc-s2-checker-task', '→ Checker: ป้ายเตือน'],
      ['ELN-2025-1002', 'inc-s2-approver-task', '→ Approver: ป้ายเตือน'], ['ELN-2025-1002', 'inc-s2-after-approve', 'S2 หลังอนุมัติ'],
      ['ELN-2025-1001', 'inc-s4-partial', 'S4 แบ่งจ่ายอยู่ → เพิ่มทุน'], ['ELN-2025-1005', 'inc-s3-completed', 'S3 จ่ายครบแล้ว → เพิ่มทุน'],
      ['ELN-2025-1017', 'tr4-owner-declare-3paid', '4 ส่วนทุน จ่ายแล้ว 3'],
      ['ELN-2025-1005', 'inc-s3-declare', 'S3 ฟอร์มแจ้งชำระส่วนเพิ่ม']]]
  ];
  function rvCaseStrip(e) {
    var X = window.__rcmsRv || {};
    // 19/11 (พี่ทีม): the case chips moved out of the page header - the top-centre "เลือกเคส" island is the one case picker.
    // Only the eBRS increase demo button stays, as a design note (hidden while notes are off, which is the default).
    return X.incSimBtn ? '<div class="dn-note rv-cases"><span class="dn-tag">ปุ่มเดโม</span><span class="dn-txt"><span class="rv-cg">' + X.incSimBtn(e) + '</span></span></div>' : '';
  }
  X.caseStrip = rvCaseStrip;
  /* 01/12 claim bar (DEC-335 / DEC-336): the view-only pages (Maker request View, Checker / Approver task review, Approver bundle) show ONE bar as the first element of the page content,
     directly under the page header: a short line on the left and the claim button (Edit / Review, text only) on the right. Same markup on all four pages. */
  Object.assign(D.en, { cbMkRet: 'This request was returned. Edit it to resubmit.', cbMkAsset: 'An asset was returned by the valuation firm. Edit it to resubmit.', cbCk: 'This request is waiting for verification.',
    cbApPend: 'This request is waiting for approval.', cbApRej: 'The Checker asked to reject this request.', cbApBundle: 'These requests are waiting for approval.' });
  Object.assign(D.lo, { cbMkRet: 'ຄຳຂໍນີ້ຖືກສົ່ງກັບ. ແກ້ໄຂແລ້ວຍື່ນໃໝ່.', cbMkAsset: 'ບໍລິສັດປະເມີນລາຄາສົ່ງຊັບສິນກັບ. ແກ້ໄຂແລ້ວຍື່ນໃໝ່.', cbCk: 'ຄຳຂໍນີ້ກຳລັງລໍຖ້າການກວດສອບ.',
    cbApPend: 'ຄຳຂໍນີ້ກຳລັງລໍຖ້າການອະນຸມັດ.', cbApRej: 'Checker ຂໍປະຕິເສດຄຳຂໍນີ້.', cbApBundle: 'ຄຳຂໍເຫຼົ່ານີ້ກຳລັງລໍຖ້າການອະນຸມັດ.' });
  X.claimBar = function (txtKey, btnHtml) { return '<div class="claim-bar" data-claimbar="1"><span class="claim-bar-t">' + t(txtKey) + '</span><span class="claim-bar-b">' + btnHtml + '</span></div>'; };
  window.__rcmsRv.caseGroups = RV_CASE_GROUPS;   // read by the case picker in variants/multi-company.overlay.js   // 12/11: the no-capital page (zzzzzzzzz-no-capital) shows the same strip

  /* =================== A4/A6: Maker detail =================== */
  /* ---- Capital & Approval History: one row per submitted payment, status = where it is now ----
     Upstream e.hist is an event log (rows never change st). rvPayRows folds it: a payment row (mode + amount) opens a row
     (pending) or is final (complete); a later "returned" event marks the open row Revision Required (with its reason), an
     "Approved and digitally signed" event marks it COMPLETED; "Verified by the Checker" marks it APPROVED (V34: pills show the DB status code).
     System rows (u:'System') are ignored. Rows are never edited in place (rework lists read h.st==='returned'). */
  Object.assign(D.en, { histRefNo: 'Ref no', hstPending: 'Pending review', hstApproved: 'Approved', hstReturned: 'Returned', hstComplete: 'Completed',
    rvSubmitted: 'Capital payment submitted', rvReason: 'Reason: ',
    auditTrail: 'Capital & History', hlTabPay: 'Capital', hlTabLog: 'History', hlBy: 'By', hlNote: 'Note', hlRoundC: 'Round',
    hlSubmitted: 'Submitted', hlVerified: 'Verified', hlSigned: 'Approved', hlReturned: 'Returned', hlRejected: 'Rejected',
    valDocHead: 'Valuation document',
    kIncPending: 'INCREASE_PENDING - Pending Increase Payment',
    rvPlanLocked: "Payment plan can't be changed when editing a submitted request" });
  Object.assign(D.lo, { histRefNo: 'ເລກອ້າງອີງ', hstPending: 'ລໍຖ້າພິຈາລະນາ', hstApproved: 'ອະນຸມັດແລ້ວ', hstReturned: 'ສົ່ງກັບໃຫ້ແກ້ໄຂ', hstComplete: 'ດຳເນີນການສຳເລັດແລ້ວ',
    rvSubmitted: 'ຍື່ນແຈ້ງຊຳລະທຶນ', rvReason: 'ເຫດຜົນ: ',
    auditTrail: 'ທຶນ ແລະ ປະຫວັດ', hlTabPay: 'ທຶນ', hlTabLog: 'ປະຫວັດ', hlBy: 'ໂດຍ', hlNote: 'ໝາຍເຫດ', hlRoundC: 'ຮອບ',
    hlSubmitted: 'ຍື່ນແລ້ວ', hlVerified: 'ກວດສອບແລ້ວ', hlSigned: 'ອະນຸມັດແລ້ວ', hlReturned: 'ສົ່ງກັບແກ້ໄຂ', hlRejected: 'ປະຕິເສດ',
    valDocHead: 'ເອກະສານການປະເມີນລາຄາ',
    kIncPending: 'INCREASE_PENDING - ລໍຖ້າຊຳລະທຶນເພີ່ມ',
    rvPlanLocked: 'ບໍ່ສາມາດປ່ຽນແຜນການຊຳລະໄດ້ ເມື່ອແກ້ໄຂຄຳຂໍທີ່ຍື່ນແລ້ວ' });
  function rvIsCapHist(h) { return !!h && h.u !== 'System' && !!h.m && Number(h.v) > 0; }
  function rvIsReturn(h) { return h.st === 'returned' && !(Number(h.v) > 0); }
  function rvIsRej(h) { return h.st === 'rejected' && !(Number(h.v) > 0); }
  function rvIsVerified(h) { return !h.m && h.st === 'complete' && /Verified by the Checker|ກວດສອບໂດຍ Checker/.test(((h.a || {}).en || '') + ' ' + ((h.a || {}).lo || '')); }
  function rvIsSigned(h) { var en = (h.a || {}).en || '', lo = (h.a || {}).lo || ''; return !h.m && h.st === 'complete' && (h.rvDone === true || /digitally signed|ລົງລາຍເຊັນ/.test(en + ' ' + lo) || /^\s*Approved\s*$/.test(en) || /^\s*ອະນຸມັດ\s*$/.test(lo)); }   // 20/11 D2: rvDone flag + the plain 'Approved' text written by approve-sign-split
  var RV_RET_PREFIX = /^\s*(Returned for correction|ຕີກັບໃຫ້ແກ້ໄຂ)\s*-\s*/;
  var RV_REJ_PREFIX = /^\s*(Request rejected|ປະຕິເສດຄຳຂໍ)\s*-\s*/;
  HST.rejected = ['hstRejected', 'p-bad'];
  function rvPayRows(e) {
    var out = [], open = null;
    // 20/11 D2: an event with a ref acts on the LATEST row of that request (not only the open one); no ref: the old open-row pairing
    function evRow(h) {
      if (h.ref) { for (var q = out.length - 1; q >= 0; q--) if (out[q].ref === h.ref) return out[q]; }
      return open;
    }
    (e.hist || []).forEach(function (h, idx) {
      if (!h || h.u === 'System') return;
      if (rvIsCapHist(h)) {
        var pt0 = h.pt || (Number(h.v) >= e.cap ? 'ONETIME' : 'INSTALLMENT');
        // R1: a resubmission (round > 1, same ref when stored) folds into the returned row it corrects: ONE row per request, latest state
        var prev = null;
        if (Number(h.rvRound) > 1 || h.rvResub) {   // 11/11 DEC-093: a resubmission keeps the round, so it is marked by h.rvResub
          for (var k = out.length - 1; k >= 0; k--) {
            if (out[k].st === 'returned' && (!h.ref || !out[k].ref || out[k].ref === h.ref)) { prev = out[k]; break; }
          }
        }
        if (prev) {
          prev.h = h; prev.idx = idx; prev.st = h.st === 'pending' ? 'pending' : 'complete'; prev.reason = ''; prev.internal = ''; prev.ev = []; prev.pt = pt0;
          prev.ref = h.ref || prev.ref; open = prev.st === 'pending' ? prev : null;
          return;
        }
        var r = { h: h, idx: idx, st: h.st === 'pending' ? 'pending' : 'complete', reason: '', internal: '', ev: [], ref: h.ref || '', pt: pt0 };
        out.push(r); open = r.st === 'pending' ? r : null;
      } else if (rvIsVerified(h)) {   // Checker forwarded it: DB status APPROVED (waiting for the Approver)
        var tv = evRow(h); if (tv && tv.st === 'pending') { tv.st = 'approved'; tv.ev.push(h); }
      } else if (rvIsReturn(h)) {
        var tr = evRow(h);
        if (tr) { tr.st = 'returned'; tr.reason = { lo: (h.a.lo || '').replace(RV_RET_PREFIX, ''), en: (h.a.en || '').replace(RV_RET_PREFIX, '') }; tr.internal = h.internal || ''; if (open === tr) open = null; }
      } else if (rvIsRej(h)) {
        var tj = evRow(h);
        if (tj) { tj.st = 'rejected'; tj.reason = { lo: (h.a.lo || '').replace(RV_REJ_PREFIX, ''), en: (h.a.en || '').replace(RV_REJ_PREFIX, '') }; tj.internal = h.internal || ''; if (open === tj) open = null; }
      } else if (rvIsSigned(h)) {
        var ts = evRow(h);
        if (ts) { ts.st = 'complete'; ts.ev.push(h); if (open === ts) open = null; }
      }
    });
    return out;
  }
  // 08/11: a pending row whose request is still with the valuation firm(s) shows the item status APPRAISAL_PENDING (+ n/m), not the request status
  function rvAppraisal(r) {
    if (!r || r.st !== 'pending' || !r.ref) return null;
    var tk = S.tasks.filter(function (x) { return x.ref === r.ref; })[0];
    if (!tk || tk.stage !== 'appraisal') return null;
    var jobs = S.valjobs.filter(function (j) { return j.rvTaskRef === r.ref; });
    return { done: jobs.filter(function (j) { return j.status === 'accepted'; }).length, total: jobs.length };
  }
  function rvRowPill(r) {
    var hk = window.__rcmsRv && window.__rcmsRv.rowPill && window.__rcmsRv.rowPill(r);   // 08/11 F1: review-2026-11-08-z-capital-flow.js
    if (hk) return hk;
    var a = rvAppraisal(r);
    if (!a) return histPill(r.st);
    return '<span class="pill ' + RV_DB.APPRAISAL_PENDING + ' rv-db" title="' + esc(t('rvDbAPPRAISAL_PENDING') + ' · ' + t('rvDbApprNote')) + '">' + esc(rvLbl('APPRAISAL_PENDING'))   /* 09/11: no done/total count for the business owner */ + '</span>';
  }
  // 08/11 (DEC-033): Activity cell of the Capital tab = what was submitted, by payment type. Instalment no. = 1 + earlier INSTALLMENT rows of the
  // enterprise (chronological) that are not RETURNED / REJECTED, so a resubmitted returned instalment keeps its number. h.a itself is untouched.
  function rvActText(r, chrono) {
    if (r.pt !== 'INSTALLMENT') return t('rvActFull');
    var n = 1;
    if (r.h && r.h.rvInstNo) return t(r.h.rvInstNo === 1 ? 'rvActInst1' : 'rvActInst2');   // 20/11 D2: the number fixed at submit (C2)
    for (var i = 0; i < chrono.length && chrono[i] !== r && chrono[i].idx !== r.idx; i++) {
      if (chrono[i].pt === 'INSTALLMENT' && chrono[i].st !== 'returned' && chrono[i].st !== 'rejected') n++;
    }
    return t(n === 1 ? 'rvActInst1' : 'rvActInst2');
  }
  // F8 drafts are private to the side that created them (d.byRole = 'owner' | 'maker')
  function rvVisDrafts(e) { return (e.rvDrafts || (e.rvDrafts = [])).filter(function (d) { return d.byRole === S.role; }); }
  // 09/11: a draft row shows the activity text a submitted row would (rvActText). Plan from the draft: payMode 'partial' or earlier paid money = INSTALLMENT
  // (unless it covers the whole remaining capital on an unpaid / increase-split enterprise = ONETIME, V34c); instalment no. = 1 + earlier INSTALLMENT rows not returned / rejected.
  function rvDraftActText(e, d) {
    var full = (e.paid === 0 || rvIncSplit(e, 0)) && payTotal(d.pays) >= e.cap - e.paid, inst = !full && (d.payMode === 'partial' || e.paid > 0);
    if (!inst) return t('rvActFull');
    var n = 1;
    rvPayRows(e).forEach(function (r) { if (r.pt === 'INSTALLMENT' && r.st !== 'returned' && r.st !== 'rejected') n++; });
    return t(n === 1 ? 'rvActInst1' : 'rvActInst2');
  }
  // replaces upstream historySection + wraps from: review-2026-11-08-z-capital-flow (draft rows, F8), zzzzzzzzzzzz-moic-1611 (DEC-139 notes),
  // zzzzzzzzzzzzzzzzzzzzzzzzz-ereceipt (DEC-204 / DEC-223 Owner "e-Receipt" Action column). Owner Capital Details + staff enterprise page.
  // Capital tab: 1 row = 1 request (rvPayRows), newest first; data-histrow keeps the index into e.hist. History tab: rvHistLog.
  // 21/12 DEC-392: seeded rows have no stored ref -> a stable display ref in the real format CAP-YYYYMM-NNNNNN (from the row date, the enterprise no. and the row index)
  function rvMockRef(e, h, idx) {
    var p = String(h.d || '').split('/'), ym = p.length === 3 ? p[2] + p[1] : '202608';
    var n = (Number(String(e.id).replace(/\D/g, '').slice(-4)) || 0) * 10 + (idx || 0);
    return 'CAP-' + ym + '-' + ('000000' + n).slice(-6);
  }
  historySection = function (e) {
    var owner = S.role === 'owner', ownerSide = owner || S.role === 'newuser', tab = S.histTab === 'log' ? 'log' : 'pay';
    var erCol = owner && tab === 'pay';   // DEC-204: e-Receipt button on every approved row, Owner only
    var byCell = function (who, act) { return erCol ? '<td>' + who + '</td><td style="padding-right:16px">' + act + '</td>' : '<td style="padding-right:16px">' + who + '</td>'; };
    var rows = rvSortBy(rvPayRows(e), function (r) { return [parseD(r.h.d), r.idx]; });   // newest first (the chronological rvPayRows stays for the logic elsewhere)
    var hpg = paginate('hist', rows, e.id), chrono = rvPayRows(e);
    var hist = hpg.items.map(function (r) {
      var h = r.h, idx = r.idx;
      var closed = r.st === 'returned' || r.st === 'rejected';
      var curRet = rvCurRetIdx(e) === r.idx && (owner || S.role === 'maker');
      var ext = !ownerSide && h.a ? String(L(h.a)).split(' - ').slice(1).join(' - ') : '';   // DEC-139: staff see the external reason above the internal note
      // 21/12 DEC-380 (11:21): Document Tracking moved out of this table to the Capital Details header (X.docTrackBtn); the Action column keeps e-Receipt on Completed rows
      var erQ = r.st === 'complete' ? '<button class="btn ghost sm er-btn" data-erq="' + idx + '" data-erent="' + e.id + '">' + luSvg('receipt') + t('erBtn') + '</button>' : '', dTrk = '';
      var er = erQ || dTrk ? '<span class="er-acts">' + erQ + dTrk + '</span>' : '<span class="er-dash">–</span>';   // DEC-338: Print downloads a file once the API is ready. 04/12 DEC-366: the file is the document tracking slip (ໃບຕິດຕາມເອກະສານ), label renamed to match
      return '<tr data-histrow="' + e.id + '|' + idx + '"' + (curRet ? ' class="rv-retrow" data-rvretrow="1"' : '') + '><td style="padding-left:16px" class="num">' + h.d + '</td><td class="num">' + esc(r.ref || h.ref || rvMockRef(e, h, idx)) + '</td><td>' +   // 21/12 14:48 DEC-392: Ref no column (as the real screen)
        ((owner || S.role === 'maker') && window.__rcmsRv.assetRetIcon ? window.__rcmsRv.assetRetIcon(r) : '') + rvActText(r, chrono) +
        (r.ev || []).map(function (ev) { return '<div class="rv-hev">' + esc(L(ev.a)) + ' · ' + esc(ev.u) + ' · <span class="num">' + ev.d + '</span></div>' +
          (ev.internal && !owner ? '<div class="rv-ell" title="' + esc(t('ckFwCmtLbl') + ': ' + ev.internal) + '" style="font-size:10px;color:var(--muted);margin-top:2px"><i style="font-style:normal;color:var(--m)">' + t('ckFwCmtLbl') + ':</i> ' + esc(ev.internal) + '</div>' : '');   // DEC-262: Checker's forward comment (staff only)
        }).join('') +
        (closed && r.internal && !owner ? (ext ? '<div style="font-size:10px;color:var(--muted);margin-top:2px"><i style="font-style:normal;color:var(--m)">' + t('reasonExtLbl') + ':</i> ' + esc(ext) + '</div>' : '') +
          '<div class="rv-ell" title="' + esc(t('reasonIntLbl') + ': ' + r.internal) + '" style="font-size:10px;color:var(--muted);margin-top:2px"><i style="font-style:normal;color:var(--m)">' + t('reasonIntLbl') + ':</i> ' + esc(r.internal) + '</div>' : '') + '</td>' +
        '<td>' + modeLbl(h.m) + '</td>' +   // 09/11: no payment-plan sub-line under the capital types
        '<td class="r num">' + fmt(h.v) + '</td><td>' + rvRowPill(r) + '</td>' + byCell(h.u, er) + '</tr>';
    }).join('');
    var drafts = tab === 'pay' && (owner || S.role === 'maker') ? rvVisDrafts(e).slice().reverse().map(function (d) {   // F8: DRAFT rows on top (they count in no figure)
      var types = []; d.pays.forEach(function (p) { if (types.indexOf(p.type) < 0) types.push(p.type); });
      return '<tr class="cf-draftrow" data-cfdraftrow="' + e.id + '|' + esc(d.id) + '">' +
        '<td style="padding-left:16px" class="num">' + esc(d.savedAt) + '</td><td class="num">-</td><td>' + rvDraftActText(e, d) /* DEC-180 (17/11): no tranche chip in the Activity column */ + ' </td>' +
        '<td>' + modeLbl(types.join(',')) + '</td><td class="r num">' + fmt(payTotal(d.pays)) + '</td>' +
        '<td>' + rvDbPill('DRAFT') + '</td>' + byCell(esc(d.by), '<span class="er-dash">–</span>') + '</tr>';
    }).join('') : '';
    if (!rows.length && !drafts) hist = '<tr><td colspan="' + (erCol ? 8 : 7) + '" style="padding:24px;text-align:center;color:var(--muted)">' + t('noHistory') + '</td></tr>';
    var tabs = '<div style="padding:0 16px 12px"><div class="fseg rv-histtab">' +
      '<button type="button" class="' + (tab === 'pay' ? 'on' : '') + '" data-histtab="pay">' + t('hlTabPay') + '</button>' +
      '<button type="button" class="' + (tab === 'log' ? 'on' : '') + '" data-histtab="log">' + t('hlTabLog') + '</button></div></div>';
    var body = tab === 'log' ? rvHistLog(e, ownerSide) :
      '<table><thead><tr><th style="padding-left:16px">' + t('cDate') + '</th><th>' + t('histRefNo') + '</th><th>' + t('cAct') + '</th>' +
      '<th>' + t('payMethod') + '</th><th class="r">' + t('cAmt') + ' (LAK)</th><th>' + t('cStatus') + '</th>' +
      (erCol ? '<th>' + t('cBy') + '</th><th style="padding-right:16px">' + t('erAct') + '</th>' : '<th style="padding-right:16px">' + t('cBy') + '</th>') +
      '</tr></thead><tbody>' + drafts + hist + '</tbody></table>' + hpg.bar;   // 08/11: no status legend under the table
    return '<div class="card" id="rv-hist"><div class="h"><h3>' + t('auditTrail') + '</h3><span class="hs">' + t('auditNote') + '</span></div>' +
      '<div class="c" style="padding:12px 0 0"><div style="padding:0 16px 10px">' + rvDbNote('แท็บ Capital: 1 แถว = 1 คำขอ = rcms_wf_capital · pill = rcms_wf_capital.status (PENDING รอ Checker / APPROVED รอ Approver / COMPLETED / RETURNED / REJECTED) · ระหว่างที่ทรัพย์สินยังอยู่ระหว่างประเมิน pill จะแสดง rcms_wf_capital_detail.status แทน (APPRAISAL_PENDING, ถ้ามีหลายรายการแสดง n/m) ส่วนคำขอเองยังเป็น PENDING · รายการย่อยในคำขอ (เงินสด/ทรัพย์สินแต่ละชิ้น) = rcms_wf_capital_detail.status (PENDING / APPRAISAL_PENDING / APPRAISAL_COMPLETED / APPROVED / RETURNED / COMPLETED / REJECTED) · แท็บ Approval History = rcms_wf_log · ยอดที่อนุมัติแล้วบันทึกที่ rcms_ms_capital_detail (ไม่มี status)') + '</div>' + tabs + body + '</div></div>';
  };
  /* 21/12 DEC-380 (11:21): Document Tracking (ໃບຕິດຕາມເອກະສານ) = outline button with a download icon in the Capital Details header, next to Declare / Request certificate (Owner only).
     11:46: shown ONLY while the capital is paid 100% (every tranche paid in full); not before, and it goes away again when a capital increase adds an unpaid tranche.
     It downloads the tracking slip of the latest submitted request. */
  window.__rcmsRv.docTrackBtn = function (e) {
    if (S.role !== 'owner' || !e) return '';
    var trs = window.__rcmsRv.tr ? window.__rcmsRv.tr.calc(e) : [];
    var full = e.cap > 0 && e.paid >= e.cap && trs.every(function (r) { return r.paid >= r.cap; });
    if (!full) return '';
    var rows = rvPayRows(e);
    if (!rows.length) return '';
    var last = rvSortBy(rows, function (r) { return [parseD(r.h.d), r.idx]; })[0];
    return '<button class="btn ghost" data-doctrack="' + e.id + '|' + last.idx + '" data-soon="' + t('erPrint') + '">' + luSvg('download') + t('erPrint') + '</button>';
  };
  // "Approval History" tab: the action events of e.hist (no System rows), newest first like the Capital tab.
  // 09/11: return / reject events read "Returned for revision by <role>" / "Rejected by <role>" (render only; the stored h.a text keeps its prefix).
  // Who acted = h.rvBy ('checker' | 'approver' | 'appraiser'), set where the event is pushed; events without it (seeds) default to the Checker.
  Object.assign(D.en, { hlRetChecker: 'Returned for revision by Checker', hlRetApprover: 'Returned for revision by Approver', hlRetAppraiser: 'Returned for revision by Appraiser',
    hlRejChecker: 'Rejected by Checker', hlRejApprover: 'Rejected by Approver', hlRejAppraiser: 'Rejected by Checker' });
  Object.assign(D.lo, { hlRetChecker: 'ສົ່ງກັບໃຫ້ແກ້ໄຂໂດຍ Checker', hlRetApprover: 'ສົ່ງກັບໃຫ້ແກ້ໄຂໂດຍ Approver', hlRetAppraiser: 'ສົ່ງກັບໃຫ້ແກ້ໄຂໂດຍ ຜູ້ປະເມີນ',
    hlRejChecker: 'ປະຕິເສດໂດຍ Checker', hlRejApprover: 'ປະຕິເສດໂດຍ Approver', hlRejAppraiser: 'ປະຕິເສດໂດຍ Checker' });
  Object.assign(D.en, { hlCertReq: 'Certificate requested', hlCertFee: 'Fee paid' });   // DEC-329
  Object.assign(D.lo, { hlCertReq: 'ຂໍໃບຢັ້ງຢືນທຶນ', hlCertFee: 'ຊຳລະຄ່າທຳນຽມແລ້ວ' });
  function rvStageOfBy(stage) { return stage === 'approve' ? 'approver' : stage === 'appraisal' ? 'appraiser' : 'checker'; }
  function rvLogAct(h, ret) {
    var by = h.rvBy === 'approver' || h.rvBy === 'appraiser' ? h.rvBy : 'checker';
    var txt = t((ret ? 'hlRet' : 'hlRej') + by.charAt(0).toUpperCase() + by.slice(1));
    return txt;   // 09/11 (DEC-059): the reason is not shown in the History tab, only inside the View page
  }
  function rvHistLog(e, ownerSide) {   // ownerSide: DEC-139 staff-only reject-request rows stay out of the Owner's log (moic-1611)
    var hide = ownerSide ? [t('mxHistRejReq'), t('mxHistRejCancel'), D.en.mxHistRejReq, D.lo.mxHistRejReq, D.en.mxHistRejCancel, D.lo.mxHistRejCancel] : [];
    var nh = (e.hist || []).length;   // DEC-329 (01/12): certificate requests (e.certLog, not e.hist) join the log, newest first with the hist events
    var ev = rvSortBy((e.hist || []).map(function (h, i) { return { h: h, i: i }; }).filter(function (o) { return o.h && o.h.u !== 'System'; })
      .concat((e.certLog || []).map(function (c, i) { return { h: { d: c.d, u: c.u, certLog: c }, i: nh + i }; })),
      function (o) { return [parseD(o.h.d), o.i]; }).map(function (o) { return o.h; });
    var pg = paginate('histlog', ev, e.id);
    var rows = ev.length ? pg.items.map(function (h) {
      if (h.certLog) {   // DEC-329: shown to every role (no internal note, so Owner sees the same row)
        var c = h.certLog;
        return '<tr><td style="padding-left:16px" class="num">' + c.d + '</td><td>' + t('hlCertReq') + '<div style="font-size:10px;color:var(--muted);margin-top:2px" class="num">' + esc(c.no) + '</div></td>' +
          '<td style="white-space:nowrap"><span class="pill p-ok">' + t('hlCertFee') + '</span></td><td>' + esc(c.u) + '</td><td style="padding-right:16px" class="num">' + esc(c.inv) + ' · ' + fmt(c.amt) + ' LAK</td></tr>';
      }
      var k = h.rvk ? h.rvk : rvIsReturn(h) ? ['hlReturned', 'p-warn'] : rvIsRej(h) ? ['hlRejected', 'p-bad'] : rvIsVerified(h) ? ['hlVerified', 'p-rev']
        : rvIsSigned(h) ? ['hlSigned', 'p-ok'] : (rvIsCapHist(h) || h.st === 'pending') ? ['hlSubmitted', 'p-pend'] : null;
      return '<tr><td style="padding-left:16px" class="num">' + h.d + '</td><td>' + ((rvIsReturn(h) || rvIsRej(h)) && !h.rvk ? rvLogAct(h, rvIsReturn(h)) : rvEll(L(h.a), 1)) + '</td>' +
        '<td style="white-space:nowrap">' + (k ? '<span class="pill ' + k[1] + '">' + t(k[0]) + '</span>' : '') + '</td><td>' + esc(h.u) + '</td><td style="padding-right:16px">' + (S.role !== 'owner' && h.internal ? rvEll(h.internal) : '-') + '</td></tr>';
    }).filter(function (row) { return !hide.some(function (x) { return row.indexOf(x) >= 0; }); }).join('') : '<tr><td colspan="5" style="padding:24px;text-align:center;color:var(--muted)">' + t('noHistory') + '</td></tr>';
    return '<table class="rv-logtbl"><thead><tr><th style="padding-left:16px">' + t('cDate') + '</th><th>' + t('cAct') + '</th><th>' + t('cStatus') + '</th><th>' + t('hlBy') + '</th><th style="padding-right:16px">' + t('hlNote') + '</th></tr></thead><tbody>' + rows + '</tbody></table>' + pg.bar;
  }
  /* =================== R2/R4: Payment request View page (one template for every role and status) ===================
     Every Payment-tab row opens this page (S.tx = {ent, idx, back}). It is built from a normalised request (rvReqOf) that merges the open task
     (pending / approved), the stored returned submission (e.rvRet) or the hist row (+ pays synthesised like taskPays for seeds).
     The Edit button is shown only for the enterprise's current RETURNED request and only to the Owner / Maker (R3); it opens the edit form. */
  Object.assign(D.en, { rvReqView: 'Payment request', rvPayType: 'Payment type', rvSubmittedOn: 'Submitted on', rvViewRejTitle: 'Request rejected', rvViewRejClosed: 'This request is closed.' });
  Object.assign(D.lo, { rvReqView: 'ຄຳຂໍຊຳລະທຶນ', rvPayType: 'ປະເພດການຊຳລະ', rvSubmittedOn: 'ວັນທີຍື່ນ', rvViewRejTitle: 'ຄຳຂໍຖືກປະຕິເສດ', rvViewRejClosed: 'ຄຳຂໍນີ້ຖືກປິດແລ້ວ.' });
  LU.squarePen = '<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"/>';
  // idx (into e.hist) of the payment row that is the enterprise's current RETURNED request, else -1
  function rvCurRetIdx(e) {
    if (!e || !e.rvRet) return -1;
    var rows = rvPayRows(e), k;
    // 20/11 D3: a request returned while another request of the enterprise is still open (Approver bundle Return, DEC-232: the other one stays Checker-passed)
    // is still the current returned request: its own row by ref (before: -1 as soon as anything was pending, so no Returned list row / banner button / Edit path)
    if (e.rvRet.ref && !S.tasks.some(function (x) { return x.ref === e.rvRet.ref; })) for (k = rows.length - 1; k >= 0; k--) if (rows[k].st === 'returned' && rows[k].ref === e.rvRet.ref) return rows[k].idx;
    if (pendingOf(e.id)) return -1;
    var last = rows[rows.length - 1];
    return last && last.st === 'returned' ? last.idx : -1;
  }
  function rvReqOf(e, row) {
    var h = row.h, tk = null, cur = rvCurRetIdx(e) === row.idx ? e.rvRet : null;
    if (row.st === 'pending' || row.st === 'approved') {
      var ts = S.tasks.filter(function (x) { return x.ent.id === e.id; });
      tk = ts.filter(function (x) { return row.ref && x.ref === row.ref; })[0] || ts.filter(function (x) { return x.amt === h.v; })[0] || ts[0] || null;
    }
    var pays = tk ? taskPays(tk) : cur && cur.pays ? cur.pays : h.pays;
    if (!pays) {
      var nf = h.f && h.f !== '-' ? Number(h.f) || 0 : 0, pool = h.m === 'asset' ? ['valuation-report.pdf', 'asset-photos.pdf', 'site-inspection.jpg'] : ['bank-slip.pdf', 'confirmation-letter.pdf', 'deposit-receipt.jpg'];
      var files = pool.slice(0, Math.min(nf, pool.length)).map(function (n, i) { return { k: 'doc' + i, lbl: n, name: n, size: fileSizeMock(n) }; });
      pays = taskPays({ ent: e, mode: h.m, amt: h.v, files: files });
    }
    var counter = tk ? tk.ch === 'counter' : cur ? cur.ch === 'counter' : h.ch === 'chCounter';
    return { ref: row.ref || (tk && tk.ref) || (cur && cur.ref) || '', pays: pays, amt: h.v, date: h.d, by: h.u, st: row.st, pt: row.pt, counter: counter, cur: cur, row: row };
  }
  // vTxDetail (the request View page) is ONE definition in screens/request-view.js (23/11 stage B4); it reads rvReqOf through window.__rcmsRv.reqOf.
  // Seed data (seedEnts / seedInv / seedTasks / seedReturned / seedApproved) is defined once in data/seed.js; these private helpers are what it reads.
  window.__rcmsRv.seedKit = { capRef: rvCapRef, num: rvNum, isCapHist: rvIsCapHist, isReturn: rvIsReturn, isVerified: rvIsVerified, isSigned: rvIsSigned };

  /* =================== R1: Return / Reject / Edit & resubmit =================== */
  function rvStageName(r) { return rvPendOnlyFor(r) ? t('rvPendOnly') : (r.stage === 'approve' ? t('stageApprover') : r.stage === 'appraisal' ? t('stageAppraisal') : t('stageChecker')).split(' (')[0]; }
  function rvRetFill(k, r) {   // {ref} {stage} {date} {name} of a returned request (not core/helpers rvFill)
    var o = t(k).replace('{ref}', '<span class="num">' + esc(r.ref || '') + '</span>').replace('{stage}', rvStageName(r)).replace('{date}', '<span class="num">' + esc(r.at || '') + '</span>')
      .replace('{name}', esc(r.by || ''));
    return o;
  }
  // Reason lines shared by the owner / Maker banner and the edit-page block. The internal note is staff-only.
  function rvReasonLines(r) {
    var sub = function (x) { return '<div class="rv-bsub">' + x + '</div>'; };
    return sub('<b>' + t('rvReason') + '</b>' + esc(L(r.reason) || '')) +
      (S.role !== 'owner' && r.internal ? '<div class="rv-bmut">' + t('rvIntNote') + esc(r.internal) + '</div>' : '');
  }
  function rvStatusBanner(e) { var fb = window.__rcmsRv.sbfRejBanner ? window.__rcmsRv.sbfRejBanner(e) : ''; return fb || rvStatusBanner0(e); }   // 21/12 DEC-388: a fee-rejected return shows the fee banner (reason, no action) instead of the plain returned banner   // 21/12 DEC-385: + rejected submission fee slip
  function rvStatusBanner0(e) {
    var r = e.rvRet, j = e.rvRej;
    // 08/12: no Fix on any role's banner; every role that opens the enterprise page gets "View returned item" on the returned-request banner, which opens the Payment request page (Edit there, with the claim, for Owner / Maker)
    var fr = !r && !j && S.role === 'maker' ? rvFirmRet(e) : null;   // 23/11 DEC-252: asset returned by the valuation firm -> banner with the firm's reason (Maker only; other roles see it on the asset item of the request)
    if (fr) {
      return '<div class="rv-banner warn" data-rvstate="assetret"><span class="ni">' + luSvg('triangleAlert') + '</span><div class="nt"><b class="rv-bh1">' + t('cfAssetRetBanner') + '</b>' +
        '<div class="rv-bsub"><b>' + t('rvReason') + '</b>' + esc(L(fr.pay.ret.reason) || '') + '</div><div class="rv-bmeta">' + esc(fr.pay.ret.by || '') + ' · <span class="num">' + esc(fr.pay.ret.at || '') + '</span></div></div>' +
        '<div class="acts"><button class="btn ghost" data-rvgoasset="' + e.id + '|' + esc(fr.tk.ref) + '">' + t('rvViewRet') + '</button></div></div>';   // 04/12: no Fix on the enterprise page (it skipped the claim); View returned item -> the View page, Edit there (claim bar)
    }
    if (r) {
      return '<div class="rv-banner warn" data-rvstate="returned"><span class="ni">' + luSvg('triangleAlert') + '</span><div class="nt"><b class="rv-bh1">' +
        t('rvRetHead').replace('{ref}', '<span class="num">' + esc(r.ref) + '</span>').replace('{stage}', rvStageName(r) + (S.role !== 'owner' && r.by ? ' - ' + esc(r.by) : '')).replace('{date}', '<span class="num">' + esc(r.at) + '</span>') +
        '</b>' + rvReasonLines(r) + '</div>' +
        (rvCurRetIdx(e) >= 0 ? '<div class="acts">' + /* 04/12: no Fix here (it opened the edit form without the claim); 08/12: View returned item for every role */ '<button class="btn ghost" data-rvgoret="' + e.id + '">' + t('rvViewRet') + '</button></div>' : '') + '</div>';
    }
    if (j) {
      return '<div class="rv-banner" data-rvstate="rejected"><span class="ni">' + luSvg('triangleAlert') + '</span><div class="nt"><b class="rv-bh1">' +
        t('rvRejHead').replace('{ref}', '<span class="num">' + esc(j.ref) + '</span>').replace('{date}', '<span class="num">' + esc(j.at) + '</span>') + '</b>' +
        rvReasonLines(j) + '<div class="rv-bsub">' + t('rvRejClosed') + '</div></div></div>';
    }
    return '';
  }
  // Pinned comment on the edit page: right under the page title, above the enterprise card.
  function rvResubBlock(e) {
    var r = e.rvRet; if (!r) return '';
    return '<div class="rv-banner warn rv-resub" data-rvstate="resub"><span class="ni">' + luSvg('triangleAlert') + '</span><div class="nt"><b class="rv-bh1">' + t(r.sbfInv ? 'sbfRetTitle' : 'rvRetTitle') + '</b>' +   // 21/12 DEC-388: the edit page of a fee-returned request names the fee
      '<div class="rv-bmeta">' + rvRetFill('rvRetMeta', r) + (Number(r.round) > 1 ? ' <span class="rv-chip">' + t('rvRound').replace('{n}', r.round) + '</span>' : '') + '</div>' +
      '<div class="rv-bsub"><b>' + t('rvReason') + '</b>' + esc(L(r.reason) || '') + '</div>' +
      (S.role !== 'owner' && r.internal ? '<div class="rv-bmut">' + t('rvIntNote') + esc(r.internal) + '</div>' : '') + '</div></div>';
  }
  function rvResubForm(e) {
    var r = e.rvRet || {}, pays = JSON.parse(JSON.stringify(r.pays || [])).map(function (p) { p.open = true; p.touched = false; p.err = ''; return p; });
    return { payMode: r.split && e.paid === 0 ? 'partial' : 'full', pays: pays, err: '', rvResub: true };
  }
  window.__rcmsRv.resubForm = rvResubForm;
  window.__rcmsRv.payRows = rvPayRows;
  function rvOpenResub(id, from) {   // from = {ent, idx, back} when opened from the View page (Cancel returns there)
    var e = rvEntOf(id); if (!e || !e.rvRet) return false;
    S.sel = e.id; S.entOpen = false; S.form = rvResubForm(e); if (from) S.form.rvFromView = from; go('declare'); return true;
  }
  // Open the View page of the enterprise's current returned request. Returns false when no such row exists.
  function rvOpenRetView(e) {
    var i = rvCurRetIdx(e); if (i < 0) return false;
    S.sel = e.id; S.tx = { ent: e.id, idx: i, back: S.view }; go('tx'); return true;
  }
  // Maker 'rework' list: a case stays while its request is returned (e.rvRet) or its latest payment row is still "returned" (seed
  // cases without a stored submission). A resubmitted + later approved case drops out because its newest row is no longer returned.
  // 23/11 DEC-252: an asset returned by its valuation firm (task in the appraisal stage, pay.ret = {reason, by: firm, at}); the Maker fixes it through the partial edit (data-cfpedit, shared/capital-flow.js)
  function rvFirmRet(e) {
    var tk = S.tasks.filter(function (x) { return x.ent === e && x.stage === 'appraisal' && (x.pays || []).some(function (p) { return p.ret; }); })[0];
    return tk ? { tk: tk, pay: tk.pays.filter(function (p) { return p.ret; })[0] } : null;
  }
  X.firmRet = rvFirmRet;
  X.curRetIdx = rvCurRetIdx;   // 25/11: the Maker Returned table opens the View page of this row (screens/maker-dashboard.js)
  makerReturned = function () {   // replaces base makerReturned (upstream); read by vMakerDash (screens/maker-dashboard.js), the Maker sidebar count and bind
    return S.ents.filter(function (e) {
      if (e.status === 'COMPLETED') return false;
      if (rvFirmRet(e)) return true;   // 23/11 DEC-252: a valuation-firm Return of an asset also lists the enterprise
      if (e.rvRet && rvCurRetIdx(e) >= 0) return true;   // 20/11 D3: also while another request of the enterprise is open
      if (pendingOf(e.id)) return false;
      if (e.rvRet) return true;
      var rows = rvPayRows(e);
      return rows.length > 0 && rows[rows.length - 1].st === 'returned' && (e.hist || []).some(function (h) { return h.st === 'returned'; });
    });
  };


  /* =================== S1/S6: payment blocks =================== */
  /* 10/11 customer sheet (Doc_Type / เอกสารยืนยัน): the key k = the sheet's param_code. cash depends on the capital source p.src ('dom' default | 'for').
     Old seed keys (doc0, deedCopy, ...) are remapped on the fly by rvDocMigrate (called from rvDocOpts), so every screen that seeds files keeps a valid slot. machine: not in the sheet, list unchanged. */
  var RV_KEYMAP = {
    cash: { doc0: 'BANK_STATEMENT', cashStmt: 'BANK_STATEMENT', other: 'OTHER' },
    labour: { labAgree: 'PARTNERSHIP_AGREEMENT', labId: 'OTHER', labCv: 'OTHER', other: 'OTHER' },
    car: { vehReg: 'VEHICLE_REGISTRATION', assetPhoto: 'OTHER', other: 'OTHER' },
    building: { deedCopy: 'TITLE_DEED', saleAgree: 'OWNERSHIP_TRANSFER', bldOwn: 'OWNERSHIP_TRANSFER', assetPhoto: 'OTHER', other: 'OTHER' },
    land: { deedCopy: 'TITLE_DEED', saleAgree: 'OWNERSHIP_TRANSFER', assetPhoto: 'OTHER', other: 'OTHER' }
  };
  // 11/11 DEC-089: asset appraiser = 'moic' (MOIC Checker reviews the declared value) | 'in' | 'out'; undefined counts as 'moic'
  function rvFirmType(p) { return p && (p.firmType === 'in' || p.firmType === 'out') ? p.firmType : 'moic'; }
  function rvDocGroup(p) { return p.type === 'cash' ? 'cash' : p.type === 'labour' ? 'labour' : (p.cat === 'car' || p.cat === 'building' || p.cat === 'machine') ? p.cat : 'land'; }
  function rvDocMigrate(p) {
    var m = RV_KEYMAP[rvDocGroup(p)];
    if (!m || !p.files) return;
    p.files.forEach(function (f) { if (m[f.k]) { f.k = m[f.k]; delete f.lbl; } });
  }
  function rvDocOpts(p) {
    var R = function (k, key) { return { k: k, lbl: t(key), req: 1 }; }, O = function (k, key) { return { k: k, lbl: t(key), req: 0 }; };
    rvDocMigrate(p);
    var other = O('OTHER', 'docOther');
    if (p.type === 'cash') return p.src === 'for'
      ? [R('BANK_STATEMENT', 'dkBankStmt'), R('BOL_CAPITAL_IMPORT_CONFIRMATION', 'dkBolImport'), R('BOL_LETTER', 'dkBolLetter'), other]
      : [R('BANK_STATEMENT', 'dkBankStmt'), other];
    if (p.type === 'labour') return [R('PARTNERSHIP_AGREEMENT', 'dkPartnership'), other];
    if (p.cat === 'car') return [R('VEHICLE_REGISTRATION', 'docVehReg'), R('OWNERSHIP_TRANSFER', 'dkTransferVeh'), O('VALUATION_REPORT', 'dkValuation'), O('ENCUMBRANCE_FREE_CERTIFICATE', 'dkEncumb'), other];
    if (p.cat === 'other') return [R('OTHER', 'docOther')];   // 24/11 DEC-264: Other asset = free documents (any file, several) for the Checker, no type-specific boxes
    if (p.cat === 'machine') return [R('receiptCopy', 'docReceiptCopy'), O('licenceCopy', 'docLicenceCopy'), O('assetPhoto', 'docAssetPhoto'), O('other', 'docOther')];
    if (p.cat === 'building') return [R('OWNERSHIP_TRANSFER', 'dkTransfer'), O('VALUATION_REPORT', 'dkValuation'), O('TITLE_DEED', 'dkTitleSite'), O('CONSTRUCTION_PERMIT', 'dkPermit'), other];
    return [R('TITLE_DEED', 'dkTitleDeed'), O('CADASTRAL_MAP', 'dkCadastral'), R('OWNERSHIP_TRANSFER', 'dkTransfer'), O('ENCUMBRANCE_FREE_CERTIFICATE', 'dkMortgageFree'), other];   // land
  }
  window.__rcmsRv.docOpts = rvDocOpts;   // used by autofill.js
  var RV_MOCK = { cashStmt: 'bank-statement.pdf', deedCopy: 'title-deed-copy.pdf', saleAgree: 'sale-agreement.pdf', bldOwn: 'building-ownership.pdf',
    vehReg: 'vehicle-registration.pdf', receiptCopy: 'receipt-copy.pdf', licenceCopy: 'licence-copy.pdf', other: 'other-document.pdf',
    BANK_STATEMENT: 'bank-transfer-statement.pdf', BOL_CAPITAL_IMPORT_CONFIRMATION: 'bol-capital-import-confirmation.pdf', BOL_LETTER: 'bol-letter.pdf', OTHER: 'other-document.pdf',
    VEHICLE_REGISTRATION: 'vehicle-registration.pdf', OWNERSHIP_TRANSFER: 'ownership-transfer.pdf', VALUATION_REPORT: 'valuation-report.pdf',
    ENCUMBRANCE_FREE_CERTIFICATE: 'encumbrance-free-certificate.pdf', TITLE_DEED: 'title-deed-copy.pdf', CONSTRUCTION_PERMIT: 'construction-permit.pdf',
    CADASTRAL_MAP: 'cadastral-map.pdf', PARTNERSHIP_AGREEMENT: 'partnership-agreement.pdf',
    assetPhoto: 'asset-photos.jpg' };   // 16/11: upstream #28 dropped assetPhoto from payDocMock (machine list still uses it)
  // 16/11: upstream #28 renamed its mock files; the screens still show bank-slip.pdf / labour-contribution-agreement.pdf with their old sizes
  FILE_SIZES['bank-slip.pdf'] = FILE_SIZES['bank-slip.pdf'] || '312 KB';
  FILE_SIZES['labour-contribution-agreement.pdf'] = FILE_SIZES['labour-contribution-agreement.pdf'] || '860 KB';
  function rvSuffix(base, files, k) {
    var c = files.filter(function (x) { return x.k === k; }).length;
    return c ? base.replace(/(\.[^.]+)$/, '-' + (c + 1) + '$1') : base;
  }
  function rvMockName(p, k) { return rvSuffix(RV_MOCK[k] || payDocMock(p, k), p.files, k); }
  // Shared document slots in the Declare look (.uplist / .upslot / .upchip, same markup as declare-form.js upList).
  // rows: [{ lbl, req (undefined = no marker), files:[{f, rm (attr string, '' = read-only)}], max, btn (html, '' = none), icon, extra (html) }]
  function rvChip(f, rm, icon) {
    return '<span class="upchip" data-file="' + esc(f.name) + '" title="' + esc(f.name) + '" style="cursor:pointer">' + luSvg(icon || 'circleCheck') +
      '<span class="nm">' + esc(f.name) + '</span><small>' + esc(f.size || fileSizeMock(f.name)) + '</small>' +
      (rm ? '<span class="frm" ' + rm + ' title="' + esc(t('cancel')) + '">✕</span>' : '') + '</span>';
  }
  function rvSlots(rows) {
    return '<div class="uplist">' + rows.map(function (r) {
      var n = r.files.length, chips = r.files.map(function (x) { return rvChip(x.f, x.rm, r.icon); }).join('');
      return '<div class="upslot"' + (r.attr ? ' ' + r.attr : '') + '><div class="uphead"><span class="uplbl">' + r.lbl +
        (r.req === undefined ? '' : r.req ? ' *' : ' <span class="upopt">' + t('suOptional') + '</span>') + '</span>' +
        '<span class="upcnt num">' + n + '/' + r.max + '</span>' + (r.btn || '') + '</div>' +
        (n ? '<div class="upfiles">' + chips + '</div>' : (r.empty ? '<div class="upfiles"><span style="color:var(--muted);font-size:11.5px">—</span></div>' : '')) +
        (r.extra || '') + '</div>';
    }).join('') + '</div>';
  }
  // S1: one .upslot per document type (Declare look): label, n/max counter, Attach button, attached files as chips.
  var RV_MAXF = 5;
  window.__rcmsRv.maxFiles = RV_MAXF;
  window.__rcmsRv.docRows = rvDocRows; window.__rcmsRv.suffix = rvSuffix; window.__rcmsRv.stripFade = function () { rvStripFade(); };   // 10/11: used by zzzzz-docs-2026-11-10.js (petition form row)
  function rvDocRows(opts, allFiles, dropVal, rmVal) {
    return rvSlots(opts.map(function (o) {
      var files = [];
      allFiles.forEach(function (f, idx) { if (f.k === o.k) files.push({ f: f, rm: rmVal(o.k, idx) }); });
      var n = files.length, full = n >= RV_MAXF;   // 10/11: up to 5 files per slot, 15 MB each (a full slot has no Attach button)
      return { lbl: o.lbl, req: o.req ? 1 : 0, files: files, max: RV_MAXF,
        btn: full ? '' : '<button type="button" class="upbtn" ' + dropVal(o.k) + '>' + luSvg('upload') + t('upAttach') + '</button>',
        extra: full ? '<div class="hint" data-rvstate="limit-reached">' + t('rvLimitReached').replace('{n}', n).replace('{max}', RV_MAXF) + '</div>' : '' };
    }));
  }
  // Valuation firm: supporting documents of the "Submit valuation result" form (same rows/cards as the Declare page).
  function rvValDocOpts() {
    return [{ k: 'valReport', lbl: L(MASTER.doctype[3]), req: 1 }];   // 06/11: one required "Valuation report" row
  }
  function rvValMock(k) {
    var j = S.valjobs[S.valI];
    return rvSuffix(valDocMocks(j ? j.id : 'VAL')[k] || 'document.pdf', S.valForm.files, k);
  }
  /* ---- Valuer: the documents the Owner declared for this asset, grouped by document type, as thumbnail tiles ----
     Source: the declared asset pay block (open task, then the stored returned submission, then hist rows) when it carries files of this
     asset category's doc types; otherwise a mock that mirrors the owner form (several files per type, incl. 'other'). */
  function rvValDeclDocs(ent, col) {
    ent = ent || { id: '', hist: [] };
    var pp = { type: 'asset', cat: col.type }, opts = rvDocOpts(pp), keys = opts.map(function (o) { return o.k; });
    var blocks = [];
    S.tasks.forEach(function (x) { if (x.ent.id === ent.id && x.pays) blocks = blocks.concat(x.pays); });
    if (ent.rvRet && ent.rvRet.pays) blocks = blocks.concat(ent.rvRet.pays);
    (ent.hist || []).forEach(function (h) { if (h && h.pays) blocks = blocks.concat(h.pays); });
    var files = [];
    blocks.forEach(function (p) {
      rvDocMigrate(p);
      if (p.type === 'asset' && p.cat === col.type && files.length === 0) (p.files || []).forEach(function (f) { if (keys.indexOf(f.k) >= 0) files.push(f); });
    });
    if (!files.length) {   // mock mirroring the owner form
      var car = col.type === 'car', reqFirst = true;
      opts.forEach(function (o) {
        var base = (RV_MOCK[o.k] || payDocMock(pp, o.k)).replace(/\.[^.]+$/, '');
        if (o.k === 'assetPhoto') (car ? ['front', 'side', 'rear', 'interior'] : ['1', '2', '3', '4']).forEach(function (v) { files.push({ k: o.k, name: 'asset-photo-' + v + '.jpg' }); });
        else if (o.k === 'other' || o.k === 'OTHER') files.push({ k: o.k, name: 'insurance-policy.pdf' });
        else if (o.req) (car ? ['front', 'back'] : ['p1', 'p2']).forEach(function (v) { files.push({ k: o.k, name: base + '-' + v + '.pdf' }); });
      });
    }
    var groups = opts.map(function (o) {
      return { lbl: o.lbl, req: o.req, files: files.filter(function (f) { return f.k === o.k; }) };
    }).filter(function (g) { return g.files.length; });
    return groups.length ? groups : [{ lbl: t('docOther'), files: [{ k: 'other', name: 'other-document.pdf' }] }];
  }
  // Read-only document slots (same look as the Declare page, no Attach button, no remove): [{lbl, req, files:[{name,size}], maxFiles?}]
  function rvThumbGroups(groups) {
    return rvSlots(groups.map(function (g) {
      return { lbl: g.lbl, req: g.req, icon: 'fileText', max: g.maxFiles || RV_MAXF, empty: !g.files.length,
        files: g.files.map(function (f) { return { f: f, rm: '' }; }) };
    }));
  }
  window.__rcmsRv.thumbGroups = rvThumbGroups;   // 09/11: used by review-2026-11-08-zz-value-label.js (read-only pay block documents)
  X.valDeclDocs = rvValDeclDocs;   // valuer job page (vValJobDetail, screens/valfirm-jobs.js)
  window.__rcmsRv.divEnd = rvDivEndAt;   // core/helpers.js (01/12: the local rvDivEnd copy is gone); used by screens/signup.js (sign-up documents)
  function rvStripFade() {
    Array.prototype.forEach.call(document.querySelectorAll('.rv-strip'), function (st) {
      var w = st.parentNode, upd = function () {
        var more = st.scrollWidth - st.clientWidth - st.scrollLeft > 2;
        w.classList[more ? 'add' : 'remove']('ovf');
      };
      st.onscroll = upd; upd();
    });
  }
  // payCardEdit / payErr / payCardView: one definition each in shared/declare-form.js (23/11 stage B2).
  /* S2b: ONE capital summary block on every capital page. rvCapParts(e) = progress bar + 4 cards; capSummary (owner mycap, maker detail)
     keeps the upstream header/actions/notes but uses the same parts; rvCapBlock(e) is the header-less block for declare + checker/approver task. */
  // 01/12: each capital tile also lists its Cash / Asset / Labour parts: Total = registered per type (eBRS, X.capBy), Confirmed = X.paidBy,
  // Outstanding = registered - confirmed per type, Under review = X.pendBy. Types with no registered capital are left out.
  // 01/12 DEC-331: the Cash line also lists Domestic / Foreign (X.cashSrc in declare-form.js; source of capital of each cash item)
  function rvTypeSplit(e) {
    var R = window.__rcmsRv, T = ['cash', 'asset', 'labour'];
    if (!R.capBy || !R.paidBy || !R.pendBy) return { total: '', confirmed: '', out: '', review: '' };
    var cb = R.capBy(e), pd = R.paidBy(e), pn = R.pendBy(e, cb), cs = R.cashSrc ? R.cashSrc(e) : null;
    var rows = function (f, src) { return '<div class="rv-tsplit">' + T.filter(function (k) { return cb[k] > 0; }).map(function (k) {
      var row = '<div><span>' + t('rvT_' + k) + '</span><b class="num">' + fmt(f(k)) + '</b></div>';
      if (k === 'cash' && src) row += '<div class="sub"><span>' + t('rvSrcDom') + '</span><b class="num">' + fmt(src.dom) + '</b></div>' +
        '<div class="sub"><span>' + t('rvSrcFor') + '</span><b class="num">' + fmt(src.fgn) + '</b></div>';
      return row; }).join('') + '</div>'; };
    return { total: rows(function (k) { return cb[k]; }, cs && cs.total), confirmed: rows(function (k) { return pd[k]; }, cs && cs.confirmed),
      out: rows(function (k) { return Math.max(0, cb[k] - pd[k] - pn[k]); }, cs && cs.out), review: rows(function (k) { return pn[k]; }, cs && cs.review) };
  }
  function tnMetric(tone, label, val, sub) {   // metric card whose value takes a --cdx-tn-* colour (css .rv-cap .sm.tn-*)
    return '<div class="sm' + (tone ? ' tn-' + tone : '') + '"><div class="k">' + label + '</div><div class="v"><span class="num">' + val + '</span></div>' + (sub ? '<div class="s">' + sub + '</div>' : '') + '</div>';
  }
  function rvCapParts(e, opt) {   // opt.noDue: drop the "· Due dd/mm/yyyy · N days left" part (Declare with a tranche picker, Owner Capital Details: the due dates live in the tranche cards)
    var remain = e.cap - e.paid, pct = Math.round(e.paid / e.cap * 100), days = daysLeft(e.due), over = days < 0 && remain > 0;
    var pendAmt = rvPendShown(e);   // DEC-031: Capital Under Review = in-flight items of all 4 stages (appraisal, checker, approve); validation keeps rvPendSum
    var outstanding = Math.max(0, e.cap - e.paid - pendAmt), sp = rvTypeSplit(e);   // 18/12 DEC-379 (was DEC-032 cap - paid): Outstanding = Total - Confirmed - Under review; a rejected request leaves Under review, so its amount is Outstanding again
    var dayCls = over ? 'over' : (days >= 0 && days <= 30 && remain > 0 ? 'soon' : '');
    var dayTxt = remain > 0 ? ' <span class="rv-days ' + dayCls + '">' + (over ? t('rvDaysOverN') : t('rvDaysLeftN')).replace('{n}', Math.abs(days)) + '</span>' : '';
    return {
      prog: { pct: pct, over: over, html: t('rvCapPaid') + ' <b class="num">' + fmt(e.paid) + '</b> / <span class="num">' + fmt(e.cap) + '</span> LAK' +
        (opt && opt.noDue ? '' : ' · <span class="rv-due-l">' + t('rvDue') + '</span> <b class="num rv-due">' + e.due + '</b>' + dayTxt) +
        '<span class="rv-dbtag rv-dbprog">% = paid_amount ÷ register_capital' + (opt && opt.noDue ? '' : ' · Due = rcms_ms_enterprise.due_date · days overdue = due_date − วันนี้') + '</span>' },
      metrics: tnMetric('', t('rvCapTotal'), fmt(e.cap), sp.total + rvDbTag('rcms_ms_enterprise.register_capital')) +   // 23/11 DEC-250: order Total, Confirmed, Outstanding, Under review; tones = --cdx-tn-* (same rules as capSummary)
        tnMetric('blue', t('rvApproved'), fmt(e.paid), sp.confirmed + rvDbTag('rcms_ms_enterprise.paid_amount (= Σ rcms_ms_capital_detail.paid_amount)')) +
        tnMetric(outstanding === 0 ? 'green' : 'amber', t('rvOutstanding'), fmt(outstanding), sp.out + rvDbTag('คำนวณ: register_capital − paid_amount − ยอด Under Review (ทุนทั้งหมด − ยืนยันแล้ว − อยู่ระหว่างพิจารณา) · DEC-379')) +
        tnMetric(pendAmt ? 'violet' : 'muted', t('rvAwaiting'), fmt(pendAmt),
          sp.review + rvDbTag('คำนวณ: Σ amount ของคำขอที่ rcms_wf_capital_detail.status ∈ PENDING | APPRAISAL_PENDING | APPRAISAL_COMPLETED | APPROVED (Asset ใช้ยอดประเมินหลังประเมินเสร็จ · ไม่นับ RETURNED / REJECTED / draft) · DEC-031')),
      segs: [{ k: 'confirmed', label: t('rvApproved'), amt: e.paid, color: window.__rcmsRv.nhColors.confirmed }, { k: 'out', label: t('rvOutstanding'), amt: Math.max(0, e.cap - e.paid), color: window.__rcmsRv.nhColors.rest }]   // bar as before (Confirmed + the rest of the capital); DEC-379 changes the Outstanding tile only
    };
  }
  function rvCapBlock(e, opt) {
    var c = rvCapParts(e, opt);
    return '<div class="sumcard rv-cap"><div class="sc-prog"><div class="sc-pl"><b class="num">' + c.prog.pct + '%</b><span>' + c.prog.html + '</span></div>' +
      window.__rcmsRv.segBar(c.segs) + '</div><div class="sc-metrics">' + c.metrics + '</div></div>';
  }
  // 08/11: Capital Details chip shows the RAW DB code (rcms_ms_enterprise.paid_status, V34 + V38), not the human label, plus an amber reviewer
  // callout next to it (arrow points at the chip) with the meaning of every code. Only this card; pill()/ST stay untouched elsewhere.
  var RV_PAID = [
    ['PENDING', 'ยังไม่จ่าย'], ['PARTIAL', 'จ่ายแล้วบางส่วน'], ['COMPLETED', 'จ่ายครบแล้ว'], ['OVERDUE', 'เกินเวลาชำระ'], ['INCREASE_PENDING', 'รอเพิ่มทุน']
  ];
  capSummary = function (e, acts, notes, opt) {
    var code = e.status;   // mockup status = DB code (V38: COMPLETED)
    var cls = (typeof ST !== 'undefined' && ST[e.status] && ST[e.status][1]) || 'p-idle';
    var meaning = ''; RV_PAID.forEach(function (x) { if (x[0] === code) meaning = x[1]; });
    var chip = '<span class="pill ' + cls + ' rv-db" title="' + esc('paid_status: ' + code + (meaning ? ' - ' + meaning : '')) + '">' + esc(stName(code)) + '</span>';
    var list = RV_PAID.map(function (x) { return (x[0] === code ? '<b class="rv-cur">' + x[0] + '</b>' : x[0]) + ' = ' + x[1]; }).join(' · ');
    var call = '<div class="dn-note rv-dbcall"><span class="dn-tag">DB 08/11</span><span class="dn-txt">แสดงค่า rcms_ms_enterprise.paid_status จาก DB ตรงๆ ไปก่อน · ภาษาคน: <b>' + esc(code) + '</b>' +
      (meaning ? ' = ' + meaning : '') + '<span class="rv-dbl">' + list + '</span></span></div>';
    // 23/11 DEC-250: the card is the cdx hero (X.nidHero in screens/owner-enterprise-list.js, called at render time): title row + 2-segment bar + 4 tiles of full numbers (no Next deadline tile: each tranche has its own due date in the tranche cards)
    var remain = e.cap - e.paid, review = rvPendShown(e), out = Math.max(0, remain - review), lak = ' <small>LAK</small>', sp = rvTypeSplit(e);
    var tag = function (txt) { return rvDbTag(txt); };
    var tiles = [
      { k: 'total', label: t('rvCapTotal'), v: fmt(e.cap) + lak, dbtag: sp.total + tag('rcms_ms_enterprise.register_capital') },
      { k: 'confirmed', label: t('rvApproved'), v: fmt(e.paid) + lak, tone: 'blue', dbtag: sp.confirmed + tag('rcms_ms_enterprise.paid_amount (= Σ rcms_ms_capital_detail.paid_amount)') },
      { k: 'out', label: t('rvOutstanding'), v: fmt(out) + lak, tone: out === 0 ? 'green' : 'amber', dbtag: sp.out + tag('คำนวณ: register_capital − paid_amount − ยอด Under Review (ทุนทั้งหมด − ยืนยันแล้ว − อยู่ระหว่างพิจารณา) · DEC-379') },
      { k: 'review', label: t('rvAwaiting'), v: fmt(review) + lak, tone: review > 0 ? 'violet' : 'muted',
        dbtag: sp.review + tag('คำนวณ: Σ amount ของคำขอที่ rcms_wf_capital_detail.status ∈ PENDING | APPRAISAL_PENDING | APPRAISAL_COMPLETED | APPROVED (Asset ใช้ยอดประเมินหลังประเมินเสร็จ · ไม่นับ RETURNED / REJECTED / draft) · DEC-031') },
    ];
    var segs = [{ k: 'confirmed', label: t('rvApproved'), amt: e.paid, color: window.__rcmsRv.nhColors.confirmed },
      { k: 'out', label: t('rvOutstanding'), amt: Math.max(0, remain), color: window.__rcmsRv.nhColors.rest }];   // bar as before (Confirmed + the rest of the capital); 18/12 DEC-379 changes the Outstanding tile only
    var noteHtml = (notes || []).filter(Boolean).map(function (n) {
      return '<div class="sc-note ' + n.tone + '"><span class="ni">' + luSvg(NOTE_ICON[n.tone] || 'triangleAlert') + '</span><div class="nt">' + n.text + '</div>' + (n.act ? '<div class="acts">' + n.act + '</div>' : '') + '</div>';
    }).join('');
    var head = '<div class="sc-top"><div class="sc-h"><h3>' + t('capDetails') + '</h3>' + chip + call + '</div>' + (acts ? '<div class="acts">' + acts + '</div>' : '') + '</div>';
    return window.__rcmsRv.nidHero({ cls: 'cdx-cap', head: head, label: t('pfPaidCap'), pct: e.cap ? Math.round(e.paid / e.cap * 100) : 0,
      sub: '<span class="num">' + fmt(e.paid) + '</span> / <span class="num">' + fmt(e.cap) + '</span> LAK', segs: segs, tiles: tiles, rawNotes: noteHtml });
  };

  /* =================== S2-S5: Declare page =================== */
  // Instalment rules (no typed instalment amount): the instalment amount is the sum of the payment blocks. Split mode (first-time payer
  // only) has a minimum of 30% of the capital, shown as information; the cap is always the outstanding amount. target prefills new blocks.
  // Amount of this enterprise's requests still awaiting approval. They do not lock further declarations but are already deducted from the room left.
  function rvPendSum(e) {
    return (S.tasks || []).filter(function (x) { return x.ent.id === e.id; }).reduce(function (a, x) { return a + x.amt; }, 0);
  }
  // DEC-031: the "Capital Under Review" card sums every in-flight item: stages appraisal (APPRAISAL_PENDING), checker (APPRAISAL_COMPLETED / PENDING) and approve (APPROVED).
  // Same total as rvPendSum (which also feeds the validation); kept as a separate display helper.
  function rvPendShown(e) {
    return (S.tasks || []).filter(function (x) { return x.ent.id === e.id; }).reduce(function (a, x) { return a + x.amt; }, 0);
  }
  // With a request pending there is no plan: any amount up to (capital - approved - pending) is fine (min 0 = no minimum), prefill = all of it.
  // 09/11 increase capital: an INCREASE_PENDING company (eBRS raised the capital) with nothing in flight may split again.
  // Split minimum = 30% of the latest increment when something was already paid, else 30% of the capital.
  function rvIncSplit(e, pendSum) { return e.status === 'INCREASE_PENDING' && !!(e.capChg && e.capChg.length) && pendSum === 0; }
  function rvCanPartial(e, pendSum) { return (e.paid === 0 && pendSum === 0) || rvIncSplit(e, pendSum); }
  function rvSplitMin(e) { var c = e.capChg && e.capChg[e.capChg.length - 1]; return (e.paid > 0 && c) ? Math.round((c.to - c.from) * 0.3) : Math.round(e.cap * 0.3); }
  function rvInst(e, f) {
    var T = window.__rcmsRv.tr, cx = T && T.ctx(e, f);   // 10/11 tranches (DEC-082/084): the rules come from TR.payRule (mock of the BE response) when the enterprise has more than one tranche
    if (cx) {
      var cu = f.payMode === 'custom', rl = cx.rule, sp = rl.mode === 'CHOOSE' && (f.payMode === 'partial' || cu), mn = rl.mode === 'BLOCKED' ? 0 : sp ? (cu ? 0 : rl.min) : rl.max;   // 03/12 DEC-353 Custom: no minimum (rule from the backend, to be confirmed)
      return { remain: rl.max, split: sp, min: mn, target: mn, pend: cx.pend, cx: cx };
    }
    var pendSum = rvPendSum(e), remain = e.cap - e.paid - pendSum;
    var split = rvCanPartial(e, pendSum) && (f.payMode === 'partial' || f.payMode === 'custom'), min = pendSum > 0 ? 0 : split ? (f.payMode === 'custom' ? 0 : rvSplitMin(e)) : remain;   // 03/12 DEC-353 Custom = split with no minimum   // 09/11 increase capital: was e.paid === 0 && pendSum === 0 / e.cap * 0.3
    return { remain: remain, split: split, min: min, target: pendSum > 0 ? remain : min, pend: pendSum };
  }
  window.__rcmsRv.inst = rvInst;   // 17/11: used by zzzzzzzzzzzzzzzzz-capital-by-type-2026-11-17.js (remain = outstanding / tranche max)
  payReplace = function (i, to) {     // copy of upstream; a swapped block is pre-filled from the instalment target
    var e = S.ents.filter(function (x) { return x.id === S.sel; })[0], pays = S.form.pays;
    pays[i] = payNew(to, Math.max(0, rvInst(e, S.form).target - payTotal(pays.filter(function (x, k) { return k !== i; }))));
    S.form.err = ''; S.modal = null; render();
  };
  // vDeclare (the declare form) is defined once in shared/declare-form.js (23/11 stage B2); the helpers it needs are exported at the end of this file.
  /* handlers: upload boxes (S1), remark (S6), submit with the over-amount confirmation (S5) */
  var _bind = bind;
  bind = function () {
    _bind();
    var all = function (sel) { return document.querySelectorAll(sel); };
    rvStripFade();
    if (!window.__rvFadeResize) { window.__rvFadeResize = 1; window.addEventListener('resize', rvStripFade); }
    all('[data-rvdrop]').forEach(function (el) {
      var parts = el.dataset.rvdrop.split('|'), p = S.form && S.form.pays[Number(parts[0])], k = parts[1];
      if (!p) return;
      var o = rvDocOpts(p).filter(function (x) { return x.k === k; })[0];
      if (!o) return;
      var push = function (name, size) {
        if (p.files.filter(function (x) { return x.k === o.k; }).length >= RV_MAXF) return;   // 10/11: 5 files per slot
        p.files.push({ k: o.k, lbl: o.lbl, name: name, size: size || fileSizeMock(name) });
      };
      var done = function () { p.touched = true; p.err = ''; render(); };
      el.onclick = function () { push(rvMockName(p, k)); done(); };
      el.ondragover = function (ev) { ev.preventDefault(); el.classList.add('drag'); };
      el.ondragleave = function () { el.classList.remove('drag'); };
      el.ondrop = function (ev) {
        ev.preventDefault(); el.classList.remove('drag');
        var dt = ev.dataTransfer && ev.dataTransfer.files;
        if (dt && dt.length) { for (var j = 0; j < dt.length; j++) push(dt[j].name, fileSize(dt[j].size)); } else push(rvMockName(p, k));
        done();
      };
    });
    all('[data-rvsrc]').forEach(function (r) {   // 10/11: capital source of a cash block; the document list follows it, files of a slot that disappears are dropped
      r.onchange = function () {
        var parts = r.dataset.rvsrc.split('|'), p = S.form && S.form.pays[Number(parts[0])];
        if (!p || (p.src || 'dom') === parts[1]) return;
        p.src = parts[1];
        var keys = rvDocOpts(p).map(function (o) { return o.k; });
        p.files = p.files.filter(function (f) { return keys.indexOf(f.k) >= 0; });
        p.err = ''; render();
      };
    });
    all('[data-rvrm]').forEach(function (b) {
      b.onclick = function (ev) {
        ev.stopPropagation();
        var parts = b.dataset.rvrm.split('|'), p = S.form.pays[Number(parts[0])], idx = Number(parts[2]);
        if (p && p.files[idx] && p.files[idx].k === parts[1]) p.files.splice(idx, 1);
        render();
      };
    });
    all('[data-rvvdrop]').forEach(function (el) {
      var k = el.dataset.rvvdrop, o = rvValDocOpts().filter(function (x) { return x.k === k; })[0];
      if (!o) return;
      var push = function (name, size) { S.valForm.files.push({ k: o.k, lbl: o.lbl, name: name, size: size || fileSizeMock(name) }); };
      var done = function () { if (S.valForm.docErr) S.valForm.docErr = valDocsErrMsg(S.valForm); render(); };
      el.onclick = function () { push(rvValMock(k)); done(); };
      el.ondragover = function (ev) { ev.preventDefault(); el.classList.add('drag'); };
      el.ondragleave = function () { el.classList.remove('drag'); };
      el.ondrop = function (ev) {
        ev.preventDefault(); el.classList.remove('drag');
        var dt = ev.dataTransfer && ev.dataTransfer.files;
        if (dt && dt.length) { for (var j = 0; j < dt.length; j++) push(dt[j].name, fileSize(dt[j].size)); } else push(rvValMock(k));
        done();
      };
    });
    all('[data-rvvrm]').forEach(function (b) {
      b.onclick = function (ev) {
        ev.stopPropagation();
        var parts = b.dataset.rvvrm.split('|'), idx = Number(parts[1]), fl = S.valForm.files;
        if (fl[idx] && fl[idx].k === parts[0]) fl.splice(idx, 1);
        if (S.valForm.docErr) S.valForm.docErr = valDocsErrMsg(S.valForm);
        render();
      };
    });
    all('[data-rvremark]').forEach(function (el) {
      el.oninput = function () {
        var p = S.form.pays[Number(el.dataset.rvremark)];
        p.lb = p.lb || {}; p.lb.remark = el.value; p.touched = true;   // no re-render: keeps focus
      };
    });
    all('[data-rvgoinv]').forEach(function (b) {
      b.onclick = function (ev) {
        ev.stopPropagation();
        var card = document.getElementById('rv-myinv'); if (!card) return;
        if (card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
        var rows = card.querySelectorAll('tr[data-rvpen="u"]');
        if (!rows.length) rows = card.querySelectorAll('tr[data-rvpen]');
        Array.prototype.forEach.call(rows, function (r) {
          r.classList.remove('rv-flash'); void r.offsetWidth; r.classList.add('rv-flash');
          setTimeout(function () { r.classList.remove('rv-flash'); }, 2200);
        });
      };
    });
    all('[data-paymode]').forEach(function (b) {
      b.onclick = function () {
        if (b.disabled) return;
        var e = S.ents.filter(function (x) { return x.id === S.sel; })[0], f = S.form;
        f.payMode = b.dataset.paymode; f.err = '';
        if (e && f.pays.length === 1 && f.pays[0].type !== 'asset') {   // plan toggle re-fits the only non-asset block
          var q = f.pays[0], tg = rvInst(e, f).target, v = tg > 0 ? fmt(tg) : '';
          if (q.type === 'cash') q.amt = v; else { q.lb = q.lb || {}; q.lb.value = v; }
          q.rvAdj = '';
        }
        render();
      };
    });
    // asset category change: drop files whose box no longer exists (chained after upstream's change handler)
    all('select[data-pf]').forEach(function (el) {
      var parts = el.dataset.pf.split('|'), p = S.form && S.form.pays[Number(parts[0])];
      if (!p || parts[1] !== 'cat') return;
      var prev = el.onchange;
      el.onchange = function (ev) {
        var had = p.files.slice();   // 16/11: upstream #28 now empties p.files on a category change; keep the files whose box still exists
        if (prev) prev.call(el, ev);   // upstream: resets vals, sets p.cat, re-renders
        var keys = rvDocOpts(p).map(function (o) { return o.k; });
        var kept = had.filter(function (f) { return keys.indexOf(f.k) >= 0; });
        if (kept.length !== p.files.length) { p.files = kept; render(); }
      };
    });
    // clamp on commit (cash only): chained after upstream's input/change handlers on the cash amount field
    all('[data-pf]').forEach(function (el) {
      var parts = el.dataset.pf.split('|'), pi = Number(parts[0]), path = parts[1];
      var p = S.form && S.form.pays[pi];
      if (!p || !(p.type === 'cash' && path === 'amt')) return;
      var prevIn = el.oninput, prevCh = el.onchange;
      // upstream's oninput re-renders on every keystroke; removing the focused input fires a change event on it, which must NOT clamp.
      // So: ignore change events caused by a re-render (flag set while typing, or the element already detached); clamp only on a real commit.
      el.oninput = function (ev) {
        p.rvAdj = ''; S.rvTyping = true;
        try { if (prevIn) return prevIn.call(el, ev); } finally { setTimeout(function () { S.rvTyping = false; }, 0); }
      };
      // upstream re-renders on every keystroke, so the focused input is always a fresh element and the browser never fires `change`:
      // commit from blur / Enter as well. The commit is idempotent (format + clamp), so change+blur firing together is harmless.
      var commit = function (ev) {
        if (S.rvTyping || !el.isConnected) return;
        if (prevCh) prevCh.call(el, ev);   // upstream: formats the value and stores it in p.amt / p.lb.value
        if (window.__rcmsRv.noClamp) return;   // 17/11 (zzzzzzzzzzzzzzzzzz-real-sync O2.11): no auto-adjust; Submit shows the real inline errors instead
        var e = S.ents.filter(function (x) { return x.id === S.sel; })[0], f = S.form;
        if (!e || !f) return;
        var ins = rvInst(e, f), cur = numOf(p.amt);
        var others = f.pays.reduce(function (a, x) { return x === p ? a : a + payAmt(x); }, 0);
        var upper = Math.max(0, ins.remain - others), val = cur, adj = '';
        if (val > upper) { val = upper; adj = 'max'; }
        else if (f.pays.length === 1 && val < ins.min) { val = ins.min; adj = ins.split ? 'min' : 'full'; }
        if (!adj) return;
        var out = val > 0 ? fmt(val) : '';
        p.amt = out;
        p.rvAdj = adj; p.rvAdjMax = upper; p.touched = true; render();
      };
      el.onchange = commit; el.onblur = commit;
      el.onkeydown = function (ev) { if (ev.key === 'Enter') commit(ev); };
    });
    all('[data-addpay]').forEach(function (b) {
      b.onclick = function () {
        var e = S.ents.filter(function (x) { return x.id === S.sel; })[0];
        // 25/11 DEC-300: each group has its own Add (data-addpay = cash | asset | labour | other); Other = an asset with cat 'other'
        var g = b.dataset.addpay, q = payNew(g === 'other' ? 'asset' : (g === 'asset' || g === 'labour' ? g : 'cash'), Math.max(0, rvInst(e, S.form).target - payTotal(S.form.pays)));
        if (g === 'other' && q.type === 'asset') { q.cat = 'other'; q.vals = { estimatedPrice: '' }; }   // Other starts empty like its input (browser check 25/11)
        S.form.pays.push(q); S.form.err = ''; render();
      };
    });
    all('[data-rvonceok]').forEach(function (b) {   // A2: 100% amount confirmed -> record as ONETIME
      b.onclick = function () {
        S.form.rvOnceOk = true; S.form.rvOnceAmt = S.modal.amt; S.modal = null; render();
        var sp3 = $('#submitDeclare'); if (sp3 && sp3.onclick) sp3.onclick();
      };
    });
    // R1: Edit & resubmit entry points (banner / button, history row, Maker rework list, owner enterprise list)
    all('[data-histtab]').forEach(function (b) {
      b.onclick = function (ev) { ev.stopPropagation(); S.histTab = b.dataset.histtab; render(); };
    });
    all('[data-rvgoasset]').forEach(function (b) {   // 04/12: asset returned by the valuation firm -> the View page of that request (Edit there, with the claim)
      b.onclick = function (ev) {
        ev.stopPropagation();
        var p = String(b.dataset.rvgoasset).split('|'), e = rvEntOf(p[0]); if (!e) return;
        var row = rvPayRows(e).filter(function (r) { var q = window.__rcmsRv.reqOf ? window.__rcmsRv.reqOf(e, r) : null; return (q && q.ref) === p[1] || r.ref === p[1]; })[0];
        if (row) { S.sel = e.id; S.tx = { ent: e.id, idx: row.idx, back: S.view }; go('tx'); }
      };
    });
    all('[data-rvgoret]').forEach(function (b) {   // 04/12: View returned item opens the View page of the returned request directly (was: scroll to its row in Capital & History)
      b.onclick = function (ev) { ev.stopPropagation(); var e = rvEntOf(b.dataset.rvgoret); if (e) rvOpenRetView(e); };
    });
    all('[data-rvfix]').forEach(function (b) {   // 23/11 DEC-251: Maker banner "Fix" -> the edit form of the returned request (Cancel there returns to its View page)
      b.onclick = function (ev) { ev.stopPropagation(); var e = rvEntOf(b.dataset.rvfix), i = e ? rvCurRetIdx(e) : -1; if (i >= 0) rvOpenResub(e.id, { ent: e.id, idx: i, back: S.view }); };
    });
    all('[data-rvedit]').forEach(function (b) {    // View page -> edit form (Cancel there returns here)
      b.onclick = function (ev) { ev.stopPropagation(); if (S.tx) rvOpenResub(b.dataset.rvedit, { ent: S.tx.ent, idx: S.tx.idx, back: S.tx.back }); };
    });
    all('[data-rvcancelview]').forEach(function (b) {
      b.onclick = function (ev) { ev.stopPropagation(); var from = S.form && S.form.rvFromView; S.form = null; if (from) { S.tx = from; go('tx'); } else go('dash'); };
    });
    // 23/11 DEC-252: Maker "Returned" rows open the enterprise page (banner with the reason + Fix); the row's Fix button opens the edit form (data-rvfix / data-cfpedit). Was: row click -> View page of the returned request.
    // 23/11 (Black): an Owner list row always opens Capital Details, also when a request is returned; the returned request is opened from its own "Revision Required" history row (one row per request; no banner on the Owner page, 10/11)
    // Return keeps the submission on the enterprise (before upstream splices the task out)
    all('[data-back]').forEach(function (b) {
      var prev = b.onclick;
      b.onclick = function (ev) {
        var x = S.tasks[S.taskI], ext = (S.backReasonExt || '').trim();
        if (x && ext) {
          var e0 = x.ent, pays0 = JSON.parse(JSON.stringify(taskPays(x)));
          pays0.forEach(function (p) { delete p.appraised; delete p.declared; delete p.ret; });   // 08/11 F3/F7; 09/11 no per-asset return flag leaks into a whole-request Return: the resubmission starts again from the declared values
          e0.rvRet = { ref: x.ref, pays: pays0, reason: { lo: ext, en: ext }, internal: (S.backReasonInt || '').trim(), by: who().n, sub: x.by, stage: x.stage,   // 23/11 DEC-251: sub = who submitted the request (task.by), shown in the Maker Returned table
            at: '04/08/2026', round: x.rvRound || 1, ch: x.ch, split: e0.paid === 0 && (x.rvDecl != null ? x.rvDecl : x.amt) < e0.cap, ptype: x.ptype };
          e0.rvRej = null;
        }
        var res = prev && prev.call(b, ev);
        if (x && ext && S.tasks.indexOf(x) < 0) { var lh = x.ent.hist[x.ent.hist.length - 1]; if (lh && lh.st === 'returned' && !lh.rvBy) lh.rvBy = rvStageOfBy(x.stage); }   // who returned it, for the Approval History tab
        if (x && ext && S.tasks.indexOf(x) < 0 && window.__rcmsRv.notify) window.__rcmsRv.notify('ret', x.ent, x.ref, ext);   // 08/11 F7
        if (x && S.tasks.indexOf(x) < 0) rvRestoreInsts(x.ent, { lo: 'ຖືກຕີກັບໃຫ້ແກ້ໄຂ 04/08/2026', en: 'Returned for correction on 04/08/2026' });   // ONETIME: bring the 2-instalment plan back
        return res;
      };
    });
    // Reject: open the modal, collect the reason, close the request
    all('[data-rvreject]').forEach(function (b) {
      b.onclick = function () { S.rvRejExt = ''; S.rvRejInt = ''; S.modal = { type: 'rvReject', err: '' }; render(); };
    });
    var rjE = $('#rvRejExtTxt'); if (rjE) rjE.oninput = function () { S.rvRejExt = rjE.value; };
    var rjI = $('#rvRejIntTxt'); if (rjI) rjI.oninput = function () { S.rvRejInt = rjI.value; };
    all('[data-rvrejok]').forEach(function (b) {
      b.onclick = function () {
        if (!(S.rvRejExt || '').trim()) { S.modal.err = t('errRequired'); return render(); }
        var x = S.tasks[S.taskI]; if (!x) { S.modal = null; return render(); }
        var e = x.ent, reason = S.rvRejExt.trim(), note = (S.rvRejInt || '').trim();
        if (!rvRestoreInsts(e, { lo: 'ຖືກປະຕິເສດ 04/08/2026', en: 'Rejected on 04/08/2026' }) && e.insts[1]) { e.insts[1].state = 'due'; e.insts[1].meta = { lo: 'ຖືກປະຕິເສດ 04/08/2026', en: 'Rejected on 04/08/2026' }; }
        e.hist.push({ d: '04/08/2026', a: { lo: 'ປະຕິເສດຄຳຂໍ - ' + reason, en: 'Request rejected - ' + reason }, m: '', v: 0, u: who().n, f: '-', ch: '', internal: note, st: 'rejected', rvBy: rvStageOfBy(x.stage), ref: x.ref });   // 20/11 D2: ref
        e.rvRet = null;
        e.rvRej = { ref: x.ref, reason: { lo: reason, en: reason }, internal: note, by: who().n, stage: x.stage, at: '04/08/2026' };
        S.tasks.splice(S.taskI, 1); S.rvRejExt = ''; S.rvRejInt = ''; S.modal = null;
        if (window.__rcmsRv.notify) window.__rcmsRv.notify('rej', e, x.ref, reason);   // 08/11 F7
        toast(t('rvRejDone'), t('rvRejDoneS')); go('dash');
      };
    });
    var sp = $('#submitDeclare');
    if (sp) sp.onclick = function () {
      var e = S.ents.filter(function (x) { return x.id === S.sel; })[0], f = S.form;
      if (f.sending) return;
      if (f.rvPartial && window.__rcmsRv.partSubmit) return window.__rcmsRv.partSubmit(e, f);   // 09/11: only the returned asset(s) go back to their firm (review-2026-11-08-z-capital-flow.js)
      if (window.__rcmsRv.preSubmit && window.__rcmsRv.preSubmit(e, f) === false) return;   // 08/11 F8: re-validate a draft against the current state
      if (!f.pays.length) { f.err = t('errNoPay'); return render(); }
      var bad = false; f.pays.forEach(function (p) { p.err = payErr(p); if (p.err) { bad = true; p.open = true; } });
      var ins = rvInst(e, f), remain = ins.remain, v = payTotal(f.pays);
      if (ins.cx && ins.cx.rule.mode === 'BLOCKED') { f.err = t(ins.cx.rule.reason === 'PAID' ? 'trErrPaid' : 'trErrReview').replace('{tr}', window.__rcmsRv.tr.label(e, ins.cx.tr)); return render(); }
      f.err = v > remain ? t('rvErrOver').replace('{amt}', fmt(remain))
        : (v < ins.min && !window.__rcmsRv.noMin ? t(ins.split ? 'rvErrBelowMin' : 'rvErrBelow').replace('{total}', fmt(v)).replace('{amt}', fmt(ins.min)) : '');
      if (f.err && ins.cx) f.err += ' (' + window.__rcmsRv.tr.label(e, ins.cx.tr) + ')';   // 10/11: the message names the tranche
      if (bad || f.err) return render();
      // V34c: full amount in Split mode = one-time payment (the BE guards the same rule). Real split (total < remaining) = INSTALLMENT.
      var ptype = ins.cx ? ((ins.split && v < remain) ? 'INSTALLMENT' : ins.cx.rule.mode === 'CHOOSE' ? 'ONETIME' : 'INSTALLMENT') : (ins.split && v < remain) ? 'INSTALLMENT' : ((e.paid === 0 || rvIncSplit(e, ins.pend)) && ins.pend === 0 ? 'ONETIME' : 'INSTALLMENT');   // 09/11 increase capital: full remaining in one go = ONETIME
      if (ins.split && v === remain && !(f.rvResub && e.rvRet) && !(f.rvOnceOk && f.rvOnceAmt === v)) { S.modal = { type: 'rvOnce', amt: v }; return render(); }
      if (window.__rcmsRv.sbfGate && window.__rcmsRv.sbfGate(f)) return;   // 21/12 DEC-383: the submission fee slip is the last step, after every check above
      if (ptype === 'ONETIME') f.payMode = 'full';
      f.sending = true; sp.disabled = true;
      var types = []; f.pays.forEach(function (p) { if (types.indexOf(p.type) < 0) types.push(p.type); });
      var pays = JSON.parse(JSON.stringify(f.pays)).map(function (p) { delete p.err; delete p.touched; p.open = true; return p; });
      var files = []; pays.forEach(function (p) { p.files.forEach(function (x) { files.push(x); }); });
      var subWho = who().n, isOwner = S.role === 'owner';
      var rt = f.rvResub && e.rvRet ? e.rvRet : null, rnd = rt ? (Number(rt.round) || 1) : 1;   // 11/11 DEC-093 item 7: a Return = fix values in the SAME round (no Round N+1)
      var newRef = rt ? rt.ref : rvCapRef('04/08/2026', rvNextCapNo());
      var assetPays = pays.filter(function (p) { return p.type === 'asset' && rvFirmType(p) !== 'moic'; }), toVal = assetPays.length > 0;   // 11/11 DEC-089: only In / Out-network assets go to an appraiser
      S.tasks.push({ ref: newRef, rvNew: ++rvSeq, rvRound: rnd, ptype: ptype, capAtSubmit: e.cap, tr: ins.cx ? ins.cx.tr : undefined,   // 09/11 increase capital: cap when submitted
         rvMin: ins.min, rvDecl: v, ent: e, amt: v, mode: types.join(','), pays: pays, ch: isOwner ? 'online' : 'counter',
        by: subWho, at: '09:47', stage: f.sbf && f.sbf.paid && f.sbf.inv ? 'feewait' : toVal ? 'appraisal' : 'checker', files: files,   // 21/12 DEC-384: a request sent with a submission fee slip waits in Approve fee (stage feewait) until the Checker approves the slip
        sbfInv: f.sbf && f.sbf.paid ? f.sbf.inv : undefined, sbfNext: toVal ? 'appraisal' : 'checker',
        trail: [{ who: subWho + ' (' + (isOwner ? t('channelOnline').split(' (')[0] : t('channelCounter').split(' (')[0]) + ')',
          act: rt ? { lo: 'ແກ້ໄຂແລ້ວຍື່ນໃໝ່', en: 'Resubmitted after correction' }
            : { lo: 'ຍື່ນຄຳຮ້ອງແຈ້ງຊຳລະທຶນ', en: 'Submitted a capital payment declaration' }, at: '04/08/2026 09:47' }] });
      if (toVal) {   // 08/11: one valuer job per asset item; the request waits for the firms before it reaches the Checker
        var tk = S.tasks[S.tasks.length - 1], firms = [];
        S.valjobs = S.valjobs.filter(function (j) { return j.rvTaskRef !== newRef; });   // resubmission after Return: replace the old jobs
        assetPays.forEach(function (p, k) {
          var nmax = S.valjobs.reduce(function (a, j) { return Math.max(a, Number((String(j.id).match(/(\d+)$/) || [0, 0])[1]) || 0); }, 0);
          var cat = ['land', 'building', 'car', 'machine'].indexOf(p.cat) >= 0 ? p.cat : 'land', vl = p.vals || {};
          var desc = vl.address || vl.buildingName || vl.manufactory || vl.machineName || vl.licenseNo || vl.deedNo || '';
          var lbl = desc ? { lo: desc, en: desc } : { lo: D.lo[cat + 'Type'] || cat, en: D.en[cat + 'Type'] || cat };
          var firm = p.firmName || (MASTER.valfirms[0] || {}).nm, out = p.firmType === 'out';
          if (firms.indexOf(firm) < 0) firms.push(firm);
          S.valjobs.push({ id: 'VAL-2026-0' + (nmax + 1), ent: e.id, type: cat, asset: lbl, firm: firm, net: out ? 'out' : 'in', amt: payAmt(p),
            status: out ? 'outapprove' : 'doing', files: [], rvTaskRef: newRef, rvPayIdx: pays.indexOf(p),
            part: assetPays.length > 1 ? [k + 1, assetPays.length] : undefined });
        });
        tk.trail.push({ who: firms.join(', '), act: { lo: D.lo.rvTrailVal.replace('{firms}', firms.join(', ')), en: D.en.rvTrailVal.replace('{firms}', firms.join(', ')) }, at: '04/08/2026 09:47' });
      }
      if (ins.cx) { /* 10/11 tranches: the enterprise-level instalment cards are not touched */ }
      else if (ptype === 'ONETIME' && e.paid === 0) {   // 09/11 increase capital: only when nothing was paid before (else the instalment cards stay); one card for the whole amount; the 2-instalment plan is kept aside until the request is returned / rejected
        e.rvInstsBak = JSON.parse(JSON.stringify(e.insts));
        e.insts = [{ no: 1, amt: e.cap, state: 'review', meta: toVal ? { lo: D.lo.rvInstVal + ' · ຊຳລະຄັ້ງດຽວ', en: D.en.rvInstVal + ' · one-time payment' } : { lo: 'ສົ່ງກວດສອບແລ້ວ 04/08/2026 09:47 · ຊຳລະຄັ້ງດຽວ', en: 'Sent for verification on 04/08/2026 09:47 · one-time payment' } }];
      } else if (e.insts[1] && e.insts[1].state !== 'paid') {
        e.insts[1].state = 'review';
        e.insts[1].meta = toVal ? { lo: D.lo.rvInstVal, en: D.en.rvInstVal } : { lo: 'ສົ່ງກວດສອບແລ້ວ 04/08/2026 09:47', en: 'Sent for verification on 04/08/2026 09:47' };
      }
      e.hist.push({ d: '04/08/2026', a: rt ? { lo: 'ຍື່ນແຈ້ງຊຳລະທຶນໃໝ່', en: 'Capital payment resubmitted' }
          : toVal ? { lo: D.lo.rvHistVal, en: D.en.rvHistVal } : { lo: 'ບັນທຶກການຊຳລະທຶນ (ລໍກວດສອບ)', en: 'Capital payment recorded (pending verification)' },
        m: types.join(','), v: v, u: subWho, f: files.length, ch: isOwner ? '' : 'chCounter', st: 'pending', rvRound: rnd, rvResub: rt ? true : undefined, pt: ptype, ref: newRef, tr: ins.cx ? ins.cx.tr : undefined, pays: JSON.parse(JSON.stringify(pays)) });
      e.rvRet = null; e.rvRej = null;
      if (window.__rcmsRv.sbfLink) window.__rcmsRv.sbfLink(S.tasks[S.tasks.length - 1]);   // 21/12 DEC-384: the fee invoice knows its request
      if (window.__rcmsRv.postSubmit) window.__rcmsRv.postSubmit(e, f, S.tasks[S.tasks.length - 1]);   // 08/11 F8/F9: remove the draft, log the firm assignment
      if (S.tasks[S.tasks.length - 1].stage === 'feewait') toast(t('sbfSent'), t('sbfSentS'), true); else
      toast(toVal ? t('rvSentVal') : t('sentCheck'), toVal ? t('rvSentValS') : t('sentCheckS'), true); go(isOwner ? 'mycap' : 'detail');
    };
    // valuation firm (08/11): the firm's result = APPRAISAL_COMPLETED (rvJobDone); approving an out-of-network firm opens the job
    document.querySelectorAll('[data-submitjob]').forEach(function (b) {
      var old = b.onclick;
      b.onclick = function (ev) {
        var j = S.valjobs[Number(b.dataset.submitjob)];
        var before = j && j.status, vf = S.valForm.files.slice();
        // 16/11: upstream #28 stores {k, lbl, name} only; keep the form's file objects (size of a dropped file) as before
        var keep = function () { if (j && before !== 'wait' && j.status === 'wait') j.files = vf; };
        if (!j || !j.rvTaskRef) { var r = old && old.call(b, ev); keep(); return r; }
        old.call(b, ev);   // upstream validates, stores amount / files, sets 'wait' and toasts; the old Checker-accept step is superseded
        keep();
        if (before !== 'wait' && j.status === 'wait') rvJobDone(j);
      };
    });
    document.querySelectorAll('[data-approvefirm]').forEach(function (b) {
      var old = b.onclick;
      b.onclick = function (ev) {
        var j = S.valjobs[Number(b.dataset.approvefirm)];
        if (!j || !j.rvTaskRef) return old && old.call(b, ev);
        ev.stopPropagation(); j.status = 'doing'; S.modal = null; render(); toast(t('rvJobFirmOk'), t('rvJobFirmOkS'), true);   // no result yet: the firm records it next
      };
    });
  };

  /* S7 Checker / Approver case card + V34b decide card: vTask is ONE definition in shared/task-review.js since 23/11 (stage B3). */
  /* =================== V34: statuses follow the DB, separate Checker / Approver actions, ONETIME =================== */
  Object.assign(D.en, {
    kPending: 'PENDING - Pending Payment', kOverdue: 'OVERDUE - Overdue', kPartial: 'PARTIAL - Partially Paid', kCompleted: 'COMPLETED - Completed',
    rvLblDRAFT: 'Draft', rvLblPENDING: 'Pending review', rvLblAPPRAISAL_PENDING: 'Pending Appraisal', rvLblAPPRAISAL_COMPLETED: 'Appraised Completed',
    rvLblAPPROVED: 'Approved', rvLblRETURNED: 'Returned', rvLblCOMPLETED: 'Completed', rvLblREJECTED: 'Rejected',
    rvDbPENDING: 'PENDING - waiting for the Checker', rvDbAPPROVED: 'APPROVED - verified by the Checker, waiting for the Approver',
    rvDbCOMPLETED: 'COMPLETED - approved by the Approver', rvDbRETURNED: 'RETURNED - sent back for correction', rvDbREJECTED: 'REJECTED - request closed',
    rvDbAPPRAISAL_PENDING: 'APPRAISAL_PENDING - waiting for the valuation firm', rvDbAPPRAISAL_COMPLETED: 'APPRAISAL_COMPLETED - all items appraised, request forwarded to the Checker', rvDbDRAFT: 'DRAFT - saved by the owner, not submitted (counts in no figure)',
    rvDbApprNote: 'from rcms_wf_capital_detail.status; the request itself (rcms_wf_capital.status) is still PENDING',
    rvPtONETIME: 'ONETIME - paid in one go', rvPtINSTALLMENT: 'INSTALLMENT - paid in instalments',
    rvActChecker: 'Checker actions', rvActApprover: 'Approver actions', rvActRole: 'acting as {role}',
    rvActVerify: 'Approve', rvActApprove: 'Approve', sendBack: 'Return', signApprove: 'Approve', backDone: 'Returned', apvDone: 'Approved',
    rvOnceNote: 'Amount equals the full remaining balance - this will be recorded as a one-time payment.'
  });
  Object.assign(D.lo, {
    kPending: 'PENDING - ລໍຖ້າຊຳລະທຶນ', kOverdue: 'OVERDUE - ເກີນກຳນົດ', kPartial: 'PARTIAL - ຊຳລະທຶນບາງສ່ວນແລ້ວ', kCompleted: 'COMPLETED - ຊຳລະທຶນຄົບແລ້ວ',
    rvLblDRAFT: 'ສະບັບຮ່າງ', rvLblPENDING: 'ລໍຖ້າພິຈາລະນາ', rvLblAPPRAISAL_PENDING: 'ລໍຖ້າປະເມີນມູນຄ່າ', rvLblAPPRAISAL_COMPLETED: 'ປະເມີນມູນຄ່າສຳເລັດແລ້ວ',
    rvLblAPPROVED: 'ອະນຸມັດແລ້ວ', rvLblRETURNED: 'ສົ່ງກັບໃຫ້ແກ້ໄຂ', rvLblCOMPLETED: 'ດຳເນີນການສຳເລັດແລ້ວ', rvLblREJECTED: 'ປະຕິເສດ',
    rvDbPENDING: 'PENDING - ລໍ Checker ກວດສອບ', rvDbAPPROVED: 'APPROVED - Checker ກວດສອບແລ້ວ ລໍ Approver',
    rvDbCOMPLETED: 'COMPLETED - Approver ອະນຸມັດແລ້ວ', rvDbRETURNED: 'RETURNED - ສົ່ງກັບໃຫ້ແກ້ໄຂ', rvDbREJECTED: 'REJECTED - ປະຕິເສດ ປິດຄຳຂໍ',
    rvDbAPPRAISAL_PENDING: 'APPRAISAL_PENDING - ລໍບໍລິສັດປະເມີນລາຄາ', rvDbAPPRAISAL_COMPLETED: 'APPRAISAL_COMPLETED - ປະເມີນຄົບທຸກລາຍການແລ້ວ ສົ່ງຕໍ່ໃຫ້ Checker', rvDbDRAFT: 'DRAFT - ບັນທຶກຮ່າງໄວ້ ຍັງບໍ່ໄດ້ຍື່ນ (ບໍ່ນັບໃນຕົວເລກໃດ)',
    rvDbApprNote: 'ມາຈາກ rcms_wf_capital_detail.status; ຄຳຂໍ (rcms_wf_capital.status) ຍັງເປັນ PENDING',
    rvPtONETIME: 'ONETIME - ຊຳລະຄັ້ງດຽວ', rvPtINSTALLMENT: 'INSTALLMENT - ຊຳລະເປັນງວດ',
    rvActChecker: 'ການດຳເນີນງານຂອງ Checker', rvActApprover: 'ການດຳເນີນງານຂອງ Approver', rvActRole: 'ໃນບົດບາດ {role}',
    rvActVerify: 'ອະນຸມັດ', rvActApprove: 'ອະນຸມັດ', sendBack: 'ສົ່ງກັບ', signApprove: 'ອະນຸມັດ', backDone: 'ສົ່ງກັບແລ້ວ', apvDone: 'ອະນຸມັດແລ້ວ',
    rvOnceNote: 'ຍອດເທົ່າກັບຍອດຄົງເຫຼືອທັງໝົດ - ລະບົບຈະບັນທຶກເປັນການຊຳລະຄັ້ງດຽວ.'
  });
  Object.assign(D.en, {
    rvOnceTitle: 'Record as a one-time payment?',
    rvOnceMsgSplit: 'You chose Split, but this amount covers 100% of the outstanding capital ({amt} LAK). It will be recorded as a one-time payment instead of an instalment.',
    payMethod: 'Capital type', chgTitle: 'Change capital type?', chgKeep: 'Keep current type', chgDo: 'Change type',
    regActive: 'Active', regSuspended: 'Suspended', regLiquidation: 'Under Liquidation', regDeactivated: 'Deactivated', regMerged: 'Merged'
  });
  Object.assign(D.lo, {
    rvOnceTitle: 'ບັນທຶກເປັນການຊຳລະຄັ້ງດຽວບໍ?',
    rvOnceMsgSplit: 'ທ່ານເລືອກແບ່ງງວດ ແຕ່ຈຳນວນນີ້ຄົບ 100% ຂອງທຶນຄົງເຫຼືອ ({amt} ກີບ) ຈະຖືກບັນທຶກເປັນການຊຳລະຄັ້ງດຽວ ແທນການແບ່ງງວດ.',
    payMethod: 'ປະເພດທຶນ', chgTitle: 'ປ່ຽນປະເພດທຶນ?', chgKeep: 'ໃຊ້ປະເພດເດີມ', chgDo: 'ປ່ຽນປະເພດ',
    regActive: D.lo.operating, regSuspended: 'ຖືກໂຈະ', regLiquidation: 'ຢູ່ໃນຂັ້ນຕອນຍຸບເລີກ', regDeactivated: 'ຖືກປິດການນຳໃຊ້', regMerged: 'ຄວບລວມ'
  });
  LU.info = '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>';
  HST.approved = ['hstApproved', 'p-rev'];
  // Checker / Approver queue: stage pill + the DB status of what is in the queue (checker queue = PENDING, approver queue = APPROVED)
  // 08/11: an asset request waiting for the Checker (the valuation firm already confirmed every item, DEC-030) is APPRAISAL_COMPLETED, not PENDING
  // 11/11 DEC-089: only when at least one asset item went through an appraiser (In / Out network); MOIC-only assets stay PENDING at the Checker
  function rvApprDone(tk) { return !!tk && tk.stage === 'checker' && taskPays(tk).some(function (p) { return p.type === 'asset' && rvFirmType(p) !== 'moic'; }); }
  // ONETIME: the 2-instalment plan is stashed (e.rvInstsBak) while a one-time request is open; bring it back on Return / Reject.
  function rvRestoreInsts(e, meta) {
    if (!e || !e.rvInstsBak) return false;
    e.insts = e.rvInstsBak; delete e.rvInstsBak;
    if (e.insts[0] && e.insts[0].state === 'due') e.insts[0].meta = meta;
    return true;
  }
  // approve() (ONETIME: one paid card) is ONE definition in shared/task-review.js since 23/11 (stage B3)
  // the firm's result = APPRAISAL_COMPLETED; the last firm to finish moves the request to the Checker
  function rvJobDone(j) {
    if (window.__rcmsRv.jobDone) return window.__rcmsRv.jobDone(j);   // 08/11 F3-F5, F9: review-2026-11-08-z-capital-flow.js
    j.status = 'accepted';
    var tk = S.tasks.filter(function (x) { return x.ref === j.rvTaskRef; })[0], last = false;
    if (tk) {
      var pay = (tk.pays || [])[j.rvPayIdx];
      if (pay) pay.appraised = j.amt;   // the task total (declared amount) is not changed
      last = S.valjobs.filter(function (x) { return x.rvTaskRef === j.rvTaskRef; }).every(function (x) { return x.status === 'accepted'; });
      if (last && tk.stage === 'appraisal') {
        tk.stage = 'checker';
        tk.trail.push({ who: j.firm, act: { lo: D.lo.rvApprDone, en: D.en.rvApprDone }, at: '04/08/2026 10:05' });
      }
    }
    toast(last ? t('rvApprDone') : t('rvJobDone'), t('rvJobDoneS'), true);
    render();
  }
  // 08/11: hooks for review-2026-11-08-z-capital-flow.js (the closure names it needs)
  Object.assign(window.__rcmsRv, { reqOf: rvReqOf, statusBanner: rvStatusBanner, waitTxt: rvWaitTxt, capBlock: rvCapBlock, canPartial: rvCanPartial, resubBlock: rvResubBlock, incSplit: rvIncSplit, restoreInsts: rvRestoreInsts, ent: rvEntOf, openResub: rvOpenResub, sortBy: rvSortBy, dbPill: rvDbPill, lbl: rvLbl, dbNote: rvDbNote, inst: rvInst, pendSum: rvPendSum, apprDone: rvApprDone, firmType: rvFirmType });
})();

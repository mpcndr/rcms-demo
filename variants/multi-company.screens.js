/* Screen index: the multi-company group first, then the common screens. Ids start with d2-. */
(function () {
  'use strict';
  var R = window.RCMS_R, G = window.RCMS_G;
  var GRP = 'หลายบริษัท';
  window.RCMS_GROUP_ORDER.unshift(GRP);
  var before = window.RCMS_SCREENS.length;
  function D2() { return window.__rcmsD2; }

  // Landing rule (DEC-126 16/11, changed by DEC-152 17/11: always the list): listed first so the group opens on it.
  R('d2-owner-land-one', GRP, 'แก้ 17/11 · Owner บริษัทเดียวก็เข้าหน้ารายการบริษัท · 3 การ์ด · DEC-152', 'owner', 'dash', function (S) {
    D2().setOwnerEnts(['ELN-2025-1001']); S.sel = 'ELN-2025-1001'; D2().ensure();
  });
  R('d2-owner-land-many', GRP, 'แก้ 17/11 · Owner มีหลายบริษัท · login แล้วเข้าหน้ารายการบริษัทให้เลือก · ไม่มีปุ่มเพิ่มวิสาหกิจ · DEC-151/152', 'owner', 'dash', function () { D2().ensure(); });

  R('d2-signup-3', GRP, 'สมัครสมาชิก · ขั้น 3 (Owner) พร้อมหมายเหตุ "นี่คือบริษัทแรก"', null, 'login', function (S) {
    S.loginStep = 'signup';
    S.signup = { step: 3, idType: 'cid', titleLo: 'mr', titleEn: 'mr', docs: {}, docErr: {}, email: 'name@example.com', idNo: '1234567890', role: 'owner', etype: 'company', regNo: 'ELN-2025-1234' };
  });
  function su3(S, extra, openBlock) {
    S.loginStep = 'signup';
    S.signup = { step: 3, idType: 'cid', titleLo: 'mr', titleEn: 'mr', docs: { REG_DOC_SET: { name: 'registration-doc-set-1234.pdf', size: 245760 } }, docErr: {}, email: 'name@example.com', idNo: '1234567890',
      role: 'owner', etype: 'company', regNo: 'ELN-2025-1234', firstLo: 'ສົມສັກ', lastLo: 'ພົມມະວົງ', firstEn: 'Somsack', lastEn: 'Phommavong', extra: extra, openBlock: openBlock };
  }
  var DOCS_SOLE = { REG_DOC_SET: { name: 'registration-doc-set-4822.pdf', size: 230000 }, POA_WITH_ID: { name: 'power-of-attorney-id.pdf', size: 120000 } };
  R('d2-signup-3-multi', GRP, 'สมัครสมาชิก · ขั้น 3 (Owner) เพิ่มหลายบริษัท (2 บล็อก กรอกบางส่วน)', null, 'login', function (S) {
    su3(S, [{ regNo: 'ELN-2026-4822', etype: 'sole', docs: DOCS_SOLE, docErr: {} }, { regNo: '', etype: '', docs: {}, docErr: {} }], 1);   // block 2 open; chips: incomplete / complete / incomplete
  });
  R('d2-signup-3-verified', GRP, 'สมัครสมาชิก · ขั้น 3 · ตรวจ TIN กับ eBRS (บล็อก 1 ผ่าน, บล็อก 2 ไม่พบ)', null, 'login', function (S) {
    su3(S, [{ regNo: 'ELN-2026-9999', etype: '', docs: {}, docErr: {}, tinChk: { v: 'ELN-2026-9999', st: 'bad', name: '', msg: 'd2TinNotFound' } }], 1);
    S.signup.tinChk = { v: 'ELN-2025-1234', st: 'ok', name: 'Somsack Trading Co., Ltd.' };
  });
  R('d2-signup-3-multi-error', GRP, 'สมัครสมาชิก · ขั้น 3 หลายบริษัท · ข้อผิดพลาดรายบล็อก (เลขทะเบียนซ้ำ / เอกสารไม่ครบ)', null, 'login', function (S, api) {
    su3(S, [{ regNo: 'ELN-2025-1234', etype: 'sole', docs: {}, docErr: {}, err: api.t('d2ErrDupBlock') },
      { regNo: 'ELN-2026-4823', etype: 'coop', docs: {}, docErr: {}, err: api.t('suErrDoc') + ': ' + (api.getLang() === 'en' ? 'Cooperative registration certificate, Cooperative charter, Member list' : 'ໃບທະບຽນສະຫະກອນ, ກົດລະບຽບສະຫະກອນ, ບັນຊີລາຍຊື່ສະມາຊິກ') }], 1);   // first block with an error (block 2) is open
  });
  R('d2-signup-done-multi', GRP, 'สมัครสมาชิก · เสร็จสิ้น · รายการหลายบริษัทที่ส่งมา (รอตรวจเอกสาร)', null, 'login', function (S) {
    su3(S, [{ regNo: 'ELN-2026-4822', etype: 'sole', docs: DOCS_SOLE, docErr: {} }, { regNo: 'ELN-2026-4823', etype: 'coop', docs: {}, docErr: {} }], 0);
    S.loginStep = 'signupDone';
  });
  R('d2-owner-list', GRP, 'แก้ 17/11 · Owner · รายการบริษัท (ไม่มีปุ่มเพิ่มวิสาหกิจ / การ์ดคำขอเชื่อม · DEC-151)', 'owner', 'dash', function () {
    D2().ensure();
  });


  // Case picker (overlay "เลือกเคส"): [groupLabel, luIcon, [[screenId, shortLabel], ...]]. build.mjs checks every id exists.
  // The owner capital-status groups (window.__rcmsRv.caseGroups) are inserted after the 2nd group at runtime.
  // 03/12: a chip may carry a 3rd item: 'new' = flow of today (green badge), 'old' = no longer part of the flow (struck through, disabled; the screen is kept). A group with a 4th item 'new' is highlighted.
  window.RCMS_CASES = [
    ['flow ใหม่ 23/12: Invoices · Proof / Waive · Approve fee · Ref no (21 – 23/12 · DEC-390 – 402)', 'receipt', [
      ['maker-invoices-card', 'My Invoices · กดแถว = รายละเอียด · Action มีแต่ปุ่ม · Receipt ดาวน์โหลดเลย · Waive = modal แบบใหม่ (DEC-395 – 397)', 'new'],
      ['owner-pen-proof-pending', 'My Invoices (Owner) · กดแถวดูรายละเอียด (DEC-395)', 'new'],
      ['owner-pen-proof-modal', 'Upload proof of payment · หน้าตาแบบ Request certificate (DEC-394)', 'new'],
      ['owner-pen-proof-rejected', 'รายละเอียดค่าปรับ · หลักฐานถูก Reject = Status Rejected + Proof reason (DEC-402)', 'new'],
      ['maker-detail-waive-rejected', 'รายละเอียดค่าปรับ · Waive by + Waive result (DEC-402)', 'new'],
      ['owner-fee-inv-detail', 'รายละเอียด Submission fee · Payment slip เปิดในแท็บใหม่ + Reject reason (DEC-389 – 390)', 'new'],
      ['owner-declare-fee-slip-file', 'Submission fee · modal ไม่มี Note (DEC-398)', 'new'],
      ['owner-fee-ret-edit', 'แก้คำขอ · ยอดแยกประเภทของส่วนทุน + Alt+F เติมครบ (DEC-391)', 'new'],
      ['owner-fee-ret-fee', 'Submission fee ตอนส่งใหม่ · Reject reason (DEC-389)', 'new'],
      ['checker-fee-sub-review', 'Approve fee · modal ตรวจสลิป Submission fee · Enterprise ก่อน · ไม่มี Type (DEC-399)', 'new'],
      ['checker-cert-slips', 'Approve fee · สลิป Certificate fee · แถวเดียวกัน Request no. = - (DEC-399)', 'new'],
      ['owner-mycap-completed', 'Capital & History · คอลัมน์ Ref no + Pending review (DEC-392)', 'new'],
      ['maker-adddocs-card', 'Additional documents · Documents (optional) · อยู่เหนือ My Invoices (DEC-400 – 401)', 'new'],
      ['checker-adddocs', 'Additional documents · Checker (DEC-400)', 'new']], 'new'],
    ['flow 21/12: Document Tracking · Additional documents · Invoices ของ Maker · Submission fee · Approve fee (DEC-380 – 389)', 'fileText', [
      ['owner-doctrack-top', 'Document Tracking · ทุนครบ 100% (Owner)'], ['owner-doctrack-pending', 'ยังไม่ครบ 100% = ไม่มี Document Tracking'], ['owner-doctrack-increase', 'มีเพิ่มทุน = Document Tracking หายไป'], ['maker-doctrack-none', 'Maker ไม่มี Document Tracking'],
      ['maker-adddocs-card', 'Additional documents · Maker แนบ / ลบ (ใต้ Capital & History)'], ['maker-adddocs-empty', 'Additional documents · ยังไม่มีไฟล์'], ['maker-adddocs-full', 'Additional documents · ครบ 5 ไฟล์'],
      ['checker-adddocs', 'Additional documents · Checker ดาวน์โหลด'], ['approver-adddocs', 'Additional documents · Approver ดาวน์โหลด'], ['owner-adddocs-none', 'Owner ไม่เห็น Additional documents'],
      ['maker-invoices-card', 'Maker · My Invoices & Receipts (Waive + Upload proof)'], ['maker-invoices-overdue', 'Maker · My Invoices & Receipts (OVERDUE)'],
      ['owner-declare-fee-slip', 'Submission fee · กด Submit แล้วขึ้น modal แนบสลิป'], ['owner-declare-fee-slip-file', 'Submission fee · แนบสลิป'], ['owner-declare-fee-slip-err', 'Submission fee · ไม่แนบสลิป = error'],
      ['maker-declare-fee-slip', 'Submission fee · Maker ที่เคาน์เตอร์'],
      ['checker-cert-slips', 'Checker · แท็บ Approve fee + คอลัมน์ Type'], ['checker-fee-sub-review', 'Approve fee · สลิป Submission fee (Approve / Reject)'], ['checker-fee-sub-approved', 'Approve fee อนุมัติแล้ว = คำขอไปอยู่ To verify'],
      ['checker-fee-sub-rejected', 'Approve fee · Reject สลิป Submission fee'], ['owner-fee-rejected', 'Owner · ค่าธรรมเนียมถูก Reject = แบนเนอร์ (ไม่มีปุ่ม)'], ['maker-fee-rejected', 'Maker · ค่าธรรมเนียมถูก Reject'],
      ['owner-fee-rej-invoices', 'My Invoices · แถว Submission fee ที่ถูก Reject'],       ['owner-fee-ret-request', 'หน้าคำขอ · แบนเนอร์ Submission fee slip rejected + Reason'],
      ['owner-fee-inv-detail', 'My Invoices · กดแถว Submission fee = รายละเอียด + View request'], ['owner-fee-ret-edit', 'Reject ค่าธรรมเนียม = แก้ไขคำขอได้ทั้งหมด + ส่งใหม่'], ['owner-fee-ret-fee', 'Modal Submission fee ตอนส่งใหม่ + Reject reason']]],
    ['flow ใหม่ 04/12: History ของคำขอ + Valuation firm + Login (DEC-362 – 364)', 'history', [['owner-tx-history', 'History: แก้ไข / Add / Remove + Checker / ประเมิน (TIN 0020251010)', 'new'], ['owner-tx-multi-items', 'History: คำขอ 5 รายการ + Show more (TIN 0020251010)', 'new'],
      ['owner-tx', 'History: Approver approve บรรทัดเดียวทั้งคำขอ', 'new'], ['owner-declare-docs', 'Valuation firm เป็น dropdown', 'new'], ['login-cred', 'Login ตัด Verify + ตัวเลขสถิติ', 'new'], ['owner-cert-modal', 'Modal Capital certificate แบบใบรับเงิน (Close / Download)', 'new'], ['owner-mycap-completed', 'Document Tracking (ย้ายไปหัว Capital Details 21/12, DEC-380)']], 'new'],
    ['flow ใหม่ 04/12: Report / ISIC / Waive result (DEC-358 – 361)', 'fileText', [['mx-viewer-reports', 'Report: ช่วงเดือนสูงสุด 3 เดือน + Province (i)', 'new'], ['maker-detail-pending', 'ISIC บรรทัดเดียว + View all', 'new'],
      ['maker-detail-waive-rejected', 'Waive result: ถูก Reject + เหตุผลบรรทัดล่าง', 'new'], ['approver-detail-waive', 'Waive result: Approved by คนล่าสุด', 'new']], 'new'],
    ['flow ใหม่ 03/12 · ขอยกเว้นค่าปรับ Maker → Checker → Approver (DEC-354)', 'badgePercent', [['maker-detail-waive', 'Maker · การ์ดค่าปรับ + ปุ่ม Waive (ส่งคำขอ)', 'new'], ['maker-waive-request-modal', 'Maker · Modal Waive penalty', 'new'],
      ['maker-detail-waive-pending', 'Maker · รอ Checker / รอ Approver', 'new'], ['checker-waive-queue', 'Checker · แท็บ Waive requests', 'new'], ['checker-waive-review', 'Checker · Modal คำขอ + ปุ่ม Review', 'new'], ['checker-waive-decide', 'Checker · Start reviewing → Approve / Reject', 'new'],
      ['checker-waive-reject-modal', 'Checker · Reject ต้องใส่เหตุผล', 'new'], ['approver-waive-queue', 'Approver · แท็บ Waive requests', 'new'], ['approver-waive-review', 'Approver · Modal คำขอ + ปุ่ม Review', 'new'], ['approver-waive-decide', 'Approver · Start reviewing → Approve / Reject', 'new'],
      ['approver-waive-reject-modal', 'Approver · Reject ต้องใส่เหตุผล', 'new'], ['maker-detail-waive-rejected', 'Maker · ถูก Reject → แจ้ง Owner จ่าย', 'new'], ['approver-detail-waive', 'ใบที่ Waived แล้ว (Checker + Approver)', 'new'],
      ['checker-detail-waive-modal', 'Checker กด Waive เอง (เดิม DEC-157)', 'old'], ['checker-waive-modal', 'Modal Waive ในหน้าตรวจคำขอ (เดิม DEC-098)', 'old']], 'new'],
    ['flow ใหม่ 03/12 · แผนชำระทุน 3 แบบจาก backend (DEC-353)', 'wallet', [['maker-declare-plans', 'Pay once 100% / Split / Custom amount', 'new'], ['maker-declare-custom', 'เลือก Custom amount', 'new']], 'new'],
    ['เข้าระบบ / สมัคร', 'user', [['login-cred', 'Login'], ['signup-1', 'สมัคร · ขั้น 1'], ['signup-3-owner', 'สมัคร · ขั้น 3 Owner'], ['d2-signup-3-multi', 'สมัคร · หลายบริษัท'], ['d2-signup-done-multi', 'สมัคร · เสร็จสิ้นหลายบริษัท']]],
    ['Owner · หลายบริษัท', 'users', [['d2-owner-land-one', 'มีบริษัทเดียว'], ['d2-owner-land-many', 'มีหลายบริษัท'], ['d2-owner-list', 'รายการบริษัท'], ['owner-view-over-appraisal', 'ใหม่ 19/11 · ราคาประเมินเกินทุน Asset คงเหลือ · DEC-213']]],
    ['ค่าธรรมเนียมระบบ · DEC-204/205/221/222', 'receipt', [['signup-done', 'สมัครเสร็จ · บอกให้จ่ายหลัง login'], ['owner-regfee-locked', 'Owner ยังไม่จ่าย · หน้า interstitial จ่ายด้วย QR (DEC-221/222)'], ['admin-set-param', 'Admin · Parameter'], ['owner-invoices-system-fees', 'My Invoices · ใบค่าธรรมเนียม'], ['owner-ereceipt-button', 'คอลัมน์ Action ใน Capital & history'], ['owner-ereceipt-request', 'ขอ e-Receipt · ขั้น ask'], ['owner-ereceipt-qr', 'ขอ e-Receipt · ขั้น QR'], ['owner-ereceipt-sent', 'จ่ายแล้ว ส่ง e-Receipt ทางอีเมล'], ['owner-ereceipt-doc', 'เอกสาร e-receipt (ร่าง)']]],
    ['หลักฐานชำระค่าปรับ · DEC-212', 'upload', [['checker-pen-proofs', 'Checker · รายการ'], ['checker-pen-proof-review', 'Checker · ดูหลักฐาน (อ่านอย่างเดียว)'], ['checker-pen-proof-claim', 'Checker · ยืนยันก่อน Review'], ['checker-pen-proof-decide', 'Checker · Approve / Reject'], ['owner-pen-proof-rejected', 'Owner · หลักฐานถูกปฏิเสธ']]],
    ['Maker · เคาน์เตอร์ APB', 'clipboardList', [['maker-dash-ret', 'Dashboard ตีกลับ / Drafts · DEC-251'], ['maker-detail-pending', 'วิสาหกิจ PENDING'], ['maker-detail-partial', 'ชำระบางส่วน'], ['maker-detail-overdue', 'OVERDUE 150 วัน'], ['maker-detail-returned', 'ถูกตีกลับ'], ['maker-detail-rejected', 'คำขอถูกปฏิเสธ'], ['maker-declare-full', 'แจ้งชำระครั้งเดียว']]],
    ['Checker', 'clipboardCheck', [['checker-dash-queue', 'Dashboard คิว'], ['checker-task', 'ตรวจรายการ'], ['checker-task-appraised', 'หลังประเมินครบ'], ['checker-task-over-appraisal', 'ใหม่ 19/11 · ราคาประเมินเกินทุน Asset คงเหลือ · DEC-213'], ['mx-ck-reject-modal', 'ขอปฏิเสธ · DEC-133'], ['ck-ent-tranches', 'แก้ 24/11 · การ์ด Capital tranches อ่านอย่างเดียว (DEC-290)'], ['ck-task-after-cancel-reject', 'Checker เปิดงานที่ Approver ยกเลิก reject → เห็นเหตุผลการยกเลิก'], ['mx-ck-atap-pending', 'รอ Approver ยืนยันปฏิเสธ · DEC-133'], ['checker-detail-waive', 'การ์ดค่าปรับที่หน้าวิสาหกิจ (ไม่มีปุ่ม Waive แล้ว) · DEC-354', 'new'], ['checker-detail-waive-modal', 'Modal Waive · DEC-157', 'old'], ['checker-fin-fee', 'การเงิน · ค่าธรรมเนียม']]],
    ['Approver', 'signature', [['approver-dash-queue', 'Dashboard คิว'], ['approver-task', 'อนุมัติรายการ'], ['approver-task-over-appraisal', 'ใหม่ 19/11 · ราคาประเมินเกินทุน Asset คงเหลือ · DEC-213'], ['approver-detail-waive', 'การ์ดค่าปรับอ่านอย่างเดียว (Waived โดย Checker + Approver) · DEC-354', 'new'], ['mx-ap-queue-pending', 'เมนู Pending reject · DEC-144/155'], ['mx-ap-pending-reject', 'หน้าที่ Checker ขอปฏิเสธ · DEC-133'], ['mx-ap-cancel-reject-modal', 'ยกเลิกการปฏิเสธ'], ['mx-ap-task-full', 'ใหม่ 18/11 · หน้าอนุมัติ ทำให้ tranche ครบ 100% · Approve (DEC-198)'], ['ap-task-approve-partial', 'ใหม่ 18/11 · หน้าอนุมัติ ยังไม่ครบ 100% · Approve (DEC-198)'], ['ap-approve-completes-modal', 'ใหม่ 18/11 · Modal Approved · Go to sign now (DEC-198)'], ['ap-ent-tranches', 'แก้ 24/11 · การ์ดผู้ถือหุ้น + Capital tranches (DEC-290)'], ['ap-sign-preview', 'ใหม่ 18/11 · Preview & sign · PDF ยังไม่ลงนาม (DEC-198)'], ['ap-sign-otp-modal', 'ใหม่ 18/11 · ยืนยัน OTP เพื่อ Sign (DEC-198)'], ['mx-ap-done-signed', 'แก้ 18/11 · หลัง Sign สำเร็จ · Signed & stamped (DEC-198)']]],
    ['Appraiser · บริษัทประเมินราคา', 'scale', [['valfirm-list', 'รายการงาน'], ['valfirm-job-doing', 'งาน In progress'], ['valfirm-job-returned', 'งานที่ตีกลับแล้ว'], ['valfirm-list-multi', 'หลายงานจากคำขอเดียว']]],
    ['อื่น ๆ', 'globe', [['mx-owner-reject-pending', 'Owner เห็นแค่ Pending · DEC-156'], ['mx-viewer-dash', 'Super Admin'], ['mx-viewer-reports', 'Viewer · Reports + Export · DEC-160'], ['mx-viewer-task-stepper', 'Viewer · stepper · DEC-142'], ['mx-viewer-task-pending', 'Viewer · ขอปฏิเสธ · DEC-133'], ['external-portal', 'External agency'], ['external-portal-detail', 'External · View detail · DEC-161'], ['admin-dash', 'Admin Dashboard'], ['admin-set-param', 'Admin · Parameter · DEC-303'], ['admin-param-item-modal', 'Admin · Parameter · แก้ item'], ['admin-set-enttype', 'Admin · Enterprise type and document · DEC-303'], ['admin-enttype-doc-modal', 'Modal เพิ่มเอกสาร'], ['admin-apilog', 'Admin · API Log (เมนูใหม่)'], ['newuser-empty', 'New user ยังไม่มีวิสาหกิจ']]]
  ];

  // The group is listed first in the panel, so move its entries to the front of the array too.
  var added = window.RCMS_SCREENS.splice(before);
  window.RCMS_SCREENS.unshift.apply(window.RCMS_SCREENS, added);
})();

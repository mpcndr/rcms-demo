// Screen states of "approver-dashboard" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file). Each R(...) call keeps its original comments.
  /* ---------- Approver ---------- */
  R('approver-dash-queue', G.approver, 'Approver · Dashboard · คิวรออนุมัติ (แก้ 17/11 · ไม่มี Verified by · DEC-159)', 'approver', 'dash', function (S) { S.dashTab = 'queue'; });
  R('approver-dash-approved', G.approver, 'ใหม่ 11/12 · Approver · แท็บ Approved: คำขอที่ตัวเองอนุมัติและลงนามแล้ว (DEC-372) · ใหม่สุดอยู่บน · คลิกแถวเปิดหน้า Payment request', 'approver', 'dash', function (S) { S.dashTab = 'approved'; });
  R('approver-dash-signed', G.approver, 'เก่า · Approver · Dashboard · ลงนามล่าสุด (เมนูถูกตัดตั้งแต่ 19/11 · แทนด้วยแท็บ Approved DEC-372)', 'approver', 'dash', function (S) { S.dashTab = 'signed'; });
  R('modal-done', G.approver, 'Modal อนุมัติสำเร็จ', 'approver', 'dash', function (S, api) {
    var e = ent(S, E1003); S.sel = e.id; S.dashTab = 'queue';
    S.modal = { type: 'done', name: e.name, status: (api.t('kCompleted').split(' - ')[1] || api.t('kCompleted')) };
  });
  R('mx-ap-done-signed', G.approver, 'แก้ 18/11 · Approver · Modal รายละเอียดใบรับรองหลังกด Sign (ยืนยัน OTP แล้ว): ป้าย "Signed & stamped" + ปุ่ม View — ย้ายจากหลัง Approve มาหลัง Sign (DEC-198)', 'approver', 'dash', function (S) {
    var c = mxCert(S, 1, true), e = ent(S, E1003); c.tr = 'Tranche 1 · Registered capital'; S.sel = e.id; S.dashTab = 'queue';
    S.modal = { type: 'done', name: e.name, status: 'Completed', cert: c, complete: true };
  });
  R('mx-ap-queue-pending', G.approver, 'ใหม่ 17/11 · Approver · เมนู Pending reject (แยกจากคิวรออนุมัติ · DEC-155) · หน้าตาเหมือนคิวรออนุมัติ + pill REJECT_PENDING (DEC-144, DEC-133)', 'approver', 'dash', function (S) { mxPend(S, 0); S.dashTab = 'rejq'; });
  R('mx-ap-queue-no-rej', G.approver, 'ใหม่ 17/11 · Approver · คิวรออนุมัติปกติ ไม่มีรายการขอปฏิเสธปน (DEC-144)', 'approver', 'dash', function (S) { mxPend(S, 0); S.dashTab = 'queue'; });
  R('mx-ap-queue-age', G.approver, 'แก้ 17/11 · Approver · คิวรออนุมัติ · คอลัมน์ Submitted + ป้ายอายุ + legend (DEC-143) · ไม่มีฟิลเตอร์/คอลัมน์ Verified by (DEC-159)', 'approver', 'dash', function (S) { S.dashTab = 'queue'; });
  R('ap-approve-completes-modal', G.approver, 'แก้ 24/11 · Approver · Modal Approved หลัง Approve + Sign + OTP สำเร็จ (Approve กับ Sign เป็นขั้นเดียว ไม่มี Go to sign now / Later): ใบรับรองของงวดที่ Signed & stamped + ปุ่ม View / Download PDF · คำขอเป็น COMPLETED (DEC-254)', 'approver', 'dash', function (S) {
    var tk = S.tasks[1], c = window.__rcmsRv.ss.previewModal([tk.ref]).cert; c.by = 'ຫົວໜ້າພະແນກ'; c.at = '04/08/2026';
    S.dashTab = 'queue'; S.sel = tk.ent.id; S.modal = { type: 'done', name: tk.ent.name, status: 'Completed', cert: c, complete: true };
  });
  // 25/11 DEC-309: Review asks first (reserved 15 min), the row opens view only
  R('approver-claim-modal', G.approver, 'แก้ 01/12 · Approver · หน้าตรวจแบบดูอย่างเดียว กดปุ่ม Review ในแถบใต้หัวหน้าเว็บ → modal "Start reviewing this request?" จองรายการ 15 นาที ซ่อนจาก Approver คนอื่น (DEC-309, DEC-336)', 'approver', 'task', function (S) { S.taskI = 1; S.apView = true; S.modal = { type: 'apClaim', val: 'task|1' }; });
  R('approver-task-view-only', G.approver, 'ใหม่ 25/11 · Approver · คลิกแถวในคิวรออนุมัติ = เปิดหน้าตรวจแบบดูอย่างเดียว มีแค่แถบ claim (ปุ่ม Review) ใต้หัวหน้าเว็บ ไม่มี Return / Reject / Approve (DEC-309, DEC-336)', 'approver', 'task', function (S) { S.taskI = 1; S.apView = true; });

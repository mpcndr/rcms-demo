// Screen states of "approver-task-review" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file). Each R(...) call keeps its original comments.
  R('approver-task-waive', G.approver, 'แก้ 03/12 · Approver · หน้าอนุมัติ · การ์ด Penalties อ่านอย่างเดียว: กดแถว = Modal ดูข้อมูล (เหตุผล + "Approved by Checker … and Approver …") ปุ่ม Close อย่างเดียว · ในแถวไม่มีบรรทัดเหตุผลแล้ว (DEC-354 · เดิม DEC-215 Checker waive เอง)' + WV, 'approver', 'task', function (S) {
    penTask(S, E1016, 'approve'); S.modal = null; S.view = 'task';
    wrSet(S, pendOf(S, E1016)[0].id, 'APPROVED', { reason: 'Flood damage to the factory, owner request approved' });   // 03/12 DEC-354: waived after Checker + Approver
  });
  R('approver-task-over-appraisal', G.approver, 'ใหม่ 19/11 · Approver · หน้าอนุมัติ (Checker ตรวจแล้ว) ราคาประเมิน 625M เกินทุน Asset คงเหลือ 500M → กล่องข้อความแจ้ง หลังอนุมัติส่วนทุนครบ 100% ไม่เกิน · DEC-213', 'approver', 'task', function (S, api) {
    var tk = overApprNow(S, api);
    toApprover(tk);
    S.role = 'approver'; S.modal = null; S.taskI = S.tasks.indexOf(tk); S.view = 'task';
  });
  R('inc-s2-approver-task', G.approver, 'ใหม่ 09/11 · เพิ่มทุน · Approver · หน้าอนุมัติคำขอเดียวกัน (Checker ตรวจแล้ว) อนุมัติตามยอดที่ยื่นเดิม', 'approver', 'task', function (S) {
    var tk = incApproverNow(S); S.role = 'approver'; S.modal = null; S.taskI = S.tasks.indexOf(tk); S.view = 'task';
  });
  R('approver-task', G.approver, 'Approver · อนุมัติรายการ (ขั้น Approve) · มีปุ่มตีกลับ + ปฏิเสธ', 'approver', 'task', function (S) { S.taskI = 1; });
  R('modal-reject-approver', G.approver, 'ใหม่ 06/11 · Modal ปฏิเสธคำขอ (Reject · ขั้น Approver)', 'approver', 'task', function (S) {
    S.taskI = 1; S.modal = { type: 'rvReject', err: '' };
  });
  R('modal-approve', G.approver, 'Modal ลงนามอนุมัติ (E-Sign + OTP)', 'approver', 'task', function (S) {
    S.taskI = 1; S.modal = { type: 'approve', i: 1 };
  });
  // DEC-136 / DEC-138 Approver
  R('mx-ap-task-full', G.approver, 'แก้ 24/11 · Approver · หน้าอนุมัติ · คำขอนี้ทำให้งวดทุนครบ 100%: ปุ่ม Return / Reject / Approve เท่านั้น (ไม่มีแถบข้อความ "ready for your signature" ไม่มีช่องคอมเมนต์) · Approve = เปิดตัวอย่างใบรับรอง + Sign + OTP ในขั้นเดียว (DEC-254)', 'approver', 'task', function (S) { S.taskI = 1; });
  R('mx-ap-pending-reject', G.approver, 'ใหม่ 17/11 · Approver · หน้ารีวิวรายการที่ Checker ขอปฏิเสธ · กล่องเหตุผล Reject ของ Checker บนสุด (ตำแหน่งรอตกลง BE) + ปุ่ม Approve / Cancel เท่านั้น (DEC-145, DEC-133, DEC-139)', 'approver', 'task', function (S) {
    mxPend(S, 0); S.taskI = 0; S.dashTab = 'rejq';
  });
  R('mx-ap-cancel-reject-modal', G.approver, 'ใหม่ 16/11 · Approver · Modal Cancel reject (ต้องกรอกโน้ต · รายการกลับไปคิว Checker เป็นรายการใหม่) (DEC-133)', 'approver', 'task', function (S) {
    mxPend(S, 0); S.taskI = 0; S.dashTab = 'rejq'; S.modal = { type: 'mxCancelRej', err: '' };
  });
  // 20/11 D3: was S.tasks[16] with amt forced to 100M (index now points at ELN-2025-1116, amount no longer matched its row; a 100M Declaration 2 that does not complete
  // the tranche is not allowed under DEC-235 and a split Declaration 1 never reaches the Approver alone, DEC-227). Now: ELN-2025-1016 Tranche 1 Declaration 2 passed by the Checker.
  R('ap-task-approve-partial', G.approver, 'แก้ 24/11 · Approver · หน้าอนุมัติคำขอ Declaration 2 ของ ELN-2025-1016 (ส่วนทุนที่ 1 ยอด 210M ครบส่วนที่ 1 แต่ส่วนที่ 2 ยังไม่จ่าย): ปุ่ม Return / Reject / Approve เท่านั้น ไม่มีแถบข้อความ (DEC-254)', 'approver', 'task', function (S) {
    var tk = S.tasks.filter(function (x) { return x.ref === 'CAP-202608-000961'; })[0];
    toApprover(tk); S.taskI = S.tasks.indexOf(tk);
  });
  // DEC-254 (24/11): Approve and Sign are ONE step. Approve -> certificate preview (not stamped) -> Sign -> OTP -> done modal ('ap-approve-completes-modal', screens/approver-dashboard.states.js).
  R('ap-sign-preview', G.approver, 'แก้ 24/11 · Approver · หน้าอนุมัติ · กด Approve → เปิดตัวอย่างใบรับรองของงวด (PDF ยังไม่ประทับตรา ลายน้ำ PREVIEW – NOT SIGNED) + ปุ่ม Sign · ปิดตัวอย่าง = ไม่อนุมัติ งานยังอยู่ในคิว (DEC-254)', 'approver', 'task', function (S) {
    S.taskI = 1; S.modal = window.__rcmsRv.ss.previewModal([S.tasks[1].ref]);
  });
  R('ap-sign-otp-modal', G.approver, 'แก้ 24/11 · Approver · หน้าอนุมัติ · กด Sign ในตัวอย่างใบรับรอง → ยืนยัน OTP · ผ่านแล้วคำขอเป็น COMPLETED และงวดนี้นับว่าลงนามแล้ว · ปิด / OTP ไม่ผ่าน = ไม่อนุมัติ (DEC-254)', 'approver', 'task', function (S) {
    S.taskI = 1; S.modal = window.__rcmsRv.ss.otpModal([S.tasks[1].ref]);
  });

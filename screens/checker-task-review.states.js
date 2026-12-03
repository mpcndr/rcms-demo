// Screen states of "checker-task-review" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file). Each R(...) call keeps its original comments.
  R('checker-task-waive', G.checker, 'แก้ 03/12 · Checker · หน้าตรวจคำขอของวิสาหกิจที่มีค่าปรับค้าง (ELN-2025-1016) · การ์ด Penalties ไม่มีปุ่มแล้ว (Maker เป็นคนขอ, DEC-354) · แสดงป้ายสถานะ · กดแถว = Modal ดูข้อมูล · ค่าธรรมเนียมระบบ APB waive ไม่ได้ (DEC-073)', 'checker', 'task', function (S) {
    penTask(S, E1016, 'checker'); S.modal = null; S.view = 'task';
  });
  R('checker-waive-modal', G.checker, 'ใหม่ 16/11 · Checker · Modal Waive ค่าปรับ (สรุปใบแจ้งหนี้ + ช่องเหตุผล · ปุ่มยืนยันปิดจนกว่าจะกรอก) (DEC-098)' + WV, 'checker', 'task', function (S) {
    penTask(S, E1016, 'checker'); S.view = 'task'; S.modal = { type: 'pwaive', inv: pendOf(S, E1016)[0].id, reason: '' };
  });
  R('checker-task-appraised', G.checker, 'ใหม่ 08/11 · Checker · หน้าตรวจรายการ หลังประเมินครบ (การ์ดทรัพย์สินแสดง Est. value และ Appraised value แยกเป็น 2 ช่อง ไม่ขีดฆ่า ตรงกับหน้าจริง)', 'checker', 'task', function (S, api) {
    apprDone(S, api, E1010, 0.9);
    var tk = openTask(S, E1010);
    S.role = 'checker'; S.modal = null; S.taskI = S.tasks.indexOf(tk); S.view = 'task';
  });
  R('checker-task-over-appraisal', G.checker, 'ใหม่ 19/11 · Checker · หน้าตรวจรายการ ราคาประเมิน 625M เกินทุน Asset คงเหลือ 500M → กล่องข้อความแจ้ง ยอดที่นับ 500M ส่วนเกิน 125M ไม่นับ อนุมัติได้ปกติ · DEC-213', 'checker', 'task', function (S, api) {
    var tk = overApprNow(S, api);
    S.role = 'checker'; S.modal = null; S.taskI = S.tasks.indexOf(tk); S.view = 'task';
  });
  R('checker-task-multi-appraised', G.checker, 'ใหม่ 09/11 · Checker · หน้าตรวจรายการ คำขอ 5 รายการ หลังบริษัทประเมินทรัพย์สินครบ 3 ชิ้น (ยอดสรุปเป็นราคาประเมิน)', 'checker', 'task', function (S, api) {
    multiApprDone(S, api, 0.9);
    var tk = openTask(S, E1010);
    S.role = 'checker'; S.modal = null; S.taskI = S.tasks.indexOf(tk); S.view = 'task';
  });
  R('checker-task-moic-asset', G.checker, 'ใหม่ 11/11 · Checker · หน้าตรวจรายการ คำขอที่ทรัพย์สินเลือก MOIC (Checker) เป็นผู้ประเมิน (DEC-089) → เข้าคิว Checker ทันที ไม่ผ่านบริษัทประเมิน · pill PENDING (ไม่ใช่ APPRAISAL_COMPLETED) · เห็นครบทุกรายการ (เงินสด + ทรัพย์สิน) · ทรัพย์สินแสดง "Appraiser: MOIC (Checker)" และยอดที่แจ้งเท่านั้น', 'checker', 'task', function (S, api) {
    moicAllNow(S, api);
    var tk = openTask(S, E1010);
    S.role = 'checker'; S.dashTab = 'queue'; S.modal = null; S.taskI = S.tasks.indexOf(tk); S.view = 'task';
  });
  R('checker-task-history', G.checker, 'ใหม่ 25/11 · Checker · หน้าตรวจรายการ · การ์ด History (DEC-299) เปิดอยู่ · แถว Appraisal result ขยาย: ที่ดิน 350M ประเมิน 350M (เท่ายอดที่แจ้ง) · เห็น note ภายใน', 'checker', 'task', function (S, api) {
    var tk = storyNow(S, api, false); S.role = 'checker'; S.dashTab = 'queue'; S.modal = null; S.taskI = S.tasks.indexOf(tk); S.view = 'task';
    S.rqHistOpen = {}; S.rqHistOpen[tk.ref] = true; S.rqHistRow = {}; S.rqHistRow[tk.ref + '|4'] = true;
  });
  R('checker-task-below-min', G.checker, 'ใหม่ 11/11 · Checker · หน้าตรวจรายการ งวดสุดท้าย: ยอดรวมหลังประเมิน 200,000,000 < ทุนคงค้าง 350,000,000 (ทุนจดทะเบียน 500M · ยืนยันแล้ว 150M · ตัวอย่าง CAP-202608-000919) → แจ้งเตือนส้มเหนือการ์ด Case detail + ป้าย "Below required" ข้าง Capital Under Review และการ์ด Amount submitted · ปุ่ม Approve (verify & forward) ถูกปิด · Return / Reject ยังกดได้', 'checker', 'task', function (S, api) {
    gateNow(S, api, { paid: 150000000, declared: 350000000, appraised: 200000000 });
  });
  R('checker-task-onetime-partial', G.checker, 'ใหม่ 11/11 · Checker · หน้าตรวจรายการ คำขอจ่ายครั้งเดียว (ONETIME) ยอดรวมหลังประเมิน 300,000,000 ≥ 30% (150M) แต่ < ทุนคงค้าง 500,000,000 → กล่องข้อมูลสีฟ้า: เมื่อส่งต่อจะกลายเป็นงวดที่ 1 (งวดที่ 2 = 200M) · กดส่งต่อแล้ว Payment type เปลี่ยน ONETIME → INSTALLMENT + มีเหตุการณ์ใน Approval History', 'checker', 'task', function (S, api) {
    gateNow(S, api, { declared: 500000000, appraised: 300000000 });
  });
  R('checker-task-inst1-below-30', G.checker, 'ใหม่ 11/11 · Checker · หน้าตรวจรายการ งวดที่ 1 (แบ่งงวด) ยื่น 200M แต่ยอดรวมหลังประเมิน 100,000,000 < ขั้นต่ำ 30% (150M) → ติด gate เหมือน checker-task-below-min (กติกา "minimum 30% for instalment 1")', 'checker', 'task', function (S, api) {
    gateNow(S, api, { mode: 'partial', declared: 200000000, appraised: 100000000 });
  });
  R('inc-s2-checker-task', G.checker, 'ใหม่ 09/11 · เพิ่มทุน · Checker · หน้าตรวจคำขอ 450M (คำขอเดิมของส่วนทุนที่ 1) หลัง eBRS เพิ่มทุน +300M เป็นส่วนทุนที่ 2 · ตรวจตามยอดที่ยื่นเดิม', 'checker', 'task', function (S) {
    var tk = incCheckerNow(S); S.role = 'checker'; S.modal = null; S.taskI = S.tasks.indexOf(tk); S.view = 'task';
  });
  R('checker-task', G.checker, 'Checker · ตรวจรายการ (ขั้น Checker) · ปุ่มตีกลับ + ปฏิเสธ · ป้าย "Paid (approved)" / "Amount submitted (this round)" (S7)', 'checker', 'task', function (S) { S.taskI = 0; });
  R('modal-backreason', G.checker, 'Modal ตีกลับให้แก้ไข (ระบุเหตุผล)', 'checker', 'task', function (S) {
    S.taskI = 0; S.modal = { type: 'backreason', err: '' };
  });
  R('modal-backreason-error', G.checker, 'Modal ตีกลับ · แจ้งต้องกรอกเหตุผล', 'checker', 'task', function (S, api) {
    S.taskI = 0; S.modal = { type: 'backreason', err: api.t('errRequired') };
  });
  R('modal-reject', G.checker, 'ใหม่ 06/11 · Modal ปฏิเสธคำขอ (Reject · ขั้น Checker)', 'checker', 'task', function (S) {
    S.taskI = 0; S.modal = { type: 'rvReject', err: '' };
  });
  R('modal-reject-error', G.checker, 'ใหม่ 06/11 · Modal ปฏิเสธ · แจ้งต้องกรอกเหตุผล', 'checker', 'task', function (S, api) {
    S.taskI = 0; S.modal = { type: 'rvReject', err: api.t('errRequired') };
  });
  // DEC-133 Checker reject needs the Approver
  R('mx-ck-reject-modal', G.checker, 'ใหม่ 16/11 · Checker · Modal ปฏิเสธ · ข้อความ "ต้องให้ Approver ยืนยัน" + ปุ่ม Send reject request + ช่อง External / Internal note (DEC-133, DEC-139)', 'checker', 'task', function (S) {
    S.taskI = 0; S.modal = { type: 'rvReject', err: '' };
  });
  R('ck-task-after-cancel-reject', G.checker, 'ใหม่ 17/11 · Checker เปิดงานที่ Approver ยกเลิก reject → เห็นเหตุผลการยกเลิก (กล่อง "Approver\'s cancel reason" บนสุด · ชื่อ + วันที่ + Internal note (staff only)) (DEC-145, S10)', 'checker', 'task', function (S) {
    mxPend(S, 0);
    var x = S.tasks[0], note = 'Slip is valid after checking with the bank - please re-verify', by = 'ຫົວໜ້າພະແນກ';
    delete x.rvRejPending; x.stage = 'checker';   // same state the Approver's Cancel-reject confirm leaves
    x.trail.push({ who: by + ' (Approver)', act: { lo: 'Approver ຍົກເລີກການປະຕິເສດ', en: 'Reject cancelled by Approver' }, at: '04/08/2026 11:40' });
    x.ent.hist.push({ d: '04/08/2026', a: { lo: 'Approver ຍົກເລີກການປະຕິເສດ - ' + note, en: 'Reject cancelled by Approver - ' + note }, m: '', v: 0, u: by, f: '-', ch: '', internal: note, st: 'rejectcancel', rvk: ['hlRejCancel', 'p-idle'], ref: x.ref });
    S.taskI = 0;
  });
  // DEC-262 + DEC-067: Checker Approve -> confirm modal with an optional comment
  R('checker-forward-modal', G.checker, 'ใหม่ 24/11 · Checker · กด Approve (Verify & forward) → Modal "Forward to approver?" มีช่อง Comment (ไม่บังคับ แต่ 24/11 ไม่เขียนคำว่า optional) + ปุ่ม Cancel / Forward · คอมเมนต์บันทึกลง History ของคำขอ (DEC-262, DEC-067)', 'checker', 'task', function (S) {
    S.taskI = 0; S.ckFwdCmt = ''; S.modal = { type: 'ckFwd' };
  });
  R('checker-forward-comment-history', G.checker, 'ใหม่ 24/11 · Checker · หลัง Forward พร้อม comment · หน้ารายละเอียดวิสาหกิจ ตาราง Capital & history แถวคำขอมีบรรทัด "Checker comment" ใต้ "Verified by the Checker" (staff เท่านั้น · Owner ไม่เห็น) · แท็บ Approval History โชว์ใน Note (DEC-262)', 'checker', 'detail', function (S, api) {
    apprDone(S, api, E1010, 0.9);
    var tk = openTask(S, E1010); toApprover(tk);
    tk.ent.hist[tk.ent.hist.length - 1].internal = 'Slip and amount match the bank statement - OK to approve';
    S.role = 'checker'; S.modal = null; S.sel = E1010; S.view = 'detail'; S.histTab = 'pay';
  });
  R('checker-task-readonly', G.checker, 'ใหม่ 01/12 · Checker · หน้าตรวจคำขอแบบดูอย่างเดียว (คลิกแถวใน To verify) · มีแถบ claim (ข้อความ + ปุ่ม Review) ใต้หัวหน้าเว็บ ไม่มี Send back / Reject / Verify & forward · DEC-336', 'checker', 'dash', function (S, api) {
    var tk = openTask(S, E1010); S.role = 'checker'; S.dashTab = 'queue'; S.modal = null; S.taskI = S.tasks.indexOf(tk); S.taskRo = S.taskI; S.view = 'task';
  });
  R('checker-task-claim-modal', G.checker, 'ใหม่ 01/12 · Checker · กด Review ที่หน้าดูอย่างเดียว → modal Start reviewing this request? (จอง 15 นาที) · Start reviewing = หน้าเปลี่ยนเป็นตัดสินได้ · Cancel = ดูอย่างเดียวต่อ · DEC-336', 'checker', 'dash', function (S, api) {
    var tk = openTask(S, E1010); S.role = 'checker'; S.dashTab = 'queue'; S.taskI = S.tasks.indexOf(tk); S.taskRo = S.taskI; S.view = 'task';
    S.modal = { type: 'ckClaim', idx: S.taskI, name: tk.ent.name, ref: tk.ref, onTask: 1 };
  });

// Screen states of "viewer-overview" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file). Each R(...) call keeps its original comments.
  // DEC-142 stepper: read-only Super Admin only (corrected 17/11)
  R('mx-viewer-task-stepper', G.viewer, 'แก้ 17/11 · Super Admin · แถบสถานะ (stepper) บนหน้ารายละเอียดคำขอ อยู่ขั้น Checker · role อื่นไม่เห็น stepper (DEC-142, DEC-141)', 'approver', 'task', function (S) {
    S.ro = true; S.taskI = 0;
  });
  R('mx-viewer-task-stepper-appraisal', G.viewer, 'แก้ 17/11 · Super Admin · คำขอที่มี Asset ส่งบริษัทประเมิน · stepper 5 ขั้นรวม Appraisal (DEC-142; แก้ 17/11 DEC-174 ไม่ใช้ Labour แล้ว)', 'owner', 'declare', function (S, api) {
    mxAsset(S, api); S.role = 'approver'; S.ro = true; S.view = 'task'; S.taskI = S.tasks.length - 1; S.sel = null;
  });
  R('mx-viewer-task-stepper-pending', G.viewer, 'แก้ 17/11 · Super Admin · stepper บนคำขอที่ Checker ขอปฏิเสธ (อยู่ขั้น Approver) (DEC-142, DEC-133)', 'approver', 'task', function (S) { S.ro = true; mxPend(S, 0); S.taskI = 0; });
  // DEC-141 read-only role
  R('mx-viewer-dash', G.viewer, 'ใหม่ 16/11 · Super Admin · Dashboard ภาพรวม · ป้าย "View only" ที่แถบบน · ไม่มีปุ่มดำเนินการ (DEC-141)', 'approver', 'saApprover', function (S) { S.ro = true; S.dashTab = 'queue'; });   // 25/11 DEC-310: the Approval workspace of the Super Admin (was view 'dash')
  R('mx-viewer-reports', G.viewer, 'ใหม่ 17/11 · Super Admin · Reports + ปุ่ม Export ใช้ได้ (DEC-160 · ตาราง TIN คอลัมน์เดียว DEC-158)', 'approver', 'rep', function (S) { S.ro = true; });
  R('mx-viewer-queue', G.viewer, 'ใหม่ 16/11 · Super Admin · คิวรออนุมัติ (ดูได้ ไม่มีปุ่ม) · คอลัมน์ Submitted + ป้ายอายุ (DEC-141, DEC-143)', 'approver', 'saApprover', function (S) { S.ro = true; S.dashTab = 'queue'; });
  R('mx-viewer-task', G.viewer, 'ใหม่ 16/11 · Super Admin · รายละเอียดคำขอ (ไม่มีปุ่ม Return / Reject / Approve / Preview) (DEC-141)', 'approver', 'task', function (S) { S.ro = true; S.taskI = 1; });
  R('mx-viewer-task-pending', G.viewer, 'ใหม่ 16/11 · Super Admin · รายการที่ Checker ขอปฏิเสธ (เห็นกล่องเหตุผล + โน้ตทั้งสอง ไม่มีปุ่ม Approve/Cancel) (DEC-141, DEC-133)', 'approver', 'task', function (S) { S.ro = true; mxPend(S, 0); S.taskI = 0; S.dashTab = 'rejq'; });
  R('mx-viewer-ent', G.viewer, 'ใหม่ 16/11 · Super Admin · รายชื่อวิสาหกิจทั้งหมด (ค้นหาด้วยชื่อ / TIN)', 'approver', 'ent', function (S) { S.ro = true; });
  R('mx-viewer-detail', G.viewer, 'ใหม่ 16/11 · Super Admin · หน้ารายละเอียดวิสาหกิจ ELN-2025-1018 · การ์ด Capital certificates (ดู/ดาวน์โหลดได้) ไม่มีปุ่มเพิ่มการชำระ (DEC-141, DEC-138)', 'approver', 'detail', function (S) { S.ro = true; S.sel = E1018; });
  // 25/11 DEC-310: the Super Admin sidebar = Dashboard, Search, Maker workspace, Valuation Job, Checker workspace, Approval workspace, Reports; each workspace shows the role's lists, rows open view only, no action buttons
  R('mx-viewer-maker', G.viewer, 'ใหม่ 25/11 · Super Admin · Maker workspace (01/12 DEC-332: ตารางเดียว คำขอที่ยื่นแล้วทุกรายการ กรองด้วย Status) · ดูอย่างเดียว ไม่มีปุ่ม Fix · คลิกแถวเปิดหน้า View (DEC-310)', 'approver', 'saMaker', function (S) { S.ro = true; S.dashTab = 'ret'; });
  R('mx-viewer-valqueue', G.viewer, 'ใหม่ 25/11 · Super Admin · Valuation Job (คิวงานประเมิน) · ดูอย่างเดียว ไม่มีปุ่มดำเนินการ คลิกแถวดูรายละเอียดงาน (DEC-310)', 'approver', 'valQueue', function (S) { S.ro = true; });
  R('mx-viewer-valjob', G.viewer, 'ใหม่ 25/11 · Super Admin · Valuation Job → กดแถว = หน้ารายละเอียดงานประเมิน ดูอย่างเดียว (หน้าเดียวกับที่บริษัทผู้ประเมินกดแถว) ไม่ใช่ modal · Back กลับคิว (DEC-311)', 'approver', 'valjobdetail', function (S) { S.ro = true; S.saFrom = 'valQueue'; S.valRo = true; S.valI = jobIdx(S, 'doing'); });
  R('mx-viewer-checker', G.viewer, 'ใหม่ 25/11 · Super Admin · Checker workspace (To verify / Penalty proofs / Forwarded) · ดูอย่างเดียว ไม่มีปุ่ม Review (DEC-310)', 'approver', 'saChecker', function (S) { S.ro = true; S.dashTab = 'queue'; });
  R('mx-viewer-approver', G.viewer, 'ใหม่ 25/11 · Super Admin · Approval workspace (Pending approval / Pending reject / Penalty proofs) · ดูอย่างเดียว ไม่มีปุ่ม Review (DEC-310)', 'approver', 'saApprover', function (S) { S.ro = true; S.dashTab = 'queue'; });

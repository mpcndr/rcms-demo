// Screen states of "reports" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file). Each R(...) call keeps its original comments.
  R('checker-rep', G.checker, 'แก้ 03/12 (DEC-352) · Checker · รายงาน 1 ติดตามทุนรายเดือน: ชำระสำเร็จ (หน้า Reports มี 5 ประเภท เลือกที่ Report type)', 'checker', 'rep', function (S) { S.rq = null; });
  R('checker-rep-2', G.checker, 'ใหม่ 03/12 (DEC-352) · Checker · รายงาน 2 · ติดตามทุนรายเดือน: เกินกำหนด (Registered date ก่อน/ตั้งแต่ 09/09/2025 + Start date - End date)', 'checker', 'rep', function (S) { S.rq = { type: '2', rs: '2026-12', re: '2026-12', law: 'after', mpOpen: false, mpYear: 2026 }; });
  R('checker-rep-3', G.checker, 'ใหม่ 03/12 (DEC-352) · Checker · รายงาน 3 · ใบแจ้งหนี้ค่าปรับ (Registration date เลือกเดือน)', 'checker', 'rep', function (S) { S.rq = { type: '3', rs: '2026-12', re: '2026-12', law: 'after', mpOpen: false, mpYear: 2026 }; });
  R('checker-rep-4', G.checker, 'ใหม่ 03/12 (DEC-352) · Checker · รายงาน 4 · ติดตามงานและประสิทธิภาพ (Submit date + Task status)', 'checker', 'rep', function (S) { S.rq = { type: '4', rs: '2026-12', re: '2026-12', law: 'after', mpOpen: false, mpYear: 2026 }; });
  R('checker-rep-5', G.checker, 'ใหม่ 03/12 (DEC-352) · Checker · รายงาน 5 · วิสาหกิจและโครงสร้างทุน (Enterprise type, Enterprise status, Start date - End date ว่าง = ทั้งหมด)', 'checker', 'rep', function (S) { S.rq = { type: '5', rs: '2026-12', re: '2026-12', law: 'after', mpOpen: false, mpYear: 2026 }; });

  R('admin-rep', G.admin, 'Admin · รายงาน', 'admin', 'rep');

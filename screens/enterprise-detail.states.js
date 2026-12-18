// Screen states of "enterprise-detail" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file). Each R(...) call keeps its original comments.
  // 17/11 DEC-157: Waive moves to the enterprise detail page (Search Enterprises); patches/zzzzzzzzzzzzzzzz-review-1711 section C
  R('checker-detail-waive', G.checker, 'แก้ 03/12 · Checker · หน้ารายละเอียดวิสาหกิจ ELN-2025-1016 · การ์ด Penalties ไม่มีปุ่ม Waive แล้ว: แสดงป้ายสถานะ (Waive requested / Waive checked) · ไม่มีปุ่ม · กดแถว = Modal ดูข้อมูล ปุ่ม Close อย่างเดียว (DEC-354 · เดิม DEC-157)', 'checker', 'detail', function (S) { S.sel = E1016; S.modal = null; });
  R('checker-detail-waive-modal', G.checker, 'ใหม่ 17/11 · Checker · Modal Waive จากหน้ารายละเอียดวิสาหกิจ (DEC-157 · ปุ่มยืนยันปิดจนกว่าจะกรอกเหตุผล)', 'checker', 'detail', function (S) {
    S.sel = E1016; S.modal = { type: 'pwaive', inv: pendOf(S, E1016)[0].id, reason: '' };
  });
  R('approver-detail-waive', G.approver, 'แก้ 03/12 · Approver · หน้ารายละเอียดวิสาหกิจ ELN-2025-1016 · การ์ด Penalties อ่านอย่างเดียว: กดแถว = Modal ดูข้อมูล (เหตุผล + "Approved by … (Approver)" คนล่าสุด) ปุ่ม Close อย่างเดียว · ในแถวไม่มีบรรทัดเหตุผลแล้ว · ใบที่รอ Approver = ป้าย Waive checked (DEC-354 · เดิม DEC-215)', 'approver', 'detail', function (S) {
    S.sel = E1016; S.modal = null;
    wrSet(S, pendOf(S, E1016)[0].id, 'APPROVED', { reason: 'Flood damage to the factory, owner request approved' });   // 03/12 DEC-354: waived after Checker + Approver
  });
  R('maker-detail-partial', G.maker, 'Maker · รายละเอียดวิสาหกิจ · PARTIAL (ชำระบางส่วน)', 'maker', 'detail', function (S) { S.sel = E1001; });
  R('maker-detail-pending', G.maker, 'Maker · รายละเอียดวิสาหกิจ · PENDING (มีรายการรอตรวจ · ปุ่มแจ้งชำระยังเปิด)', 'maker', 'detail', function (S) { S.sel = E1002; });
  R('maker-detail-1003', G.maker, 'Maker · รายละเอียดวิสาหกิจ · ELN-2025-1003 (รออนุมัติ)', 'maker', 'detail', function (S) { S.sel = E1003; });
  R('maker-detail-overdue', G.maker, 'Maker · รายละเอียดวิสาหกิจ · OVERDUE 150 วัน (ค่าปรับช่วง 2 ค้าง · ปุ่มแจ้งชำระเปิด)', 'maker', 'detail', function (S) { S.sel = E1004; });
  R('maker-detail-overdue-nopay', G.maker, 'ใหม่ 06/11 · Maker · รายละเอียด · ไม่เคยจ่ายทุนเลย เลยกำหนด 76 วัน (ค่าปรับช่วง 1 ค้าง)', 'maker', 'detail', function (S) { S.sel = 'ELN-2025-1013'; });
  R('maker-detail-overdue-t1', G.maker, 'ใหม่ 06/11 · Maker · รายละเอียด · OVERDUE 81 วัน (ค่าปรับช่วง 1 ค้าง · ปุ่มเปิด)', 'maker', 'detail', function (S) { S.sel = E1007; });
  R('maker-detail-overdue-paid', G.maker, 'ใหม่ 06/11 · Maker · รายละเอียด · OVERDUE 132 วัน ค่าปรับ 2 ช่วงจ่ายครบ ทุนยังค้าง (ปุ่มเปิด)', 'maker', 'detail', function (S) { S.sel = 'ELN-2025-1012'; });
  R('maker-detail-overdue-120', G.maker, 'ใหม่ 06/11 · Maker · รายละเอียด · OVERDUE 142 วัน ค่าปรับช่วง 2 ค้าง (ปุ่มเปิด)', 'maker', 'detail', function (S) { S.sel = E1008; });
  R('tr3-maker-detail', G.maker, 'ใหม่ 10/11 · Maker · รายละเอียด · ส่วนทุน 3 ส่วน (การ์ดค่าปรับมีคอลัมน์ส่วนทุน + ประวัติระบุส่วนทุน · ไม่มีตารางส่วนทุน)', 'maker', 'detail', function (S) { S.sel = E1015; });
  R('tr2-maker-detail', G.maker, 'ใหม่ 10/11 · Maker · รายละเอียด · ส่วนทุน 2 ส่วน ใบค่าปรับครบ 4 ใบ', 'maker', 'detail', function (S) { S.sel = E1016; });
  R('maker-detail-suspended', G.maker, 'ใหม่ 06/11 · Maker · รายละเอียด · บริษัทถูกระงับการจดทะเบียนใน eBRS (Registration = Suspended) แต่ทุนยัง Overdue และยังแจ้งชำระได้', 'maker', 'detail', function (S) { S.sel = E1009; });
  R('maker-detail-liquidation', G.maker, 'ใหม่ 06/11 · Maker · รายละเอียด · สถานะจดทะเบียน (eBRS) = Under liquidation (ไม่เกี่ยวกับสถานะทุน) (pill แดง + หมายเหตุ mock) (A20)', 'maker', 'detail', function (S) { S.sel = E1007; ent(S, E1007).regSt = 'UNDER-LIQUIDATION'; });
  R('maker-detail-completed', G.maker, 'Maker · รายละเอียดวิสาหกิจ · COMPLETED (ครบแล้ว)', 'maker', 'detail', function (S) { S.sel = E1005; });
  R('maker-detail-returned', G.maker, 'ใหม่ 06/11 · Maker · รายละเอียดวิสาหกิจ · ถูกตีกลับ (แบนเนอร์ + Internal note + ปุ่ม "View returned item" เลื่อนไปแถวในประวัติ · ไม่มีปุ่มแก้ไขที่การ์ด · คลิกแถว → หน้าแก้ไข)', 'maker', 'detail', function (S) { S.sel = E1006; });
  // 08/12: the returned banner has no Fix for any role; every role sees "View returned item" (opens the Payment request page)
  R('checker-detail-returned', G.checker, 'ใหม่ 08/12 · Checker · หน้าวิสาหกิจที่มีคำขอถูกตีกลับ · แบนเนอร์ไม่มี Fix · ปุ่ม View returned item เปิดหน้า Payment request (ทุก role)', 'checker', 'detail', function (S) { S.sel = E1006; });
  R('approver-detail-returned', G.approver, 'ใหม่ 08/12 · Approver · หน้าวิสาหกิจที่มีคำขอถูกตีกลับ · ปุ่ม View returned item เปิดหน้า Payment request', 'approver', 'detail', function (S) { S.sel = E1006; });
  R('mx-viewer-detail-returned', G.viewer, 'ใหม่ 08/12 · Super Admin · หน้าวิสาหกิจที่มีคำขอถูกตีกลับ (อ่านอย่างเดียว) · ปุ่ม View returned item เปิดหน้า Payment request', 'approver', 'detail', function (S) { S.ro = true; S.sel = E1006; });
  R('maker-detail-rejected', G.maker, 'ใหม่ 06/11 · Maker · รายละเอียดวิสาหกิจ · คำขอถูกปฏิเสธ (แบนเนอร์ + Internal note · ปุ่มแจ้งชำระใหม่เปิด)', 'maker', 'detail', function (S) { S.sel = 'ELN-2025-1014'; });
  R('mx-maker-detail-notes', G.maker, 'ใหม่ 16/11 · Maker · หน้าวิสาหกิจที่ถูกปฏิเสธ · แบนเนอร์ชั้นเจ้าหน้าที่แสดง External + Internal note พร้อมป้าย (Owner เห็นเฉพาะ External) (DEC-139)', 'maker', 'detail', function (S) {
    S.sel = E1004; var e = ent(S, E1004);
    rejectedReq(e, 'CAP-202608-000901', e.cap - e.paid, 'Bank slip is unreadable', 'Checker suspects an altered stamp', '03/08/2026');   // 01/12 D4: the rejected request also has its row + Reject event (before: the banner alone)
  });
  R('ap-ent-tranches', G.approver, 'แก้ 24/11 · Approver · หน้ารายละเอียดวิสาหกิจ ELN-2025-1017 (4 งวด: T1-T3 จ่ายครบ, T4 จ่าย 80 จาก 120) · การ์ดผู้ถือหุ้น อยู่เหนือการ์ด Capital tranches (อ่านอย่างเดียว) · DEC-290 ตัดการ์ด Capital certificates ใช้ Capital tranches', 'approver', 'detail', function (S) { S.sel = E1017; });
  R('ck-ent-tranches', G.checker, 'แก้ 24/11 · Checker · หน้ารายละเอียดวิสาหกิจ ELN-2025-1018 · การ์ด Capital tranches อ่านอย่างเดียว: งวด 1 จ่ายครบ · งวด 2 (เพิ่มทุน) ยังไม่ครบ · DEC-290 ตัดการ์ด Capital certificates ใช้ Capital tranches', 'checker', 'detail', function (S) { S.sel = E1018; });
  /* 18/12 DEC-379: Outstanding = Total - Confirmed - Under review (was Total - Confirmed, DEC-032). A rejected request leaves Under review and its amount is Outstanding again. */
  R('cap-out-review', G.maker, 'ใหม่ 18/12 · Maker · ELN-2025-1002 มีคำขอรอตรวจ 135,000,000: Under Review 135,000,000 · Outstanding = 450,000,000 − 0 − 135,000,000 = 315,000,000 (แถบมีช่วง Under review) (DEC-379)', 'maker', 'detail', function (S) { S.sel = E1002; });
  R('cap-out-after-reject', G.maker, 'ใหม่ 18/12 · Maker · ELN-2025-1002 หลังคำขอถูกปฏิเสธ: Under Review 0 · ยอด 135,000,000 กลับไปอยู่ใน Outstanding = 450,000,000 · Capital & History ยังมีแถวคำขอนั้นสถานะ Rejected (DEC-379)', 'maker', 'detail', function (S) {   // 18/12: rejected like the Reject button does (shared/capital-common.js [data-rvrejok]): the request row stays in Capital & History as Rejected
    S.sel = E1002; var e = ent(S, E1002), why = 'The bank statement does not match the declared amount.';
    S.tasks.filter(function (x) { return x.ent && x.ent.id === E1002; }).forEach(function (x) {
      e.hist.push({ d: '04/08/2026', a: { lo: 'ປະຕິເສດຄຳຂໍ - ' + why, en: 'Request rejected - ' + why }, m: '', v: 0, u: 'ທ. ສີວິໄລ', f: '-', ch: '', internal: '', st: 'rejected', rvBy: 'approver', ref: x.ref });
      e.rvRej = { ref: x.ref, reason: { lo: why, en: why }, internal: '', by: 'ທ. ສີວິໄລ', stage: x.stage, at: '04/08/2026' };
    });
    S.tasks = S.tasks.filter(function (x) { return !(x.ent && x.ent.id === E1002); });
  });
  SCREENS.forEach(function (s) { if (s.id === 'cap-out-review' || s.id === 'cap-out-after-reject') s.fresh = '18/12'; });

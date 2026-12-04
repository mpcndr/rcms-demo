// Screen states of "waive-request" (03/12 DEC-354, shared/waive-request.js) and the payment plans (03/12 DEC-353, shared/declare-form.js) for the screen index (picker).
// Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js; the picker order is screens/_order.json.
// Also marks the picker entries (s.fresh = new today, s.retired = no longer part of the flow: struck through and disabled in both pickers, the state itself is kept).
  var WR_NEW = ' · flow ใหม่ 03/12 (DEC-354)';
  function wrSet(S, id, st, o) {   // a waive request record on penalty invoice id (status stays PENDING unless APPROVED)
    var iv = S.invs.filter(function (x) { return x.id === id; })[0];
    o = o || {};
    iv.wr = { st: st, byName: 'ນ. ຄຳລາ', at: '04/08/2026 10:05', reason: o.reason || 'Factory closed for 3 months after the flood; owner asks for a waiver' };
    if (st !== 'REQUESTED') iv.wr.checker = { name: 'ນ. ສີວິໄລ', at: '04/08/2026 10:40', dec: st === 'REJECTED' && o.by !== 'approver' ? 'REJECT' : 'APPROVE', note: o.ckNote || '' };
    if (st === 'APPROVED' || (st === 'REJECTED' && o.by === 'approver')) iv.wr.approver = { name: 'ຫົວໜ້າພະແນກ', at: '04/08/2026 14:10', dec: st === 'APPROVED' ? 'APPROVE' : 'REJECT', note: o.apNote || '' };
    if (st === 'REJECTED') iv.wr.rejRole = o.by || 'checker';
    if (st === 'APPROVED') { iv.status = 'WAIVED'; iv.waivedBy = 'approver'; iv.waiveReason = iv.wr.reason; iv.waivedAt = '04/08/2026'; }
    S.wrSeeded = true;   // no lazy seed on top of a hand-made state
    return iv;
  }

  /* Maker */
  R('maker-detail-waive', G.maker, 'ใหม่ 03/12 · Maker · รายละเอียดวิสาหกิจ ELN-2025-1016 · การ์ด Penalties: แถว Pending Payment มีปุ่ม Waive (ชื่อเดิม, กดแล้วเป็นการส่งคำขอ) + Upload proof of payment' + WR_NEW, 'maker', 'detail', function (S) { S.sel = E1016; S.wrSeeded = true; });
  R('maker-waive-request-modal', G.maker, 'ใหม่ 03/12 · Maker · Modal Waive penalty แบบเดิม (สรุปใบ + "Full amount is waived" + เหตุผล * · ไม่มีแนบเอกสาร · Confirm ปิดจนกว่าจะกรอกเหตุผล · ป้าย Proposal) · Confirm = ส่งคำขอให้ Checker' + WR_NEW, 'maker', 'detail', function (S) {
    S.sel = E1016; S.wrSeeded = true; S.modal = { type: 'wrreq', inv: 'INV-2026-1223', reason: '' };
  });
  R('maker-detail-waive-pending', G.maker, 'ใหม่ 03/12 · Maker · ใบที่ขอ waive แล้ว = ป้าย Waive requested (รอ Checker) / Waive checked (รอ Approver) ไม่มีปุ่ม' + WR_NEW, 'maker', 'detail', function (S) {
    S.sel = E1016; wrSet(S, 'INV-2026-1223', 'REQUESTED'); wrSet(S, 'INV-2026-1225', 'CHECKED', { reason: 'Late payment caused by the bank system outage in June' });
  });
  R('maker-detail-waive-rejected', G.maker, 'ใหม่ 03/12 · Maker · คำขอถูก Reject = ใบกลับเป็น Pending Payment + ปุ่ม Waive / Upload proof of payment กลับมา · กดแถว = Modal ดูข้อมูล (เหตุผลล่าสุด + ผล "Waive rejected by Checker: …") ปุ่ม Close อย่างเดียว (แจ้ง Owner ให้จ่ายที่หน้างาน)' + WR_NEW, 'maker', 'detail', function (S) {
    S.sel = E1016; wrSet(S, 'INV-2026-1223', 'REJECTED', { ckNote: 'No supporting document for the flood. Please collect the payment from the owner.' });
  });
  /* Checker */
  R('checker-waive-queue', G.checker, 'ใหม่ 03/12 · Checker · workspace แท็บ Waive requests (Pending / Done) · คอลัมน์ Invoice, Enterprise, TIN, Tier, Amount, Requested by, Requested at' + WR_NEW, 'checker', 'dash', function (S) { S.dashTab = 'waivereq'; });
  R('checker-waive-review', G.checker, 'ใหม่ 03/12 · Checker · กดแถว = Modal คำขอ waive แบบอ่านอย่างเดียว (เหมือน Penalty payment proofs): ยอดค่าปรับ + เหตุผลของ Maker + ข้อมูลใบ (ไม่มี History / Waive result เพราะยังไม่มีใครทำ action) · ปุ่ม Review / Close' + WR_NEW, 'checker', 'dash', function (S) {
    S.dashTab = 'waivereq'; window.__rcmsWr.seed(); S.wrRev = null; S.modal = { type: 'wrreview', inv: 'INV-2026-1223' };
  });
  R('checker-waive-claim', G.checker, 'ใหม่ 03/12 · Checker · กด Review = Modal "Start reviewing this request?" (จอง 15 นาที Checker คนอื่นไม่เห็น · Cancel กลับไป modal อ่านอย่างเดียว)' + WR_NEW, 'checker', 'dash', function (S) {
    S.dashTab = 'waivereq'; window.__rcmsWr.seed(); S.wrRev = null; S.modal = { type: 'wrclaim', inv: 'INV-2026-1223' };
  });
  R('checker-waive-decide', G.checker, 'ใหม่ 03/12 · Checker · หลัง Start reviewing = ช่องเหตุผล (บังคับเมื่อ Reject) + Approve (ส่งต่อ Approver) / Reject / Close' + WR_NEW, 'checker', 'dash', function (S) {
    S.dashTab = 'waivereq'; window.__rcmsWr.seed(); S.wrRev = 'INV-2026-1223'; S.modal = { type: 'wrreview', inv: 'INV-2026-1223' };
  });
  R('checker-waive-reject-modal', G.checker, 'ใหม่ 03/12 · Checker · กด Reject โดยไม่ใส่เหตุผล = "Enter the reason before rejecting" (Reject แล้วกลับไปที่ Maker ทันที ไม่มี Cancel reject)' + WR_NEW, 'checker', 'dash', function (S) {
    S.dashTab = 'waivereq'; window.__rcmsWr.seed(); S.wrRev = 'INV-2026-1223'; S.wrErr = true; S.modal = { type: 'wrreview', inv: 'INV-2026-1223' };
  });
  /* Approver */
  R('approver-waive-queue', G.approver, 'ใหม่ 03/12 · Approver · workspace แท็บ Waive requests (เฉพาะใบที่ Checker ผ่านแล้ว)' + WR_NEW, 'approver', 'dash', function (S) { S.dashTab = 'waivereq'; });
  R('approver-waive-review', G.approver, 'ใหม่ 03/12 · Approver · Modal คำขอ waive แบบอ่านอย่างเดียว (Waive result = action ล่าสุดของ Checker) · ปุ่ม Review / Close (เหมือน Penalty payment proofs)' + WR_NEW, 'approver', 'dash', function (S) {
    S.dashTab = 'waivereq'; window.__rcmsWr.seed(); S.wrRev = null; S.modal = { type: 'wrreview', inv: 'INV-2026-1225' };
  });
  R('approver-waive-decide', G.approver, 'ใหม่ 03/12 · Approver · หลัง Review → Start reviewing = ช่องเหตุผล + Approve (ใบเป็น WAIVED) / Reject / Close' + WR_NEW, 'approver', 'dash', function (S) {
    S.dashTab = 'waivereq'; window.__rcmsWr.seed(); S.wrRev = 'INV-2026-1225'; S.modal = { type: 'wrreview', inv: 'INV-2026-1225' };
  });
  R('approver-waive-reject-modal', G.approver, 'ใหม่ 03/12 · Approver · กด Reject โดยไม่ใส่เหตุผล = ข้อความเตือน (Reject แล้วกลับไปที่ Maker ทันที)' + WR_NEW, 'approver', 'dash', function (S) {
    S.dashTab = 'waivereq'; window.__rcmsWr.seed(); S.wrRev = 'INV-2026-1225'; S.wrErr = true; S.modal = { type: 'wrreview', inv: 'INV-2026-1225' };
  });
  /* 03/12 DEC-353: payment plans from the backend list (Pay once 100% / Split into 2 instalments / Custom amount) */
  R('maker-declare-plans', G.maker, 'ใหม่ 03/12 · Maker · แจ้งชำระทุน · ตัวเลือกแผนชำระ 3 แบบจาก backend: Pay once 100% / Split into 2 instalments / Custom amount (DEC-353)', 'maker', 'declare', function (S) { declare(S, E1010); });
  R('maker-declare-custom', G.maker, 'ใหม่ 03/12 · Maker · แจ้งชำระทุน · เลือก Custom amount (กฎจาก backend ยังไม่ยืนยัน: mockup ไม่มีขั้นต่ำ ไม่เกินยอดคงเหลือ) (DEC-353)', 'maker', 'declare', function (S) { declare(S, E1010, 'custom'); });

  /* picker marks: fresh = flow of today, retired = struck through + disabled (kept for reference, not part of the flow any more) */
  var WR_FRESH = ['maker-detail-waive', 'maker-waive-request-modal', 'maker-detail-waive-pending', 'maker-detail-waive-rejected', 'checker-waive-queue', 'checker-waive-review', 'checker-waive-claim', 'checker-waive-decide', 'checker-waive-reject-modal',
    'approver-waive-queue', 'approver-waive-review', 'approver-waive-decide', 'approver-waive-reject-modal', 'maker-declare-plans', 'maker-declare-custom', 'checker-detail-waive', 'checker-task-waive', 'approver-detail-waive', 'approver-task-waive'];
  var WR_RETIRED = { 'checker-waive-modal': 'ตัดออก 03/12: Checker ไม่ waive เองแล้ว (DEC-354 แทน DEC-098)', 'checker-detail-waive-modal': 'ตัดออก 03/12: Checker ไม่ waive เองแล้ว (DEC-354 แทน DEC-157)' };
  SCREENS.forEach(function (s) { if (WR_FRESH.indexOf(s.id) >= 0) s.fresh = '03/12'; if (WR_RETIRED[s.id]) s.retired = WR_RETIRED[s.id]; });

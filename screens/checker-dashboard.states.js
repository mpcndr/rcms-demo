// Screen states of "checker-dashboard" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file). Each R(...) call keeps its original comments.
  R('checker-dash-after-appraisal', G.checker, 'ใหม่ 08/11 · Checker · คิวตรวจ มีคำขอทรัพย์สินที่บริษัทประเมินยืนยันครบแล้ว (ELN-2025-1010 ยอดเป็นราคาประเมิน)', 'checker', 'dash', function (S, api) {
    apprDone(S, api, E1010, 0.9); S.role = 'checker'; S.dashTab = 'queue'; S.view = 'dash';
  });

  /* ---------- Checker ---------- */
  R('checker-dash-queue', G.checker, 'Checker · Dashboard · คิวรอตรวจ (DEC-336: ไม่มีคอลัมน์ Action / ตัวกรอง Submit by · คลิกแถว → หน้ารีวิวดูอย่างเดียว มีปุ่ม Review)', 'checker', 'dash', function (S) { S.dashTab = 'queue'; });
  R('checker-dash-atap', G.checker, 'Checker · Dashboard · ส่งต่อผู้อนุมัติแล้ว', 'checker', 'dash', function (S) { S.dashTab = 'atAp'; });
  R('checker-passed-waiting-tranche', G.checker, 'ใหม่ 19/11 · Checker · Forwarded - pending approval: คำขอแบ่งจ่ายที่ผ่านแล้วแต่ tranche ยังไม่ครบ มี pill Waiting for full tranche (Approver ยังไม่เห็น) (DEC-227)', 'checker', 'dash', function (S) { S.dashTab = 'atAp'; });
  R('mx-ck-atap-pending', G.checker, 'ใหม่ 16/11 · Checker · ส่งต่อผู้อนุมัติแล้ว · รายการที่ขอปฏิเสธโชว์ pill "Reject – awaiting approval" (DEC-133)', 'checker', 'dash', function (S) { mxPend(S, 0); S.dashTab = 'atAp'; });
  // DEC-143 ageing
  R('mx-ck-queue-age', G.checker, 'ใหม่ 16/11 · Checker · คิวรอตรวจ · คอลัมน์ Submitted + ป้ายอายุ 12 วัน (แดง) / 6 วัน (เหลือง) / 2 วัน (ไม่มีป้าย) เรียงเก่าสุดก่อน + legend (DEC-143)', 'checker', 'dash', function (S) { S.dashTab = 'queue'; });

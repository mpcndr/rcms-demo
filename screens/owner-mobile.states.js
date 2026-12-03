// Screen states of "owner-mobile" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file). Each R(...) call keeps its original comments.
  R('owner-mobile', G.owner, 'Owner · มุมมองมือถือ (Mobile preview)', 'owner', 'mycap', function (S) { S.sel = E1001; S.mobile = true; });
  R('owner-mobile-overdue', G.owner, 'ใหม่ 19/11 · Owner · มุมมองมือถือ · มีค่าปรับค้าง (ไม่มีปุ่มจ่าย QR · ไปจ่ายที่ธนาคารแล้วอัปโหลดสลิปใน My Invoices · DEC-211)', 'owner', 'mycap', function (S) { asOwner(S, E1004); S.mobile = true; });

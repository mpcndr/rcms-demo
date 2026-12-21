// Screen states of "maker-declare-payment" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file). Each R(...) call keeps its original comments.
  R('tr3-maker-declare', G.maker, 'ใหม่ 10/11 · Maker · เคาน์เตอร์แจ้งชำระแทนผู้ประกอบการ · เลือกส่วนทุน (3 ส่วน เคสเดียวกับ tr3-owner-declare)', 'maker', 'declare', function (S) { S.sel = E1015; declare(S, E1015); });
  R('maker-declare-resubmit', G.maker, 'ใหม่ 06/11 · Maker · หน้าแก้ไขแล้วส่งใหม่ (กล่องความเห็นผู้ตรวจ + Internal note ด้านบน)', 'maker', 'declare', function (S) { resub(S, E1006); });
  R('maker-declare-full', G.maker, 'Maker · แจ้งชำระทุน · ชำระครั้งเดียว (ฟอร์มว่าง)', 'maker', 'declare', function (S) { declare(S, E1001); });
  R('maker-declare-partial', G.maker, 'Maker · แจ้งชำระทุน · Declare ครั้งที่ 1 ไม่ครบยอด (ยังไม่เคยชำระ)', 'maker', 'declare', function (S) {
    declare(S, E1002, 'partial');
  });
  R('maker-declare-blocks', G.maker, 'Maker · แจ้งชำระทุน · 3 บล็อก (เงินสด/ทรัพย์สิน/แรงงาน · "+ เพิ่มรายการทุน" หายเมื่อครบยอด)', 'maker', 'declare', function (S, api) {
    declare(S, E1001, 'full', blocks(S, api, E1001));
  });
  R('maker-declare-contact-ebrs', G.maker, 'ใหม่ 09/11 · Maker · แจ้งชำระทุน · กล่อง "ข้อมูลติดต่อเจ้าของ" เติมจาก eBRS (อีเมล + เบอร์มือถือ · แก้ไขได้ · hint "From eBRS · editable") วางเหนือส่วน Capital being paid', 'maker', 'declare', function (S) { declare(S, E1001); });
  R('maker-declare-contact-empty', G.maker, 'ใหม่ 09/11 · Maker · แจ้งชำระทุน · กล่อง "ข้อมูลติดต่อเจ้าของ" ว่าง (วิสาหกิจไม่มีอีเมล/มือถือใน eBRS · hint "Not available from eBRS")', 'maker', 'declare', function (S) { declare(S, E1010, 'partial'); });
  R('maker-declare-contact-error', G.maker, 'ใหม่ 09/11 · Maker · แจ้งชำระทุน · กด Submit โดยไม่กรอกอีเมล → error ใต้ช่อง Email (ตรวจตอน Submit เท่านั้น ไม่ตรวจตอน Save draft)', 'maker', 'declare', function (S, api) {
    declare(S, E1010, 'partial'); S.view = 'declare'; api.render();
    if (S.form) S.form.petition = window.__rcmsRv.petMock();   // 10/11: the petition form is required at Submit
    var b = document.getElementById('submitDeclare'); if (b && b.onclick) b.onclick();
  });
  R('maker-declare-summary-pending', G.maker, 'ใหม่ 06/11 · Maker · แจ้งชำระทุน · การ์ดยอดทุนแสดง "Capital Under Review" (ELN-2025-1002 มีรายการรอตรวจ · แจ้งเพิ่มได้ ป้าย Additional payment)', 'maker', 'declare', function (S) { declare(S, E1002); });
  R('maker-declare-first-30', G.maker, 'แก้ 19/11 · Maker · Declare ครั้งที่ 1 ไม่ครบยอด (ขั้นต่ำ 30% ของรอบ DEC-216)', 'maker', 'declare', function (S) { declare(S, E1010, 'partial'); });
  R('modal-chgpay', G.maker, 'Modal ยืนยันเปลี่ยนประเภทการชำระ (ข้อมูลที่กรอกจะหาย)', 'maker', 'declare', function (S, api) {
    var pays = blocks(S, api, E1001).slice(0, 1);
    pays[0].touched = true;
    declare(S, E1001, 'full', pays);
    S.modal = { type: 'chgpay', i: 0, to: 'asset' };
  });
  R('maker-declare-fee-pay', G.maker, 'ใหม่ 24/11 · Maker · แจ้งชำระแทนที่เคาน์เตอร์ · แถว "Submission fee 50,000 LAK" เหนือ Submit · กด Submit แล้วขึ้น QR ให้จ่าย จ่ายแล้วส่งคำขอต่อเอง (01/12) (DEC-253 · ค่าเริ่มต้น 0 LAK = ข้ามขั้นจ่าย)', 'maker', 'declare', function (S, api) {
    S.rwset = S.rwset || window.__rcmsRv.rwInit(); S.rwset.subFee = 50000;
    declare(S, E1001, 'full', blocks(S, api, E1001).slice(0, 1));
  });
  SCREENS.forEach(function (s) { if (s.id === 'maker-declare-fee-pay') s.retired = 'ตัดออก 21/12: ไม่มีแถว Submission fee เหนือปุ่ม Submit และไม่มี QR แล้ว อัปโหลดสลิปใน modal หลังกด Submit (DEC-383)'; });   // 21/12 DEC-383

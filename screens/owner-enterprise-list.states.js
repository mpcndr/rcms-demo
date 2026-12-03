// Screen states of "owner-enterprise-list" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file). Each R(...) call keeps its original comments.
  /* ---------- Owner ---------- */
  R('owner-list', G.owner, 'Owner · รายการวิสาหกิจของฉัน (หน้าแรก)', 'owner', 'dash');
  R('owner-regfee-locked', G.owner, 'ใหม่ 18/11 (แก้ 19/11) · Owner · ยังไม่จ่ายค่าลงทะเบียน 300,000 LAK: เห็นแค่หน้า interstitial ไม่มี sidebar ไม่มีข้อมูล My Registered Capital · header โลโก้ + Log out · การ์ดกลาง: ไอคอนล็อก, Registration fee required, 300,000 LAK, QR APB ขนาดเล็ก, สถานะรอชำระ · จ่ายด้วย QR ตรงถึง APB ไม่มีอัปโหลดสลิป (demo: คลิก QR = จำลองจ่าย แล้วเข้า dashboard ปกติ) (DEC-221, DEC-222; แทน DEC-205 popup, DEC-219)', 'owner', 'dash', function (S) { S.regFee = 'unpaid'; });
  R('owner-regfee-check-notfound', G.owner, 'ใหม่ 19/11 · Owner · หน้าคั่น: กด Check payment status แล้วยังไม่พบการชำระ (DEC-234)', 'owner', 'dash', function (S) { S.regFee = 'unpaid'; S.rfNotFound = 1; });

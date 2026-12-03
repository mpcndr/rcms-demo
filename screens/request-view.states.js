// Screen states of "request-view" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file). Each R(...) call keeps its original comments.
  R('owner-tx', G.owner, 'Owner · รายละเอียดธุรกรรมจากประวัติ', 'owner', 'tx', function (S) {
    S.sel = E1001; S.tx = { ent: E1001, idx: 0, back: 'mycap' };
  });
  R('owner-tx-returned', G.owner, 'ใหม่ 07/11 · Owner · หน้า View คำขอที่ถูกส่งกลับ (กล่องความเห็นผู้ตรวจ + ปุ่ม Edit มุมขวาบน)', 'owner', 'tx', function (S) {
    asOwner(S, E1006); S.tx = { ent: E1006, idx: lastRowIdx(S, E1006), back: 'mycap' };
  });
  R('owner-view-over-appraisal', G.owner, 'ใหม่ 19/11 · Owner · หน้า View คำขอหลังประเมิน ราคาประเมิน 625M เกินทุน Asset คงเหลือ 500M → กล่องข้อความแจ้ง (นับเป็นทุน 500M ส่วนเกิน 125M ไม่นับ) ไม่มีปุ่มขอเพิ่มทุน · DEC-213', 'owner', 'tx', function (S, api) {
    overApprNow(S, api); S.role = 'owner'; S.sel = E1010; S.modal = null; S.tx = { ent: E1010, idx: lastRowIdx(S, E1010), back: 'mycap' }; S.view = 'tx';
  });
  R('owner-view-under-appraisal', G.owner, 'ใหม่ 25/11 · Owner · หน้า View คำขอหลังประเมิน ราคาประเมิน 400M ต่ำกว่าที่แจ้ง 500M → นับเป็นทุน 400M · รายการทรัพย์สินมีช่อง Shortfall (สีจาง) 100M', 'owner', 'tx', function (S, api) {
    apprDone(S, api, E1010, 0.8); S.role = 'owner'; S.sel = E1010; S.modal = null; S.tx = { ent: E1010, idx: lastRowIdx(S, E1010), back: 'mycap' }; S.view = 'tx';
  });
  R('owner-view-payment-groups', G.owner, 'ใหม่ 25/11 · Owner · หน้า View คำขอ 5 รายการแยกกลุ่ม Cash → Asset → Labour → Other (หัวกลุ่ม + จำนวน + ยอดรวมกลุ่ม · เลขรายการเริ่มใหม่ทุกกลุ่ม) · ที่ดินประเมินเท่ายอดที่แจ้ง (ประเมินเกินต้อง Reject ตาม DEC-302 ไม่มีช่อง Excess value แล้ว) · ทรัพย์สินประเภท Other ประเมินต่ำกว่า (Shortfall)', 'owner', 'tx', function (S, api) {
    multiItemNow(S, api, E1010, true); S.role = 'owner';
    var factors = [1, 0.8, 1];
    S.valjobs.filter(function (j) { return j.rvTaskRef && j.part && !j.seeded; }).forEach(function (j, n) { j.amt = Math.round(j.amt * factors[n]); window.__rcmsRv.jobDone(j); });
    S.role = 'owner'; S.sel = E1010; S.modal = null; S.tx = { ent: E1010, idx: lastRowIdx(S, E1010), back: 'mycap' }; S.view = 'tx';
  });
  R('owner-tx-history', G.owner, 'ใหม่ 25/11 · Owner · หน้า View คำขอ · การ์ด History (DEC-299) เปิดอยู่ · แถว Owner edit and resubmit ขยาย: cash 120M (เดิม 100M) · cash ใหม่ 30M · รถยนต์ 50M ถูกลบ · ไม่เห็น note ภายในของ Checker', 'owner', 'tx', function (S, api) {
    storyNow(S, api, true); S.role = 'owner'; S.sel = E1010; S.modal = null; S.tx = { ent: E1010, idx: lastRowIdx(S, E1010), back: 'mycap' }; S.view = 'tx';
    S.rqHistOpen = {}; S.rqHistOpen[S.rqStory] = true; S.rqHistRow = {}; S.rqHistRow[S.rqStory + '|2'] = true;
  });
  R('owner-tx-asset-returned', G.owner, 'ใหม่ 09/11 · Owner · หน้า View คำขอที่มีทรัพย์สินถูกตีกลับ (แถวสถานะ Pending Appraisal · ป้าย Returned + เหตุผลที่รายการ · แบนเนอร์ + ปุ่ม Edit)', 'owner', 'tx', function (S, api) {
    assetReturnedNow(S, api); S.tx = { ent: E1010, idx: lastRowIdx(S, E1010), back: 'mycap' }; S.view = 'tx';
  });
  R('owner-tx-multi-items', G.owner, 'ใหม่ 09/11 · Owner · หน้า View คำขอที่มี 5 รายการทุน (เงินสด 1 · แรงงาน 1 · ทรัพย์สิน 3 รอบริษัทประเมิน)', 'owner', 'tx', function (S, api) {
    multiItemNow(S, api); S.tx = { ent: E1010, idx: lastRowIdx(S, E1010), back: 'mycap' }; S.view = 'tx';
  });
  R('maker-tx', G.maker, 'Maker · รายละเอียดธุรกรรมจากประวัติ', 'maker', 'tx', function (S) {
    S.sel = E1001; S.tx = { ent: E1001, idx: 0, back: 'detail' };
  });
  R('maker-tx-returned', G.maker, 'ใหม่ 07/11 · Maker · หน้า View คำขอที่ถูกส่งกลับ (ความเห็นผู้ตรวจ + Internal note + ปุ่ม Edit แบบข้อความล้วน ไม่มีไอคอน · แก้ 01/12 DEC-335: กด Edit → modal ยืนยันก่อนเข้าฟอร์มแก้ไข · เปิดจากตาราง Maker workspace)', 'maker', 'tx', function (S) {
    S.sel = E1006; S.tx = { ent: E1006, idx: lastRowIdx(S, E1006), back: 'dash', ro: true };
  });
  R('checker-tx-returned', G.checker, 'ใหม่ 07/11 · Checker · หน้า View คำขอที่ถูกส่งกลับ จากแท็บ Capital ของหน้าวิสาหกิจ (ไม่มีปุ่ม Edit)', 'checker', 'tx', function (S) {
    S.sel = E1006; S.tx = { ent: E1006, idx: lastRowIdx(S, E1006), back: 'detail' };
  });

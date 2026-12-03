// Screen states of "maker-dashboard" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file). Each R(...) call keeps its original comments.

  /* ---------- Maker ---------- */
  R('maker-dash-ret', G.maker, 'แก้ 01/12 · Maker · Maker workspace ตารางเดียว: คำขอที่ยื่นแล้วทุกรายการ ไม่มีแท็บ / ไม่มีตัวเลขหลังชื่อการ์ด / ไม่มีคอลัมน์ Action (DEC-332, DEC-335) · คลิกแถวไหนก็เปิดหน้า View ดูอย่างเดียว · ตัวกรอง Status แทน Returned by', 'maker', 'dash', function (S) { S.dashTab = 'ret'; });
  R('maker-claim-modal', G.maker, 'แก้ 01/12 · Maker · กดปุ่ม Edit บนหน้า View ของคำขอที่ถูกส่งกลับ → modal ยืนยัน "Start editing this request?" (DEC-335/306): จองรายการ 15 นาที Maker คนอื่นไม่เห็น · Start editing → หน้าแก้ไข · Cancel → อยู่หน้า View', 'maker', 'tx', function (S) { S.sel = E1006; S.tx = { ent: E1006, idx: lastRowIdx(S, E1006), back: 'dash', ro: true }; S.modal = { type: 'mkClaim', first: 1 }; });
  R('maker-draft-view', G.maker, 'ใหม่ 08/11 · Maker · หน้า Draft view จากแท็บ Capital ของวิสาหกิจ (01/12 DEC-332: Maker workspace ไม่มีแท็บ Drafts แล้ว · Back → หน้าวิสาหกิจ · Edit/Delete draft)', 'maker', 'tx', function (S, api) {
    makerDraftsSeed(S, api, 4); S.sel = E1003; S.tx = { ent: E1003, draft: 'DRF-1003', back: 'detail' };
  });

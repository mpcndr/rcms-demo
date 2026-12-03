// Screen states of "external-portal" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file). Each R(...) call keeps its original comments.
  /* ---------- External agency ---------- */
  R('external-portal', G.external, 'External agency · พอร์ทัลดูข้อมูลวิสาหกิจ', 'external', 'portal');
  R('external-portal-detail', G.external, 'ใหม่ 17/11 · External agency · View detail ของวิสาหกิจ (อ่านอย่างเดียว · ไม่มี Download PDF · กดแถวหรือปุ่ม View) (DEC-161)', 'external', 'detail', function (S) { S.sel = 'ELN-2025-1001'; });

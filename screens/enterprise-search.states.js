// Screen states of "enterprise-search" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file). Each R(...) call keeps its original comments.
  R('maker-ent', G.maker, 'Maker · ค้นหาวิสาหกิจ (ทั้งหมด)', 'maker', 'ent');
  R('maker-ent-overdue', G.maker, 'Maker · ค้นหาวิสาหกิจ (กรองเกินกำหนด)', 'maker', 'ent', function (S) { S.tab = 'OVERDUE'; });
  R('maker-ent-adv', G.maker, 'Maker · ค้นหาขั้นสูง (กรองประเภทวิสาหกิจ) · 01/12 ไม่มีตัวกรอง ISIC / Province (DEC-330)', 'maker', 'ent', function (S) {
    S.adv.etype = S.ents[0].type.lo;
  });
  R('checker-ent', G.checker, 'Checker · ค้นหาวิสาหกิจ', 'checker', 'ent');
  // DEC-134 TIN
  R('mx-tin-ent-maker', G.maker, 'ใหม่ 16/11 · Maker · รายชื่อวิสาหกิจ · เลขทะเบียนเปลี่ยนเป็น TIN (หัวตาราง + ค่า 10 หลัก + ช่องค้นหา) + คอลัมน์ Cash / Asset / Labour ของทุนจดทะเบียน (DEC-134, DEC-135)', 'maker', 'ent');
  R('admin-ent', G.admin, 'Admin · ค้นหาวิสาหกิจ', 'admin', 'ent');

// Screen states of "owner-invoices" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file). Each R(...) call keeps its original comments.
  R('tr3-owner-notif', G.owner, 'ใหม่ 10/11 · Owner · แจ้งเตือนอีเมล (กระดิ่ง) · เตือนก่อนครบกำหนด 30 วัน (ส่วนที่ 3) · เกินกำหนด 60 วันก่อนมีค่าปรับ (ส่วนที่ 2) · ออกใบแจ้งหนี้ค่าปรับช่วง 1 และ 2 (ส่วนที่ 1)', 'owner', 'mycap', function (S) { asOwner(S, E1015); S.bell = true; });
  R('tr3-owner-invoices', G.owner, 'ใหม่ 10/11 · Owner · My Invoices · ค่าปรับต่อส่วนทุน (chip ส่วนทุน + ช่วง) ส่วนที่ 2 และ 3 ยังไม่มีใบ · แบนเนอร์จัดกลุ่มรายส่วนทุน', 'owner', 'mycap', function (S) { asOwner(S, E1015); scrollInv(); });
  R('owner-invoices-system-fees', G.owner, 'ใหม่ 19/11 · Owner · My Invoices · ใบแจ้งหนี้ค่าธรรมเนียมระบบ: Owner registration fee 300,000 (PAID · View receipt) + E-receipt 100,000 (PENDING · ปุ่ม Upload proof of payment ไม่มี QR) (DEC-204 / DEC-211)', 'owner', 'mycap', function (S) {
    asOwner(S, E1015); var T = window.__rcmsFeeSlips.invTitle;
    S.invs.push({ id: 'INV-REG-2026-0001', ent: E1015, kind: 'sysfee', title: T.reg, amt: 300000, due: '10/11/2026', status: 'PAID', paidAt: '10/11/2026', receipt: 'RCP-2026-0731', channel: 'qr' },
      { id: 'INV-ERC-2026-0001', ent: E1015, kind: 'sysfee', title: T.erc, amt: 100000, due: '25/11/2026', status: 'PENDING', paidAt: null, receipt: null, channel: '' });
    scrollInv();
  });
  R('tr2-owner-invoices', G.owner, 'ใหม่ 10/11 · Owner · My Invoices · 4 ใบค่าปรับ (ส่วนที่ 1: ช่วง 1 จ่ายแล้ว + ช่วง 2 ค้าง · ส่วนที่ 2: ช่วง 1 + ช่วง 2 ค้าง)', 'owner', 'mycap', function (S) { asOwner(S, E1016); scrollInv(); });
  R('owner-pen-actions', G.owner, 'ใหม่ 19/11 · Owner · My Invoices แยกคอลัมน์ Status (ป้ายอย่างเดียว) กับ Action · ค้างจ่าย = Upload proof of payment อย่างเดียว (ไม่มี Pay by QR · DEC-211) · จ่ายแล้ว = ปุ่ม View receipt · Waived / ส่งหลักฐานแล้ว = ไม่มีปุ่ม', 'owner', 'mycap', function (S) {
    asOwner(S, E1016); scrollInv();
  });

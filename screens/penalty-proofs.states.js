// Screen states of "penalty-proofs" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file). Each R(...) call keeps its original comments.
  /* 19/11 DEC-212: penalty payment proofs have their own review menu (patches/zzzzzzzzzzzzzzzzzzzzzzzzzzzzz-penalty-proofs-2026-11-19.js); seeds 1201 owner / 1204 maker pending, 1205 checked */
  R('checker-pen-proofs', G.checker, 'ใหม่ 19/11 · Checker · แท็บ Penalty proofs ใน workspace (23/11 DEC-283) · รายการหลักฐานชำระค่าปรับรอตรวจ (Owner / Maker อัปโหลด) · แท็บ Pending / Done · DEC-212', 'checker', 'dash', function (S) { S.dashTab = 'penproofs'; });
  R('checker-pen-proof-review', G.checker, 'ใหม่ 19/11 · Checker · Modal หลักฐานชำระค่าปรับ ดูอย่างเดียว (คลิกแถว) · มีปุ่ม Review (ไม่มี Approve / Reject จนกว่าจะกดรับงาน) · DEC-336', 'checker', 'dash', function (S) { S.dashTab = 'penproofs'; S.modal = { type: 'ppvreview', id: 'INV-2026-1201' }; });
  R('checker-pen-proof-claim', G.checker, 'ใหม่ 01/12 · Checker · modal ยืนยันก่อน Review หลักฐานชำระค่าปรับ: จอง 15 นาที Checker คนอื่นไม่เห็น · Start reviewing / Cancel · DEC-336', 'checker', 'dash', function (S) { S.dashTab = 'penproofs'; S.modal = { type: 'ppvClaim', id: 'INV-2026-1201' }; });
  R('checker-pen-proof-decide', G.checker, 'ใหม่ 01/12 · Checker · หลังกด Start reviewing: modal มี Approve (ใบค่าปรับ PAID + ออกใบเสร็จ) / Reject (ต้องมีเหตุผล) ตัดสินจบที่ Checker ไม่มีขั้น Approver · DEC-336 / DEC-337', 'checker', 'dash', function (S) { S.dashTab = 'penproofs'; S.ppvRev = 'INV-2026-1201'; S.modal = { type: 'ppvreview', id: 'INV-2026-1201' }; });
  R('owner-pen-proof-rejected', G.owner, 'ใหม่ 19/11 · Owner · My Invoices ของ ELN-2025-1007 · หลักฐานถูกปฏิเสธ = ป้าย Due + เหตุผล + ปุ่ม Upload proof กลับมา · DEC-212', 'owner', 'mycap', function (S) {
    asOwner(S, 'ELN-2025-1007');
    var iv = S.invs.filter(function (x) { return x.id === 'INV-2026-1201'; })[0];
    iv.pr = { st: 'REJECTED', by: 'owner', file: 'bank-slip.pdf', note: '', at: '03/08/2026 09:10', reason: 'The slip amount does not match the invoice (500,000 LAK).', rejRole: 'checker', trail: [{ who: 'owner', act: 'up', at: '03/08/2026 09:10' }, { who: 'checker', act: 'reject', at: '03/08/2026 14:00', name: 'FE0000004', reason: 'The slip amount does not match the invoice (500,000 LAK).' }] };
    iv.status = 'PENDING'; delete iv.proofFile;   // 23/12: a rejected proof puts the invoice back to Pending Payment (as the Checker's Reject)
    scrollInv();
  });
  R('maker-pen-proof', G.maker, 'ใหม่ 16/11 · Maker · รายละเอียดวิสาหกิจ ELN-2024-1004 · แถวค่าปรับที่ค้างมีปุ่ม "อัปโหลดหลักฐานการชำระ" (walk-in · เป็นการกระทำเดียวของ Maker กับค่าปรับ) (DEC-099)' + PF, 'maker', 'detail', function (S) { S.sel = E1004; });
  R('maker-pen-proof-modal', G.maker, 'ใหม่ 16/11 · Maker · Modal อัปโหลดหลักฐานการชำระค่าปรับ (แนบ bank-slip.pdf แล้ว · ปุ่มยืนยันเปิด) (DEC-099)' + PF, 'maker', 'detail', function (S) {
    S.sel = E1004; S.modal = { type: 'pproof', inv: pendOf(S, E1004)[0].id, file: 'bank-slip.pdf', note: '' };
  });
  R('maker-pen-proof-pending', G.maker, 'ใหม่ 16/11 · Maker · ค่าปรับ 1 ใบส่งหลักฐานแล้ว = ป้าย "Proof sent · pending check" ไม่มีปุ่ม (ไม่มีขั้นตอนตรวจ) (DEC-099)' + PF, 'maker', 'detail', function (S) {
    S.sel = E1004; proofSent(S, E1004);
  });
  R('owner-pen-proof-pending', G.owner, 'ใหม่ 16/11 · Owner · My Invoices ของ ELN-2024-1004 · ค่าปรับที่ Maker ส่งหลักฐานแล้ว = ป้าย "Proof sent · pending check" และไม่มีปุ่ม (DEC-099 / DEC-211)' + PF, 'owner', 'mycap', function (S) {
    asOwner(S, E1004); proofSent(S, E1004); scrollInv();
  });
  R('owner-pen-proof-modal', G.owner, 'ใหม่ 16/11 · Owner · กด Upload proof of payment ที่ค่าปรับ = modal เดียวกับฝั่ง Maker (แนบไฟล์แล้ว) (DEC-099)' + PF, 'owner', 'mycap', function (S) {
    asOwner(S, E1016); scrollInv(); S.modal = { type: 'pproof', inv: pendOf(S, E1016)[0].id, file: 'bank-slip.pdf', note: '' };
  });

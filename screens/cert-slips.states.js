// Screen states of "cert-slips" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file).
  /* 17/12 DEC-377: capital certificate by payment slip (screens/cert-slips.js). certReq(S, eid, st) puts an open request on the enterprise (ownCert: screens/owner-capital-detail.states.js) */
  function certReq(S, eid, st, reason) {
    var id = 'INV-CRT-2026-0050';
    var iv = { id: id, ent: eid, kind: 'certfee', title: { en: 'Capital certificate fee', lo: 'ຄ່າທຳນຽມໃບຢັ້ງຢືນທຶນ' }, amt: 100000, due: '04/08/2026', proofAt: '04/08/2026',
      status: st === 'APPROVED' ? 'PAID' : st === 'REJECTED' ? 'PENDING' : 'PROOF_SENT',
      iss: '04/08/2026', due: '03/09/2026', tr: 'T1',
      cs: { st: st, by: 'owner', name: '990000001005', file: 'payment-slip.pdf', note: 'Transferred from BCEL One', at: '04/08/2026 09:30', reason: reason || '',
        trail: [{ act: 'up', at: '04/08/2026 09:30', name: '990000001005' }].concat(st === 'PENDING' ? [] : [{ act: st === 'APPROVED' ? 'approve' : 'reject', at: '04/08/2026 14:10', name: 'FE0000004', reason: reason || '' }]) } };
    if (st === 'APPROVED') { iv.paidAt = '04/08/2026'; iv.receipt = 'RCP-CRT-2026-0050'; iv.channel = 'transfer'; iv.certNo = 'CERT-2025-1005-T1'; }
    S.invs.push(iv); ent(S, eid).certReq = id;
  }
  R('owner-cert-upload', G.owner, 'ใหม่ 17/12 · Owner · กด Request certificate = modal Capital certificate "Upload payment slip" (ไม่มี QR) · ช่องอัปโหลดสลิป + Note (ไม่บังคับ) · ปุ่ม Back / Request certificate · ไม่แนบสลิปแล้วกด = ข้อความแดงใต้ช่อง (DEC-377)', 'owner', 'mycap', function (S) { ownCert(S); S.modal = { type: 'certup', ent: E1005 }; });
  R('owner-cert-upload-file', G.owner, 'ใหม่ 17/12 · Owner · แนบสลิปแล้ว (payment-slip.pdf · กด ✕ เอาออกได้) + ใส่ Note · กด Request certificate = ส่งให้ Checker + toast "Payment slip sent" แล้วขึ้น modal รอ Checker ทันที (DEC-377)', 'owner', 'mycap', function (S) { ownCert(S); S.modal = { type: 'certup', ent: E1005, file: 'payment-slip.pdf', note: 'Transferred from BCEL One' }; });
  R('owner-cert-waiting', G.owner, 'ใหม่ 17/12 · Owner · ส่งสลิปแล้ว รอ Checker อนุมัติ: กด Request certificate = modal แจ้งว่ารอ Checker (เลขใบแจ้งหนี้ + เวลาที่อัปโหลด) · Close · My Invoices ยังไม่มีแถวค่าธรรมเนียม (ขึ้นเมื่อ Checker อนุมัติแล้ว) (DEC-377)', 'owner', 'mycap', function (S) { ownCert(S); certReq(S, E1005, 'PENDING'); S.modal = { type: 'certwait', ent: E1005 }; });
  R('owner-cert-rejected', G.owner, 'ใหม่ 17/12 · Owner · Checker ปฏิเสธสลิป: กด Request certificate = modal อัปโหลดสลิปอีกครั้ง มีแบนเนอร์แดงแบบเดียวกับคำขอที่ถูกปฏิเสธ (Payment slip … was rejected on … · Reason: … · Upload a new slip…) · ส่งใหม่ใช้ใบแจ้งหนี้เดิม แล้วไปหน้ารอ Checker (DEC-377)', 'owner', 'mycap', function (S) { ownCert(S); certReq(S, E1005, 'REJECTED', 'The slip amount does not match the certificate fee (100,000 LAK).'); S.modal = { type: 'certup', ent: E1005 }; });
  R('checker-cert-slips', G.checker, 'ใหม่ 17/12 · Checker · แท็บ Certificate fee slips ต่อจาก Penalty proofs · การ์ด Certificate fee slips · Pending | Done · คอลัมน์ Enterprise / Invoice no. / Amount (LAK) / Uploaded at / Status (DEC-377)', 'checker', 'dash', function (S) { S.dashTab = 'certslips'; });
  R('checker-cert-slip-review', G.checker, 'ใหม่ 17/12 · Checker · คลิกแถว = modal สลิปค่าธรรมเนียมใบยืนยัน: ไฟล์สลิป + Enterprise, Invoice no., Tranche, Amount, Issued, Due (+30 วัน), Uploaded by, Uploaded at, Uploader note, History · Approve (ใบแจ้งหนี้ PAID, Owner ดาวน์โหลดได้) / Reject (ต้องมีเหตุผล) (DEC-377)', 'checker', 'dash', function (S) { S.dashTab = 'certslips'; S.modal = { type: 'csreview', id: 'INV-CRT-2026-0101' }; });
  R('checker-cert-slips-done', G.checker, 'ใหม่ 17/12 · Checker · Certificate fee slips แท็บ Done (อนุมัติ / ปฏิเสธแล้ว) (DEC-377)', 'checker', 'dash', function (S) { S.dashTab = 'certslips'; S.csTab = 'done'; });
  R('checker-cert-slip-reject-err', G.checker, 'ใหม่ 17/12 · Checker · กด Reject โดยไม่ใส่เหตุผล = ข้อความแดง "Enter the reason before rejecting" ใต้ช่อง ไม่ส่ง (DEC-377)', 'checker', 'dash', function (S) { S.dashTab = 'certslips'; S.csErr = true; S.csReason = ''; S.modal = { type: 'csreview', id: 'INV-CRT-2026-0101' }; });
  R('checker-cert-slip-reject-reason', G.checker, 'ใหม่ 17/12 · Checker · ใส่เหตุผลแล้ว พร้อมกด Reject (สลิปกลับไปให้ Owner อัปโหลดใหม่ · toast "Slip rejected - the Owner can upload again") (DEC-377)', 'checker', 'dash', function (S) { S.dashTab = 'certslips'; S.csErr = false; S.csReason = 'The slip amount does not match the certificate fee (100,000 LAK).'; S.modal = { type: 'csreview', id: 'INV-CRT-2026-0101' }; });
  R('checker-cert-slip-rejected', G.checker, 'ใหม่ 17/12 · Checker · แท็บ Done · สลิปที่ปฏิเสธแล้ว: ป้าย Rejected + แถว Reject reason + History "Rejected" · ไม่มีปุ่ม Approve / Reject (DEC-377)', 'checker', 'dash', function (S) { S.dashTab = 'certslips'; S.csTab = 'done'; S.modal = { type: 'csreview', id: 'INV-CRT-2026-0099' }; });
  R('owner-cert-rejected-inv', G.owner, 'ตัดออก 17/12 · Owner · หลัง Checker ปฏิเสธสลิป My Invoices ไม่แสดงแถวค่าธรรมเนียม (เหตุผลอยู่ใน modal อัปโหลดของ Request certificate) (DEC-377)', 'owner', 'mycap', function (S) { ownCert(S); certReq(S, E1005, 'REJECTED', 'The slip amount does not match the certificate fee (100,000 LAK).'); scrollInv(); });
  /* picker marks (17/12): the QR modal of the certificate fee is no longer part of the flow (struck through, the state is kept) */
  SCREENS.forEach(function (s) {
    if (s.id === 'owner-cert-qr') s.retired = 'ตัดออก 17/12: ไม่มี QR ค่าธรรมเนียมใบยืนยันแล้ว อัปโหลดสลิปแทน (DEC-377)';
    if (s.id === 'owner-cert-rejected-inv') s.retired = 'ตัดออก 17/12: My Invoices ไม่แสดงค่าธรรมเนียมใบยืนยันที่ยังไม่อนุมัติ (DEC-377)';
    if (/^(owner-cert-(upload|upload-file|waiting|rejected|modal)|checker-cert-slip)/.test(s.id)) s.fresh = '17/12';
  });

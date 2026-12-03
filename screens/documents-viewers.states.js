// Screen states of "documents-viewers" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file). Each R(...) call keeps its original comments.
  R('owner-ereceipt-request', G.owner, 'แก้ 19/11 · Owner · Modal Request e-Receipt ขั้น ask: ค่าธรรมเนียม 100,000 LAK ส่งไปอีเมล + พรีวิวแถวที่เลือก (วันที่ / activity / ยอด) · Cancel / Next (DEC-223, DEC-221)', 'owner', 'mycap', function (S) { asOwner(S, E1001); S.modal = { type: 'erq', step: 'ask', ent: E1001, row: '0' }; });
  R('owner-ereceipt-qr', G.owner, 'แก้ 19/11 · Owner · Modal Request e-Receipt ขั้น QR: QR APB ขนาดเล็ก 100,000 LAK + Scan with your APB banking app + รอชำระ · demo คลิก QR = จำลองจ่าย · ปุ่ม Back (DEC-223, DEC-221)', 'owner', 'mycap', function (S) { asOwner(S, E1001); S.modal = { type: 'erq', step: 'qr', ent: E1001, row: '0' }; });
  R('owner-ereceipt-sent', G.owner, 'แก้ 19/11 · Owner · Modal Request e-Receipt ขั้น sent: Payment received · e-Receipt ถูกส่งไปอีเมล Owner · ใบแจ้งหนี้ e-receipt เป็น PAID ใน My Invoices (View receipt) ไม่มีอัปโหลดสลิป (DEC-223, DEC-221)', 'owner', 'mycap', function (S) { asOwner(S, E1001); S.modal = { type: 'erq', step: 'sent', ent: E1001, row: '0' }; });
  R('owner-ereceipt-doc', G.owner, 'ใหม่ 18/11 · Owner · เอกสาร e-receipt ฉบับร่าง (สรุปรายการชำระที่อนุมัติสะสมถึงวันนี้ · ผู้ลงนามยังไม่ทราบ รอ Q-tim-75 · DEC-204)', 'owner', 'ereceipt', function (S) { asOwner(S, E1001); });
  R('modal-receipt-paid', G.owner, 'Modal ใบเสร็จ · ชำระแล้ว (PAID)', 'owner', 'mycap', function (S) {
    S.sel = E1001; S.modal = { type: 'receipt', inv: INV_PAID };
  });
  R('modal-receipt-refunded', G.owner, 'Modal ใบเสร็จ · คืนเงินแล้ว (REFUNDED)', 'owner', 'mycap', function (S) {
    S.sel = E1001; S.invs.filter(function (x) { return x.id === INV_PAID; })[0].status = 'REFUNDED';
    S.modal = { type: 'receipt', inv: INV_PAID };
  });
  R('modal-receipt-staff', G.checker, 'Modal ใบเสร็จ (มุมมองเจ้าหน้าที่ มีปุ่มคืนเงิน)', 'checker', 'fin', function (S) {
    S.finTab = 'rec'; S.modal = { type: 'receipt', inv: INV_PAID };
  });
  R('approver-cert-original', G.approver, 'Approver · ใบรับรองการฝากทุน (ต้นฉบับ)', 'approver', 'cert', function (S) { S.sel = E1005; S.certCopy = false; });
  R('approver-cert-copy', G.approver, 'Approver · ใบรับรองการฝากทุน (สำเนา)', 'approver', 'cert', function (S) { S.sel = E1005; S.certCopy = true; });
  R('mx-ap-cert-signed-viewer', G.approver, 'ใหม่ 16/11 · Approver · ตัวดู PDF ใบรับรองแบบลงนามแล้ว (ลายเซ็น + ตราประทับ ไม่มีลายน้ำ)', 'approver', 'dash', function (S) {
    S.dashTab = 'queue'; S.modal = { type: 'certPreview', cert: mxCert(S, 1, true), signed: true };
  });

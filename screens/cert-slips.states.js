// Screen states of "cert-slips" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file).
  /* 17/12 DEC-377: capital certificate by payment slip (screens/cert-slips.js). certReq(S, eid, st) puts an open request on the enterprise (ownCert: screens/owner-capital-detail.states.js) */
  function certReq(S, eid, st, reason, no) {
    var id = 'INV-CRT-2026-0050';
    var iv = { id: id, ent: eid, kind: 'certfee', title: { en: 'Capital certificate fee', lo: 'ຄ່າທຳນຽມໃບຢັ້ງຢືນທຶນ' }, amt: 100000, due: '04/08/2026', proofAt: '04/08/2026',
      status: st === 'APPROVED' ? 'PAID' : st === 'REJECTED' ? 'PENDING' : 'PROOF_SENT',
      iss: '04/08/2026', due: '03/09/2026', tr: 'T1',
      cs: { st: st, by: 'owner', name: '990000001005', file: 'payment-slip.pdf', note: 'Transferred from BCEL One', at: '04/08/2026 09:30', reason: reason || '',
        trail: [{ act: 'up', at: '04/08/2026 09:30', name: '990000001005' }].concat(st === 'PENDING' ? [] : [{ act: st === 'APPROVED' ? 'approve' : 'reject', at: '04/08/2026 14:10', name: 'FE0000004', reason: reason || '' }]) } };
    if (st === 'APPROVED') { iv.paidAt = '04/08/2026'; iv.receipt = 'RCP-CRT-2026-0050'; iv.channel = 'transfer'; iv.certNo = no || 'CERT-2025-1005-T1'; }
    S.invs.push(iv); ent(S, eid).certReq = id;
  }
  R('owner-cert-upload', G.owner, 'ใหม่ 17/12 · Owner · กด Request certificate = modal Capital certificate (ไม่มี QR): "Pay the one-time certificate issuance fee…" · แถว Enterprise / Fully paid capital / Coverage / Certificate issuance fee · Upload payment slip + Note (ไม่บังคับ) · ปุ่ม Close / Request certificate · ไม่แนบสลิปแล้วกด Request certificate = ข้อความแดงใต้ช่อง (DEC-377)', 'owner', 'mycap', function (S) { ownCert(S); S.modal = { type: 'certup', ent: E1005 }; });
  R('owner-cert-upload-file', G.owner, 'ใหม่ 17/12 · Owner · แนบสลิปแล้ว (บรรทัดชื่อไฟล์ · ขนาด ใต้ช่องอัปโหลด กด ✕ แดงเอาออกได้) + ใส่ Note · กด Request certificate = ส่งให้ Checker + toast "Payment slip sent" แล้วขึ้น modal รอ Checker ทันที (DEC-377)', 'owner', 'mycap', function (S) { ownCert(S); S.modal = { type: 'certup', ent: E1005, file: 'payment-slip.pdf', note: 'Transferred from BCEL One' }; });
  R('owner-cert-waiting', G.owner, 'ใหม่ 17/12 · Owner · ส่งสลิปแล้ว รอ Checker อนุมัติ: กด Request certificate = modal แจ้งว่ารอ Checker (เลขใบแจ้งหนี้ + เวลาที่อัปโหลด) · Close · My Invoices ยังไม่มีแถวค่าธรรมเนียม (ขึ้นเมื่อ Checker อนุมัติแล้ว) (DEC-377)', 'owner', 'mycap', function (S) { ownCert(S); certReq(S, E1005, 'PENDING'); S.modal = { type: 'certwait', ent: E1005 }; });
  R('owner-cert-rejected', G.owner, 'ใหม่ 17/12 · Owner · Checker ปฏิเสธสลิป: กด Request certificate = modal อัปโหลดสลิปอีกครั้ง มีแบนเนอร์แดงแบบเดียวกับคำขอที่ถูกปฏิเสธ (Payment slip … was rejected on … · Reason: … · Upload a new slip…) · ส่งใหม่ใช้ใบแจ้งหนี้เดิม แล้วไปหน้ารอ Checker (DEC-377)', 'owner', 'mycap', function (S) { ownCert(S); certReq(S, E1005, 'REJECTED', 'The slip amount does not match the certificate fee (100,000 LAK).'); S.modal = { type: 'certup', ent: E1005 }; });
  R('checker-cert-slips', G.checker, 'ปรับ 21/12 · Checker · แท็บ Approve fee (เดิม Certificate fee slips) ต่อจาก Penalty proofs · Pending | Done · คอลัมน์ Enterprise / Type (Request certificate | Submission fee) / Invoice no. / Amount (LAK) / Uploaded at / Status (DEC-377, DEC-384)', 'checker', 'dash', function (S) { S.dashTab = 'certslips'; });
  R('checker-cert-slip-review', G.checker, 'ใหม่ 17/12 · Checker · คลิกแถว = modal สลิปค่าธรรมเนียมใบยืนยัน: ไฟล์สลิป + Enterprise, Invoice no., Tranche, Amount, Issued, Due (-), Uploaded by, Uploaded at, Uploader note (อนุมัติ / ปฏิเสธแล้ว: Approved by / at หรือ Rejected by / at) · Approve (ใบแจ้งหนี้ PAID, Owner ดาวน์โหลดได้) / Reject (ต้องมีเหตุผล) (DEC-377)', 'checker', 'dash', function (S) { S.dashTab = 'certslips'; S.modal = { type: 'csreview', id: 'INV-CRT-2026-0101' }; });
  R('checker-cert-slips-done', G.checker, 'ใหม่ 17/12 · Checker · Certificate fee slips แท็บ Done (อนุมัติ / ปฏิเสธแล้ว) (DEC-377)', 'checker', 'dash', function (S) { S.dashTab = 'certslips'; S.csTab = 'done'; });
  R('checker-cert-slip-reject-err', G.checker, 'ใหม่ 17/12 · Checker · กด Reject โดยไม่ใส่เหตุผล = ข้อความแดง "Enter the reason before rejecting" ใต้ช่อง ไม่ส่ง (DEC-377)', 'checker', 'dash', function (S) { S.dashTab = 'certslips'; S.csErr = true; S.csReason = ''; S.modal = { type: 'csreview', id: 'INV-CRT-2026-0101' }; });
  R('checker-cert-slip-reject-reason', G.checker, 'ใหม่ 17/12 · Checker · ใส่เหตุผลแล้ว พร้อมกด Reject (สลิปกลับไปให้ Owner อัปโหลดใหม่ · toast "Slip rejected - the Owner can upload again") (DEC-377)', 'checker', 'dash', function (S) { S.dashTab = 'certslips'; S.csErr = false; S.csReason = 'The slip amount does not match the certificate fee (100,000 LAK).'; S.modal = { type: 'csreview', id: 'INV-CRT-2026-0101' }; });
  R('checker-cert-slip-rejected', G.checker, 'ใหม่ 17/12 · Checker · แท็บ Done · สลิปที่ปฏิเสธแล้ว: ป้าย Rejected + แถว Reject reason, Rejected by, Rejected at · ไม่มีปุ่ม Approve / Reject (DEC-377)', 'checker', 'dash', function (S) { S.dashTab = 'certslips'; S.csTab = 'done'; S.modal = { type: 'csreview', id: 'INV-CRT-2026-0099' }; });
  R('owner-cert-rejected-inv', G.owner, 'ตัดออก 17/12 · Owner · หลัง Checker ปฏิเสธสลิป My Invoices ไม่แสดงแถวค่าธรรมเนียม (เหตุผลอยู่ใน modal อัปโหลดของ Request certificate) (DEC-377)', 'owner', 'mycap', function (S) { ownCert(S); certReq(S, E1005, 'REJECTED', 'The slip amount does not match the certificate fee (100,000 LAK).'); scrollInv(); });
  /* picker marks (17/12): the QR modal of the certificate fee is no longer part of the flow (struck through, the state is kept) */
  SCREENS.forEach(function (s) {
    if (s.id === 'owner-cert-qr') s.retired = 'ตัดออก 17/12: ไม่มี QR ค่าธรรมเนียมใบยืนยันแล้ว อัปโหลดสลิปแทน (DEC-377)';
    if (s.id === 'owner-cert-rejected-inv') s.retired = 'ตัดออก 17/12: My Invoices ไม่แสดงค่าธรรมเนียมใบยืนยันที่ยังไม่อนุมัติ (DEC-377)';
    if (/^(owner-cert-(upload|upload-file|waiting|rejected|modal)|checker-cert-slip)/.test(s.id)) s.fresh = '17/12';
  });
  /* 17/12: capital increase cases. Tranche 1 completed + tranche 2 (increase) open = Declare (for tranche 2) and Request certificate (old certificate, tranche 1 only) side by side;
     tranche 2 completed = Request certificate gives certificate no. 2 covering both tranches. certT1Done: the tranche-1 certificate was already requested and downloaded once. */
  function certT1Done(S) {
    var e = ent(S, E1005);
    e.certLog = [{ d: '30/07/2026', u: 'ອິນຟີນິເທັກ', inv: 'INV-CRT-2026-0001', no: 'CERT-2025-1005-T1', amt: 100000 }];
    S.invs.push({ id: 'INV-CRT-2026-0001', ent: E1005, kind: 'certfee', title: { en: 'Capital certificate fee', lo: 'ຄ່າທຳນຽມໃບຢັ້ງຢືນທຶນ' }, amt: 100000, iss: '30/07/2026', due: '30/07/2026', status: 'PAID', paidAt: '30/07/2026', receipt: 'RCP-CRT-0001', channel: 'transfer', certNo: 'CERT-2025-1005-T1',
      cs: { st: 'APPROVED', by: 'owner', name: '990000001005', file: 'payment-slip.pdf', note: '', at: '30/07/2026 09:10', reason: '', dl: true, trail: [{ act: 'up', at: '30/07/2026 09:10', name: '990000001005' }, { act: 'approve', at: '30/07/2026 10:20', name: 'FE0000004' }] } });
  }
  function certT2Done(S) {   // tranche 2 paid in full, approved and signed: capital completed, certificate record no. 2
    var e = ent(S, E1005);
    e.paid = e.cap; e.status = 'COMPLETED'; e.incDue = null;
    e.hist.push({ d: '04/08/2026', a: { lo: 'ອະນຸມັດ', en: 'Approved' }, m: '', v: 300000000, u: 'ຫົວໜ້າພະແນກ', f: '-', ch: '', st: 'complete', tr: 'T2' });
    e.certs.push({ tr: 'T2', ids: ['T1', 'T2'], no: 'CERT-2025-1005-T2', amt: e.cap, at: '04/08/2026', by: 'ຫົວໜ້າພະແນກ' });
  }
  R('owner-cert-incr-t1', G.owner, 'ใหม่ 17/12 · Owner · เพิ่มทุน: ทุนแรก (Tranche 1) completed แล้ว ทุนที่ 2 (เพิ่มทุน) ยังไม่ชำระ · หัว Capital Details มีทั้ง "Declare capital payment online" (แจ้งชำระทุนที่ 2) และ "Request certificate" (ได้ใบเดิมที่ครอบคลุมทุนแรกเท่านั้น) · เคยขอใบทุนแรกไปแล้ว 1 ครั้ง (History + My Invoices & Receipts) (DEC-377)', 'owner', 'mycap', function (S) { ownCert(S); certT1Done(S); });
  R('owner-cert-incr-t1-upload', G.owner, 'ใหม่ 17/12 · Owner · เพิ่มทุน ทุนที่ 2 ยังไม่ครบ: กด Request certificate = modal อัปโหลดสลิป · Fully paid capital = 180,000,000 LAK (ทุนแรกเท่านั้น) (DEC-377)', 'owner', 'mycap', function (S) { ownCert(S); certT1Done(S); S.modal = { type: 'certup', ent: E1005 }; });
  R('owner-cert-incr-t1-modal', G.owner, 'ใหม่ 17/12 · Owner · เพิ่มทุน ทุนที่ 2 ยังไม่ครบ: Checker อนุมัติสลิปแล้ว = ใบยืนยันใบเดิม (CERT-2025-1005-T1) ครอบคลุม 180,000,000 LAK · Download (DEC-377)', 'owner', 'mycap', function (S) { ownCert(S); certT1Done(S); certReq(S, E1005, 'APPROVED', '', 'CERT-2025-1005-T1'); S.modal = { type: 'certmodal', ent: E1005 }; });
  R('owner-cert-incr-t2-done', G.owner, 'ใหม่ 17/12 · Owner · เพิ่มทุน: ทุนที่ 2 completed แล้ว (ทุนครบ 480,000,000 LAK) · ไม่มีปุ่ม Declare แล้ว เหลือ "Request certificate" = ขอใบยืนยันใบที่ 2 (DEC-377)', 'owner', 'mycap', function (S) { ownCert(S); certT1Done(S); certT2Done(S); });
  R('owner-cert-incr-t2-upload', G.owner, 'ใหม่ 17/12 · Owner · ทุนที่ 2 completed: กด Request certificate = modal อัปโหลดสลิป · Fully paid capital = 480,000,000 LAK (ทั้ง 2 ทุน) (DEC-377)', 'owner', 'mycap', function (S) { ownCert(S); certT1Done(S); certT2Done(S); S.modal = { type: 'certup', ent: E1005 }; });
  R('owner-cert-incr-t2-modal', G.owner, 'ใหม่ 17/12 · Owner · ทุนที่ 2 completed: Checker อนุมัติสลิปแล้ว = ใบยืนยันใบที่ 2 (CERT-2025-1005-T2) ครอบคลุม 480,000,000 LAK · Download (DEC-377)', 'owner', 'mycap', function (S) { ownCert(S); certT1Done(S); certT2Done(S); certReq(S, E1005, 'APPROVED', '', 'CERT-2025-1005-T2'); S.modal = { type: 'certmodal', ent: E1005 }; });
  SCREENS.forEach(function (s) { if (/^owner-cert-incr-/.test(s.id)) s.fresh = '17/12'; });
  /* 18/12 DEC-378: the Maker's enterprise page has "Request certificate" in place of "Print data / certificate" (no View / Download), same rules and slip flow as the Owner */
  R('maker-cert-request', G.maker, 'ใหม่ 18/12 · Maker · หน้าวิสาหกิจ ทุนแรกครบ + เพิ่มทุนรอชำระ: หัว Capital Details มี "Declare additional payment" + "Request certificate" (แทน Print data / certificate · ไม่มี View / Download) (DEC-378)', 'maker', 'detail', function (S) { ownCert(S); });
  R('maker-cert-completed', G.maker, 'ใหม่ 18/12 · Maker · หน้าวิสาหกิจ COMPLETED: เหลือปุ่ม "Request certificate" ปุ่มเดียว (เดิม Print data / certificate) (DEC-378)', 'maker', 'detail', function (S) { S.sel = E1005; });
  R('maker-cert-disabled', G.maker, 'ใหม่ 18/12 · Maker · เกินกำหนด/มีค่าปรับค้าง: "Request certificate" สีเทา กดไม่ได้ เหมือน Owner (DEC-378)', 'maker', 'detail', function (S) { ownCert(S); ent(S, E1005).status = 'OVERDUE'; });
  R('maker-cert-upload', G.maker, 'ใหม่ 18/12 · Maker · กด Request certificate = modal อัปโหลดสลิปค่าธรรมเนียมแบบเดียวกับ Owner (ส่งแทน Owner ที่เคาน์เตอร์) (DEC-378)', 'maker', 'detail', function (S) { ownCert(S); S.modal = { type: 'certup', ent: E1005 }; });
  R('maker-cert-waiting', G.maker, 'ใหม่ 18/12 · Maker · ส่งสลิปแล้ว รอ Checker อนุมัติ (modal เดียวกับ Owner) (DEC-378)', 'maker', 'detail', function (S) { ownCert(S); certReq(S, E1005, 'PENDING'); S.modal = { type: 'certwait', ent: E1005 }; });
  R('maker-cert-rejected', G.maker, 'ใหม่ 18/12 · Maker · Checker ปฏิเสธสลิป: modal อัปโหลดใหม่ + แบนเนอร์แดงพร้อมเหตุผล (DEC-378)', 'maker', 'detail', function (S) { ownCert(S); certReq(S, E1005, 'REJECTED', 'The slip amount does not match the certificate fee (100,000 LAK).'); S.modal = { type: 'certup', ent: E1005 }; });
  R('maker-cert-modal', G.maker, 'ใหม่ 18/12 · Maker · Checker อนุมัติสลิปแล้ว: modal Capital certificate · Download แล้วปิด modal (1 คำขอ = 1 ดาวน์โหลด) (DEC-378)', 'maker', 'detail', function (S) { ownCert(S); certReq(S, E1005, 'APPROVED'); S.modal = { type: 'certmodal', ent: E1005 }; });
  SCREENS.forEach(function (s) { if (/^maker-cert-/.test(s.id)) s.fresh = '18/12'; });
  /* 18/12 DEC-378: "Print data / certificate" stays for the Approver, the Checker has none */
  R('approver-cert-print', G.approver, 'ใหม่ 18/12 · Approver · หน้าวิสาหกิจ COMPLETED: ยังมีปุ่ม "Print data / certificate" (DEC-378)', 'approver', 'detail', function (S) { S.sel = E1005; });
  R('checker-cert-no-print', G.checker, 'ใหม่ 18/12 · Checker · หน้าวิสาหกิจ COMPLETED: ไม่มีปุ่ม "Print data / certificate" (DEC-378)', 'checker', 'detail', function (S) { S.sel = E1005; });
  SCREENS.forEach(function (s) { if (s.id === 'approver-cert-print' || s.id === 'checker-cert-no-print') s.fresh = '18/12'; });
/* 21/12 DEC-384: Approve fee = certificate fee slips + submission fee slips (Type column). A capital payment request sent with a submission fee slip is held (stage feewait) until the Checker approves the slip, then it is in To verify. */
  R('checker-fee-sub-review', G.checker, 'ใหม่ 21/12 · Checker · Approve fee · คลิกแถว Type = Submission fee: modal Submission fee slip · Type, Request no. (คำขอที่ถูกพักไว้), Enterprise, Invoice no., Tranche, Amount, Uploaded by / at, note · Approve = คำขอไปอยู่ To verify ทันที / Reject (ต้องมีเหตุผล) (DEC-384)', 'checker', 'dash', function (S) { S.dashTab = 'certslips'; S.modal = { type: 'csreview', id: 'INV-SUB-2026-0090' }; });
  R('checker-fee-sub-approved', G.checker, 'ใหม่ 21/12 · Checker · หลัง Approve ค่าธรรมเนียมยื่นคำขอ: คำขอ CAP-202608-000990 ขึ้นในแท็บ To verify · ใบแจ้งหนี้ PAID และย้ายไป Done (DEC-384)', 'checker', 'dash', function (S) {
    S.dashTab = 'queue';
    window.__rcmsRv.csPending();   // seeds the held request + its fee
    S.invs.forEach(function (iv) { if (iv.id === 'INV-SUB-2026-0090') { iv.cs.st = 'APPROVED'; iv.status = 'PAID'; iv.paidAt = '04/08/2026'; iv.receipt = 'RCP-SUB-2026-0090'; iv.cs.trail.push({ act: 'approve', at: '04/08/2026 11:05', name: 'FE0000004' }); } });
    S.tasks.forEach(function (x) { if (x.ref === 'CAP-202608-000990') { x.stage = 'checker'; (x.trail = x.trail || []).push({ who: 'FE0000004', act: { en: 'Submission fee approved', lo: 'ອະນຸມັດຄ່າທຳນຽມຍື່ນຄຳຮ້ອງ' }, at: '04/08/2026 11:05' }); } });
  });
  SCREENS.forEach(function (s) { if (/^checker-fee-sub-/.test(s.id) || s.id === 'checker-cert-slips') s.fresh = '21/12'; });
/* 21/12 DEC-385: the Checker rejected the submission fee slip -> the returned-request banner on the enterprise page (Owner Capital Details / Maker enterprise page) + Upload new slip */
  function feeRej(S) {
    ownCert(S); var hp = S.tasks.filter(function (x) { return x.pays && x.pays.length && x.pays.every(function (q) { return q.type === 'cash'; }); })[0] || null;
    var e = ent(S, E1005), why = 'The slip amount does not match the submission fee (50,000 LAK).';
    S.tasks.push({ ref: 'CAP-202608-000995', ent: e, amt: 150000000, ptype: 'INSTALLMENT', mode: 'cash', by: '990000001005', at: '09:47', stage: 'feewait', sbfNext: 'checker', sbfInv: 'INV-SUB-2026-0095', ch: 'online', pays: hp ? JSON.parse(JSON.stringify(hp.pays)) : undefined, files: [{ k: 'doc0', lbl: 'bank-slip.pdf', name: 'bank-slip.pdf', size: '284 KB' }],   // no pays = built from mode / amount (taskPays)
      trail: [{ who: '990000001005 (Online)', act: { en: 'Submitted a capital payment declaration', lo: 'ຍື່ນຄຳຮ້ອງແຈ້ງຊຳລະທຶນ' }, at: '04/08/2026 09:47' }, { who: 'FE0000004', act: { en: 'Submission fee slip returned', lo: 'ສົ່ງສະລິບຄ່າທຳນຽມຍື່ນຄຳຮ້ອງກັບ' }, at: '04/08/2026 11:05' }] });
    e.hist.push({ d: '04/08/2026', a: { en: 'Capital payment recorded (pending verification)', lo: 'ບັນທຶກການຊຳລະທຶນ (ລໍກວດສອບ)' }, m: 'cash', v: 150000000, u: '990000001005', f: 1, ch: '', st: 'pending', rvRound: 1, pt: 'INSTALLMENT', ref: 'CAP-202608-000995',
      pays: hp ? JSON.parse(JSON.stringify(hp.pays)) : undefined });
    S.invs.push({ id: 'INV-SUB-2026-0095', ent: E1005, kind: 'sysfee', title: { en: 'Submission fee', lo: 'ຄ່າທຳນຽມຍື່ນຄຳຮ້ອງ' }, amt: 50000, iss: '04/08/2026', due: '04/08/2026', status: 'PENDING', proofAt: '04/08/2026', task: 'CAP-202608-000995',
      cs: { st: 'REJECTED', by: 'owner', name: '990000001005', file: 'submission-fee-slip.jpg', note: '', at: '04/08/2026 09:47', reason: why,
        trail: [{ act: 'up', at: '04/08/2026 09:47', name: '990000001005' }, { act: 'reject', at: '04/08/2026 11:05', name: 'FE0000004', reason: why }] } });
    /* 21/12 DEC-388: the reject returns the request (Returned for correction row, e.rvRet, out of the queues), as the Checker's Reject does */
    var tk = S.tasks.filter(function (x) { return x.ref === 'CAP-202608-000995'; })[0], iv = S.invs.filter(function (x) { return x.id === 'INV-SUB-2026-0095'; })[0];
    window.__rcmsRv.sbfRetReq(iv, tk); e.rvRet.by = 'FE0000004';
    if (!e.rvRet.pays) e.rvRet.pays = [{ type: 'cash', open: true, touched: false, err: '', amt: '150,000,000', bank: 'BCEL', acctNo: '010-12-00-48251005', acctName: e.nameEn, docType: 'doc0', files: [{ k: 'doc0', lbl: 'Transfer slip', name: 'bank-slip.pdf', size: '312 KB' }] }];
  }
  R('owner-fee-rejected', G.owner, 'แก้ 21/12 14:11 · Owner · Checker Reject สลิปค่าธรรมเนียมยื่นคำขอ = คำขอถูกตีกลับ (แบบ Return) · แบนเนอร์ไม่มีปุ่ม (DEC-388) · เดิม: แบนเนอร์เหลืองบน Capital Details แบบเดียวกับคำขอที่ถูก Return (Submission fee slip rejected · เลขคำขอ · วันที่ · Reason · ขั้นต่อไป) + ปุ่ม Upload new slip · คำขอยังพักไว้ (DEC-385)', 'owner', 'mycap', function (S) { feeRej(S); });
  R('owner-fee-reupload', G.owner, 'ใหม่ 21/12 · Owner · กด Upload new slip (แบนเนอร์) หรือ Upload proof of payment (My Invoices) = modal Upload proof of payment แบบ Penalties: Invoice, Ref no (เลขคำขอ), Type, Amount + แบนเนอร์แดงเหตุผล + ปุ่ม View request (DEC-386) · แนบสลิปใหม่แล้ว Submit = ใบแจ้งหนี้เดิมกลับไป Pending ในแท็บ Approve fee ของ Checker แบนเนอร์หาย (DEC-385)', 'owner', 'mycap', function (S) { feeRej(S); S.modal = { type: 'pproof', inv: 'INV-SUB-2026-0095', file: '', note: '' }; });
  R('maker-fee-rejected', G.maker, 'ใหม่ 21/12 · Maker · หน้าวิสาหกิจ: แบนเนอร์ Submission fee slip rejected แบบเดียวกับคำขอที่ถูก Return + ปุ่ม Upload new slip (DEC-385)', 'maker', 'detail', function (S) { feeRej(S); });
  R('checker-fee-sub-rejected', G.checker, 'แก้ 21/12 14:11 · Checker · ใส่เหตุผลแล้วกด Reject สลิป Submission fee (DEC-388: ปุ่ม Reject กลับมา) = คำขอถูกตีกลับให้ผู้ยื่นแก้ไขได้ทั้งหมด ส่งใหม่แล้วขอสลิปเป็นขั้นสุดท้ายอีกครั้ง = ผู้ยื่นเห็นแบนเนอร์แบบคำขอถูก Return และแนบสลิปใหม่ได้ · คำขอยังไม่เข้า To verify (DEC-385)', 'checker', 'dash', function (S) { S.dashTab = 'certslips'; S.csErr = false; S.csReason = 'The slip amount does not match the submission fee (50,000 LAK).'; S.modal = { type: 'csreview', id: 'INV-SUB-2026-0090' }; });
  SCREENS.forEach(function (s) { if (/^(owner-fee-|maker-fee-rejected|checker-fee-sub-rejected)/.test(s.id)) s.fresh = '21/12'; });
/* 21/12 DEC-386: a rejected submission fee slip is a row in My Invoices & Receipts (Type Submission fee, Ref no under Item, pill Slip rejected + reason, Upload proof of payment = the penalty modal) */
  R('owner-fee-rej-invoices', G.owner, 'ใหม่ 21/12 · Owner · My Invoices & Receipts: แถวค่าธรรมเนียมยื่นคำขอที่สลิปถูกปฏิเสธ · Type Submission fee · Item มี Ref no (เลขคำขอ) + Reason · Status Returned · ปุ่ม Upload proof of payment (DEC-386)', 'owner', 'mycap', function (S) { feeRej(S); scrollInv(); });
  R('maker-fee-rej-invoices', G.maker, 'ใหม่ 21/12 · Maker · My Invoices & Receipts: แถว Submission fee ที่สลิปถูกปฏิเสธ + Upload proof of payment (DEC-386)', 'maker', 'detail', function (S) { feeRej(S); scrollInv(); });
  R('maker-fee-rej-modal', G.maker, 'ใหม่ 21/12 · Maker · กด Upload proof of payment แถว Submission fee = modal แบบ Penalties + Ref no + เหตุผล + View request (DEC-386)', 'maker', 'detail', function (S) { feeRej(S); S.modal = { type: 'pproof', inv: 'INV-SUB-2026-0095', file: '', note: '' }; });
  SCREENS.forEach(function (s) { if (/-fee-rej-/.test(s.id)) s.fresh = '21/12'; });
/* 21/12 DEC-387: the return reason is a banner of the request page (Payment request), not of the modal */
  function feeReq(S) { feeRej(S); var e = ent(S, E1005); S.sel = E1005; S.tx = { ent: E1005, idx: window.__rcmsRv.curRetIdx(e), back: 'mycap' }; }
  R('owner-fee-ret-request', G.owner, 'ใหม่ 21/12 · Owner · View request / หน้า Payment request ของคำขอที่ค่าธรรมเนียมถูก Return: แบนเนอร์เหลือง "Submission fee returned for correction" + เลขใบแจ้งหนี้ · ผู้ Return · เวลา · Reason · ขั้นต่อไป + ปุ่ม Upload proof of payment (เหตุผลไม่อยู่ใน modal แล้ว) (DEC-387)', 'owner', 'tx', function (S) { feeReq(S); });
  R('maker-fee-ret-request', G.maker, 'ใหม่ 21/12 · Maker · หน้า Payment request ของคำขอที่ค่าธรรมเนียมถูก Return: แบนเนอร์ Reason + Upload proof of payment (DEC-387)', 'maker', 'tx', function (S) { feeReq(S); S.tx.back = 'detail'; });
  SCREENS.forEach(function (s) { if (/-fee-ret-request$/.test(s.id)) s.fresh = '21/12'; });
/* 21/12 DEC-388: retired screens (Upload proof of payment for a submission fee) + new ones: detail modal from My Invoices, the edit page of the returned request */
  R('owner-fee-inv-detail', G.owner, 'ใหม่ 21/12 14:11 · Owner · My Invoices & Receipts: แถว Submission fee ไม่มีปุ่ม Action · กดแถว = modal รายละเอียด (Invoice, Ref no, Type, Amount, Status, Payment slip, Uploaded at) · ปุ่ม View request ข้าง Close (DEC-388)', 'owner', 'mycap', function (S) { feeRej(S); S.modal = { type: 'sbfinv', inv: 'INV-SUB-2026-0095' }; });
  R('owner-fee-ret-edit', G.owner, 'ใหม่ 21/12 14:11 · Owner · คำขอที่ค่าธรรมเนียมถูก Reject = แก้ไขได้ทั้งหมดแบบคำขอที่ถูก Return · แบนเนอร์บนสุด "Submission fee slip rejected" + Reason (ไม่มีปุ่ม) · Submit = ตรวจทุกข้อ แล้ว modal แนบสลิปค่าธรรมเนียมเป็นขั้นสุดท้าย (ใบแจ้งหนี้เดิม) (DEC-388)', 'owner', 'declare', function (S) { feeRej(S); S.sel = E1005; S.entOpen = false; S.form = window.__rcmsRv.resubForm(ent(S, E1005)); });
  SCREENS.forEach(function (s) {
    if (s.id === 'owner-fee-inv-detail' || s.id === 'owner-fee-ret-edit') s.fresh = '21/12';
    if (s.id === 'owner-fee-reupload' || s.id === 'maker-fee-rej-modal') s.retired = 'ตัดออก 21/12 14:11 (DEC-388): Submission fee ไม่มีปุ่ม Upload proof of payment แล้ว · กดแถวดูรายละเอียด + View request · แก้ไขและส่งคำขอใหม่แทน';
  });
/* 21/12 14:29 DEC-389: Reject reason in the Submission fee modals */
  R('owner-fee-ret-fee', G.owner, 'ใหม่ 21/12 14:29 · Owner · แก้คำขอที่ค่าธรรมเนียมถูก Reject แล้วกด Submit (ฟอร์มผ่าน) = modal Submission fee แนบสลิป มีแถว Reject reason / Rejected by / Rejected at ของสลิปเดิม (DEC-389)', 'owner', 'declare', function (S) { feeRej(S); S.sel = E1005; S.entOpen = false; S.form = window.__rcmsRv.resubForm(ent(S, E1005)); S.modal = { type: 'sbfup', submit: true }; });
  SCREENS.forEach(function (s) { if (s.id === 'owner-fee-ret-fee') s.fresh = '21/12'; if (s.id === 'owner-fee-inv-detail') s.label = s.label.replace('Uploaded at)', 'Uploaded at, Reject reason, Rejected by, Rejected at (DEC-389))'); });


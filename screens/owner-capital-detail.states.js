// Screen states of "owner-capital-detail" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file). Each R(...) call keeps its original comments.
  R('owner-mycap-pending', G.owner, 'ใหม่ 06/11 · Owner · ทุนยังไม่ชำระ PENDING (ปุ่มแจ้งชำระเปิด)', 'owner', 'mycap', function (S) { asOwner(S, E1010); dropTasks(S, function (x) { return (x.ent && x.ent.id === E1010 && /^(APR-2026-|CAP-202608-0011)/.test(x.ref)); }); });   // 19/11: same cleanup as declare(): E1010 starts with no queued request so Declare is open (was 'hasPending')
  R('owner-mycap-nocap', G.owner, 'ใหม่ 12/11 · Owner · ลงทะเบียนแล้ว ยังไม่มีทุน (ทุกส่วนทุนเป็น empty state · ไม่มีปุ่มแจ้งชำระ)', 'owner', 'mycap', function (S) { asOwner(S, 'ELN-2025-1020'); });
  R('owner-mycap', G.owner, 'Owner · รายละเอียดทุนจดทะเบียน (My Registered Capital) · PARTIAL (ปุ่มแจ้งชำระเปิด)', 'owner', 'mycap', function (S) { S.sel = E1001; });
  R('owner-mycap-waiting', G.owner, 'ใหม่ 06/11 · Owner · ยื่นแจ้งชำระแล้ว รอ Checker ตรวจ (ปุ่มแจ้งชำระยังเปิด · แจ้งเพิ่มได้ไม่เกินทุน − อนุมัติ − รออนุมัติ)', 'owner', 'mycap', function (S) { asOwner(S, E1002); });
  R('owner-mycap-returned', G.owner, 'ใหม่ 06/11 · Owner · ถูกส่งกลับให้แก้ไข (10/11: ไม่มีแบนเนอร์ · เหตุผลอยู่ในกระดิ่งแจ้งเตือน (เปิดไว้ ยังไม่อ่าน) · ไม่มีปุ่มแก้ไขที่การ์ด · คลิกแถว Revision Required ในประวัติ → หน้าแก้ไข)', 'owner', 'mycap', function (S) { asOwner(S, E1006); S.bell = true; });
  R('owner-mycap-rejected', G.owner, 'ใหม่ 06/11 · Owner · คำขอถูกปฏิเสธ (Reject) (10/11: ไม่มีแบนเนอร์ · เหตุผลอยู่ในกระดิ่งแจ้งเตือน (เปิดไว้ ยังไม่อ่าน) · ปุ่มแจ้งชำระใหม่ยังเปิด (ฟอร์มว่าง)', 'owner', 'mycap', function (S) { asOwner(S, 'ELN-2025-1014'); S.bell = true; });
  R('owner-mycap-overdue-nopay', G.owner, 'ใหม่ 06/11 · Owner · ไม่เคยจ่ายทุนเลย เลยกำหนด 76 วัน (ทุนค้าง 100% + ค่าปรับช่วง 1 · วันที่ 61-120)', 'owner', 'mycap', function (S) { asOwner(S, 'ELN-2025-1013'); });
  R('owner-mycap-overdue-t1', G.owner, 'ใหม่ 06/11 · Owner · งวด 1 จ่ายแล้ว 30% · งวด 2 ค้างเลยกำหนด 81 วัน (ค่าปรับช่วง 1 · วันที่ 61-120)', 'owner', 'mycap', function (S) { asOwner(S, E1007); });
  R('owner-mycap-overdue', G.owner, 'Owner · รายละเอียดทุน · เกินกำหนด 150 วัน ค่าปรับช่วง 1 จ่ายแล้ว / ช่วง 2 ค้าง (วันที่ 121-180 · pill Penalty 2 · ปุ่มแจ้งชำระปิด DEC-259)', 'owner', 'mycap', function (S) { asOwner(S, E1004); });
  R('owner-mycap-overdue-paid', G.owner, 'ใหม่ 06/11 · Owner · เกินกำหนด 132 วัน ค่าปรับ 2 ช่วงจ่ายครบ ทุนยังค้าง (แบนเนอร์เหลือง)', 'owner', 'mycap', function (S) { asOwner(S, 'ELN-2025-1012'); });
  R('owner-mycap-overdue-120', G.owner, 'ใหม่ 06/11 · Owner · เกินกำหนด 142 วัน ค่าปรับช่วง 2 ค้าง (วันที่ 121-180) สถานะยังเป็น Overdue', 'owner', 'mycap', function (S) { asOwner(S, E1008); });
  R('owner-mycap-penalty-blocked', G.owner, 'ใหม่ 24/11 · Owner · มีค่าปรับค้าง (DEC-258/259/260): pill สถานะ Penalty 1/2 ข้าง Capital Details · ปุ่มแจ้งชำระปิด + ข้อความ + ลิงก์ไป My Invoices · My Invoices มีกล่องยอดรวมค่าปรับ + ค่าธรรมเนียมยื่น (0 LAK) ปุ่มจ่ายเดียว ไม่มีช่องกรอกยอด', 'owner', 'mycap', function (S) { asOwner(S, 'ELN-2025-1013'); });
  // DEC-290 (24/11): ELN-2025-1005 = certificate 1 (T1) fully paid + issued, capital increase +INC_ADD pending payment -> the certificate covers only the capital fully paid so far
  function ownCert(S) { var e = ent(S, E1005); e.sigPendAt = null; e.unsignedTr = null; e.certs = [{ tr: 'T1', ids: ['T1'], no: 'CERT-2025-1005-T1', amt: e.cap, at: '23/07/2026', by: 'ຫົວໜ້າພະແນກ' }]; incApply(S, E1005); asOwner(S, E1005); }
  R('owner-cert-request', G.owner, 'ใหม่ 24/11 · Owner · ออกใบรับรองรอบ 1 แล้ว + เพิ่มทุนรอชำระ: ปุ่ม "Request certificate" (ป้ายคงเดิมเสมอ) ขวาบนหัว Capital Details ข้างปุ่มแจ้งชำระ · ไม่มีการ์ด Capital certificates แล้ว (DEC-290)', 'owner', 'mycap', function (S) { ownCert(S); });
  R('owner-cert-disabled', G.owner, 'ใหม่ 24/11 · Owner · เกินกำหนด/มีค่าปรับค้าง: ปุ่ม "Request certificate" เป็นสีเทา กดไม่ได้ (ชี้เมาส์เห็นเหตุผล) เหมือนปุ่มแจ้งชำระที่ปิด (DEC-290)', 'owner', 'mycap', function (S) { ownCert(S); ent(S, E1005).status = 'OVERDUE'; });
  R('owner-cert-qr', G.owner, 'ตัดออก 17/12 (DEC-377 ไม่มี QR) · Owner · กด Request certificate (ยังไม่จ่าย หรือจ่ายเกิน 15 นาที) → modal QR ค่าธรรมเนียม 100,000 LAK (คลิก QR = จำลองว่าจ่ายแล้ว → เปิด modal ใบรับรอง) (DEC-290)', 'owner', 'mycap', function (S) { ownCert(S); S.modal = { type: 'certqr', ent: E1005 }; });
  R('owner-cert-modal', G.owner, 'แก้ 17/12 · Owner · Checker อนุมัติสลิปแล้ว กด Request certificate = modal Capital certificate (ไม่มีข้อความ 15 นาที) · Close / Download · Download แล้วปิด modal และต้องขอใหม่ครั้งหน้า (1 คำขอ = 1 ดาวน์โหลด) (DEC-377)', 'owner', 'mycap', function (S) { ownCert(S); certReq(S, E1005, 'APPROVED'); S.modal = { type: 'certmodal', ent: E1005 }; });
  R('owner-cert-history', G.owner, 'ใหม่ 01/12 · Owner · ขอใบยืนยันทุนแล้ว 1 ครั้ง (จ่ายค่าธรรมเนียม 100,000 LAK): แท็บ History มีแถว Certificate requested · My Invoices มีคอลัมน์ Type แยก Penalty / Certificate / e-Receipt / Service fee · แถวค่าธรรมเนียมใบยืนยันมีปุ่ม e-Receipt (DEC-329)', 'owner', 'mycap', function (S) {
    ownCert(S); var e = ent(S, E1005);
    e.certLog = [{ d: '30/07/2026', u: 'ອິນຟີນິເທັກ', inv: 'INV-CRT-2026-0001', no: 'CERT-2025-1005-T1', amt: 100000 }];
    S.invs.push({ id: 'INV-CRT-2026-0001', ent: E1005, kind: 'certfee', title: { en: 'Capital certificate fee', lo: 'ຄ່າທຳນຽມໃບຢັ້ງຢືນທຶນ' }, amt: 100000, due: '30/07/2026', status: 'PAID', paidAt: '30/07/2026', receipt: 'RCP-CRT-0001', channel: 'qr', certNo: 'CERT-2025-1005-T1' });
    S.histTab = 'log';
  });
  R('owner-ereceipt-button', G.owner, 'แก้ 19/11 · Owner · Capital & history มีคอลัมน์ Action ท้ายตาราง: แถวที่อนุมัติแล้ว (ยอด > 0) มีปุ่ม e-Receipt แถวอื่นเป็น – · ไม่มีปุ่มใน Capital Detail แล้ว (DEC-223, DEC-221)', 'owner', 'mycap', function (S) { asOwner(S, E1001); scrollHist(); });
  R('tr3-owner-mycap', G.owner, 'ใหม่ 10/11 · Owner · ส่วนทุน 3 ส่วน · ส่วนที่ 1 เกิน 147 วัน (ค่าปรับช่วง 1 จ่ายแล้ว / ช่วง 2 ค้าง) · ส่วนที่ 2 เกิน 20 วัน (ผ่อนผัน ยังไม่มีใบ) · ส่วนที่ 3 อีก 25 วันครบกำหนด · การ์ดสรุปรวม + แบนเนอร์/ใบค่าปรับแยกตามส่วนทุน + ประวัติระบุส่วนทุน (รายการส่วนทุนอยู่เฉพาะหน้าแจ้งชำระ)', 'owner', 'mycap', function (S) { asOwner(S, E1015); });
  R('tr2-owner-mycap', G.owner, 'ใหม่ 10/11 · Owner · ส่วนทุน 2 ส่วน เกินทั้งคู่ (165 และ 142 วัน) · ค่าปรับครบทั้ง 2 ช่วงของทุกส่วน = 4 ใบ (สูงสุด 2 ใบต่อส่วนทุน)', 'owner', 'mycap', function (S) { asOwner(S, E1016); });
  R('owner-mycap-suspended', G.owner, 'ใหม่ 06/11 · Owner · บริษัทถูกระงับการจดทะเบียนใน eBRS (Registration = Suspended) แต่ทุนยัง Overdue และยังชำระได้ (ปุ่มแจ้งชำระ + จ่ายใบแจ้งหนี้เปิด)', 'owner', 'mycap', function (S) { asOwner(S, E1009); });
  R('owner-mycap-completed', G.owner, 'Owner · รายละเอียดทุน (ชำระครบแล้ว · ปุ่มปิด)', 'owner', 'mycap', function (S) { asOwner(S, E1005); });
  R('owner-mycap-completed-2inst', G.owner, 'ใหม่ 06/11 · Owner · แบ่งจ่าย 2 งวด ชำระครบแล้ว (ปุ่มปิด)', 'owner', 'mycap', function (S) { asOwner(S, 'ELN-2025-1011'); });
  R('owner-mycap-resubmitted', G.owner, 'ใหม่ 07/11 · Owner · แก้ไขแล้วส่งใหม่ → แท็บ Capital เหลือแถวเดียวของคำขอนั้น (PENDING) · รอบต่าง ๆ ดูที่แท็บ Approval History', 'owner', 'mycap', function (S, api) {
    resubmitNow(S, api, E1006);
  });
  R('owner-mycap-resubmitted-log', G.owner, 'ใหม่ 07/11 · Owner · หลังส่งใหม่ · แท็บ Approval History แสดงทุกรอบ (ยื่น → ส่งกลับ → ยื่นใหม่ รอบ 2)', 'owner', 'mycap', function (S, api) {
    resubmitNow(S, api, E1006); S.histTab = 'log';
  });
  R('owner-mycap-appraisal', G.owner, 'ใหม่ 08/11 · Owner · ยื่นทรัพย์สิน รอบริษัทประเมิน (แท็บ Capital ขึ้น APPRAISAL_PENDING)', 'owner', 'mycap', function (S, api) {
    appraisalNow(S, api, E1010);
  });
  R('owner-mycap-appraisal-done', G.owner, 'ใหม่ 08/11 · Owner · ประเมินครบแล้ว → ส่งต่อ Checker ทันที (แถวเป็น APPRAISAL_COMPLETED (Appraised Completed) · ยอดเป็นราคาประเมิน · มีแจ้งเตือนในกระดิ่ง · ไม่มีขั้นตอนยอมรับ)', 'owner', 'mycap', function (S, api) {
    apprDone(S, api, E1010, 0.9); S.bell = true;
  });
  R('owner-mycap-appraisal-log', G.owner, 'ใหม่ 08/11 · Owner · แท็บ Approval History หลังประเมินครบ (ยื่น → ส่งประเมิน → ผลประเมิน → ส่งต่อ Checker)', 'owner', 'mycap', function (S, api) {
    apprDone(S, api, E1010, 0.9); S.histTab = 'log';
  });
  R('owner-mycap-asset-returned', G.owner, 'ใหม่ 09/11 · Owner · แท็บ Capital หลัง firm ตีกลับทรัพย์สิน (pill ยังเป็น Pending Appraisal · มีไอคอนเตือนสีส้มหน้า Activity ชี้เมาส์ดูคำอธิบาย)', 'owner', 'mycap', function (S, api) {
    assetReturnedNow(S, api); S.view = 'mycap'; S.sel = E1010;
  });
  R('owner-mycap-multi-submitted', G.owner, 'ใหม่ 09/11 · Owner · ยื่นคำขอเดียว 5 รายการ (เงินสด + แรงงาน + ที่ดิน + อาคาร + รถ) · แท็บ Capital ขึ้น APPRAISAL_PENDING แถวเดียว', 'owner', 'mycap', function (S, api) {
    multiItemNow(S, api);
  });
  R('owner-mycap-multi-asset-returned', G.owner, 'ใหม่ 09/11 · Owner · firm ตีกลับอาคาร (2/3) ส่วนที่ดินและรถยังรอประเมิน · แท็บ Capital มีไอคอนเตือน (tooltip บอกว่าถูกตีกลับ 1 ชิ้น)', 'owner', 'mycap', function (S, api) {
    multiItemNow(S, api);
    var j = multiJobs(S).filter(function (x) { return x.part[0] === 2; })[0];
    S.role = 'valfirm'; S.acct = 'valfirm2'; S.valI = S.valjobs.indexOf(j); S.view = 'valjobdetail'; api.render();   // the building belongs to Mekong Appraisal
    S.cfValRetTxt = 'ไม่พบเอกสารสิทธิ์อาคารที่ตรงกับทรัพย์สินที่แจ้ง กรุณาแนบสำเนาโฉนดที่ชัดเจนแล้วส่งใหม่'; S.modal = { type: 'cfValRet', ji: S.valI, err: '' }; api.render();
    var b = document.querySelector('[data-cfvalretok]'); if (b && b.onclick) b.onclick();
    S.role = 'owner'; S.acct = null; S.view = 'mycap'; S.sel = E1010; S.modal = null; S.bell = true;
  });
  R('inc-s1-pending', G.owner, 'ใหม่ 09/11 · เพิ่มทุน · S1 ยังไม่เคยจ่าย (ส่วนทุนที่ 1 = 500M) → eBRS เพิ่ม +300M เป็นส่วนทุนที่ 2 (ครบกำหนด 04/08/2027 แยกจากส่วนที่ 1) → INCREASE_PENDING · ปุ่มแจ้งชำระเปิด (เลือกส่วนทุนในหน้าแจ้งชำระ)', 'owner', 'mycap', function (S) {
    asOwner(S, E1010); incApply(S, E1010);
  });
  R('inc-s2-appraisal', G.owner, 'ใหม่ 09/11 · เพิ่มทุน · S2 ยื่นแบ่งจ่าย 200M (เงินสด 50M + ที่ดิน 150M) ที่ดินยังรอบริษัทประเมิน แล้ว eBRS เพิ่มทุน +300M เป็นส่วนทุนที่ 2 (คำขอเดิมไม่ถูกแตะ)', 'owner', 'mycap', function (S, api) {
    incAppraisalNow(S, api);
  });
  R('inc-s2-checker', G.owner, 'ใหม่ 09/11 · เพิ่มทุน · S2 คำขอจ่ายครั้งเดียว 450M รอ Checker ตรวจ แล้ว eBRS เพิ่มทุน +300M เป็นส่วนทุนที่ 2 (คำขอเดิมยังเป็น 450M ONETIME ของส่วนทุนที่ 1)', 'owner', 'mycap', function (S) {
    incCheckerNow(S);
  });
  R('inc-s2-after-approve', G.owner, 'แก้ 24/11 · เพิ่มทุน · S2 หลัง Approver อนุมัติ + Sign 450M (ขั้นเดียว DEC-254) → ส่วนทุนที่ 1 จ่ายครบ ส่วนทุนที่ 2 (+300M) ยังค้าง = INCREASE_PENDING · ปุ่มแจ้งชำระกลับมา (ตัวเลือกส่วนทุนมีเฉพาะส่วนที่ 2 ให้เลือก)', 'owner', 'mycap', function (S, api) {
    var tk = incApproverNow(S); S.role = 'approver'; S.taskI = S.tasks.indexOf(tk); S.view = 'task';
    S.modal = window.__rcmsRv.ss.otpModal([tk.ref]); api.render();   // DEC-254: the Approver's Approve = preview + Sign + OTP; run its last step (OTP confirmed)
    var b = document.getElementById('mxDoSign'); if (b) { b.disabled = false; b.onclick(); }
    S.role = 'owner'; S.modal = null; S.view = 'mycap'; S.sel = E1002;
  });
  R('inc-s4-partial', G.owner, 'ใหม่ 09/11 · เพิ่มทุน · S4 แบ่งจ่ายอยู่ (ส่วนทุนที่ 1: จ่ายงวด 1 แล้ว 300M จาก 1,000M เหลือ 700M) → eBRS เพิ่ม +300M เป็นส่วนทุนที่ 2 (ยังไม่จ่าย) → INCREASE_PENDING ทุนค้างรวม 1,000M', 'owner', 'mycap', function (S) {
    asOwner(S, E1001); incApply(S, E1001);
  });
  R('inc-s3-completed', G.owner, 'ใหม่ 09/11 · เพิ่มทุน · S3 จ่ายครบแล้ว (COMPLETED 180M = ส่วนทุนที่ 1) → eBRS เพิ่ม +300M เป็นส่วนทุนที่ 2 → INCREASE_PENDING ทุนค้าง 300M', 'owner', 'mycap', function (S) {
    asOwner(S, E1005); incApply(S, E1005);
  });
  R('owner-mycap-valuer-return', G.owner, 'ใหม่ 09/11 · Owner · Valuation firm ตีกลับทรัพย์สินชิ้นเดียว (คำขอยังเป็น APPRAISAL_PENDING · แจ้งเตือนในกระดิ่ง)', 'owner', 'mycap', function (S, api) {
    valJobScreen(S, api); api.render();
    S.cfValRetTxt = 'ไม่พบเอกสารสิทธิ์ที่ตรงกับทรัพย์สินที่แจ้ง กรุณาแนบสำเนาโฉนดที่ชัดเจนแล้วส่งใหม่'; S.modal = { type: 'cfValRet', ji: S.valI, err: '' }; api.render();
    var b = document.querySelector('[data-cfvalretok]'); if (b && b.onclick) b.onclick();
    S.role = 'owner'; S.view = 'mycap'; S.sel = E1010; S.modal = null; S.bell = true;
  });
  R('owner-mycap-maker-draft-hidden', G.owner, 'ใหม่ 08/11 · Owner · วิสาหกิจที่ Maker มี draft ค้างอยู่ — Owner ไม่เห็น draft ของ Maker (draft เห็นเฉพาะฝั่งที่สร้าง)', 'owner', 'mycap', function (S, api) {
    asOwner(S, E1002); var e = ent(S, E1002), c = api.payNew('cash', 135000000); c.touched = true;
    e.rvDrafts = [{ id: 'DRF-1001', byRole: 'maker', payMode: 'partial', pays: [c], savedAt: '03/08/2026 14:20', by: 'ນ. ຄຳລາ' }];
  });
  R('mx-owner-reject-pending', G.owner, 'ใหม่ 17/11 · Owner เห็นแค่ Pending ระหว่างรอ Approver ยืนยัน reject (DEC-156)', 'owner', 'mycap', function (S) { mxPend(S, 0); asOwner(S, S.tasks[0].ent.id); });
  R('mx-owner-cert-signed', G.owner, 'แก้ 20/11 · Owner · ตัวดู PDF ของใบรับรองทุนทั้งหมด ELN-2025-1011 (ลงนามแล้ว) เปิดจากปุ่ม View (ลงนามครั้งเดียวเมื่อทุกงวดจ่ายครบ, DEC-202)', 'owner', 'mycap', function (S) {
    signDemo(S, E1011); asOwner(S, E1011);
    S.modal = { type: 'certPreview', signed: true, cert: window.__rcmsRv.ss.cert(E1011) };
  });

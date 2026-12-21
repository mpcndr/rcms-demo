// Screen states of "owner-declare-payment" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file). Each R(...) call keeps its original comments.
  R('owner-declare-pending', G.owner, 'ใหม่ 06/11 · Owner · แจ้งชำระเพิ่มขณะมีรายการรออนุมัติ (ป้าย Additional payment + ข้อความยอดสูงสุดหักรออนุมัติแล้ว · ไม่มีขั้นต่ำ)', 'owner', 'declare', function (S) { asOwner(S, E1002); declare(S, E1002); });
  R('owner-declare-resubmit', G.owner, 'ใหม่ 06/11 · Owner · หน้าแก้ไขแล้วส่งใหม่ (ดึงข้อมูลเดิมของคำขอที่ถูกส่งกลับ + กล่องความเห็นผู้ตรวจปักด้านบน)', 'owner', 'declare', function (S) { asOwner(S, E1006); resub(S, E1006); });
  R('tr3-owner-declare', G.owner, 'แก้ 19/11 · Owner · แจ้งชำระทุน · เลือกส่วนทุน (3 ส่วน: ส่วนที่ 1 Declare ครั้งที่ 1 แล้ว เกินกำหนด → ครั้งที่ 2 ต้องครบทุกประเภท · ส่วนที่ 2 ผ่อนผัน มี draft · ส่วนที่ 3 ยังไม่ครบกำหนด มี draft) · เปิดมาที่ส่วนที่ 1 ฟอร์มว่าง', 'owner', 'declare', function (S) { asOwner(S, E1015); declare(S, E1015); });
  R('tr3-owner-declare-t2', G.owner, 'แก้ 19/11 · Owner · แจ้งชำระทุน · เลือกส่วนทุนที่ 2 (ผ่อนผัน) → โหลด draft ของส่วนที่ 2 (เงินสด 100M) · Declare ครั้งที่ 1 ขั้นต่ำ 30% ของส่วนที่ 2 (60M, DEC-216) · ไม่มีตัวเลือกจ่ายเต็ม / แบ่ง', 'owner', 'declare', function (S) {
    asOwner(S, E1015); var d = ent(S, E1015).rvDrafts.filter(function (x) { return x.tr === 'T2' && x.byRole === 'owner'; })[0];   // 19/11 audit: a tranche with a draft opens that draft
    S.form = { payMode: d.payMode, tr: 'T2', pays: JSON.parse(JSON.stringify(d.pays)).map(function (q) { q.open = true; q.touched = false; return q; }), err: '', rvDraftId: d.id, rvDraftMode: d.payMode };
  });
  R('tr-declare-remaining', G.owner, 'แก้ 19/11 · Owner · แจ้งชำระทุน · ส่วนทุนที่ Declare ครั้งที่ 1 แล้ว → ครั้งที่ 2 ต้องครบยอดคงเหลือของส่วนที่ 1 = 210M ทุกประเภท (DEC-208 / DEC-235) · ตัดคำขอรอตรวจ CAP-202608-000961 ของ Checker ออกจาก seed ไม่งั้นส่วนที่ 1 ถูกบล็อกและฟอร์มเปิดส่วนที่ 2', 'owner', 'declare', function (S) {
    asOwner(S, E1016); dropTasks(S, function (x) { return (x.ent && x.ent.id === E1016 && x.ref === 'CAP-202608-000961'); });   // 19/11: that penalty-waive seed (whole outstanding, no tranche) counts as pending on T1 and blocks it
    declare(S, E1016);
  });
  R('tr-declare-single', G.owner, 'ใหม่ 10/11 · Owner · แจ้งชำระทุน · วิสาหกิจมีส่วนทุนเดียว → ไม่แสดงรายการเลือกส่วนทุน (ฟอร์มเหมือนเดิม)', 'owner', 'declare', function (S) { asOwner(S, E1010); declare(S, E1010); });
  docScreen('doc-cash-domestic', 'เงินสด · แหล่งทุนในประเทศ (ค่าเริ่มต้น): ใบแจ้งการโอนเงินผ่านธนาคาร (บังคับ) + อื่นๆ · ใต้ชื่อช่องมีข้อความ "สูงสุด 5 ไฟล์ · ไฟล์ละไม่เกิน 15 MB" · การ์ดคำร้องแจ้งการชำระทุน + ปุ่มดาวน์โหลดแบบฟอร์ม', 'cash');
  docScreen('doc-cash-foreign', 'เงินสด · แหล่งทุนต่างประเทศ: ใบแจ้งการโอนเงิน + ใบยืนยันการนำเข้าทุนจาก ธปท.ลาว + หนังสือจาก ธปท.ลาว (บังคับ 3 ช่อง) + อื่นๆ', 'cashfor');
  docScreen('doc-vehicle', 'ยานพาหนะ: เล่มทะเบียน + หนังสือโอนกรรมสิทธิ์จากกรมขนส่ง (บังคับ) · รายงานประเมินราคา / ใบปลอดภาระผูกพัน / อื่นๆ (ไม่บังคับ)', 'car');
  docScreen('doc-building', 'อาคาร: เอกสารโอนกรรมสิทธิ์ (บังคับ) · รายงานประเมินราคา / ใบตาดินของที่ตั้ง / ใบอนุญาตก่อสร้าง / อื่นๆ (ไม่บังคับ)', 'building');
  docScreen('doc-land', 'ที่ดิน: ใบตาดิน/ใบอนุญาตใช้ที่ดิน + เอกสารโอนกรรมสิทธิ์ (บังคับ) · แผนที่ตาดิน / ใบปลอดจำนอง / อื่นๆ (ไม่บังคับ)', 'land');
  docScreen('doc-labour', 'แรงงาน: สัญญาก่อตั้งหุ้นส่วน (บังคับ) + อื่นๆ (ไม่บังคับ)', 'labour');
  R('doc-petition-missing', G.owner, 'ใหม่ 10/11 · Owner · กด Submit โดยยังไม่แนบคำร้องแจ้งการชำระทุน → การ์ดคำร้องขึ้นข้อความแจ้งเตือนสีแดง (ไม่ส่ง)', 'owner', 'declare', function (S, api) {
    asOwner(S, E1010); var c = docBlock(S, api, 'cash');
    c.files = [{ k: 'BANK_STATEMENT', name: 'bank-transfer-statement.pdf', size: '312 KB' }];
    declare(S, E1010, 'full', [c]); S.view = 'declare'; api.render();
    var b = document.getElementById('submitDeclare'); if (b && b.onclick) b.onclick();
  });
  docScreen('doc-limit-reached', 'ช่องเอกสารครบ 5 ไฟล์ → แทนที่โซนอัปโหลดด้วยข้อความ "ครบจำนวนสูงสุดแล้ว (5/5)" (ช่องใบแจ้งการโอนเงิน) · คำร้องแจ้งการชำระทุนแนบแล้ว', 'cash', function (S, p) {
    p.files = [1, 2, 3, 4, 5].map(function (n) { return { k: 'BANK_STATEMENT', name: 'bank-transfer-statement-' + n + '.pdf', size: (200 + n * 20) + ' KB' }; });
    S.form.petition = window.__rcmsRv.petMock();
  });
  R('tr4-owner-declare-3paid', G.owner, 'ใหม่ 10/11 · Owner · แจ้งชำระทุน · 4 ส่วนทุน จ่ายครบแล้ว 3 → แสดงครบทั้ง 4 (3 ส่วนเลือกไม่ได้ "Paid in full") เหลือส่วนที่ 4 เลือกไว้แล้ว', 'owner', 'declare', function (S) { asOwner(S, 'ELN-2025-1017'); declare(S, 'ELN-2025-1017'); });
  R('tr3-owner-declare-drafts', G.owner, 'ใหม่ 10/11 · Owner · แจ้งชำระทุน · draft แยกต่อก้อนทุน (DEC-087) · เข้าหน้าแล้วเลือก radio แรกที่เลือกได้ (ส่วนที่ 1) · ส่วนที่ 2 และ 3 มีชิป "Draft saved" · คลิกก้อนไหนเปิด draft ของก้อนนั้น (สลับไปมาแล้ว draft ไม่หาย)', 'owner', 'declare', function (S) { asOwner(S, E1015); declare(S, E1015); });
  R('tr3-owner-declare-draft-t3', G.owner, 'แก้ 19/11 · Owner · แจ้งชำระทุน · เปิด draft ของส่วนทุนที่ 3 (ครบยอด 150M) · เลือก radio ส่วนที่ 3 ไว้แล้ว', 'owner', 'declare', function (S) {
    asOwner(S, E1015); var d = ent(S, E1015).rvDrafts.filter(function (x) { return x.tr === 'T3'; })[0];
    S.form = { payMode: d.payMode, tr: d.tr, pays: JSON.parse(JSON.stringify(d.pays)).map(function (q) { q.open = true; q.touched = false; return q; }), err: '', rvDraftId: d.id, rvDraftMode: d.payMode };
  });
  R('tr3-owner-declare-switch-dirty', G.owner, 'แก้ 19/11 · Owner · แจ้งชำระทุน · เปลี่ยนส่วนทุนหลังกรอกข้อมูลแล้ว (Capital being paid หรือฟอร์ม notification: อีเมล/เบอร์/ไฟล์ฟอร์มที่ลงนาม) → ขึ้น modal เตือนข้อมูลจะหาย · Stay / Switch (DEC-224)', 'owner', 'declare', function (S) { asOwner(S, E1015); declare(S, E1015); S.modal = { type: 'rsSwitchTr', nu: 'T2' }; });
  R('tr3-owner-declare-switch-silent', G.owner, 'แก้ 19/11 · Owner · แจ้งชำระทุน · ยังไม่แก้อะไร (เปิดมาแค่ข้อมูลเริ่มต้น/draft) → กดเลือกส่วนทุนอื่นแล้วสลับเงียบ ๆ ไม่มี modal · ลองกรอกแล้วสลับเพื่อดู modal (DEC-224)', 'owner', 'declare', function (S) { asOwner(S, E1015); declare(S, E1015); });
  R('inc-s3-declare', G.owner, 'ใหม่ 09/11 · เพิ่มทุน · S3 ฟอร์มแจ้งชำระ · รายการส่วนทุนแสดงทั้ง 2 ส่วน (ส่วนที่ 1 จ่ายครบ = เลือกไม่ได้ · ส่วนที่ 2 เลือกไว้แล้ว) · Declare ครั้งที่ 1 ของส่วนที่ 2 ขั้นต่ำ 90M (30% ของยอดเพิ่ม 300M, DEC-216) · ไม่มีตัวเลือกจ่ายเต็ม / แบ่ง', 'owner', 'declare', function (S, api) {
    asOwner(S, E1005); incApply(S, E1005);
    declare(S, E1005, 'partial', [api.payNew('cash', Math.round(INC_ADD * 0.3))]);
  });
  R('inc-s1-declare', G.owner, 'ใหม่ 10/11 · เพิ่มทุน · S1 ฟอร์มแจ้งชำระ · เลือกส่วนทุนได้ทั้ง 2 ส่วน (ส่วนที่ 1 = 500M ยังไม่จ่าย / ส่วนที่ 2 = +300M) · แผนชำระคิดจากทุนของส่วนที่เลือก', 'owner', 'declare', function (S) {
    asOwner(S, E1010); incApply(S, E1010); declare(S, E1010);
  });
  R('inc-s4-declare', G.owner, 'ใหม่ 10/11 · เพิ่มทุน · S4 ฟอร์มแจ้งชำระ · ส่วนที่ 1 Declare ครั้งที่ 1 แล้ว (ครั้งที่ 2 ต้องครบ 700M) / ส่วนที่ 2 +300M ยังไม่ Declare (ครั้งที่ 1 ขั้นต่ำ 90M)', 'owner', 'declare', function (S) {
    asOwner(S, E1001); incApply(S, E1001); declare(S, E1001);
  });
  R('owner-declare-asset-returned', G.owner, 'ใหม่ 09/11 · Owner · แก้ไขเฉพาะทรัพย์สินที่ถูกตีกลับ (รายการอื่นอ่านอย่างเดียว · ส่งใหม่กลับไปบริษัทเดิม ไม่สร้างคำขอใหม่)', 'owner', 'declare', function (S, api) {
    assetReturnedNow(S, api); S.tx = { ent: E1010, idx: lastRowIdx(S, E1010), back: 'mycap' }; S.view = 'tx'; api.render();
    var b = document.querySelector('[data-cfpedit]'); if (b && b.onclick) b.onclick({ stopPropagation: function () {} });
  });
  R('owner-declare-asset-returned-add', G.owner, 'ใหม่ 18/11 · Owner แก้หลังบริษัทประเมิน Return + เพิ่ม asset ใหม่ (DEC-203)', 'owner', 'declare', function (S, api) {
    assetReturnedNow(S, api); S.tx = { ent: E1010, idx: lastRowIdx(S, E1010), back: 'mycap' }; S.view = 'tx'; api.render();
    var b = document.querySelector('[data-cfpedit]'); if (b && b.onclick) b.onclick({ stopPropagation: function () {} });
    var a = document.querySelector('[data-addnewasset]'); if (a && a.onclick) a.onclick();
  });
  R('owner-declare-save-draft', G.owner, 'ใหม่ 08/11 · Owner · แจ้งชำระทุน มีปุ่ม Save draft ข้าง Submit', 'owner', 'declare', function (S, api) {
    var c = api.payNew('cash', 100000000); c.touched = true; declare(S, E1001, 'full', [c]);
  });
  R('owner-declare-type-cashonly', G.owner, 'ใหม่ 17/11 · Owner · แจ้งชำระทุน · eBRS มีทุนเงินสดอย่างเดียว → เลือกวัตถุ/แรงงานไม่ได้ (DEC-164)', 'owner', 'declare', function (S, api) {
    asOwner(S, E1010);
    var e = ent(S, E1010); e.capBy = { cash: e.cap, asset: 0, labour: 0 };
    var c = api.payNew('cash', e.cap); c.touched = true; c.acctNo = '010-2-45821-3'; c.acctName = 'Savannakhet Rice Mill Co., Ltd.';
    c.files = [{ k: 'BANK_STATEMENT', lbl: api.t('dcEvidence'), name: 'bank-slip.pdf', size: '312 KB' }];
    declare(S, E1010, 'full', [c]);
  });
  R('owner-declare-over-type', G.owner, 'ใหม่ 17/11 · Owner · ยอดวัตถุเกินทุนประเภทวัตถุ → กด Submit แล้วขึ้นรายการ error (DEC-165, DEC-185 ข้อ 3)', 'owner', 'declare', function (S, api) {
    asOwner(S, E1010);
    var e = ent(S, E1010), cb = window.__rcmsRv.capBy(e);   // default 50 / 40 / 10 % of the capital
    var a = window.__rcmsRv.asInNet(api.payNew('asset', 0));
    a.cat = 'land'; a.vals.landEstimatedPrice = num(Math.round(cb.asset * 1.2));
    a.vals.deedNo = '4471-C'; a.touched = true;
    a.files = [{ k: 'TITLE_DEED', name: 'title-deed-copy.pdf', size: '1.2 MB' }, { k: 'OWNERSHIP_TRANSFER', name: 'ownership-transfer.pdf', size: '640 KB' }];
    declare(S, E1010, 'full', [a]);
    S.form.tried = true;   // 18/11: post-Submit state
  });
  R('owner-declare-cash-under-min', G.owner, 'แก้ 19/11 · Owner · Declare ครั้งที่ 1 · eBRS เงินสด 20% / วัตถุ 60% / แรงงาน 20% · กรอกเงินสดครบ 20% แต่ยอดรวมต่ำกว่าขั้นต่ำ 30% ของรอบ → บรรทัด error ขั้นต่ำ 30% · แสดงหลังกด Submit (DEC-216)', 'owner', 'declare', function (S, api) {
    asOwner(S, E1010);
    var e = ent(S, E1010); e.capBy = { cash: Math.round(e.cap * 0.2), asset: Math.round(e.cap * 0.6), labour: e.cap - Math.round(e.cap * 0.2) - Math.round(e.cap * 0.6) };
    var c = api.payNew('cash', e.capBy.cash); c.touched = true; c.acctNo = '010-2-45821-3'; c.acctName = 'Savannakhet Rice Mill Co., Ltd.';
    c.files = [{ k: 'BANK_STATEMENT', lbl: api.t('dcEvidence'), name: 'bank-slip.pdf', size: '312 KB' }];
    c.shareholder = window.__rcmsRv.shareholders(ent(S, E1010))[0];   // 19/11 audit: DEC-208 shareholder set, so only the amount line shows after Submit
    declare(S, E1010, 'partial', [c]); S.form.tried = true;   // 18/11: post-Submit state
  });
  R('owner-declare-cash-partial', G.owner, 'แก้ 19/11 · Owner · Declare ครั้งที่ 1 · eBRS เงินสด 250M · กรอกเงินสด 160M (ไม่ต้องเท่ายอด eBRS · รวมผ่านขั้นต่ำ 30%) → หลังกด Submit ไม่มี error เรื่องยอด (DEC-208/216 แทน DEC-201)', 'owner', 'declare', function (S, api) {
    asOwner(S, E1010);
    var c = api.payNew('cash', 160000000); c.touched = true; c.acctNo = '010-2-45821-3'; c.acctName = 'Savannakhet Rice Mill Co., Ltd.';
    c.files = [{ k: 'BANK_STATEMENT', lbl: api.t('dcEvidence'), name: 'bank-slip.pdf', size: '312 KB' }];
    c.shareholder = window.__rcmsRv.shareholders(ent(S, E1010))[0];   // 19/11 audit: DEC-208 shareholder set, so only the amount line shows after Submit
    declare(S, E1010, 'partial', [c]); S.form.tried = true;
  });
  R('owner-declare-field-errors', G.owner, 'ใหม่ 18/11 · Owner · แจ้งชำระทุน · หลังกด Submit: error ระดับช่อง (กรอบแดง + ข้อความใต้ช่อง) · บล็อก Cash ไม่กรอกยอดและบัญชี · บล็อก Asset ขาดเลขที่โฉนด', 'owner', 'declare', function (S, api) {
    asOwner(S, E1010);
    var c = api.payNew('cash', 0); c.touched = true; c.acctNo = ''; c.acctName = ''; c.err = api.t('errAmt'); c.ferr = {};
    var a = window.__rcmsRv.asInNet(api.payNew('asset', 0));
    a.cat = 'land'; a.vals.landEstimatedPrice = num(100000000); a.vals.deedNo = ''; a.touched = true; a.err = api.t('errAssetField'); a.ferr = {};
    declare(S, E1010, 'full', [c, a]); S.form.tried = true;
  });
  R('owner-declare-final-mismatch', G.owner, 'แก้ 19/11 · Owner · Declare ครั้งที่ 2 · เงินสดน้อยกว่าที่เหลือ + วัตถุเกินที่เหลือของประเภท → 2 บรรทัดต่อประเภท (ครั้งที่ 2 ต้องครบทุกประเภท DEC-208) · แสดงหลังกด Submit', 'owner', 'declare', function (S, api) {
    var e = ent(S, E1010);   // same seed as owner-declare-inst2-35: instalment 1 = 175M cash; eBRS 50/40/10 -> remaining cash 75M, asset 200M, labour 50M
    e.paid = 175000000; e.status = 'PARTIAL';
    e.insts = [{ no: 1, amt: 175000000, state: 'paid', meta: { lo: 'ຢືນຢັນແລ້ວ 20/07/2026', en: 'Confirmed 20/07/2026' } },
      { no: 2, amt: 325000000, state: 'due', meta: { lo: 'ຍັງບໍ່ແຈ້ງຮູບແບບການຊຳລະ', en: 'Payment form not yet declared' } }];
    e.hist.push({ d: '20/07/2026', a: { lo: 'ຊຳລະທຶນງວດທີ 1 (ເງິນສົດ)', en: 'Capital instalment 1 received (cash)' }, m: 'cash', v: 175000000, u: 'ນ. ສີວິໄລ', f: '2', ch: 'chCounter', st: 'complete' });
    asOwner(S, E1010);
    var c = api.payNew('cash', 50000000); c.touched = true; c.acctNo = '010-2-45821-3'; c.acctName = 'Savannakhet Rice Mill Co., Ltd.';
    c.files = [{ k: 'BANK_STATEMENT', lbl: api.t('dcEvidence'), name: 'bank-slip.pdf', size: '312 KB' }];
    var a = window.__rcmsRv.asInNet(api.payNew('asset', 0));
    a.cat = 'land'; a.vals.landEstimatedPrice = num(250000000); a.vals.deedNo = '4471-C'; a.touched = true;
    a.files = [{ k: 'TITLE_DEED', name: 'title-deed-copy.pdf', size: '1.2 MB' }, { k: 'OWNERSHIP_TRANSFER', name: 'ownership-transfer.pdf', size: '640 KB' }];
    declare(S, E1010, 'full', [c, a]); S.form.tried = true;   // 18/11: post-Submit state
  });
  R('owner-declare-draft-continue', G.owner, 'ใหม่ 08/11 · Owner · Edit draft: เปิดฟอร์มแจ้งชำระที่เติมข้อมูลจาก draft (มีปุ่ม Delete draft ข้าง Save draft)', 'owner', 'declare', function (S, api) {
    draftNow(S, api, E1001, 1); var d = ent(S, E1001).rvDrafts[0];
    S.form = { payMode: d.payMode, pays: JSON.parse(JSON.stringify(d.pays)), err: '', rvDraftId: d.id, rvDraftMode: d.payMode }; S.view = 'declare';
  });
  R('owner-declare', G.owner, 'Owner · แจ้งชำระทุนด้วยตนเอง (ฟอร์มว่าง · การ์ดยอดทุนด้านบน)', 'owner', 'declare', function (S) { declare(S, E1001); });
  R('owner-declare-overdue-first', G.owner, 'แก้ 19/11 · Owner · Declare ครั้งที่ 1 ขณะเลยกำหนด (ยังกรอกได้ตั้งแต่ 30% ถึงครบยอด)', 'owner', 'declare', function (S) {
    asOwner(S, 'ELN-2025-1013'); declare(S, 'ELN-2025-1013');
  });
  R('owner-declare-first', G.owner, 'แก้ 19/11 · Owner · Declare ครั้งที่ 1 ไม่ครบยอด (ขั้นต่ำ 30% ของรอบ DEC-216)', 'owner', 'declare', function (S) {
    asOwner(S, E1010); declare(S, E1010, 'partial');
  });
  R('owner-declare-split-below', G.owner, 'แก้ 19/11 · Owner · Declare ครั้งที่ 1 · ยอดรวมต่ำกว่าขั้นต่ำ 30% ของรอบ → error ตอน Submit (DEC-216)', 'owner', 'declare', function (S, api) {
    asOwner(S, E1010);
    var c = api.payNew('cash', 100000000);
    c.touched = true; c.acctNo = '010-2-45821-3'; c.acctName = 'Infinitech Sole Co., Ltd';
    c.files = [{ k: 'BANK_STATEMENT', lbl: api.t('dcEvidence'), name: 'bank-slip.pdf', size: '312 KB' }];
    c.shareholder = window.__rcmsRv.shareholders(ent(S, E1010))[0];   // 19/11 audit: DEC-208 shareholder set, so only the amount line shows after Submit
    declare(S, E1010, 'partial', [c]);
    S.form.tried = true;   // 18/11 DEC-185 (3): rendered as if Submit was just clicked (the error list is built by the Declare patch)
  });
  R('owner-declare-amt-adjusted', G.owner, 'แก้ 19/11 · Owner · Declare ครั้งที่ 1 · กรอกยอดต่ำกว่าขั้นต่ำ 30% → error หลังกด Submit ไม่ปรับยอดให้ (ช่องคงเป็น 50,000,000)', 'owner', 'declare', function (S, api) {
    asOwner(S, E1010);
    var c = api.payNew('cash', 50000000);
    c.touched = true; c.acctNo = '010-2-45821-3'; c.acctName = 'Infinitech Sole Co., Ltd';
    c.files = [{ k: 'BANK_STATEMENT', lbl: api.t('dcEvidence'), name: 'bank-slip.pdf', size: '312 KB' }];
    c.shareholder = window.__rcmsRv.shareholders(ent(S, E1010))[0];   // 19/11 audit: DEC-208 shareholder set, so only the amount line shows after Submit
    declare(S, E1010, 'partial', [c]);
    S.form.petition = [{ k: 'PETITION', name: 'notification-form.pdf', size: '210 KB' }];
    S.form.tried = true;   // 19/11 audit: post-Submit state; the DEC-216 minimum line comes from X.totalLines (dec215-216 patch), not the old rvErrBelowMin text
  });
  R('owner-declare-inst2-35', G.owner, 'แก้ 19/11 · Owner · Declare ครั้งที่ 2 หลังครั้งที่ 1 ได้ 35% → ต้องครบยอดคงเหลือ 65% ทุกประเภท', 'owner', 'declare', function (S) {
    var e = ent(S, E1010);
    e.paid = 175000000; e.status = 'PARTIAL';
    e.insts = [{ no: 1, amt: 175000000, state: 'paid', meta: { lo: 'ຢືນຢັນແລ້ວ 20/07/2026', en: 'Confirmed 20/07/2026' } },
      { no: 2, amt: 325000000, state: 'due', meta: { lo: 'ຍັງບໍ່ແຈ້ງຮູບແບບການຊຳລະ', en: 'Payment form not yet declared' } }];
    e.hist.push({ d: '20/07/2026', a: { lo: 'ຊຳລະທຶນງວດທີ 1 (ເງິນສົດ)', en: 'Capital instalment 1 received (cash)' }, m: 'cash', v: 175000000, u: 'ນ. ສີວິໄລ', f: '2', ch: 'chCounter', st: 'complete' });
    asOwner(S, E1010); declare(S, E1010);
  });
  R('owner-declare-blocks', G.owner, 'Owner · แจ้งชำระทุน (เงินสด + ทรัพย์สิน + แรงงาน · ครบยอดแล้ว "+ เพิ่มรายการทุน" หายไป)', 'owner', 'declare', function (S, api) {
    declare(S, E1001, 'full', blocks(S, api, E1001));
  });
  R('owner-declare-docs', G.owner, 'ใหม่ 06/11 · Owner · แจ้งชำระทุน · กล่องเอกสารแยกประเภท มีไฟล์หลายไฟล์ต่อกล่อง (S1)', 'owner', 'declare', function (S, api) {
    var pays = blocks(S, api, E1001), f = function (k, lbl, name, size) { return { k: k, lbl: lbl, name: name, size: size }; };
    pays[0].acctNo = '010-2-45821-3'; pays[0].acctName = 'Infinitech Sole Co., Ltd'; pays[0].touched = true;
    pays[0].files = [f('BANK_STATEMENT', api.t('dcEvidence'), 'bank-slip.pdf', '312 KB')];
    pays[1].touched = true; pays[1].vals.deedNo = '4471-C';
    pays[1].files = [f('TITLE_DEED', 'Title deed', 'title-deed-copy.pdf', '1.2 MB'), f('OWNERSHIP_TRANSFER', 'Ownership transfer', 'ownership-transfer.pdf', '640 KB'), f('OTHER', 'Other documents', 'asset-photos.jpg', '640 KB'), f('OTHER', 'Other documents', 'asset-photos-2.jpg', '705 KB')];
    pays[2].touched = true; pays[2].lb.name = 'Somsack Phommavong'; pays[2].lb.idNo = '010123456789'; pays[2].lb.role = 'Site engineer'; pays[2].lb.months = '12';
    pays[2].files = [f('PARTNERSHIP_AGREEMENT', 'Partnership agreement', 'labour-contribution-agreement.pdf', '860 KB'), f('OTHER', 'Other documents', 'id-passport-copy.pdf', '420 KB'), f('OTHER', 'Other documents', 'id-passport-copy-2.pdf', '388 KB')];
    declare(S, E1001, 'full', pays);
  });
  R('owner-declare-labour-remark', G.owner, 'ใหม่ 06/11 · Owner · แจ้งชำระทุนด้วยแรงงาน · กรอก Remark (S6)', 'owner', 'declare', function (S, api) {
    var p = api.payNew('labour', Math.round(ent1001Left(S) * 0.2));
    p.touched = true; p.lb.name = 'Somsack Phommavong'; p.lb.idNo = '010123456789'; p.lb.role = 'Site engineer'; p.lb.months = '12';
    p.lb.remark = 'Two site engineers worked 12 months on the warehouse build; hours are logged in the attached agreement.';
    p.files = [{ k: 'PARTNERSHIP_AGREEMENT', lbl: 'Partnership agreement', name: 'labour-contribution-agreement.pdf', size: '860 KB' }, { k: 'OTHER', lbl: 'Other documents', name: 'id-passport-copy.pdf', size: '420 KB' }];
    declare(S, E1001, 'full', [p]);
  });
  R('owner-declare-over', G.owner, 'ใหม่ 06/11 · Owner · แจ้งชำระทุน · ยอดรวมเกินยอดคงเหลือ → กด Submit แล้วขึ้นข้อความ (DEC-165 แทน S5 เตือนแล้วยอมให้ส่ง)', 'owner', 'declare', function (S, api) {
    overPays(S, api);
  });
  R('modal-declare-once-split', G.owner, 'เลิกใช้ 19/11 · Modal นี้ไม่ขึ้นแล้ว (DEC-208 ไม่มีตัวเลือกแบ่งงวด · Declare ครั้งที่ 1 ครบยอด → ระบบบันทึก ONETIME เองโดยไม่ถาม) · เก็บไว้ดูของเดิม', 'owner', 'declare', function (S, api) {
    asOwner(S, E1010);
    var e = ent(S, E1010), left = e.cap - e.paid;
    declare(S, E1010, 'partial', [oncePays(S, api, E1010, left)]);
    S.modal = { type: 'rvOnce', amt: left };
  });
  /* 24/11 DEC-253 submission fee (submission fee setting set to 50,000 LAK for these states; the default is 0 LAK = no pay step) + DEC-264 asset type Other */
  function subFee50k(S) { S.rwset = S.rwset || window.__rcmsRv.rwInit(); S.rwset.subFee = 50000; }
  R('owner-declare-fee-pay', G.owner, 'ใหม่ 24/11 · Owner · แจ้งชำระทุน · แถว "Submission fee 50,000 LAK" เหนือปุ่ม Submit · ยังไม่จ่าย → กด Submit แล้วขึ้น QR ให้จ่าย จ่ายแล้วส่งคำขอต่อเอง (01/12) (DEC-253 · ค่าตั้งไว้ใน setting ที่ mockup ไม่มีหน้า admin (DEC-303) · ค่าเริ่มต้น 0 LAK = ข้ามขั้นจ่าย)', 'owner', 'declare', function (S, api) {
    asOwner(S, E1010); subFee50k(S); declare(S, E1010, 'full', [docBlock(S, api, 'cash')]);
  });
  R('owner-declare-fee-qr', G.owner, 'ใหม่ 24/11 · Owner · แจ้งชำระทุน · modal QR จ่ายค่าธรรมเนียมยื่นคำขอ 50,000 LAK ที่ขึ้นหลังกด Submit (คลิก QR = จำลองว่าจ่ายแล้ว แล้วส่งคำขอต่อ · DEC-253)', 'owner', 'declare', function (S, api) {
    asOwner(S, E1010); subFee50k(S); declare(S, E1010, 'full', [docBlock(S, api, 'cash')]); S.modal = { type: 'sbfqr', submit: true };
  });
  R('owner-declare-fee-paid', G.owner, 'ใหม่ 24/11 · Owner · แจ้งชำระทุน · จ่ายค่าธรรมเนียมยื่นคำขอแล้ว: ป้าย Paid + ปุ่ม Submit กดได้ · ใบแจ้งหนี้ PAID "Submission fee" ขึ้นใน My Invoices (DEC-253)', 'owner', 'declare', function (S, api) {
    asOwner(S, E1010); subFee50k(S); declare(S, E1010, 'full', [docBlock(S, api, 'cash')]);
    S.invs.push({ id: 'INV-SUB-2026-0001', ent: E1010, kind: 'sysfee', title: { lo: 'ຄ່າທຳນຽມຍື່ນຄຳຮ້ອງ', en: 'Submission fee' }, amt: 50000, due: '04/08/2026', status: 'PAID', paidAt: '04/08/2026', receipt: 'RCP-2026-0701', channel: 'qr' });
    S.form.sbf = { paid: true, amt: 50000, inv: 'INV-SUB-2026-0001' };
  });
  /* 21/12 DEC-383: no fee row above Submit; Submit asks the backend, a fee due = slip-upload modal like Request certificate (DEC-377) */
  R('owner-declare-fee-slip', G.owner, 'ใหม่ 21/12 · Owner · แจ้งชำระทุน · ไม่มีแถว Submission fee เหนือปุ่ม Submit แล้ว · กด Submit → ตรวจฟอร์มครบทุกข้อก่อน (ฟอร์มคำร้อง, รายการทุน, ผู้ถือหุ้น, ยอดเงิน, ยืนยันจ่ายเต็ม) → ผ่านทั้งหมดแล้วค่อยถามหลังบ้านว่าต้องจ่ายไหม (ขั้นสุดท้ายก่อนส่ง) → ต้องจ่าย = modal "Submission fee": Enterprise / Submission fee 50,000 LAK / Upload payment slip / Note · Close / Submit (แบบ Request certificate) (DEC-383)', 'owner', 'declare', function (S, api) {
    asOwner(S, E1010); subFee50k(S); declare(S, E1010, 'full', [docBlock(S, api, 'cash')]); S.modal = { type: 'sbfup', submit: true };
  });
  R('owner-declare-fee-slip-file', G.owner, 'ใหม่ 21/12 · Owner · modal Submission fee: แนบสลิปแล้ว (บรรทัดชื่อไฟล์ · ขนาด + ✕) + Note · กด Submit = ส่งคำขอพร้อมสลิป (ใบแจ้งหนี้ Submission fee สถานะ Proof sent ใน My Invoices & Receipts) (DEC-383)', 'owner', 'declare', function (S, api) {
    asOwner(S, E1010); subFee50k(S); declare(S, E1010, 'full', [docBlock(S, api, 'cash')]); S.modal = { type: 'sbfup', submit: true, file: 'submission-fee-slip.pdf', note: 'Transferred from BCEL One' };
  });
  R('owner-declare-fee-slip-err', G.owner, 'ใหม่ 21/12 · Owner · modal Submission fee: กด Submit โดยไม่แนบสลิป = ข้อความแดง "Upload the payment slip" ไม่ส่งคำขอ (DEC-383)', 'owner', 'declare', function (S, api) {
    asOwner(S, E1010); subFee50k(S); declare(S, E1010, 'full', [docBlock(S, api, 'cash')]); S.modal = { type: 'sbfup', submit: true, err: true };
  });
  R('maker-declare-fee-slip', G.maker, 'ใหม่ 21/12 · Maker · แจ้งชำระแทนที่เคาน์เตอร์ · กด Submit → modal Submission fee อัปโหลดสลิปแบบเดียวกับ Owner (DEC-383)', 'maker', 'declare', function (S, api) {
    S.rwset = S.rwset || window.__rcmsRv.rwInit(); S.rwset.subFee = 50000; declare(S, E1001, 'full', blocks(S, api, E1001).slice(0, 1)); S.modal = { type: 'sbfup', submit: true };
  });
  SCREENS.forEach(function (s) {
    if (/^(owner|maker)-declare-fee-slip/.test(s.id)) s.fresh = '21/12';
    if (s.id === 'owner-declare-fee-qr') s.retired = 'ตัดออก 21/12: ไม่มี QR ค่าธรรมเนียมยื่นคำขอแล้ว อัปโหลดสลิปแทน (DEC-383)';
    if (s.id === 'owner-declare-fee-paid') s.retired = 'ตัดออก 21/12: ไม่มีขั้นจ่ายก่อน Submit แล้ว สลิปส่งไปพร้อมคำขอ (DEC-383)';
    if (s.id === 'owner-declare-fee-pay') s.retired = 'ตัดออก 21/12: ไม่มีแถว Submission fee เหนือปุ่ม Submit แล้ว (DEC-383)';
  });
  R('owner-declare-asset-other', G.owner, 'ใหม่ 24/11 · Owner · แจ้งชำระทุน · ทรัพย์สินประเภท Other (DEC-264): มีแค่ช่องมูลค่า + แนบเอกสารอะไรก็ได้หลายไฟล์ · โน้ตว่าช่องอื่นรอหัวหน้าทีม', 'owner', 'declare', function (S, api) {
    asOwner(S, E1010);
    var a = window.__rcmsRv.asInNet(api.payNew('asset', 100000000)); a.firmType = 'moic'; a.cat = 'other'; a.vals = { estimatedPrice: num(100000000) }; a.touched = true;
    a.files = [{ k: 'OTHER', name: 'equipment-list.pdf', size: '540 KB' }, { k: 'OTHER', name: 'purchase-invoice-scan.pdf', size: '1.1 MB' }];
    declare(S, E1010, 'full', [a]);
  });

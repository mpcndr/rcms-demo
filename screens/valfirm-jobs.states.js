// Screen states of "valfirm-jobs" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file). Each R(...) call keeps its original comments.
  R('valfirm-job-return', G.valfirm, 'ใหม่ 08/11 · Valuation firm · งานจากคำขอ มีปุ่ม Return to owner (ไม่มี Reject)', 'valfirm', 'valjobdetail', function (S, api) { valJobScreen(S, api); });
  R('modal-valfirm-return', G.valfirm, 'ใหม่ 09/11 · Modal Valuation firm ตีกลับเฉพาะทรัพย์สินชิ้นนี้ให้ Owner (ต้องระบุเหตุผล)', 'valfirm', 'valjobdetail', function (S, api) {
    valJobScreen(S, api); S.cfValRetTxt = ''; S.modal = { type: 'cfValRet', ji: S.valI, err: '' };
  });
  R('valfirm-list-returned', G.valfirm, 'ใหม่ 09/11 · Valuation firm · รายการงาน มีงานที่ตีกลับให้ Owner แล้ว (สถานะ Returned to owner = RETURNED_TO_OWNER · ไม่มีแถวกลุ่มต่อคำขอ)', 'valfirm', 'valfirm', function (S, api) {
    assetReturnedNow(S, api); S.role = 'valfirm'; S.view = 'valfirm';
  });
  R('valfirm-job-returned', G.valfirm, 'ใหม่ 09/11 · Valuation firm · รายละเอียดงานที่ตีกลับแล้ว (เหตุผล + รอ Owner แก้ไขทรัพย์สิน)', 'valfirm', 'valjobdetail', function (S, api) {
    assetReturnedNow(S, api); S.role = 'valfirm'; S.view = 'valjobdetail';
    S.valI = S.valjobs.indexOf(S.valjobs.filter(function (j) { return j.rvTaskRef && !j.seeded; })[0]);
  });
  R('valfirm-list-multi', G.valfirm, 'ใหม่ 09/11 · Valuation firm (Lao Valuation) · รายการงาน เห็น 2 งานจากคำขอเดียว (ที่ดิน 1/3 · รถ 3/3) · อาคาร 2/3 อยู่ที่ Mekong Appraisal', 'valfirm', 'valfirm', function (S, api) {
    multiItemNow(S, api); S.role = 'valfirm'; S.acct = null; S.view = 'valfirm';
  });
  R('valfirm-list-multi-mekong', G.valfirm, 'ใหม่ 09/11 · Valuation firm (Mekong Appraisal) · รายการงาน เห็นเฉพาะอาคาร 2/3 ของคำขอ 5 รายการ (บัญชี mekong.appraisal · สลับบัญชีได้จากเมนูมุมขวาบน)', 'valfirm', 'valfirm', function (S, api) {
    multiItemNow(S, api); S.role = 'valfirm'; S.acct = 'valfirm2'; S.view = 'valfirm';
  });
  R('valfirm-job-multi-mekong', G.valfirm, 'ใหม่ 09/11 · Valuation firm (Mekong Appraisal) · รายละเอียดงานอาคาร 2/3 (มีปุ่ม Return to owner)', 'valfirm', 'valjobdetail', function (S, api) {
    multiItemNow(S, api); S.role = 'valfirm'; S.acct = 'valfirm2'; S.valForm = { val: null, files: [], err: '', docType: 'valReport', docErr: '' };
    S.valI = S.valjobs.indexOf(multiJobs(S).filter(function (x) { return x.part[0] === 2; })[0]); S.view = 'valjobdetail';
  });
  R('valfirm-list-moic-mixed', G.valfirm, 'ใหม่ 11/11 · Valuation firm (Lao Valuation) · คิวงาน คำขอที่มีทรัพย์สิน 2 ชิ้น: ที่ดินเลือก MOIC (ไม่มีงาน) + รถเลือก In-network → เห็นงานเฉพาะรถ 1 งาน (DEC-089 · คำขอรอ firm ก่อนเข้า Checker)', 'valfirm', 'valfirm', function (S, api) {
    moicMixedNow(S, api); S.role = 'valfirm'; S.acct = null; S.view = 'valfirm';
  });
  R('valfirm-list', G.valfirm, 'Valuation firm · รายการงานของฉัน', 'valfirm', 'valfirm');
  R('valfirm-claim-modal', G.valfirm, 'ใหม่ 25/11 · Valuation firm · modal ยืนยันก่อน Appraise (DEC-307): จองงาน 15 นาที ผู้ใช้คนอื่นของบริษัทไม่เห็น · Start appraising → หน้างานที่มีฟอร์มประเมิน', 'valfirm', 'valfirm', function (S) { S.modal = { type: 'valClaim', first: 1 }; });
  R('valfirm-job-view', G.valfirm, 'ใหม่ 25/11 · Valuation firm · กดแถวงาน In progress = หน้างานดูอย่างเดียว ไม่มีฟอร์ม/Submit/Return (DEC-307)', 'valfirm', 'valjobdetail', function (S) { S.valI = jobIdx(S, 'doing'); S.valRo = true; S.valForm = { val: null, files: [], err: '', docType: 'valReport', docErr: '' }; });
  R('valfirm-job-doing', G.valfirm, 'แก้ 11/11 · Valuation firm · รายละเอียดงาน · สถานะ In progress (IN_PROGRESS) · มีปุ่ม Return to owner ทุกงานที่ doing (รวมงานตัวอย่าง)', 'valfirm', 'valjobdetail', function (S) { S.valI = jobIdx(S, 'doing'); S.valForm = { val: null, files: [], err: '', docType: 'valReport', docErr: '' }; });
  R('valfirm-job-seed-returned', G.valfirm, 'ใหม่ 11/11 · Valuation firm · งานตัวอย่างที่กด Return แล้ว (เหตุผล + รอ Owner) — งานตัวอย่างไม่มีคำขอฝั่ง Owner ให้เปลี่ยนตาม', 'valfirm', 'valjobdetail', function (S) { S.valI = jobIdx(S, 'doing', true); var j = S.valjobs[S.valI]; j.status = 'returned'; j.files = []; j.remark = ''; j.retReason = { lo: 'ເອກະສານສິດນຳໃຊ້ທີ່ດິນບໍ່ຊັດເຈນ', en: 'Land title document is unclear' }; });
  R('valfirm-job-doing-files', G.valfirm, 'ใหม่ 06/11 · Valuation firm · ส่งผลประเมิน · แนบรายงานผลประเมินแล้ว (thumbnail)', 'valfirm', 'valjobdetail', function (S) {
    var L = function (k, lbl, name, size) { return { k: k, lbl: lbl, name: name, size: size }; };
    S.valI = jobIdx(S, 'doing');
    S.valForm = { val: null, err: '', docType: 'valReport', docErr: '', files: [
      L('valReport', 'Valuation report', 'valuation-report-' + S.valjobs[S.valI].id + '.pdf', '1.2 MB')] };
  });
  R('valfirm-job-wait', G.valfirm, 'Valuation firm · รายละเอียดงาน · สถานะ Completed (COMPLETED · ส่งผลแล้ว รอ Maker รับผล)', 'valfirm', 'valjobdetail', function (S) { S.valI = jobIdx(S, 'wait'); });
  R('valfirm-job-outapprove', G.valfirm, 'Valuation firm · รายละเอียดงาน · สถานะ In progress (IN_PROGRESS · รออนุมัติบริษัทนอกเครือข่ายก่อน จึงส่งผลได้)', 'valfirm', 'valjobdetail', function (S) { S.valI = jobIdx(S, 'outapprove'); });
  R('valfirm-job-accepted', G.valfirm, 'Valuation firm · รายละเอียดงาน · สถานะ Completed (COMPLETED · Maker รับผลแล้ว)', 'valfirm', 'valjobdetail', function (S) { S.valI = jobIdx(S, 'accepted'); });

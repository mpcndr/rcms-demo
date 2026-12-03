// Screen states of "signup" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file). Each R(...) call keeps its original comments.
  R('signup-1', G.pre, 'สมัครสมาชิก · ขั้น 1 ข้อมูลผู้สมัคร (บัตรประชาชน)', null, 'login', function (S) { signup(S); });
  R('signup-1-passport', G.pre, 'สมัครสมาชิก · ขั้น 1 (หนังสือเดินทาง)', null, 'login', function (S) { signup(S, { idType: 'pp' }); });
  R('signup-1-error', G.pre, 'สมัครสมาชิก · ขั้น 1 แจ้งกรอกไม่ครบ', null, 'login', function (S, api) {
    signup(S, { err: api.t('errRequired') });
  });
  R('signup-2', G.pre, 'สมัครสมาชิก · ขั้น 2 ยืนยัน OTP อีเมล', null, 'login', function (S) {
    signup(S, { step: 2, email: 'name@example.com', idNo: '1234567890', role: 'owner' });
  });
  R('signup-3-owner', G.pre, 'สมัครสมาชิก · ขั้น 3 เอกสาร (Owner เลือกประเภทวิสาหกิจ)', null, 'login', function (S) {
    signup(S, { step: 3, email: 'name@example.com', idNo: '1234567890', role: 'owner', etype: 'company', regNo: 'ELN-2025-1234' });
  });
  R('signup-3-owner-uploaded', G.pre, 'สมัครสมาชิก · ขั้น 3 (Owner อัปโหลดแล้วบางไฟล์)', null, 'login', function (S) {
    signup(S, { step: 3, email: 'name@example.com', idNo: '1234567890', role: 'owner', etype: 'company', regNo: 'ELN-2025-1234',
      docs: { REG_DOC_SET: { name: 'registration-doc-set.pdf', size: 245760 }, POA_WITH_ID: { name: 'power-of-attorney-id.pdf', size: 1048576 } } });
  });
  R('signup-3-other', G.pre, 'สมัครสมาชิก · ขั้น 3 เอกสาร (role อื่น เช่น Bank Maker)', null, 'login', function (S) {
    signup(S, { step: 3, email: 'name@example.com', idNo: '1234567890', role: 'bankMaker' });
  });
  R('signup-done', G.pre, 'สมัครสมาชิก · เสร็จสิ้น รออนุมัติ', null, 'login', function (S) {
    signup(S, { step: 3, email: 'name@example.com', idNo: '1234567890', role: 'owner', etype: 'company', regNo: 'ELN-2025-1234' });
    S.loginStep = 'signupDone';
  });

  /* ---------- New user ---------- */
  R('newuser-empty', G.newuser, 'New user · หน้าแรก (ยังไม่มีวิสาหกิจ)', 'newuser', 'dash');

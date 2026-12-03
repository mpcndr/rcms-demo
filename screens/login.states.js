// Screen states of "login" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file). Each R(...) call keeps its original comments.
  /* ---------- ก่อนเข้าระบบ ---------- */
  R('login-cred', G.pre, 'หน้า Login · กรอกชื่อผู้ใช้/รหัสผ่าน', null, 'login');
  R('login-cred-error', G.pre, 'หน้า Login · แจ้งชื่อผู้ใช้ไม่ถูกต้อง', null, 'login', function (S, api) {
    S.loginUser = 'unknown.user'; S.loginPass = 'x'; S.loginErr = api.t('unknownUser');
  });
  R('login-otp', G.pre, 'หน้า Login · ขั้นตอน OTP', null, 'login', function (S) {
    S.loginUser = 'lao.agri'; S.loginPass = 'demo'; S.pick = 'owner'; S.loginStep = 'otp';
  });
  R('modal-forgot-id', G.pre, 'Modal ลืมรหัสผ่าน · ขั้น 1 กรอกชื่อผู้ใช้/อีเมล', null, 'login', function (S) {
    S.modal = { type: 'forgot', step: 'id', idv: '' };
  });
  R('modal-forgot-otp', G.pre, 'Modal ลืมรหัสผ่าน · ขั้น 2 กรอกรหัส OTP', null, 'login', function (S) {
    S.modal = { type: 'forgot', step: 'otp', idv: 'lao.agri' };
  });
  R('modal-forgot-new', G.pre, 'Modal ลืมรหัสผ่าน · ขั้น 3 ตั้งรหัสใหม่', null, 'login', function (S) {
    S.modal = { type: 'forgot', step: 'new', idv: 'lao.agri' };
  });
  R('modal-forgot-new-error', G.pre, 'Modal ลืมรหัสผ่าน · ขั้น 3 รหัสไม่ตรงกัน', null, 'login', function (S, api) {
    S.modal = { type: 'forgot', step: 'new', idv: 'lao.agri', err: api.t('pwMismatch') };
  });
  R('modal-verify-empty', G.pre, 'Modal ตรวจสอบใบรับรอง (QR) · ยังไม่ค้นหา', null, 'login', function (S) {
    S.modal = { type: 'verify', q: '' };
  });
  R('modal-verify-match', G.pre, 'Modal ตรวจสอบใบรับรอง (QR) · พบข้อมูล', null, 'login', function (S) {
    S.modal = { type: 'verify', q: E1001 };
  });
  R('modal-verify-notfound', G.pre, 'Modal ตรวจสอบใบรับรอง (QR) · ไม่พบข้อมูล', null, 'login', function (S) {
    S.modal = { type: 'verify', q: 'zzz-000' };
  });
  R('modal-forgot-first', G.newuser, 'Modal บังคับตั้งรหัสผ่านครั้งแรก (หลัง OTP)', 'newuser', 'dash', function (S) {
    S.modal = { type: 'forgot', step: 'new', first: true };
  });
  R('modal-forgot-first-error', G.newuser, 'Modal ตั้งรหัสผ่านครั้งแรก · รหัสไม่ตรงกัน', 'newuser', 'dash', function (S, api) {
    S.modal = { type: 'forgot', step: 'new', first: true, err: api.t('pwMismatch') };
  });

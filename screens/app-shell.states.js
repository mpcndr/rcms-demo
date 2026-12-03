// Screen states of "app-shell" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file). Each R(...) call keeps its original comments.
  R('maker-usermenu', G.maker, 'Maker · เมนูผู้ใช้ (สลับ role / ล้างแคช / ออกจากระบบ)', 'maker', 'dash', function (S) { S.umenu = true; });
  R('maker-bell', G.maker, 'Maker · แจ้งเตือน (กระดิ่ง)', 'maker', 'dash', function (S) { S.bell = true; });
  R('modal-clearcache', G.admin, 'Modal ล้างแคช/รีเซ็ตข้อมูลสาธิต (ทุก role เข้าถึงได้)', 'admin', 'dash', function (S) { S.modal = { type: 'clearcache' }; });
  R('modal-keys', G.admin, 'Modal คีย์ลัด (Alt + /, ทุก role)', 'admin', 'dash', function (S) { S.modal = { type: 'keys' }; });
  R('modal-help', G.admin, 'Modal ศูนย์ช่วยเหลือ (ทุก role)', 'admin', 'dash', function (S) { S.modal = { type: 'help' }; });

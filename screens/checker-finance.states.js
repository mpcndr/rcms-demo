// Screen states of "checker-finance" for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file). Each R(...) call keeps its original comments.
  R('checker-fin-fee', G.checker, 'Checker · การเงิน · ค่าธรรมเนียม', 'checker', 'fin', function (S) { S.finTab = 'fee'; });
  R('checker-fin-pen', G.checker, 'Checker · การเงิน · ค่าปรับ (กรองวันค้าง 61-120 / 121-180 / >180 + คอลัมน์ส่วนทุน + ช่วง Tier · วันค้างนับต่อส่วนทุน)', 'checker', 'fin', function (S) { S.finTab = 'pen'; });
  R('tr-checker-fin-pen', G.checker, 'ใหม่ 10/11 · Checker · การเงิน · ค่าปรับ · หนึ่งแถวต่อใบค่าปรับต่อส่วนทุน (คอลัมน์ส่วนทุน · วันค้างนับต่อส่วนทุน) · เคส ELN-2025-1015 (3 ส่วน) และ ELN-2025-1016 (2 ส่วน 4 ใบ)', 'checker', 'fin', function (S) { S.finTab = 'pen'; });
  R('checker-fin-rec', G.checker, 'Checker · การเงิน · ใบเสร็จ', 'checker', 'fin', function (S) { S.finTab = 'rec'; });

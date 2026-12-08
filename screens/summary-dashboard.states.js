// Screen states of "summary-dashboard" (view 'sdash', 23/11 DEC-284) for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json. S.sdLevel = 'district' | 'province' | 'central' overrides the level the account gets by default (Checker / Approver = district, Super Admin = central).
  R('sdash-checker-district', G.checker, 'ใหม่ 23/11 · Checker · Summary dashboard · ระดับเมือง (เมืองเดียว) · 2 panel + ตารางสรุป (DEC-284)', 'checker', 'sdash');
  R('sdash-maker-district', G.maker, 'ใหม่ 08/12 · Maker · Summary dashboard · ระดับเมือง · หน้าเดียวกับ Checker / Approver · เมนูแรกและหน้าแรกหลัง login (DEC-371)', 'maker', 'sdash');
  R('sdash-approver-district', G.approver, 'ใหม่ 23/11 · Approver · Summary dashboard · ระดับเมือง · donut Overdue ดูอย่างเดียว (DEC-284)', 'approver', 'sdash');
  R('sdash-province', G.checker, 'ใหม่ 23/11 · Checker · Summary dashboard · ระดับแขวง (S.sdLevel = province) · ตารางทุกเมืองของแขวง (DEC-284)', 'checker', 'sdash', function (S) { S.sdLevel = 'province'; });
  R('sdash-central', G.viewer, 'ใหม่ 23/11 · Super Admin · Summary dashboard · ระดับศูนย์กลาง ทั้งประเทศ · ตารางรายแขวง กด + ขยายเมือง (DEC-284)', 'approver', 'sdash', function (S) { S.ro = true; });
  R('sdash-central-expanded', G.viewer, 'ใหม่ 23/11 · Super Admin · Summary dashboard · ขยายแขวงสะหวันนะเขตแล้ว (DEC-284)', 'approver', 'sdash', function (S) { S.ro = true; S.sdExp = { sdSav: true }; });
  R('sdash-admin', G.admin, 'ใหม่ 23/11 · Admin · Summary dashboard · สถานะผู้ใช้ + users by role + Login Log (DEC-284)', 'admin', 'sdash');
  R('sdash-admin-apilog', G.admin, 'ใหม่ 23/11 · Admin · Summary dashboard · แท็บ External API Log (DEC-284)', 'admin', 'sdash', function (S) { S.sdA = { tab: 'api', lq: '', la: 'all', lf: '', lt: '', lp: 1, ls: 10, aq: '', as: 'all', af: '', at: '', ap: 1, asz: 10 }; });

// Screen states of "public-portal" (views 'public' = hero start page / results page, 'publicDetail', 'publicStats', 01/12 DEC-334 amended) for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json. S.pp = { draft (typed), q (applied query), hint (min-3 hint), pg, size }.
  R('public-home', G.pre, 'แก้ 01/12 · หน้าแรกสาธารณะ (hero แบบ DBD DataWarehouse, ไม่ต้อง login) · ช่องค้นหาเดียว + KPI ประเทศ 4 ใบ (Overdue เหลือง, Suspended แดงท้ายสุด) · เมนู ค้นหาวิสาหกิจ | สถิติ มุมขวาบน + ลิงก์ "ดูสถิติทั้งหมด" ใต้ KPI', null, 'public');
  R('public-home-short', G.pre, 'ใหม่ 01/12 · หน้าแรกสาธารณะ · พิมพ์ "Sa" (น้อยกว่า 3 ตัวอักษร) → ไม่ค้น + ข้อความเตือน', null, 'public', function (S) {
    S.pp = { draft: 'Sa', q: '', hint: true, pg: 1, size: 10 };
  });
  R('public-results', G.pre, 'แก้ 01/12 · หน้าผลค้นหาสาธารณะ · ค้น "Savan" · มีแค่ตารางผลค้นหา (ไม่มีแท็บสถานะ) · ภาพรวมทั้งประเทศย้ายไปหน้าสถิติ (DEC-334 ข้อ 4) · header มีเมนู ค้นหาวิสาหกิจ | สถิติ', null, 'public', function (S) {
    S.pp = { draft: 'Savan', q: 'Savan', hint: false, pg: 1, size: 10 };
  });
  R('public-results-tin-empty', G.pre, 'ใหม่ 01/12 · หน้าผลค้นหาสาธารณะ · ค้น TIN "0000000000" ไม่พบ → empty state', null, 'public', function (S) {
    S.pp = { draft: '0000000000', q: '0000000000', hint: false, pg: 1, size: 10 };
  });
  R('public-detail', G.pre, 'แก้ 01/12 · หน้ารายละเอียดวิสาหกิจสาธารณะ · เหลือแค่การ์ด Enterprise Registration Details (มีทุนจดทะเบียน, หมายเหตุเป็นแถวเต็มด้านล่าง) + กล่อง ໝາຍເຫດ (ข้อความปฏิเสธความรับผิด 5 ข้อ + ลิงก์หลักเกณฑ์ 2 อัน) ใต้การ์ด · Back กลับผลค้นหา', null, 'publicDetail', function (S) {
    S.pp = { draft: 'Savan', q: 'Savan', hint: false, pg: 1, size: 10 };
    S.ppSel = E1001;
  });
  R('public-stats', G.pre, 'ใหม่ 01/12 · หน้าสถิติภาพรวมสาธารณะ (แยกจากผลค้นหา, DEC-334 ข้อ 4) · KPI ประเทศ 4 ใบ + การ์ดทุนตามประเภท + donut สถานะการชำระ + donut ระยะเวลาชำระ Overdue · เข้าจากเมนู "สถิติ" หรือลิงก์ใต้ KPI หน้าแรก', null, 'publicStats', function (S) {
    S.pp = { draft: '', q: '', hint: false, pg: 1, size: 10 };
  });

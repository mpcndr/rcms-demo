# Changelog 14/12/2026

| เวลา | เรื่อง | DEC | Screen | ไฟล์ |
|---|---|---|---|---|
| 14/12 | Login Log และ External API Log: ปุ่ม Search / Clear (ไม่กรองทันที) · วันที่ค่าเริ่มต้น 1 เดือนล่าสุด · ต้องเลือกทั้ง 2 วัน · ช่วงไม่เกิน 31 วัน (date picker min / max + ข้อความใต้ตัวกรอง) · กด ✕ แล้วช่องว่างจริง · Clear คืนค่าเริ่มต้น | DEC-374 | `sdash-admin`, `sdash-admin-apilog` | `screens/summary-dashboard.js`, `screens/summary-dashboard.css`, `screens/summary-dashboard.states.js` |
| 14/12 | ปรับตามหน้าจอจริง: ปุ่ม Search (primary + ไอคอน) อยู่ก่อน Clear (ghost + ไอคอน) ชิดขวา · ช่องค้นหากว้างคงที่ · ข้อความ error วันที่แสดงใต้ช่องที่ผิดเท่านั้น (ขอบแดง) · Login Log วันที่เริ่มต้นว่างและไม่บังคับ (เลือกต้องครบ 2 วัน) | DEC-374 | `sdash-admin`, `sdash-admin-apilog` | `screens/summary-dashboard.js`, `screens/summary-dashboard.css` |

Requirement หน้าบ้าน / หลังบ้าน: `2026-12-14-DEC-374-requirements.md`

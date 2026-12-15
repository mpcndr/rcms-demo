# Changelog 15/12/2026

| เวลา | เรื่อง | DEC | Screen | ไฟล์ |
|---|---|---|---|---|
| 15/12 | หน้า API Log ปรับตามหน้าจอจริง: การ์ดตัวกรอง Search / Type / Status / Start date / End date (label บนช่อง, dd/mm/yyyy, ✕ ล้างวันที่) + ปุ่ม Search / Clear · วันที่ค่าเริ่มต้นวันนี้ บังคับ ≤ 31 วัน error ใต้ช่อง · ตารางเพิ่ม Trace ID, Endpoint, Time เป็นวันที่ + เวลา, Status Success / Failed · ตัดตัวเลขจำนวนที่หัวการ์ด · ข้อมูลตัวอย่างใหม่ | DEC-375 | `admin-apilog` | `screens/admin-settings.js`, `screens/admin-settings.css`, `screens/admin-settings.states.js` |
| 15/12 | การแจ้งเตือนออกใบแจ้งหนี้ค่าปรับ: ตัด "pay by {วันที่}" / "ກຳນົດຊຳລະ {วันที่}" ออก (ใบค่าปรับไม่มีวันครบกำหนด, BRD 5.8) | DEC-376 | `tr3-owner-notif` | `shared/tranches.js` |

Requirement หน้าบ้าน / หลังบ้าน: `2026-12-15-DEC-375-376-requirements.md` (DEC-375 – DEC-376)

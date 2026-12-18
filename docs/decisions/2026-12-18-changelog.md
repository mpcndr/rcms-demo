# Changelog 18/12/2026

| เวลา | เรื่อง | DEC | Screen | ไฟล์ |
|---|---|---|---|---|
| 18/12 | **Maker ขอใบยืนยันทุนแทน Owner:** หน้าวิสาหกิจของ Maker ปุ่ม Print data / certificate เปลี่ยนเป็น **Request certificate** (ขวาของปุ่ม Declare) · ไม่มี View / Download · เงื่อนไขแสดง / ปิดปุ่ม และ modal ทั้งหมด (อัปโหลดสลิป, รอ Checker, ถูกปฏิเสธ, Capital certificate) เหมือน Owner · สลิปที่ Maker ส่งเข้าแท็บ Certificate fee slips ของ Checker (Uploaded by = ชื่อ Maker) · DEC-377 คำถามข้อ 4 ปิดแล้ว | DEC-378 | `maker-cert-request`, `maker-cert-completed`, `maker-cert-disabled`, `maker-cert-upload`, `maker-cert-waiting`, `maker-cert-rejected`, `maker-cert-modal` | `screens/enterprise-detail.js`, `screens/cert-slips.js`, `screens/cert-slips.states.js`, `screens/_order.json` |
| 18/12 | หน้าวิสาหกิจ COMPLETED: **Approver** ยังมีปุ่ม Print data / certificate · **Checker ไม่มีปุ่มนี้แล้ว** | DEC-378 | `approver-cert-print`, `checker-cert-no-print` | `screens/enterprise-detail.js`, `screens/cert-slips.states.js`, `screens/_order.json` |

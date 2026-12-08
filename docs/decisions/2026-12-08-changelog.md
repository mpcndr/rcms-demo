# Changelog 08/12/2026

| เวลา | เรื่อง | DEC | Screen | ไฟล์ |
|---|---|---|---|---|
| 08/12 | Login: ลิงก์ Home เป็นปุ่ม primary มีไอคอนบ้าน สูงเท่าปุ่มสลับภาษา | DEC-367 | `login-cred` | `screens/signup.js` |
| 08/12 | หน้าวิสาหกิจ: แบนเนอร์ถูกตีกลับไม่มี Fix ทุก role · ทุก role เห็น View returned item บนแบนเนอร์คำขอถูกตีกลับ (เปิดหน้า Payment request) · แบนเนอร์ asset ถูกบริษัทประเมินตีกลับยังเป็นของ Maker อย่างเดียว | DEC-368 | `checker-detail-returned`, `approver-detail-returned`, `mx-viewer-detail-returned` | `shared/capital-common.js`, `screens/enterprise-detail.states.js`, `screens/_order.json` |
| 08/12 | ใบเสร็จ: หัว modal View receipt = Payment receipt (เดิม E-Receipts) · แถว Certificate ที่จ่ายแล้วใช้ปุ่ม View receipt เปิด modal เดียวกัน + Certificate no. (เดิมปุ่ม e-Receipt เปิดแท็บใหม่) | DEC-369 | `owner-invoices-system-fees`, `owner-cert-history` | `screens/owner-invoices.js`, `screens/owner-capital-detail.js` |
| 08/12 | Maker: หน้า Payment request ที่ถูกตีกลับไม่มี claim bar · ปุ่ม Edit ย้ายไปหัวการ์ด Case detail (เหมือน Owner) · กดแล้วยังขึ้น modal จอง | DEC-370 | `maker-tx-returned`, `maker-claim-modal` | `screens/request-view.js` |
| 08/12 | Maker: เมนู Dashboard (หน้า Summary dashboard เดียวกับ Checker / Approver) เป็นเมนูแรก และเป็นหน้าแรกหลัง login | DEC-371 | `sdash-maker-district` | `shell/nav.js`, `screens/summary-dashboard.states.js`, `screens/_order.json` |

Requirement หน้าบ้าน / หลังบ้าน: `2026-12-08-DEC-367-368-requirements.md` (มี DEC-369 – 371 ด้วย)

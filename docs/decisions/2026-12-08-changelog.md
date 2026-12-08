# Changelog 08/12/2026

| เวลา | เรื่อง | DEC | Screen | ไฟล์ |
|---|---|---|---|---|
| 08/12 | Login: ลิงก์ Home เป็นปุ่ม primary มีไอคอนบ้าน สูงเท่าปุ่มสลับภาษา | DEC-367 | `login-cred` | `screens/signup.js` |
| 08/12 | หน้าวิสาหกิจ: แบนเนอร์ถูกตีกลับไม่มี Fix ทุก role · ทุก role เห็น View returned item (เปิดหน้า Payment request) · หัวแบนเนอร์ asset ถูกตีกลับของเจ้าหน้าที่ไม่มีคำว่า edit and resubmit | DEC-368 | `checker-detail-returned`, `approver-detail-returned`, `mx-viewer-detail-returned`, `checker-detail-asset-returned` | `shared/capital-common.js`, `shared/capital-flow.js`, `screens/enterprise-detail.states.js`, `screens/_order.json` |

Requirement หน้าบ้าน / หลังบ้าน: `2026-12-08-DEC-367-368-requirements.md`

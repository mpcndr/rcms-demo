# Changelog 17/12/2026

| เวลา | เรื่อง | DEC | Screen | ไฟล์ |
|---|---|---|---|---|
| 17/12 | **รายการจอ (picker)** จัดกลุ่มตาม DEC: DEC ใหม่สุดก่อน หัวกลุ่ม = เลข DEC + ชื่อเรื่อง + จำนวนจอ · จอที่อยู่หลาย DEC แสดงทุกกลุ่ม · จอที่ไม่มี DEC อยู่กลุ่ม "ไม่ระบุ DEC" ท้ายสุด · กลุ่มปิดไว้ก่อน ยกเว้น DEC ของจอที่เปิดอยู่ · สลับกลับเป็น "ตาม role" ได้ (จำค่าไว้) และแสดงเลข DEC ท้าย id | – (เครื่องมือ mockup) | ทุกจอ | `screens.js`, `screens.css`, `screens/dec-index.states.js`, `headless/dec-index.cjs`, `build-order.json`, `README.md` |
| 17/12 | **ค้นหา DEC** ในรายการจอ: พิมพ์ `374` / `DEC-374` / `dec 374` = DEC นั้น · เลขสั้นกว่า 3 หลัก = DEC ที่ขึ้นต้นด้วยเลขนั้น (เช่น `37` = DEC-370 ถึง 376) · ข้อความอื่นค้นทั้งชื่อเรื่อง DEC, ชื่อจอ, id, role | – | ทุกจอ | `screens.js` |
| 17/12 | My Valuation Jobs (บริษัทประเมิน): ตัดตัวกรองและคอลัมน์ **Network type** ที่ตกหล่นจากรอบ 11/12 · ตัวกรองเหลือ Reference / Enterprise / TIN / Status | DEC-373 | `valfirm-list` (+ `valfirm-list-multi`, `valfirm-list-returned`, `valfirm-list-moic-mixed`) | `screens/valfirm-jobs.js` |
| 17/12 | **ใบยืนยันทุนด้วยสลิป:** Request certificate → modal Upload payment slip (สลิป + Note, ปุ่ม Back / Request certificate) → รอ Checker → อนุมัติแล้วกด Request certificate = modal Capital certificate (Close / Download) → Download ปิด modal · 1 คำขอ = 1 ดาวน์โหลด · ไม่มี QR / 15 นาที · Checker แท็บ **Certificate fee slips** ต่อจาก Penalty proofs (Pending / Done · Enterprise, Invoice no., Amount (LAK), Uploaded at, Status · Approve / Reject) | DEC-377 | `owner-cert-upload`, `owner-cert-waiting`, `owner-cert-modal`, `owner-cert-rejected`, `checker-cert-slips`, `checker-cert-slip-review` (ตัดออก `owner-cert-qr`) | `screens/cert-slips.js` (ใหม่), `screens/cert-slips.states.js` (ใหม่), `screens/owner-invoices.js`, `screens/owner-capital-detail.js`, `screens/checker-dashboard.js`, `shell/nav.js`, `build-order.json` |
| 17/12 | modal Certificate fee slip ของ Checker ข้อมูลตามหน้าจอจริง: Enterprise, Invoice no., Tranche, Amount (LAK), Issued, Due (+30 วัน), Uploaded by, Uploaded at, Uploader note, History | DEC-377 | `checker-cert-slip-review`, `checker-cert-slips-done` | `screens/cert-slips.js`, `screens/cert-slips.states.js` |
| 17/12 | ใบยืนยันทุน: กด Request certificate ในหน้าอัปโหลดแล้วไป modal รอ Checker ทันที · เพิ่มเคส Checker reject ในรายการจอ (Reject ไม่มีเหตุผล, ใส่เหตุผล, Done แบบ Rejected, My Invoices ของ Owner หลังถูกปฏิเสธ) | DEC-377 | `owner-cert-upload-file`, `checker-cert-slip-reject-err`, `checker-cert-slip-reject-reason`, `checker-cert-slip-rejected`, `owner-cert-rejected-inv` | `screens/owner-invoices.js`, `screens/cert-slips.js`, `screens/cert-slips.states.js`, `screens/_order.json` |
| 17/12 | ใบยืนยันทุน ตอน Checker ปฏิเสธ: modal อัปโหลดของ Owner ใช้แบนเนอร์แดงแบบเดียวกับคำขอที่ถูกปฏิเสธ (Payment slip … was rejected on … · Reason · ขั้นต่อไป) · modal Checker มีแถว Reject reason · **My Invoices แสดงค่าธรรมเนียมใบยืนยันเฉพาะที่อนุมัติแล้ว** (ตัดเคส `owner-cert-rejected-inv`) | DEC-377 | `owner-cert-rejected`, `checker-cert-slip-rejected`, `owner-cert-waiting` | `screens/cert-slips.js`, `screens/owner-invoices.js`, `screens/owner-capital-detail.js`, `screens/penalty-proofs.css` |
| 17/12 | Owner: การ์ด My Invoices เปลี่ยนชื่อเป็น **My Invoices & Receipts** / ໃບແຈ້ງໜີ້ ແລະ ໃບຮັບເງິນຂອງຂ້ອຍ · ค่าธรรมเนียมใบยืนยันขึ้นเฉพาะที่อนุมัติแล้ว (ไม่มีสถานะ Rejected ในการ์ดนี้) | DEC-377 | `owner-cert-history`, `owner-cert-modal` | `screens/owner-capital-detail.js` |
| 17/12 | ค่าธรรมเนียมใบยืนยันไม่มี Deadline: My Invoices & Receipts คอลัมน์ Deadline = `-` · modal Checker แถว Due = `-` · modal Checker เอาแถว History ออก ใช้ Approved by / Approved at (หรือ Rejected by / Rejected at) แทน | DEC-377 | `checker-cert-slip-review`, `checker-cert-slips-done`, `checker-cert-slip-rejected`, `owner-cert-history` | `screens/cert-slips.js`, `screens/owner-capital-detail.js` |

Requirement หน้าบ้าน / หลังบ้าน DEC-377: `2026-12-17-DEC-377-requirements.md`

## ที่มาของ DEC ของแต่ละจอ
1. เลข DEC ที่เขียนใน label ของจอ (`R(...)` ใน `screens/*.states.js`)
2. จอที่ doc ใน `docs/decisions/` อ้างถึงคู่กับ DEC (แถวตาราง หรือบรรทัด `Screen: \`id\`` ใต้หัวข้อ DEC) → `screens/dec-index.states.js` (สร้างด้วย `node headless/dec-index.cjs`)

## ⚠️ ข้อจำกัด
- ชื่อเรื่องของ DEC มีเฉพาะที่อยู่ใน `docs/decisions/` (ส่วนใหญ่ DEC-344 ขึ้นไป) · DEC เก่าแสดงแค่เลข
- จอที่ label ไม่มีเลข DEC และ doc ไม่ได้อ้าง (172 จอ) อยู่กลุ่ม "ไม่ระบุ DEC"

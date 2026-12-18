# DEC-379 และ requirement หน้าบ้าน / หลังบ้าน (18/12/2026)

ยึด mockup + DEC ล่าสุด · Screen id เปิดใน mockup ได้ด้วย `#<id>@en`

## ตารางตัดสินใจ

| DEC | เรื่อง | สรุป | แทน |
|---|---|---|---|
| DEC-379 | Outstanding ไม่นับยอดที่อยู่ระหว่างพิจารณา | **Outstanding = Total − Confirmed − Under Review** · ยอดที่ยื่นแล้วและอยู่ระหว่างพิจารณาย้ายจาก Outstanding ไป Under Review · คำขอถูกปฏิเสธ = ออกจาก Under Review แล้วกลับมาอยู่ใน Outstanding · หน้าตา tile และแถบ progress เหมือนเดิม (เปลี่ยนแค่ตัวเลข Outstanding) | DEC-032 (Outstanding = Total − Confirmed) |

## FE (หน้าบ้าน)

### การ์ด Capital Details (ทุก role: Owner, Maker, Checker, Approver, Viewer) และหน้าแจ้งชำระ / หน้าตรวจ

| No | Tile | ค่า |
|---|---|---|
| 1 | Total | ทุนจดทะเบียน (เหมือนเดิม) |
| 2 | Confirmed | ยอดที่อนุมัติแล้ว (เหมือนเดิม) |
| 3 | **Outstanding** | **Total − Confirmed − Under Review** (ไม่ติดลบ) · แยก Cash (Domestic / Foreign) / Asset / Labour ด้วยสูตรเดียวกันต่อประเภท · สีเขียวเมื่อ 0 สีส้มเมื่อมากกว่า 0 (เหมือนเดิม) |
| 4 | Under Review | ยอดคำขอที่อยู่ระหว่างพิจารณาทุกขั้น (เหมือนเดิม, DEC-031) |

- หน้าตาเหมือนเดิม: จุดสีหน้า label มีแค่ Confirmed (น้ำเงิน) กับ Outstanding (เทา) · Total และ Under Review ไม่มีจุด
- แถบ progress เหมือนเดิม 2 ช่วง: Confirmed (น้ำเงิน) + ทุนที่ยังไม่ยืนยัน (เทา = Total − Confirmed)
- คำขอถูก Return (แก้ไข) ยังนับเป็น Under Review ตามเดิม · ถูก Reject = ไม่นับ ยอดกลับไปที่ Outstanding

### Dashboard (hero ของ Owner และของเจ้าหน้าที่)
- tile Outstanding ใช้สูตรเดียวกัน (Total − Confirmed − Under review) · แถบเหมือนเดิม

### ไม่เปลี่ยน
- การ์ด Capital tranches (Paid / Outstanding ต่อทุน) ยังเป็น ทุน − ชำระแล้ว (ดูคำถามเปิดข้อ 1)
- ยอดที่แจ้งชำระได้ในฟอร์ม Declare ยังเป็น ทุน − ยืนยันแล้ว − รอพิจารณา เหมือนเดิม

Mockup: `cap-out-review` (มีคำขอรอตรวจ 135,000,000 → Outstanding 315,000,000), `cap-out-after-reject` (หลังปฏิเสธ → Outstanding 450,000,000), `maker-detail-pending`, `owner-list`

## BE (หลังบ้าน)

1. ค่า Outstanding ที่ส่งให้หน้าบ้าน (ถ้า BE คำนวณ) = `register_capital − paid_amount − Σ amount ของคำขอที่ status ∈ PENDING | APPRAISAL_PENDING | APPRAISAL_COMPLETED | APPROVED` (ชุดเดียวกับ Under Review, Asset ใช้ยอดประเมินหลังประเมิน) แยกต่อประเภททุนและ Domestic / Foreign
2. คำขอที่ REJECTED ไม่นับใน Under Review → ยอดกลับเข้า Outstanding อัตโนมัติ
3. API dashboard (ยอดรวมหลายวิสาหกิจ) ใช้สูตรเดียวกัน

## ❓ คำถามเปิด

| No | ประเด็น | ถามใคร | สถานะ |
|---|---|---|:-:|
| 1 | การ์ด Capital tranches (Outstanding ต่อทุน) ต้องหักยอดที่รอพิจารณาด้วยไหม | BA | ⏳ |
| 2 | รายงาน (Reports) ที่มีคอลัมน์ยอดคงค้าง ต้องใช้สูตรใหม่ด้วยไหม | BA | ⏳ |

# DEC-372 – 373 และ requirement หน้าบ้าน / หลังบ้าน (11/12/2026)

ยึด mockup + DEC ล่าสุด · Screen id เปิดใน mockup ได้ด้วย `#<id>@en`

## ตารางตัดสินใจ

| DEC | เรื่อง | สรุป |
|---|---|---|
| DEC-372 | Approval Workspace: แท็บ **Approved** | เพิ่มแท็บที่ 4 ต่อจาก Pending approval / Pending reject / Waive requests · แสดง**เฉพาะคำขอที่ Approver คนนี้อนุมัติและลงนามแล้ว** (Approve = Sign, DEC-254) · ใหม่สุดอยู่บน · คลิกแถวเปิดหน้า Payment request (ดูอย่างเดียว) · แทนเมนู Recently signed (E-Sign) ที่ถูกตัดไปตั้งแต่ 19/11 |
| DEC-373 | งานประเมิน: ตัด **Network type** ทุกจุด | ตัดตัวกรอง คอลัมน์ และช่องข้อมูล Network type ออกจากทุกหน้าของงานประเมิน (ตาราง Valuation Job, modal รายละเอียดงาน, หน้างานของบริษัทประเมิน) · เหตุผล: งานที่เข้ามาในคิวประเมินมีเฉพาะบริษัทประเมิน **In-network** เท่านั้น ทรัพย์สินที่ใช้บริษัท Out-of-network ไปที่ Checker ตรวจเลย ไม่ผ่านบริษัทประเมิน |

## FE (หน้าบ้าน)

### DEC-372 แท็บ Approved (Approver)
1. Approval Workspace มี 4 แท็บ: Pending approval · Pending reject · Waive requests · **Approved** (EN) / **ອະນຸມັດແລ້ວ** (LO)
2. แท็บ Approved **ไม่มีตัวเลขนับ** (เป็นงานที่ทำเสร็จแล้ว ไม่ใช่งานรอ)
3. การ์ด: หัว **Approved** / **ອະນຸມັດແລ້ວ** · ไม่มีตัวเลขต่อท้ายหัวการ์ด (pager แสดงจำนวน)
4. ตัวกรอง: **เหมือน Pending approval** · Capital no. · Enterprise · TIN · Capital type (All / Cash / Assets / Labour)
5. คอลัมน์: Capital no. | Enterprise | TIN | Capital type | Amount | **Approved on** (ວັນທີອະນຸມັດ)
6. 1 แถว = 1 คำขอ · เรียงวันที่อนุมัติใหม่สุดอยู่บน
7. แสดงเฉพาะคำขอที่ผู้ใช้คนนี้เป็นคนอนุมัติ (+ ลงนาม) · คำขอที่ Approver คนอื่นอนุมัติไม่แสดง
8. ไม่มีรายการ: **You have not approved any request yet** / **ທ່ານຍັງບໍ່ໄດ້ອະນຸມັດຄຳຂໍໃດ**
9. คลิกแถว → หน้า **Payment request** ของคำขอนั้น (ดูอย่างเดียว ไม่มี claim bar / ปุ่ม Edit · มีการ์ด History) · ลิงก์ย้อนกลับ → Approval Workspace แท็บ Approved
10. Super Admin (Approval Workspace แบบดูอย่างเดียว): เห็นแท็บ Approved ด้วย แต่แสดง**คำขอที่อนุมัติแล้วทั้งหมดทุก Approver** **[UNCLEAR: ยืนยันกับ BA]**

Screen: `approver-dash-approved`, `mx-viewer-approver` → แท็บ Approved

### DEC-373 งานประเมิน: ไม่มี Network type
1. ตาราง Valuation Job (Super Admin): ตัดตัวกรองและคอลัมน์ **Network type** · คอลัมน์ที่เหลือ: Reference | Enterprise | TIN | Valuation firm | Est. value (LAK) | Status
2. Modal รายละเอียดงานประเมิน (คลิกแถวในตาราง Valuation Job): ตัดแถว Network type
3. หน้างานของบริษัทประเมิน (Valuation firm › My Valuation Jobs › เปิดงาน): ตัดช่อง Network type ในการ์ดสรุป · เหลือ Enterprise · Asset · Est. value
3.1 (เพิ่ม 17/12 ตกหล่นรอบ 11/12) หน้า **My Valuation Jobs** ของบริษัทประเมิน (รายการงาน): ตัดตัวกรองและคอลัมน์ **Network type** · ตัวกรองที่เหลือ: Reference | Enterprise | TIN | Status · คอลัมน์ที่เหลือ: Reference | Enterprise | Asset type | TIN | Est. value (LAK) | Status | Action
4. **ไม่เกี่ยว:** ฟอร์มแจ้งชำระของ Owner / Maker ยังเลือก MOIC (Checker) / In-network / Out-of-network ได้เหมือนเดิม (เป็นตัวกำหนดว่าทรัพย์สินไปบริษัทประเมินหรือไป Checker)
5. ยังไม่ได้แตะ (รอยืนยัน): การ์ดสรุปด้านบนของ Valuation Job ที่มีช่อง "Approve the firm first" + โน้ต Out-of-network

Screen: `mx-viewer-valqueue`, `valfirm-job-view`, `valfirm-job-doing-files`, `valfirm-list` (17/12)

## BE (หลังบ้าน)

### DEC-372
1. API รายการคำขอที่ **อนุมัติโดยผู้ใช้คนนี้** (approvedBy = current user) · field: capital no. (ref), enterprise (LO / EN), TIN, capital types, amount, approvedAt · เรียง approvedAt ใหม่สุดก่อน · รองรับ filter ref / enterprise / TIN + pagination
2. Super Admin: API เดียวกันแบบไม่กรองผู้อนุมัติ (ถ้า BA ยืนยันข้อ FE 10)
3. API หน้า Payment request ต้องเปิดอ่านได้สำหรับ Approver ที่อนุมัติไปแล้ว (read-only)

### DEC-373
- คิวงานประเมิน (valuation job) มีเฉพาะงานของบริษัท In-network · ไม่ต้องส่ง field network type ให้ตารางนี้

## ⚠️ ข้อสังเกตใน mockup
- คำขอ seed เก่าไม่มีเลข CAP ในข้อมูล คอลัมน์ Capital no. จึงขึ้น "-" และหัวหน้า Payment request ขึ้นเป็นวันที่ · คำขอที่อนุมัติใหม่ใน mockup จะมีเลข
- หน้า Payment request ที่เปิดจากแท็บ Approved: เมนูซ้ายไฮไลต์ Search Enterprises และ breadcrumb เป็นชื่อวิสาหกิจ (ข้อเดียวกับที่เปิดจาก Maker workspace) · ใน FE ให้ไฮไลต์ Approval Workspace

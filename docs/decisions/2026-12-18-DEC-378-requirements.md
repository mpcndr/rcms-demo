# DEC-378 และ requirement หน้าบ้าน / หลังบ้าน (18/12/2026)

ยึด mockup + DEC ล่าสุด · Screen id เปิดใน mockup ได้ด้วย `#<id>@en`

## ตารางตัดสินใจ

| DEC | เรื่อง | สรุป |
|---|---|---|
| DEC-378 | Maker ขอใบยืนยันทุน (Request certificate) แทน Owner | **18/12 13:53:** Approver ยังมีปุ่ม Print data / certificate · Checker ไม่มี · หน้าวิสาหกิจของ Maker: ปุ่ม **Print data / certificate** เปลี่ยนเป็น **Request certificate** · **ตัดปุ่ม View และ Download** (ใบยืนยันที่ลงนามแล้ว) ออก · ปุ่ม เงื่อนไข และ flow **เหมือน Owner ทุกอย่าง** (DEC-377): อัปโหลดสลิปค่าธรรมเนียม + Note → รอ Checker อนุมัติ → modal Capital certificate → Download แล้วปิด modal · 1 คำขอ = 1 ดาวน์โหลด · ตอบคำถามเปิดข้อ 4 ของ DEC-377 |

## FE (หน้าบ้าน)

### Maker · หน้ารายละเอียดวิสาหกิจ › หัวการ์ด Capital Details

| No | Field | Object type | M/O | รายละเอียด |
|---|---|---|---|---|
| 1 | Declare additional payment | Button (primary) | – | เหมือนเดิม |
| 2 | **Request certificate** | Button (primary) | – | แทน Print data / certificate · อยู่ขวาของปุ่ม Declare (แบบ Owner) · แสดงเมื่อมีทุนที่ชำระครบและลงนามแล้วอย่างน้อย 1 ทุน (ไม่ต้องรอ COMPLETED เช่น ทุนแรกครบ + เพิ่มทุนค้าง ก็แสดง) · เกินกำหนด / มีค่าปรับค้าง = ปุ่มเทา กดไม่ได้ (ชี้เมาส์เห็นเหตุผล) |
| – | ~~Print data / certificate~~ | – | – | ตัดออก (Maker) |
| – | ~~View~~ / ~~Download~~ | – | – | ตัดออก ไม่มีใน mockup (DEC-290 ตัดไปแล้วตั้งแต่ 24/11 แต่เว็บ dev ยังมี) |

- กด Request certificate → modal ตามสถานะคำขอล่าสุดของวิสาหกิจ ตารางเดียวกับ Owner (DEC-377): ไม่มีคำขอ / ดาวน์โหลดแล้ว = Upload payment slip · PENDING = รอ Checker อนุมัติ · APPROVED = Capital certificate (Download) · REJECTED = Upload payment slip + แบนเนอร์แดงพร้อมเหตุผล
- Modal ทุกตัวหน้าตาและข้อความเดียวกับ Owner (ไม่มีข้อความเฉพาะ Maker)
- คำขอเป็นของ**วิสาหกิจ** ไม่ใช่ของคนกด: Maker ส่งแล้ว Owner กด Request certificate ก็เห็นสถานะเดียวกัน (และกลับกัน)
- Checker เห็นสลิปที่ Maker ส่งในแท็บ Certificate fee slips ตามปกติ แถว **Uploaded by** = ชื่อ Maker
- **Approver** ยังมีปุ่ม Print data / certificate (placeholder) เมื่อ COMPLETED · **Checker ไม่มีปุ่มนี้** (18/12) · Viewer ตามเดิม (ดูคำถามเปิดข้อ 1)

Mockup: `approver-cert-print`, `checker-cert-no-print`, `maker-cert-request`, `maker-cert-completed`, `maker-cert-disabled`, `maker-cert-upload`, `maker-cert-waiting`, `maker-cert-rejected`, `maker-cert-modal`

## BE (หลังบ้าน)

1. API ขอใบยืนยัน (DEC-377 ข้อ 1) ต้องรับจาก role Maker ด้วย · `uploadedBy` = ผู้ใช้ที่ส่ง + role (OWNER / MAKER)
2. API สถานะคำขอล่าสุด และ API ดาวน์โหลดใบยืนยัน (DEC-377 ข้อ 2, 3) อนุญาต Maker ของวิสาหกิจนั้น · คำขอผูกกับวิสาหกิจ ใช้ร่วมกันระหว่าง Owner กับ Maker
3. เงื่อนไขปิดปุ่ม (เกินกำหนด / ค่าปรับค้าง) ใช้ค่าเดียวกับ Owner
4. ไม่ต้องมี API View / Download ใบยืนยันที่ลงนามแล้วสำหรับเจ้าหน้าที่บนหน้าวิสาหกิจ

## ❓ คำถามเปิด

| No | ประเด็น | ถามใคร | สถานะ |
|---|---|---|:-:|
| 1 | Checker / Approver / Viewer ยังต้องมีปุ่ม Print data / certificate ไหม | ผู้ใช้ 18/12 | ✅ Approver มี · Checker ไม่มี · Viewer ยังไม่ได้ตัดสิน (mockup คงเดิม) |
| 1.1 | ปุ่ม Print data / certificate ของ Approver กดแล้วได้อะไร (ใบยืนยันฉบับไหน มี / ไม่มีลายเซ็น `isSignFlag`, พิมพ์ข้อมูลวิสาหกิจด้วยไหม) mockup ยังเป็น placeholder | BA | ⏳ |
| 2 | Maker ส่งแทน Owner: Owner ได้แจ้งเตือนไหมเมื่อ Checker อนุมัติ / ปฏิเสธ | BA | ⏳ |
| 3 | BRD M03-02 / M03-04 (ดูตัวอย่าง พิมพ์ ส่งออก ค้นเอกสารย้อนหลัง บันทึกผู้พิมพ์) ฝั่งเจ้าหน้าที่ยังรองรับที่ไหน เมื่อไม่มี View / Download แล้ว | BA | ⏳ |

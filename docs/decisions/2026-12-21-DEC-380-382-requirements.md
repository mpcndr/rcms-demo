# DEC-380 – 382 และ requirement หน้าบ้าน / หลังบ้าน (21/12/2026)

ยึด mockup + DEC ล่าสุด · Screen id เปิดใน mockup ได้ด้วย `#<id>@en`

## ตารางตัดสินใจ

| DEC | เรื่อง | สรุป | แทน |
|---|---|---|---|
| DEC-380 | Document Tracking ย้ายไปหัว Capital Details | **11:21:** ปุ่ม **Document Tracking** (ใบติดตามเอกสาร) เป็น**ปุ่ม outline มีไอคอน download** อยู่หัวการ์ด Capital Details **ที่เดียวกับปุ่ม Declare** (และ Request certificate) · ดาวน์โหลดใบของ**คำขอที่ submit ล่าสุด** (ทุกสถานะ) · **เห็นแค่ Owner** · ตาราง Capital & History ไม่มีปุ่มนี้แล้ว (e-Receipt ยังอยู่ทุกแถว Completed) | DEC-366 (ปุ่มในตาราง Capital & History) |
| DEC-381 | การ์ด section **Additional documents** (เอกสารเพิ่มเติม) | การ์ด section **ใต้ Capital & History** บนหน้าวิสาหกิจของเจ้าหน้าที่ · แสดงเมื่อมีทุนที่ชำระครบอย่างน้อย 1 ทุน · **11:25: ไม่มี modal ไม่มีตาราง** การ์ดคือช่องอัปโหลด**แบบเดียวกับเอกสาร cash / asset / labour** ในฟอร์ม Declare (Additional documents · n/5 · Attach + chip ไฟล์) · **Maker แนบ / ลบได้คนเดียว** กด Attach แล้วบันทึกทันที · **ไม่มีขั้นอนุมัติ ไม่มีใคร approve** (11:12) · Checker / Approver คลิก chip เพื่อดาวน์โหลด · Owner ไม่เห็น | BRD M03-06 / BR-036 (Maker ยื่น → Checker อนุมัติ) |
| DEC-382 | Maker: ใช้การ์ด My Invoices & Receipts แทนการ์ด Penalties | หน้าวิสาหกิจของ Maker **ไม่มีการ์ด Penalties** แล้ว · ใช้การ์ด **My Invoices & Receipts** ตัวเดียวกับ Owner (คอลัมน์ ปุ่ม และลำดับแถวเดียวกัน) วางล่างสุดของหน้าเหมือน Owner · ปุ่ม Waive ของ Maker (DEC-354) ย้ายมาอยู่คอลัมน์ Action ของแถวค่าปรับที่ยังไม่ชำระ | การ์ด Penalties ของ Maker (DEC-099, DEC-354) |

## FE (หน้าบ้าน)

### DEC-380 · Owner › Capital Details › หัวการ์ด

| No | Field | Object type | รายละเอียด |
|---|---|---|---|
| 1 | **Document Tracking** | Button (outline / ghost) + ไอคอน download | อยู่ซ้ายของปุ่ม Declare capital payment online (หรือซ้ายของ Request certificate เมื่อไม่มีปุ่ม Declare) · แสดงเมื่อวิสาหกิจมีคำขอที่ submit แล้วอย่างน้อย 1 คำขอ (Draft ไม่นับ) · ทุกสถานะของคำขอล่าสุด (Pending review, Approved, Completed, Returned, Rejected) · กดแล้วดาวน์โหลดใบติดตามเอกสารของคำขอที่ submit ล่าสุดจาก API (mockup = toast "เร็วๆ นี้") |
| 2 | Declare / Request certificate | Button (primary) | เหมือนเดิม |

- ตาราง Capital & History › คอลัมน์ Action (Owner) เหลือ e-Receipt ทุกแถว Completed · แถวอื่น `–`
- Maker / Checker / Approver / Super Admin ไม่มีปุ่มนี้

Mockup: `owner-doctrack-top`, `owner-doctrack-pending`, `maker-doctrack-none`

### DEC-381 · หน้าวิสาหกิจ (เจ้าหน้าที่) › การ์ด section Additional documents

ตำแหน่ง: การ์ดถัดจาก Capital & History · แสดงเมื่อวิสาหกิจมีทุนที่ชำระครบอย่างน้อย 1 ทุน (COMPLETED หรือทุนแรกครบ + เพิ่มทุนค้าง) · role: Maker, Checker, Approver (Super Admin = ดูอย่างเดียว) · Owner ไม่มีการ์ดนี้
หน้าตา: แบบเดียวกับกล่องเอกสารของ cash / asset / labour และการ์ด Capital payment notification form ในฟอร์ม Declare (ไม่มี modal ไม่มีตาราง)

| No | Field | Object type | M/O | รายละเอียด |
|---|---|---|---|---|
| 1 | หัว **Additional documents** | Label | – | |
| 2 | บรรทัดรอง | Text | – | `Documents added after the capital is paid in full. Staff only, the Owner does not see them. · PDF, JPG, PNG - up to 5 files per document - 15 MB per file` |
| 3 | ช่อง **Additional documents** | Upload slot (`.upslot`) | O | ตัวนับ `n/5` · ปุ่ม **Attach** (Maker เท่านั้น) · ไฟล์แสดงเป็น chip: ✓ ชื่อไฟล์ · ขนาด · ✕ (✕ เฉพาะ Maker) · hover chip = `Uploaded by {user} · {วันเวลา}` |
| 4 | Attach (Maker) | Button | – | เลือกไฟล์แล้ว**บันทึกทันที** ไม่มีปุ่ม Save / Submit ไม่มีขั้นอนุมัติ · toast `Document uploaded` · PDF / JPG / PNG, ไฟล์ละ ≤ 15 MB, รวม ≤ 5 ไฟล์ (BR-012) · ครบ 5 = ปุ่ม Attach หาย (ไม่มีข้อความ Limit reached, 11:29) |
| 5 | ✕ บน chip (Maker) | Icon button | – | ลบไฟล์ · toast `Document removed` |
| 6 | คลิก chip (ทุก role) | Link | – | ดาวน์โหลดไฟล์นั้น |
| – | ว่าง | Text | – | Maker = ช่อง `0/5` + Attach · Checker / Approver = `No additional documents yet` |

- ไม่เปลี่ยนยอดทุน ผลอนุมัติ หรือใบยืนยันเดิม และไม่ออกใบยืนยันใหม่ (เหมือน BR-036)

Mockup: `maker-adddocs-card`, `maker-adddocs-empty`, `maker-adddocs-full`, `checker-adddocs`, `approver-adddocs`, `owner-adddocs-none`

### DEC-382 · หน้าวิสาหกิจของ Maker › My Invoices & Receipts

- ตัดการ์ด **Penalties** ของ Maker ออก (เดิมอยู่ใต้ Enterprise Registration Details)
- การ์ด **My Invoices & Receipts** ตัวเดียวกับ Owner วางล่างสุดของหน้า (ต่อจาก Additional documents): คอลัมน์ Reference · Type · Item · Amount (LAK) · Deadline · Status · Action · ยังไม่ชำระขึ้นก่อน
- Action: ยังไม่ชำระ = **Upload proof of payment** · ชำระแล้ว = **View receipt** · แถวค่าปรับที่ยังไม่ชำระมี **Waive** (ส่งคำขอยกเว้น DEC-354) ก่อน Upload proof · มีคำขอ Waive ค้างอยู่ = ไม่มีปุ่ม · Status ของแถวค่าปรับแสดงสถานะ Waive ตาม DEC-354 · คลิกแถวค่าปรับเปิด modal ข้อมูล Waive เหมือนเดิม
- ข้อความเหตุผลที่ปุ่ม Declare ปิดเพราะค่าปรับค้าง: `… (upload the proof in My Invoices & Receipts) …`
- Checker / Approver ยังใช้การ์ดค่าปรับเดิม (ไม่เปลี่ยน)

Mockup: `maker-invoices-card`, `maker-invoices-overdue`

## BE (หลังบ้าน)

### DEC-380
1. API ใบติดตามเอกสาร: ส่งไฟล์ใบติดตามเอกสารของคำขอที่ submit ล่าสุดของวิสาหกิจ (หรือรับ Capital no.) · อนุญาตเฉพาะ Owner ของวิสาหกิจ · ไม่มีคำขอ = FE ไม่แสดงปุ่ม

### DEC-381
1. ไฟล์เอกสารเพิ่มเติมผูกกับวิสาหกิจ: id, ชื่อไฟล์, ขนาด, ผู้อัปโหลด, เวลา · ไม่มี status
2. API อัปโหลด (ทีละไฟล์) / ลบ: role Maker เท่านั้น · ≤ 5 ไฟล์ต่อวิสาหกิจ, PDF/JPG/PNG, ≤ 15 MB ต่อไฟล์
3. API รายการ + ดาวน์โหลด: Maker, Checker, Approver, Super Admin · Owner ไม่ได้
4. ไม่แตะยอดทุน ผลอนุมัติ และใบยืนยัน · บันทึกประวัติ (Audit log)

### DEC-382
1. API ใบแจ้งหนี้ของวิสาหกิจ (ชุดเดียวกับ My Invoices & Receipts ของ Owner) เปิดให้ Maker เรียกได้
2. API Upload proof of payment / Waive request ของ Maker ใช้ตัวเดิม

## ❓ คำถามเปิด

| No | ประเด็น | ถามใคร | สถานะ |
|---|---|---|:-:|
| 1 | BRD M03-06 / BR-036 / AC-19 ยังเขียนว่า Maker ยื่น → Checker อนุมัติ ต้องแก้ให้ตรง DEC-381 (ไม่มีการอนุมัติ) | BA | ⏳ |
| 2 | BRD ข้อ 5.4 บอกว่าออกใบติดตามเอกสาร "ให้ผู้ยื่น" ทุกครั้งที่ Submit แต่ DEC-380 ให้ Owner เห็นอย่างเดียว · Maker ที่ยื่นแทนที่เคาน์เตอร์จะพิมพ์ให้ผู้ประกอบการได้อย่างไร | BA | ⏳ |
| 3 | ชื่อการ์ดของ Maker ใช้ "My Invoices & Receipts" เหมือน Owner หรือตัดคำว่า My | BA | ⏳ |
| 4 | Additional documents: ต้องผูกกับคำขอ (Capital no.) ไหม ตอนนี้ผูกกับวิสาหกิจ · เพดาน 5 ไฟล์ต่อวิสาหกิจพอไหม · Maker ลบไฟล์ที่ Maker คนอื่นอัปโหลดได้ไหม | BA | ⏳ |

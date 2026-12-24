# DEC-380 – 383 และ requirement หน้าบ้าน / หลังบ้าน (21/12/2026)

ยึด mockup + DEC ล่าสุด · Screen id เปิดใน mockup ได้ด้วย `#<id>@en`

## ตารางตัดสินใจ

| DEC | เรื่อง | สรุป | แทน |
|---|---|---|---|
| DEC-380 | Document Tracking ย้ายไปหัว Capital Details | **11:21:** ปุ่ม **Document Tracking** (ใบติดตามเอกสาร) เป็น**ปุ่ม outline มีไอคอน download** อยู่หัวการ์ด Capital Details **ที่เดียวกับปุ่ม Declare** (และ Request certificate) · **11:46: แสดงเฉพาะตอนทุนครบ 100%** (ทุกส่วนทุนชำระครบ) ยังไม่ครบ = ไม่มีปุ่ม · ครบแล้วมี**เพิ่มทุน** = ปุ่มหายไปจนกว่าจะครบ 100% อีกครั้ง · ดาวน์โหลดใบของคำขอที่ submit ล่าสุด · **เห็นแค่ Owner** · ตาราง Capital & History ไม่มีปุ่มนี้แล้ว (e-Receipt ยังอยู่ทุกแถว Completed) | DEC-366 (ปุ่มในตาราง Capital & History) |
| DEC-381 | การ์ด section **Additional documents** (เอกสารเพิ่มเติม) | การ์ด section **ใต้ Capital & History** บนหน้าวิสาหกิจของเจ้าหน้าที่ · แสดงเมื่อมีทุนที่ชำระครบอย่างน้อย 1 ทุน · **11:25: ไม่มี modal ไม่มีตาราง** การ์ดคือช่องอัปโหลด**แบบเดียวกับเอกสาร cash / asset / labour** ในฟอร์ม Declare (Additional documents · n/5 · Attach + chip ไฟล์) · **Maker แนบ / ลบได้คนเดียว** กด Attach แล้วบันทึกทันที · **ไม่มีขั้นอนุมัติ ไม่มีใคร approve** (11:12) · Checker / Approver คลิก chip เพื่อดาวน์โหลด · Owner ไม่เห็น | BRD M03-06 / BR-036 (Maker ยื่น → Checker อนุมัติ) |
| DEC-382 | Maker: ใช้การ์ด My Invoices & Receipts แทนการ์ด Penalties | หน้าวิสาหกิจของ Maker **ไม่มีการ์ด Penalties** แล้ว · ใช้การ์ด **My Invoices & Receipts** ตัวเดียวกับ Owner (คอลัมน์ ปุ่ม และลำดับแถวเดียวกัน) วางล่างสุดของหน้าเหมือน Owner · ปุ่ม Waive ของ Maker (DEC-354) ย้ายมาอยู่คอลัมน์ Action ของแถวค่าปรับที่ยังไม่ชำระ | การ์ด Penalties ของ Maker (DEC-099, DEC-354) |
| DEC-383 | Submission fee: อัปโหลดสลิปใน modal หลังกด Submit | **11:36:** ไม่มีแถว Submission fee เหนือปุ่ม Submit แล้ว · กด **Submit** (ฟอร์มผ่านการตรวจ) → **หลังบ้านเช็กว่าต้องจ่ายค่าธรรมเนียมไหม** · ไม่ต้องจ่าย = ส่งคำขอเลย · ต้องจ่าย = **modal Submission fee อัปโหลดสลิปแบบเดียวกับ Request certificate** (DEC-377): Enterprise, ยอดค่าธรรมเนียม, Upload payment slip (1 ไฟล์), Note → Submit = ส่งคำขอพร้อมสลิป · ใช้ทั้ง Owner และ Maker · ไม่มี QR | DEC-253 (แถวเหนือ Submit + QR) |

## FE (หน้าบ้าน)

### DEC-380 · Owner › Capital Details › หัวการ์ด

| No | Field | Object type | รายละเอียด |
|---|---|---|---|
| 1 | **Document Tracking** | Button (outline / ghost) + ไอคอน download | อยู่ซ้ายของปุ่ม Request certificate · **แสดงเฉพาะเมื่อทุนครบ 100%** = ทุกส่วนทุน (ทุนจดทะเบียน + เพิ่มทุนทุกครั้ง) ชำระครบ (Confirmed = Total) · ยังไม่ครบ = ไม่มีปุ่ม · มีเพิ่มทุนเข้ามาใหม่ที่ยังไม่ชำระ = ปุ่มหายไป จนกว่าทุนใหม่ชำระครบ · กดแล้วดาวน์โหลดใบติดตามเอกสารของคำขอที่ submit ล่าสุดจาก API (mockup = toast "เร็วๆ นี้") |
| 2 | Declare / Request certificate | Button (primary) | เหมือนเดิม |

- ตาราง Capital & History › คอลัมน์ Action (Owner) เหลือ e-Receipt ทุกแถว Completed · แถวอื่น `–`
- Maker / Checker / Approver / Super Admin ไม่มีปุ่มนี้

Mockup: `owner-doctrack-top` (ครบ 100% มีปุ่ม), `owner-doctrack-pending` (ยังไม่ครบ ไม่มีปุ่ม), `owner-doctrack-increase` (มีเพิ่มทุน ปุ่มหาย), `maker-doctrack-none`

### DEC-381 · หน้าวิสาหกิจ (เจ้าหน้าที่) › การ์ด section Additional documents

ตำแหน่ง: การ์ดถัดจาก Capital & History · แสดงเมื่อวิสาหกิจมีทุนที่ชำระครบอย่างน้อย 1 ทุน (COMPLETED หรือทุนแรกครบ + เพิ่มทุนค้าง) · role: Maker, Checker, Approver (Super Admin = ดูอย่างเดียว) · Owner ไม่มีการ์ดนี้
หน้าตา: แบบเดียวกับกล่องเอกสารของ cash / asset / labour และการ์ด Capital payment notification form ในฟอร์ม Declare (ไม่มี modal ไม่มีตาราง)

| No | Field | Object type | M/O | รายละเอียด |
|---|---|---|---|---|
| 1 | หัว **Additional documents** | Label | – | |
| 2 | บรรทัดรอง | Text | – | `Documents added after the capital is paid in full. Staff only, the Owner does not see them. · PDF, JPG, PNG - up to 5 files per document - 15 MB per file` |
| 3 | ช่อง **Documents (optional)** (LO: ເອກະສານ (ບໍ່ບັງຄັບ) · ปรับ 22/12 14:58, เดิม Additional documents) | Upload slot (`.upslot`) | O | ตัวนับ `n/5` · ปุ่ม **Attach** (Maker เท่านั้น) · ไฟล์แสดงเป็น chip: ✓ ชื่อไฟล์ · ขนาด · ✕ (✕ เฉพาะ Maker) · hover chip = `Uploaded by {user} · {วันเวลา}` |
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

### DEC-383 · ฟอร์ม Declare (Owner + Maker) › กด Submit

1. ไม่มีแถว **Submission fee** เหนือปุ่ม Submit แล้ว (ทุกกรณี)
2. **11:53: ค่าธรรมเนียมเป็นขั้นสุดท้ายก่อนส่ง** · กด Submit → ตรวจ**ทุกข้อ**ก่อนตามลำดับเดิม: แบบฟอร์มคำร้องที่ลงนาม · ข้อมูลรายการทุนและเอกสารบังคับ · ผู้ถือหุ้น · ยอดเงิน (เกิน / ต่ำกว่าขั้นต่ำ / ส่วนทุนที่ส่งไม่ได้) · modal ยืนยันจ่ายเต็มจำนวน (ถ้ามี) · ข้อใดไม่ผ่าน = แสดง error เดิม **ไม่ถามเรื่องค่าธรรมเนียม**
3. ผ่านทุกข้อแล้ว → เรียก BE ถามว่าคำขอนี้ต้องจ่ายค่าธรรมเนียมยื่นคำขอไหม (ยอดเท่าไร) · ไม่ต้องจ่าย / ยอด 0 = ส่งคำขอทันที · ต้องจ่าย = เปิด modal ด้านล่าง · Submit ใน modal = ตรวจซ้ำอีกรอบแล้วส่งคำขอพร้อมสลิป
4. ไม่ใช้กับการส่งใหม่หลังถูกตีกลับ (Resubmit) และการแก้ทรัพย์สินที่บริษัทประเมินตีกลับ (ไม่ใช่คำขอใหม่) เหมือน DEC-253

**Modal Submission fee** (หน้าตาเดียวกับ modal Upload payment slip ของ Request certificate)

| No | Field | Object type | M/O | รายละเอียด |
|---|---|---|---|---|
| 1 | หัว **Submission fee** | Label | – | ไม่มี ✕ มุมขวาบน |
| 2 | บรรทัดนำ | Text | – | `This request has a submission fee. Pay it, then upload the payment slip to submit the request.` |
| 3 | Enterprise · Submission fee | Read-only rows | – | ชื่อวิสาหกิจ (ภาษาหน้าจอ) · `{ยอด} LAK` จาก BE |
| 4 | Upload payment slip | File upload (drop zone) | M | 1 ไฟล์ · PDF / JPG / PNG · ≤ 15 MB · แนบแล้วขึ้น `{ชื่อไฟล์} · {ขนาด}` + ✕ แดง |
| 5 | Note | Textarea | O | |
| 6 | Submit | Button (primary) | – | ไม่มีสลิป = ข้อความแดง `Upload the payment slip` ไม่ส่ง · มีสลิป = ปิด modal แล้วส่งคำขอพร้อมสลิป (toast เดิมของการส่งคำขอ) |
| 7 | Close | Button (ghost) | – | ปิด modal กลับฟอร์มเดิม ไม่ส่งคำขอ (ข้อมูลในฟอร์มยังอยู่) |

- หลังส่ง: My Invoices & Receipts มีใบ **Submission fee** สถานะ **Proof sent · pending check** (mockup)

Mockup: `owner-declare-fee-slip`, `owner-declare-fee-slip-file`, `owner-declare-fee-slip-err`, `maker-declare-fee-slip` · ตัดออก (ขีดฆ่าใน picker): `owner-declare-fee-pay`, `owner-declare-fee-qr`, `owner-declare-fee-paid`, `maker-declare-fee-pay`

## BE (หลังบ้าน)

### DEC-380
1. API ใบติดตามเอกสาร: ส่งไฟล์ใบติดตามเอกสารของคำขอที่ submit ล่าสุดของวิสาหกิจ (หรือรับ Capital no.) · อนุญาตเฉพาะ Owner ของวิสาหกิจ · ใช้ได้เฉพาะเมื่อทุนครบ 100% (ทุกส่วนทุน) · FE ใช้สถานะทุน / ยอด Confirmed = Total ตัดสินว่าแสดงปุ่ม

### DEC-381
1. ไฟล์เอกสารเพิ่มเติมผูกกับวิสาหกิจ: id, ชื่อไฟล์, ขนาด, ผู้อัปโหลด, เวลา · ไม่มี status
2. API อัปโหลด (ทีละไฟล์) / ลบ: role Maker เท่านั้น · ≤ 5 ไฟล์ต่อวิสาหกิจ, PDF/JPG/PNG, ≤ 15 MB ต่อไฟล์
3. API รายการ + ดาวน์โหลด: Maker, Checker, Approver, Super Admin · Owner ไม่ได้
4. ไม่แตะยอดทุน ผลอนุมัติ และใบยืนยัน · บันทึกประวัติ (Audit log)

### DEC-382
1. API ใบแจ้งหนี้ของวิสาหกิจ (ชุดเดียวกับ My Invoices & Receipts ของ Owner) เปิดให้ Maker เรียกได้
2. API Upload proof of payment / Waive request ของ Maker ใช้ตัวเดิม

### DEC-383
1. API เช็กค่าธรรมเนียมก่อนส่งคำขอ: รับวิสาหกิจ / ส่วนทุน ตอบว่าต้องจ่ายไหม + ยอด (จาก Parameter ค่าธรรมเนียม) · ใช้ทั้ง Owner และ Maker · FE เรียกหลังผ่าน validation ทั้งหมดแล้วเท่านั้น · BE ควร validate คำขอซ้ำตอนรับคำขอพร้อมสลิป (กันจ่ายแล้วคำขอไม่ผ่าน)
2. API ส่งคำขอรับสลิป (ไฟล์ + note) ไปพร้อมคำขอเมื่อต้องจ่าย · ต้องจ่ายแต่ไม่มีสลิป = ปฏิเสธ
3. สร้างใบแจ้งหนี้ Submission fee ผูกกับคำขอ สถานะรอตรวจสลิป

## ❓ คำถามเปิด

| No | ประเด็น | ถามใคร | สถานะ |
|---|---|---|:-:|
| 1 | BRD M03-06 / BR-036 / AC-19 ยังเขียนว่า Maker ยื่น → Checker อนุมัติ ต้องแก้ให้ตรง DEC-381 (ไม่มีการอนุมัติ) | BA | ⏳ |
| 2 | BRD ข้อ 5.4 บอกว่าออกใบติดตามเอกสาร "ให้ผู้ยื่น" **ทุกครั้งที่ Submit** แต่ DEC-380 ให้ Owner เห็นอย่างเดียวและเฉพาะตอนทุนครบ 100% · ต้องแก้ BRD ข้อ 5.4 ให้ตรง · Maker ที่ยื่นแทนที่เคาน์เตอร์จะพิมพ์ให้ผู้ประกอบการได้อย่างไร | BA | ⏳ |
| 3 | ชื่อการ์ดของ Maker ใช้ "My Invoices & Receipts" เหมือน Owner หรือตัดคำว่า My | BA | ⏳ |
| 4 | Additional documents: ต้องผูกกับคำขอ (Capital no.) ไหม ตอนนี้ผูกกับวิสาหกิจ · เพดาน 5 ไฟล์ต่อวิสาหกิจพอไหม · Maker ลบไฟล์ที่ Maker คนอื่นอัปโหลดได้ไหม | BA | ⏳ |
| 5 | DEC-383: ใครตรวจสลิปค่าธรรมเนียมยื่นคำขอ (Checker ตอนตรวจคำขอ หรือแท็บแยกแบบ Certificate fee slips) · สลิปไม่ถูกต้องให้ Return คำขอหรือ Reject สลิปอย่างเดียว · ถูก Return แล้วส่งใหม่ต้องจ่ายอีกไหม | BA | ⏳ |
| 6 | DEC-383: เงินเข้าบัญชี MOIC หรือ APB (BRD ข้อ 5.4 กับ BR-033 ไม่ตรงกัน) | BA | ⏳ |

---

## DEC-384 · Approve fee (ปรับ 21/12 13:11)

**ที่มา:** ผู้ใช้ 21/12 13:11 · "Certificate fee slips เปลี่ยนเป็น approve fee ละก็เพิ่ม type ให้หน่อยสิแยกว่าเป็น request cert หรือ submission fee … ถ้าทำการ approve ก็จะไปตกที่ To verify เลย"

### FE
1. Checker workspace: แท็บ **Certificate fee slips → Approve fee** (การ์ดชื่อเดียวกัน) · ตัวเลขบนแท็บ = สลิปที่รอตรวจทั้งสองประเภท
2. ตารางเพิ่มคอลัมน์ **Type** (หลัง Enterprise): `Request certificate` | `Submission fee` · คอลัมน์อื่นเหมือนเดิม (Invoice no., Amount (LAK), Uploaded at, Status) · Pending | Done เหมือนเดิม
3. Modal ตรวจสลิป: หัวตามประเภท (Certificate fee slip / Submission fee slip) · เพิ่มแถว **Type** · Submission fee มีแถว **Request no.** (คำขอที่ส่งมาพร้อมสลิป) · Approve / Reject (ต้องมีเหตุผล) เหมือนเดิม
4. **Submission fee:** คำขอแจ้งชำระทุนที่ส่งพร้อมสลิปถูก **พักไว้** (ไม่อยู่ใน To verify) จนกว่า Checker จะ Approve ค่าธรรมเนียม · Approve = ใบแจ้งหนี้ PAID + ใบเสร็จ และคำขอ **ไปอยู่ To verify ทันที** (ถ้าคำขอมีทรัพย์สินที่ต้องประเมิน = ไปบริษัทประเมินก่อนตามเดิม) · History ของคำขอมีบรรทัด "Submission fee approved"
5. Owner / Maker หลังส่ง: toast "Request sent – The Checker verifies the submission fee slip first, then checks the request."
6. Request certificate: flow เดิม (DEC-377) ไม่เปลี่ยน

### BE
1. สถานะคำขอใหม่ เช่น `WAITING_FEE` (ส่งแล้ว รอตรวจสลิปค่าธรรมเนียม) · ไม่นับใน To verify
2. API รายการ Approve fee: รวมสลิป certificate fee + submission fee · field `type` (`CERT_FEE` | `SUBMISSION_FEE`), `requestRef` (submission fee)
3. Approve submission fee: invoice → PAID + receipt, คำขอ `WAITING_FEE` → สถานะถัดไป (รอ Checker หรือรอประเมิน) ใน transaction เดียว + log
4. Reject: invoice กลับ PENDING + เหตุผล · คำขอยังพักไว้ · ผู้ยื่นแนบสลิปใหม่ได้ (DEC-385)

### คำถามเปิด
7. ~~Reject สลิปค่าธรรมเนียมยื่นคำขอ: ผู้ยื่นแนบสลิปใหม่ที่ไหน~~ → ตอบแล้ว DEC-385
8. คำขอที่ต้องประเมินทรัพย์สิน: ควรส่งงานให้บริษัทประเมินหลังอนุมัติค่าธรรมเนียมหรือส่งทันที? mockup ตอนนี้สร้างงานประเมินตอนส่งคำขอ

---

## DEC-385 · Reject สลิปค่าธรรมเนียมยื่นคำขอ = แจ้งแบบคำขอถูก Return (ปรับ 21/12 13:19)

**ที่มา:** ผู้ใช้ 21/12 13:19 · "ถ้าทำการ reject fee จะต้องขึ้น error บอกเหมือนตอนงานโดน return เลย"

### FE
1. Checker กด Reject สลิป Submission fee (ต้องมีเหตุผล) → แสดงแบนเนอร์บนหน้าวิสาหกิจ **แบบเดียวกับคำขอที่ถูก Return** (rv-banner สีเหลือง ไอคอนเตือน):
   - หัว: `Submission fee slip rejected · {เลขคำขอ} · by Checker on {วันที่เวลา}`
   - `Reason:` เหตุผลจาก Checker (หน้า Maker / เจ้าหน้าที่ ป้ายเป็น External note (shown to Owner) เหมือนแบนเนอร์ Return)
   - ขั้นต่อไป: `Upload a new payment slip. The request goes to verification after the Checker approves it.`
   - ปุ่ม **Upload new slip** (Owner และ Maker เท่านั้น)
2. ที่แสดง: Owner = Capital Details (บนสุด) · Maker / เจ้าหน้าที่ = หน้าวิสาหกิจ (ตำแหน่งเดียวกับแบนเนอร์ Return)
3. Upload new slip → (13:35 DEC-386: modal Upload proof of payment แบบ Penalties) · แนบ 1 ไฟล์ (ไม่แนบ = error เดิม) + Note · Submit → ใบแจ้งหนี้**เดิม**กลับเป็น Pending ในแท็บ Approve fee ของ Checker · แบนเนอร์หาย · toast "Payment slip sent"
4. คำขอยังพักไว้ (ไม่อยู่ใน To verify) จนกว่าสลิปจะผ่าน · ไม่ต้องกรอกฟอร์มคำขอใหม่
5. My Invoices & Receipts / ข้อความ "unpaid invoice(s)" ไม่นับค่าธรรมเนียมยื่นคำขอที่ยังไม่อนุมัติ (เหมือนค่าธรรมเนียมใบยืนยัน DEC-377)

### BE
1. Reject submission fee: invoice `PENDING` + reject reason + log · คำขอคง `WAITING_FEE` · ส่ง notification ให้ผู้ยื่น
2. API อัปโหลดสลิปใหม่ให้ invoice เดิม (ไฟล์ 1 ไฟล์ + note) → `PROOF_SENT` กลับเข้ารายการ Approve fee · เก็บประวัติสลิปเดิมไว้
3. API ข้อมูลหน้าวิสาหกิจ: ส่งสถานะ "สลิปค่าธรรมเนียมถูกปฏิเสธ" (เลขคำขอ, เหตุผล, ผู้ปฏิเสธ, เวลา, invoice id) ให้ FE แสดงแบนเนอร์

### คำถามเปิด
9. ควรมีกระดิ่งแจ้งเตือนของ Owner ด้วยไหม (คำขอที่ถูก Return ของ Owner แจ้งทางกระดิ่ง)? mockup ตอนนี้แสดงแบนเนอร์บน Capital Details อย่างเดียว
10. ถ้าผู้ยื่นไม่แนบสลิปใหม่ คำขอจะค้างนานแค่ไหน (หมดอายุ / ยกเลิกเอง)?

---

## DEC-386 · My Invoices & Receipts: ค่าธรรมเนียมยื่นคำขอที่ถูกปฏิเสธ (ปรับ 21/12 13:35)

**ที่มา:** ผู้ใช้ 21/12 13:35 · "My Invoices & Receipts ถ้า fee โดน return จะขึ้นในนี้ด้วย กดแล้วให้ขึ้น modal เหมือนตอนทำ Penalties ด้วยนะ จากนั้นให้เพิ่มปุ่ม เพื่อเข้าไปงานนั้นที่โดน return ได้ไหม แล้วก็ฝากเพิ่ม Ref no ให้หน่อยนะ"

### FE (Owner และ Maker · การ์ด My Invoices & Receipts ใบเดียวกัน)
1. สลิปค่าธรรมเนียมยื่นคำขอที่ถูก Reject = **แถวใหม่** ใน My Invoices & Receipts (อยู่ต่อไปหลังแนบสลิปใหม่ เป็น Proof sent เหมือนแถว Penalty)
   - Reference: เลขใบแจ้งหนี้ (`INV-SUB-…`) · Type: ป้าย **Submission fee** (สีฟ้า)
   - Item: Submission fee + บรรทัด **Ref no `CAP-…`** (เลขคำขอที่ถูกพักไว้) + เหตุผลสีแดง
   - Deadline: `-` · Status: ป้ายแดง **Slip rejected** (หลังแนบใหม่ = Proof sent)
   - Action: **Upload proof of payment**
2. กด Upload proof of payment (หรือ Upload new slip บนแบนเนอร์) → **modal เดียวกับ Penalties** (Upload proof of payment):
   - กล่องสรุป: Invoice · **Ref no** (เลขคำขอ) · Type · Amount
   - แบนเนอร์แดง: Submission fee slip rejected · เลขคำขอ · วันที่ + Reason
   - ปุ่ม **View request** → หน้า Payment request ของคำขอนั้น (Case detail, Capital being paid, History)
   - แนบไฟล์ + Note (ไม่บังคับ) · Cancel / Confirm (ไม่มีไฟล์ = Confirm กดไม่ได้ เหมือน Penalties)
   - Confirm → ใบแจ้งหนี้เดิม Proof sent · กลับเข้า Approve fee ของ Checker เป็น Pending · แบนเนอร์หาย · คำขอยังพักไว้

### BE
1. API My Invoices: คืนค่าธรรมเนียมยื่นคำขอที่เคยถูกปฏิเสธ พร้อม `requestRef`, `rejectReason`, `rejectedAt`, สถานะสลิป
2. API อัปโหลดหลักฐานการชำระ: รองรับ invoice ประเภท Submission fee (ใช้ endpoint เดียวกับ Penalty ได้) → เข้ารายการ Approve fee

---

## DEC-387 · Submission fee: Reject → Return · Reason อยู่บนแบนเนอร์ของคำขอ (ปรับ 21/12 13:48)

**ที่มา:** ผู้ใช้ 21/12 13:48 · "Reject ของ Submission fee เปลี่ยนเป็น Return ให้ด้วยนะ / ตอน Reason ของ submission fee อะ อยากให้มันโชว์เป็น banner ของงานเลยไม่ใช่ของ modal"

*แทนคำว่า Reject / rejected ใน DEC-384 – 386 สำหรับค่าธรรมเนียมยื่นคำขอ (ค่าธรรมเนียมใบยืนยัน DEC-377 ยังเป็น Reject เหมือนเดิม)*

### FE
1. **Checker · Approve fee (Type = Submission fee):** ปุ่ม **Return** (แทน Reject) · ช่อง "Reason (required to return)" · ไม่ใส่เหตุผล = "Enter the reason before returning" · ป้ายสถานะ **Returned** (สีเหลือง) · แท็บ Done แสดง Return reason / Returned by / Returned at · toast "Slip returned - the request waits for a new slip"
2. **หน้าคำขอ (Payment request) = ที่แสดง Reason:** แบนเนอร์เหลืองบนสุดแบบคำขอที่ถูก Return
   - หัว: **Submission fee returned for correction**
   - บรรทัดรอง: เลขใบแจ้งหนี้ · ผู้ Return · เวลา
   - Reason · ขั้นต่อไป "Upload a new payment slip. The request goes to verification after the Checker approves it."
   - ปุ่ม **Upload proof of payment** (Owner / Maker) → modal Penalties
3. **Modal Upload proof of payment:** ไม่มีกล่องเหตุผลแล้ว เหลือ Invoice · Ref no · Type · Amount + ปุ่ม View request (ไปดูเหตุผลที่หน้าคำขอ)
4. **My Invoices & Receipts:** ป้าย **Returned** (สีเหลือง) · ไม่มีเหตุผลใต้ Item (เหลือ Ref no)
5. แบนเนอร์บนหน้าวิสาหกิจ (DEC-385): หัวเปลี่ยนเป็น "Submission fee returned for correction · {เลขคำขอ} · by Checker on {วันที่}"

### BE
1. สถานะสลิป submission fee: `RETURNED` (แทน REJECTED) · action `RETURN` + reason บังคับ
2. API หน้าคำขอ: ส่งข้อมูลค่าธรรมเนียมที่ถูก Return (invoice id, reason, by, at) ให้ FE แสดงแบนเนอร์

---

## DEC-388 · Submission fee: Reject กลับมา = ตีกลับคำขอแบบ Return · My Invoices กดแถวดูรายละเอียด (ปรับ 21/12 14:11)

**ที่มา:** ผู้ใช้ 21/12 14:11 · "My Invoices & Receipts อยากให้กด row แล้วขึ้น detail … action ของ Submission fee ไม่ต้องมี กด row แล้วก็ดูรายละเอียดได้ จากนั้นมีปุ่มใกล้ๆ close ให้ view request / การโดน reject fee เอาปุ่ม Reject กลับมา อยากให้มันเหมือน flow ของ return … ให้แก้ได้ทั้งหมด แต่ตอนกด submit ก็เหมือนเดิม แต่เหตุผลยังอยู่ข้างบน ใน banner ไม่ต้องมี action"

*แทน DEC-385 ข้อ 3 (Upload new slip), DEC-386 ข้อ 1 – 2 (ปุ่ม Upload proof of payment + modal แบบ Penalties) และคำว่า Return ของ DEC-387*

### FE
1. **Checker · Approve fee:** ปุ่ม **Reject** กลับมา (ป้าย Rejected · Reject reason / Rejected by / Rejected at) · toast "Slip rejected - the request is returned to the submitter"
2. **Reject = ตีกลับคำขอแบบ Return ทุกอย่าง:**
   - คำขอที่พักไว้ออกจากคิว · Capital & History มีแถว "Returned for correction - submission fee slip rejected - {เหตุผล}" · สถานะคำขอ **Returned**
   - Owner / Maker เปิดหน้าคำขอ (Payment request) มีปุ่ม **Edit** เหมือนคำขอที่ถูก Return → **แก้ไขได้ทั้งหมด** (ไม่ใช่แค่สลิป)
   - หน้าแก้ไข: แบนเนอร์บนสุด **Submission fee slip rejected** + เลขคำขอ · ผู้ Reject · วันที่ + Reason
   - **Submit = เหมือนเดิม:** ตรวจทุกข้อก่อน → ผ่านแล้ว modal แนบสลิปค่าธรรมเนียมเป็นขั้นสุดท้าย (ยอด = ใบแจ้งหนี้เดิม, ใช้ใบแจ้งหนี้เดิม) → ส่ง → พักไว้ใน Approve fee อีกครั้ง
3. **แบนเนอร์ (หน้าวิสาหกิจ Owner / Maker และหน้าคำขอ):** Submission fee slip rejected + Reason + ขั้นต่อไป "Edit the request if needed and submit it again. The submission fee slip is asked for again as the last step." · **ไม่มีปุ่มใดๆ** · แสดงแทนแบนเนอร์ Returned ปกติ (ไม่ซ้อนกัน)
4. **My Invoices & Receipts:** แถว Submission fee **ไม่มี Action** · ป้าย Rejected (แดง) · **กดแถว** = modal รายละเอียด: Invoice · Ref no (เลขคำขอ) · Type · Amount · Status · Payment slip · Uploaded at (· Receipt no. เมื่อจ่ายแล้ว) · ปุ่ม **View request** ข้าง Close → หน้าคำขอ

### BE
1. Reject submission fee slip: invoice → `REJECTED` + reason · คำขอ `WAITING_FEE` → `RETURNED` (ใช้ flow / API Return เดิม, ผู้ตีกลับ = Checker) · log + notification ผู้ยื่น
2. ยื่นใหม่ (resubmit คำขอที่ถูก Return): ถ้าคำขอนั้นถูกตีกลับเพราะค่าธรรมเนียม → ตอบ "ต้องจ่าย" + ยอดของใบแจ้งหนี้เดิม · สลิปใหม่ผูกกับใบแจ้งหนี้เดิม (`PROOF_SENT`) · คำขอกลับเป็น `WAITING_FEE`
3. API My Invoices: รายละเอียด submission fee (invoice, requestRef, amount, status, slip file, uploaded at, receipt no.)

### คำถามเปิด
11. คำขอที่ถูก Return ปกติ (ไม่เกี่ยวกับค่าธรรมเนียม) ตอนยื่นใหม่ต้องจ่ายค่าธรรมเนียมอีกไหม? mockup ตอนนี้: ไม่ต้อง (ขอเฉพาะคำขอที่ถูกตีกลับเพราะสลิปค่าธรรมเนียม)

---

## DEC-389 · Modal Submission fee มี Reject reason (ปรับ 21/12 14:29)

**ที่มา:** ผู้ใช้ 21/12 14:29 · "Submission fee modal อะอยากให้มันมี reject reason ด้วยอะได้ไหม"

### FE
1. **Modal รายละเอียด (กดแถว Submission fee ใน My Invoices & Receipts):** เพิ่มแถวต่อจาก Uploaded at
   - **Reject reason** (ตัวปกติ ไม่ใช่สีแดง · 14:39) · **Rejected by** · **Rejected at**
   - แสดงเมื่อสลิปของใบแจ้งหนี้นี้เคยถูก Reject (หลังแนบสลิปใหม่แล้วยังเห็นเหตุผลครั้งล่าสุด)
2. **Modal แนบสลิป Submission fee ตอนส่งคำขอใหม่** (คำขอที่ถูกตีกลับเพราะสลิปค่าธรรมเนียม): แถวเดียวกันต่อจาก Submission fee
3. ข้อมูลมาจากบันทึก Reject ล่าสุดของใบแจ้งหนี้ (เหตุผลที่ Checker ใส่ · ผู้ Reject · เวลา)

### BE
1. API รายละเอียด submission fee / API เช็กค่าธรรมเนียมตอนยื่นใหม่: ส่ง `rejectReason`, `rejectedBy`, `rejectedAt` ของการ Reject ครั้งล่าสุด

---

## DEC-390 · เปิดดูสลิปการชำระได้ (ปรับ 21/12 14:31)

**ที่มา:** ผู้ใช้ 21/12 14:31 · "Payment slip ยังอยากให้ดูใบได้ด้วยอะ ถ้าเป็นรูปก็เปิดรูปใน tab ใหม่ได้ไหมนะ?"

### FE
1. **Modal รายละเอียด Submission fee (My Invoices & Receipts):** แถว Payment slip = ไอคอน download เล็ก (14px) + ชื่อไฟล์เป็นลิงก์ (tooltip "Open in new tab")
2. **Checker · Approve fee · modal ตรวจสลิป:** กล่อง Payment slip ด้านบนกดได้ (ทั้งค่าธรรมเนียมยื่นคำขอและค่าธรรมเนียมใบยืนยัน)
3. กดแล้ว:
   - **รูป (jpg / jpeg / png):** เปิดรูปใน **แท็บใหม่** (ทั้งภาพ พื้นหลังเข้ม)
   - **PDF:** เปิด PDF ในแท็บใหม่ (เหมือนไฟล์แนบอื่นของระบบ)
   - ประเภทอื่น: ดาวน์โหลด
4. *ข้อแตกต่างกับกฎเดิม (16/11):* ไฟล์แนบรูปที่อื่นในระบบเปิดเป็น preview modal · สลิปการชำระเปิดในแท็บใหม่ตามคำขอนี้

### BE
1. API ดาวน์โหลด / preview ไฟล์สลิป (ตาม file id) ที่เปิดในเบราว์เซอร์ได้โดยตรง (`Content-Disposition: inline`, content-type ถูกต้อง) · ตรวจสิทธิ์: ผู้ยื่น (Owner / Maker) และ Checker / Approver

---

## DEC-391 · ฟอร์มแจ้งชำระ: ยอดแยกตามประเภทของส่วนทุนนี้ + กรอกอัตโนมัติเล่นได้จริง (ปรับ 21/12 14:39)

**ที่มา:** ผู้ใช้ 21/12 14:39 · ข้อความ error "Cash: 240,000,000 LAK entered, over the registered Cash capital of 150,000,000 LAK …" แล้วบอก "งงอะ ฝากจัดการให้มันเล่นได้จริงหน่อย"

**สาเหตุ:** กล่องข้อมูลบน "Capital being paid" แสดงทุนจดทะเบียนแยกประเภท**ของทั้งบริษัท** (eBRS: Cash 240M · Asset 192M · Labour 48M) แต่การตรวจตอน Submit ใช้**ยอดของส่วนทุนที่เลือก** (ส่วนทุนที่ 2: Cash 150M · Asset 120M · Labour 30M) ผู้ใช้กรอกตามกล่อง จึงโดน error · และปุ่ม "กรอกอัตโนมัติ" (Alt+F) ตอนเลือก Pay once 100% เติมแค่ Cash ทำให้ยอดรวมไม่ครบ

### FE
1. **กล่องข้อมูลแยกประเภท:** ถ้ายอดที่ต้องจ่ายของส่วนทุนนี้ต่างจากทุนจดทะเบียน eBRS (เช่น ส่วนทุนเพิ่มทุน หรือจ่ายไปแล้วบางส่วน) → หัวข้อเป็น **"Capital to pay by type (this tranche):"** และแสดงยอดของส่วนทุนนี้ = ยอดเดียวกับที่ใช้ตรวจ · ถ้าเท่ากัน (ยื่นครั้งแรก) คงข้อความเดิม "Registered capital by type (eBRS):"
2. **กรอกอัตโนมัติ (mockup) ตอน Pay once 100%:** เพิ่มรายการ Cash / Asset / Labour ที่ขาด และใส่ยอดของแต่ละประเภทให้ครบตามยอดที่ต้องจ่าย (ทับค่าที่กรอกไว้ในรายการแรกของประเภทนั้น) → Submit ผ่านได้ทันที

### BE
1. API ข้อมูลส่วนทุน: ส่งยอดคงค้างแยกประเภท (cash / asset / labour) ของส่วนทุนที่เลือก ให้ FE แสดงในกล่องและใช้ตรวจ (ตรงกับกติกาตรวจฝั่ง BE)

---

## DEC-392 · Capital & History ให้ตรงกับเว็บจริง (ปรับ 21/12 14:48)

**ที่มา:** ผู้ใช้ 21/12 14:48 · ส่งภาพตาราง Capital & History ของเว็บจริง (Date | Ref no | Activity | Capital type | Amount (LAK) | Status | Submit by | Action) · "ฝากปรับตัว mock ให้เหมือนกับเว็บจริงหน่อยสิ"

### FE (mockup ปรับตามเว็บจริง)
1. แท็บ Capital: เพิ่มคอลัมน์ **Ref no** ระหว่าง Date กับ Activity = เลขคำขอ `CAP-YYYYMM-NNNNNN` (แถว Draft = `-`) · ทุก role
2. คอลัมน์ครบตามเว็บจริง: Date · Ref no · Activity · Capital type · Amount (LAK) · Status · Submit by · Action (Action เฉพาะ Owner เหมือนเดิม)
3. ป้ายสถานะ "Pending Review" → **"Pending review"** (ตัวพิมพ์ตามเว็บจริง)
4. mockup: แถวข้อมูลตัวอย่างที่ไม่มีเลขคำขอจะสร้างเลขแสดงผลรูปแบบเดียวกัน (ไม่มีผลกับ logic)

---

## DEC-393 · ตำแหน่งการ์ด Additional documents (ปรับ 21/12 15:21)

**ที่มา:** ผู้ใช้ 21/12 15:21 · "Additional documents อยู่ใต้ My Invoices & Receipts"

### FE
1. หน้าวิสาหกิจของ Maker: ลำดับการ์ดด้านล่าง = Capital & History → **My Invoices & Receipts** → **Additional documents** (เดิม Additional documents อยู่ก่อน My Invoices)
2. Checker / Approver (ไม่มีการ์ด My Invoices): Additional documents อยู่ใต้ Capital & History เหมือนเดิม

---

## DEC-394 · Modal Upload proof of payment (ค่าปรับ) หน้าตาเดียวกับ Request certificate (ปรับ 21/12 16:41)

**ที่มา:** ผู้ใช้ 21/12 16:41 · "Upload proof of payment แก้ modal ให้เหมือนกับเพื่อนหน่อยสิ เหมือน req cert ก็ได้นะ"

### FE (Owner และ Maker · ปุ่ม Upload proof of payment ในแถว Penalty ของ My Invoices & Receipts)
1. รูปแบบเดียวกับ modal แนบสลิปของ Request certificate / Submission fee:
   - หัว **Upload proof of payment** + คำอธิบาย "Pay this penalty, then upload the payment slip. The Checker verifies it."
   - ตารางข้อมูล: Enterprise · Invoice · Tranche · Tier · Amount
   - **Upload payment slip:** กล่องลากวาง + ชิปไฟล์ (ชื่อ · ขนาด) มีปุ่ม x ลบ
   - **Note** (ไม่บังคับ)
   - ปุ่ม **Close / Submit** (เดิม Cancel / Confirm)
2. กด Submit โดยไม่มีไฟล์ = ข้อความ error ใต้ช่องแนบ "Upload the payment slip" (เดิมปุ่มถูกปิดไว้) · มีไฟล์ = ส่งหลักฐาน (Proof sent) เหมือนเดิม

---

## DEC-395 · My Invoices & Receipts: ปุ่ม View ทุกแถว · การทำงานย้ายเข้า modal (ปรับ 21/12 17:02)

**ที่มา:** ผู้ใช้ 21/12 16:54 – 17:02 · กดแถวได้แค่บางประเภทดูเหมือน bug / กดแถวได้แล้วยังมีปุ่มในแถวก็แปลก → เลือกแนวทาง "ทุกแถวมีปุ่ม View ปุ่มเดียว กดแถวไม่ได้ ปุ่มทำงานอยู่ท้าย modal"

*แทน DEC-388 ข้อ 4 (กดแถว Submission fee) และการกดแถว Penalty ของ Maker (เดิมเปิด modal ข้อมูลค่าปรับ)*

### FE (Owner และ Maker · การ์ดเดียวกัน)
1. คอลัมน์ Action: **ทุกแถวมีปุ่ม View** (outline, ไอคอนตา) ปุ่มเดียว · **กดแถวไม่ได้** · ไม่มีปุ่มอื่นในแถว
2. กด View → modal รายละเอียดใบแจ้งหนี้ (โครงเดียวกันทุกประเภท):
   - Invoice · Type · Item · (Penalty: Tranche · Tier) · (Certificate fee: Certificate no.) · Amount · Issued · Deadline · Status
   - ถ้ามี: Payment slip (ลิงก์เปิดไฟล์) · Uploaded at · Receipt no. · คำขอ Waive (เหตุผล · ผู้ขอ)
3. ปุ่มท้าย modal ตามสถานะ (ปุ่มหลักอยู่ขวาสุด):
   - Penalty ยังไม่จ่าย: **Upload proof of payment** (+ **Waive** สำหรับ Maker เมื่อยังไม่มีคำขอที่เปิดอยู่) · Close
   - จ่ายแล้ว: **View receipt** · Close
   - ส่งหลักฐานแล้ว / Waived / คำขอ Waive เปิดอยู่: Close
   - **Submission fee:** modal รายละเอียดเดิม (Ref no, สลิป, Reject reason) · **View request** · Close
4. กดปุ่มใน modal = เปิด modal ของงานนั้น (Upload proof of payment แบบ DEC-394 / Request waive / Payment receipt)

### ปรับ 21/12 17:08 (แทนข้อ 1 และ 3 ข้างบน)
**ที่มา:** ผู้ใช้ 17:08 · ปุ่มงานไปปนกับ Close ใน modal ดูแปลก → "ถ้าให้ action เหมือนเดิม แต่ก็ view ได้ไหม"
1. **คอลัมน์ Action:** ปุ่มงานกลับมาอยู่ในแถวเหมือนเดิม (Upload proof of payment · Waive (Maker) · View receipt) + **ปุ่ม View แบบไอคอนตา** (tooltip "View") อยู่**ท้ายสุดของทุกแถว** ตำแหน่งเดียวกันทุกแถว · ปุ่มเรียงบรรทัดเดียว · กดแถวไม่ได้
2. **Modal รายละเอียด = อ่านอย่างเดียว:** ข้อมูลตามข้อ 2 · ปุ่ม **Close** อย่างเดียว (Submission fee ยังมี View request + Close)
3. ตารางปรับระยะห่างคอลัมน์ให้พอดีการ์ด (จอ 1280 px ขึ้นไปไม่ล้น)

### ปรับ 21/12 17:12 (แทน 17:08 ข้อ 1) · สรุปสุดท้าย
**ที่มา:** ผู้ใช้ 17:12 · "กด row ได้ไปแล้วก็ดู detail ได้ จะทำ action ก็กดตรง col action เอาจบ"
1. **กดแถว (ส่วนใดก็ได้นอกปุ่ม) = เปิด modal รายละเอียด** ทุกแถวทุกประเภท (cursor แบบมือ + hover) · Submission fee เปิด modal ของมัน (Ref no, สลิป, Reject reason, View request)
2. **คอลัมน์ Action = ปุ่มทำงานอย่างเดียว** (Upload proof of payment · Waive (Maker) · View receipt) · **ไม่มีปุ่ม View** · กดปุ่มไม่เปิด detail
3. Modal รายละเอียด: อ่านอย่างเดียว · Close

### ปรับ 21/12 17:34
**ที่มา:** ผู้ใช้ 17:34 · "view receipt เปลี่ยนเป็น icon download แล้วก็ receipt ตัวหนังสือเท่านั้น"
- ปุ่มแถวที่จ่ายแล้วใน My Invoices & Receipts: **ไอคอน download + "Receipt"** (LO: ໃບຮັບເງິນ) แทน "View receipt" · กดแล้วเปิด modal ใบเสร็จเหมือนเดิม

---

## DEC-396 · Modal Waive penalty (Maker) หน้าตาเดียวกับ modal อื่น (ปรับ 21/12 17:40)

**ที่มา:** ผู้ใช้ 21/12 17:40 · ส่งภาพ modal Waive penalty (ป้าย Proposal, กล่องสรุปสีเทา, ปุ่ม Confirm สีแดง) · "แก้ modal ให้เหมือนเพื่อนหน่อย"

### FE (Maker · ปุ่ม Waive ในแถว Penalty ของ My Invoices & Receipts)
1. รูปแบบเดียวกับ Request certificate / Upload proof of payment / Submission fee:
   - หัว **Waive penalty** (ไม่มีป้าย Proposal) + คำอธิบาย "The full amount of this penalty is waived. The request goes to the Checker, then the Approver."
   - ตารางข้อมูล: Enterprise · Invoice · Tranche · Tier · Amount
   - **Reason \*** (บังคับ)
   - ปุ่ม **Close / Submit** (Submit สีหลัก แทน Confirm สีแดง · Close แทน Cancel)
2. กด Submit โดยไม่ใส่เหตุผล = ข้อความ "Enter the reason" ใต้ช่อง (เดิมปุ่มถูกปิดไว้) · ใส่แล้ว = ส่งคำขอ Waive ให้ Checker เหมือนเดิม
3. ข้อความ "Full amount is waived" / "Proposal: reason required…" / ขั้นตอน รวมเป็นคำอธิบายบรรทัดเดียวใต้หัว

---

## DEC-397 · ปุ่ม Receipt ดาวน์โหลดเลย (ปรับ 21/12 17:44)

**ที่มา:** ผู้ใช้ 21/12 17:44 · "download receipt ให้มันโหลดได้เลยไม่ต้องเปิด modal"

### FE (Owner และ Maker · My Invoices & Receipts)
1. ปุ่ม **Receipt** (ไอคอน download) ในแถวที่จ่ายแล้ว = **ดาวน์โหลดไฟล์ใบเสร็จ (PDF) ทันที** ไม่เปิด modal · ชื่อไฟล์ `receipt-{เลขใบเสร็จ}.pdf` · toast "Receipt downloaded"
2. ดูรายละเอียดใบแจ้งหนี้ยังกดแถวได้ (DEC-395)

### BE
1. API ดาวน์โหลดใบเสร็จ (PDF) ตามเลขใบแจ้งหนี้ / ใบเสร็จ · `Content-Disposition: attachment; filename=receipt-{no}.pdf` · ตรวจสิทธิ์ (Owner ของวิสาหกิจ / Maker)

---

## DEC-398 · Modal Submission fee ไม่มีช่อง Note (ปรับ 21/12 21:04)

**ที่มา:** ผู้ใช้ 21/12 21:04 · "modal submission fee ตัด note/ໝາຍເຫດ ออกให้หน่อยสิ"

### FE
1. Modal แนบสลิป Submission fee (ตอนส่งคำขอ และตอนส่งคำขอใหม่หลังถูก Reject): **ตัดช่อง Note / ໝາຍເຫດ ออก** · เหลือ Enterprise · Submission fee (+ Reject reason / by / at ถ้าเคยถูก Reject) · Upload payment slip · Close / Submit
2. Checker · Approve fee: สลิป Submission fee จึงไม่มีแถว Uploader note (ค่าธรรมเนียมใบยืนยันยังมีตามเดิม)

### BE
1. API ส่งสลิป Submission fee: ไม่มี field note

---

## DEC-399 · Checker · Approve fee: ข้อมูลใน modal ตรวจสลิปเหมือนกันทั้งสองประเภท (ปรับ 22/12 10:17)

**ที่มา:** ผู้ใช้ 22/12 10:17 · ส่งภาพ modal Certificate fee slip เทียบ Submission fee slip · "ข้อมูลให้มันเหมือนกับ cert เลย แต่เอา Request No. เข้ามา แต่ตัว cert จะไม่มีนะ แล้วก็เอา Type ออกไปเลย เพราะหัวข้อมันบอกข้อมูลอยู่แล้ว แล้วก็เอา Enterprise ขึ้นก่อนนะ"

### FE (Checker · แท็บ Approve fee · modal ตรวจสลิป)
1. **ตัดแถว Type** ออก (หัว modal บอกประเภทอยู่แล้ว: Certificate fee slip / Submission fee slip)
2. **แถวชุดเดียวกันทั้งสองประเภท** (ปรับ 10:21): **Enterprise** (ชื่อ + เลข) → **Request no.** → Invoice no. → Tranche → Amount (LAK) → Issued → Due → Uploaded by → Uploaded at → Uploader note → (Reject reason / Approved / Rejected by · at ถ้าตรวจแล้ว)
3. ไม่มีข้อมูล = `-`: Certificate fee → Request no. `-` (เป็นใบแจ้งหนี้ ไม่ได้มาจากคำขอใน workflow) · Submission fee → Uploader note `-` (ไม่มีช่อง Note ตาม DEC-398)
4. mockup: สลิป Submission fee ตัวอย่างมี Tranche และ Uploaded by เป็นรหัสผู้ใช้ เหมือน Certificate fee

---

## DEC-400 · Additional documents: ชื่อช่องอัปโหลดด้านใน (ปรับ 22/12 14:58)

**ที่มา:** ผู้ใช้ 22/12 14:58 · "Additional documents ตัวอัปโหลดไฟล์ข้างในให้เปลี่ยนชื่อเป็น documents แล้วก็มีวงเล็บ (optional)"

### FE
1. ชื่อช่องอัปโหลดในการ์ด Additional documents: **Documents (optional)** (LO: **ເອກະສານ (ບໍ່ບັງຄັບ)**) · เดิม "Additional documents" ซ้ำกับหัวการ์ด
2. หัวการ์ดยังเป็น Additional documents · อย่างอื่นไม่เปลี่ยน

---

## DEC-401 · Additional documents อยู่เหนือ My Invoices & Receipts (ปรับ 22/12 14:59 · ยกเลิก DEC-393)

**ที่มา:** ผู้ใช้ 22/12 14:59 · "Additional documents มันควรอยู่บน My Invoices & Receipts สิ ของ maker"

### FE
1. หน้าวิสาหกิจของ Maker: Capital & History → **Additional documents** → **My Invoices & Receipts** (กลับเป็นลำดับเดิมของ DEC-381/382)
2. Checker / Approver: Additional documents ใต้ Capital & History เหมือนเดิม

---

## DEC-402 · My Invoices & Receipts: ผลการตรวจหลักฐานค่าปรับใน modal รายละเอียด (ปรับ 23/12 17:40)

**ที่มา:** ผู้ใช้ 23/12 17:40 · "ตัว proof ใน My receipt & invoice ตอนกดดู modal แล้วมันโดน reject มันเหมือนไม่มีเหตุผลใน modal … Proof result ก็ได้นะ ต้องมี proof by ไหมนะ?"

### FE (Owner และ Maker · กดแถว Penalty ที่เคยส่งหลักฐาน)
1. ต่อจากแถว Status เพิ่มส่วนหลักฐานการชำระ:
   - **Payment slip** (ลิงก์เปิดไฟล์)
   - **Uploaded by** = ผู้ส่งหลักฐาน (Owner / Maker · ชื่อผู้ใช้ถ้ามี) · **Uploaded at**
   - **Proof result** = ป้าย Pending review / Approved / Rejected
   - ถ้า Rejected: **Reject reason** · **Rejected by** (รหัสเจ้าหน้าที่) · **Rejected at**
2. ใช้ชื่อแถวชุดเดียวกับ modal Submission fee (Payment slip / Uploaded at / Reject reason / Rejected by / Rejected at)
3. **ควรมี Uploaded by:** ค่าปรับแนบหลักฐานได้ทั้ง Owner และ Maker (ที่เคาน์เตอร์) จึงต้องบอกว่าใครส่ง
4. mockup: สถานะใบแจ้งหนี้ของหลักฐานที่ถูก Reject = Pending Payment (เหมือนตอน Checker กด Reject จริง) · เดิมข้อมูลตัวอย่างค้างเป็น Proof sent

### BE
1. API รายละเอียดใบแจ้งหนี้ (ค่าปรับ): ส่งหลักฐานล่าสุด (ไฟล์, ผู้ส่ง + role, เวลา, ผลตรวจ, เหตุผล, ผู้ตรวจ, เวลาตรวจ)

### ปรับ 23/12 18:32 · ทำตามเว็บจริง (แทนข้อ 1 – 3 ข้างบน)
**ที่มา:** ผู้ใช้ 18:32 ส่งภาพ modal Invoice ของเว็บจริง (กรณี Waive ถูก Reject และหลักฐานถูก Reject) · "แก้เป็นแบบนี้นะ"

แถวใน modal รายละเอียดค่าปรับ: Invoice · Type · Item · Tranche · Tier · Amount · Issued · Deadline · Status · (ตามกรณี) · Close

| แถว | แสดงเมื่อ | ค่า |
|---|---|---|
| **Status** | ทุกครั้ง | ยังไม่จ่าย + หลักฐานล่าสุดหรือคำขอ Waive ถูก Reject = ป้าย **Rejected** (แดง) · กรณีอื่นตามสถานะใบแจ้งหนี้ |
| **Proof reason** | หลักฐานล่าสุดถูก Reject | เหตุผลที่ Checker ใส่ |
| **Waive by** | มีคำขอ Waive | `{ชื่อ Maker} {วันเวลา}` + บรรทัด `Reason: {เหตุผลที่ขอ}` |
| **Waive result** | มีคำขอ Waive | Rejected: `Rejected by {ชื่อ} {วันเวลา}` + `Reason: {เหตุผล}` · Approved: `Approved by {ชื่อ} {วันเวลา}` · Checker ผ่านแล้วรอ Approver: `Checked by {ชื่อ} {วันเวลา}` · ยังไม่มีผล: `Pending review` |

- ตัดแถว Payment slip / Uploaded by / Uploaded at / Proof result / Rejected by / Rejected at ของรอบ 17:40 ออก

---

## DEC-404 · Request certificate: ค่าธรรมเนียมใบยืนยันขึ้นใน My Invoices & Receipts ทันที (ปรับ 24/12 13:34)

**ที่มา:** ผู้ใช้ 24/12 13:34 · "เคสที่ request cert ตอนขอ cert ให้เข้าไปอยู่ใน list ของ My Invoices & Receipts หน่อยได้ไหม แล้ว Status เป็น Pending กับเคส Paid เมื่อ checker approve ให้แล้ว" (และยกเลิกการเปลี่ยนชื่อแถว Invoice → Reference / Tier → Late period ของ 24/12 11:08 กลับเป็นเดิม)

### FE (Owner และ Maker · การ์ด My Invoices & Receipts)
1. กด Request certificate แล้วส่งสลิป → ใบแจ้งหนี้ค่าธรรมเนียมใบยืนยัน**ขึ้นในรายการทันที** (เดิมขึ้นเฉพาะตอนจ่ายแล้ว · แทน DEC-377 ข้อที่ซ่อนไว้)
   - Type: **Request certificate** (LO: ຂໍໃບຢັ້ງຢືນ · ปรับ 13:49, เดิม Certificate) · ป้ายสีเทา (13:55) · Item: **Certificate issuance fee** (LO: ຄ່າອອກໃບຢັ້ງຢືນ) · Amount · **Deadline = วันออก + 30 วัน** (ตาม API: item CERTIFICATE_FEE, deadline)
2. Status (ตาม API `status` / `proofStatus`):
   - Checker ยังไม่ตรวจ = **Pending Payment** (ส้ม · LO: ລໍຊຳລະ) · API: status PENDING, proofStatus PAYMENT_PENDING (Proof sent · pending check)
   - Checker Approve = **Paid** (เขียว) + ปุ่ม Receipt (ดาวน์โหลดใบเสร็จ)
   - Checker Reject = **Rejected** (แดง) · ส่งสลิปใหม่ผ่านปุ่ม Request certificate เหมือนเดิม
3. Pending / Rejected ไม่มีปุ่มในคอลัมน์ Action · กดแถวดูรายละเอียดได้ (Status เดียวกัน)

### BE
1. API My Invoices: คืนใบแจ้งหนี้ค่าธรรมเนียมใบยืนยันตั้งแต่ส่งสลิป พร้อมสถานะสลิป (PENDING / APPROVED / REJECTED)

---

## DEC-405 · ปุ่ม Request certificate ถูกปิดระหว่างรอ Checker (ปรับ 24/12 14:11)

**ที่มา:** ผู้ใช้ 24/12 14:11 · "ตอน pending เราจะ disabled ปุ่ม request cert ไปเลยได้ไหม แล้วให้มันไปดูจาก list ข้างล่างแทน"

### FE (Owner · หัวการ์ด Capital Details)
1. ส่งสลิปค่าธรรมเนียมใบยืนยันแล้ว และ Checker ยังไม่ตรวจ → ปุ่ม **Request certificate ถูกปิด (disabled)**
   - hover: "Your certificate fee slip is waiting for the Checker. See its status in My Invoices & Receipts."
   - ดูสถานะที่แถว Request certificate ใน My Invoices & Receipts (Pending Payment)
2. Checker Approve → ปุ่มกดได้อีกครั้ง (เปิดใบยืนยัน) · Checker Reject → ปุ่มกดได้ เพื่อส่งสลิปใหม่
3. **ตัด modal "Capital certificate · รอ Checker" ออกทั้งหมด** (14:24) · ส่งสลิปแล้ว modal แนบสลิปปิด + toast "Payment slip sent · Waiting for the Checker. See the status in My Invoices & Receipts." · ไม่เปิด modal รอ (เดิม DEC-377 เปิดต่อทันที) · ดูสถานะที่แถว Request certificate ใน My Invoices & Receipts
4. ปุ่มยังถูกปิดเหมือนเดิมเมื่อค้างชำระ / มีค่าปรับค้าง (ข้อความ hover เดิม)

---

## DEC-406 · Request certificate ถูก Reject: เหตุผลอยู่ใน My Invoices · modal ไม่มีแบนเนอร์ (ปรับ 24/12 14:29)

**ที่มา:** ผู้ใช้ 24/12 14:29 · "ถ้า request cert โดน reject ให้มันใส่เหตุผลใน reason ด้วยนะ ส่วน modal Capital certificate ไม่ต้องมีแล้ว banner reject"

### FE
1. **My Invoices & Receipts · modal รายละเอียด** ของแถว Request certificate ที่ถูก Reject: ต่อจาก Status (Rejected) เพิ่มแถว **Proof reason** = เหตุผลที่ Checker ใส่ (ชื่อแถวเดียวกับค่าปรับ DEC-402)
2. **Modal Capital certificate (แนบสลิปใหม่หลังถูก Reject):** ตัดแบนเนอร์แดง (Payment slip … was rejected · Reason · ขั้นต่อไป) ออก · เหลือ Enterprise · Covered tranches · Fully paid capital · Certificate issuance fee · Upload payment slip · Note · Close / Request certificate


# DEC-377 และ requirement หน้าบ้าน / หลังบ้าน (17/12/2026)

ยึด mockup + DEC ล่าสุด · Screen id เปิดใน mockup ได้ด้วย `#<id>@en`

## ตารางตัดสินใจ

| DEC | เรื่อง | สรุป |
|---|---|---|
| DEC-377 | ใบยืนยันทุน (Capital certificate): จ่ายค่าธรรมเนียมด้วย**สลิป** แทน QR | Request certificate → อัปโหลดสลิป + Note → รอ Checker อนุมัติ → Checker อนุมัติ → Request certificate เปิด modal ใบยืนยัน → Download แล้วปิด modal · **1 คำขอ = 1 ดาวน์โหลด** ครั้งต่อไปเริ่มอัปโหลดใหม่ · **ไม่มีกรอบเวลา 15 นาทีแล้ว** · Checker มีแท็บ **Certificate fee slips** ต่อจาก Penalty proofs · แทน DEC-290 ส่วน QR / 15 นาที (ปุ่มและเงื่อนไขปิดปุ่มคงเดิม) |

## FE (หน้าบ้าน)

### Owner · Capital Details › ปุ่ม Request certificate
- ปุ่ม ตำแหน่ง และเงื่อนไขปิดปุ่ม (เกินกำหนด / มีค่าปรับค้าง) เหมือนเดิม (DEC-290)
- กดปุ่ม → เปิด modal ตามสถานะคำขอล่าสุดของวิสาหกิจ:

| สถานะคำขอ | Modal |
|---|---|
| ไม่มีคำขอ / ดาวน์โหลดไปแล้ว | **Upload payment slip** |
| รอ Checker (PENDING) | **รอ Checker อนุมัติ** |
| Checker อนุมัติ (APPROVED) ยังไม่ดาวน์โหลด | **Capital certificate** (ดาวน์โหลด) |
| Checker ปฏิเสธ (REJECTED) | **Upload payment slip** + เหตุผลสีแดงด้านบน |

#### Modal Upload payment slip (หน้าตาตามหน้าจอจริง 17/12)

| No | Field | Object type | M/O | รายละเอียด |
|---|---|---|---|---|
| 1 | หัว **Capital certificate** + ปุ่ม ✕ มุมขวาบน | Label / Icon button | – | ✕ = ปิด modal ไม่บันทึก |
| 2 | บรรทัดนำ | Text | – | `Pay the one-time certificate issuance fee to download this certificate.` / LO `ຊຳລະຄ່າທຳນຽມອອກໃບຢັ້ງຢືນຄັ້ງດຽວ ເພື່ອດາວໂຫຼດໃບຢັ້ງຢືນນີ້.` |
| 3 | แบนเนอร์ถูกปฏิเสธ | Alert (แบนเนอร์แดงของระบบ) | – | เฉพาะเมื่อสลิปก่อนหน้าถูกปฏิเสธ: `Payment slip {INV} was rejected on {วันเวลา}` · `Reason: {เหตุผล}` · `Upload a new slip to request the certificate again.` |
| 4 | แถวสรุป (แบบ label / value มีเส้นคั่น ไม่มีกล่องพื้นเทา) | Read-only | – | Enterprise · **Covered tranches** (17/12: ทุนที่ชำระครบ บรรทัดละทุน ชื่อเหมือนการ์ด Capital tranches เช่น `Tranche 1 - Registered capital`) · Fully paid capital (`{จำนวน} LAK`) · Coverage (`The certificate covers only capital fully paid so far`) · **Certificate issuance fee** `100,000 LAK` |
| 5 | Upload payment slip | File upload (drop zone) | M | label เหนือช่อง · ช่องลากวางแสดงตลอด · แนบแล้วมีบรรทัด `{ชื่อไฟล์} · {ขนาด}` + ✕ สีแดง (เอาออก) ใต้ช่อง |
| 6 | Note | Textarea | O | label / placeholder **Note** (ໝາຍເຫດ) |
| 7 | Request certificate | Button (primary) | – | ไม่มีสลิป → ข้อความแดงใต้ช่อง `Upload the payment slip` / `ກະລຸນາອັບໂຫຼດສະລິບການຊຳລະ` · มีสลิป → ส่ง + toast `Payment slip sent` / `Waiting for the Checker to approve` แล้วเปลี่ยนเป็น modal รอ Checker อนุมัติทันที |
| 8 | Back | Button (ghost) | – | ปิด modal ไม่บันทึก |

- การ์ด **My Invoices** เปลี่ยนชื่อเป็น **My Invoices & Receipts** (LO: ໃບແຈ້ງໜີ້ ແລະ ໃບຮັບເງິນຂອງຂ້ອຍ) (17/12)
- **My Invoices แสดงแถวค่าธรรมเนียมใบยืนยันเฉพาะเมื่อ Checker อนุมัติแล้ว (Paid + View receipt)** · คอลัมน์ Deadline ของแถวนี้ = `-` · ระหว่างรอ / ถูกปฏิเสธ ไม่มีแถวใน My Invoices (17/12)
- ถูกปฏิเสธ: อัปโหลดใหม่จากปุ่ม Request certificate (ใช้ใบแจ้งหนี้เดิม)

#### Modal รอ Checker อนุมัติ
- หัว Capital certificate · ข้อความ `Your payment slip is waiting for the Checker to approve. The certificate can be downloaded once it is approved.`
- แถว Invoice no. · Uploaded at · ปุ่ม Close

#### Modal Capital certificate (หลังอนุมัติ)
- หัว Capital certificate · แถว Enterprise (ชื่อตามภาษาที่เลือก) · **Covered tranches** (17/12) · Fully paid capital · Coverage ("The certificate covers only capital fully paid so far") · **ไม่มีข้อความ 15 นาที**
- ปุ่ม Close · **Download** → ดาวน์โหลดไฟล์, toast `Certificate downloaded`, **ปิด modal** และจบคำขอนี้ (กดครั้งต่อไป = อัปโหลดสลิปใหม่)

### กรณีเพิ่มทุน (17/12)
- ทุนแรก completed + ทุนที่ 2 (เพิ่มทุน) ยังไม่ครบ: หัว Capital Details มี **Declare capital payment online** (แจ้งชำระทุนที่ 2) และ **Request certificate** · ขอได้ = ใบเดิมที่ครอบคลุมเฉพาะทุนที่ชำระครบ (Fully paid capital = ทุนแรก)
- ทุนที่ 2 completed (อนุมัติ + ลงนามแล้ว): ไม่มีปุ่ม Declare · Request certificate = ใบที่ 2 ครอบคลุมทั้ง 2 ทุน (Fully paid capital = ทุนรวม)
- ทุนที่ 2 ที่แจ้งแล้วแต่ยังไม่อนุมัติ / ลงนาม ยังไม่นับใน Fully paid capital
- ทุนเกินกำหนด / ค่าปรับค้าง: ปุ่ม Declare และ Request certificate ใช้ไม่ได้ทั้งคู่ (DEC-290)

| เคส | Screen |
|---|---|
| ทุนแรกครบ ทุนที่ 2 ยังไม่ชำระ (2 ปุ่ม) | `owner-cert-incr-t1` |
| ขอใบยืนยันระหว่างนั้น (Fully paid 180,000,000) | `owner-cert-incr-t1-upload`, `owner-cert-incr-t1-modal` |
| ทุนที่ 2 ครบแล้ว (ปุ่ม Request certificate อย่างเดียว) | `owner-cert-incr-t2-done` |
| ขอใบที่ 2 (Fully paid 480,000,000) | `owner-cert-incr-t2-upload`, `owner-cert-incr-t2-modal` |

### Checker · Verification Workspace › แท็บ Certificate fee slips
- แท็บต่อจาก **Penalty proofs**: To verify · Penalty proofs · **Certificate fee slips** · Waive requests · Forwarded - pending approval · ตัวเลข = รายการ Pending · นับรวมใน badge เมนู workspace
- การ์ด **Certificate fee slips** (LO: ສະລິບຄ່າທຳນຽມໃບຢັ້ງຢືນ) · ชิป **Pending | Done** · pager 10 แถว (เหมือน Penalty proofs)
- คอลัมน์: **Enterprise** (ชื่อ + เลขทะเบียน) | **Invoice no.** | **Amount (LAK)** | **Uploaded at** | **Status** (Pending / Approved / Rejected)
- ว่าง: `No slips in this list`
- คลิกแถว = modal **Certificate fee slip INV-…** + ป้ายสถานะ: ไฟล์สลิป + แถวข้อมูล (ปรับตามหน้าจอจริง 17/12):

| แถว | ค่า |
|---|---|
| Enterprise | ชื่อ + เลขทะเบียน (บรรทัดล่าง) |
| Invoice no. | เลขใบแจ้งหนี้ค่าธรรมเนียม |
| Tranche | ส่วนทุนล่าสุดที่ชำระครบ (ที่ใบยืนยันครอบคลุม) เช่น `Tranche 1 - Registered capital` |
| Amount (LAK) | `100,000 LAK` |
| Issued | วันที่ออกใบแจ้งหนี้ (วันที่อัปโหลดสลิป) |
| Due | `-` (ค่าธรรมเนียมใบยืนยันไม่มีกำหนดชำระ, 17/12) |
| Uploaded by | ผู้อัปโหลด (user id) |
| Uploaded at | วันเวลาที่อัปโหลด |
| Uploader note | Note ของ Owner หรือ `-` |
| (Rejected) Reject reason | เหตุผลที่ปฏิเสธ |
| (Approved) Approved by / Approved at | Checker ที่อนุมัติ / วันเวลา |
| (Rejected) Rejected by / Rejected at | Checker ที่ปฏิเสธ / วันเวลา |

ไม่มีแถว History แล้ว (17/12) · Pending ไม่มีแถว Approved / Rejected
  - Pending: ช่อง `Reason (required to reject)` + **Approve** · **Reject** (danger) · **Close**
  - Reject ไม่มีเหตุผล → `Enter the reason before rejecting` ไม่ส่ง
  - Approve → ใบแจ้งหนี้ PAID + ใบเสร็จ + เลขใบยืนยัน + แถว History (Certificate requested) · toast `Slip approved - the Owner can download the certificate`
  - Reject → toast `Slip rejected - the Owner can upload again`
- Super Admin (Checker workspace ดูอย่างเดียว): เห็นแท็บ ไม่มีปุ่ม Approve / Reject

### กรณี Checker ปฏิเสธ (Reject)
| ฝั่ง | เห็นอะไร | Screen |
|---|---|---|
| Checker | กด Reject ไม่ใส่เหตุผล = `Enter the reason before rejecting` ไม่ส่ง | `checker-cert-slip-reject-err` |
| Checker | ใส่เหตุผลแล้วกด Reject → toast `Slip rejected - the Owner can upload again` · รายการย้ายไปแท็บ Done | `checker-cert-slip-reject-reason` |
| Checker | แท็บ Done: ป้าย Rejected + แถว **Reject reason**, **Rejected by**, **Rejected at** · ไม่มีปุ่มตัดสิน | `checker-cert-slip-rejected` |
| Owner | My Invoices: **ไม่มีแถว**ค่าธรรมเนียม (ขึ้นเมื่ออนุมัติแล้วเท่านั้น) | – |
| Owner | กด Request certificate = modal อัปโหลดสลิป มี**แบนเนอร์แดงแบบเดียวกับคำขอที่ถูกปฏิเสธ**: `Payment slip {INV} was rejected on {วันเวลา}` · `Reason: {เหตุผล}` · `Upload a new slip to request the certificate again.` · ส่งใหม่ใช้ใบแจ้งหนี้เดิม → modal รอ Checker | `owner-cert-rejected` |

ข้อความ LO: ສະລິບການຊຳລະ {INV} ຖືກປະຕິເສດ ວັນທີ {วันเวลา} · ເຫດຜົນ: · ອັບໂຫຼດສະລິບໃໝ່ເພື່ອຂໍໃບຢັ້ງຢືນອີກຄັ້ງ. · แถว Checker: ເຫດຜົນທີ່ປະຕິເສດ

Screen: `owner-cert-upload`, `owner-cert-upload-file`, `owner-cert-waiting`, `owner-cert-modal`, `owner-cert-rejected`, `checker-cert-slips`, `checker-cert-slip-review`, `checker-cert-slips-done`, `checker-cert-slip-reject-err`, `checker-cert-slip-reject-reason`, `checker-cert-slip-rejected` · ตัดออก: `owner-cert-qr`, `owner-cert-rejected-inv`

## BE (หลังบ้าน)
1. API ขอใบยืนยัน: รับสลิป (ไฟล์) + note → สร้างใบแจ้งหนี้ค่าธรรมเนียมใบยืนยัน (หรือใช้ใบเดิมที่ถูกปฏิเสธ) สถานะ PROOF_SENT + record สลิป `{ status: PENDING, file, note, uploadedAt, uploadedBy }`
2. API สถานะคำขอล่าสุดของวิสาหกิจ: none / PENDING / APPROVED (ยังไม่ดาวน์โหลด) / REJECTED + reason
3. API ดาวน์โหลดใบยืนยัน: อนุญาตเมื่อคำขอ APPROVED และยังไม่ดาวน์โหลด · ดาวน์โหลดแล้วปิดคำขอ (1 คำขอ = 1 ไฟล์) · **ไม่มีเงื่อนไข 15 นาที**
4. Checker: list สลิป (Pending / Done) field: enterprise (ชื่อ, เลขทะเบียน), invoiceNo, amount, uploadedAt, status + pagination · detail: tranche, issuedDate, uploadedBy, uploadedAt, note, decidedBy, decidedAt, rejectReason (ไม่มี dueDate) · approve (→ ใบแจ้งหนี้ PAID, ออกใบเสร็จ, เลขใบยืนยัน, history) · reject (reason บังคับ → ใบแจ้งหนี้กลับเป็นค้างชำระ)
5. ยกเลิก flow QR ค่าธรรมเนียมใบยืนยันผ่าน APB

## ❓ คำถามเปิด
| No | ประเด็น | ถามใคร | สถานะ |
|---|---|---|:-:|
| 1 | modal อัปโหลดสลิปควรแสดงยอดค่าธรรมเนียม (100,000 LAK) / เลขใบแจ้งหนี้ให้ Owner เห็นก่อนโอนไหม (รูปที่ได้ไม่มี mockup จึงไม่ใส่) | BA / Design | ⏳ |
| 2 | Checker ต้องกด Review จอง 15 นาทีก่อน Approve / Reject เหมือน Penalty proofs ไหม (mockup ไม่มีขั้นจอง) | BA | ⏳ |
| 3 | Checker Reject สลิปได้ไหม | ผู้ใช้ 17/12 | ✅ ได้ (มีเคสใน mockup) |
| 4 | Maker (walk-in) ขอใบยืนยันแทน Owner ได้ไหม | BA | ⏳ |
| 5 | Note บังคับไหม (mockup ไม่บังคับ) | BA | ⏳ |
| 6 | ใบยืนยันใบที่ 2 (หลังเพิ่มทุนครบ) ได้เลขใหม่ไหม (mockup: CERT-…-T1 → CERT-…-T2) | BE | ⏳ |
| 7 | ระหว่างทุนที่ 2 ยังไม่ครบ ขอใบเดิมซ้ำ (จ่ายค่าธรรมเนียมอีกครั้ง) ได้ไหม (mockup: ได้) | BA | ⏳ |

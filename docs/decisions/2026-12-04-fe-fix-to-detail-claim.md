# RCMS · ย้ายปุ่ม Fix / Review ออกจากตารางไปไว้ในหน้า detail (claim) · รายการหน้าที่ FE ต้องปรับ

> 📅 จัดทำ 04/12/2026 · ครอบคลุมการเปลี่ยนแปลงตั้งแต่ **25/11/2026** ถึงปัจจุบัน
> 🧪 ตรวจกับ mockup `mpcndr/rcms-demo` main `dacff97` (merge PR #25 แล้ว) · เปิดจอด้วย `…/index.html#<screen-id>@en` หรือปุ่ม **เลือกเคส**
> 📚 DEC อ้างอิง: DEC-306 – 311 (25/11), DEC-332, 335 – 337 (01/12), DEC-354 – 357 (03/12)
> ข้อ 4 = ตัดปุ่ม Fix ออกจากหน้าวิสาหกิจ (ตัดสินใจ 04/12)

---

## 1. Pattern ที่ใช้ทุกหน้า (claim 15 นาที)

```
ตาราง/คิว (ไม่มีปุ่มในแถว) ─ คลิกแถว ─▶ หน้า detail แบบดูอย่างเดียว
   └─ claim bar (ส่วนแรกของเนื้อหา): ข้อความซ้าย + ปุ่มข้อความขวา (Edit / Review)
        └─ กดปุ่ม ─▶ modal ยืนยัน "Start …?" ─ Start ─▶ จองงาน 15 นาที ─▶ หน้าเดิมทำงานได้
                                              └ Cancel ─▶ อยู่หน้าดูอย่างเดียวต่อ
```

กติกาที่ใช้ร่วมกัน

| # | กติกา | DEC |
|---|---|---|
| 1 | ตารางคิว**ไม่มีคอลัมน์ Action** และไม่มีปุ่ม Fix / Review ในแถว คลิกส่วนไหนของแถวก็ได้ | DEC-335, 336 |
| 2 | ปุ่มทำงานอยู่ใน **claim bar** ของหน้า detail ใช้ component เดียวกันทุกหน้า: แถบเต็มความกว้าง, ข้อความสั้นซ้าย, ปุ่มแบบข้อความ (ไม่มีไอคอน) ขวา, วางเป็นส่วนแรกใต้หัวหน้า | DEC-335, 336 |
| 3 | กดปุ่มแล้วขึ้น **modal ยืนยันก่อนจอง** · Start = จอง 15 นาที (BE claim มี timeout, คนอื่นใน role เดียวกันไม่เห็นงานในคิว) · Cancel = อยู่หน้าดูอย่างเดียว | DEC-306 – 309 |
| 4 | ชื่อการ์ดของตารางไม่มีตัวเลขนับต่อท้าย (ใช้ตัวเลขบนแท็บแทน) | DEC-308, 335 |
| 5 | คนที่ทำขั้นก่อนหน้าของคำขอเดียวกัน (เช่น ยื่นในฐานะ Maker) **ไม่เห็น claim bar** เมื่อเปิดในฐานะ Checker / Approver | DEC-323 |
| 6 | Super Admin เห็น workspace ทุก role แบบดูอย่างเดียว: **ไม่มี claim bar ไม่มีปุ่ม** | DEC-310, 311 |
| 7 | งานที่ถูกจองอยู่หายจากคิวของคนอื่น และกลับมาเมื่อส่ง / ยกเลิก / หมดเวลา | DEC-306 – 309 |

---

## 2. รายการหน้า (สิ่งที่ FE ต้องทำ)

### 2.1 Maker · Counter Workspace → หน้า View คำขอ (DEC-332, 335 · 01/12)

| | ก่อน 25/11 | ปัจจุบัน |
|---|---|---|
| หน้ารายการ | แท็บ Drafts / Returned for correction / Pending result / Due-Overdue · แถวมีปุ่ม **Fix** | **ตารางเดียว "Submitted requests"** (ไม่มีแท็บ, ไม่รวม draft) คอลัมน์ Enterprise, TIN, Status, Reason, Submitted by, Date · ตัวกรอง Enterprise / TIN / Status · **ไม่มี Action / Fix** |
| คลิกแถว | เปิดหน้าวิสาหกิจ | เปิด **หน้า View คำขอ** แบบดูอย่างเดียว |
| claim bar | ไม่มี | ถ้าแก้ได้: "This request was returned. Edit it to resubmit." หรือ "An asset was returned by the valuation firm. Edit it to resubmit." + ปุ่ม **Edit** · ถ้าแก้ไม่ได้ = ไม่มีแถบ |
| modal | ไม่มี | **Start editing this request?** · "{item} will be reserved for you for 15 minutes. Other Makers will not see it in their lists until you submit, cancel or the time runs out." · ปุ่ม Start editing / Cancel |
| หลัง Start | - | คำขอถูกตีกลับ = ฟอร์มแก้ทั้งคำขอ · asset ถูกบริษัทประเมินตีกลับ = ฟอร์มแก้เฉพาะ asset ที่ถูกตีกลับ |
| Draft | อยู่ในแท็บ Drafts | ย้ายไปหน้าวิสาหกิจ → Capital & History → แท็บ Capital (แถว Draft) → หน้า Draft view (Edit draft / Delete draft) · ไม่มี claim |

Screen: `maker-dash-ret`, `maker-tx-returned`, `maker-claim-modal`, `maker-draft-view`

### 2.2 Checker · Verification Workspace → หน้าตรวจคำขอ (DEC-308 → 336, 337 · 25/11 → 01/12)

| | ปัจจุบัน |
|---|---|
| หน้ารายการ (To verify) | คอลัมน์ Capital no., Enterprise, TIN, Capital type, Amount, Submitted, Submit by · **ไม่มี Action / Review** · **ไม่มีตัวกรอง Submit by** |
| คลิกแถว | หน้าตรวจแบบดูอย่างเดียว |
| claim bar | "This request is waiting for verification." + **Review** |
| modal | **Start reviewing this request?** · "… Other Checkers will not see it …" · Start reviewing / Cancel |
| หลัง Start | หน้าเดิมมีปุ่มตัดสิน (Approve / Return / Reject) |

Screen: `checker-dash-queue`, `checker-task-readonly` ⚠️, `checker-task-claim-modal` ⚠️ (สอง state นี้ใน mockup เปิดผิดหน้า ใช้หน้าตาของ Approver ข้อ 2.4 เป็นแบบ)

### 2.3 Checker · Penalty proofs → modal (DEC-336, 337 · 01/12)

| | ปัจจุบัน |
|---|---|
| หน้ารายการ | แท็บ Pending / Done · คอลัมน์ Enterprise, Invoice no., Tranche, Amount, Uploaded by, Uploaded at, Status · **ไม่มี Action** |
| คลิกแถว | **modal** หลักฐานแบบดูอย่างเดียว (ไม่ใช่หน้าเต็ม) มีปุ่ม Review / Close |
| modal ยืนยัน | **Start reviewing this proof?** · "Proof of {item} will be reserved …" |
| หลัง Start | modal เดิมมี Approve (ใบค่าปรับ PAID + ออกใบเสร็จ) / Reject (ต้องมีเหตุผล) · **ไม่มีขั้น Approver แล้ว** |

Screen: `checker-pen-proofs`, `checker-pen-proof-review`, `checker-pen-proof-claim`, `checker-pen-proof-decide`

### 2.4 Approver · Approval Workspace → หน้าตรวจ (DEC-309 → 336 · 25/11 → 01/12)

| | ปัจจุบัน |
|---|---|
| หน้ารายการ | แท็บ Pending approval / Pending reject (และ Waive requests ข้อ 2.5) · **ไม่มี Action / Review** |
| คลิกแถว | หน้าตรวจแบบดูอย่างเดียว |
| claim bar | Pending approval: "This request is waiting for approval." · Pending reject: "The Checker asked to reject this request." · ทั้งคู่ปุ่ม **Review** |
| claim bar (Split / bundle) | "These requests are waiting for approval." + **Review** (หน้า Approver bundle ของงวด) |
| modal | **Start reviewing this request?** · "… Other Approvers will not see it …" |

Screen: `approver-dash-queue`, `approver-task-view-only`, `approver-claim-modal`, `approver-queue-bundled`

### 2.5 Checker / Approver · Waive requests → modal (DEC-354, 355 · 03/12)

| | ปัจจุบัน |
|---|---|
| หน้ารายการ | แท็บ Waive requests หน้าตาเหมือน Pending reject · คอลัมน์ Invoice no., Enterprise, TIN, Tier, Amount, Requested by, Submitted · **ไม่มี Action** |
| คลิกแถว | **modal** คำขอ waive แบบดูอย่างเดียว (Review / Close) แบบเดียวกับ Penalty proofs |
| modal ยืนยัน | Start reviewing (จอง 15 นาที) |
| หลัง Start | ช่องเหตุผล + Approve / Reject / Close (Reject ต้องมีเหตุผล) |

Screen: `checker-waive-queue`, `approver-waive-queue`, `approver-waive-reject-modal`

### 2.6 การ์ด Penalties ในหน้าวิสาหกิจ (DEC-357 · 03/12, ยืนยันซ้ำ 04/12)

| Role | ปัจจุบัน |
|---|---|
| Checker / Approver | **ไม่มีคอลัมน์ Action ไม่มีปุ่ม** · คลิกแถว = modal ข้อมูลใบค่าปรับ (Waive result) ปุ่ม Close อย่างเดียว |
| Maker | ยังมีปุ่ม **Waive** / **Upload proof of payment** ในแถว (ซ่อนเมื่อมีคำขอ waive ค้างอยู่) · ไม่มี claim |

Screen: `maker-detail-waive`, `maker-detail-waive-pending`, `approver-detail-waive`

### 2.7 ข้อยกเว้น · Valuation firm (DEC-307 · 25/11)

| | ปัจจุบัน |
|---|---|
| หน้ารายการ (My Valuation Jobs) | **ยังมีคอลัมน์ Action + ปุ่ม Appraise ในแถว** (ไม่ย้ายไปหน้า detail) |
| คลิกแถว | หน้างานแบบดูอย่างเดียว **ไม่มี claim bar** |
| กด Appraise | modal **Start appraising this job?** → จอง 15 นาที → หน้าประเมิน |

Screen: `valfirm-list`, `valfirm-job-view`, `valfirm-claim-modal`

### 2.8 Super Admin (DEC-310, 311 · 25/11)

Workspace ของ Maker / Checker / Approver / Valuation Job แบบดูอย่างเดียว: ตารางเหมือน role นั้น, คลิกแถวเปิดหน้า detail เดียวกัน (งานประเมิน = หน้าเต็ม ไม่ใช่ modal) แต่ **ไม่มี claim bar ไม่มีปุ่ม**

Screen: `mx-viewer-maker`, `mx-viewer-checker`, `mx-viewer-approver`, `mx-viewer-valqueue`, `mx-viewer-valjob`

---

## 3. Checklist ให้ FE

| # | งาน | หน้า |
|---|---|---|
| 1 | ลบคอลัมน์ Action / ปุ่ม Fix / Review ออกจากตารางคิว | Maker workspace, Checker To verify, Checker Penalty proofs, Approver Pending approval / Pending reject, Waive requests (Checker / Approver) |
| 2 | ทำให้คลิกทั้งแถวเปิดหน้า detail (หรือ modal) แบบดูอย่างเดียว | ทุกหน้าข้อ 1 |
| 3 | Component claim bar ตัวเดียว ใช้ซ้ำ (ข้อความ + ปุ่ม) | หน้า View (Maker), หน้าตรวจ (Checker), หน้าตรวจ + bundle (Approver) |
| 4 | Modal ยืนยัน claim 4 แบบ: Start editing (Maker), Start reviewing request (Checker / Approver), Start reviewing proof (Penalty proofs), Start reviewing waive · ข้อความระบุ role ของคนที่จะไม่เห็น | ตามข้อ 2.1 – 2.5 |
| 5 | เรียก BE claim (timeout 15 นาที) ตอน Start · ปลด claim ตอน Cancel ในหน้าทำงาน / ส่ง / หมดเวลา | ทุกหน้า |
| 6 | ซ่อน claim bar ถ้า: Super Admin, คนที่ทำขั้นก่อนหน้า (DEC-323), คำขอที่ไม่อยู่ในสถานะที่ role นี้ทำได้ | ทุกหน้า |
| 7 | ลบตัวกรอง Submit by (Checker) · ลบตัวเลขต่อท้ายชื่อการ์ด | Checker To verify, ทุกตารางคิว |
| 8 | การ์ด Penalties: ซ่อนคอลัมน์ Action สำหรับ Checker / Approver | หน้าวิสาหกิจ |
| 9 | **ไม่ต้องเปลี่ยน** Valuation firm (Appraise อยู่ในตารางตามเดิม) | My Valuation Jobs |
| 10 | **ตัดปุ่ม Fix บนแบนเนอร์หน้าวิสาหกิจ** (คำขอถูกตีกลับ / asset ถูกบริษัทประเมินตีกลับ) เหลือ View returned item | หน้าวิสาหกิจ (ข้อ 4) |

---

## 4. หน้าวิสาหกิจ: ตัดปุ่ม Fix ออก (ตัดสินใจ 04/12 23:52)

**ปัญหาเดิม:** แบนเนอร์บนหน้าวิสาหกิจของ Maker (เข้าได้จาก Search Enterprises และเป็นหน้าเดียวกับที่ FE เปิดจาก Maker workspace) มีปุ่ม **Fix** ที่เข้าฟอร์มแก้ทันที **ไม่ผ่าน modal จอง 15 นาที** ทำให้ Maker 2 คนแก้คำขอเดียวกันพร้อมกันได้ ปุ่มนี้มีมาตั้งแต่ 23/11 (DEC-251 / 252) ก่อนมีระบบจอง และไม่ได้ถูกแก้ตอนย้ายปุ่มไปหน้า detail (DEC-335)

**ตัดสินใจ:** ตัด Fix ออก ให้การแก้คำขอทำได้ที่เดียว คือหน้า Payment request ผ่าน claim bar

| แบนเนอร์ (หน้าวิสาหกิจ) | ก่อน | ตอนนี้ |
|---|---|---|
| คำขอถูกตีกลับ | **Fix** + View returned item (เลื่อนไปที่แถวในแท็บ Capital) | **View returned item** อย่างเดียว → **เปิดหน้า Payment request ของคำขอนั้นทันที** (ไม่เลื่อนไปที่แถวแล้ว) · ลิงก์ย้อนกลับ = หน้าวิสาหกิจ |
| Asset ถูกบริษัทประเมินตีกลับ | **Fix** | **View returned item** → เปิดหน้า Payment request ของคำขอนั้นตรงๆ |

หน้า Payment request (เปิดจาก Maker workspace หรือจากหน้าวิสาหกิจ ได้หน้าเดียวกัน หน้าตาเดียวกัน): claim bar "This request was returned. Edit it to resubmit." + **Edit** → modal "Start editing this request?" → จอง → ฟอร์มแก้

**FE:** ไม่ต้องแยกการแสดงผลตามเมนูที่เข้ามา หน้าวิสาหกิจและหน้า Payment request แสดงแบบเดียวทุกทาง · ปุ่ม Edit โชว์ตามข้อมูลของคำขอ (แก้ได้ + ไม่มีคนอื่นจอง) ไม่ใช่ตาม path
**BE:** ปฏิเสธการแก้ / ส่งคำขอจากคนที่ไม่ได้จองอยู่ (กันอีกชั้นถ้า FE หลุด)

Screen: `maker-detail-returned` → View returned item → `maker-tx-returned`

### 4.1 อัปเดต 08/12 (DEC-368): ทุก role เห็นปุ่ม View returned item

- เดิมปุ่มขึ้นเฉพาะ Owner / Maker และแบนเนอร์ asset ถูกตีกลับขึ้นเฉพาะ Maker
- ตอนนี้ทุก role ที่เปิดหน้าวิสาหกิจ (Owner, Maker, Checker, Approver, Super Admin) เห็นแบนเนอร์และปุ่ม **View returned item** เหมือนกัน ไม่มี Fix ที่ role ไหนเลย
- กดแล้ว **เปิดหน้า Payment request** ของคำขอนั้น (ไม่เลื่อนหน้าลงไปที่แถว)
- ปุ่ม Edit บนหน้า Payment request ขึ้นตามสิทธิ์เดิม (Owner / Maker ผู้ยื่น) ส่วน Checker / Approver / Super Admin ดูได้อย่างเดียว
- หัวแบนเนอร์ asset ถูกตีกลับ: Owner / Maker = "An asset was returned by the valuation firm - edit the returned asset and resubmit" ส่วน role อื่น = "An asset was returned by the valuation firm" (ไม่มีคำสั่งให้แก้)

Screen: `checker-detail-returned`, `approver-detail-returned`, `mx-viewer-detail-returned`, `checker-detail-asset-returned`

## 5. ⚠️ ข้อสังเกตอื่นใน mockup

| # | เรื่อง | รายละเอียด |
|---|---|---|
| 1 | State `checker-task-readonly` / `checker-task-claim-modal` | เปิดแล้วขึ้นหน้าอื่น (บั๊กของ mockup) ใช้หน้าตา Approver (ข้อ 2.4) เป็นแบบไปก่อน |
| 2 | หน้า Payment request ที่เปิดจาก Maker workspace | เมนูซ้ายไฮไลต์ Search Enterprises แทน Maker workspace (ใน FE ให้ไฮไลต์ตามเมนูที่เปิดมา) |

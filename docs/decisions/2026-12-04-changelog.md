# RCMS mockup · สรุปการเปลี่ยนแปลง 04/12/2026

> **ที่มา:** repo `mpcndr/rcms-demo` · PR #23, #24, #25 (ยังไม่ merge ณ 04/12 15:45) · รายละเอียด spec อยู่ใน `2026-12-04-DEC-358-361-and-fe-requirements.md`
> **วิธีเปิดจอ:** ปุ่ม **เลือกเคส** ด้านบน → กลุ่มสีเขียว "flow ใหม่ 04/12" หรือ `…/index.html#<screen-id>@en`
> ต่อจาก `rcms-changelog-2026-11-25-to-12-02.md` (02/12) และ decision 03/12 (DEC-344 – 357)

---

## 1. สรุป DEC วันนี้

| DEC | เรื่อง | PR | Screen |
|---|---|---|---|
| DEC-358 | Reports: ตัวเลือกช่วงเดือน (สูงสุด 3 เดือน, ไม่มี *) | merged (#20 – 22) | `mx-viewer-reports` |
| DEC-359 | Reports: ไม่มี hint ใต้ตัวกรอง, Province มีไอคอน (i) | merged | `mx-viewer-reports` |
| DEC-360 | ISIC บรรทัดเดียว + "View all (n)" | merged | `maker-detail-pending` |
| DEC-361 | Waive result (คนที่ทำ action ล่าสุด + เหตุผล reject บรรทัดล่าง) แทน History | merged | `maker-detail-waive-rejected`, `approver-detail-waive` |
| DEC-362 | Login ไม่มีลิงก์ Verify enterprise status และตัวเลขสถิติ 3 ตัว | #24 (รวมใน #25) | `login-cred` |
| DEC-363 | Valuation firm ของ Asset เป็น dropdown | #25 | `owner-declare-docs` |
| DEC-364 | การ์ด History ของคำขอ (ดูข้อ 2) | #25 | `owner-tx-history`, `owner-tx-multi-items`, `owner-tx`, `checker-task-multi-appraised` |
| DEC-365 | Modal Capital certificate หน้าตาเหมือน modal e-Receipt, มีปุ่ม Close, ไม่มี Preview | #25 | `owner-cert-modal` |
| DEC-366 | ปุ่ม Print ใน Capital & History เปลี่ยนเป็น "Document Tracking / ໃບຕິດຕາມເອກະສານ" | #25 | `owner-mycap-completed` |

อื่นๆ: Open question 9 ("·" ในหัว modal) → ให้ FE ตัดสินเอง (#23)

เอกสารเพิ่ม 04/12 17:30: `2026-12-04-fe-fix-to-detail-claim.md` รายการหน้าที่ย้ายปุ่ม Fix / Review จากตารางไปหน้า detail (claim) ตั้งแต่ 25/11 ให้ FE implement · 23:52 ตัดปุ่ม Fix บนแบนเนอร์หน้าวิสาหกิจ (Maker) เหลือ View returned item ให้แก้ผ่าน Edit + การจองในหน้า Payment request ที่เดียว · View returned item เปิดหน้า Payment request ทันที (เดิมเลื่อนไปที่แถวใน Capital & History)

---

## 2. การ์ด History ของคำขอ (DEC-364) · ลำดับการเปลี่ยนวันนี้

| เวลา | เปลี่ยนอะไร |
|---|---|
| เช้า | เปิดตลอด ไม่มี dropdown พับ / ขยายแถว · ตาราง Date, Activity, Status, By, Note + pager เหมือนแท็บ History ของ Capital & History |
| เช้า | Activity มีบรรทัดรายการทุนที่เปลี่ยน 1 บรรทัดต่อ 1 รายการ |
| 11:56 | Approver ตัดสินทั้งคำขอ: บรรทัดเดียว `Request status: เดิม → ใหม่` ไม่มีบรรทัดรายการ |
| 12:01 | ตัด `[tag]` หน้าบรรทัด · รายการที่ถูกตัดออก = `ค่าเดิม → -` |
| 12:12 | Owner / Maker: เพิ่ม = `Amount Add → ค่าใหม่`, ตัดออก = `Amount ค่าเดิม → Remove` · Checker / Appraisal: แสดงแค่สถานะ ไม่มีคำว่า Status |
| 12:14 | ปุ่ม "เลือกเคส" มีกลุ่ม flow ใหม่ 04/12 |
| 12:23 | Activity = ขั้นตอนอย่างเดียว · **เหตุผล / คอมเมนต์ไปอยู่ช่อง Note และทุก role เห็น (รวม Owner)** · ชื่อรายการมีเลขเสมอ (Land #1) · ไม่มี Approved amount |
| 12:46 – 13:35 | เปลี่ยนประเภทรายการ = Remove + Add · Checker return / reject = บรรทัดระดับคำขอ · แก้แล้วส่งใหม่ = `Request status: Returned → Pending Review` (การแก้ที่ไม่ใช่ Amount ไม่แสดงรายละเอียด เพราะหลังบ้านไม่เก็บ) |
| 13:50 | ส่งครั้งแรก = `Request status: - → Pending Review` + `Amount Add → …` (ตาม log จริงที่ status oldData = null) · Checker approve = ระดับคำขอ |
| 14:25 | **Activity = `activity.name`, Status = `status.name` จาก log จริง** (FULL_PAYMENT, RESUBMIT_WORKFLOW_CAPITAL, CHECKER_RETURN, CHECKER_APPROVE / SUBMITTED, RETURNED, VERIFIED) |
| 14:38 | รายการเกิน 4 บรรทัด แสดง 3 บรรทัด + Show more (n) / Show less |
| 14:53 | Responsive แบบตารางอื่น (เลื่อนซ้าย-ขวาในการ์ด) · ส่งให้บริษัทประเมิน / ผลประเมิน = **แถวละ asset** |

**กฎสุดท้ายของบรรทัดรายการ**

| ใครทำ | แสดง |
|---|---|
| Owner / Maker (submit, resubmit) | `Request status: … → …` + `{รายการ}: Amount {เดิม} → {ใหม่}` / `Add → {ใหม่}` / `{เดิม} → Remove` |
| Checker / Approver (approve, return, reject) | `Request status: … → …` บรรทัดเดียว · เหตุผลอยู่ใน Note |
| System (assign) / บริษัทประเมิน | แถวละ asset: `{รายการ}: {สถานะเดิม} → {สถานะใหม่}` · มี `Request status` ด้วยถ้าเป็นชิ้นสุดท้าย |

---

## 3. เรื่องที่ยังเปิดอยู่

| # | เรื่อง | ถามใคร |
|---|---|---|
| 1 | ตัดคอลัมน์ Status ของ History หรือไม่ (ซ้ำกับชื่อ activity และบรรทัด Request status) | ทีม / Design |
| 2 | สถานะมีสองชุด: log `status.code` (SUBMITTED, VERIFIED) กับ diff (PENDING_APPROVE, APPROVED) บรรทัด Request status ใช้ชุดไหน + ตาราง code → ชื่อ EN / LO ครบ (เช่น PENDING_APPRAISER, APPRISED_COMPLETE) | Backend |
| 3 | log ตอน assign บริษัทประเมินมีไหม ถ้ามี ขอ activity code / ชื่อ · ถ้าไม่มี ตัดแถวออก | Backend |
| 4 | item diff ไม่มีประเภท asset: FE map จาก id กับรายการในคำขอ หรือหลังบ้านส่ง asset_type + category มาทุกบรรทัด | Backend |
| 5 | activity code ที่ยังไม่เห็น: ยื่นแบบแบ่งจ่าย / Custom, ผลประเมิน, บริษัทประเมินตีกลับ asset, Checker reject, Approver approve / return / reject | Backend |
| 6 | เพิ่ม action "Appraisal return" (บริษัทประเมินตีกลับ asset) ใน History หรือไม่ | ทีม |
| 7 | ปุ่ม Document Tracking ควรมีตั้งแต่ตอนยื่น (Submitted) หรือเฉพาะแถวที่สำเร็จ | ทีม |
| 8 | ชื่อแถว "Coverage / ຂອບເຂດ" ใน modal Capital certificate | ทีม |

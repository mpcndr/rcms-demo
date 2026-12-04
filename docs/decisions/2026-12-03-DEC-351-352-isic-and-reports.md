# DEC-351 – DEC-352: ISIC ในการ์ดเจ้าหน้าที่ และหน้า Reports 5 ประเภท

> 📅 วันที่: 03/12/2026
> 📌 ต่อจาก: DEC-350 · แทนที่บางส่วนของ DEC-349 (ISIC) และ DEC-101 / DEC-265 (รายงานเดิม 1 แบบ)
> 🖼️ ดีไซน์: Design canvas "RCMS /statistics – สถิติการจดทะเบียน" artboards **EnterpriseDetail**, **EnterpriseDetailMany**, **Reports**
> 🧪 Mockup: state `checker-detail-waive` (ISIC 15 รายการ, หน้าต่าง View all), `checker-rep`, `checker-rep-2` … `checker-rep-5`

---

## DEC-351: ISIC กลับมาในการ์ด Enterprise Registration Details (เจ้าหน้าที่ / Owner)

**ที่มา:** backend ตกลงส่ง ISIC มาเป็น array (ต่อรองให้ส่ง code แยกแล้ว) จึงนำกลับมาแสดง **เฉพาะหน้าภายใน** (หน้าสาธารณะยังไม่มี ISIC ตาม DEC-349 และ Capital account ยังตัดออกเหมือนเดิม)

| หัวข้อ | การตัดสินใจ |
|---|---|
| ตำแหน่ง | คอลัมน์ **Registration** แถวสุดท้าย ต่อจาก Registered capital · ทั้งการ์ดเต็ม (`regDetailCard`) และการ์ดย่อตอนขยาย (`entBrief`) |
| ข้อมูล | `registration.isic[] = { code, nameLo, nameEn }` · ลำดับตาม API · FE **ไม่แยก code ออกจากชื่อเอง** · ชื่อแสดงตามภาษา ถ้าไม่มีใช้อีกภาษาแทน · array ว่าง = "-" |
| แต่ละรายการ | ชิปรหัส (พื้น #EEF0FA ตัวอักษร #283579 ตัวเลข mono) + ชื่อกิจกรรม |
| ในการ์ด (แก้ 04/12) | **บรรทัดเดียว** ไม่ให้สูงกว่าแถวอื่นในการ์ด: รายการแรก (ชิปรหัส + ชื่อ ตัดด้วย … hover เห็นชื่อเต็ม) |
| มากกว่า 1 รายการ | ต่อท้ายบรรทัดด้วย **"View all (n)"** (ไอคอน external) กดแล้วเปิดหน้าต่าง · ไม่มี Show more / Show less ในการ์ดแล้ว |
| หน้าต่าง View all | หัว "ISIC" + ชื่อวิสาหกิจ · ตาราง **Code \| Business activity** (หัวตารางติดด้านบนเวลาเลื่อน) · ท้ายหน้าต่าง **"Total n" ชิดซ้าย** (แสดงครั้งเดียว) + ปุ่ม **Close** ชิดขวา · **ไม่มีปุ่ม ×** · **ไม่มีช่องค้นหา** · คลิกพื้นหลังเพื่อปิดได้ · กว้างสูงสุด 680px |

---

## DEC-352: หน้า Reports มี 5 ประเภทรายงาน

แทนรายงานติดตามการชำระทุนแบบเดียวเดิม ผู้ใช้เลือกที่ช่อง **Report type** แล้วตัวกรองแถวแรกเปลี่ยนตามประเภท

### ตัวกรอง

| # | Report type | ตัวกรองแถวแรก (ต่อจาก Report type) | ค่าเริ่มต้น / กฎ |
|:-:|---|---|---|
| 1 | Monthly capital tracking: paid | **Registration date** (ช่วงเดือน) | เดือนนี้ → เดือนนี้ · ช่วงไม่เกิน 3 เดือน · เดือนอนาคตเลือกไม่ได้ |
| 2 | Monthly capital tracking: overdue | **Registered date** (Before 09/09/2025 / On or after 09/09/2025) + **Start date - End date** | ค่าเริ่มต้น On or after · Before: วันสิ้นสุดไม่เกิน 08/09/2025 · On or after: วันเริ่มไม่ก่อน 09/09/2025 และช่วงไม่เกิน 90 วัน · ไม่แสดงข้อความ hint |
| 3 | Penalty invoice report | **Registration date** (เลือกเดือน) | เหมือนรายงาน 1 |
| 4 | Task and process performance (6-monthly) | **Submit date** (เลือกเดือน) + **Task status** (All / In progress / Completed) | เดือนปัจจุบัน · Task status = All |
| 5 | Enterprise and capital structure | **Enterprise type** (All + 6 ประเภท) + **Enterprise status** (All, Active, Suspended, Under liquidation, Deactivated, Merged) + **Start date - End date** | ทั้งหมด = All · ช่วงวันที่ว่าง = แสดงทั้งหมด (ค่า Enterprise type / status มาจาก eBRS) · **ไม่มี hint ใต้ช่อง (04/12)** |

- **ช่องเลือกเดือน (แก้ 04/12):** เป็น **ช่วงเดือน** แสดงแบบ `2026-12 → 2026-12` + ไอคอนปฏิทิน · ค่าเริ่มต้น เดือนนี้ → เดือนนี้ · แผงเลือก: ‹ ปี › + ตาราง 12 เดือน กดครั้งแรก = เดือนเริ่ม ครั้งที่สอง = เดือนสิ้นสุด (ช่วงไม่เกิน 3 เดือน · เดือนอนาคตเลือกไม่ได้) · ท้ายแผง "Up to 3 months" / "This month" · **ไม่มี * และไม่มี Clear** เพราะมีค่าเสมอ (ล้างไม่ได้) · ใช้กับรายงาน 1, 3 (Registration date) และ 4 (Submit date)
- **แถวที่ 2 (พื้นที่):** Province (ล็อกตามพื้นที่ของผู้ใช้) · District (All my districts …) · Village (All villages …) · ปุ่ม Clear + Search ชิดขวา · แสดงเฉพาะเขตที่ผู้ใช้รับผิดชอบ: ไม่มีข้อความใต้แถว แต่มี **ไอคอน i ข้าง label Province** hover แล้วขึ้น "Only the areas you are responsible for" (04/12) · ไม่มีเส้นประคั่น
- **Clear** = คืนค่าเริ่มต้นของประเภทที่เลือกอยู่ · เปลี่ยน Report type = ตัวกรองกลับเป็นค่าเริ่มต้นของประเภทนั้น

### ผลลัพธ์

- การ์ดผลลัพธ์: ชื่อรายงาน (ตาม Report type) + ปุ่ม **Export** (ไม่ระบุชนิดไฟล์) ชิดขวา · ตารางเต็มความกว้างการ์ด เลื่อนแนวนอนได้
- หัวตารางหลายชั้นตาม column spec ของทีม (03/12) ดูใน mockup / canvas:
  - **1:** No. · Registration date · Capital increase notice date · Enterprise name · Enterprise code, TIN · Registered capital (Cash: Total / Domestic / Foreign · In-kind · Labour · Total) · Capital submission date · Submitted by (Owner / Maker) · Capital completed date (document signed) · Approved by (Approver)
  - **2:** No. · Enterprise code, TIN · Enterprise name (Lao) · Enterprise name (English) · Registered capital (Total / Cash / In-kind / Labour) · Head office location (Province / District / Village) · Established date
  - **3:** เหมือน 2 + Penalty (Penalty period 1 · Payment status · Penalty period 2 · Payment status)
  - **4:** No. · Enterprise code, TIN · ชื่อ Lao / English · Head office location · Capital declaration (Cash / In-kind / Labour / Total) · Notified date (ຈທວ) · Asset valuation confirmed · Checker approved · Approver confirmed · Signed date · Report issued date · Total duration (days)
  - **5:** No. · Registration date · Capital increase notice date · Enterprise code, TIN · ชื่อ Lao / English · Enterprise type · Enterprise status · Capital payment status · Head office location · Registered capital (Cash: Total / Domestic / Foreign · In-kind · Labour · Total)
- Export ใน mockup แสดง toast อย่างเดียว ไม่สร้างไฟล์

### ❓ ยังค้าง

| No | ประเด็น | ถามใคร | สถานะ |
|:-:|---|---|:-:|
| 1 | "ຈທວ" ในรายงาน 4 หมายถึงหน่วยงานใด / label อังกฤษที่ถูกต้อง | BA | ⏳ |
| 2 | Total duration (days) นับจากวันไหนถึงวันไหน (วันทำการ หรือวันปฏิทิน) | BA | ⏳ |
| 3 | ข้อความภาษาลาวของตัวกรองและหัวตาราง 4 / 5 (บางส่วนเป็นคำแปลชั่วคราว) | ทีม LO | ⏳ |
| 4 | ชนิดไฟล์ Export (Excel / PDF) | BA | ⏳ |

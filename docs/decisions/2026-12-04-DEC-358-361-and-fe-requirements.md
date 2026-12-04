# RCMS · Decisions 04/12/2026 (DEC-358 – DEC-366) และ requirement ที่หน้าบ้านต้อง implement

> 📅 วันที่: 04/12/2026
> 📌 ต่อจาก: DEC-357 (03/12, ดู `claude/2026-12-03-decisions-DEC-344-357-full.md` ใน Project RCMS) · เลข DEC-355 – 361 เป็นเลขเสนอ ถ้า decision log ของทีมใช้เลขอื่นให้เปลี่ยนตาม
> 🧪 Mockup: `mpcndr/rcms-demo` main (merge ถึง PR #21) · Design canvas "RCMS /statistics – สถิติการจดทะเบียน" (artboards Reports, EnterpriseDetail, EnterpriseDetailMany)
> 🎯 ส่วนที่ 1 = สิ่งที่ตัดสินวันนี้ · ส่วนที่ 2 = requirement หน้าบ้าน **ฉบับสถานะล่าสุด** ของทุกเรื่องที่เปลี่ยนวันที่ 03 – 04/12 (dev อ่านส่วนนี้ส่วนเดียวพอ ไม่ต้องไล่ DEC ทีละข้อ)

---

## ส่วนที่ 1 · Decisions 04/12/2026

| DEC | เรื่อง | การตัดสินใจ | เหตุผล | แทนที่ |
|---|---|---|---|---|
| **DEC-358** | Reports: ตัวเลือกเดือนเป็นช่วงเดือน | รายงาน 1, 3 (**Registration date**) และ 4 (**Submit date**) ใช้ช่อง **ช่วงเดือน** แสดง `2026-12 → 2026-12` + ไอคอนปฏิทิน (antd `RangePicker picker="month"`) · ค่าเริ่มต้น เดือนนี้ → เดือนนี้ · ช่วงไม่เกิน 3 เดือน · เดือนอนาคตเลือกไม่ได้ · **ไม่มี `*`** และล้างค่าไม่ได้ (มีค่าเสมอ) | อ่านง่ายกว่าชิปหลายเดือน และตรงกับ pattern ของ antd | DEC-352 (ชิปเลือกได้ 3 เดือน + Clear ในแผง) |
| **DEC-359** | Reports: ไม่มี hint ใต้ตัวกรอง | ตัด "Only the areas you are responsible for", "From eBRS", "Leave empty to show all" ออก · ข้อความเรื่องพื้นที่ย้ายเป็น **ไอคอน i ข้าง label Province** hover / focus แล้วขึ้น tooltip "Only the areas you are responsible for" | หน้าจอสะอาดขึ้น ข้อความเรื่องสิทธิ์พื้นที่ยังหาเจอได้ | DEC-352 (hint ใต้ช่อง) |
| **DEC-360** | ISIC บรรทัดเดียวในการ์ด | การ์ด Enterprise Registration Details (เจ้าหน้าที่ / Owner) แสดง ISIC **บรรทัดเดียว** = รายการแรก (ชิปรหัส + ชื่อตัดด้วย … hover เห็นชื่อเต็ม) + ท้ายบรรทัด **"View all (n)"** เมื่อมีมากกว่า 1 รายการ → เปิดหน้าต่างเดิม · ไม่มี Show more / Show less ในการ์ด | แถว ISIC ต้องสูงไม่เกินแถวอื่นในการ์ด | DEC-351 (แสดง 2 รายการ + Show more / View all เกิน 6) |
| **DEC-361** | Waive result แทน History | ใน modal รีวิวคำขอ waive และ modal ดูข้อมูลใบค่าปรับ แสดงแถว **Waive result** = **ใครทำ action ล่าสุด** (ชื่อ, role, วันเวลา) ไม่มีข้อความเสริม · ถูก Reject = บรรทัดถัดไป "Reason: …" · ยังไม่มีใครทำ = **ไม่มีแถวนี้** · **Owner ไม่เห็นคำขอ waive** เห็นแค่สถานะใบ (ยืนยัน) | หลังบ้านไม่ต้องมี table ประวัติ (ใช้ field checker / approver ใน record เดิม) · คนรีวิวต้องรู้แค่ว่าใครตัดสินล่าสุด | DEC-356 (History ใน modal รีวิว) · DEC-357 (ผล Waived เฉพาะ Approver) |
| **DEC-362** | หน้า Login ไม่มีลิงก์ตรวจสถานะและตัวเลขสรุป | แผงซ้ายของหน้า Login เหลือโลโก้ ชื่อระบบ และข้อความ MOIC / APB · ตัดลิงก์ **"◎ Verify enterprise status"** และตัวเลข 3 ช่อง (**Registered enterprises**, **Trillion LAK registered capital**, **Business processes**) | หน้า Login ใช้สำหรับเข้าสู่ระบบเท่านั้น · การตรวจสถานะวิสาหกิจทำที่หน้าสาธารณะอยู่แล้ว | – |
| **DEC-363** | Valuation firm ของ Asset เป็น dropdown | ในรายการทุนประเภท Asset ช่อง **Valuation firm** เป็น **dropdown** (MOIC (Checker) / In-network / Out-of-network) แทน radio 3 ตัว · เลือก In-network = ช่อง Valuation firm name เป็น dropdown บริษัทในเครือข่าย · Out-of-network = ช่องพิมพ์ชื่อ · MOIC = ข้อความ hint เดิม | ตัวเลือกในฟอร์มหน้าตาเดียวกันทั้งหมด และประหยัดที่ | DEC-089 (radio) |
| **DEC-364** | History ของคำขอไม่พับ | การ์ด **History** ในหน้าคำขอ (Owner / Maker / Checker / Approver / viewer) **เปิดตลอด ไม่มี dropdown พับ และไม่มีการขยายแถว** · ใช้ตารางแบบเดียวกับแท็บ History ของ Capital & History: **Date \| Activity \| Status \| By \| Note** + pager · ใหม่สุดอยู่บน · Activity = ขั้นตอนของ action อย่างเดียว เหตุผล / คอมเมนต์อยู่ใน Note และทุก role เห็น Note (รวม Owner) | ให้ประวัติของคำขอหน้าตาเหมือนประวัติของวิสาหกิจ | DEC-299 (การ์ดพับได้ + กดแถวดูรายการที่เปลี่ยน) |
| **DEC-365** | Modal ใบรับรองทุน (Capital certificate) หน้าตาเดียวกับ modal ใบรับเงินอิเล็กทรอนิกส์ | หัวข้อ + บรรทัดใต้หัว "Download is available for 15 minutes after payment." · แถว label / value: Enterprise, Fully paid capital (LAK), Coverage (The certificate covers only capital fully paid so far) · ปุ่ม Close / Download (เดิมไม่มี Close · ตัดปุ่ม Preview ออก) | ให้เหมือน modal อื่นในระบบ / ปุ่มตรงกับเอกสารจริง | - |
| **DEC-366** | ปุ่ม Print ใน Capital & History เปลี่ยนชื่อตามเอกสาร | ปุ่มในคอลัมน์ Action ของแถวที่ดำเนินการสำเร็จ เปลี่ยนจาก "Print / ພິມ" เป็น **"Document Tracking / ໃບຕິດຕາມເອກະສານ"** (ไอคอนเครื่องพิมพ์เดิม) ไฟล์ที่ได้คือใบติดตามเอกสาร (เลขที่ติดตามคำร้อง, วันที่ยื่น, ผู้ยื่น, ข้อมูลบริการ, สถานที่รับผล) | ให้เหมือน modal อื่นในระบบ / ปุ่มตรงกับเอกสารจริง | - |

**ยืนยันซ้ำวันนี้ (ไม่ใช่ decision ใหม่):** การ์ด Penalties ของ Checker / Approver **ไม่มีคอลัมน์ Action และไม่มีปุ่ม** (DEC-357)

---

## ส่วนที่ 2 · Requirement หน้าบ้าน (สถานะล่าสุด)

> ข้อความบนหน้าจอใช้ภาษาตามที่เลือก (EN / ລາວ) · ข้อความ LO บางส่วนเป็นคำแปลชั่วคราว (ดู Open questions) · ห้ามใช้ตัวคั่น "·" ในข้อความที่ออกแบบใหม่ (DEC-346)

### 2.1 Penalty waive: Maker ขอ → Checker → Approver (DEC-354 – 357, 361)

#### Flow

```mermaid
flowchart TD
    A["ใบค่าปรับ Pending Payment"] -->|"Maker กด Waive + เหตุผล"| B["Waive requested (รอ Checker)"]
    B -->|"Checker Approve"| C["Waive checked (รอ Approver)"]
    B -->|"Checker Reject + เหตุผล"| R["กลับไปที่ Maker · ใบยัง Pending Payment"]
    C -->|"Approver Approve"| W["WAIVED"]
    C -->|"Approver Reject + เหตุผล"| R
    R -->|"Maker กด Waive ใหม่ หรือ Upload proof of payment"| A
```

#### Data (API)

```
waiveRequest (1 record ต่อใบค่าปรับ · ขอใหม่ = เขียนทับ record เดิม)
  invoiceId, status: REQUESTED | CHECKED | APPROVED | REJECTED
  requestedBy { name }, requestedAt, reason
  checker   { name, at, decision: APPROVE | REJECT, reason }   // reason เฉพาะ REJECT
  approver  { name, at, decision: APPROVE | REJECT, reason }
  rejectedRole: CHECKER | APPROVER                             // เฉพาะ REJECTED
```

- ไม่มี field ไฟล์แนบ · สถานะใบค่าปรับยังเป็น `PENDING` ระหว่าง REQUESTED / CHECKED / REJECTED · เป็น `WAIVED` เมื่อ Approver อนุมัติ
- ระหว่างรอ ใบยังนับเป็นค่าปรับค้าง (ปุ่มแจ้งชำระทุน / Request certificate ยังล็อกตามกฎเดิม)

#### ป้ายสถานะในการ์ด Penalties (Maker / Checker / Approver)

| สถานะ | ป้าย | สี |
|---|---|---|
| ใบ PENDING ไม่มีคำขอ / คำขอถูก Reject | Pending Payment | ส้ม (เดิม) |
| REQUESTED | **Waive requested** | ส้ม |
| CHECKED | **Waive checked** | น้ำเงิน |
| APPROVED | Waived | เทา (เดิม) |

Owner เห็นแค่ Pending Payment / Waived (ไม่เห็นป้าย Waive requested / Waive checked ไม่เห็นคำขอและชื่อเจ้าหน้าที่)

#### Maker · การ์ด Penalties (หน้ารายละเอียดวิสาหกิจ)

| No | Field | Object Type | Description / Action / Validation |
|----|-------|:-----------:|-----------------------------------|
| 1 | แถวใบค่าปรับ | Table row | ป้ายสถานะอย่างเดียว ไม่มีบรรทัดเหตุผล · **กดแถว (นอกปุ่ม) = modal Penalty invoice** (2.1.5) |
| 2 | Waive | Button (ghost, ไอคอน %) | แสดงในแถว Pending Payment ที่ไม่มีคำขอค้าง · ชื่อปุ่ม **Waive** (EN) / ຍົກເວັ້ນ (LO) · กด = modal Waive penalty |
| 3 | Upload proof of payment | Button | flow เดิม (ไม่เปลี่ยน) · ซ่อนระหว่างมีคำขอค้าง (REQUESTED / CHECKED) |

**Modal Waive penalty (Maker)** = modal เดิมของ Checker

| No | Field | Object Type | M/O | Description / Action / Validation |
|----|-------|:-----------:|:---:|-----------------------------------|
| 1 | หัว "Waive penalty" + ป้าย **Proposal** | Label | — | tooltip ป้าย: "Proposal: reason required, full waive only — awaiting confirmation" |
| 2 | สรุปใบ | Read-only | — | Invoice, Tranche, Tier, Amount (LAK) + "Full amount is waived" |
| 3 | Reason | Textarea | M | placeholder "Why is this penalty waived?" |
| 4 | บรรทัดเส้นทาง | Text | — | "The request goes to the Checker, then the Approver." |
| 5 | Confirm | Button (danger) | — | **disabled จนกว่า Reason มีตัวอักษร** · กด = ส่งคำขอ → toast สำเร็จ "Waive request sent" / "Waiting for the Checker" · แถวเปลี่ยนเป็น Waive requested ไม่มีปุ่ม |
| 6 | Cancel | Button | — | ปิด ไม่บันทึก |

- ไม่มีแนบเอกสาร · waive เต็มจำนวนเท่านั้น · 1 คำขอ = 1 ใบ · ค่าธรรมเนียม APB waive ไม่ได้ (ข้อความ "System fees (APB) cannot be waived — only penalties." คงไว้ใต้การ์ด)

#### Checker / Approver · แท็บ Waive requests (ใน Verification / Approval Workspace)

- แท็บต่อจาก Penalty proofs (Checker) / Pending reject (Approver) · ชื่อ "Waive requests" + จำนวนที่รอ · นับรวมใน badge เมนู workspace
- **ใช้ list card แบบเดียวกับ Pending reject:** ช่องค้นหา Invoice no. / Enterprise / TIN + Search / Clear · ตาราง + pager · ไม่มีชิป Pending / Done
- แสดง **เฉพาะคำขอที่รอ role นั้น**: Checker = REQUESTED · Approver = CHECKED · เรียงเก่าก่อน
- คอลัมน์: Invoice no. · Enterprise · TIN · Tier · Amount (ชิดขวา) · Requested by · Submitted (วันที่)
- ว่าง: "No waive requests in this list"
- **กดแถว = modal รีวิว** (ไม่มีหน้าเต็ม)

**Modal รีวิวคำขอ (เหมือน Penalty payment proofs, DEC-336)**

1. **อ่านอย่างเดียว**: หัว "Waive request INV-…" + ป้าย Pending
   - กล่องยอด: "Penalty to waive 5,000,000 LAK" + "Full amount is waived"
   - กล่องเหตุผลของ Maker (พื้นเทาอ่อน ขอบบาง): label "Maker's waive reason" · เหตุผล · ชื่อ Maker + วันเวลาที่ขอ
   - แถวข้อมูล: Enterprise (+TIN) · Invoice no. + Tier · Tranche · Amount (LAK) · Issued · Due · **Waive result** (เฉพาะเมื่อมีคนทำ action แล้ว: Approver จะเห็น "Approved by {name} (Checker) {dd/mm/yyyy hh:mm}" · Checker ไม่เห็นแถวนี้)
   - ปุ่ม **Review** (primary) · **Close**
2. **Review** → modal "Start reviewing this request?" · "{Invoice} {Enterprise} will be reserved for you for 15 minutes. Other {Checkers / Approvers} will not see it in their lists until you decide, cancel or the time runs out." · ปุ่ม **Start reviewing** / **Cancel** (Cancel = กลับไป modal อ่านอย่างเดียว)
3. **หลัง Start reviewing**: ช่อง "Reason (required to reject)" + ปุ่ม **Approve** · **Reject** (danger) · **Close**
   - Reject ไม่มีเหตุผล → ข้อความแดงใต้ช่อง "Enter the reason before rejecting" ไม่ส่ง
   - Approve ไม่ต้องมีเหตุผล

| ผลลัพธ์ | Toast (หัว / บรรทัดล่าง) | หลังจากนั้น |
|---|---|---|
| Checker Approve | "Waive request forwarded" / "Waiting for the Approver" (สำเร็จ) | ปิด modal · คำขอหายจากแท็บ Checker ไปอยู่แท็บ Approver |
| Approver Approve | "Penalty waived" / "The penalty is no longer outstanding" (สำเร็จ) | ใบเป็น WAIVED · ปลดล็อกตามกฎค่าปรับ |
| Checker หรือ Approver Reject | "Waive request rejected" / "Sent back to the Maker" (แดง) | กลับไปที่ Maker ทันที (ไม่มี Cancel reject) · ใบยัง Pending Payment |

#### 2.1.5 การ์ด Penalties ของทุก role + modal Penalty invoice

- **Checker / Approver:** ไม่มีคอลัมน์ Action ไม่มีปุ่มใดในการ์ด (หน้ารายละเอียดวิสาหกิจ และหน้าตรวจ / อนุมัติคำขอทุน)
- **กดแถวไหนก็ได้ (ทุก role ที่เห็นการ์ด) = modal "Penalty invoice INV-…"** + ป้ายสถานะ · อ่านอย่างเดียว ปุ่ม **Close** อย่างเดียว
  - แถว: Enterprise (+TIN) · Tier · Tranche · Amount (LAK) · Issued · Due
  - ถ้ามีคำขอ waive: Maker's waive reason (ล่าสุด) · Requested by (ชื่อ (Maker) วันเวลา) · **Waive result**

**กฎแถว Waive result (DEC-361)**

| สถานะคำขอ | แสดง |
|---|---|
| REQUESTED (ยังไม่มีใครทำ) | ไม่มีแถว |
| CHECKED | Approved by {checker} (Checker) {วันเวลา} |
| APPROVED | Approved by {approver} (Approver) {วันเวลา} |
| REJECTED | Rejected by {name} ({Checker / Approver}) {วันเวลา} ↵ **บรรทัดใหม่** "Reason: {เหตุผล}" (ตัวอักษรขนาด / สีเดียวกัน ไม่ใช่ hint) |

ไม่มีข้อความเสริม เช่น "Waiting for the Approver"

#### สิทธิ์

| Role | ทำได้ |
|---|---|
| Maker | Waive (ส่งคำขอ) · Upload proof of payment · ดู modal Penalty invoice |
| Checker | แท็บ Waive requests: Review → Approve / Reject คำขอ REQUESTED · ดู modal Penalty invoice · **ไม่มีปุ่ม Waive** |
| Approver | แท็บ Waive requests: Review → Approve / Reject คำขอ CHECKED · ดู modal Penalty invoice |
| Owner | เห็นแค่สถานะใบ (Pending Payment / Waived) |
| Super Admin (อ่านอย่างเดียว) | ไม่มีปุ่ม Review / Approve / Reject |

---

### 2.2 หน้า Reports (DEC-352, 358, 359)

#### ตัวกรอง

แถวที่ 1: **Report type** + ตัวกรองของประเภทนั้น (grid 4 คอลัมน์ ช่องละ 1 คอลัมน์) · แถวที่ 2: Province · District · Village · Clear + Search (ชิดขวา) · **ไม่มีข้อความ hint ใต้ช่องใด**

| # | Report type (EN) | ตัวกรองแถว 1 | ค่าเริ่มต้น / กฎ |
|:-:|---|---|---|
| 1 | Monthly capital tracking: paid | **Registration date** = ช่วงเดือน | เดือนนี้ → เดือนนี้ |
| 2 | Monthly capital tracking: overdue | **Registered date** (Select: Before 09/09/2025 / On or after 09/09/2025) + **Start date - End date** (Date range) | On or after · Before: วันสิ้นสุด ≤ 08/09/2025 · On or after: วันเริ่ม ≥ 09/09/2025 และช่วง ≤ 90 วัน |
| 3 | Penalty invoice report | **Registration date** = ช่วงเดือน | เหมือน 1 |
| 4 | Task and process performance (6-monthly) | **Submit date** = ช่วงเดือน + **Task status** (All / In progress / Completed) | เดือนนี้ → เดือนนี้ · All |
| 5 | Enterprise and capital structure | **Enterprise type** (All + 6 ประเภทจาก eBRS) + **Enterprise status** (All, Active, Suspended, Under liquidation, Deactivated, Merged) + **Start date - End date** | All · All · ช่วงวันที่ว่าง = ทั้งหมด |

**ช่องช่วงเดือน (DEC-358)** · antd `DatePicker.RangePicker picker="month"` (format `YYYY-MM`)

| กฎ | ค่า |
|---|---|
| แสดง | `YYYY-MM → YYYY-MM` + ไอคอนปฏิทินท้ายช่อง · ยังไม่เลือกเดือนสิ้นสุด = placeholder "End month" สีเทา |
| เลือก | คลิกแรก = เดือนเริ่ม · คลิกที่สอง = เดือนสิ้นสุด (เท่ากันหรือหลังเดือนเริ่ม) แล้วปิดแผง · เดือนระหว่างช่วงพื้นสีอ่อน · เดือนปัจจุบันมีกรอบ |
| จำกัด | ช่วง ≤ 3 เดือน (เดือนที่เกินจาก start disabled) · เดือนอนาคต disabled · ปีถัดไปเลื่อนไม่ได้เกินปีปัจจุบัน |
| ท้ายแผง | "Up to 3 months" (ระหว่างเลือก: "Select the end month (up to 3 months)") · ปุ่ม "This month" |
| ล้าง | **ไม่มี allowClear** · ไม่มี `*` · ปิดแผงก่อนเลือกเดือนสิ้นสุด = ใช้เดือนเริ่มเป็นเดือนสิ้นสุด |

**แถวพื้นที่ (DEC-359)**

| No | Field | Object Type | Description |
|----|-------|:-----------:|-------------|
| 1 | Province + ไอคอน i | Select (disabled) + Tooltip | ล็อกตามแขวงของผู้ใช้ · ไอคอน i ข้าง label (13px สีเทา hover น้ำเงิน) hover / focus (tabindex=0) แสดง tooltip "Only the areas you are responsible for" (LO: ສະເພາະເຂດທີ່ຮັບຜິດຊອບ) · tooltip พื้นเข้ม วางเหนือไอคอน ชิดซ้าย |
| 2 | District | Select | "All my districts" + เมืองที่รับผิดชอบเท่านั้น |
| 3 | Village | Select | "All villages" + บ้านในเมืองที่เลือก |
| 4 | Clear | Button | คืนค่าเริ่มต้นของ Report type ที่เลือกอยู่ |
| 5 | Search | Button (primary) | ดึงข้อมูลตามตัวกรอง |

- เปลี่ยน Report type = ตัวกรองกลับเป็นค่าเริ่มต้นของประเภทนั้น

#### ผลลัพธ์

- การ์ด: หัว = ชื่อ Report type · ปุ่ม **Export** (ไอคอน download ไม่ระบุชนิดไฟล์) ชิดขวา · ตารางเต็มความกว้างการ์ด เลื่อนแนวนอนได้ · หัวตารางหลายชั้น (rowspan / colspan) ตาม column spec 03/12 (ดู DEC-352 / canvas Reports)
- ตัวเลขเงินชิดขวา ฟอนต์ mono · ชื่อวิสาหกิจตัวหนา

---

### 2.3 ISIC ในการ์ด Enterprise Registration Details (DEC-351, 360)

- เฉพาะหน้าเจ้าหน้าที่ / Owner (การ์ดเต็ม และการ์ดย่อตอนขยาย) · **หน้าสาธารณะไม่มี ISIC**
- ตำแหน่ง: คอลัมน์ Registration แถวสุดท้าย ต่อจาก Registered capital
- Data: `registration.isic[] = { code, nameLo, nameEn }` ลำดับตาม API · ไม่ parse code จากชื่อ · ชื่อตามภาษา ถ้าไม่มีใช้อีกภาษา · array ว่าง = "-"

| No | Field | Object Type | Description |
|----|-------|:-----------:|-------------|
| 1 | รหัส | Tag | ชิปรายการแรก (พื้น #EEF0FA ตัวอักษร #283579 mono) |
| 2 | ชื่อกิจกรรม | Text (ellipsis) | บรรทัดเดียว ตัดด้วย … · `title` = ชื่อเต็ม |
| 3 | View all (n) | Link button + ไอคอน external | แสดงเมื่อมี > 1 รายการ · LO: ເບິ່ງທັງໝົດ (n) · กด = หน้าต่าง ISIC |

**หน้าต่าง ISIC:** หัว "ISIC" + ชื่อวิสาหกิจ · ตาราง Code | Business activity (หัวตารางติดบนเวลาเลื่อน) · ล่างซ้าย "Total n" · ล่างขวาปุ่ม **Close** · ไม่มี × ไม่มีค้นหา · คลิกพื้นหลังปิดได้ · กว้างสูงสุด 680px

ความสูงของแถว ISIC ต้องไม่เกินแถวอื่นในการ์ด

---

### 2.4 แผนชำระทุนจาก backend (DEC-353)

- API ส่งรายการแผน `[{ code: FULL | SPLIT | CUSTOM, ... }]` ตามลำดับที่จะแสดง · FE วาดการ์ดเลือก 1 ใบต่อรายการ (เรียงเป็นคอลัมน์ตามจำนวน · จอแคบ 1 คอลัมน์)
- FULL = Pay once 100% · SPLIT = Split into 2 instalments (งวด 1 ≥ 30%) · CUSTOM = **Custom amount** "Pay the amount you choose now and the rest later. The conditions are set by the system."
- CUSTOM: กฎขั้นต่ำ / จำนวนงวด **มาจาก backend** (ยังไม่ยืนยัน) · mockup ไม่มีขั้นต่ำ ห้ามเกินยอดคงเหลือ · ใส่ยอดเท่ายอดคงเหลือ = ONETIME
- การแจ้งครั้งที่ 2: Pay once และ Custom เลือกไม่ได้ (ล็อกที่ Split ตามเดิม)

---

### 2.4.1 หน้า Login (DEC-362)

- แผงซ้าย: โลโก้ · ชื่อระบบ 2 ภาษา + ป้าย RCMS · ข้อความ "Capital Contribution Module (Phase 1) - a joint effort of MOIC and the Agricultural Promotion Bank (APB)" · **ไม่มี** ลิงก์ Verify enterprise status และ**ไม่มี**แถบตัวเลข 3 ช่อง · แผงขวา (ฟอร์ม login) ไม่เปลี่ยน

### 2.4.2 Valuation firm ของ Asset (DEC-363)

| No | Field | Object Type | M/O | Description |
|----|-------|:-----------:|:---:|-------------|
| 1 | Valuation firm | Dropdown | M | ตัวเลือก MOIC (Checker) · In-network · Out-of-network · เปลี่ยนค่า = ล้างชื่อบริษัท (In-network เลือกบริษัทแรกให้) |
| 2 | Valuation firm name | Dropdown / Text Input | M (ยกเว้น MOIC) | In-network = dropdown บริษัทในเครือข่าย · Out-of-network = ช่องพิมพ์ · MOIC = ไม่มีช่องนี้ แสดง hint "MOIC Checker reviews the declared value — no appraisal document needed." |

### 2.4.3 การ์ด History ของคำขอ (DEC-364)

- อยู่ท้ายหน้าคำขอ (หน้าดูคำขอ และหน้าตรวจ / อนุมัติ) · หัวการ์ด "History" · เปิดตลอด
- ตาราง Date (dd/mm/yyyy hh:mm) · **Activity = `activity.nameEn / nameLo`** ของ log + บรรทัดรายการ · **Status = `status.nameEn / nameLo`** ของ log (ป้าย) · By = `by.nameEn / nameLo` · Note = `note` (null = "-")
  - ค่าที่เห็นใน log จริง (04/12): `FULL_PAYMENT` Full Capital Payment Submitted / ຍື່ນຊຳລະທຶນທັງໝົດ 100% · `RESUBMIT_WORKFLOW_CAPITAL` Resubmitted after revision / ຍື່ນຄືນໃໝ່ຫຼັງແກ້ໄຂ · `CHECKER_RETURN` Returned for revision by Checker / ສົ່ງກັບໃຫ້ແກ້ໄຂໂດຍ Checker · `CHECKER_APPROVE` Approved by the Checker / ກວດສອບໂດຍ Checker · status `SUBMITTED` Submitted / ຍື່ນແລ້ວ, `RETURNED` Returned / ສົ່ງກັບແກ້ໄຂ, `VERIFIED` Verified / ກວດສອບແລ້ວ
  - ยังไม่เห็นใน log (mockup ใช้ข้อความของตัวเองไปก่อน): ยื่นแบบแบ่งจ่าย / Custom, Assign appraisal company, Appraisal result, Checker reject, Approver approve / return / reject
  - FE ไม่ต้อง map ข้อความเอง ใช้ name จาก log ตรงๆ · สีป้าย Status ตาม `status.code`
- **Activity แสดงแค่ขั้นตอนของ action** (ข้อความมาตรฐานต่อ action เช่น "Request sent back for correction") + บรรทัดรายการที่เปลี่ยน · **เหตุผล / คอมเมนต์ทั้งหมดอยู่ในช่อง Note** (เช่น เหตุผลที่ return / reject) ไม่มีคำนำหน้าซ้ำกับ Activity · **ทุก role เห็นช่อง Note รวมถึง Owner** · ไม่มี action ไหนมีเหตุผล = "-"
- ไม่มีปุ่มพับ ไม่มีการกดแถว
- **Activity = คำอธิบาย (ตัวหนา) + รายการที่เปลี่ยน 1 บรรทัดต่อ 1 รายการทุน** (คำนวณจาก snapshot ก่อน / หลังของ action นั้น ไม่ hard-code):
  - รูปแบบ `{รายการ}: {field} {ค่าเดิม} → {ค่าใหม่}, {field} …` (04/12: ไม่มี `[tag]` ประเภทการเปลี่ยนนำหน้า)
  - ชื่อรายการ: เลขต่อกลุ่มเสมอ Cash #1, Cash #2, Labour #1, Land #1, Vehicle #2 (asset นับรวมทุกหมวด) ชื่อเดียวกันทุกแถว · **จับคู่รายการระหว่าง snapshot ด้วย item id จากหลังบ้าน ไม่ใช่ลำดับ** (ลบรายการตรงกลางแล้วรายการอื่นต้องไม่กลายเป็น "เปลี่ยนยอด") · field ที่แสดง: Amount (Owner / Maker) หรือสถานะ (Checker / Appraisal / System) · ไม่มี Approved amount (Checker แก้ยอดไม่ได้ ยอดไม่ตรง = return พร้อมเหตุผล) · ค่าว่าง = "-"
  - **Approver (approve / return / reject) และ Checker (approve / return / reject) ตัดสินทั้งคำขอ ไม่ใช่รายการ** → ไม่มีบรรทัดรายการ มีบรรทัดเดียว `Request status: {เดิม} → {ใหม่}` เช่น `Request status: Pending Review → Rejected` · เหตุผลอยู่ใน Note
  - **Owner / Maker (submit, edit and resubmit):** บรรทัดแรกเป็นสถานะคำขอเสมอ (ส่งครั้งแรก `Request status: - → Pending Review` เพราะ log ส่ง status oldData = null) · แก้ไข `Amount 100,000,000 → 120,000,000` · **รายการใหม่ (oldData null, newData > 0) `Amount Add → 30,000,000`** รวมถึงทุกรายการตอนส่งครั้งแรก · **ตัดรายการออก (oldData > 0, newData null) `Amount 50,000,000 → Remove`** (LO: ເພີ່ມ / ລຶບ)
  - **Owner / Maker แก้แล้วส่งใหม่:** บรรทัดแรก `Request status: Returned → Pending Review` ตามด้วยบรรทัด Amount (ถ้ามี) · **การแก้อย่างอื่นที่ไม่ใช่ Amount (เอกสาร, บัญชี, บริษัทประเมิน ฯลฯ) ไม่แสดงรายละเอียด** เพราะหลังบ้านไม่ได้เก็บว่าแก้อะไร มีแค่สถานะ RETURNED → PENDING
  - **เปลี่ยนประเภทรายการ** (เช่น Vehicle เป็น Land) = ตัดรายการเก่า + เพิ่มรายการใหม่ (2 บรรทัด: `Vehicle #2: Amount 50,000,000 → Remove` และ `Land #2: Amount Add → 50,000,000`)
  - **Appraisal / System (assign):** แสดงแค่สถานะของรายการ ไม่มีคำว่า Status เช่น `Land #1: Pending Appraisal → Appraised Completed`
  - **ส่งให้บริษัทประเมิน / ผลประเมิน เป็นแถวละ asset** เพราะ asset แต่ละชิ้นเป็นงานประเมินของตัวเอง (Owner เลือกบริษัทแยกชิ้น, ยืนยันไม่พร้อมกัน): asset 3 ชิ้น = แถว assign 3 แถว (By System, เวลาเดียวกับที่ยื่น) + แถวผลประเมิน 3 แถว (By = บริษัทของชิ้นนั้น) · สถานะคำขอเป็น Appraised Completed เมื่อชิ้นสุดท้ายประเมินเสร็จ
  - action ที่ไม่มีรายการเปลี่ยน (เช่น Return) = คำอธิบายอย่างเดียว
  - บรรทัดรายการ: ตัวเล็กกว่าคำอธิบาย (12px) · ตัวเลข mono
  - **รายการยาว:** ถ้ามีมากกว่า 4 บรรทัด แสดง 3 บรรทัดแรก + ปุ่ม "Show more ({จำนวนที่ซ่อน})" / "Show less" (LO: ເບິ່ງເພີ່ມເຕີມ / ຫຍໍ້ລົງ) กดสลับได้ทีละแถว · 4 บรรทัดหรือน้อยกว่าแสดงทั้งหมด (ไม่ซ่อนแค่ 1 บรรทัด)
  - **Mobile:** responsive แบบเดียวกับตารางอื่นในระบบ คือคอลัมน์ครบ ตารางกว้างอย่างน้อย 860px และเลื่อนซ้าย-ขวาในการ์ด (ไม่ล้นทั้งหน้า)

### 2.4.4 Modal Capital certificate (DEC-365)
- Layout เดียวกับ modal E-receipt: title, ข้อความใต้ title, ตาราง label / value มีเส้นคั่น, ปุ่มชิดขวา
- แถว: Enterprise (ชื่อวิสาหกิจ) · Fully paid capital `{จำนวน} LAK` · Coverage (ข้อความอธิบายขอบเขต)
- ปุ่ม (ซ้ายไปขวา): Close · Download (primary) · **ไม่มีปุ่ม Preview** · Close ปิด modal ไม่เปลี่ยนอะไร
- mockup: `owner-cert-modal`

### 2.4.5 ปุ่ม Document Tracking ใน Capital & History (DEC-366)
- Label: EN "Document Tracking" / LO "ໃບຕິດຕາມເອກະສານ" ไอคอน printer อยู่ข้างปุ่ม e-Receipt (แสดงเฉพาะแถวที่ดำเนินการสำเร็จ เหมือนเดิม)
- กดแล้วดาวน์โหลด / พิมพ์ใบติดตามเอกสารจาก API (mockup ยังเป็น toast "เร็วๆ นี้")
- mockup: `owner-mycap-completed` แท็บ Capital

### 2.5 หน้าสถิติ และหน้ารายละเอียดสาธารณะ (DEC-344 – 350)

ไม่มีการเปลี่ยนวันนี้ · spec เต็มอยู่ที่ `docs/fsd/public-statistics-and-detail.md` (v1.8)

---

## ส่วนที่ 3 · Mockup screens (เปิดด้วย `#<screen-id>@en` หรือ `@lo`)

| เรื่อง | Screen id |
|---|---|
| Waive (Maker) | `maker-detail-waive`, `maker-waive-request-modal`, `maker-detail-waive-pending`, `maker-detail-waive-rejected` |
| Waive (Checker) | `checker-waive-queue`, `checker-waive-review`, `checker-waive-claim`, `checker-waive-decide`, `checker-waive-reject-modal`, `checker-detail-waive`, `checker-task-waive` |
| Waive (Approver) | `approver-waive-queue`, `approver-waive-review`, `approver-waive-decide`, `approver-waive-reject-modal`, `approver-detail-waive`, `approver-task-waive` |
| Reports | `checker-rep` (1), `checker-rep-2` … `checker-rep-5` |
| ISIC | `checker-detail-waive` (15 รายการ) |
| แผนชำระ | `maker-declare-plans`, `maker-declare-custom` |

ตัดออกจาก flow (ขีดฆ่าในเลือกเคส): `checker-waive-modal`, `checker-detail-waive-modal`

---

## ❓ Open questions

| No | ประเด็น | ค่าที่ mockup สมมติ | ถามใคร | สถานะ |
|:-:|---|---|---|:-:|
| 1 | กฎของ Custom amount (ขั้นต่ำ, จำนวนงวด, ใช้กับเพิ่มทุนได้ไหม) | ไม่มีขั้นต่ำ ไม่เกินยอดคงเหลือ | BA / BE | ⏳ |
| 2 | Waive: ขอซ้ำหลังถูก Reject ได้ไม่จำกัดไหม | ได้ ไม่จำกัด | BA | ⏳ |
| 3 | Waive: การแจ้งเตือน (กระดิ่ง / อีเมล) ไปหาใคร | ยังไม่ทำ | BA | ⏳ |
| 4 | Waive: ระบบมี audit log กลางเก็บประวัติคำขอที่ถูก Reject หรือไม่ (UI แสดงแค่ล่าสุด) | – | BE | ⏳ |
| 5 | ชื่อสถานะ Waive requested / Waive checked (EN / LO) | placeholder | BA | ⏳ |
| 6 | "ຈທວ" ในรายงาน 4 และวิธีนับ Total duration (days) | – | BA | ⏳ |
| 7 | ชนิดไฟล์ Export ของ Reports | – | BA | ⏳ |
| 8 | ข้อความ LO ของ Reports / Waive (บางส่วนแปลชั่วคราว) | – | ทีม LO | ⏳ |
| 9 | หัว modal "Waive request · INV-…" / "Penalty invoice · INV-…" ยังใช้ "·" ตาม modal Penalty proofs เดิม · ต้องตัดตาม DEC-346 ไหม | คงตาม pattern เดิม | Design | ⏳ |

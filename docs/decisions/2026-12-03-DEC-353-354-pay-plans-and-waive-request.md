# DEC-353 – DEC-354: แผนชำระทุน 3 แบบจาก backend และขอยกเว้นค่าปรับแบบ Maker → Checker → Approver

> 📅 วันที่: 03/12/2026
> 📌 ต่อจาก: DEC-352 · DEC-354 แทน DEC-098 / DEC-157 / DEC-215 (Checker waive เอง)
> 🧪 Mockup: เมนู "เลือกเคส" กลุ่ม **flow ใหม่ 03/12** (ป้ายเขียว = flow ใหม่ · ขีดฆ่า = ตัดออก กดไม่ได้)

---

## DEC-353: ตัวเลือกแผนชำระทุนมาจาก backend (3 แบบ)

| Code (BE) | การ์ดบนหน้าจอ | กฎ |
|---|---|---|
| `FULL` | Pay once 100% | ชำระเต็มยอดคงเหลือ (เดิม) |
| `SPLIT` | Split into 2 instalments | งวด 1 อย่างน้อย 30% งวด 2 ชำระส่วนที่เหลือ (เดิม DEC-216 / DEC-287) |
| `CUSTOM` | **Custom amount (ใหม่)** | ชำระจำนวนที่กำหนดเองตอนนี้ ส่วนที่เหลือภายหลัง · **กฎ (ขั้นต่ำ / จำนวนงวด) มาจาก backend ยังไม่ยืนยัน** · mockup: ไม่มีขั้นต่ำ ห้ามเกินยอดคงเหลือ |

- **FE วาดการ์ดตามรายการที่ BE ส่งมา** (ลำดับตาม API) เพิ่ม / เอาออกตัวเลือกได้ที่ backend ที่เดียว · การ์ดเรียงเป็นคอลัมน์ตามจำนวนตัวเลือก
- การแจ้งครั้งที่ 2 (งวด 2): Custom เลือกไม่ได้เหมือน Pay once · แก้คำขอที่ถูกตีกลับบางส่วน: การ์ดทั้งหมดล็อกตามแผนเดิม
- Custom ที่ใส่ยอดเท่ากับยอดคงเหลือ = ONETIME (เหมือน Split)
- Mockup: `maker-declare-plans`, `maker-declare-custom`

## DEC-354: ขอยกเว้นค่าปรับ (waive) = Maker ขอ → Checker → Approver

ตามเอกสาร "Change spec: Penalty waive → Maker request + 2-step approval" ของทีม

| | เดิม (DEC-098 → DEC-215) | ใหม่ |
|---|---|---|
| ใครเริ่ม | Checker กด Waive เอง | **Maker** กด **Waive** (ชื่อปุ่มเดิม แต่เป็นการส่งคำขอ) |
| อนุมัติ | ไม่มี ใบเป็น WAIVED ทันที | **Checker → Approver** ต้องผ่านทั้ง 2 คน |
| Reject | ไม่มี | คนใดคนหนึ่ง Reject (เหตุผล *) → **กลับไปที่ Maker ทันที** (ไม่มี Cancel reject) · ใบยัง Pending Payment |

- **Maker (การ์ด Penalties):** แถว Pending Payment มี **Waive** + **Upload proof of payment** · Modal **Waive penalty แบบเดิม**: สรุปใบ + "Full amount is waived" + เหตุผล * · **ไม่มีแนบเอกสาร** (เหมือนเดิม) · Confirm ปิดจนกว่าจะกรอกเหตุผล · ป้าย **Proposal** · กด Confirm = ส่งคำขอให้ Checker (03/12 แก้ตาม feedback)
- **ระหว่างรอ:** ป้าย **Waive requested** (รอ Checker) / **Waive checked** (รอ Approver) ไม่มีปุ่ม · ใบยังนับเป็นค่าปรับค้าง (ปุ่มแจ้งชำระทุน / ขอใบรับรองยังล็อก) · Owner เห็นแค่ Pending Payment
- **Checker / Approver:** แท็บ **Waive requests** ใน workspace = list แบบเดียวกับ Pending reject (ช่องค้นหา + ตาราง Invoice no., Enterprise, TIN, Tier, Amount, Requested by, Submitted + pager · เฉพาะคำขอที่รอตัวเอง) · กดแถว = **Modal แบบ Penalty payment proofs**: เปิดแบบอ่านอย่างเดียว (ยอดค่าปรับที่ขอยกเว้น, กล่องเหตุผลของ Maker ใต้ยอดเงิน (ชื่อ / เวลาที่ขอ), ข้อมูลใบ, **Waive result** = action ล่าสุดเท่านั้น: Checker ไม่เห็นแถวนี้ (ยังไม่มีใครทำ), Approver เห็น "Approved by {name} (Checker) วันเวลา" (ไม่มีข้อความเสริม) · 04/12 แทน History เพราะไม่ต้องมี table ประวัติที่หลังบ้าน) + ปุ่ม **Review** → Modal "Start reviewing this request?" (จอง 15 นาที · Cancel กลับไปอ่านอย่างเดียว) → ช่องเหตุผล (บังคับเมื่อ Reject) + **Approve / Reject / Close**
- **การ์ด Penalties (ทุก role):** ในแถวแสดงแค่ป้ายสถานะ ไม่มีบรรทัดเหตุผล / ประวัติ · Checker / Approver ไม่มีปุ่มในการ์ด · **กดแถว = Modal ดูข้อมูล** (ข้อมูลใบ + เหตุผลล่าสุด + ผล) ปุ่ม Close อย่างเดียว · Maker ยังมีปุ่ม Waive / Upload proof of payment
- **Waive result (modal ดูข้อมูล บนการ์ด Penalties):** แสดงแค่ **ใครทำ action ล่าสุด** (ชื่อ, role, วันเวลา) ไม่มีข้อความเสริม: "Approved by {name} (Checker / Approver) วันเวลา" หรือ "Rejected by {name} (Checker / Approver) วันเวลา" และบรรทัดถัดไป "Reason: {เหตุผล}" (เฉพาะตอนถูก Reject) · ยังไม่มีใครทำ = ไม่มีแถวนี้
- **Owner:** ไม่เห็นคำขอ waive และไม่เห็นชื่อเจ้าหน้าที่ · เห็นแค่สถานะใบ (Pending Payment ระหว่างขอ / ถูก Reject · Waived เมื่ออนุมัติ) ✅ ยืนยัน 04/12 (คงตามสมมติฐานเดิมของ spec ข้อ 3)
- **ถูก Reject:** Maker เห็น "Waive rejected by {role}: {เหตุผล}" แล้วแจ้ง Owner จ่ายที่หน้างาน (Upload proof of payment flow เดิม) หรือขอใหม่ได้ · **เก็บเหตุผลแค่อันเดียว (ครั้งล่าสุด)** ขอใหม่ = แทนที่ของเดิม
- ค่าธรรมเนียมระบบ APB waive ไม่ได้ (DEC-073) · 1 คำขอ = 1 ใบ เต็มจำนวน (Proposal)
- Toast: Waive request sent / Waiting for the Checker · Waive request forwarded / Waiting for the Approver · Waive request rejected / Sent back to the Maker · Penalty waived

### จอใน mockup

| สถานะ | Screen id |
|---|---|
| ใหม่ | `maker-detail-waive`, `maker-waive-request-modal`, `maker-detail-waive-pending`, `maker-detail-waive-rejected`, `checker-waive-queue`, `checker-waive-review`, `checker-waive-claim`, `checker-waive-decide`, `checker-waive-reject-modal`, `approver-waive-queue`, `approver-waive-review`, `approver-waive-decide`, `approver-waive-reject-modal` |
| แก้ | `checker-detail-waive`, `checker-task-waive` (ไม่มีปุ่ม Waive), `approver-detail-waive`, `approver-task-waive` (Waived โดย Checker + Approver) |
| ตัดออก (ขีดฆ่า กดไม่ได้ ยังเก็บไว้) | `checker-waive-modal`, `checker-detail-waive-modal` |

## ❓ ยังค้าง

| No | ประเด็น | ค่าที่ mockup สมมติไว้ | ถามใคร |
|:-:|---|---|---|
| 1 | กฎของ Custom amount (ขั้นต่ำ, จำนวนงวด, ใช้กับเพิ่มทุนได้ไหม) | ไม่มีขั้นต่ำ ไม่เกินยอดคงเหลือ | BA / BE |
| 2 | ระหว่างรอ waive ปุ่มแจ้งชำระทุน / Request certificate ยังล็อกไหม | ยังล็อก | BA |
| 3 | Reject แล้วขอ waive ใบเดิมซ้ำได้ไหม | ได้ ไม่จำกัด | BA |
| 4 | Owner เห็นอะไรระหว่างรอ / ตอนถูก reject | Pending Payment เท่านั้น | BA |
| 5 | ขอ waive หลายใบในคำขอเดียว | ไม่ได้ | BA |
| 6 | การแจ้งเตือน (กระดิ่ง / อีเมล) | ยังไม่ทำใน mockup | BA |
| 7 | ชื่อสถานะ Waive requested / Waive checked และ field ของ record | placeholder | BA / BE |

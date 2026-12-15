# DEC-375 – DEC-376 และ requirement หน้าบ้าน / หลังบ้าน (15/12/2026)

ยึด mockup + DEC ล่าสุด · Screen id เปิดใน mockup ได้ด้วย `#<id>@en`

## ตารางตัดสินใจ

| DEC | เรื่อง | สรุป |
|---|---|---|
| DEC-375 | หน้า **API Log** (เมนู Admin) ปรับตามหน้าจอจริง | เพิ่มการ์ดตัวกรอง Search / Type / Status / Start date / End date + ปุ่ม Search / Clear · ตารางเพิ่มคอลัมน์ Trace ID, Endpoint · คอลัมน์ Time แสดงวันที่ + เวลา · กฎตัวกรองเหมือน DEC-374 (กรองเมื่อกด Search, error ใต้ช่องที่ผิด, ≤ 31 วัน) แต่วันที่ค่าเริ่มต้น = **วันนี้ ถึง วันนี้** ตามหน้าจอจริง |
| DEC-376 | การแจ้งเตือนออกใบแจ้งหนี้ค่าปรับ **ไม่มี "pay by {วันที่}"** | ใบแจ้งหนี้ค่าปรับไม่กำหนดวันครบกำหนดชำระ (BRD 5.8) · ข้อความแจ้งเตือนเหลือ `{วิสาหกิจ} · {งวด} · {จำนวน} LAK` |

ไม่เกี่ยวกับการ์ด External API Log ใน Admin Dashboard (DEC-374 ยังใช้ค่าเริ่มต้น 1 เดือนล่าสุด)

## FE (หน้าบ้าน)

Screen: `admin-apilog` (เมนู API Log)

### การ์ดตัวกรอง

| No | Field | Object type | M/O | รายละเอียด |
|---|---|---|---|---|
| 1 | Search | Text input | O | placeholder `Endpoint or trace ID` · ค้นบางส่วนใน endpoint หรือ trace ID (ไม่สนตัวพิมพ์เล็กใหญ่) · กด Enter = Search |
| 2 | Type | Dropdown | O | All types (ค่าเริ่มต้น) / Internal / External |
| 3 | Status | Dropdown | O | All statuses (ค่าเริ่มต้น) / Success / Failed **[UNCLEAR: รายการสถานะจริง]** |
| 4 | Start date | Date picker | M | `dd/mm/yyyy` · ไอคอนปฏิทิน · ชี้แล้วมี ✕ ล้างค่า (ช่องว่างจริง) · ค่าเริ่มต้น = วันนี้ |
| 5 | End date | Date picker | M | เหมือน Start date · ค่าเริ่มต้น = วันนี้ |
| 6 | Search | Button (primary, ไอคอนแว่นขยาย) | – | ตรวจวันที่ → ผ่าน: เรียก API หน้า 1 · ไม่ผ่าน: error ใต้ช่อง ไม่เรียก API |
| 7 | Clear | Button (ไอคอนแปรง) | – | คืนค่าเริ่มต้นทุกช่อง ล้าง error โหลดตารางใหม่ หน้า 1 |

- Layout: 5 ช่องในแถวเดียว กว้างเท่ากัน label อยู่บนช่อง · ปุ่ม Search, Clear ชิดขวาใต้แถว · จอแคบ 2 คอลัมน์ / มือถือ 1 คอลัมน์
- ไม่กรองทันที: แก้ช่องใดก็ตาม ตารางยังไม่เปลี่ยนจนกว่าจะกด Search
- Date picker จำกัด: ไม่มีวันอนาคต · Start ≥ End − 30 วัน และ ≤ End · End ≥ Start และ ≤ Start + 30 วัน

| กรณี (กด Search) | ช่องที่ขึ้น | EN | LO |
|---|---|---|---|
| ว่าง Start date | Start date | Select a start date | ເລືອກວັນທີເລີ່ມ |
| ว่าง End date | End date | Select an end date | ເລືອກວັນທີສິ້ນສຸດ |
| End ก่อน Start | End date | The end date must be on or after the start date | ວັນທີສິ້ນສຸດຕ້ອງບໍ່ກ່ອນວັນທີເລີ່ມ |
| ช่วงเกิน 31 วัน | End date | Select a range of up to 31 days | ເລືອກຊ່ວງບໍ່ເກີນ 31 ມື້ |

### การ์ดตาราง "API Log"

- ไม่มีตัวเลขจำนวนที่หัวการ์ด (ตามหน้าจอจริง) · จำนวนดูที่ pager
- คอลัมน์: **Time** (`dd/mm/yyyy` บรรทัดบน, `HH:mm:ss` บรรทัดล่าง) | **Trace ID** | **Endpoint** | Destination | Type (External / Internal pill) | Activity | Status (Success / Failed pill) | Duration (ชิดขวา)
- Trace ID / Endpoint / เวลา ใช้ฟอนต์ mono · endpoint ยาวตัดบรรทัดได้
- เรียงใหม่สุดก่อน · pager 10 แถว · เปลี่ยนหน้าใช้ตัวกรองที่ Search ล่าสุด
- ไม่มีข้อมูลตามตัวกรอง: `No API calls match the filter` / `ບໍ່ມີລາຍການທີ່ກົງກັບຕົວກອງ`
- 1 request อาจมี 2 แถวที่ trace ID เดียวกัน (Internal ของเรา + External ปลายทาง)

### DEC-376 · การแจ้งเตือนออกใบแจ้งหนี้ค่าปรับ (กระดิ่ง / อีเมล)

- หัว: `📧 Email · 08:00 · Penalty tier {1|2} issued — Tranche {n} — {INV-…}` (เดิม)
- บรรทัดล่าง: `{ชื่อวิสาหกิจ} · Tranche {n} · {ชื่องวด} · {จำนวน} LAK` · **ตัด** ` · pay by {วันที่}` ออก
  - LO: `… · {จำนวน} ກີບ` · ตัด ` · ກຳນົດຊຳລະ {วันที่}` ออก
- เหตุผล: BRD 5.8 "ใบแจ้งหนี้ค่าปรับไม่กำหนดวันครบกำหนดชำระ"
- Screen: `tr3-owner-notif` (กระดิ่ง → View all notifications)

## BE (หลังบ้าน)

1. API list ของ API Log รับ: `keyword` (endpoint / trace ID แบบบางส่วน), `type` (INTERNAL / EXTERNAL / ว่าง = ทั้งหมด), `status`, `dateFrom`, `dateTo` (`yyyy-MM-dd`, บังคับ, ≤ 31 วัน, dateTo รวมทั้งวัน), `page`, `limit`
2. Response แต่ละแถว: `createdAt` (วันที่ + เวลา), `traceId`, `endpoint`, `destination`, `type`, `activity`, `status`, `duration`
3. เรียงตาม `createdAt` ใหม่สุดก่อน
4. ช่องค้นหา: ขั้นต่ำ 3 ตัวอักษรเดิม ตัดได้ไหม **[UNCLEAR]** (ข้อเดียวกับ DEC-374)
5. DEC-376: template อีเมล / ข้อความแจ้งเตือนออกใบแจ้งหนี้ค่าปรับ ไม่ส่งวันครบกำหนดชำระ (ไม่มี field due ของใบค่าปรับในข้อความ)

## ❓ คำถามเปิด

| No | ประเด็น | ถามใคร | สถานะ |
|---|---|---|:-:|
| 1 | Status มีค่าอะไรบ้าง (mockup ใช้ Success / Failed) | BE | ⏳ |
| 2 | ค่าเริ่มต้นวันที่ของหน้านี้ = วันนี้ (ตามหน้าจอจริง) ต่างจากการ์ดใน Dashboard (1 เดือน) ตั้งใจให้ต่างกันไหม | BA | ⏳ |
| 4 | modal ใบค่าปรับยังมีแถว **Due** (Penalty proof review, Waive request review / Penalty invoice) ขัดกับ BRD 5.8 เหมือนกัน ตัดออกด้วยไหม | BA | ⏳ |
| 3 | ข้อความใต้ตาราง "This page exists only so administrators can confirm..." ยังมีในหน้าจอจริงไหม (รูปที่ได้ตัดไม่ถึง mockup คงไว้) | BA | ⏳ |

## ⚠️ ข้อสังเกตใน mockup
- ข้อมูล log ตัวอย่างมีถึง 18/11/2026 จึงใช้ 18/11/2026 เป็น "วันนี้" (ค่าเริ่มต้น 18/11/2026 – 18/11/2026) · ระบบจริงใช้วันปัจจุบัน

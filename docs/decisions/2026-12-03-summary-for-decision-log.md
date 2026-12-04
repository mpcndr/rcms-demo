# สรุป Decision 03/12/2026: หน้าสถิติ และหน้ารายละเอียดวิสาหกิจสาธารณะ (DEC-344 – DEC-354)

> 📅 วันที่: 03/12/2026
> 🎯 ใช้สำหรับ: อัปเดต decision log ของทีม (คัดลอกตารางไปใส่ได้เลย)
> 📌 ต่อจาก: DEC-334 (หน้าสาธารณะ) · เลขก่อนหน้าในโค้ดคือ DEC-343
> 🔗 รายละเอียดเต็ม: `docs/decisions/2026-12-03-DEC-344-345-public-statistics-and-detail.md` · `docs/decisions/2026-12-03-DEC-351-352-isic-and-reports.md` · `docs/decisions/2026-12-03-DEC-353-354-pay-plans-and-waive-request.md` · FSD v1.7 `docs/fsd/public-statistics-and-detail.md`
> 🖼️ ดีไซน์: Design canvas "RCMS /statistics – สถิติการจดทะเบียน" · Mockup: `mpcndr/rcms-demo` (GitHub Pages)

---

## ตารางสรุป (สถานะล่าสุด)

| DEC | เรื่อง | การตัดสินใจ (ล่าสุด) | เหตุผล | สถานะ |
|---|---|---|---|:-:|
| **DEC-344** | หน้าสถิติมี 2 แท็บ | หน้า Statistics มีแท็บ **Capital payment statistics** (เนื้อหาเดิม เปิดเป็นแท็บแรก) และ **Registration statistics** (ใหม่): ตัวกรอง + ตารางสถานะ (Newly registered / Active / Dissolved) × ประเภทนิติบุคคล 6 แบบตาม `ENTERPRISE_TYPE` + แถว Total · ตารางชิดขอบการ์ด ไม่มี padding ข้าง · **ไม่มีการ์ด KPI** ในแท็บนี้ | ให้ดูสถิติการจดทะเบียนคู่กับการชำระทุนในหน้าเดียว | ✅ |
| **DEC-345** | หน้ารายละเอียดสาธารณะ | ข้อมูลแต่ละอย่างแสดง**ครั้งเดียว**ในหน้า · การ์ดเดียว 3 คอลัมน์กว้างเท่ากัน (Identity / Registration / Location) · Remark เป็นแถบสีเหลืองใต้คอลัมน์ · Notes 2 คอลัมน์ | หน้าเดิมโล่งและมีข้อมูลซ้ำ | ✅ (layout แก้ใน DEC-349) |
| **DEC-346** | ข้อความบนหน้าจอ | ไม่แสดงข้อความช่วงเวลา (เช่น "Jan – Jul 2026") · **ห้ามใช้ตัวคั่น "·"** ในข้อความบนหน้าจอ · ตัดหมายเหตุใต้ตารางทั้งหมด | ตัวกรองบอกช่วงอยู่แล้ว ไม่ต้องคอยแก้ข้อความทุกเดือน และหน้าจอสะอาดขึ้น | ✅ |
| **DEC-347** | Period (โหมด Yearly) | Year Range Picker (antd `RangePicker picker="year"`) · เลือกได้**ไม่เกิน 4 ปี** (ปีสิ้นสุด + ย้อนได้ไม่เกิน 3 ปี) · ค่าเริ่มต้น 4 ปีล่าสุด · ปีที่ไม่มีข้อมูลเลือกไม่ได้ | ให้เลือกช่วงปีเองได้ แต่จำกัดความกว้างของตาราง | ✅ |
| **DEC-348** | Compare by | เป็น **dropdown** (Monthly / Yearly) แบบเดียวกับ Year และ Show data · ค่าเริ่มต้น Monthly | ตัวกรองทุกช่องหน้าตาเหมือนกัน | ✅ |
| **DEC-349** | หน้า detail + ตัด ISIC / Capital account (ISIC ในหน้าภายในแก้ใน DEC-351) | ลิงก์ Back อยู่เหนือการ์ด · แถบน้ำเงิน (ไอคอน + ชื่อ 2 ภาษา) อยู่ด้านบน**ในการ์ด** · หัวคอลัมน์มีกล่องไอคอน · **ตัด ISIC และ Capital account ออกจากการ์ด Enterprise Registration Details ทุกที่** (หน้าสาธารณะ, หน้าเจ้าหน้าที่ / Owner, การ์ดย่อแบบพับได้) | **eBRS ไม่ส่งข้อมูล ISIC และ Capital account มาให้ RCMS** จึงไม่มีแหล่งข้อมูลจะแสดง | ✅ |
| **DEC-350** | ตัวเลือก Show data | ตัวเลือกแรกเปลี่ยนจาก "No. of enterprises" เป็น **"Enterprise"** (ລາວ: ວິສາຫະກິດ) · อีกตัวเลือกคง "Registered capital (M LAK)" | ข้อความสั้นลง | ✅ |
| **DEC-351** | ISIC ในการ์ดเจ้าหน้าที่ / Owner | ISIC กลับมาในคอลัมน์ Registration ต่อจาก Registered capital (**หน้าภายในเท่านั้น**, หน้าสาธารณะยังไม่มี) · หลายรายการ: ชิปรหัส + ชื่อ · แสดง 2 รายการ · 3–6 = Show N more / Show less · เกิน 6 = View all (n) เปิดหน้าต่าง Code \| Business activity, Total ชิดซ้ายล่าง, ปุ่ม Close (ไม่มี ×, ไม่มีค้นหา) | backend ส่ง ISIC เป็น array และส่ง code แยกจากชื่อ | ✅ |
| **DEC-352** | หน้า Reports 5 ประเภท | Report type: 1 ติดตามทุนรายเดือน: ชำระสำเร็จ · 2 ติดตามทุนรายเดือน: เกินกำหนด · 3 ใบแจ้งหนี้ค่าปรับ · 4 ติดตามงานและประสิทธิภาพ (ทุก 6 เดือน) · 5 วิสาหกิจและโครงสร้างทุน · ตัวกรองแถวแรกเปลี่ยนตามประเภท (เดือนไม่เกิน 3 / Registered date + ช่วงวันที่ / Task status / Enterprise type + status) · แถวพื้นที่จำกัดตามที่รับผิดชอบ · Export ไม่ระบุชนิดไฟล์ · หัวตารางตาม column spec 03/12 | ทีมต้องการรายงานตามแบบฟอร์มของกระทรวง 5 แบบ | ✅ |
| **DEC-353** | แผนชำระทุนจาก backend | ตัวเลือกแผนชำระมาจาก BE: Pay once 100% / Split into 2 instalments / **Custom amount (ใหม่)** · FE วาดตามรายการ เพิ่ม/ลดที่ BE ที่เดียว · กฎของ Custom ยังไม่ยืนยัน (mockup: ไม่มีขั้นต่ำ) | เผื่ออนาคตเพิ่มหรือเอาตัวเลือกออกโดยไม่ต้องแก้ FE | ✅ (กฎ Custom ⏳) |
| **DEC-354** | ขอยกเว้นค่าปรับ | **Maker** กด Waive (ชื่อปุ่มเดิม = ส่งคำขอ, เหตุผล *, ไม่มีแนบเอกสาร) → **Checker** → **Approver** ต้องผ่านทั้ง 2 คนถึงเป็น WAIVED · Reject คนเดียวจบ กลับไป Maker (ไม่มี Cancel reject) · แท็บ Waive requests ใน workspace Checker / Approver · Checker ไม่มีปุ่ม Waive แล้ว | ให้มีการอนุมัติ 2 ขั้นก่อนยกเว้นค่าปรับ | ✅ |

---

## ข้อที่ถูกแทนที่ระหว่างวัน

> ไว้ให้ทีมรู้ว่าแบบไหนไม่ใช้แล้ว

| เดิม | แทนที่โดย |
|---|---|
| DEC-344: การ์ด KPI 4 ใบ (Active / Newly registered / Dissolved / Net change) ในแท็บ Registration | ตัดออก (รีวิว 03/12 13:38) |
| DEC-344: Compare by เป็นปุ่มสลับ (segmented) | DEC-348: dropdown |
| DEC-344: Period เป็นค่าคงที่ "2022 – 2026" | DEC-347: Year Range Picker ไม่เกิน 4 ปี |
| DEC-347 รอบแรก: ไม่เกิน 5 ปี | แก้เป็นไม่เกิน 4 ปี |
| DEC-345: แถบน้ำเงินเต็มจอ + การ์ดยกขึ้นทับแถบ 24px | DEC-349: แถบน้ำเงินอยู่ในการ์ด |
| DEC-345: Identity มี ISIC · Registration มี Capital account | DEC-349: ตัดออกทุกที่ (eBRS ไม่มีข้อมูล) |
| Show data: "No. of enterprises" | DEC-350: "Enterprise" |
| DEC-349: ตัด ISIC ทุกที่ | DEC-351: ISIC กลับมาเฉพาะการ์ดเจ้าหน้าที่ / Owner (หน้าสาธารณะยังไม่มี) |
| DEC-101 / DEC-265: รายงานติดตามการชำระทุนแบบเดียว (ตัวกรองเดือน) | DEC-352: หน้า Reports 5 ประเภท |
| DEC-098 / DEC-157 / DEC-215: Checker กด Waive เอง ใบเป็น WAIVED ทันที | DEC-354: Maker ขอ → Checker → Approver |
| แผนชำระ 2 แบบ (Pay once / Split) ฝังใน FE | DEC-353: รายการจาก backend + Custom amount |

---

## ผลกระทบต่อ dev

- **การ์ด Enterprise Registration Details:** ลบ field Capital account · ISIC: หน้าสาธารณะไม่มี, หน้าเจ้าหน้าที่ / Owner แสดง `registration.isic[] = { code, nameLo, nameEn }` (DEC-351)
  - **Identity** = TIN, Name of registration holder, Entity type
  - **Registration** = Registered date, Status, Registered capital (+ ISIC เฉพาะหน้าภายใน)
  - **Location** = Province, District, Village
- **Label:** `ppMCount` = "Enterprise" / "ວິສາຫະກິດ"
- **ข้อความหน้าจอ:** ไม่มี "·" และไม่มีข้อความช่วงเวลา
- **แผนชำระ (DEC-353):** API ส่งรายการแผน `[{ code: FULL | SPLIT | CUSTOM, ... }]` FE วาดการ์ดตามรายการ
- **Waive (DEC-354):** record คำขอ waive (requestedBy, reason, checker / approver decision + note, status REQUESTED / CHECKED / APPROVED / REJECTED) · ใบค่าปรับยัง PENDING จนกว่า Approver อนุมัติ
- **Reports (DEC-352):** API แยกตาม report type · ตัวกรองตามตารางใน DEC-352 · validate ช่วงวันที่รายงาน 2 ฝั่ง backend ด้วย (ก่อน/หลัง 09/09/2025, ไม่เกิน 90 วัน) · จำกัดพื้นที่ตามสิทธิ์ผู้ใช้

## ❓ ยังค้าง

| No | ประเด็น | ถามใคร | สถานะ |
|:-:|---|---|:-:|
| 1 | แหล่งข้อมูลสถิติการจดทะเบียน (eBRS ส่งยอดรายเดือน หรือ RCMS คำนวณเอง) | BA / eBRS | ⏳ |
| 2 | "Dissolved" ตรงกับ code ไหนของ eBRS | BA | ⏳ |
| 3 | ปีแรกที่มีข้อมูลสถิติ | BA / eBRS | ⏳ |
| 4 | กฎห้ามใช้ "·" ใช้กับทั้งระบบ หรือเฉพาะหน้าที่ออกแบบใหม่ | BA / Design | ⏳ |
| 5 | ข้อความภาษาลาวของแท็บใหม่ (คำแปลชั่วคราว) | ทีม LO | ⏳ |
| 6 | "ຈທວ" ในรายงาน 4 และวิธีนับ Total duration (days) | BA | ⏳ |
| 7 | ชนิดไฟล์ Export ของหน้า Reports | BA | ⏳ |
| 8 | ภาษาลาวของตัวกรอง / หัวตารางรายงาน 4–5 (คำแปลชั่วคราว) | ทีม LO | ⏳ |
| 9 | กฎของ Custom amount (ขั้นต่ำ / จำนวนงวด) | BA / BE | ⏳ |
| 10 | Waive: ล็อกปุ่มระหว่างรอ, ขอซ้ำได้ไหม, การแจ้งเตือน, ชื่อสถานะ (ดู DEC-354) | BA | ⏳ |

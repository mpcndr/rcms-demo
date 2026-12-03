# สรุป Decision 03/12/2026: หน้าสถิติ และหน้ารายละเอียดวิสาหกิจสาธารณะ (DEC-344 – DEC-350)

> 📅 วันที่: 03/12/2026
> 🎯 ใช้สำหรับ: อัปเดต decision log ของทีม (คัดลอกตารางไปใส่ได้เลย)
> 📌 ต่อจาก: DEC-334 (หน้าสาธารณะ) · เลขก่อนหน้าในโค้ดคือ DEC-343
> 🔗 รายละเอียดเต็ม: `docs/decisions/2026-12-03-DEC-344-345-public-statistics-and-detail.md` · FSD v1.7 `docs/fsd/public-statistics-and-detail.md`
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
| **DEC-349** | หน้า detail + ตัด ISIC / Capital account | ลิงก์ Back อยู่เหนือการ์ด · แถบน้ำเงิน (ไอคอน + ชื่อ 2 ภาษา) อยู่ด้านบน**ในการ์ด** · หัวคอลัมน์มีกล่องไอคอน · **ตัด ISIC และ Capital account ออกจากการ์ด Enterprise Registration Details ทุกที่** (หน้าสาธารณะ, หน้าเจ้าหน้าที่ / Owner, การ์ดย่อแบบพับได้) | **eBRS ไม่ส่งข้อมูล ISIC และ Capital account มาให้ RCMS** จึงไม่มีแหล่งข้อมูลจะแสดง | ✅ |
| **DEC-350** | ตัวเลือก Show data | ตัวเลือกแรกเปลี่ยนจาก "No. of enterprises" เป็น **"Enterprise"** (ລາວ: ວິສາຫະກິດ) · อีกตัวเลือกคง "Registered capital (M LAK)" | ข้อความสั้นลง | ✅ |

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

---

## ผลกระทบต่อ dev

- **การ์ด Enterprise Registration Details:** ลบ field ISIC และ Capital account ทั้ง FE และ API response ของการ์ดนี้ · ไม่ต้อง map ค่าจาก eBRS
  - **Identity** = TIN, Name of registration holder, Entity type
  - **Registration** = Registered date, Status, Registered capital
  - **Location** = Province, District, Village
- **Label:** `ppMCount` = "Enterprise" / "ວິສາຫະກິດ"
- **ข้อความหน้าจอ:** ไม่มี "·" และไม่มีข้อความช่วงเวลา

## ❓ ยังค้าง

| No | ประเด็น | ถามใคร | สถานะ |
|:-:|---|---|:-:|
| 1 | แหล่งข้อมูลสถิติการจดทะเบียน (eBRS ส่งยอดรายเดือน หรือ RCMS คำนวณเอง) | BA / eBRS | ⏳ |
| 2 | "Dissolved" ตรงกับ code ไหนของ eBRS | BA | ⏳ |
| 3 | ปีแรกที่มีข้อมูลสถิติ | BA / eBRS | ⏳ |
| 4 | กฎห้ามใช้ "·" ใช้กับทั้งระบบ หรือเฉพาะหน้าที่ออกแบบใหม่ | BA / Design | ⏳ |
| 5 | ข้อความภาษาลาวของแท็บใหม่ (คำแปลชั่วคราว) | ทีม LO | ⏳ |

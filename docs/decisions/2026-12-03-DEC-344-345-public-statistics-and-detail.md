# DEC-344 – DEC-350 · หน้าสถิติ (แท็บสถิติการจดทะเบียน) และหน้ารายละเอียดวิสาหกิจสาธารณะ

> 📅 วันที่: 03/12/2026
> 📌 ต่อจาก: DEC-334 (หน้าสาธารณะ, ข้อ 4 หน้าสถิติ, ข้อ 5 หน้ารายละเอียด) · เลขล่าสุดในโค้ดก่อนหน้านี้คือ DEC-343
> 🖼️ ดีไซน์: Design canvas "RCMS /statistics – สถิติการจดทะเบียน" (หน้า Main = สถิติ, หน้า PublicDetail = รายละเอียด)
> 🔗 Screen id: `public-stats`, `public-stats-reg`, `public-stats-reg-yearly`, `public-detail`

---

## DEC-344 · หน้าสถิติมี 2 แท็บ: สถิติการชำระทุน | สถิติการจดทะเบียน

| ข้อ | การตัดสินใจ |
|---|---|
| 1 | หน้า Statistics (`publicStats`) มี 2 แท็บใต้หัวข้อ ใช้สไตล์ `sd-tabs` เดิม · **Capital payment statistics** = เนื้อหาเดิมทั้งหมด (KPI 4 ใบ + Capital payment status) และเปิดเป็นแท็บแรก · **Registration statistics** = แท็บใหม่ |
| 2 | ตัวกรองของแท็บใหม่ (การ์ดเดียวแนวนอน): **Compare by** = ปุ่มสลับ Yearly / Monthly (หน้าตาเหมือนปุ่มเลือกภาษา ລາວ / EN เพราะระบบไม่มี toggle switch) · **Year** = dropdown (แสดงเฉพาะ Monthly) · Yearly แสดงช่วง 2022 – 2026 · **Show data** = **dropdown** (Enterprise / Registered capital (M LAK)) · ปุ่ม Clear คืนค่าเริ่มต้น (Monthly, 2026, Registered capital) |
| 3 | ~~KPI 4 ใบ (Active / Newly registered / Dissolved / Net change)~~ **ตัดออก 03/12 13:38** แท็บนี้มีแค่ตัวกรองกับตาราง |
| 4 | ตาราง: แถว = สถานะ 3 กลุ่ม (Newly registered / Active / Dissolved) × **ประเภทนิติบุคคล 6 แบบ** ตาม Admin › Parameter `ENTERPRISE_TYPE` (Individual enterprise, Limited company, Single-member limited company, Public company, Ordinary partnership, Limited partnership) + แถว Total ของแต่ละกลุ่ม · คอลัมน์ = เดือน (Monthly) หรือปี (Yearly) + คอลัมน์ Total ท้ายสุด · คอลัมน์ Status / Enterprise type ตรึงไว้เมื่อเลื่อนแนวนอน |
| 5 | **Active เป็นยอดคงเหลือ ณ สิ้นงวด** ไม่ใช่ยอดสะสม → คอลัมน์ Total ของกลุ่ม Active แสดงยอดล่าสุด (ไม่บวกรวมเดือน) · หมายเหตุใต้ตารางถูกตัดใน DEC-346 |
| 6 | งวดที่ยังไม่มีข้อมูลแสดง "–" · ใน mockup "วันนี้" = 04/08/2026 ดังนั้นปี 2026 มีข้อมูล ม.ค. – ก.ค. · Yearly ปี 2026 = ม.ค. – ก.ค. (มีหมายเหตุ) |
| 7 | หน่วยทุนเป็น **ล้านกีบ (M LAK)** (รูปอ้างอิงเดิมเป็นล้านบาท / ปี พ.ศ. 2569 → ใช้ LAK / ค.ศ. 2026 ตามระบบลาว) |

## DEC-346 · ไม่แสดงข้อความช่วงเวลา และไม่ใช้ตัวคั่น "·" บนหน้าจอ (03/12/2026)

| ข้อ | การตัดสินใจ |
|---|---|
| 1 | เอาข้อความช่วงเวลา (เช่น "Jan – Jul 2026", "Balance at end of …") ออกจากหัวตาราง, บรรทัดล่างของ KPI และหมายเหตุใต้ตาราง เพราะตัวกรองบอกช่วงอยู่แล้ว และไม่ต้องคอยเปลี่ยนข้อความตามเดือน |
| 2 | KPI Active เหลือบรรทัดล่าง "Balance at period end" (ไม่มีวันที่) · Newly registered / Dissolved ไม่มีบรรทัดล่าง · Net change คง "Newly registered − dissolved" |
| 3 | ตัดหมายเหตุ "2026 = January to July (year to date)" ของโหมด Yearly |
| 4 | **ห้ามใช้ตัวคั่น "·"** ในข้อความบนหน้าจอที่ออกแบบใหม่ · subtitle ตาราง = "Registered capital in million LAK, by status and enterprise type" / "Number of enterprises, by status and enterprise type" · footer ของหน้า public วาง 2 ข้อความข้างกันแทน "Ministry … · Data as of …" |
| 5 | ตัดหมายเหตุใต้ตารางทั้งหมด ("Active" = balance…, "–" = no data…, Source: eBRS…) · กฎ Active = ยอดคงเหลือยังใช้ในการคำนวณ (ดู FSD 6.1) |

## DEC-347 · Period ของโหมด Yearly เป็น Year Range Picker (03/12/2026)

| ข้อ | การตัดสินใจ |
|---|---|
| 1 | Period ใช้ช่องเลือกช่วงปีแบบ antd `DatePicker.RangePicker picker="year"` แทน dropdown ค่าคงที่ |
| 2 | ช่วงยาวสุด **4 ปี** (ปีสิ้นสุด + ย้อนได้ไม่เกิน 3 ปี เช่น 2023–2026) · ค่าเริ่มต้น = 4 ปีล่าสุด · ปีที่ไม่มีข้อมูลเลือกไม่ได้ · (แก้ 03/12 12:31: รอบแรกทำผิดเป็น 5 ปี) |
| 3 | ปุ่ม Clear คืน Period เป็น 4 ปีล่าสุดด้วย |

## DEC-348 · Compare by เป็น dropdown (03/12/2026)

| ข้อ | การตัดสินใจ |
|---|---|
| 1 | Compare by เปลี่ยนจากปุ่มสลับ (segmented) เป็น dropdown แบบเดียวกับ Year และ Show data · ตัวเลือก Monthly / Yearly · ค่าเริ่มต้น Monthly (แทน DEC-344 ข้อ 2 ส่วน Compare by) |

## DEC-350 · ตัวเลือก Show data: "Enterprise" (03/12/2026)

| ข้อ | การตัดสินใจ |
|---|---|
| 1 | ตัวเลือกแรกของ dropdown Show data เปลี่ยนจาก "No. of enterprises" เป็น **"Enterprise"** (LO: ວິສາຫະກິດ) · อีกตัวเลือกคง "Registered capital (M LAK)" |

## DEC-349 · หน้า detail: แถบน้ำเงินอยู่ในการ์ด และตัด ISIC / Capital account (03/12/2026 15:07)

| ข้อ | การตัดสินใจ |
|---|---|
| 1 | หน้ารายละเอียดสาธารณะ: ลิงก์ Back อยู่เหนือการ์ด · แถบน้ำเงิน (ไอคอน + ชื่อ 2 ภาษา) ย้ายเข้าไปอยู่ด้านบน**ในการ์ด** Enterprise Registration Details (แทน DEC-345 ข้อ 1 และ 3 ที่เป็นแถบเต็มจอ + การ์ดยกขึ้น 24px) |
| 2 | หัวคอลัมน์ในการ์ดสาธารณะ = กล่องไอคอน + ชื่อหัวข้อตัวหนา · label Remark ไม่ใช่ตัวพิมพ์ใหญ่ |
| 3 | **ตัด ISIC และ Capital account ออกจากการ์ด Enterprise Registration Details ทุกที่** เหตุผล: **eBRS ไม่ส่งข้อมูล 2 ค่านี้มาให้ RCMS** จึงไม่มีแหล่งข้อมูลจะแสดง · (หน้าสาธารณะ, หน้าเจ้าหน้าที่ / Owner และการ์ดย่อแบบพับได้) · Identity = TIN, ผู้ถือทะเบียน, ประเภท · Registration = วันที่, สถานะ, ทุนจดทะเบียน |

## DEC-345 · ปรับหน้ารายละเอียดวิสาหกิจสาธารณะ (`publicDetail`)

| ข้อ | การตัดสินใจ |
|---|---|
| 1 | แถบสีน้ำเงิน (gradient เดียวกับหน้า hero) ใต้ header: ปุ่ม Back, ไอคอนอาคาร, ชื่อวิสาหกิจภาษาปัจจุบัน และชื่ออีกภาษาด้านล่าง |
| 2 | **ข้อมูลแต่ละอย่างแสดงครั้งเดียวในหน้า** · ไม่มี chip TIN / ประเภท / ISIC / สถานะในแถบ · ไม่มีการ์ดตัวเลขสรุป 4 ใบ (Registered capital, Registered date, Entity type, Province) เพราะซ้ำกับการ์ดรายละเอียด |
| 3 | การ์ด Enterprise Registration Details ใบเดียว ยกขึ้นทับแถบ **24px** (เดิมในดีไซน์รอบแรก 48px ดูลอยเกินไป) · 3 คอลัมน์กว้างเท่ากัน คั่นด้วยเส้นตั้ง · "Last synced" อยู่ที่หัวการ์ดที่เดียว |
| 4 | จัดกลุ่มใหม่ให้สมดุล (ISIC / Capital account ถูกตัดใน DEC-349): **Identity** = TIN, Name of registration holder, Entity type · **Registration** = Registered date, Status, Registered capital · **Location** = Province, District, Village · ชื่อ Lao / English ไม่อยู่ในการ์ด (เป็นหัวหน้าแล้ว) |
| 5 | Remark เป็นแถบสีเหลืองอ่อน (`--accent-lite`) เต็มความกว้างใต้ 3 คอลัมน์ |
| 6 | กล่อง Notes 2 คอลัมน์บนจอกว้าง (1 คอลัมน์บนจอแคบ) · ไม่มีลิงก์หลักเกณฑ์ (ตาม Black 02/12) |
| 7 | การ์ดของหน้าเจ้าหน้าที่ / Owner ไม่เปลี่ยน (ใช้ `regDetailCard(e, { pub: true })` เฉพาะหน้าสาธารณะ) |

---

## ❓ Open questions

| No | ประเด็น | ถามใคร | สถานะ |
|----|---------|--------|:-----:|
| 1 | แหล่งข้อมูลสถิติการจดทะเบียน (eBRS ส่งยอดรายเดือนต่อประเภทได้ไหม / RCMS คำนวณเอง) · ตัวเลขใน mockup เป็นค่าจำลองทั้งหมด (Individual enterprise, Single-member limited company, โหมดจำนวนนิติบุคคล และทุกปีที่ไม่ใช่ 2026) | BA / eBRS | ⏳ |
| 2 | สถานะ "Dissolved" ตรงกับ code ไหนของ eBRS (`DEACTIVATED`? มี Dissolved / Divided แยกหรือไม่ — ดู note รีวิว 06/11) · ควรมี Suspended / Under liquidation ในตารางด้วยไหม | BA | ⏳ |
| 3 | ข้อความ LO ของแท็บใหม่และชื่อประเภทนิติบุคคลภาษาลาว (โดยเฉพาะ Ordinary / Limited partnership) เป็นคำแปลชั่วคราว | ทีม LO | ⏳ |
| 4 | ช่วงปีของ Yearly ควรเลือกได้หรือคงที่ 5 ปีล่าสุด | BA | ✅ เลือกได้ ไม่เกิน 4 ปี (DEC-347) |
| 5 | ต้องการปุ่ม Export ไหม (ถูกตัดออกจากดีไซน์ 03/12) | BA | ⏳ |

## ไฟล์ที่แก้

- `screens/public-portal.js` — แท็บ + `regTab()` (ตัวกรอง, KPI, ตาราง) + `ppDetail` ใหม่ + bind ของตัวกรอง
- `screens/public-portal.css` — สไตล์ตัวกรอง / ตาราง / แถบน้ำเงิน / การ์ด `reg-pub`
- `screens/enterprise-detail.js` — `regDetailCard` รองรับ `opt.pub`
- `screens/public-portal.states.js`, `screens/_order.json` — state `public-stats-reg`, `public-stats-reg-yearly`

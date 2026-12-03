# RCMS Public Portal: รายการแก้ไขหน้าสถิติ (Registration statistics)

> 📅 วันที่: 03/12/2026
> 🎯 สำหรับ: Dev (FE / BE), QA
> 📌 เทียบกับ: FSD v1.0 → v1.4 ([public-statistics-and-detail.md](public-statistics-and-detail.md))
> 🔗 Decision: DEC-346, DEC-347, DEC-348 ([decision log](../decisions/2026-12-03-DEC-344-345-public-statistics-and-detail.md))
> 🖼️ ดีไซน์: Design canvas "RCMS /statistics – สถิติการจดทะเบียน" (artboard **Main**)
> 💻 Mockup อ้างอิง: PR #4 ใน `mpcndr/rcms-demo` · screen id `public-stats-reg`, `public-stats-reg-yearly`

ถ้าเริ่มทำจาก FSD v1.0 ไปแล้ว ให้แก้ตามรายการนี้ ถ้ายังไม่เริ่ม ใช้ FSD v1.4 ได้เลย (รวมทุกข้อแล้ว)

---

## สรุป

| No | เรื่อง | ที่มา | ขนาดงาน |
|:-:|---|:-:|:-:|
| 1 | เอาข้อความช่วงเวลา (เช่น "Jan – Jul 2026") ออกทุกจุด | DEC-346 | S |
| 2 | ห้ามใช้ตัวคั่น "·" ในข้อความบนหน้าจอ | DEC-346 | S |
| 3 | เอาหมายเหตุใต้ตารางออกทั้งหมด | DEC-346 | XS |
| 4 | Period (โหมด Yearly) เปลี่ยนเป็น Year Range Picker เลือกได้ไม่เกิน 4 ปี | DEC-347 | M |
| 5 | Compare by เปลี่ยนจากปุ่มสลับเป็น dropdown | DEC-348 | XS |

---

## 1. เอาข้อความช่วงเวลาออก (DEC-346)

ตัวกรองบอกช่วงอยู่แล้ว จึงไม่ต้องแสดงซ้ำ และไม่ต้องคอยเปลี่ยนข้อความตามเดือน

| จุด | v1.0 (เดิม) | v1.3 (ใหม่) |
|---|---|---|
| หัวตาราง | "Monthly registration statistics · Jan – Jul 2026" | "Monthly registration statistics" / "Yearly registration statistics" |
| KPI Active enterprises บรรทัดล่าง | "Balance at end of Jan – Jul 2026" | "Balance at period end" (ຍອດທ້າຍໄລຍະ) |
| KPI Newly registered บรรทัดล่าง | "Jan – Jul 2026" | ไม่มีบรรทัดล่าง |
| KPI Dissolved บรรทัดล่าง | "Jan – Jul 2026" | ไม่มีบรรทัดล่าง |
| KPI Net change บรรทัดล่าง | "Newly registered − dissolved" | ไม่เปลี่ยน |
| หมายเหตุ Yearly | "2026 = January to July (year to date)." | ลบออก |

**ลบ label:** `ppKEndOf`, `ppFnYtd`

## 2. ห้ามใช้ตัวคั่น "·" (DEC-346)

กฎใหม่: ข้อความที่ผู้ใช้เห็นบนหน้าจอใหม่ ห้ามใช้ "·" ให้ใช้ประโยคปกติ วงเล็บ หรือวาง 2 ข้อความแยกกันแทน

| จุด | v1.0 (เดิม) | v1.3 (ใหม่) |
|---|---|---|
| ใต้หัวตาราง (Registered capital) | "By status and enterprise type · Unit: registered capital, million LAK" | "Registered capital in million LAK, by status and enterprise type" / "ທຶນຈົດທະບຽນ (ລ້ານກີບ) ແຍກຕາມສະຖານະ ແລະ ປະເພດວິສາຫະກິດ" |
| ใต้หัวตาราง (No. of enterprises) | "By status and enterprise type · Unit: number of enterprises" | "Number of enterprises, by status and enterprise type" / "ຈຳນວນວິສາຫະກິດ ແຍກຕາມສະຖານະ ແລະ ປະເພດວິສາຫະກິດ" |
| Footer หน้า public | "Ministry of Industry and Commerce · Data as of 04/08/2026" | 2 ข้อความวางข้างกัน: "Ministry of Industry and Commerce" กับ "Data as of 04/08/2026" (flex, จัดกลาง, gap `4px 24px`, wrap ได้) |

**ลบ label:** `ppTblSub`, `ppUCount`, `ppUCap` → **เพิ่ม:** `ppSubCount`, `ppSubCap`

> ⚠️ Footer ใช้ร่วมกันทุกหน้า public (hero ไม่ได้ใช้ footer นี้) จึงเปลี่ยนทุกหน้า
> ⏳ ยังไม่แก้: หัวข้อ donut "Payment period · Overdue" ในแท็บ Capital payment (ใช้ร่วมกับ dashboard เจ้าหน้าที่) บน canvas เป็น "Payment period (Overdue)" แล้ว รอยืนยันว่าจะเปลี่ยนในระบบด้วยไหม

## 3. เอาหมายเหตุใต้ตารางออก (DEC-346)

ลบทั้ง 3 บรรทัด:
- "Active" = balance at the end of each period; its total column shows the latest balance.
- "–" = no data yet for that period.
- Source: eBRS registration data synced to RCMS.

**ลบ label:** `ppFn1`, `ppFn2`, `ppFn3` · **ลบ CSS:** `.pp-rfn`

> กฎการคำนวณ **ไม่เปลี่ยน**: Active ยังเป็นยอดคงเหลือ ณ สิ้นงวด (ห้ามบวกรวม) และงวดที่ไม่มีข้อมูลยังแสดง "–" แค่ไม่อธิบายบนหน้าจอ (ดู FSD ข้อ 6.1)

## 4. Period เป็น Year Range Picker (DEC-347)

| | v1.0 (เดิม) | v1.3 (ใหม่) |
|---|---|---|
| Component | Dropdown ค่าคงที่ "2022 – 2026" | antd `DatePicker.RangePicker picker="year"` |
| ค่าเริ่มต้น | — | `[ปีปัจจุบัน − 3, ปีปัจจุบัน]` (เช่น 2023 → 2026) |
| ความยาวช่วง | คงที่ 5 ปี | เลือกเองได้ **ไม่เกิน 4 ปี** (ปีสิ้นสุด + ย้อนได้ไม่เกิน 3 ปี) |
| ปุ่ม Clear | ไม่แตะ Period | คืน Period เป็นค่าเริ่มต้นด้วย |

**พฤติกรรม**
- แสดงเฉพาะเมื่อ Compare by = Yearly (Monthly ยังใช้ dropdown Year เหมือนเดิม)
- panel แสดงปีทีละทศวรรษ (12 ช่อง) เลื่อนด้วย « »
- กดปีไหนก่อนก็ได้ ระบบเรียงให้เอง (from ≤ to)
- ปีที่กดไม่ได้:
  - ปีที่ไม่มีข้อมูล (ก่อนปีแรกที่มีข้อมูล และหลังปีปัจจุบัน)
  - หลังเลือกปีแรกแล้ว ปีที่ห่างจากปีนั้นเกิน 3 ปี
- ใต้ panel มีข้อความ "Select up to 4 years" / "ເລືອກໄດ້ບໍ່ເກີນ 4 ປີ"
- กดนอก panel หรือ Esc ระหว่างเลือก = ปิด ช่วงเดิมไม่เปลี่ยน
- ไม่มีปุ่มล้างในช่อง (`allowClear={false}`) ใช้ปุ่ม Clear ของการ์ดแทน
- คอลัมน์ตาราง = ทุกปีในช่วง + Total

**ตัวอย่างโค้ด (React + antd + dayjs)**

```tsx
const MAX_BACK = 3; // ย้อนได้ไม่เกิน 3 ปี = ช่วงยาวสุด 4 ปี
const [range, setRange] = useState<[Dayjs, Dayjs]>([dayjs().subtract(MAX_BACK, 'year'), dayjs()]);
const [first, setFirst] = useState<Dayjs | null>(null);

<DatePicker.RangePicker
  picker="year"
  allowClear={false}
  value={range}
  onCalendarChange={(v) => setFirst(v?.[0] ?? v?.[1] ?? null)}
  onOpenChange={(open) => !open && setFirst(null)}
  onChange={(v) => v && setRange([v[0]!, v[1]!])}
  disabledDate={(d) =>
    d.year() < FIRST_DATA_YEAR ||            // [UNCLEAR] ปีแรกที่มีข้อมูล
    d.year() > dayjs().year() ||
    (first != null && Math.abs(d.year() - first.year()) > MAX_BACK)
  }
  renderExtraFooter={() => t('ppRpHint')}   // "Select up to 4 years"
/>
```

**เพิ่ม label:** `ppRpEnd` (End year / ປີສິ້ນສຸດ), `ppRpPrev`, `ppRpNext`, `ppRpHint` (Select up to 4 years / ເລືອກໄດ້ບໍ່ເກີນ 4 ປີ)

**ผลต่อ API** (ข้อเสนอใน FSD ข้อ 8): โหมด Yearly ต้องส่งช่วงปี เช่น `?mode=yearly&from=2022&to=2026&metric=count` และ BE ควรปฏิเสธช่วงที่เกิน 4 ปี

## 5. Compare by เป็น dropdown (DEC-348)

| | v1.0 (เดิม) | v1.3 (ใหม่) |
|---|---|---|
| Component | Segmented control 2 ปุ่ม (Yearly / Monthly) | Dropdown (antd `Select`) แบบเดียวกับ Year และ Show data |
| ตัวเลือก | Yearly, Monthly | **Monthly**, Yearly (เรียง Monthly ก่อน) |
| ค่าเริ่มต้น | Monthly | Monthly (ไม่เปลี่ยน) |

- เปลี่ยนค่า → ช่องถัดไปสลับเป็น Year (Monthly) หรือ Period (Yearly) ทันที และถ้า panel ของ Period เปิดอยู่ให้ปิด
- **ลบ CSS:** `.pp-seg` · label เดิมใช้ต่อ (`ppCmp`, `ppMonthly`, `ppYearly`)

---

## ✅ Checklist ให้ QA

- [ ] หัวตาราง, KPI และใต้ตารางไม่มีข้อความช่วงเวลา (เช่น "Jan – Jul 2026")
- [ ] ข้อความบนหน้าสถิติ (EN + ລາວ) และ footer ไม่มีตัว "·"
- [ ] ใต้ตารางไม่มีหมายเหตุ
- [ ] Active ในคอลัมน์ Total ยังเป็นค่างวดล่าสุด และงวดที่ไม่มีข้อมูลยังเป็น "–"
- [ ] Compare by, Year และ Show data เป็น dropdown ทั้งหมด (Monthly อยู่บนสุดของ Compare by)
- [ ] Yearly: Period ค่าเริ่มต้น = 4 ปีล่าสุด (เช่น 2023 → 2026)
- [ ] เลือกปีแรกแล้ว ปีที่ห่างเกิน 3 ปีกดไม่ได้ (เลือกได้ไม่เกิน 4 ปี) และปีอนาคตกดไม่ได้
- [ ] เลือก 2020 → 2023 แล้วตารางมีคอลัมน์ 2020, 2021, 2022, 2023, Total
- [ ] กดนอก panel หรือ Esc ระหว่างเลือก ช่วงเดิมไม่เปลี่ยน
- [ ] Clear → Monthly, ปีปัจจุบัน, Registered capital, Period = 4 ปีล่าสุด

## ❓ ยังต้องตอบ

| No | ประเด็น | ถามใคร | สถานะ |
|:-:|---|---|:-:|
| 1 | ปีแรกที่มีข้อมูลสถิติการจดทะเบียน (กำหนด `FIRST_DATA_YEAR`) | BA / eBRS | ⏳ |
| 2 | เปลี่ยน "Payment period · Overdue" ในระบบเป็น "Payment period (Overdue)" ด้วยไหม (กระทบ dashboard เจ้าหน้าที่) | BA | ⏳ |
| 3 | กฎห้ามใช้ "·" ใช้กับทั้งระบบ หรือเฉพาะหน้าที่ออกแบบใหม่ | BA / Design | ⏳ |

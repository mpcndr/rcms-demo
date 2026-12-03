# RCMS — Functional Specification Document
# Public Portal: หน้าสถิติ (/statistics) และหน้ารายละเอียดวิสาหกิจ

> 📅 Last updated: 03/12/2026
> ✍️ เขียนโดย: Claude (จากดีไซน์ที่ตกลงกันวันที่ 03/12/2026)
> 📌 Version: 1.6 (03/12: DEC-346 ตัดข้อความช่วงเวลา / ตัวคั่น / หมายเหตุ · DEC-347 Period เป็น Year Range Picker · DEC-348 Compare by เป็น dropdown · แก้ Period สูงสุด 4 ปี · ตารางชิดขอบการ์ด · หน้า detail แถบน้ำเงินในการ์ด + ตัด ISIC / Capital account)
> 🎯 ผู้อ่าน: Dev (FE / BE), QA
> 🔗 Decision: [DEC-344 – DEC-348](../decisions/2026-12-03-DEC-344-345-public-statistics-and-detail.md)
> 🖼️ ดีไซน์: Design canvas "RCMS /statistics – สถิติการจดทะเบียน" (artboard **Main** = หน้าสถิติ, **PublicDetail** = หน้ารายละเอียด)
> 🧪 Mockup ที่เล่นได้ (PR #1): screen id `public-stats`, `public-stats-reg`, `public-stats-reg-yearly`, `public-detail`
> 💻 โค้ดอ้างอิงใน mockup: `screens/public-portal.js` (`X.ppStats`, `regTab`, `X.ppDetail`), `screens/enterprise-detail.js` (`regDetailCard(e, { pub: true })`), `screens/public-portal.css`

---

## 📑 Table of Contents

- [1. Overview](#1-overview)
- [2. User Roles & Permissions](#2-user-roles--permissions)
- [3. Screen Flow](#3-screen-flow)
- [4. Screen Detail](#4-screen-detail)
  - [4.1 Statistics](#41-statistics)
    - [4.1.1 Statistics — Page shell + Tabs](#411-statistics--page-shell--tabs)
    - [4.1.2 Tab: Capital payment statistics](#412-tab-capital-payment-statistics)
    - [4.1.3 Tab: Registration statistics](#413-tab-registration-statistics)
  - [4.2 Enterprise detail](#42-enterprise-detail)
    - [4.2.1 Public enterprise detail](#421-public-enterprise-detail)
- [5. Case by Case](#5-case-by-case)
- [6. Business Rules](#6-business-rules)
- [7. UI States](#7-ui-states)
- [8. Data Contract (ข้อเสนอสำหรับ BE)](#8-data-contract-ข้อเสนอสำหรับ-be)
- [9. Design Tokens & Layout](#9-design-tokens--layout)
- [10. Acceptance Criteria](#10-acceptance-criteria)
- [11. Assumptions & Dependencies](#11-assumptions--dependencies)
- [12. Open Questions](#12-open-questions)

---

## 🎯 1. Overview

หน้า public ของ RCMS เปิดให้ทุกคนดูได้โดยไม่ต้อง login มี 2 งานในเอกสารนี้:

1. **หน้าสถิติ (`/statistics`)** แยกเป็น 2 แท็บ
   - **Capital payment statistics** (สถิติการชำระทุน): เนื้อหาเดิม **ไม่เปลี่ยน**
   - **Registration statistics** (สถิติการจดทะเบียน): **ใหม่** แสดงจำนวนวิสาหกิจ หรือทุนจดทะเบียน แยกตามสถานะ (จดทะเบียนใหม่ / ดำเนินกิจการอยู่ / เลิกกิจการ) และประเภทนิติบุคคล 6 แบบ เปรียบเทียบรายเดือนหรือรายปี
2. **หน้ารายละเอียดวิสาหกิจ (public)**: ข้อมูลเดิมครบ **ปรับเฉพาะหน้าตา** และไม่แสดงข้อมูลซ้ำในหน้า

ภาษา: EN / ລາວ (สลับที่ header) · ใช้ design token เดิมของ RCMS (ดูข้อ 9)

---

## 🔐 2. User Roles & Permissions

### 2.1 Role Overview

| Role | เข้าได้ | ทำได้ | ทำไม่ได้ |
|------|:------:|-------|---------|
| Public (ไม่ได้ login) | ✅ | ดูสถิติ, เลือกตัวกรอง, ดูรายละเอียดวิสาหกิจ | แก้ไขข้อมูลใด ๆ |
| ผู้ใช้ที่ login แล้ว (ทุก role) | ✅ | เหมือน Public | — |

### 2.2 Object Permission List

> หน้า public ไม่ใช้ Object Code (ไม่ต้อง login ตาม DEC-334)
> ⚠️ [UNCLEAR] ถ้าระบบจริงต้องการ Object Code สำหรับ public route → ยืนยันกับ BA

---

## 🗺️ 3. Screen Flow

```mermaid
flowchart TD
    H["🏠 Public home (hero)"]
    R["🔎 Search results"]
    D["🏢 Enterprise detail (public)"]
    S1["📊 Statistics · Capital payment (default)"]
    S2["📊 Statistics · Registration"]

    H -->|"เมนู Statistics / ลิงก์ View all statistics"| S1
    R -->|"เมนู Statistics"| S1
    S1 -->|"กดแท็บ Registration statistics"| S2
    S2 -->|"กดแท็บ Capital payment statistics"| S1
    S2 -->|"เปลี่ยนตัวกรอง → ตาราง + KPI คำนวณใหม่"| S2
    H -->|"ค้นหา ≥ 3 ตัวอักษร"| R
    R -->|"คลิกแถววิสาหกิจ"| D
    D -->|"← Back (คงคำค้นเดิม)"| R
    S1 -->|"เมนู Search enterprises"| H
```

---

## 📱 4. Screen Detail

> Field table: No | Field Name | Object Type | M/O | Description / Action / Validation
> M = Mandatory · O = Optional · ข้อความในวงเล็บ = (EN / ລາວ)

---

### 4.1 Statistics

#### 4.1.1 Statistics — Page shell + Tabs

**URL:** `/statistics` · [UNCLEAR] ใช้ query string เก็บแท็บ/ตัวกรองไหม (ข้อเสนอ: `?tab=registration&mode=monthly&year=2026&metric=capital` เพื่อแชร์ลิงก์ได้)
**เข้าจาก:** เมนู header "Statistics" · ลิงก์ "View all statistics →" ใต้ KPI หน้า hero

| No | Field Name | Object Type | M/O | Description / Action / Validation |
|----|------------|:-----------:|:---:|-----------------------------------|
| 1 | Public header | Header | — | ใช้ของเดิม: โลโก้ + RCMS, เมนู "Search enterprises \| Statistics" (Statistics active), สลับภาษา ລາວ/EN, ปุ่ม Log in |
| 2 | Page title (Nationwide overview / ພາບລວມທົ່ວປະເທດ) | Label | — | ข้างกันแสดง "Data as of `<วันที่>`" (ตัวเลขฟอนต์ mono) |
| 3 | Page subtitle | Label | — | เปลี่ยนตามแท็บ: แท็บชำระทุน = "Registered capital and capital payment status of all enterprises in Lao PDR" · แท็บจดทะเบียน = "Enterprise registrations by status and enterprise type, nationwide in Lao PDR" / "ການຈົດທະບຽນວິສາຫະກິດ ແຍກຕາມສະຖານະ ແລະ ປະເພດວິສາຫະກິດ ທົ່ວ ສປປ ລາວ" |
| 4 | Tab: Capital payment statistics (ສະຖິຕິການຊຳລະທຶນ) | Tab | — | **แท็บเริ่มต้น** · กด → แสดง 4.1.2 |
| 5 | Tab: Registration statistics (ສະຖິຕິການຈົດທະບຽນ) | Tab | — | กด → แสดง 4.1.3 · แท็บ active = ตัวหนังสือ `--m` + เส้นใต้ 2px `--m` (สไตล์ `sd-tabs` เดิม) |
| 6 | Footer | Label | — | 2 ข้อความวางข้างกัน (gap 24px) ไม่มีตัวคั่น: "Ministry of Industry and Commerce" กับ "Data as of `<วันที่>`" |

---

#### 4.1.2 Tab: Capital payment statistics

**ไม่เปลี่ยนจากเดิม**: KPI 4 ใบ (Enterprises, Complete, Overdue, Suspended) + panel "Capital payment status" (ทุนตามประเภท 4 ใบ + donut สถานะการชำระ + donut ระยะเวลา Overdue)

---

#### 4.1.3 Tab: Registration statistics

**URL:** `/statistics?tab=registration` ([UNCLEAR] ดู 4.1.1)

**A. Filter card** (การ์ดขาวแนวนอน 1 แถว, wrap บนจอแคบ)

| No | Field Name | Object Type | M/O | Description / Action / Validation |
|----|------------|:-----------:|:---:|-----------------------------------|
| A1 | Compare by (ປຽບທຽບຕາມ) | Dropdown | M | ตัวเลือก **Monthly (ລາຍເດືອນ)** / **Yearly (ລາຍປີ)** · ค่าเริ่มต้น = **Monthly** · หน้าตาเหมือน dropdown Year และ Show data (DEC-348 เดิมเป็น segmented) · เปลี่ยนค่า → ช่องที่ 2 สลับเป็น Year (Monthly) หรือ Period (Yearly) ทันที |
| A2 | Year (ປີ) | Dropdown | M | **แสดงเฉพาะ Monthly** · ตัวเลือก: ปีที่มีข้อมูล เรียงใหม่ → เก่า (mockup: 2026–2022) · ค่าเริ่มต้น = ปีปัจจุบัน · เปลี่ยนค่า → คำนวณใหม่ทันที (ไม่มีปุ่ม Search) |
| A3 | Period (ໄລຍະ) | **Year Range Picker** (antd `DatePicker.RangePicker picker="year"`) | M | **แสดงเฉพาะ Yearly** แทน A2 · ค่าเริ่มต้น = `[ปีปัจจุบัน − 3, ปีปัจจุบัน]` (เช่น 2023 → 2026) · **ช่วงยาวสุด 4 ปี (ปีสิ้นสุด + ย้อนได้ไม่เกิน 3 ปี)** · `disabledDate`: ปีที่ไม่มีข้อมูล (ก่อนปีแรกที่มีข้อมูล / หลังปีปัจจุบัน) และหลังเลือกปีแรกแล้ว ปีที่ห่างเกิน 3 ปี · เลือกปีไหนก่อนก็ได้ (เรียงให้เอง) · ใต้ panel มีข้อความ "Select up to 4 years" (ເລືອກໄດ້ບໍ່ເກີນ 4 ປີ) · กดนอก panel หรือ Esc = ปิดโดยไม่เปลี่ยนช่วง · ไม่มีปุ่ม clear ในช่อง (ใช้ Clear ของการ์ด) · mockup: ปีที่มีข้อมูล 2019–2026 |
| A4 | Show data (ຂໍ້ມູນທີ່ສະແດງ) | **Dropdown** | M | ตัวเลือก: **No. of enterprises** (ຈຳນວນວິສາຫະກິດ) / **Registered capital (M LAK)** (ທຶນຈົດທະບຽນ (ລ້ານກີບ)) · ค่าเริ่มต้น = Registered capital · เปลี่ยนค่า → KPI + ตารางเปลี่ยนหน่วยทันที |
| A5 | Clear (ລ້າງ) | Button (ghost) | — | ชิดขวา · กด → คืนค่าเริ่มต้น (Monthly, ปีปัจจุบัน, Registered capital, Period = 4 ปีล่าสุด) |

**B. KPI strip** (4 ใบ กว้างเท่ากัน · จอ < 900px เป็น 2×2) — ใช้ component chip เดิม (`sd-chip`)

| No | Field Name | Object Type | M/O | Description / Action / Validation |
|----|------------|:-----------:|:---:|-----------------------------------|
| B1 | Active enterprises (ວິສາຫະກິດທີ່ດຳເນີນກິດຈະການ) | KPI chip (total, พื้น `--m`) | — | ค่า = ยอด Active **ณ สิ้นงวดล่าสุดที่มีข้อมูล** (รวมทุกประเภท) · บรรทัดล่าง "Balance at period end" (ຍອດທ້າຍໄລຍະ) |
| B2 | Newly registered (ຈົດທະບຽນໃໝ່) | KPI chip | — | ผลรวมจดทะเบียนใหม่ทั้งช่วงที่เลือก · จุดสี `#3BBB8F` · ตัวเลขสี `#137A41` · ไม่มีบรรทัดล่าง |
| B3 | Dissolved (ເລີກກິດຈະການ) | KPI chip | — | ผลรวมเลิกกิจการทั้งช่วงที่เลือก · จุด `#CF5C71` · ตัวเลข `#C8202E` · ไม่มีบรรทัดล่าง |
| B4 | Net change (ປ່ຽນແປງສຸດທິ) | KPI chip | — | = B2 − B3 · ขึ้นต้นด้วย `+` เมื่อ ≥ 0 · จุด `#8590D3` · ตัวเลข `--m` · บรรทัดล่าง "Newly registered − dissolved" |

หน่วยข้างตัวเลข: `enterprises` / `ວິສາຫະກິດ` หรือ `M LAK` / `ລ້ານກີບ` ตาม A4
**ไม่แสดงข้อความช่วงเวลา** (เช่น "Jan – Jul 2026") ใน KPI, หัวตาราง หรือหมายเหตุ เพราะตัวกรองบอกอยู่แล้ว (DEC-346)

**C. Table panel**

| No | Field Name | Object Type | M/O | Description / Action / Validation |
|----|------------|:-----------:|:---:|-----------------------------------|
| C1 | Panel title | Label | — | Monthly: "Monthly registration statistics" (ສະຖິຕິການຈົດທະບຽນລາຍເດືອນ) · Yearly: "Yearly registration statistics" (ສະຖິຕິການຈົດທະບຽນລາຍປີ) · ไม่ต่อท้ายช่วงเวลา |
| C2 | Panel subtitle | Label | — | No. of enterprises: "Number of enterprises, by status and enterprise type" (ຈຳນວນວິສາຫະກິດ ແຍກຕາມສະຖານະ ແລະ ປະເພດວິສາຫະກິດ) · Registered capital: "Registered capital in million LAK, by status and enterprise type" (ທຶນຈົດທະບຽນ (ລ້ານກີບ) ແຍກຕາມສະຖານະ ແລະ ປະເພດວິສາຫະກິດ) |
| C3 | Column: Status (ສະຖານະ) | Table column (sticky ซ้าย) | — | กว้าง 140px · ตรึงไว้ตอนเลื่อนแนวนอน · 1 cell ต่อกลุ่ม (rowspan = 7) · แสดงจุดสี + ชื่อสถานะ (ตัวหนา) + คำอธิบายเล็กใต้ (ดู 6.2) |
| C4 | Column: Enterprise type (ປະເພດວິສາຫະກິດ) | Table column (sticky ซ้ายถัดจาก C3) | — | กว้างขั้นต่ำ 200px · 6 แถวตามลำดับ `ENTERPRISE_TYPE` (ดู 6.3) + แถว **Total (ລວມ)** |
| C5 | Period columns | Table columns | — | Monthly = 12 คอลัมน์ `Jan 26 … Dec 26` (LO: `ມ.ກ. 26 …`) · Yearly = `2022 … 2026` · ตัวเลขชิดขวา ฟอนต์ mono · งวดที่ยังไม่มีข้อมูลแสดง **"–"** สีจาง `#B4B9CC` |
| C6 | Column: Total (ລວມ) | Table column | — | หัว = "Total `<ปี>`" (Monthly) / "Total" (Yearly) · พื้น `#FAFBFD` + เส้นซ้าย · Newly / Dissolved = ผลรวม · **Active = ค่างวดล่าสุดที่มีข้อมูล (ไม่บวกรวม)** |
| C7 | Total row (ต่อกลุ่ม) | Table row | — | ผลรวม 6 ประเภทต่องวด · พื้น `--m-lite` ตัวหนังสือ `--m` ตัวหนา · cell Total ของแถวนี้พื้น `#E3E6F6` · งวดที่ไม่มีข้อมูล = "–" |
| C8 | Number format | — | — | Registered capital: ทศนิยม 2 ตำแหน่ง มี comma (`22,912.14`) · No. of enterprises: จำนวนเต็มมี comma (`1,180`) |
| C9 | Footnotes | — | — | **ไม่มีหมายเหตุใต้ตาราง** (DEC-346) · กฎ Active = ยอดคงเหลือ ยังใช้ตามข้อ 6.1 แต่ไม่ต้องอธิบายบนหน้าจอ |
| C10 | Table layout + horizontal scroll | Container | — | **ตารางชิดขอบการ์ดซ้าย ขวา และล่าง (ไม่มี padding ข้าง)** · หัวการ์ด (C1, C2) มี padding `16px 20px 12px` · ระหว่างหัวการ์ดกับตารางมีเส้น `--line` 1px · ตารางอยู่ในกล่อง `overflow-x:auto` · จอ < 700px คอลัมน์ Status เลิก sticky และ Enterprise type sticky ที่ left:0 |

---

### 4.2 Enterprise detail

#### 4.2.1 Public enterprise detail

**URL:** [UNCLEAR] (ข้อเสนอ `/enterprise/:tin`)
**เข้าจาก:** คลิกแถวในผลค้นหา
**Layout (แก้ 03/12 15:07):** ลิงก์ Back อยู่เหนือการ์ด · **การ์ดเดียว** มีแถบน้ำเงินอยู่ด้านบนในการ์ด → หัวการ์ด → 3 คอลัมน์ → แถบ Remark · ใต้การ์ดเป็นกล่อง Notes · เนื้อหากว้างสุด 1200px

**A. Back**

| No | Field Name | Object Type | M/O | Description / Action / Validation |
|----|------------|:-----------:|:---:|-----------------------------------|
| A1 | ← Back (ກັບຄືນ) | Button (text) | — | อยู่เหนือการ์ด ชิดซ้าย · สี `--muted` hover `--m` + underline · กด → กลับผลค้นหา **คงคำค้นและหน้าเดิม** |

**B. Enterprise Registration Details card** (พื้นขาว มุม 12px เงา `--sh-md` `overflow:hidden`)

| No | Field Name | Object Type | M/O | Description / Action / Validation |
|----|------------|:-----------:|:---:|-----------------------------------|
| B0 | Navy band (ด้านบนในการ์ด) | Container | — | gradient `linear-gradient(165deg, --m-dark 0%, --m 60%, --m-600 100%)` · padding 20px · มุมบนตามการ์ด |
| B0.1 | Icon | Icon | — | กล่อง 64×64 มุม 16px พื้นขาว 12% ขอบขาว 28% · ไอคอนอาคาร (lucide `building-2`) สีขาว 30px |
| B0.2 | Enterprise name (ภาษาปัจจุบัน) | Read-only Text | M | 21px ตัวหนา สีขาว · EN → `nameEn` (ถ้าไม่มีใช้ชื่อลาว) · ລາວ → ชื่อลาว |
| B0.3 | Enterprise name (อีกภาษา) | Read-only Text | O | 13px สี `#D5D9F7` · ไม่แสดงถ้าไม่มีค่า |
| B1 | Card header | Label | — | ซ้าย "Enterprise Registration Details" ตัวหนา · ขวา "Last synced `HH:mm`" (11px `--muted`) · เส้นล่าง `--line` |
| B2 | **Identity** (คอลัมน์ 1) | Section | — | หัวคอลัมน์ = กล่องไอคอน 30px (พื้น `--m-lite` ไอคอน `--m`) + ชื่อหัวข้อ 14px ตัวหนา |
| B2.1 | TIN | Read-only Text | M | 10 หลัก ฟอนต์ mono |
| B2.2 | Name of registration holder | Read-only Text | O | ไม่มีค่า → "-" |
| B2.3 | Entity type | Read-only Text | M | ชื่อตาม `ENTERPRISE_TYPE` ตามภาษา |
| B3 | **Registration** (คอลัมน์ 2) | Section | — | ไอคอนเอกสาร |
| B3.1 | Registered date | Read-only Text | M | `DD/MM/YYYY` mono |
| B3.2 | Status | Badge/Status | M | pill สถานะจดทะเบียนจาก eBRS |
| B3.3 | Registered capital | Read-only Text | M | ทุนปัจจุบัน `1,000,000,000 LAK` mono |
| B4 | **Location** (คอลัมน์ 3) | Section | — | ไอคอนหมุดแผนที่ · Province / District / Village ตามภาษา |
| B5 | Remark | Read-only Text | O | แถบเต็มความกว้างใต้ 3 คอลัมน์ · พื้น `--accent-lite` เส้นบน `--accent` · label ตัวหนา 11.5px สี `--accent-ink` (ไม่ใช่ตัวพิมพ์ใหญ่) · ไม่มีค่า → "-" |
| — | Layout | — | — | 3 คอลัมน์ **กว้างเท่ากัน** คั่นด้วยเส้นตั้ง `--line` · padding คอลัมน์ `16px 20px` · จอ < 900px เป็น 1 คอลัมน์ |
| — | ❌ ไม่แสดง | — | — | **ISIC และ Capital account (ตัดออกทุกที่ 03/12)** · Enterprise name ในการ์ด (อยู่ในแถบแล้ว) · TIN / type / status ในแถบ |

**C. Notes card** — ข้อความเดิม 5 ข้อ (`ppN1`–`ppN5`) · จัด **2 คอลัมน์** บนจอ ≥ 900px (1 คอลัมน์บนจอแคบ) · ข้อที่มีรูปแบบ "label : text" ให้ label ตัวหนา · ไม่มีลิงก์หลักเกณฑ์ (ตัดออก 02/12)

---

## 🎮 5. Case by Case

### Case 1 — เปิดหน้าสถิติครั้งแรก
```
1. กดเมนู "Statistics"
ผล: เปิดแท็บ Capital payment statistics (เนื้อหาเดิม) · ไม่มี toast
```

### Case 2 — ดูสถิติการจดทะเบียนรายเดือน (Happy path)
```
1. กดแท็บ "Registration statistics"
ผล: ค่าเริ่มต้น Monthly · ปีปัจจุบัน · Registered capital
→ KPI 4 ใบ + ตาราง 12 เดือน (เดือนที่ยังไม่ถึง/ไม่มีข้อมูลเป็น "–")
→ subtitle ของหน้าเปลี่ยนเป็นข้อความของแท็บจดทะเบียน
```

### Case 3 — เปลี่ยนเป็นจำนวนวิสาหกิจ
```
1. Show data → "No. of enterprises"
ผล: KPI + ตารางเป็นจำนวนเต็ม · หน่วย "enterprises" · subtitle ตาราง "Number of enterprises, by status and enterprise type"
→ ตัวกรองอื่นคงเดิม
```

### Case 4 — เปลี่ยนเป็นรายปี
```
1. Compare by (dropdown) → "Yearly"
ผล: ช่อง Year หาย → แสดง Period (Year Range Picker) ค่าเริ่มต้น 2023 → 2026
→ คอลัมน์ = 4 ปี + Total · ปีปัจจุบัน = ยอดตั้งแต่ ม.ค. ถึงเดือนล่าสุดที่มีข้อมูล
→ Active ในคอลัมน์ Total = ค่าปีล่าสุด
```

### Case 4.1 — เลือกช่วงปี (Yearly)
```
1. กดช่อง Period → panel ปีแบบทศวรรษ (12 ช่อง) เปิด
2. กด 2020 → ปีที่ห่างจาก 2020 เกิน 3 ปี และปีที่ไม่มีข้อมูลกดไม่ได้
3. กด 2023
ผล: panel ปิด · ช่องแสดง 2020 → 2023 · ตารางมีคอลัมน์ 2020–2023 + Total (4 ปี)
→ กดนอก panel / Esc ระหว่างเลือก = ปิด ช่วงเดิมไม่เปลี่ยน
```

### Case 5 — เลือกปีที่ผ่านมา (Monthly)
```
1. Year → 2025
ผล: ครบ 12 เดือน ไม่มี "–" (ถ้ามีข้อมูลครบ) · KPI เป็นยอดของปี 2025
```

### Case 6 — กด Clear
```
1. ตั้ง Yearly + No. of enterprises
2. กด "Clear"
ผล: กลับเป็น Monthly · ปีปัจจุบัน · Registered capital · อยู่แท็บเดิม
```

### Case 7 — สลับภาษาเป็น ລາວ
```
1. กด "ລາວ" ที่ header
ผล: label, ชื่อเดือน (ມ.ກ. 26 …), ชื่อประเภทนิติบุคคล, หมายเหตุ เป็นภาษาลาว
→ แท็บและตัวกรองที่เลือกไว้คงเดิม
```

### Case 8 — ตารางกว้างกว่าจอ
```
1. เปิดบนจอ 1280px หรือเล็กกว่า แล้วเลื่อนตารางแนวนอน
ผล: คอลัมน์ Status + Enterprise type ตรึงอยู่ซ้าย ตัวเลขเลื่อนใต้ได้ ไม่ทับกัน
```

### Case 9 — ดูรายละเอียดวิสาหกิจ แล้วกลับ
```
1. ค้น "Savan" → คลิกแถว
ผล: แถบน้ำเงินมีชื่อ 2 ภาษา · การ์ด 3 คอลัมน์ · Remark แถบเหลือง · Notes
2. กด "← Back"
ผล: กลับผลค้นหา "Savan" หน้าเดิม
```

### Case 10 — โหลดสถิติไม่สำเร็จ
```
1. เปิดแท็บ Registration statistics ขณะ API ล่ม
ผล: [UNCLEAR] ข้อความ error — ข้อเสนอ: แสดงใน panel ตาราง
   EN: "Statistics could not be loaded. Please try again later."
   LO: [UNCLEAR — รอทีม LO]
→ ตัวกรองยังใช้งานได้ · KPI แสดง "–"
```

---

## 📋 6. Business Rules

### 6.1 ตัวเลข
- **Newly registered** = จำนวน (หรือทุนจดทะเบียน) ของวิสาหกิจที่จดทะเบียน **ภายในงวด**
- **Dissolved** = ที่เลิกกิจการ **ภายในงวด**
- **Active** = **ยอดคงเหลือ ณ สิ้นงวด** (stock) → ห้ามบวกรวมข้ามงวด · Total / KPI = งวดล่าสุดที่มีข้อมูล
- Total row = ผลรวม 6 ประเภทของงวดนั้น
- Net change = Newly − Dissolved ของทั้งช่วง (ไม่ใช่ผลต่าง Active ต้น–ปลาย)
- โหมด Registered capital ใช้ **ทุนจดทะเบียนปัจจุบัน** (หลังเพิ่ม/ลดทุนที่อนุมัติแล้ว) หน่วยล้านกีบ · [UNCLEAR] สำหรับ Dissolved ใช้ทุน ณ วันเลิกกิจการ ใช่ไหม
- งวดที่ยังไม่จบหรือไม่มีข้อมูล → "–" (ไม่ใช่ 0)
- [UNCLEAR] เดือนปัจจุบันที่ยังไม่จบ แสดงยอดถึงวันนี้ หรือ "–" (mockup แสดง "–")

### 6.2 สถานะ (กลุ่มแถว)

| ลำดับ | Status (EN / LO) | คำอธิบายใต้ชื่อ | สีจุด | Mapping eBRS |
|:-:|---|---|---|---|
| 1 | Newly registered / ຈົດທະບຽນໃໝ່ | New in period / ໃໝ່ໃນໄລຍະ | `#3BBB8F` | วันที่จดทะเบียนอยู่ในงวด |
| 2 | Active / ດຳເນີນກິດຈະການຢູ່ | Balance at period end / ຍອດທ້າຍໄລຍະ | `#4096F8` | `REGISTER-RECORD-STATUS-ACTIVE` ณ สิ้นงวด · [UNCLEAR] นับ SUSPENDED / UNDER-LIQUIDATION ด้วยไหม |
| 3 | Dissolved / ເລີກກິດຈະການ | Closed in period / ປິດໃນໄລຍະ | `#CF5C71` | [UNCLEAR] `DEACTIVATED`? |

### 6.3 ประเภทนิติบุคคล (ลำดับแถว = `ENTERPRISE_TYPE` ใน Admin › Parameter)

| ลำดับ | Code | EN | LO (ชั่วคราว) |
|:-:|---|---|---|
| 1 | `IND_ENT` | Individual enterprise | ວິສາຫະກິດສ່ວນບຸກຄົນ |
| 2 | `LIM_COMP` | Limited company | ບໍລິສັດຈໍາກັດ |
| 3 | `SLIM_COMP` | Single-member limited company | ບໍລິສັດຈໍາກັດຜູ້ດຽວ |
| 4 | `PUB_COMP` | Public company | ບໍລິສັດມະຫາຊົນ |
| 5 | `ORD_PART` | Ordinary partnership | ຫ້າງຫຸ້ນສ່ວນສາມັນ [UNCLEAR] |
| 6 | `LIM_PART` | Limited partnership | ຫ້າງຫຸ້ນສ່ວນຈຳກັດ [UNCLEAR] |

> แถวและลำดับต้องอ่านจาก Parameter ไม่ hard-code · ถ้า Admin เพิ่มประเภท → ตารางเพิ่มแถวเอง (rowspan = จำนวนประเภท + 1)

### 6.4 หน้ารายละเอียด
- ข้อมูลทุกอย่างแสดง **ครั้งเดียว** ในหน้า (DEC-345)
- เป็นหน้าอ่านอย่างเดียว ไม่มีปุ่ม action · ไม่มีข้อมูลทุน (paid / outstanding / tranche), ผู้ถือหุ้น, ประวัติ
- การ์ด registration ของหน้า Staff / Owner **ไม่เปลี่ยน**

---

## 🔄 7. UI States

| สถานการณ์ | UI แสดงอะไร |
|----------|------------|
| กำลังโหลดสถิติ | Skeleton ของ KPI 4 ใบ + ตาราง (ตัวกรองใช้ได้) · [UNCLEAR] ใช้ skeleton แบบไหนในระบบ |
| งวดไม่มีข้อมูล | cell "–" สีจาง |
| ทั้งช่วงไม่มีข้อมูลเลย | [UNCLEAR] ข้อเสนอ: empty state ใน panel "No registration data for this period" |
| โหลดสถิติล้มเหลว | ดู Case 10 · [UNCLEAR] |
| ไม่พบวิสาหกิจ (detail URL ผิด) | [UNCLEAR] ข้อเสนอ: empty state + ปุ่มกลับไปค้นหา |
| ไม่มี Remark / ชื่ออีกภาษา / ชื่อผู้ถือทะเบียน | Remark = "-" · ชื่ออีกภาษาไม่แสดงบรรทัด · ผู้ถือทะเบียน = "-" |

---

## 🔌 8. Data Contract (ข้อเสนอสำหรับ BE)

> ⚠️ ยังไม่มี API จริง — เป็นข้อเสนอให้ BE / BA ตกลงรูปแบบ

```http
GET /api/public/statistics/registrations?mode=monthly|yearly&year=2026&metric=count|capital&lang=en|lo
```

```json
{
  "asOf": "2026-08-04",
  "mode": "monthly",
  "metric": "capital",
  "unit": "M_LAK",
  "periods": ["2026-01", "2026-02", "...", "2026-12"],
  "lastPeriodWithData": "2026-07",
  "types": [{ "code": "IND_ENT", "name": "Individual enterprise", "order": 1 }],
  "series": {
    "newly":     { "IND_ENT": [412.35, 388.10, "...", null], "LIM_COMP": ["..."] },
    "active":    { "IND_ENT": [285716.50, "...", null] },
    "dissolved": { "IND_ENT": [96.40, "...", null] }
  }
}
```

- ค่า `null` = งวดไม่มีข้อมูล → FE แสดง "–"
- FE คำนวณ Total row / Total column / KPI เอง ตามข้อ 6.1 (หรือ BE ส่งมาก็ได้ — [UNCLEAR] เลือกฝั่งเดียว)
- Detail page ใช้ข้อมูลเดิมของ public enterprise endpoint (ไม่เพิ่ม field)

---

## 🎨 9. Design Tokens & Layout

> ⛔ **กฎข้อความบนหน้าจอ (DEC-346):** ห้ามใช้ตัวคั่น "·" ในข้อความที่ผู้ใช้เห็นบนหน้าจอที่อยู่ในเอกสารนี้ ใช้ประโยคปกติ วงเล็บ หรือวาง 2 ข้อความแยกกันแทน

| Token | ค่า | ใช้ที่ |
|---|---|---|
| `--m-dark` / `--m` / `--m-600` | `#1B245C` / `#283579` / `#3A48A0` | แถบน้ำเงิน (gradient), tab active, KPI total |
| `--m-lite` / `--m-line` | `#EEF0FA` / `#D5D9F0` | Total row |
| `--accent-lite` / `--accent-ink` | `#FCF4DC` / `#5C4300` | Remark strip |
| `--line` / `--soft` / `--paper` | `#E4E6EF` / `#F4F5FA` / `#EFF1F6` | เส้น, พื้น segmented, พื้นหน้า |
| `--muted` / `--ink` / `--ink2` | `#6B7290` / `#141A33` / `#3B4260` | ข้อความ |
| `--sh-sm` / `--sh-md` | ดู `:root` เดิม | ปุ่มที่เลือก / การ์ดรายละเอียด |
| `--r` | 12px | มุมการ์ด |
| ฟอนต์ | IBM Plex Sans + Noto Sans Lao · ตัวเลข IBM Plex Mono (tabular-nums) | ทุกหน้า |

Layout หน้า: เนื้อหากว้างสุด 1440px (สถิติ) / 1200px (รายละเอียด) · padding `24px 28px 32px` · ระยะระหว่าง block 16px
Component ที่ใช้ซ้ำได้ (ใน mockup): `sd-tabs`/`sd-tab`, `sd-panel`, `sd-strip s4`, `sd-chip`, `.sel` (select), `.btn ghost`, `rgrid`/`rsec`/`sl` (การ์ด registration)

---

## ✅ 10. Acceptance Criteria

**หน้าสถิติ**
- [ ] มี 2 แท็บ · เปิดหน้าแล้วอยู่แท็บ Capital payment statistics · เนื้อหาแท็บนี้เหมือนเดิมทุกจุด
- [ ] แท็บ Registration: ค่าเริ่มต้น Monthly / ปีปัจจุบัน / Registered capital
- [ ] Compare by, Year และ Show data เป็น **dropdown** ทั้งหมด (Period เป็น Year Range Picker)
- [ ] Year แสดงเฉพาะ Monthly · Period (Year Range Picker) แสดงเฉพาะ Yearly
- [ ] Period เลือกได้ไม่เกิน 4 ปี · ปีที่ไม่มีข้อมูลและปีที่ห่างเกิน 3 ปีจากปีแรกที่เลือกกดไม่ได้
- [ ] เปลี่ยนตัวกรองแล้ว KPI + ตารางเปลี่ยนทันที ไม่ reload ทั้งหน้า และไม่เปลี่ยนแท็บ
- [ ] ตารางมี 3 กลุ่ม × 6 ประเภท + Total ต่อกลุ่ม · ลำดับตาม `ENTERPRISE_TYPE`
- [ ] Active ในคอลัมน์ Total และ KPI = ค่างวดล่าสุด ไม่ใช่ผลรวม
- [ ] งวดไม่มีข้อมูลเป็น "–" ไม่ใช่ 0
- [ ] ไม่มีตัวคั่น "·" ในข้อความบนหน้าจอ (รวม footer)
- [ ] ไม่มีหมายเหตุใต้ตาราง
- [ ] ไม่มีข้อความช่วงเวลา (เช่น "Jan – Jul 2026") ใน KPI, หัวตาราง และหมายเหตุ
- [ ] คอลัมน์ Status / Enterprise type ตรึงตอนเลื่อนแนวนอน
- [ ] ตารางชิดขอบการ์ดซ้าย ขวา และล่าง (ไม่มี padding ข้าง)
- [ ] รูปแบบตัวเลขตามข้อ C8 · สลับ EN/ລາວ แล้วข้อความเปลี่ยนครบ และตัวกรองคงเดิม

**หน้ารายละเอียด**
- [ ] Back อยู่เหนือการ์ด · แถบน้ำเงินอยู่ด้านบนในการ์ด แสดงชื่อ 2 ภาษาเท่านั้น
- [ ] 3 คอลัมน์กว้างเท่ากัน · field ตามข้อ 4.2.1 B · **ไม่มี ISIC และ Capital account**
- [ ] ไม่มีข้อมูลใดแสดงซ้ำในหน้า
- [ ] Remark เป็นแถบสีเหลืองเต็มความกว้าง · Notes 2 คอลัมน์ (≥ 900px)
- [ ] Back กลับผลค้นหาโดยคงคำค้น
- [ ] จอ < 900px การ์ดเป็น 1 คอลัมน์ ไม่มี scroll แนวนอน
- [ ] การ์ด registration ในหน้า Staff / Owner ไม่มี ISIC และ Capital account (ส่วนอื่นเหมือนเดิม)

---

## ⚙️ 11. Assumptions & Dependencies

**Assumptions:**
- หน้า public ไม่ต้อง login (DEC-334)
- ตัวเลขใน mockup เป็นค่าจำลอง ใช้ดูหน้าตาเท่านั้น
- "วันนี้" ของ mockup = 04/08/2026 จึงมีข้อมูลปี 2026 แค่ ม.ค.–ก.ค.

**Dependencies:**
- eBRS: วันที่จดทะเบียน, สถานะจดทะเบียน, วันที่เลิกกิจการ, ประเภทนิติบุคคล, ทุนจดทะเบียน (sync เข้า RCMS)
- Admin › Parameter `ENTERPRISE_TYPE` (ชื่อ + ลำดับประเภท)

**Browser / Device:** [UNCLEAR] ตามมาตรฐานโปรเจกต์ · layout รองรับถึงจอ 375px (ตารางเลื่อนแนวนอน)

---

## ❓ 12. Open Questions

> 💬 Dev / Team เติมช่อง "คำตอบ" แล้วเปลี่ยน ⏳ → ✅

| No | ประเด็น | ถามใคร | คำตอบ | สถานะ |
|----|---------|--------|-------|:-----:|
| 1 | แหล่งข้อมูลสถิติ: eBRS ส่งยอดรายเดือนต่อประเภทให้ หรือ RCMS คำนวณจากข้อมูลที่ sync | BA / BE / eBRS | _เติมตรงนี้_ | ⏳ |
| 2 | "Dissolved" ตรงกับ code ไหนของ eBRS · Active นับ SUSPENDED / UNDER-LIQUIDATION ด้วยไหม · ต้องมีแถวสถานะอื่นเพิ่มไหม | BA | _เติมตรงนี้_ | ⏳ |
| 3 | เดือนปัจจุบันที่ยังไม่จบ: แสดงยอดถึงวันนี้ หรือ "–" | BA | _เติมตรงนี้_ | ⏳ |
| 4 | ~~Yearly: ช่วงปีเลือกได้ไหม~~ → เลือกได้ ไม่เกิน 4 ปี (DEC-347) · ปีแรกที่มีข้อมูลคือปีไหน | BA | ช่วงปี: ✅ DEC-347 · ปีแรก: _เติมตรงนี้_ | ⏳ |
| 5 | ทุนของ Dissolved ใช้ค่า ณ วันเลิกกิจการ ใช่ไหม | BA | _เติมตรงนี้_ | ⏳ |
| 6 | URL / query string ของหน้าสถิติและหน้ารายละเอียด | Dev | _เติมตรงนี้_ | ⏳ |
| 7 | ข้อความ loading / empty / error (EN + LO) | BA / ทีม LO | _เติมตรงนี้_ | ⏳ |
| 8 | ข้อความ LO ของแท็บใหม่ + ชื่อประเภท Ordinary / Limited partnership | ทีม LO | _เติมตรงนี้_ | ⏳ |
| 9 | FE หรือ BE เป็นคนคำนวณ Total / KPI | Dev | _เติมตรงนี้_ | ⏳ |
| 10 | ต้องมีปุ่ม Export ไหม (ตัดออกจากดีไซน์ 03/12) | BA | _เติมตรงนี้_ | ⏳ |

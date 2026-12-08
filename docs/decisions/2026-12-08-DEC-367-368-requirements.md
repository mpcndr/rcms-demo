# DEC-367 – 371 และ requirement หน้าบ้าน / หลังบ้าน (08/12/2026)

ยึด mockup + DEC ล่าสุด · Screen id เปิดใน mockup ได้ด้วย `#<id>@en`

## ตารางตัดสินใจ

| DEC | เรื่อง | สรุป |
|---|---|---|
| DEC-367 | หน้า Login: ปุ่ม Home | ลิงก์ "← Home" เปลี่ยนเป็นปุ่ม primary มีไอคอนบ้าน สูงเท่าปุ่มสลับภาษา (28px ใน EN และสูงตามแถวในภาษาลาว) มุมโค้ง 8px เท่ากัน กดแล้วไปหน้าแรกสาธารณะเหมือนเดิม |
| DEC-368 | แบนเนอร์คำขอถูกตีกลับบนหน้าวิสาหกิจ | ไม่มีปุ่ม Fix ที่ role ไหนเลย · ทุก role เห็นปุ่ม View returned item บนแบนเนอร์คำขอถูกตีกลับ (แบนเนอร์ asset ถูกบริษัทประเมินตีกลับยังเป็นของ Maker อย่างเดียว) · กดแล้วเปิดหน้า Payment request ของคำขอนั้น (ไม่เลื่อนหน้า) · แก้ได้ที่หน้า Payment request ผ่านการจอง 15 นาทีเท่านั้น |
| DEC-369 | ชื่อใบเสร็จในตาราง Invoices | คำว่า **e-Receipt** ใช้เฉพาะเอกสารยืนยันการชำระทุน (DEC-204, ค่าบริการ 100,000 LAK) · ใบเสร็จของการจ่ายใบแจ้งหนี้เรียกว่า **Payment receipt** · หัว modal ของ View receipt เปลี่ยนจาก "E-Receipts" เป็น "Payment receipt" · แถว Certificate ที่จ่ายแล้วใช้ปุ่ม **View receipt** และเปิด modal เดียวกับแถวอื่น (เดิมปุ่ม "e-Receipt" เปิดแท็บใหม่) |
| DEC-370 | ปุ่ม Edit ของ Maker บนหน้า Payment request | ไม่มี claim bar ด้านบนแล้ว · ปุ่ม **Edit** (มีไอคอนดินสอ) อยู่มุมขวาของการ์ด **Case detail** เหมือน Owner · กดแล้วยังขึ้น modal "Start editing this request?" และจอง 15 นาทีเหมือนเดิม |
| DEC-371 | Dashboard ของ Maker | Maker มีเมนู **Dashboard** เป็นเมนูแรก (Dashboard, Search Enterprises, Maker workspace, Reports) ใช้หน้า Summary dashboard เดียวกับ Checker / Approver ระดับเมืองของตัวเอง · หลัง login Maker เข้าหน้า Dashboard ก่อน (เดิม Search Enterprises) |

ทำไมเลือก "เปิดหน้า Payment request" แทน "เลื่อนลงไปที่แถว":
- แถวในแท็บ Capital ไม่มีข้อมูลที่ต้องใช้ (เหตุผลตีกลับระดับรายการ ไฟล์แนบ) ผู้ใช้ต้องกดแถวต่ออีกที เลื่อนลงไปก็ยังต้องกดอีก 1 ครั้งเสมอ
- หน้า Payment request เป็นที่เดียวที่มีปุ่ม Edit + claim ถ้าพาไปที่นั่นเลย ทุกทางเข้าจะจบที่หน้าเดียวกัน
- ทุก role ได้พฤติกรรมเดียวกัน FE ไม่ต้องแยกตาม role หรือเมนูที่เข้ามา

## FE (หน้าบ้าน)

### DEC-367 หน้า Login
1. แทนลิงก์ข้อความ "← Home" ด้วยปุ่ม primary (สีหลักเดียวกับปุ่ม Log in) ไอคอนบ้าน (Lucide `house`) + ข้อความ Home / ໜ້າຫຼັກ
2. ความสูงเท่าปุ่มสลับภาษาในแถวเดียวกัน มุมโค้งเท่ากัน (8px) ตัวอักษรขนาดเดียวกับปุ่มสลับภาษา
3. บนมือถือยังอยู่แถวเดียวกับปุ่มสลับภาษา (ซ้าย / ขวา)
4. กดแล้วไปหน้าแรกสาธารณะ (เหมือนเดิม)

Screen: `login-cred`

### DEC-368 แบนเนอร์คำขอถูกตีกลับ (หน้าวิสาหกิจ)
1. ลบปุ่ม Fix ออกจากแบนเนอร์ทุกแบบ ทุก role
2. แสดงปุ่ม **View returned item** ให้ทุก role ที่เห็นแบนเนอร์ (Owner, Maker, Checker, Approver, Super Admin)
3. กดปุ่มแล้วเปิดหน้า Payment request ของคำขอที่ถูกตีกลับ (ลิงก์ย้อนกลับ = หน้าวิสาหกิจ)
4. แบนเนอร์ asset ถูกบริษัทประเมินตีกลับ: **ไม่เปลี่ยน** ยังแสดงเฉพาะ Maker (ไม่มี Fix, มี View returned item) · role อื่นเห็นการตีกลับที่ตัว asset ในหน้า Payment request
5. หน้า Payment request: ปุ่ม Edit ขึ้นตามสิทธิ์ของคำขอ ไม่ใช่ตามทางที่เข้ามา Checker / Approver / Super Admin ไม่มีปุ่ม Edit
6. Internal note ยังแสดงเฉพาะเจ้าหน้าที่ (Owner ไม่เห็น) เหมือนเดิม

Screen: `maker-detail-returned`, `checker-detail-returned`, `approver-detail-returned`, `mx-viewer-detail-returned`

### DEC-369 ชื่อใบเสร็จ (My Invoices ของ Owner และตาราง Invoices บนหน้าวิสาหกิจ)
1. หัว modal ที่เปิดจากปุ่ม View receipt: **Payment receipt** / **ໃບຮັບເງິນການຊຳລະ** (เดิม E-Receipts) เนื้อหาใน modal เหมือนเดิม
2. แถวประเภท Certificate ที่สถานะ Paid: ปุ่ม **View receipt** (เดิม e-Receipt) กดแล้วเปิด **modal Payment receipt แบบเดียวกับแถวอื่น** (เดิมเปิดแท็บใหม่) และมีแถว Certificate no. เพิ่มก่อน Amount
3. คำว่า e-Receipt เหลือใช้ที่: ปุ่ม e-Receipt ในแท็บ Capital & History (แถว Completed), modal ขอ e-Receipt, ประเภท e-Receipt ในตาราง Invoices (ใบแจ้งหนี้ค่าบริการ 100,000 LAK), ตัวเอกสาร e-Receipt
4. ไม่เปลี่ยน: ชื่อแท็บ "E-Receipts" ในหน้าการเงินของเจ้าหน้าที่ (ยังไม่ได้ตัดสินใจ)

Screen: `owner-invoices-system-fees`, `owner-cert-history`

### DEC-370 ปุ่ม Edit ของ Maker (หน้า Payment request ที่ถูกตีกลับ)
1. เอา claim bar ด้านบนออก (ทั้งเคสคำขอถูกตีกลับ และ asset ถูกบริษัทประเมินตีกลับ)
2. ปุ่ม **Edit** (ปุ่ม primary ขนาดเล็ก มีไอคอนดินสอ) อยู่ที่หัวการ์ด Case detail ชิดขวา ตำแหน่งและหน้าตาเดียวกับ Owner
3. กด Edit → modal **Start editing this request?** → Start editing = จอง 15 นาทีแล้วเข้าฟอร์มแก้ · Cancel = อยู่หน้าเดิม (เหมือนเดิม)
4. เงื่อนไขการโชว์ปุ่มเหมือนเดิม: คำขอที่ถูกตีกลับล่าสุด หรือมี asset ถูกบริษัทประเมินตีกลับ และไม่มีคนอื่นจองอยู่ · Checker / Approver / Super Admin ไม่มีปุ่ม
5. Checker / Approver ยังใช้ claim bar ตามเดิม (DEC-336) เปลี่ยนเฉพาะ Maker

Screen: `maker-tx-returned`, `maker-claim-modal`

### DEC-371 Dashboard ของ Maker
1. เมนูของ Maker: **Dashboard** (ไอคอนกราฟวงกลม) → Search Enterprises → Maker workspace → Reports
2. ใช้หน้า Summary dashboard ตัวเดียวกับ Checker / Approver (2 panel: สถานะการชำระทุนของบริษัท, สถานะรายการประกอบทุน) ดูอย่างเดียว ไม่มีปุ่มทำงาน
3. ข้อมูลตามพื้นที่ของผู้ใช้ (Maker ระดับเมือง = เมืองของตัวเอง) ไม่มีตัวเลือกพื้นที่บนหน้า เหมือน Checker / Approver
4. หลัง login หน้าแรกของ Maker = Dashboard (เดิม Search Enterprises)
5. บัญชีหลาย role ที่มี Maker อย่างเดียว ก็มีเมนู Dashboard ด้วย

Screen: `sdash-maker-district`

## BE (หลังบ้าน)

### DEC-367
- ไม่มีงานหลังบ้าน

### DEC-368
1. API ข้อมูลหน้าวิสาหกิจต้องส่งข้อมูลคำขอที่ถูกตีกลับล่าสุดให้ทุก role ที่ดูหน้านี้ได้: เลขคำขอ (ref) / id ที่ใช้เปิดหน้า Payment request, ผู้ตีกลับ, วันที่, เหตุผล (external), internal note (ส่งเฉพาะเจ้าหน้าที่)
2. API หน้า Payment request ต้องเปิดอ่านได้สำหรับ Checker / Approver / Super Admin (read-only) และไม่ส่งสิทธิ์แก้ให้ role เหล่านี้
3. ปฏิเสธการแก้ / ส่งคำขอจากคนที่ไม่ได้จองอยู่ (เหมือน 04/12)

### DEC-369
- ไม่มีงานหลังบ้าน (เปลี่ยนแค่ชื่อบนหน้าจอ) · ถ้า PDF ใบเสร็จมาจาก BE ให้ใช้หัว "Payment receipt" เช่นกัน

### DEC-370
- ไม่มีงานหลังบ้าน (การจองยังเรียก claim API ตอนกด Start editing เหมือนเดิม)

### DEC-371
- API ข้อมูล Summary dashboard ต้องเปิดให้ role Maker เรียกได้ และกรองตามพื้นที่ (เมือง) ของผู้ใช้แบบเดียวกับ Checker / Approver

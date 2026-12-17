# demo-mockup — ที่มาของ mockup `docs/design/mockups/rcms-role-screens.html`

`node tools/demo-mockup/build.mjs` (รันจาก root) อ่าน `src/index.html` ของ `Repo/FE/rcms-demo-app` ที่ commit ที่ pin ไว้ แล้วฉีดโค้ดในโฟลเดอร์นี้เข้าไป ห้ามแก้ไฟล์ HTML ที่ build ออกมาด้วยมือ

## โครงสร้าง

| โฟลเดอร์ / ไฟล์ | มีอะไร |
|---|---|
| `core/` | ตารางสถานะและ pill (`labels`), `t` / คำแปล (`i18n`), build stamp, helper ที่หลายไฟล์ใช้ (`helpers.js`: `rvFill`, `rvDivEndAt`, `rvEntOf`, `rvInvPill`, `rvTinOf`; 01/12 รวมสำเนามาไว้ที่เดียว: ตัวเรียงใหม่สุดก่อน `rvParseDT` / `rvNum` / `rvSortBy` / `rvTaskKey`, ป้ายสถานะคำขอ `RV_DB` / `rvLbl` / `rvDbPill`, ป้ายสถานะงานประเมิน `rvValPill`) |
| `data/seed.js` | ข้อมูลตัวอย่างทั้งหมดที่ทุก role ใช้: `seedEnts` / `seedInv` / `seedTasks` / `seedReturned` / `seedApproved` นิยามที่นี่ที่เดียว (ไม่มีไฟล์อื่น wrap) + `reset` / `clearCache` นิยามครั้งเดียว (รวมล้างสถานะกระดิ่ง + System Settings, penalty proofs, valuation jobs; ขั้น B6) หัวไฟล์มีตาราง ELN: ชื่อ ทุน/ส่วนทุน สถานะ และหน้าจอที่ใช้ |
| `shared/` | โค้ดที่หลายหน้าจอใช้ร่วม หัวไฟล์บอกว่าใช้กับหน้าจอไหน: `declare-form.js` (Owner + Maker แจ้งชำระ), `task-review.js` (Checker + Approver), `capital-common.js` (ส่วนทุนที่หลายหน้าใช้ร่วม: คำแปล, helper สถานะ, แถวคำขอ, ตาราง Capital & history `historySection`, กล่องสรุปทุน `capSummary`, แบนเนอร์ Returned / Rejected, ช่องเอกสาร, `makerReturned`, bind กลางรวมปุ่ม Submit), `capital-flow.js` (flow engine: valuation jobs, drafts, แจ้งเตือน Owner, `payAmt`), `tranches.js` (ส่วนทุน `window.__rcmsRv.tr` + อีเมลแจ้งเตือน `trNotifs`), `capital-increase.js`, `lists.js` (`listCard` wrap เดียว: ค้นด้วย TIN, ตัวเลือก INCREASE_PENDING, เรียงใหม่สุดก่อน, hook `listOpts[key]`), `staff-dashboards.js` (`vQueue`, `vStaffDash`, คอลัมน์อายุคิว `queueByAge` / `queueAgeCell`), `penalty-waive.js`, `moic-review-1611.js`, `approver-signing.js` |
| `shell/` | ส่วนรอบหน้าจอ (นิยามครั้งเดียว ตั้งแต่ 23/11 ขั้น B5): บัญชี/สลับบัญชี `who` / `switchRole` (`accounts`; 01/12 บัญชีมี `roles` หลายตัวได้ตาม DEC-322: `multi3` / `multi4` ใช้ `S.acctId` ส่วน `S.role` คือ role ที่กำลังทำงานอยู่), กระดิ่ง `notifs` / `bellPanel` / `bizNotifs` (`notifications`), `render` / `go` / `vDash` (`render`), เมนูข้าง + กรอบแอป `menus` / `shell` / `roleHome` (`nav`; 01/12 บัญชีหลาย role ได้เมนูรวม แถวมี `data-navrole` · มุมขวาบนแสดง role ทุกตัว · ปุ่มลอย Switch account มุมขวาล่าง `.swd` เป็นเครื่องมือ demo แทนรายการสลับ role ในเมนู avatar) |
| `screens/<slug>.js` (+ `.css`) | โค้ดของหน้าจอเดียว ชื่อ slug ตรงกับทะเบียนหน้าจอ `rcms-knowledge/design/screens.md` หน้าจอที่ไม่มีโค้ดของตัวเองไม่มีไฟล์ |
| `screens/<slug>.states.js` | state ของหน้าจอนั้นในตัวเลือกหน้าจอ (picker) — `R(...)` ทีละตัว |
| `screens/_lib.js`, `screens.js`, `screens/_order.json` | helper ของ state (`R`, `G`, ...), ตัว picker, และลำดับใน picker |
| `screens/dec-index.states.js` | (17/12) รายการ DEC ของ picker: ชื่อ DEC + จอที่ doc ใน `docs/decisions/` อ้างถึง · **สร้างด้วย `node headless/dec-index.cjs`** หลังเพิ่ม / แก้ doc ห้ามแก้มือ · picker รวมกับเลข DEC ที่เขียนใน label ของ `R(...)` (จัดกลุ่มตาม DEC / ตาม role, ค้นหาเลข DEC เช่น `374`) |
| `variants/`, `autofill.js`, `screens.css` | เหมือนเดิม |
| `build-order.json` | ลำดับโหลดไฟล์ทั้งหมด (`js`, `css`, `states`) — build จะ fail ถ้ามีไฟล์ในโฟลเดอร์ข้างบนที่ไม่อยู่ในรายการ |
| `headless/` | ตัวทดสอบ: snapshot ทุกหน้าจอ, `all.cjs` (เล่นทุกเคสผ่าน Checker → Approver แล้วเช็กทุก role หลังแต่ละขั้น), `scen.cjs` / `scen2.cjs` (Return / Reject), `badges.cjs`, `audit.cjs` (01/12: ตรวจว่าสำเนาข้อมูลของคำขอตรงกันทุกที่ ต่อบริษัท ต่อ state: แถว Capital & History, `S.tasks`, Paid, Under Review, tranche, ใบรับรอง, งานประเมิน) |

## ลำดับโหลด และทำไม

โค้ดทุกไฟล์ใน `js` ถูกฉีดเข้า closure ของแอปตามลำดับใน `build-order.json` (แล้วตามด้วย `variants/multi-company.js`) ไฟล์หลัง wrap ฟังก์ชันที่ไฟล์ก่อนสร้าง (`var _x = fn; fn = function () { ... _x.apply(this, arguments) ... }`) ลำดับในไฟล์นี้จึงเป็นลำดับของทุก wrap chain ห้าม sort ใหม่

`core` → `shared/capital-common` → `shell/accounts` → `shared/*` → `shell/*` → `screens/*` → `data/seed`

- `capital-common` มาก่อนทุกอย่าง เพราะเป็น wrap ชั้นแรกของ chain `bind` (ฟังก์ชันอื่นในไฟล์นิยามครั้งเดียว ไม่มีไฟล์ไหน wrap ต่อ)
- `shell/accounts` อยู่ก่อน `shared/` ตามเดิม (23/11 ขั้น B5: bind ของมันเหลือแค่แปลงบัญชี login พิเศษ ส่วนเครื่องหมาย ✓ ในเมนู user วาดใน `shell()` ลำดับนี้จึงไม่มีผลแล้ว)
- `data/seed` อยู่ท้ายสุด: ฟังก์ชัน seed ทำงานตอน `reset()` เท่านั้น (`reset` / `clearCache` นิยามครั้งเดียวในไฟล์นี้ตั้งแต่ขั้น B6 ตำแหน่งจึงไม่มีผลกับ chain แล้ว)
- ฟังก์ชันที่ตั้งใจให้มีหลายชั้น (`node headless/wraps.cjs` จะเห็น): `bind` และ `vModal` (ไฟล์ละหนึ่ง wrap แต่ละ wrap จัดการเฉพาะ handler / `S.modal.type` ของตัวเองแล้วส่งต่อ) และ wrap ชั้นที่สองของ `variants/multi-company.js` (`shell`, `vOwnerList`, `vLogin`, `reset`, `clearCache`) ฟังก์ชันอื่นมีนิยามเดียว
- css: คงลำดับไฟล์ตามเดิมทุกตัว (cascade ไม่เปลี่ยน) ไฟล์ css ใหม่ต่อท้ายรายการ

## จะแก้หน้าจอ ใส่ที่ไหน

1. หา slug ของหน้าจอในทะเบียน (`rcms-knowledge/design/screens.md`) แล้วต่อท้าย `screens/<slug>.js` (ยังไม่มีไฟล์ → สร้างใหม่ แล้วเพิ่มใน `build-order.json` ช่วง `screens/`)
2. ถ้าแก้ฟังก์ชันที่หลายหน้าจอใช้ร่วม (`vDeclare` ของ Owner + Maker, `vTask` ของ Checker + Approver, `historySection` / `capSummary` ของหน้าทุน Owner + เจ้าหน้าที่) → ไฟล์ใน `shared/` ที่หัวไฟล์บอกว่าครอบหน้าจอนั้น ส่วนที่แยกตาม role ได้ชัด ใส่ไฟล์ของหน้าจอนั้น (เช่น `vTask` กับ `approve` นิยามครั้งเดียวใน `shared/task-review.js`; ส่วนของ Checker อยู่ `screens/checker-task-review.js`, ของ Approver อยู่ `screens/approver-task-review.js`) · หน้าทุนนิยามครั้งเดียวในไฟล์ของหน้าจอ (23/11 ขั้น B4): `vDetail` + `regDetailCard` + `entBrief` → `screens/enterprise-detail.js`, `vOwnerDash` → `screens/owner-capital-detail.js`, `vTxDetail` (หน้า View คำขอ + Draft View) → `screens/request-view.js`, `vList` → `screens/enterprise-search.js` ไฟล์เหล่านี้เรียกกันผ่าน hook `window.__rcmsRv.*` ตอน render
3. เมนูข้าง → `menus()` ใน `shell/nav.js` นิยามครั้งเดียว แยกตาม role (ตัวเลขในเมนูมาจาก hook ของหน้าจอเจ้าของ: `allDrafts`, `awaitingList`, `ppvPending`, `apbExtra`) · หน้าแรก Owner → `vOwnerList` ใน `screens/owner-enterprise-list.js` · หน้า login / sign-up → `screens/signup.js` (wrap เดียวของ `vLogin`) · ข้อมูลตัวอย่าง/บริษัทตัวอย่าง + `reset` / `clearCache` → `data/seed.js`
4. หน้าจอที่เหลือ (23/11 ขั้น B6) นิยามครั้งเดียวในไฟล์ของหน้าจอ: `vMakerDash` → `screens/maker-dashboard.js` · `vCheckerDash` → `screens/checker-dashboard.js` · `vApproverDash` → `screens/approver-dashboard.js` (คอลัมน์/ป้ายในคิวอยู่ใน row ของหน้าจอเอง ไม่ใช่ `listCard`) · `vValJobDetail` → `screens/valfirm-jobs.js` · `vValDash` (Dashboard บริษัทผู้ประเมิน DEC-340 ใช้ `sdChip` / `sdPie` / `sdPanel` ของ summary-dashboard) → `screens/valfirm-dashboard.js` · `vValQueue` + modal งานประเมิน (`valjob`) → `screens/maker-valuation-queue.js` · `vSet` → `screens/admin-settings.js` · `vPortal` → `screens/external-portal.js` · `vMobile` → `screens/owner-mobile.js` · ตาราง Finance (ค่าปรับ / ค่าธรรมเนียม) → hook `listOpts.finPen` / `finFee` ใน `screens/checker-finance.js` · modal ของหน้าจอ → wrap `vModal` ของไฟล์นั้น (หนึ่ง wrap ต่อไฟล์ จัดการเฉพาะ `S.modal.type` ของตัวเอง)
5. state ใหม่ใน picker → `R(...)` ใน `screens/<slug>.states.js` + ใส่ id ใน `screens/_order.json` ตรงตำแหน่งที่จะให้โชว์ (build fail ถ้าลืม)
6. หัวไฟล์ / หัว section ที่ wrap ฟังก์ชันของ upstream ให้มีบรรทัด `@vars:` / `@patches:` (build ตรวจว่าชื่อพวกนั้นยังมีใน upstream)

กติกา: **ห้ามสร้างไฟล์ patch ใหม่ที่ขึ้นต้นด้วย z** (`zzz-...`) หรือโฟลเดอร์ `patches/` อีก ลำดับกำหนดที่ `build-order.json` เท่านั้น

หัว section `// ==== from patches/<ไฟล์เก่า>` บอกว่าโค้ดย้ายมาจากไฟล์ patch ไหน (ย้าย 23/11 ไม่แก้ logic) `(part; dup helpers: ...)` = ไฟล์เก่าถูกแยกหลายที่ และ helper เล็ก ๆ ที่ระบุถูกคัดลอกมาด้วย (ขั้น B1–B6 ลบโค้ดที่ถูก override แล้วออกและรวม wrap chain เป็นนิยามเดียวแล้ว)

## build และเช็กก่อน commit

```sh
node tools/demo-mockup/build.mjs
tools/demo-mockup/headless/snapshot-all.sh /tmp/snap-after 8        # ~90 วินาที
tools/demo-mockup/headless/snapdiff.sh tools/demo-mockup/.snap/before /tmp/snap-after
```

- งานย้ายโค้ด (ไม่ตั้งใจเปลี่ยนหน้าตา): ต้องได้ `IDENTICAL` (ปุ่ม build stamp ถูกข้าม)
- งานเปลี่ยนหน้าจอ: diff ต้องมีแค่หน้าจอที่ตั้งใจแก้ แล้วถ่าย `.snap/before` ใหม่หลัง commit
- flow ที่กดจริง: `node headless/all.cjs i/8` (8 shard), `node headless/scen.cjs`, `node headless/scen2.cjs`, `node headless/badges.cjs approver-dash-queue` เทียบกับ `.snap/before-tests.txt`
- ข้อมูลตรงกันทุกสำเนา: `node headless/audit.cjs` (seed + ตารางความจริงต่อบริษัท) และ `node headless/audit.cjs all i/8` (ทุก state ของ picker) ต้องได้ 0 findings · state ที่เพิ่มข้อมูลด้วยมือให้ใช้ helper ใน `screens/_lib.js` (`taskRow`, `paidRow`, `rejectedReq`, `toApprover`) แทนการแก้สำเนาเดียว

// Screen states of "additional-docs" (21/12 DEC-380 - 382) for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file).
  /* 21/12 DEC-380 (11:21 / 11:46): Document Tracking = outline button with a download icon in the Capital Details header next to Declare / Request certificate, Owner only,
     ONLY while the capital is paid 100%: hidden before, and hidden again once a capital increase adds an unpaid tranche */
  R('owner-doctrack-top', G.owner, 'ใหม่ 21/12 · Owner · ELN-2025-1011 ชำระครบ 100%: ปุ่ม Document Tracking (outline + ไอคอน download) อยู่หัว Capital Details ข้าง Request certificate · ดาวน์โหลดใบติดตามเอกสารของคำขอที่ submit ล่าสุด · ตาราง Capital & History ไม่มีปุ่มนี้ (DEC-380)', 'owner', 'mycap', function (S) { asOwner(S, 'ELN-2025-1011'); });
  R('owner-doctrack-pending', G.owner, 'ใหม่ 21/12 · Owner · ทุนยังไม่ครบ 100% (ELN-2025-1002 คำขอรอ Checker): ไม่มีปุ่ม Document Tracking (DEC-380)', 'owner', 'mycap', function (S) { asOwner(S, E1002); });
  R('owner-doctrack-increase', G.owner, 'ใหม่ 21/12 · Owner · ทุนแรกครบ 100% แล้วมีเพิ่มทุน (ELN-2025-1005 ทุนที่ 2 ยังไม่ชำระ): ปุ่ม Document Tracking หายไป เหลือ Declare + Request certificate (DEC-380)', 'owner', 'mycap', function (S) { ownCert(S); });
  R('maker-doctrack-none', G.maker, 'ใหม่ 21/12 · Maker · หน้าวิสาหกิจ ชำระครบ: ไม่มีปุ่ม Document Tracking (เห็นแค่ Owner) (DEC-380)', 'maker', 'detail', function (S) { S.sel = 'ELN-2025-1011'; });
  /* 21/12 DEC-381 (11:25): Additional documents = section card under Capital & History, the upload slot of the Declare form (no modal, no table, no approval).
     Maker attaches / removes; Checker / Approver download only; the Owner does not see it */
  function adScroll() { setTimeout(function () { var el = document.getElementById('rv-addocs'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); }, 60); }
  function adFiles(S, n) {
    var e = ent(S, E1005), list = window.__rcmsRv.adList(e), names = ['board-resolution.pdf', 'shareholder-id-copy.jpg', 'transfer-statement-page2.pdf', 'other-document.png'];
    for (var i = 0; i < n; i++) list.push({ name: names[i], size: '312 KB', by: 'FE0000002', at: '04/08/2026 11:0' + i });
  }
  R('maker-adddocs-card', G.maker, 'ใหม่ 21/12 · Maker · หน้าวิสาหกิจ COMPLETED: การ์ด section "Additional documents" ใต้ Capital & History · ช่องอัปโหลดแบบเดียวกับเอกสาร cash / asset / labour (Additional documents · 1/5 · Attach + chip ไฟล์) · กด Attach = บันทึกทันที ไม่มีขั้นอนุมัติ · ✕ ลบไฟล์ (DEC-381)', 'maker', 'detail', function (S) { S.sel = E1005; adScroll(); });
  R('maker-adddocs-empty', G.maker, 'ใหม่ 21/12 · Maker · ยังไม่มีเอกสารเพิ่มเติม: ช่อง 0/5 + Attach (DEC-381)', 'maker', 'detail', function (S) { S.sel = E1005; window.__rcmsRv.adList(ent(S, E1005)).length = 0; adScroll(); });
  R('maker-adddocs-full', G.maker, 'ใหม่ 21/12 · Maker · แนบครบ 5 ไฟล์: ปุ่ม Attach หาย (ไม่มีข้อความ Limit reached) (DEC-381)', 'maker', 'detail', function (S) { S.sel = E1005; adFiles(S, 4); adScroll(); });
  R('checker-adddocs', G.checker, 'ใหม่ 21/12 · Checker · การ์ด Additional documents: เห็นไฟล์ คลิก chip = ดาวน์โหลด · ไม่มี Attach / ✕ · ไม่มี Approve / Reject (DEC-381)', 'checker', 'detail', function (S) { S.sel = E1005; adFiles(S, 1); adScroll(); });
  R('approver-adddocs', G.approver, 'ใหม่ 21/12 · Approver · การ์ด Additional documents ดาวน์โหลดได้อย่างเดียว (DEC-381)', 'approver', 'detail', function (S) { S.sel = E1005; adFiles(S, 1); adScroll(); });
  R('owner-adddocs-none', G.owner, 'ใหม่ 21/12 · Owner · Capital Details COMPLETED: ไม่มีการ์ด Additional documents (เจ้าหน้าที่เห็นเท่านั้น) (DEC-381)', 'owner', 'mycap', function (S) { asOwner(S, E1005); });
  /* 21/12 DEC-382: the Maker has no Penalties card; it gets the Owner's My Invoices & Receipts card (same columns and buttons + the Maker's Waive button) at the bottom of the page */
  R('maker-invoices-card', G.maker, 'ใหม่ 21/12 · Maker · ELN-2025-1016 ค่าปรับค้าง: ไม่มีการ์ด Penalties แล้ว · การ์ด My Invoices & Receipts แบบเดียวกับ Owner อยู่ล่างสุดของหน้า (Type / Item / Amount / Due / Status / Action) · แถวค่าปรับ Pending มี Waive + Upload proof of payment · แถว Paid มี View receipt (DEC-382)', 'maker', 'detail', function (S) { S.sel = E1016; scrollInv(); });
  R('maker-invoices-overdue', G.maker, 'ใหม่ 21/12 · Maker · ELN-2024-1004 OVERDUE 150 วัน: My Invoices & Receipts (ค่าปรับช่วง 1 Paid · ช่วง 2 Pending) (DEC-382)', 'maker', 'detail', function (S) { S.sel = E1004; scrollInv(); });
  SCREENS.forEach(function (s) { if (/^(owner-doctrack|maker-doctrack|maker-adddocs|checker-adddocs|approver-adddocs|owner-adddocs|maker-invoices)/.test(s.id)) s.fresh = '21/12'; });

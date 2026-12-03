/* Screen index, part 1 of 3: shared helpers of the screen states (G groups, sample ids, R(), declare/resubmit/appraisal helpers ...).
   build.mjs composes ONE closure: this file + every screens/<slug>.states.js (build-order.json "states") + screens.js (picker),
   so every helper and constant here is visible to every states file. Moved out of the old single screens.js on 23/11 (no logic change). */
  'use strict';

  var G = {
    pre: 'ก่อนเข้าระบบ (Login)',
    owner: 'Owner · ผู้ประกอบการ',
    newuser: 'New user · ผู้ใช้ใหม่',
    maker: 'Maker · เจ้าหน้าที่เคาน์เตอร์ APB',
    checker: 'Checker · เจ้าหน้าที่ตรวจสอบ',
    approver: 'Approver · ผู้อนุมัติ (E-Sign)',
    valfirm: 'Valuation firm · บริษัทประเมินราคา',
    external: 'External agency · หน่วยงานภายนอก',
    admin: 'Admin · ผู้ดูแลระบบ',
    viewer: 'Super Admin · อ่านอย่างเดียว (เดิม Ministry viewer · DEC-141)'
  };
  var GROUP_ORDER = [G.pre, G.owner, G.newuser, G.maker, G.checker, G.approver, G.valfirm, G.external, G.admin, G.viewer];

  var E1001 = 'ELN-2025-1001', E1002 = 'ELN-2025-1002', E1003 = 'ELN-2025-1003',
      E1004 = 'ELN-2024-1004', E1005 = 'ELN-2025-1005', E1006 = 'ELN-2025-1006',
      E1007 = 'ELN-2025-1007', E1008 = 'ELN-2024-1008', E1009 = 'ELN-2024-1009', E1010 = 'ELN-2025-1010';
  var INV_PENDING = 'INV-2026-1191', INV_PAID = 'INV-2026-1180';
  var SCREENS = [];

  function firstTab(role) { return role === 'maker' ? 'ret' : 'queue'; }
  function ent(S, id) { return S.ents.filter(function (e) { return e.id === id; })[0]; }
  function num(n) { return Number(n).toLocaleString('en-US'); }
  // Pose as the owner account of enterprise `id`: selects it.
  function asOwner(S, id) { S.sel = id; }
  // 20/11 D1: remove the tasks matching pred and every hist row (pay row, Verified, reject-pending) of their enterprises tagged with a removed ref
  function dropTasks(S, pred) {
    var gone = S.tasks.filter(pred), refs = gone.map(function (x) { return x.ref; });
    S.tasks = S.tasks.filter(function (x) { return !pred(x); });
    gone.forEach(function (x) { if (x.ent && x.ent.hist) x.ent.hist = x.ent.hist.filter(function (h) { return !(h && h.ref && refs.indexOf(h.ref) >= 0); }); });
  }

  /* R(id, group, label, role, view, fn): reset, sign in as role (null = login page), set view, let fn tweak S, render. */
  function R(id, group, label, role, view, fn) {
    SCREENS.push({
      id: id, group: group, label: label,
      run: function (api) {
        api.reset();
        var S = api.getS();
        if (role) { S.role = role; S.dashTab = firstTab(role); }
        S.view = view;
        if (fn) fn(S, api);
        api.render();
      }
    });
  }
  function signup(S, o) {
    S.loginStep = 'signup';
    S.signup = Object.assign({ step: 1, idType: 'cid', titleLo: 'mr', titleEn: 'mr', docs: {}, docErr: {} }, o || {});
  }
  function declare(S, id, mode, pays) {
    S.sel = id; S.entOpen = false;
    if (id === E1010) dropTasks(S, function (x) { return (x.ent && x.ent.id === E1010 && /^(APR-2026-|CAP-202608-0011)/.test(x.ref)); });   // 19/11: drop the base queue's mock request and the DEC-227 bundle seeds (CAP-202608-0011xx, 3 x ~150-200M) of E1010: they counted as earlier instalments ('Instalment 4, available 0'); seeds pushed by a screen stay
    S.form = { payMode: mode || 'full', pays: pays || [], err: '' };
  }
  function resub(S, id) { S.sel = id; S.entOpen = false; S.form = window.__rcmsRv.resubForm(ent(S, id)); }
  // idx (into e.hist) of the enterprise's latest payment row (what S.tx.idx points at)
  function lastRowIdx(S, id) { var r = window.__rcmsRv.payRows(ent(S, id)); return r[r.length - 1].idx; }
  // Really submit the edit form of a returned request (round 2), as the owner: the Capital tab must fold it into the same row.
  function resubmitNow(S, api, id) {
    asOwner(S, id); resub(S, id); S.view = 'declare'; api.render();
    if (S.form) S.form.petition = window.__rcmsRv.petMock();   // 10/11: the petition form is required at Submit
    var b = document.getElementById('submitDeclare'); if (b && b.onclick) b.onclick();
  }
  function ent1001Left(S) { var e = ent(S, E1001); return e.cap - e.paid; }
  // cash 40% + asset 80% of the outstanding amount, every required field and Required doc box filled (submit goes straight to the over-amount modal)
  function overPays(S, api) {
    var left = ent1001Left(S), c = api.payNew('cash', Math.round(left * 0.4)), a = window.__rcmsRv.asInNet(api.payNew('asset', Math.round(left * 0.8)));
    c.touched = a.touched = true; c.acctNo = '010-2-45821-3'; c.acctName = 'Infinitech Sole Co., Ltd';
    a.vals.deedNo = '4471-C';
    c.files = [{ k: 'BANK_STATEMENT', lbl: api.t('dcEvidence'), name: 'bank-slip.pdf', size: '312 KB' }];
    a.files = [{ k: 'TITLE_DEED', name: 'title-deed-copy.pdf', size: '1.2 MB' }, { k: 'OWNERSHIP_TRANSFER', name: 'ownership-transfer.pdf', size: '640 KB' }];
    declare(S, E1001, 'full', [c, a]);
  }
  function blocks(S, api, id) {
    var e = ent(S, id), left = e.cap - e.paid;
    return [api.payNew('cash', Math.round(left * 0.4)), window.__rcmsRv.asInNet(api.payNew('asset', Math.round(left * 0.4))), api.payNew('labour', Math.round(left * 0.2))];
  }
  /* 10/11 capital tranches (DEC-071/079/081/083): ELN-2025-1015 = 3 tranches, ELN-2025-1016 = 2 tranches with 4 penalty invoices (today 04/08/2026) */
  var E1015 = 'ELN-2025-1015', E1016 = 'ELN-2025-1016';
  function scrollHist() { setTimeout(function () { var el = document.getElementById('rv-hist'); if (el && el.scrollIntoView) el.scrollIntoView(); }, 60); }
  function scrollInv() { setTimeout(function () { var el = document.getElementById('rv-myinv'); if (el && el.scrollIntoView) el.scrollIntoView(); }, 60); }
  /* 10/11 customer sheet (Doc_Type / เอกสารยืนยัน): per-block document lists, cash source, petition form, file limits. E1010 has a single tranche (no picker). */
  function docBlock(S, api, kind) {
    var a;
    if (kind === 'cash' || kind === 'cashfor') { a = api.payNew('cash', 100000000); a.acctNo = '010-2-45821-3'; a.acctName = 'Savannakhet Rice Mill Co., Ltd.'; if (kind === 'cashfor') a.src = 'for'; }
    else if (kind === 'labour') { a = api.payNew('labour', 50000000); a.lb.name = 'Somsack Phommavong'; a.lb.idNo = '010123456789'; a.lb.role = 'Site engineer'; a.lb.months = '12'; }
    else {
      a = window.__rcmsRv.asInNet(api.payNew('asset', 100000000)); a.cat = kind;
      if (kind === 'car') a.vals = { licenseNo: 'ກກ 1234', estimatedPrice: num(100000000) };
      else if (kind === 'building') a.vals = { buildingName: 'Rice mill warehouse', totalPrice: num(100000000) };
      else a.vals.deedNo = '4471-C';
    }
    a.touched = true; return a;
  }
  function docScreen(id, label, kind, fn) {
    R(id, G.owner, 'ใหม่ 10/11 · Owner · แจ้งชำระทุน · ' + label, 'owner', 'declare', function (S, api) {
      asOwner(S, E1010); var p = docBlock(S, api, kind); declare(S, E1010, 'full', [p]); if (fn) fn(S, p, api);
    });
  }
  /* 16/11 penalty waive (DEC-098) + walk-in proof of payment (DEC-099): patches/zzzzzzzzzz-penalty-waive-2026-11-16.js */
  function penTask(S, id, stage) {   // a Checker / Approver case for an overdue enterprise that has penalty invoices (a fresh task on the seeded shape)
    var e = ent(S, id), n = e.id.slice(-4);
    var have = S.tasks.filter(function (x) { return x.ent && x.ent.id === id; })[0];   // 17/11: ELN-2025-1016 is seeded in the Checker queue (penalty-waive patch F)
    if (have) {
      if (stage === 'approve' && have.stage !== 'approve') toApprover(have);   // 01/12 D4: stage + trail + the "Verified by the Checker" row (before: the stage alone, so the Owner row still read Pending)
      S.taskI = S.tasks.indexOf(have); return have;
    }
    var tk = { ref: 'APR-2026-0961', ent: e, amt: Math.max(1, e.cap - e.paid), mode: 'cash', by: 'ນ. ຄຳລາ', at: '09:12', stage: stage,
      files: [{ k: 'doc0', lbl: 'ໃບນຳຝາກ', name: 'deposit-' + n + '.pdf' }],
      trail: [{ who: 'ນ. ຄຳລາ (Maker)', act: { lo: 'ຍື່ນຄຳຮ້ອງແຈ້ງຊຳລະທຶນ', en: 'Submitted a capital payment declaration' }, at: '04/08/2026 09:12' }] };
    if (stage === 'approve') tk.trail.push({ who: 'ນ. ສີວິໄລ (Checker)', act: { lo: 'ກວດສອບແລ້ວ ສົ່ງຕໍ່ຜູ້ອະນຸມັດ', en: 'Verified and sent to the approver' }, at: '04/08/2026 09:40' });
    S.tasks.push(tk); taskRow(tk); S.taskI = S.tasks.length - 1;
    return tk;
  }
  /* 01/12 D4: a state that adds data by hand writes EVERY copy through these helpers (headless/audit.cjs checks it):
     taskRow(tk)        the Capital & History row of a request pushed into S.tasks (+ the Verified row when it is already at the Approver)
     paidRow(e, amt)    the Completed row behind a confirmed amount set on e.paid
     rejectedReq(...)   a closed request: its row, the Reject event and e.rvRej */
  function taskRow(tk) {
    var e = tk.ent;
    e.hist.push({ d: '04/08/2026', a: { lo: 'ບັນທຶກການຊຳລະທຶນ (ລໍກວດສອບ)', en: 'Capital payment recorded (pending verification)' }, m: tk.mode, v: tk.amt, u: tk.by, f: (tk.files || []).length || 1,
      ch: tk.ch === 'online' ? '' : 'chCounter', st: 'pending', ref: tk.ref, pt: tk.ptype });
    if (tk.stage === 'approve' && !tk.rvRejPending) e.hist.push({ d: '04/08/2026', a: { lo: 'ກວດສອບໂດຍ Checker', en: 'Verified by the Checker' }, m: '', v: 0, u: 'ນ. ສີວິໄລ', f: '-', ch: '', st: 'complete', ref: tk.ref });
    return tk;
  }
  function paidRow(e, amt, date, mode) {
    e.hist.push({ d: date, a: { lo: 'ຊຳລະທຶນງວດທີ 1', en: 'Capital instalment 1 received' }, m: mode || 'cash', v: amt, u: 'ນ. ສີວິໄລ', f: '2', ch: 'chCounter', st: 'complete' });
  }
  function rejectedReq(e, ref, amt, reason, internal, at) {
    var day = String(at).slice(0, 10);
    e.hist.push({ d: day, a: { lo: 'ບັນທຶກການຊຳລະທຶນ (ລໍກວດສອບ)', en: 'Capital payment recorded (pending verification)' }, m: 'cash', v: amt, u: 'ນ. ຄຳລາ', f: '1', ch: 'chCounter', st: 'pending', ref: ref });
    e.hist.push({ d: day, a: { lo: 'ປະຕິເສດຄຳຂໍ - ' + reason, en: 'Request rejected - ' + reason }, m: '', v: 0, u: 'ນ. ສີວິໄລ', f: '-', ch: '', st: 'rejected', internal: internal, ref: ref });
    e.rvRej = { ref: ref, reason: { lo: reason, en: reason }, internal: internal, by: 'ນ. ສີວິໄລ', stage: 'checker', at: at };
  }
  function penOf(S, id) { return S.invs.filter(function (x) { return x.ent === id && x.kind === 'penalty'; }); }
  function pendOf(S, id) { return penOf(S, id).filter(function (x) { return x.status === 'PENDING'; }); }
  var WV = ' (ข้อเสนอ: บังคับเหตุผล · waive เต็มจำนวน)', PF = ' (ใครตรวจหลักฐานยังไม่สรุป)';
  function proofSent(S, id) { var iv = pendOf(S, id)[0]; iv.status = 'PROOF_SENT'; iv.proofFile = 'bank-slip.pdf'; iv.proofAt = '04/08/2026'; iv.proofNote = ''; }
  // Really submit an asset declaration as the owner (E1010, one asset covering the outstanding amount): the task goes to stage 'appraisal', one valjob is created.
  function appraisalNow(S, api, id) {
    asOwner(S, id);
    var e = ent(S, id);
    e.capBy = { cash: 0, asset: e.cap, labour: 0 };   // 17/11: registered capital all Asset, so the full-outstanding Asset item passes DEC-165
    var a = window.__rcmsRv.asInNet(api.payNew('asset', e.cap - e.paid));
    a.touched = true; a.shareholder = window.__rcmsRv.shareholders(e)[0];   // DEC-208 (18/11): every item needs a shareholder at Submit
     a.vals.deedNo = '4471-C';
    a.files = [{ k: 'TITLE_DEED', name: 'title-deed-copy.pdf', size: '1.2 MB' }, { k: 'OWNERSHIP_TRANSFER', name: 'ownership-transfer.pdf', size: '640 KB' }];
    declare(S, id, 'full', [a]); S.view = 'declare'; api.render();
    if (S.form) S.form.petition = window.__rcmsRv.petMock();   // 10/11: the petition form is required at Submit
    var b = document.getElementById('submitDeclare'); if (b && b.onclick) b.onclick();
    S.view = 'mycap';
  }
  // 08/11 capital flow: every firm submits its result (appraised = declared x factor) through the same hook the valuer's Submit button uses.
  // 19/11 (DEC-213): the ordinary screens use factor 0.9 (appraised stays within the remaining Asset, no over-appraisal box); only the *-over-appraisal screens use 1.25.
  function apprDone(S, api, id, factor) {
    S.role = 'owner';
    appraisalNow(S, api, id);
    S.valjobs.filter(function (j) { return j.rvTaskRef && !j.seeded; }).forEach(function (j) { j.amt = Math.round(j.amt * factor); window.__rcmsRv.jobDone(j); });
    S.view = 'mycap'; S.sel = id;
  }
  function openTask(S, id) { return S.tasks.filter(function (x) { return x.ent.id === id; })[0]; }
  // DEC-213 (19/11): E1010, registered capital 500,000,000 all Asset, nothing paid -> remaining Asset of the tranche 500,000,000; declared 500,000,000, appraised 625,000,000 (x1.25) -> counted 500,000,000, excess 125,000,000 (patch zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz-dec213-over-appraisal-2026-11-19.js)
  // 20/11 D3: a request the Checker passed = stage 'approve' + trail line + "Verified by the Checker" row tagged with the ref (the Owner row then reads Approved, like a played pass)
  function toApprover(tk) {
    tk.stage = 'approve';
    tk.trail.push({ who: 'ນ. ສີວິໄລ (Checker)', act: { lo: 'ກວດສອບແລ້ວ ສົ່ງຕໍ່ຜູ້ອະນຸມັດ', en: 'Verified and sent to the approver' }, at: '04/08/2026 10:04' });
    tk.ent.hist.push({ d: '04/08/2026', a: { lo: 'ກວດສອບໂດຍ Checker', en: 'Verified by the Checker' }, m: '', v: 0, u: 'ນ. ສີວິໄລ', f: '-', ch: '', st: 'complete', ref: tk.ref });
  }
  function overApprNow(S, api) { apprDone(S, api, E1010, 1.25); return openTask(S, E1010); }
  function valJobScreen(S, api) {
    appraisalNow(S, api, E1010);
    S.role = 'valfirm'; S.valForm = { val: null, files: [], err: '', docType: 'valReport', docErr: '' };
    S.valI = S.valjobs.indexOf(S.valjobs.filter(function (j) { return j.rvTaskRef && !j.seeded; })[0]); S.view = 'valjobdetail';
  }
  // 09/11: the firm returns ONE asset (job status 'returned', pay.ret on the item); the request stays in the appraisal phase.
  function assetReturnedNow(S, api) {
    valJobScreen(S, api); api.render();
    S.cfValRetTxt = 'ไม่พบเอกสารสิทธิ์ที่ตรงกับทรัพย์สินที่แจ้ง กรุณาแนบสำเนาโฉนดที่ชัดเจนแล้วส่งใหม่'; S.modal = { type: 'cfValRet', ji: S.valI, err: '' }; api.render();
    var b = document.querySelector('[data-cfvalretok]'); if (b && b.onclick) b.onclick();
    S.role = 'owner'; S.sel = E1010; S.modal = null; S.bell = true;
  }
  // 09/11 multi-item request: really submit ONE request on E1010 with 5 items (cash 100M + labour 50M + land 200M + building 100M + car 50M = 500M LAK = the full outstanding amount).
  // The 3 assets each become a valuation job (parts 1/3..3/3). Firms are all in-network (an out-of-network firm would park its job in 'outapprove').
  function multiItemNow(S, api, id, withOther) {   // withOther: the building becomes an asset of type Other (DEC-264) = the Other group of the grouped payment list
    id = id || E1010; S.role = 'owner'; asOwner(S, id);
    ent(S, id).capBy = { cash: 100000000, asset: 350000000, labour: 50000000 };   // 17/11 DEC-201: each added type must equal its registered amount
    var f = function (k, lbl, name, size) { return { k: k, lbl: lbl, name: name, size: size }; };
    var c = api.payNew('cash', 100000000), lb = api.payNew('labour', 50000000);
    var land = window.__rcmsRv.asInNet(api.payNew('asset', 200000000)), bld = window.__rcmsRv.asInNet(api.payNew('asset', 100000000)), car = window.__rcmsRv.asInNet(api.payNew('asset', 50000000));
    c.acctNo = '010-2-45821-3'; c.acctName = 'Savannakhet Rice Mill Co., Ltd.'; c.files = [f('BANK_STATEMENT', api.t('dcEvidence'), 'bank-slip.pdf', '312 KB')];
    lb.lb.name = 'Somsack Phommavong'; lb.lb.idNo = '010123456789'; lb.lb.role = 'Site engineer'; lb.lb.months = '12';
    lb.files = [f('PARTNERSHIP_AGREEMENT', 'Partnership agreement', 'labour-contribution-agreement.pdf', '860 KB'), f('OTHER', 'Other documents', 'id-passport-copy.pdf', '420 KB')];
    land.vals.deedNo = '4471-C'; land.firmName = 'Lao Valuation Co., Ltd.';
    land.files = [f('TITLE_DEED', 'Title deed', 'title-deed-copy.pdf', '1.2 MB'), f('OWNERSHIP_TRANSFER', 'Ownership transfer', 'ownership-transfer.pdf', '640 KB')];
    bld.cat = 'building'; bld.vals = { buildingName: 'Rice mill warehouse', totalPrice: num(100000000) }; bld.firmName = 'Mekong Appraisal';
    bld.files = [f('TITLE_DEED', 'Land title of the site', 'title-deed-copy-2.pdf', '1.1 MB'), f('OWNERSHIP_TRANSFER', 'Ownership transfer', 'ownership-transfer-2.pdf', '700 KB')];
    if (withOther) { bld.cat = 'other'; bld.vals = { estimatedPrice: num(100000000) }; bld.firmName = 'Mekong Appraisal'; bld.files = [f('OTHER', 'Other documents', 'equipment-list.pdf', '540 KB')]; }
    car.cat = 'car'; car.vals = { licenseNo: 'ກກ 1234', estimatedPrice: num(50000000) }; car.firmName = 'Lao Valuation Co., Ltd.';
    car.files = [f('VEHICLE_REGISTRATION', 'Vehicle registration', 'vehicle-registration.pdf', '540 KB'), f('OWNERSHIP_TRANSFER', 'Ownership transfer', 'ownership-transfer-car.pdf', '510 KB')];
    var pays = [c, lb, land, bld, car]; pays.forEach(function (p) { p.touched = true; p.shareholder = window.__rcmsRv.shareholders(ent(S, id))[0]; });   // DEC-208
    declare(S, id, 'full', pays); S.view = 'declare'; api.render();
    if (S.form) S.form.petition = window.__rcmsRv.petMock();   // 10/11: the petition form is required at Submit
    var b = document.getElementById('submitDeclare'); if (b && b.onclick) b.onclick();
    S.view = 'mycap'; S.sel = id;
  }
  // 25/11 DEC-299: the request of the hand-written History story (E1010): cash 120M + cash 30M + land 350M (appraised 350M = declared; DEC-302: above declared would be a Checker reject), really submitted; S.rqStory marks it.
  // toApproverToo = the Checker passed it (stage approve). Returns the task.
  function storyNow(S, api, toApproverToo) {
    S.role = 'owner'; asOwner(S, E1010);
    ent(S, E1010).capBy = { cash: 150000000, asset: 350000000, labour: 0 };
    var f = function (k, lbl, name, size) { return { k: k, lbl: lbl, name: name, size: size }; };
    var c1 = api.payNew('cash', 120000000), c2 = api.payNew('cash', 30000000), land = window.__rcmsRv.asInNet(api.payNew('asset', 350000000));
    [c1, c2].forEach(function (c, n) { c.acctNo = '010-2-45821-' + (3 + n); c.acctName = 'Savannakhet Rice Mill Co., Ltd.'; c.files = [f('BANK_STATEMENT', api.t('dcEvidence'), 'bank-slip-' + (n + 1) + '.pdf', '312 KB')]; });
    land.vals.deedNo = '4471-C'; land.firmName = 'Mekong Appraisal';
    land.files = [f('TITLE_DEED', 'Title deed', 'title-deed-copy.pdf', '1.2 MB'), f('OWNERSHIP_TRANSFER', 'Ownership transfer', 'ownership-transfer.pdf', '640 KB')];
    var pays = [c1, c2, land]; pays.forEach(function (p) { p.touched = true; p.shareholder = window.__rcmsRv.shareholders(ent(S, E1010))[0]; });
    declare(S, E1010, 'full', pays); S.view = 'declare'; api.render();
    if (S.form) S.form.petition = window.__rcmsRv.petMock();
    var b = document.getElementById('submitDeclare'); if (b && b.onclick) b.onclick();
    S.role = 'owner';
    S.valjobs.filter(function (j) { return j.rvTaskRef && !j.seeded; }).forEach(function (j) { j.amt = 350000000; window.__rcmsRv.jobDone(j); });
    var tk = openTask(S, E1010);
    if (toApproverToo) toApprover(tk);
    S.rqStory = tk.ref;
    return tk;
  }
  function multiJobs(S) { return S.valjobs.filter(function (j) { return j.rvTaskRef && j.part && !j.seeded; }); }
  // every asset firm submits its result (appraised = declared x factor); `only` = how many of the jobs to finish
  function multiApprDone(S, api, factor, only) {
    multiItemNow(S, api); S.role = 'owner';   // the submit hook swaps the role back to the screen's own role; jobDone renders the owner page
    multiJobs(S).slice(0, only == null ? 99 : only).forEach(function (j) { j.amt = Math.round(j.amt * factor); window.__rcmsRv.jobDone(j); });
    S.view = 'mycap'; S.sel = E1010;
  }
  /* ---------- 11/11 DEC-089 MOIC (Checker) เป็นผู้ประเมินทรัพย์สิน · rules: patches/zzzzzzz-moic-2026-11-11.js ---------- */
  // Really submit ONE request on E1010 as the owner (full outstanding = cash 100M + asset items). `assets` = [{ firm: 'moic' | 'in', cat, amt, vals, files }]; a firm name is set only for 'in'.
  function moicNow(S, api, assets) {
    S.role = 'owner'; asOwner(S, E1010);
    var f = function (k, lbl, name, size) { return { k: k, lbl: lbl, name: name, size: size }; };
    var e = ent(S, E1010), c = api.payNew('cash', 100000000);
    c.acctNo = '010-2-45821-3'; c.acctName = 'Savannakhet Rice Mill Co., Ltd.'; c.files = [f('BANK_STATEMENT', api.t('dcEvidence'), 'bank-slip.pdf', '312 KB')];
    var pays = [c].concat(assets.map(function (x) {
      var a = api.payNew('asset', x.amt); a.cat = x.cat; a.vals = x.vals; a.files = x.files;
      if (x.firm === 'in') { window.__rcmsRv.asInNet(a); a.firmName = 'Lao Valuation Co., Ltd.'; }
      return a;
    }));
    pays.forEach(function (p) { p.touched = true; });
    declare(S, E1010, 'full', pays); S.view = 'declare'; api.render();
    if (S.form) S.form.petition = window.__rcmsRv.petMock();   // 10/11: the petition form is required at Submit
    var b = document.getElementById('submitDeclare'); if (b && b.onclick) b.onclick();
    S.view = 'mycap'; S.sel = E1010;
  }
  var MOIC_LAND = { firm: 'moic', cat: 'land', amt: 400000000, vals: { deedNo: '4471-C', landEstimatedPrice: num(400000000) },
    files: [{ k: 'TITLE_DEED', name: 'title-deed-copy.pdf', size: '1.2 MB' }, { k: 'OWNERSHIP_TRANSFER', name: 'ownership-transfer.pdf', size: '640 KB' }] };
  function moicAllNow(S, api) { moicNow(S, api, [MOIC_LAND]); }
  function moicMixedNow(S, api) {
    moicNow(S, api, [
      { firm: 'moic', cat: 'land', amt: 200000000, vals: { deedNo: '4471-C', landEstimatedPrice: num(200000000) }, files: MOIC_LAND.files },
      { firm: 'in', cat: 'car', amt: 200000000, vals: { licenseNo: 'ກກ 1234', estimatedPrice: num(200000000) },
        files: [{ k: 'VEHICLE_REGISTRATION', name: 'vehicle-registration.pdf', size: '540 KB' }, { k: 'OWNERSHIP_TRANSFER', name: 'ownership-transfer-car.pdf', size: '510 KB' }] }
    ]);
  }
  /* ---------- 11/11 Checker gate (total after appraisal vs the amount required for the round) · rules: patches/zzzzzzzz-checker-gate-2026-11-11.js ---------- */
  // Really submit ONE asset request on E1010 (in-network firm), every firm submits `apprAmt` as its appraisal, then the Checker opens the case.
  // `paid` > 0 = the final-instalment case (E1010: registered capital 500M, confirmed 150M -> outstanding 350M, like CAP-202608-000919); `mode` 'partial' = instalment 1.
  function gateNow(S, api, o) {
    var e = ent(S, E1010);
    e.capBy = { cash: 0, asset: e.cap, labour: 0 };   // 17/11 DEC-201: an asset-only request must equal the remaining Asset amount
    if (o.paid) {
      e.paid = o.paid; e.status = 'PARTIAL'; paidRow(e, o.paid, '20/07/2026', 'asset');   // 01/12 D4: the confirmed amount has its Completed row
      e.insts = [{ no: 1, amt: o.paid, state: 'paid', meta: { lo: 'ຢືນຢັນແລ້ວ 20/07/2026', en: 'Confirmed 20/07/2026' } },
        { no: 2, amt: e.cap - o.paid, state: 'due', meta: { lo: 'ຍັງບໍ່ມີການຊຳລະ', en: 'No payment received yet' } }];
    }
    asOwner(S, E1010);
    var a = window.__rcmsRv.asInNet(api.payNew('asset', o.declared));
    a.touched = true; a.shareholder = window.__rcmsRv.shareholders(e)[0]; a.vals.deedNo = '4471-C';
    a.files = [{ k: 'TITLE_DEED', name: 'title-deed-copy.pdf', size: '1.2 MB' }, { k: 'OWNERSHIP_TRANSFER', name: 'ownership-transfer.pdf', size: '640 KB' }];
    declare(S, E1010, o.mode || 'full', [a]); S.view = 'declare'; api.render();
    if (S.form) S.form.petition = window.__rcmsRv.petMock();   // 10/11: the petition form is required at Submit
    var b = document.getElementById('submitDeclare'); if (b && b.onclick) b.onclick();
    S.role = 'owner';
    S.valjobs.filter(function (j) { return j.rvTaskRef && !j.seeded; }).forEach(function (j) { j.amt = o.appraised; window.__rcmsRv.jobDone(j); });
    var tk = openTask(S, E1010);
    S.role = 'checker'; S.dashTab = 'queue'; S.modal = null; S.taskI = S.tasks.indexOf(tk); S.view = 'task';
  }
  /* ---------- 09/11 เพิ่มทุน (capital increase from eBRS) · rules: patches/review-2026-11-09-increase.js ---------- */
  var INC_ADD = 300000000;
  function incApply(S, id) { window.__rcmsRv.applyIncrease(ent(S, id), INC_ADD, window.__rcmsRv.INC_TODAY); }
  // S2 (appraisal): a SPLIT request on E1010 (cash 50M + land 150M = 200M, land still at the valuation firm), submitted for real; then eBRS raises the capital.
  function incAppraisalNow(S, api) {
    S.role = 'owner'; asOwner(S, E1010);
    var f = function (k, lbl, name, size) { return { k: k, lbl: lbl, name: name, size: size }; };
    var c = api.payNew('cash', 50000000), land = window.__rcmsRv.asInNet(api.payNew('asset', 150000000));
    c.acctNo = '010-2-45821-3'; c.acctName = 'Savannakhet Rice Mill Co., Ltd.'; c.files = [f('BANK_STATEMENT', api.t('dcEvidence'), 'bank-slip.pdf', '312 KB')];
    land.vals.deedNo = '4471-C'; land.firmName = 'Lao Valuation Co., Ltd.'; land.files = [f('TITLE_DEED', 'Title deed', 'title-deed-copy.pdf', '1.2 MB'), f('OWNERSHIP_TRANSFER', 'Ownership transfer', 'ownership-transfer.pdf', '640 KB')];
    [c, land].forEach(function (p) { p.touched = true; });
    declare(S, E1010, 'partial', [c, land]); S.view = 'declare'; api.render();
    if (S.form) S.form.petition = window.__rcmsRv.petMock();   // 10/11: the petition form is required at Submit
    var b = document.getElementById('submitDeclare'); if (b && b.onclick) b.onclick();
    S.role = 'owner'; S.view = 'mycap'; S.sel = E1010; incApply(S, E1010);
  }
  // S2 (Checker): the seeded request of E1002 is made a 100% ONETIME request (450M) at the Checker; then eBRS raises the capital to 750M.
  function incCheckerNow(S) {
    asOwner(S, E1002);
    var e = ent(S, E1002), tk = openTask(S, E1002);
    tk.amt = e.cap; tk.rvDecl = e.cap; tk.rvMin = e.cap; tk.ptype = 'ONETIME'; tk.capAtSubmit = e.cap;
    tk.pays = window.__rcmsRv.d3Pays(e, window.__rcmsRv.capBy(e)); tk.mode = tk.pays.map(function (p) { return p.type; }).join(',');   // 20/11 D3: 100% = every type at its eBRS amount (was all cash, over the eBRS cash amount)
    e.hist = e.hist.filter(function (h) { return h.ref !== tk.ref; });   // 20/11 D3: the seeded 30% row of this request goes (it stayed as a second open row with the same ref)
    e.rvInstsBak = JSON.parse(JSON.stringify(e.insts));
    e.insts = [{ no: 1, amt: e.cap, state: 'review', meta: { lo: 'ສົ່ງກວດສອບແລ້ວ 04/08/2026 08:52 · ຊຳລະຄັ້ງດຽວ', en: 'Sent for verification on 04/08/2026 08:52 · one-time payment' } }];
    e.hist.push({ d: '04/08/2026', a: { lo: 'ບັນທຶກການຊຳລະທຶນ (ລໍກວດສອບ)', en: 'Capital payment recorded (pending verification)' }, m: tk.mode, v: e.cap, u: tk.by, f: '1', ch: 'chCounter', st: 'pending', rvRound: 1, pt: 'ONETIME', ref: tk.ref, pays: JSON.parse(JSON.stringify(tk.pays)) });
    incApply(S, E1002);
    return tk;
  }
  function incApproverNow(S) {   // the Checker verified it (stage 'approve')
    var tk = incCheckerNow(S);
    toApprover(tk);   // 20/11 D3: the Verified row carries the ref
    return tk;
  }
  // Drafts: fill a cash block and press "Save draft" for real.
  function draftNow(S, api, id, n) {
    asOwner(S, id);
    for (var i = 0; i < Math.min(n, 1); i++) {   // DEC-065: one draft per enterprise per side
      var e = ent(S, id), c = api.payNew('cash', Math.round((e.cap - e.paid) * (0.35 + i * 0.1)));
      c.touched = true; c.acctNo = '010-2-45821-3'; c.acctName = 'Infinitech Sole Co., Ltd'; c.files = [{ k: 'BANK_STATEMENT', lbl: api.t('dcEvidence'), name: 'bank-slip.pdf', size: '312 KB' }];
      declare(S, id, 'full', [c]); S.view = 'declare'; api.render();
      var b = document.getElementById('cfSaveDraft'); if (b && b.onclick) b.onclick();
    }
    S.view = 'mycap'; S.sel = id;
    var tt = document.getElementById('toasts'); if (tt) tt.innerHTML = '';   // drop the "Draft saved" toast left by the real Save draft press
  }
  function oncePays(S, api, id, amt) {   // one cash block covering exactly the outstanding amount, every required field and doc box filled
    var c = api.payNew('cash', amt);
    c.touched = true; c.acctNo = '010-2-45821-3'; c.acctName = 'Infinitech Sole Co., Ltd';
    c.files = [{ k: 'BANK_STATEMENT', lbl: api.t('dcEvidence'), name: 'bank-slip.pdf', size: '312 KB' }];
    return c;
  }
  // 08/11 Maker "Drafts" menu: seed drafts straight into e.rvDrafts (4 enterprises, one draft each, 2 savers); n = how many to keep (0 = empty state)
  function makerDraftsSeed(S, api, n) {
    var mk = function (type, amt) { var c = api.payNew(type, amt); if (type === 'asset') window.__rcmsRv.asInNet(c); c.touched = true; return c; };
    var specs = [
      [E1002, 'DRF-1001', 'partial', 'cash', 135000000, '03/08/2026 14:20', 'ນ. ຄຳລາ'],
      [E1001, 'DRF-1002', 'full', 'cash', 150000000, '04/08/2026 09:12', 'ນ. ຄຳລາ'],
      [E1003, 'DRF-1003', 'full', 'labour', 400000000, '04/08/2026 10:05', 'ນ. ຄຳລາ'],
      [E1004, 'DRF-1004', 'full', 'asset', 200000000, '04/08/2026 11:30', 'ນ. ຄຳລາ']
    ];
    specs.slice(0, n).forEach(function (x) {
      var e = ent(S, x[0]); (e.rvDrafts = e.rvDrafts || []).push({ id: x[1], payMode: x[2], byRole: 'maker', pays: [mk(x[3], x[4])], savedAt: x[5], by: x[6] });
    });
  }
  function apBundleOpen(S) { var x = S.tasks.filter(function (q) { return q.ref === 'CAP-202608-001101'; })[0]; S.dashTab = 'queue'; S.apBundle = { ent: x.ent.id, tr: 'T1' }; S.apbOpen = { 'CAP-202608-001101': true, 'CAP-202608-001102': true }; }

  /* ---------- Valuation firm ---------- */
  // 20/11 D3 Part 2 (B17): the seeded valuation jobs are tied to open requests (all past the appraisal step = accepted), so the cases that show a job in another
  // state add a stand-alone sample job of that state to the list (picker demo only; it is not part of the seed).
  var SAMPLE_JOBS = {
    doing: { id: 'VAL-2026-0341', ent: 'ELN-2025-1001', type: 'land', asset: { lo: 'ທີ່ດິນ 2 ຕອນ', en: '2 land plots' }, firm: 'Lao Valuation Co., Ltd.', net: 'in', amt: 700000000, status: 'doing' },
    wait: { id: 'VAL-2026-0338', ent: 'ELN-2025-1006', type: 'machine', asset: { lo: 'ເຄື່ອງຈັກ 6 ລາຍການ', en: '6 machinery items' }, firm: 'Mekong Appraisal', net: 'in', amt: 3780000000, status: 'wait' },
    outapprove: { id: 'VAL-2026-0356', ent: 'ELN-2025-1003', type: 'building', asset: { lo: 'ອາຄານສາງສິນຄ້າ', en: 'Warehouse building' }, firm: 'Indochina Asset', net: 'out', amt: 1540000000, status: 'outapprove' }
  };
  function jobIdx(S, st, sample) {   // sample = true: always a stand-alone job (it is changed by the case)
    var i = -1; S.valjobs.forEach(function (j, k) { if (i < 0 && j.status === st && (!sample || !j.rvTaskRef)) i = k; });
    if (i < 0 && SAMPLE_JOBS[st]) { S.valjobs.push(JSON.parse(JSON.stringify(SAMPLE_JOBS[st]))); i = S.valjobs.length - 1; }
    if (i < 0) S.valjobs.forEach(function (j, k) { if (i < 0 && j.status === st) i = k; });
    return i < 0 ? 0 : i;
  }


  /* ---------- 16/11 MOIC answers (DEC-133 .. DEC-143) · patches/zzzzzzzzzzzz-moic-1611-2026-11-16.js ---------- */
  var E1018 = 'ELN-2025-1018';   // Savannakhet Agri: T1 fully paid, unsigned, T2 (capital increase) 30% paid
  function mxPend(S, i) {   // task i: the Checker asked to reject, now waiting for the Approver
    var x = S.tasks[i];
    x.stage = 'approve';
    x.rvRejPending = { ext: 'Bank slip is unreadable - please upload a clear copy', int: 'Checker suspects an altered stamp; see call log 04/08', by: 'ນ. ສີວິໄລ', at: '04/08/2026' };
    x.trail.push({ who: 'ນ. ສີວິໄລ (Checker)', act: { lo: 'ຂໍປະຕິເສດ - ລໍຖ້າ Approver ຢືນຢັນ', en: 'Reject requested - awaiting the Approver' }, at: '04/08/2026 11:20' });
    x.ent.hist.push({ d: '04/08/2026', a: { lo: 'ຂໍປະຕິເສດ - ' + x.rvRejPending.ext, en: 'Reject requested by Checker - ' + x.rvRejPending.ext }, m: '', v: 0, u: 'ນ. ສີວິໄລ', f: '-', ch: '', internal: x.rvRejPending.int, st: 'rejectpending', rvk: ['hlRejPend', 'p-warn'], ref: x.ref });
  }
  function mxCert(S, i, signed) {
    var c = window.__rcmsRv.mx.certData(S.tasks[i]);
    if (signed) { c.by = 'ຫົວໜ້າພະແນກ'; c.at = '04/08/2026'; }
    return c;
  }
  function mxAsset(S, api) {   // 17/11 (DEC-174): really submit an Asset item with an in-network firm (ELN-2025-1010) (task goes to stage appraisal)
    appraisalNow(S, api, E1010);   // (appraisalNow already sets capBy = all Asset so the full Asset payment passes DEC-165)
  }
  // DEC-198 (18/11) -> DEC-202 (18/11): Approve and Sign are separate; ONE signature per enterprise once every tranche is fully paid
  var E1017 = 'ELN-2025-1017', E1011 = 'ELN-2025-1011';
  function signDemo(S, id) {   // demo state: the enterprise is already signed (one certificate for the whole capital)
    var e = S.ents.filter(function (x) { return x.id === id; })[0]; if (!e) return;
    e.sigPendAt = null; e.unsignedTr = null;
    e.certs = [{ tr: 'ALL', ids: window.__rcmsRv.tr.calc(e).map(function (r) { return r.id; }), no: 'CERT-' + id.replace(/\D/g, '') + '-ALL', amt: e.cap, at: '04/08/2026', by: 'ຫົວໜ້າພະແນກ' }];
  }


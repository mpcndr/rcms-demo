/* screens/approver-bundle.js - code of screen approver-bundle (DEC-227 bundled approval). Screen states: screens/approver-bundle.states.js.
   Load order: build-order.json. Each "// ==== from patches/<file>" section is code moved from that old patch file (23/11, no logic change);
   a section marked "(part)" is one piece of a split file, and "dup" helpers in it are copies of tiny helpers of that old file. */
// ==== from patches/zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz-dec227-approver-bundle-2026-11-19.js (part; dup helpers: trOf, trOut, isSplit, plan, extra, TODAY, bundleList, chk, chip) ====
/* Shared patch (DEC-227, 19/11, พี่ทีม): Approver queue shows work the Checkers have finished.
   - ONETIME requests (and any task without tk.ptype 'INSTALLMENT', e.g. the older seeded tasks): unchanged, they reach the Approver as soon as the Checker passes them.
   - Split requests (tk.ptype 'INSTALLMENT') that the Checker passed (stage 'approve'): grouped by enterprise + tranche. The group is hidden from the Approver until the
     passed amounts add up to the tranche's outstanding amount (TR.calc row .out; tranche capital when nothing is paid yet). Then the Approver gets ONE row:
     Ref = first ref + " +N", Mode = "Split · N requests", Amount = bundle total; opening the row opens the "Tranche review" page (DEC-232, S.view 'apBundle').
   - Implementation: vApproverDash runs with the hidden / merged tasks temporarily moved out of stage 'approve' (like the pending-reject trick on the Approver dashboard), so the queue rows,
     the Overview KPI + next-up note and the sidebar count all count rows the same way; the sidebar count outside that render is corrected in menus() (shell/nav.js, through window.__rcmsRv.apbExtra).
   - Checker "Forwarded - pending approval" list (ckAtAp): a request still waiting for the rest of its tranche shows the pill "Waiting for full tranche".
   - Seed (seedTasks in data/seed.js): ELN-2025-1105 = one split tranche with 2 Checker-passed requests (30% + 70%, the 2-declaration rule) that reach the full amount (bundle row) and one with 1 of 2 passed (hidden, pill; the 2nd request is still at the Checker).
   @vars: S, D
   - DEC-232 (19/11) Tranche review page (S.view 'apBundle', S.apBundle = {ent, tr}): header (back to Pending approval, enterprise + reg no, tranche, pill), summary strip (Tranche amount /
     Total of requests / Number of requests / Last Checker pass), one collapsible card per request in instalment order (first open): amount per type (+ appraisal value of assets), documents,
     "Passed by <checker> · <time>", own Return / Reject buttons (reason modal 'apbReason', reason required) -> that request leaves stage approve, so the tranche drops out of the queue until
     the Checker passes a replacement; sticky bar "Approve all (N requests)" -> certificate preview of the tranche -> Sign -> OTP -> approve(i) for every request -> done modal with the signed certificate
     (DEC-254: Approve and Sign are one step, flow in shared/approver-signing.js, window.__rcmsRv.ss.start). Seed bundle (a) = 2 requests with items + documents.
   @vars: S, D, LU
   @patches: modeLbl, vModal, bind
   (reads t, fmt, esc, luSvg, who, shell, sumCard, metric, pill, toast, approve, render, go, payNew, numOf)
*/
(function () {
  'use strict';
  Object.assign(D.en, { apSplitN: 'Split · {n} requests', ckWaitTr: 'Waiting for full tranche', ckWaitTrTip: 'Split request: the Approver gets it once the Checker has passed the whole tranche' });
  Object.assign(D.lo, { apSplitN: 'ແບ່ງຈ່າຍ · {n} ຄຳຂໍ', ckWaitTr: 'ລໍຖ້າຄົບຍອດງວດ', ckWaitTrTip: 'ຄຳຂໍແບ່ງຊຳລະ: ຜູ້ອະນຸມັດຈະໄດ້ຮັບເມື່ອ Checker ຜ່ານຄົບຍອດງວດ' });

  var busy = false;
  function trOf(x) {
    var T = window.__rcmsRv && window.__rcmsRv.tr, e = x.ent;
    if (x.tr) return x.tr;
    var r = T ? T.calc(e).filter(function (q) { return q.out > 0; })[0] : null;
    return r ? r.id : 'T1';
  }
  function trOut(x) {
    var T = window.__rcmsRv && window.__rcmsRv.tr, e = x.ent;
    if (!T) return Math.max(0, e.cap - e.paid);
    var id = trOf(x), r = T.calc(e).filter(function (q) { return q.id === id; })[0];
    return r ? r.out : Math.max(0, e.cap - e.paid);
  }
  function isSplit(x) { return x.stage === 'approve' && x.ptype === 'INSTALLMENT' && !x.rvRejPending; }
  // -> { hold: [tasks hidden], bundles: [[first, ...rest]], waitRefs: {ref: true} }
  function plan() {
    var g = {}, out = { hold: [], bundles: [], waitRefs: {} };
    S.tasks.forEach(function (x) { if (isSplit(x)) { var k = x.ent.id + '|' + trOf(x); (g[k] = g[k] || []).push(x); } });
    Object.keys(g).forEach(function (k) {
      var l = g[k], tot = l.reduce(function (a, x) { return a + x.amt; }, 0);
      if (tot >= trOut(l[0])) { if (l.length > 1) out.bundles.push(l); }
      else l.forEach(function (x) { out.hold.push(x); out.waitRefs[x.ref] = true; });
    });
    return out;
  }
  (window.__rcmsRv = window.__rcmsRv || {}).apbWait = function (ref) { return !!plan().waitRefs[ref]; };   // 20/11 D2: Checker passed, waits for the rest of the tranche (read by review-2026-11-06.js labels)
  function extra(p) { return p.hold.length + p.bundles.reduce(function (a, l) { return a + l.length - 1; }, 0); }   // rows that disappear from the Approver queue

  var _modeLbl = modeLbl;
  modeLbl = function (m) {
    if (typeof m === 'string' && m.indexOf('__split|') === 0) return t('apSplitN').replace('{n}', m.split('|')[1]);
    return _modeLbl.apply(this, arguments);
  };

  // DEC-227: while the Approver dashboard renders (vApproverDash, screens/approver-dashboard.js) the split requests that wait for the rest of their tranche leave stage
  // 'approve' and a complete bundle is ONE row (first ref + " +N", total, mode "Split · N requests"), so the queue rows, the Overview KPI + next-up note and the sidebar
  // count all count rows the same way. Returns { open: {task index: 'ent|tr'} (DEC-232: the bundle row opens the Tranche review page), restore() }.
  (window.__rcmsRv = window.__rcmsRv || {}).apbHold = function () {
    var p = plan(), saved = [], open = {};
    p.hold.forEach(function (x) { saved.push([x, { stage: x.stage }]); x.stage = 'apHold'; });
    p.bundles.forEach(function (l) {
      var first = l[0];
      saved.push([first, { ref: first.ref, amt: first.amt, mode: first.mode }]);
      l.slice(1).forEach(function (x) { saved.push([x, { stage: x.stage }]); x.stage = 'apBundled'; });
      first.ref = first.ref + ' +' + (l.length - 1); first.amt = l.reduce(function (a, x) { return a + x.amt; }, 0); first.mode = '__split|' + l.length;
    });
    p.bundles.forEach(function (l) { open[S.tasks.indexOf(l[0])] = l[0].ent.id + '|' + trOf(l[0]); });
    busy = true;
    return { open: open, restore: function () { busy = false; saved.forEach(function (s) { Object.assign(s[0], s[1]); }); } };
  };

  // Approver sidebar: queue rows that disappear (held / bundled), read by menus() in shell/nav.js; 0 while plan() is applied
  window.__rcmsRv.apbExtra = function () { return busy ? 0 : extra(plan()); };

  // Checker "Forwarded - pending approval" list: the "Waiting for full tranche" pill is drawn by vCheckerDash (screens/checker-dashboard.js) from apbWait

  /* ================= DEC-232: Tranche review page ================= */
  Object.assign(D.en, {
    apbTitle: 'Tranche review', apbBack: 'Pending approval', apbPill: 'Checker passed · full amount',
    apbSumH: 'Tranche summary', apbTrAmt: 'Tranche amount', apbTot: 'Total of requests', apbCnt: 'Number of requests', apbLast: 'Last Checker pass', apbReqs: '{n} requests',
    apbInst: 'Instalment {n}', apbSub: 'Submitted {d}', apbType: 'Type', apbDecl: 'Declared', apbAppr: 'Appraisal value', apbItems: 'Items', apbDocs: 'Documents', apbNoDocs: 'No documents',
    apbPassed: 'Passed by {who} · {at}', apbReturn: 'Return', apbReject: 'Reject', apbAll: 'Approve all ({n} requests)', apbBarTxt: '{n} requests · {amt} LAK · tranche {tr}',
    apbRetT: 'Return this request', apbRejT: 'Reject this request',
    apbRetP: 'The request goes back to the submitter. The tranche leaves your queue until it is complete again.', apbRejP: 'The request is rejected. The tranche leaves your queue until it is complete again.',
    apbReason: 'Reason (detailed)', apbReasonPh: 'Explain what is wrong and what the submitter must do', apbErr: 'Please give a detailed reason (at least 10 characters).',
    apbRetDone: 'Request returned', apbRejDone: 'Request rejected', apbLeaves: 'The tranche leaves your queue until it is complete again.',
    apbAppDone: '{n} requests approved',
    apbHistRet: 'Returned for correction - {r}', apbHistRej: 'Rejected - {r}', apbCash: 'Cash', apbAsset: 'Asset', apbLabour: 'Labour'
  });
  Object.assign(D.lo, {
    apbTitle: 'ກວດສອບງວດທຶນ', apbBack: 'ລໍຖ້າອະນຸມັດ', apbPill: 'Checker ຜ່ານແລ້ວ · ຄົບຍອດ',
    apbSumH: 'ສະຫຼຸບງວດທຶນ', apbTrAmt: 'ຍອດງວດທຶນ', apbTot: 'ລວມຍອດຄຳຂໍ', apbCnt: 'ຈຳນວນຄຳຂໍ', apbLast: 'Checker ຜ່ານຄັ້ງສຸດທ້າຍ', apbReqs: '{n} ຄຳຂໍ',
    apbInst: 'ງວດທີ {n}', apbSub: 'ຍື່ນເມື່ອ {d}', apbType: 'ປະເພດ', apbDecl: 'ຈຳນວນທີ່ແຈ້ງ', apbAppr: 'ມູນຄ່າປະເມີນ', apbItems: 'ລາຍການ', apbDocs: 'ເອກະສານ', apbNoDocs: 'ບໍ່ມີເອກະສານ',
    apbPassed: 'ຜ່ານໂດຍ {who} · {at}', apbReturn: 'ສົ່ງກັບ', apbReject: 'ປະຕິເສດ', apbAll: 'ອະນຸມັດທັງໝົດ ({n} ຄຳຂໍ)', apbBarTxt: '{n} ຄຳຂໍ · {amt} ກີບ · {tr}',
    apbRetT: 'ສົ່ງຄຳຂໍນີ້ກັບ', apbRejT: 'ປະຕິເສດຄຳຂໍນີ້',
    apbRetP: 'ຄຳຂໍຈະກັບໄປຫາຜູ້ຍື່ນ. ງວດທຶນຈະອອກຈາກຄິວຂອງທ່ານຈົນກວ່າຈະຄົບອີກຄັ້ງ.', apbRejP: 'ຄຳຂໍຖືກປະຕິເສດ. ງວດທຶນຈະອອກຈາກຄິວຂອງທ່ານຈົນກວ່າຈະຄົບອີກຄັ້ງ.',
    apbReason: 'ເຫດຜົນ (ລະອຽດ)', apbReasonPh: 'ອະທິບາຍວ່າຜິດຫຍັງ ແລະ ຜູ້ຍື່ນຕ້ອງເຮັດຫຍັງ', apbErr: 'ກະລຸນາລະບຸເຫດຜົນລະອຽດ (ຢ່າງໜ້ອຍ 10 ຕົວອັກສອນ).',
    apbRetDone: 'ສົ່ງຄຳຂໍກັບແລ້ວ', apbRejDone: 'ປະຕິເສດຄຳຂໍແລ້ວ', apbLeaves: 'ງວດທຶນຈະອອກຈາກຄິວຂອງທ່ານຈົນກວ່າຈະຄົບອີກຄັ້ງ.',
    apbAppDone: 'ອະນຸມັດ {n} ຄຳຂໍແລ້ວ',
    apbHistRet: 'ຕີກັບໃຫ້ແກ້ໄຂ - {r}', apbHistRej: 'ປະຕິເສດ - {r}', apbCash: 'ເງິນສົດ', apbAsset: 'ຊັບສິນ', apbLabour: 'ແຮງງານ'
  });
  if (!LU.chevronDown) LU.chevronDown = '<path d="m6 9 6 6 6-6"/>';
  if (!LU.undo2) LU.undo2 = '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/>';
  if (!LU.ban) LU.ban = '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>';
  if (!LU.check) LU.check = '<path d="M20 6 9 17l-5-5"/>';
  var TODAY = '04/08/2026';

  function bundleList() {   // requests of the open bundle, instalment order; empty when the tranche is no longer a complete bundle
    var b = S.apBundle; if (!b) return [];
    var l = S.tasks.filter(function (x) { return isSplit(x) && x.ent.id === b.ent && trOf(x) === b.tr; });
    l.sort(function (a, c) { return (a.rvInstNo || 0) - (c.rvInstNo || 0) || S.tasks.indexOf(a) - S.tasks.indexOf(c); });
    return l;
  }
  function typeRows(x) {   // [{k, decl, val}] per capital type of the request
    var rows = [];
    if (x.pays && x.pays.length) {
      var by = {};
      x.pays.forEach(function (q) {
        var d = q.type === 'asset' ? numOf((q.vals || {})[ASSET_PRICE_KEY[q.cat]]) : q.type === 'cash' ? numOf(q.amt) : numOf((q.lb || {}).value);
        var o = by[q.type] || (by[q.type] = { k: q.type, decl: 0, val: 0, appr: null, n: 0 });
        o.decl += d; o.n++; o.val += q.type === 'asset' && q.appraised != null ? Number(q.appraised) || 0 : d;
        if (q.type === 'asset' && q.appraised != null) o.appr = (o.appr || 0) + Number(q.appraised);
      });
      ['cash', 'asset', 'labour'].forEach(function (k) { if (by[k]) rows.push(by[k]); });
    } else {
      var ms = String(x.mode || 'cash').split(',').filter(Boolean);
      ms.forEach(function (k, i) { var v = ms.length === 1 ? x.amt : Math.round(x.amt / ms.length); rows.push({ k: k, decl: v, val: v, appr: null, n: 1 }); });
    }
    return rows;
  }
  function chk(x) { var c = (x.trail || []).filter(function (q) { return /Checker/.test(q.who); }).slice(-1)[0]; return c ? { who: c.who.replace(/ \(.*/, ''), at: c.at } : { who: x.by, at: '' }; }
  function chip(f) {
    var nm = f.name || f.lbl || 'document.pdf', ext = ((nm.split('.').pop() || '').toLowerCase()), img = /^(jpe?g|png)$/.test(ext);
    return '<div class="rv-card apb-file" data-file="' + esc(nm) + '" title="' + esc(nm) + '"><div class="rv-th' + (img ? ' img' : '') + '">' + luSvg(img ? 'image' : 'fileText') + '<span class="rv-ext' + (img ? ' rv-ext-w' : '') + '">' + (img ? t('fileImage') : esc((ext || 'file').toUpperCase())) + '</span></div>' +
      '<div class="rv-cm"><b>' + esc(nm) + '</b><span>' + esc(f.size || '') + '</span></div></div>';
  }
  function reqCard(x, no, open) {
    var rows = typeRows(x), typeLbl = function (k) { return t(k === 'cash' ? 'apbCash' : k === 'labour' ? 'apbLabour' : 'apbAsset'); }, hasAppr = rows.some(function (r) { return r.appr != null; }), c = chk(x);
    var body = '<table class="apb-tbl"><thead><tr><th>' + t('apbType') + '</th><th class="r">' + t('apbDecl') + '</th>' + (hasAppr ? '<th class="r">' + t('apbAppr') + '</th>' : '') + '<th class="r">' + t('cAmt') + '</th></tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><td>' + typeLbl(r.k) + (r.n > 1 ? ' <span class="apb-n">×' + r.n + '</span>' : '') + '</td><td class="r num">' + fmt(r.decl) + '</td>' + (hasAppr ? '<td class="r num">' + (r.appr != null ? fmt(r.appr) : '—') + '</td>' : '') + '<td class="r num"><b>' + fmt(r.val) + '</b></td></tr>'; }).join('') +
      '</tbody></table>' +
      '<div class="apb-lbl">' + t('apbDocs') + '</div>' + ((x.files || []).length ? '<div class="rv-strip-w"><div class="rv-strip apb-strip">' + x.files.map(chip).join('') + '</div></div>' : '<div class="apb-muted">' + t('apbNoDocs') + '</div>') +
      '<div class="apb-foot"><span class="apb-pass">' + luSvg('check') + t('apbPassed').replace('{who}', esc(c.who)).replace('{at}', esc(c.at)) + '</span>' +
      ((S.apView || S.ro || bundleBlk) ? '' : '<span class="apb-acts"><button class="btn ghost sm" data-apbret="' + esc(x.ref) + '">' + luSvg('undo2') + ' ' + t('apbReturn') + '</button><button class="btn ghost sm danger" data-apbrej="' + esc(x.ref) + '">' + luSvg('ban') + ' ' + t('apbReject') + '</button></span>') + '</div>';   // 25/11 DEC-309: view only (S.apView) hides Return / Reject
    return '<div class="card apb-req' + (open ? ' open' : '') + '" data-apbcard="' + esc(x.ref) + '"><div class="apb-h" data-apbtoggle="' + esc(x.ref) + '" role="button" tabindex="0" aria-expanded="' + (open ? 'true' : 'false') + '">' +
      '<span class="apb-chev">' + luSvg('chevronDown') + '</span><span class="apb-t"><b>' + t('apbInst').replace('{n}', no) + '</b> · <span class="num">' + esc(x.ref) + '</span></span>' +
      '<span class="apb-sub">' + t('apbSub').replace('{d}', esc((x.trail && x.trail[0] && x.trail[0].at) || TODAY + ' ' + (x.at || ''))) + '</span><span class="apb-amt num">' + fmt(x.amt) + ' LAK</span></div>' +
      (open ? '<div class="c apb-body">' + body + '</div>' : '') + '</div>';
  }
  var bundleBlk = false;
  function vBundle() {
    var l = bundleList(), b = S.apBundle, e = l[0] && l[0].ent;
    if (!e) { S.view = 'dash'; S.apBundle = null; return vApproverDash(); }
    var T = window.__rcmsRv && window.__rcmsRv.tr, trLbl = T ? T.label(e, b.tr) : b.tr, tot = l.reduce(function (a, x) { return a + x.amt; }, 0), last = l.map(function (x) { return chk(x).at; }).sort().slice(-1)[0] || '';
    S.apbOpen = S.apbOpen || {};
    var blk = ''; l.forEach(function (x) { blk = blk || window.__rcmsRv.selfActed(x); }); bundleBlk = !!blk;   // 01/12 DEC-323: one request the signed-in person already acted on = the whole tranche page is view only (Approve all would include it)
    var cards = l.map(function (x, i) { var o = S.apbOpen[x.ref]; return reqCard(x, x.rvInstNo || i + 1, o == null ? i === 0 : o); }).join('');
    var sum = sumCard({ title: t('apbSumH') + ' · ' + esc(trLbl), badge: '<span class="pill p-ok">' + t('apbPill') + '</span>',
      metrics: metric('', t('apbTrAmt'), fmt(trOut(l[0])), 'LAK') + metric('ok', t('apbTot'), fmt(tot), 'LAK') + metric('', t('apbCnt'), String(l.length), t('apbReqs').replace('{n}', l.length)) + metric('', t('apbLast'), esc(last.split(' ')[0] || '—'), esc(last.split(' ')[1] || '')) });
    var rvBtn = '';   // DEC-336: view only -> text button Review (claim modal in screens/approver-dashboard.js) -> Return / Reject per request + Approve all
    var claim = S.apView && !S.ro && !blk && S.role === 'approver' ? window.__rcmsRv.claimBar('cbApBundle', '<button class="btn" data-apreview="bundle|' + esc(b.ent) + '|' + esc(b.tr) + '">' + t('apReviewBtn') + '</button>') : '';   // 01/12: pre-claim Review = claim bar, first element of the page content
    var bar = S.ro || blk ? '' : S.apView ? rvBtn : '<div class="apb-bar"><div class="apb-bt">' + t('apbBarTxt').replace('{n}', l.length).replace('{amt}', '<b class="num">' + fmt(tot) + '</b>').replace('{tr}', esc(trLbl)) + '</div><button class="btn" data-apbapprove="1">' + luSvg('check') + ' ' + t('apbAll').replace('{n}', l.length) + '</button></div>';   // 25/11 DEC-309: no "Approve all" bar in view only (S.apView)
    var inner = window.__rcmsRv.selfBanner(blk) + claim + '<div class="apb-page">' + sum + '<div class="apb-list">' + cards + '</div>' + bar + '</div>';
    var sv = S.view, sd = S.dashTab; S.view = 'task'; S.dashTab = 'queue';   // sidebar: keep Pending approval highlighted
    try { return shell(esc(e.name) + ' <small class="apb-reg num">' + esc(e.id) + '</small>', [t('apbBack'), S.ro ? S.saFrom || 'saApprover' : 'dash'], inner, '', t('apbTitle') + ' · ' + esc(trLbl)); }
    finally { S.view = sv; S.dashTab = sd; }
  }
  window.__rcmsRv.apbView = vBundle;   // S.view 'apBundle' (vDash, shell/render.js)
  window.__rcmsRv.apbRefs = function () { return bundleList().map(function (x) { return x.ref; }); };   // refs of the open bundle (picker states)

  var _vModal232 = vModal;
  vModal = function () {
    var m = S.modal;
    if (m && m.type === 'apbReason') {
      var ret = m.kind === 'ret';
      return '<div class="veil" id="veil"><div class="modal"><h3>' + t(ret ? 'apbRetT' : 'apbRejT') + ' · ' + esc(m.ref) + '</h3><p>' + t(ret ? 'apbRetP' : 'apbRejP') + '</p>' +
        '<div class="field" style="margin-top:12px;margin-bottom:8px"><label>' + t('apbReason') + ' *</label><textarea id="apbReasonTxt" rows="4" placeholder="' + esc(t('apbReasonPh')) + '">' + esc(S.apbReason || '') + '</textarea></div>' +
        (m.err ? '<div class="hint err">' + t('apbErr') + '</div>' : '') +
        '<div class="acts" style="margin-top:14px"><button class="btn' + (ret ? '' : ' danger') + '" data-apbreasonok="1">' + t(ret ? 'apbReturn' : 'apbReject') + '</button><button class="btn ghost" data-close>' + t('cancel') + '</button></div></div></div>';
    }
    return _vModal232.apply(this, arguments);
  };

  function leave(x, kind, reason) {   // the request leaves stage 'approve' (removed from the queue); the audit row goes to the enterprise history
    var e = x.ent, by = who().n, ret = kind === 'ret';
    e.hist.push({ d: TODAY, a: { lo: D.lo[ret ? 'apbHistRet' : 'apbHistRej'].replace('{r}', reason), en: D.en[ret ? 'apbHistRet' : 'apbHistRej'].replace('{r}', reason) }, m: '', v: 0, u: by, f: '-', ch: '', internal: '', st: ret ? 'returned' : 'rejected', ref: x.ref, rvBy: 'approver' });   // 20/11 D2: ref
    // 20/11 D3: keep the submission / the reject like the Checker's Return / Reject do (review-2026-11-06.js), so the Owner / Maker can Edit and resubmit the SAME request
    // (Checker passes it again -> the tranche is complete again -> back in the queue, DEC-232) and the request view shows the banner. Before: the row said Returned but there was nothing to edit.
    var why = { lo: reason, en: reason };
    if (ret) {
      var pays0 = JSON.parse(JSON.stringify(x.pays || []));
      pays0.forEach(function (p) { delete p.appraised; delete p.declared; delete p.ret; });
      e.rvRet = { ref: x.ref, pays: pays0, reason: why, internal: '', by: by, sub: x.by /* 23/11 DEC-251: submitter */, stage: 'approve', at: TODAY, round: x.rvRound || 1, ch: x.ch, split: e.paid === 0 && x.amt < e.cap, ptype: x.ptype };
      e.rvRej = null;
    } else {
      e.rvRej = { ref: x.ref, reason: why, internal: '', by: by, stage: 'approve', at: TODAY };
      if (e.rvRet && e.rvRet.ref === x.ref) e.rvRet = null;
    }
    if (window.__rcmsRv && window.__rcmsRv.notify) window.__rcmsRv.notify(ret ? 'ret' : 'rej', e, x.ref, reason);
    S.tasks.splice(S.tasks.indexOf(x), 1);
  }
  var _bind232 = bind;
  bind = function () {
    _bind232.apply(this, arguments);
    var all = function (sel, fn) { document.querySelectorAll(sel).forEach(fn); };
    all('[data-apbundle]', function (r) { r.onclick = function () { var p = r.getAttribute('data-apbundle').split('|'); S.apBundle = { ent: p[0], tr: p[1] }; S.apbOpen = {}; go('apBundle'); }; });
    if (S.view !== 'apBundle') return;
    var toggle = function (el) { var ref = el.getAttribute('data-apbtoggle'), l = bundleList(), i = l.map(function (x) { return x.ref; }).indexOf(ref), cur = S.apbOpen[ref]; S.apbOpen[ref] = cur == null ? !(i === 0) : !cur; render(); };
    all('[data-apbtoggle]', function (h) { h.onclick = function () { toggle(h); }; h.onkeydown = function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle(h); } }; });
    all('[data-apbret],[data-apbrej]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); var ret = b.hasAttribute('data-apbret'); S.apbReason = ''; S.modal = { type: 'apbReason', kind: ret ? 'ret' : 'rej', ref: b.getAttribute(ret ? 'data-apbret' : 'data-apbrej'), err: false }; render(); }; });
    var ta = document.getElementById('apbReasonTxt'); if (ta) ta.oninput = function () { S.apbReason = ta.value; };
    all('[data-apbreasonok]', function (b) {
      b.onclick = function () {
        var m = S.modal, r = (S.apbReason || '').trim();
        if (r.length < 10) { m.err = true; return render(); }
        var x = S.tasks.filter(function (q) { return q.ref === m.ref; })[0]; if (x) leave(x, m.kind, r);
        S.modal = null; S.apbReason = ''; S.apBundle = null; S.dashTab = 'queue';
        go('dash'); toast(t(m.kind === 'ret' ? 'apbRetDone' : 'apbRejDone') + ' - ' + m.ref, t('apbLeaves'), m.kind === 'ret');
      };
    });
    all('[data-apbapprove]', function (b) { b.onclick = function () { window.__rcmsRv.ss.start(bundleList().map(function (x) { return x.ref; })); }; });   // DEC-254: certificate preview -> Sign -> OTP -> approve all
  };
})();

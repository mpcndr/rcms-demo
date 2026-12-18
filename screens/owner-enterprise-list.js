/* screens/owner-enterprise-list.js - code of screen owner-enterprise-list (Owner home: enterprise list, NID hero overview, registration-fee lock), plus the hero of the
   ministry-role dashboards. Screen states: screens/owner-enterprise-list.states.js.
   vOwnerList: ONE definition (23/11 stage B5), replaces base vOwnerList (upstream) + wraps from: review-2026-11-06 (appraisal stage pill, dropped since 17/11),
   review-2026-11-08-z-capital-flow ("Overdue · penalty"), zzzzzzzzz-no-capital (ELN-2025-1020 row), zzzzzzzzzzzzzz-owner-list (17/11 status pill only, no count badge),
   zzzzzzzzzzzzzzzz-review-1711 (DEC-152 no enterprise-count tile), nid-hero (hero + 2 cards). variants/multi-company.js still wraps it once (new-user requests).
   Hooks read by shell/render.js at render time: window.__rcmsRv.rfLocked / rfPage (registration-fee interstitial), nhDash (ministry dashboards).
   @vars: S, D, LU
   @patches: vOwnerList, bind
*/
// ==== from patches/zzzzzzzzzzzzzzzzzzzzzzz-regfee-lock-2026-11-18.js + dec230-234 (DEC-234 part) ====
/* DEC-205 as amended 19/11 + DEC-221 + DEC-222 (19/11) - Owner registration fee: interstitial page, paid by QR direct to APB.
   State (shared contract): S.regFee 'unpaid' | 'paid' (undefined = paid, so every older screen is unchanged; any other legacy value counts as unpaid and locks).
   - Lock: while S.regFee is not 'paid' and the signed-in role is owner (view !== 'login'), render() draws ONLY the interstitial into #frame:
     no sidebar, no dashboard markup, no capital data. Top bar = RCMS logo + Log out; one centred card: lock icon, title, amount 300,000 LAK, placeholder APB QR,
     status line. Mockup only: clicking the QR simulates payment -> S.regFee = 'paid' and the normal Owner dashboard opens.
   - No fee slip upload, no officer review (DEC-221): fees are paid by QR inside the system.
   - DEC-234: a "Check payment status" button (first click -> short spinner, then a "not received yet" line; the QR click still simulates payment).
   - Sign-up: no payment step (DEC-205); the sign-up done note is in screens/signup.js.
*/
(function () {
  'use strict';
  var X = window.__rcmsRv = window.__rcmsRv || {};
  Object.assign(D.en, {
    rfPopT0: 'Registration fee required',
    rfPopB0: 'Pay the one-time registration fee to start using RCMS.',
    rfAmtLbl: 'Registration fee', rfQrTag: 'APB', rfScan: 'Scan with your APB banking app to pay',
    rfWait: 'Waiting for payment… this page opens automatically once paid', rfDemo: '(demo: click the QR to simulate payment)',
    rfLogout: 'Log out', rfPaidT: 'Payment received', rfPaidB: 'Registration fee paid - welcome to RCMS'
  });
  Object.assign(D.lo, {
    rfPopT0: 'ຕ້ອງຊຳລະຄ່າທຳນຽມລົງທະບຽນ',
    rfPopB0: 'ຊຳລະຄ່າທຳນຽມລົງທະບຽນຄັ້ງດຽວ ເພື່ອເລີ່ມໃຊ້ງານ RCMS.',
    rfAmtLbl: 'ຄ່າທຳນຽມລົງທະບຽນ', rfQrTag: 'APB', rfScan: 'ສະແກນດ້ວຍແອັບທະນາຄານ APB ເພື່ອຊຳລະ',
    rfWait: 'ກຳລັງລໍຖ້າການຊຳລະ… ໜ້ານີ້ຈະເປີດອັດຕະໂນມັດເມື່ອຊຳລະແລ້ວ', rfDemo: '(ເດໂມ: ກົດທີ່ QR ເພື່ອຈຳລອງການຊຳລະ)',
    rfLogout: 'ອອກຈາກລະບົບ', rfPaidT: 'ໄດ້ຮັບການຊຳລະແລ້ວ', rfPaidB: 'ຊຳລະຄ່າທຳນຽມລົງທະບຽນແລ້ວ - ຍິນດີຕ້ອນຮັບສູ່ RCMS'
  });
  Object.assign(D.en, { rfCheck: 'Check payment status', rfNotFound: "We haven't received your payment yet. Please try again in a moment." });
  Object.assign(D.lo, { rfCheck: 'ກວດສອບສະຖານະການຊຳລະ', rfNotFound: 'ພວກເຮົາຍັງບໍ່ໄດ້ຮັບການຊຳລະຂອງທ່ານ. ກະລຸນາລອງໃໝ່ອີກຄັ້ງໃນໄວໆນີ້.' });
  /* real lucide paths, added only when no other file defined them */
  if (!LU.lock) LU.lock = '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>';
  if (!LU.refreshCw) LU.refreshCw = '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>';

  X.rfLocked = function () { return S.role === 'owner' && (S.regFee || 'paid') !== 'paid'; };
  function page() {
    var qr = fakeQR('APB-REG-FEE').replace('width:180px;height:180px', 'width:160px;height:160px');
    return '<div class="rf-page"><div class="rf-top"><div class="brand"><img class="moic-logo" src="' + LOGO + '" alt="MOIC"><span><b>RCMS</b><small>MOIC · APB</small></span></div>' +
      '<button class="btn ghost rf-out" data-rflogout="1">' + luSvg('logOut') + ' ' + t('rfLogout') + '</button></div>' +
      '<div class="rf-mid"><div class="rf-card" role="main"><div class="rf-ic">' + luSvg('lock') + '</div><h2>' + t('rfPopT0') + '</h2><p>' + t('rfPopB0') + '</p>' +
      '<div class="rf-amt"><span>' + t('rfAmtLbl') + '</span><b class="num">300,000 LAK</b></div>' +
      '<button type="button" class="rf-qr" data-rfpay="1" aria-label="' + esc(t('rfScan')) + '">' + qr + '<span class="rf-qrtag">' + t('rfQrTag') + '</span></button>' +
      '<div class="rf-scan">' + t('rfScan') + '</div><div class="rf-wait">' + t('rfWait') + '</div>' +
      '<div class="rf-chk"><button type="button" class="btn ghost sm rf-chkbtn" data-rfcheck="1">' + luSvg('refreshCw') + '<span>' + t('rfCheck') + '</span></button>' +   // DEC-234
      '<div class="rf-nf" role="status" aria-live="polite"' + (S.rfNotFound ? '' : ' hidden') + '>' + t('rfNotFound') + '</div></div>' +
      '<div class="rf-demo">' + t('rfDemo') + '</div></div></div></div>';
  }
  X.rfPage = function () {   // replaces the whole app frame: no bind(), no modal
    document.body.className = (lang === 'lo' ? 'lo' : '');
    document.documentElement.lang = lang;
    var v = document.getElementById('veil'); if (v) v.remove();
    document.getElementById('frame').innerHTML = page();
    document.querySelectorAll('[data-rflogout]').forEach(function (b) { b.onclick = function () { logout(); }; });
    document.querySelectorAll('[data-rfpay]').forEach(function (b) {
      b.onclick = function () { S.regFee = 'paid'; S.view = 'dash'; render(); toast(t('rfPaidT'), t('rfPaidB'), true); };
    });
    var btn = document.querySelector('[data-rfcheck]'), nf = document.querySelector('.rf-chk .rf-nf');
    btn.onclick = function () {
      if (btn.classList.contains('busy')) return;
      btn.classList.add('busy'); btn.disabled = true; nf.hidden = true;
      setTimeout(function () { btn.classList.remove('busy'); btn.disabled = false; nf.hidden = false; S.rfNotFound = 1; }, 600);
    };
  };
})();

// ==== from patches/zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz-nid-hero-2026-11-20.js ====
/* Shared patch (20/11, docs/project/mockup-nid-align-todo.md section A): the Owner home overview (.sumcard "Overview") becomes designer Nid's `cdx-hero`
   (hero card: big "Capital paid up" %, 3-part capital bar, 6 tiles, action rows) and then the unchanged enterprise table (the 2-column row of cards under the hero was dropped 23/11, DEC-250). CSS in the sibling .css (ported from the demo web N:273-284, 662-684, 729-730, scoped to the cdx-* classes the mockup did not have).
   Every Owner lands on the list (DEC-152, single- and multi-enterprise); vOwnerList below draws the hero directly (23/11 stage B5).
   23/11 DEC-250: hero head = label + big % + sub, the stacked bar full width right below (no % text in the segments, no legend / title; tooltips keep label · amount · %); tiles have no sub-line and a colour dot
   when a segment of the same k exists; the Owner hero keeps only the unpaid-invoice note row (no returned / draft rows); the Owner list has no card row under the hero and sorts nearest due date first.
   Hero = window.__rcmsRv.nidHero({head (optional HTML above the body, e.g. the Capital Details title row), cls (extra card class), label, pct, sub, segs:[{k,label,amt,color,ink?}], tiles:[{k,label,v,bad,icon,title,tone,dbtag}],
     notes:[{kind:'bad'|'info', text, btn, btnClass, action}], rawNotes}) -> HTML string. Reused by the ministry-role dashboards (brief B) later in this same file.
     sub / text / v are HTML; notes[].action is an attribute string put on the button (e.g. 'data-owncap="ELN-1"'); rawNotes = ready .sc-note HTML appended last.
   Numbers come from S only (the sources the old sumcard / table use): capital = e.cap, paid = e.paid (both per enterprise of ownerEnts()), under review = the
   amount of the enterprise's open requests S.tasks (DEC-031, same as the Capital Details "Under review" card, capped at what is left), outstanding = cap - paid
   (the table's "Remaining" column), fully paid / overdue = e.status COMPLETED / OVERDUE (the table pills), returned = e.rvRet, drafts = e.rvDrafts of the
   signed-in side, unpaid invoices = the old note row of the sumcard (kept as the last row).
   Section B (ministry roles): X.nhDash (called by vDash in shell/render.js) for Maker / Checker / Approver / Admin on S.view==='dash': a .cdbar (scope line + province / district selects in S.nhProv / S.nhDist)
   and the same hero above the unchanged tab lists. A province / district choice filters the hero AND the lists below: the original dash is rendered while S.ents / S.tasks / S.invs
   hold the filtered arrays (restored right after). 23/11 DEC-250: the ministry hero has no note rows.
   @vars: S, D
*/
(function () {
  var X = window.__rcmsRv = window.__rcmsRv || {};
  Object.assign(D.en, {
    nhConfirmed: 'Confirmed', nhReview: 'Under review',
    nhTotal: 'Total', nhOutstanding: 'Outstanding', nhOverdue: 'Overdue',
    nhEnt1: 'enterprise', nhEntN: 'enterprises'
  });
  Object.assign(D.lo, {
    nhConfirmed: 'ຢືນຢັນແລ້ວ', nhReview: 'ຢູ່ລະຫວ່າງການພິຈາລະນາ',
    nhTotal: 'ທັງໝົດ', nhOutstanding: 'ຄົງເຫຼືອ', nhOverdue: 'ເກີນກຳນົດ',
    nhEnt1: 'ວິສາຫະກິດ', nhEntN: 'ວິສາຫະກິດ'
  });

  var C1 = '#2a78d6', C2 = '#eb6834', REST = '#dfe2ec', CRIT = '#d03b3b';
  function fmtC(n) {   // compact figure (16.9B / 11.5B / 420M / 12K), 1 decimal for B / M (23/11 DEC-250: 11.5B was shown as 12B)
    var a = Math.abs(n), r = function (x, d) { return (Math.round(x * d) / d).toString(); };
    return a >= 1e9 ? r(n / 1e9, 10) + 'B' : a >= 1e6 ? r(n / 1e6, 10) + 'M' : a >= 1e3 ? Math.round(n / 1e3) + 'K' : String(n);
  }
  function entUnit(n) { return fmt(n) + ' ' + t(n === 1 ? 'nhEnt1' : 'nhEntN'); }
  X.fmtC = fmtC; X.nhEntUnit = entUnit; X.nhColors = { confirmed: C1, review: C2, rest: REST, crit: CRIT };

  var sumL = function (l, g) { return l.reduce(function (a, x) { return a + g(x); }, 0); };
  function revOf(e) {   // open requests of the enterprise (DEC-031), never more than what is left; also the Owner table's "Under review" column
    var p = sumL((S.tasks || []).filter(function (x) { return x.ent && x.ent.id === e.id; }), function (x) { return x.amt || 0; });
    return Math.max(0, Math.min(p, (e.cap || 0) - (e.paid || 0)));
  }
  // custom tooltip of the capital bar segments: one delegated listener set, installed once; the tooltip element lives inside the hero card (rebuilt on every render)
  if (!X.segTipInstalled) {
    X.segTipInstalled = true;
    var segHide = function () {
      document.querySelectorAll('.cdx-segtip').forEach(function (e) { e.remove(); });
      document.querySelectorAll('.cdx-seg.act').forEach(function (e) { e.classList.remove('act'); });
      document.querySelectorAll('.cdx-seg>div.on').forEach(function (e) { e.classList.remove('on'); });
    };
    var segShow = function (seg) {
      var hero = seg.closest('.cdx-hero,.rv-cap'); if (!hero) return;
      if (seg.classList.contains('on') && hero.querySelector('.cdx-segtip')) return;
      segHide();
      seg.classList.add('on'); seg.parentNode.classList.add('act');
      var tip = document.createElement('div'); tip.className = 'cdx-segtip'; tip.setAttribute('aria-hidden', 'true');
      tip.innerHTML = '<div class="tl"><i class="cdx-dot" style="background:' + seg.getAttribute('data-color') + '"></i><b>' + esc(seg.getAttribute('data-lbl')) + '</b></div>' +
        '<div class="num">' + esc(seg.getAttribute('data-amt')) + '</div>';
      hero.appendChild(tip);
      var hr = hero.getBoundingClientRect(), sr = seg.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
      var cx = sr.left + sr.width / 2 - hr.left, left = Math.max(6, Math.min(cx - w / 2, hr.width - w - 6));
      var top = sr.top - hr.top - h - 8, below = top < 4;   // no room above (compact block on Declare / task pages): show it under the segment
      tip.classList.toggle('below', below); tip.style.left = left + 'px'; tip.style.top = (below ? sr.bottom - hr.top + 8 : top) + 'px';
      tip.style.setProperty('--ax', Math.max(10, Math.min(cx - left, w - 10)) + 'px');
    };
    var segOf = function (e) { return e.target && e.target.closest ? e.target.closest('.cdx-seg>div[data-seg]') : null; };
    document.addEventListener('mouseover', function (e) { var s = segOf(e); if (s) segShow(s); });
    document.addEventListener('mouseout', function (e) { if (segOf(e) && document.activeElement !== segOf(e)) segHide(); });
    document.addEventListener('focusin', function (e) { var s = segOf(e); if (s) segShow(s); });
    document.addEventListener('focusout', function (e) { if (segOf(e)) segHide(); });
    document.addEventListener('click', function (e) { var s = segOf(e); if (s) segShow(s); else segHide(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') segHide(); });
  }

  X.segBar = function (segs) {   // 2-segment capital bar with tooltip data attrs (also used by rvCapBlock in shared/capital-common.js)
    var tot = segs.reduce(function (a, s) { return a + (s.amt || 0); }, 0);
    return '<div class="cdx-seg">' + (tot > 0 ? segs.filter(function (s) { return s.amt > 0; }).map(function (s) {
      var sh = Math.round(s.amt / tot * 100);
      return '<div style="flex:' + s.amt + ' 1 0;background:' + s.color + '" tabindex="0" data-seg="1" data-lbl="' + esc(s.label) + '" data-amt="' + esc(fmt(s.amt) + ' LAK · ' + sh + '%') + '" data-color="' + s.color + '" aria-label="' +
        esc(s.label + ' · ' + fmt(s.amt) + ' LAK · ' + sh + '%') + '"></div>';
    }).join('') : '<div style="flex:1;background:' + REST + '"></div>') + '</div>';
  };
  X.nidHero = function (o) {
    var segs = o.segs || [], tot = segs.reduce(function (a, s) { return a + (s.amt || 0); }, 0), dot = {};
    segs.forEach(function (s) { if (s.k) dot[s.k] = s.color; });
    var bar = X.segBar(segs);
    var tiles = (o.tiles || []).map(function (x) {
      var dc = x.k && dot[x.k], ic = x.bad ? luSvg('triangleAlert') : x.icon ? luSvg(x.icon) : '';
      return '<div class="cdx-tile' + (x.bad ? ' bad' : '') + '"' + (x.title ? ' title="' + esc(x.title) + '"' : '') + '><div class="k">' + (dc ? '<i class="cdx-dot" style="background:' + dc + '"></i>' : '') + ic + x.label + '</div>' +
        '<div class="v' + (x.tone ? ' tn-' + x.tone : '') + '">' + x.v + '</div>' + (x.dbtag || '') + '</div>';   // 23/11 DEC-250: x.tone -> value colour (css vars --cdx-tn-*), x.dbtag = reviewer DB hint
    }).join('');
    var notes = (o.notes || []).map(function (n) {
      return '<div class="sc-note ' + n.kind + '"><span class="ni">' + luSvg(NOTE_ICON[n.kind] || 'triangleAlert') + '</span><div class="nt">' + n.text + '</div>' +
        (n.btn ? '<div class="acts"><button class="btn sm' + (n.btnClass ? ' ' + n.btnClass : '') + '" ' + (n.action || '') + '>' + n.btn + '</button></div>' : '') + '</div>';
    }).join('');
    return '<div class="card cdx cdx-hero' + (o.cls ? ' ' + o.cls : '') + '">' + (o.head || '') + '<div class="c"><div class="cdx-hh"><div class="cdx-hfig"><div class="cdx-hk">' + o.label + '</div>' +
      '<div class="cdx-hv">' + o.pct + '<span>%</span></div><div class="cdx-hs">' + (o.sub || '') + '</div></div>' + bar + '</div>' +
      '<div class="cdx-tiles">' + tiles + '</div></div>' + notes + (o.rawNotes || '') + '</div>';
  };

  function ownerHero(mine) {
    var sum = sumL;
    var capOf = function (e) { return e.cap || 0; }, paidOf = function (e) { return e.paid || 0; };
    var cap = sum(mine, capOf), paid = sum(mine, paidOf), review = sum(mine, revOf), left = Math.max(0, cap - paid - review);   // 18/12 DEC-379: Outstanding = Total - Confirmed - Under review
    var pct = cap ? Math.round(paid / cap * 100) : 0;
    var over = mine.filter(function (e) { return e.status === 'OVERDUE'; }), done = mine.filter(function (e) { return e.status === 'COMPLETED'; });
    var segs = [{ k: 'confirmed', label: t('nhConfirmed'), amt: paid, color: C1 }, { k: 'review', label: t('nhReview'), amt: review, color: C2 },
      { k: 'out', label: t('nhOutstanding'), amt: left, color: REST }];   // 23/11 DEC-250 / 18/12 DEC-379: Confirmed + Under review + Outstanding (= the tiles)
    var lak = ' <small>LAK</small>';
    var tiles = [
      { k: 'total', label: t('nhTotal'), v: fmtC(cap) + lak, title: fmt(cap) + ' LAK' },
      { k: 'confirmed', label: t('nhConfirmed'), v: fmtC(paid) + lak, tone: 'blue', title: fmt(paid) + ' LAK' },
      { k: 'out', label: t('nhOutstanding'), v: fmtC(left) + lak, tone: left <= 0 ? 'green' : 'amber', title: fmt(left) + ' LAK' },
      { k: 'review', label: t('nhReview'), v: fmtC(review) + lak, tone: review > 0 ? 'violet' : 'muted', title: fmt(review) + ' LAK' },
      { k: 'paid', label: t('fullyPaidOf'), v: fmt(done.length) + ' <small>/ ' + fmt(mine.length) + '</small>' },
      { k: 'over', label: t('nhOverdue'), v: fmt(over.length), bad: over.length > 0,
        title: fmt(sum(over, function (e) { return capOf(e) - paidOf(e); })) + ' LAK' }
    ];
    return { cap: cap, paid: paid, review: review, revOf: revOf, segs: segs, tiles: tiles, pct: pct, count: mine.length, over: over };
  }

  // Owner with enterprises: the hero only; rawNotes = the unpaid-invoice note of the old summary card, kept as the hero's row
  function ownerTop(mine, rawNotes) {
    var d = ownerHero(mine);
    return X.nidHero({ label: t('pfPaidCap'), pct: d.pct, sub: '<span class="num">' + fmt(d.paid) + '</span> / <span class="num">' + fmt(d.cap) + '</span> LAK · ' + entUnit(d.count),
      segs: d.segs, tiles: d.tiles, rawNotes: rawNotes });
  }
  // newuser (no enterprise yet) / an Owner without enterprises: the summary card
  function sumTop(mine, notes) {
    var LO = lang === 'lo', cnt = function (st) { return mine.filter(function (e) { return e.status === st; }).length; };
    var totCap = 0, totPaid = 0; mine.forEach(function (e) { totCap += e.cap; totPaid += e.paid; });
    var pct = totCap ? Math.round(totPaid / totCap * 100) : 0;
    return sumCard({ title: t('wsOverview'),
      prog: { pct: pct, html: t('pfPaidCap') + ' <b class="num">' + fmt(totPaid) + '</b> / <span class="num">' + fmt(totCap) + '</span> LAK' },
      metrics: (S.role === 'owner' ? '' : metric('', t('entList'), fmt(mine.length), LO ? 'ວິສາຫະກິດຂອງຂ້ອຍ' : 'Registered to you')) +   // DEC-152: no enterprise-count tile for the Owner
        metric('ok', t('fullyPaidOf'), fmt(cnt('COMPLETED')) + ' / ' + fmt(mine.length), LO ? 'ວິສາຫະກິດ' : 'enterprises') +
        metric('warn', t('bizRemain'), fmt(cnt('PARTIAL') + cnt('PENDING')), LO ? 'ວິສາຫະກິດ' : 'enterprises') +
        metric('bad', stName('OVERDUE'), fmt(cnt('OVERDUE')), LO ? 'ເກີນກຳນົດ · ມີຄ່າປັບ' : 'Overdue · penalty'),
      notes: notes });
  }
  vOwnerList = function () {
    var mine = ownerEnts(), ids = mine.map(function (e) { return e.id; });
    var unpaidInv = S.invs.filter(function (x) { return ids.indexOf(x.ent) >= 0 && x.status === 'PENDING'; });   // build.mjs maps upstream UNPAID -> PENDING
    var notes = unpaidInv.length ? [{ tone: 'bad', text: unpaidInv.length + ' ' + t('unpaidInv') + ' · <b class="num">' + fmt(unpaidInv.reduce(function (a, x) { return a + x.amt; }, 0)) + ' LAK</b>' }] : [];
    var top = S.role === 'owner' && mine.length
      ? ownerTop(mine, notes.map(function (n) { return '<div class="sc-note ' + n.tone + '"><span class="ni">' + luSvg(NOTE_ICON[n.tone] || 'triangleAlert') + '</span><div class="nt">' + n.text + '</div></div>'; }).join(''))
      : sumTop(mine, notes);
    // 23/11 DEC-250: nearest due date first (overdue on top); COMPLETED and no-due rows last, original order kept. (ownList is not in RV_SORT of shared/lists.js)
    var rank = function (e) { return e.status === 'COMPLETED' || !e.due ? Infinity : daysLeft(e.due); };
    var byDue = mine.map(function (e, i) { return { e: e, i: i, r: rank(e) }; }).sort(function (a, b) { return a.r === b.r ? a.i - b.i : a.r < b.r ? -1 : 1; }).map(function (o) { return o.e; });
    var card = listCard({ key: 'ownList', title: t('entList'), empty: t('nuEmpty'), all: byDue,
      fields: [['ent', t('cEnt')], ['reg', t('regNo')], ['st', t('cStatus'), ['PENDING', 'PARTIAL', 'COMPLETED', 'OVERDUE'].map(function (x) { return [x, stName(x)]; })]],
      vals: function (e) { return { ent: e.name + ' ' + (e.nameEn || ''), reg: e.id, st: e.status }; },
      heads: [[t('cEnt')], [t('regNo')], [t('cCap') + ' (LAK)', 1], [t('nhConfirmed'), 1], [t('nhReview'), 1], [t('cLeft'), 1], [t('cDue')], [t('cStatus'), 1]],
      row: function (e) {
        var lf = e.cap - e.paid, nc = e.id === 'ELN-2025-1020', due = '' + e.due;   // 12/11 no-capital enterprise: "-" for 0 / blank, "No capital yet" chip
        var num = function (n) { var x = fmt(n); return nc && x === '0' ? '-' : x; };
        // 17/11: payment status only. DEC-282: no 'Pending reject' pill here (the Owner sees it on the request row inside Capital details). DEC-258: OVERDUE shows its stage word (X.statusPill, core/labels.js)
        return '<tr data-owncap="' + e.id + '"><td style="padding-left:16px"><span class="co">' + e.name + '</span></td><td class="num">' + e.id + '</td>' +
          '<td class="r num">' + num(e.cap) + '</td><td class="r num">' + num(e.paid) + '</td><td class="r num">' + num(revOf(e)) + '</td>' +
          '<td class="r num"' + (lf ? ' style="color:var(--' + (e.status === 'OVERDUE' ? 'bad' : 'warn') + ');font-weight:600"' : '') + '>' + num(lf) + '</td>' +
          '<td class="num">' + (nc && due === '' ? '-' : due) + '</td>' +
          '<td class="r" style="padding-right:16px">' + (nc ? '<span class="pill p-idle">' + t('ncChip') + '</span>' : X.statusPill(e)) + '</td></tr>';
      } });
    card = card.replace(/(<h3>[^<]*<\/h3>)<span class="cnt"[^>]*>[^<]*<\/span>/, '$1');   // 17/11: no count badge next to the title (listCard has no option for it)
    return shell(t('bizTitle'), '', top + card, '', who().n);
  };

  /* =================== B: ministry-role dashboards =================== */
  Object.assign(D.en, {
    nhScope: 'Scope', nhScopeAll: 'All provinces and districts', nhAllProv: 'All provinces', nhAllDist: 'All districts', nhClear: 'Clear filter',
    nhHeroK: 'Registered capital confirmed', nhDeclUnit: 'declarations', nhPenUnpaid: 'Unpaid penalties'
  });
  Object.assign(D.lo, {
    nhScope: 'ຂອບເຂດສິດເບິ່ງຂໍ້ມູນ', nhScopeAll: 'ທຸກແຂວງ ແລະ ທຸກເມືອງ', nhAllProv: 'ທຸກແຂວງ', nhAllDist: 'ທຸກເມືອງ', nhClear: 'ລ້າງຕົວກອງ',
    nhHeroK: 'ທຶນຈົດທະບຽນທີ່ຢືນຢັນແລ້ວ', nhDeclUnit: 'ໃບລາຍການ', nhPenUnpaid: 'ຄ່າປັບທີ່ຍັງບໍ່ຊຳລະ'
  });
  var MIN_ROLES = ['maker', 'checker', 'approver', 'admin'];
  function entDist(e) {
    var pm = PROV_META[e.prov.lo];
    return e.district || (pm && pm.district) || { lo: '-', en: '-' };
  }
  var lblOf = function (o) { return lang === 'lo' ? o.lo : (o.en || o.lo); };
  function selOpts(opts, cur) {
    return opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === cur ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('');
  }
  // run fn with S.ents / S.tasks / S.invs narrowed to the chosen province / district
  function withScope(fn) {
    if (!S.nhProv) return fn();
    var ents = S.ents, tasks = S.tasks, invs = S.invs, ids = {};
    var keep = ents.filter(function (e) { return e.prov.lo === S.nhProv && (!S.nhDist || entDist(e).lo === S.nhDist); });
    keep.forEach(function (e) { ids[e.id] = 1; });
    S.ents = keep; S.tasks = tasks.filter(function (x) { return x.ent && ids[x.ent.id]; }); S.invs = invs.filter(function (x) { return ids[x.ent]; });
    try { return fn(); } finally { S.ents = ents; S.tasks = tasks; S.invs = invs; }
  }
  function ministryBar() {
    var all = S.ents, provs = [], seen = {};
    MOCK_PROV.forEach(function (p) { if (!seen[p[0]] && all.some(function (e) { return e.prov.lo === p[0]; })) { seen[p[0]] = 1; provs.push([p[0], lang === 'lo' ? p[0] : p[1]]); } });
    var dists = [], dseen = {};
    if (S.nhProv) all.forEach(function (e) {
      if (e.prov.lo !== S.nhProv) return; var d = entDist(e);
      if (!dseen[d.lo]) { dseen[d.lo] = 1; dists.push([d.lo, lblOf(d)]); }
    });
    return '<div class="card cdbar"><div class="c"><div class="cdscope">' + luSvg('shieldCheck') + '<div><b>' + t('nhScope') + ':</b> ' + t('nhScopeAll') + '</div></div>' +
      '<div class="cdflt"><div class="field"><label for="nhProv">' + t('cProv') + '</label><select id="nhProv" data-nhprov="1"><option value="">' + t('nhAllProv') + '</option>' + selOpts(provs, S.nhProv) + '</select></div>' +
      '<div class="field"><label for="nhDist">' + t('districtLbl') + '</label><select id="nhDist" data-nhdist="1"' + (S.nhProv ? '' : ' disabled') + '><option value="">' + t('nhAllDist') + '</option>' + selOpts(dists, S.nhDist) + '</select></div>' +
      (S.nhProv ? '<button class="btn ghost sm" data-nhclear="1">' + luSvg('brushCleaning') + t('nhClear') + '</button>' : '') + '</div></div></div>';
  }
  function ministryHero(role) {   // runs inside withScope: S.ents / S.tasks / S.invs are already the filtered set
    var sum = function (l, g) { return l.reduce(function (a, x) { return a + g(x); }, 0); };
    var ents = S.ents, cap = sum(ents, function (e) { return e.cap || 0; }), paid = sum(ents, function (e) { return e.paid || 0; });
    var review = sum(ents, revOf);
    var left = Math.max(0, cap - paid - review), pct = cap ? Math.round(paid / cap * 100) : 0;   // 18/12 DEC-379
    var pen = S.invs.filter(function (x) { return x.kind === 'penalty' && x.status === 'PENDING'; }), penAmt = sum(pen, function (x) { return x.amt || 0; });
    var lak = ' <small>LAK</small>', nDecl = S.tasks.length;
    var segs = [{ k: 'confirmed', label: t('nhConfirmed'), amt: paid, color: C1 }, { k: 'review', label: t('nhReview'), amt: review, color: C2 },
      { k: 'out', label: t('nhOutstanding'), amt: left, color: REST }];   // 23/11 DEC-250 / 18/12 DEC-379: Confirmed + Under review + Outstanding (= the tiles)
    var tiles = [
      { k: 'total', label: t('nhTotal'), v: fmtC(cap) + lak, title: fmt(cap) + ' LAK' },
      { k: 'confirmed', label: t('nhConfirmed'), v: fmtC(paid) + lak, tone: 'blue', title: fmt(paid) + ' LAK' },
      { k: 'out', label: t('nhOutstanding'), v: fmtC(left) + lak, tone: left <= 0 ? 'green' : 'amber', title: fmt(left) + ' LAK' },
      { k: 'review', label: t('nhReview'), v: fmtC(review) + lak, tone: review > 0 ? 'violet' : 'muted', title: fmt(review) + ' LAK' }
    ];
    if (role !== 'approver') {   // DEC-215: the Approver has no penalties; 23/11 DEC-250: no Overdue tile on any ministry hero
      tiles.push({ k: 'pen', label: t('nhPenUnpaid'), v: fmtC(penAmt) + lak, bad: penAmt > 0, title: fmt(penAmt) + ' LAK' });
    }
    // 23/11 DEC-250: the ministry hero has no note rows (no queue, returned-for-correction or overdue rows; the tab lists below show them)
    return X.nidHero({ label: t('nhHeroK'), pct: pct, sub: '<span class="num">' + fmt(paid) + '</span> / <span class="num">' + fmt(cap) + '</span> LAK · ' + entUnit(ents.length),
      segs: segs, tiles: tiles });
  }
  // vDash (shell/render.js) on S.view 'dash': scope bar + hero at the top of the role dashboard's page body (the dashboards are their own screens, so the hero goes in as a string)
  X.nhDash = function (dash) {
    if (MIN_ROLES.indexOf(S.role) < 0 || S.role === 'maker' || S.role === 'checker' || S.role === 'approver' || S.role === 'admin') return dash();   // 23/11 DEC-251: no scope bar / hero on the Maker pages; 23/11 DEC-283: nor on Checker / Approver / Admin (the hero code below is kept)
    var bar = ministryBar();   // option lists come from the full enterprise set
    return withScope(function () {
      var h = dash(), mark = '<div class="wrap">', i = h.indexOf(mark);
      if (i < 0) return h;
      return h.slice(0, i + mark.length) + bar + ministryHero(S.role) + h.slice(i + mark.length);
    });
  };

  var _bind = bind;
  bind = function () {
    _bind.apply(this, arguments);
    // ministry dashboards: province / district scope
    var p = document.getElementById('nhProv'), d = document.getElementById('nhDist');
    if (p) p.onchange = function () { S.nhProv = p.value; S.nhDist = ''; render(); };
    if (d) d.onchange = function () { S.nhDist = d.value; render(); };
    document.querySelectorAll('[data-nhclear]').forEach(function (b) { b.onclick = function () { S.nhProv = ''; S.nhDist = ''; render(); }; });
  };
})();

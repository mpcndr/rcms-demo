/* screens/approver-dashboard.js - code of screen approver-dashboard: vApproverDash, ONE definition (23/11 stage B3). Screen states: screens/approver-dashboard.states.js.
   replaces base vApproverDash (upstream) + wraps from: review-2026-11-08-zz-capital-no.js, review-2026-11-08-zz-capital-type-head.js, review-2026-11-08-zz-ck-list.js
   (plain cards; the apRisk / apSigned columns are sorted by listCard in shared/lists.js), review-2026-11-08-zz-no-high-value.js (a no-op here), zzzzzzzzzzzz-moic-1611 (DEC-144 Overview),
   zzzzzzzzzzzzzzzz-review-1711 (DEC-159 no "Verified by"), approve-sign-split (DEC-202 Pending signature), d2-play-state (Start review icon), d3-part2 (B12 INCREASE_PENDING),
   dec227-approver-bundle (screens/approver-bundle.js: window.__rcmsRv.apbHold).
   23/11 DEC-283: no sidebar sub-menus, in-page tabs (S.dashTab): queue (Pending approval) | rejq (Pending reject, DEC-144: the queue card split by rvRejPending). DEC-336 (01/12): the Penalty proofs tab is gone (Checker only).
   The Overview page (sumCard) and the Pending signature list (sigq, DEC-254) are removed; risk / signed branches stay as unreachable legacy.
   23/11 stage B6: the queue split, the Submitted + age column (DEC-143) are in the queue card here (were a listCard wrap; its "Pending reject" pill on the
   Pending approval rows never showed: those rows have no rvRejPending). TIN search (DEC-134) stays in listCard (shared/lists.js). */
(function () {
  var X = window.__rcmsRv = window.__rcmsRv || {};
  var TODAY = '04/08/2026';

  /* =================== DEC-202 Pending signature: helpers =================== */
  function parseDMY(s) { var m = String(s || '').match(/(\d{2})\/(\d{2})\/(\d{4})/); return m ? Date.UTC(+m[3], +m[2] - 1, +m[1]) : 0; }
  function rowsOf(e) { return X.tr ? X.tr.calc(e) : []; }
  function full(r) { return r.paid >= r.cap; }
  function covered(e, r) { return (e.certs || []).some(function (c) { return c.tr === r.id || (c.tr === 'ALL' && (c.ids || []).indexOf(r.id) >= 0); }); }
  function unsignedRow(e, r) { return full(r) && !covered(e, r) && !!(e.sigPendAt || (e.unsignedTr && e.unsignedTr[r.id])); }
  function allPaid(e) { var rs = rowsOf(e); return rs.length > 0 && rs.every(full); }
  function awaitingEnt(e) { return allPaid(e) && rowsOf(e).some(function (r) { return unsignedRow(e, r); }); }
  function newestOf(list) {   // 20/11 D3 Part 2: the NEWEST by date (hist order is not always oldest-first), ties -> the later row
    var best = null; list.forEach(function (x) { if (!best || parseDMY(x.d) >= parseDMY(best.d)) best = x; }); return best;
  }
  function lastTrHist(e, trId) {
    var ok = (e.hist || []).filter(function (x) { return x.st === 'complete' && Number(x.v) > 0; });
    return newestOf(ok.filter(function (x) { return x.tr === trId; })) || newestOf(ok) || null;
  }
  function sigDate(e) { var hh = lastTrHist(e, null); return e.sigPendAt || (hh ? hh.d : TODAY); }
  function awaitingList() {   // [{e, at, total}] oldest first: one row per enterprise
    var out = [];
    S.ents.forEach(function (e) { if (awaitingEnt(e)) out.push({ e: e, at: sigDate(e), total: rowsOf(e).reduce(function (a, r) { return a + r.cap; }, 0) }); });
    return out.sort(function (a, b) { return (parseDMY(a.at) - parseDMY(b.at)) || (a.e.id < b.e.id ? -1 : 1); });
  }
  X.awaitingList = awaitingList;   // kept for the sign flow helpers; no Pending signature list any more (DEC-254, 23/11 DEC-283)
  /* =================== 11/12 DEC-372: Approved tab =================== */
  Object.assign(D.en, { apApprovedTab: 'Approved', apApprovedTitle: 'Approved', apApprovedEmpty: 'You have not approved any request yet', apApprovedOn: 'Approved on' });
  Object.assign(D.lo, { apApprovedTab: 'ອະນຸມັດແລ້ວ', apApprovedTitle: 'ອະນຸມັດແລ້ວ', apApprovedEmpty: 'ທ່ານຍັງບໍ່ໄດ້ອະນຸມັດຄຳຂໍໃດ', apApprovedOn: 'ວັນທີອະນຸມັດ' });
  // one row per request whose approval (= signature, DEC-254) was made by the signed-in Approver; newest approval first
  function approvedList() {
    var me = who().n, kit = X.seedKit || {}, out = [];
    S.ents.forEach(function (e) {
      (X.payRows ? X.payRows(e) : []).forEach(function (r) {
        if (r.st !== 'complete') return;
        // the approval event follows its request row in e.hist (seed rows are complete from the start, so it is not always in r.ev): last signed event before the next request row
        var sg = null, signed = function (h) { return kit.isSigned ? kit.isSigned(h) : /Approved/.test((h.a || {}).en || ''); };
        for (var i = r.idx + 1; i < e.hist.length; i++) { var h = e.hist[i]; if (!h) continue; if (kit.isCapHist && kit.isCapHist(h)) break; if (h.ref && r.ref && h.ref !== r.ref) continue; if (signed(h)) sg = h; }
        (r.ev || []).forEach(function (h) { if (signed(h)) sg = h; });
        if (!sg || (!S.ro && sg.u !== me)) return;
        var q = X.reqOf ? X.reqOf(e, r) : {};
        out.push({ e: e, r: r, ref: q.ref || r.ref || '', mode: r.h.m || '', amt: Number(r.h.v) || q.amt || 0, at: sg.d || '' });
      });
    });
    return out.sort(function (a, b) { return parseDMY(b.at) - parseDMY(a.at); });
  }
  var _bindAd = bind;
  bind = function () {
    _bindAd.apply(this, arguments);
    document.querySelectorAll('tr[data-apdone]').forEach(function (r) {   // row -> the Payment request page (read-only for the Approver)
      r.onclick = function () { var p = r.getAttribute('data-apdone').split('|'); S.sel = p[0]; S.tx = { ent: p[0], idx: +p[1], back: S.view }; go('tx'); };
    });
  };

  /* =================== the dashboard =================== */
  function page(open) {
    var me = who().n, myQ = [];
    S.tasks.forEach(function (x, i) { if (x.stage === 'approve') myQ.push([x, i]); });
    var signedAll = approverSigned(), riskList = approverRisk();
    var greet = t('mkGreeting') + ' <b>' + me + '</b>';
    function penOf(e) { return S.invs.filter(function (iv) { return iv.ent === e.id && iv.kind === 'penalty' && iv.status === 'PENDING'; }).reduce(function (a, iv) { return a + iv.amt; }, 0); }
    var card;
    if (S.dashTab === 'risk') {   // 09/11: no Status column (every row was the same Overdue pill); the Status filter stays; accrued penalty last
      card = listCard({ key: 'apRisk', title: t('apRisk'), empty: t('apNoRisk'), all: riskList,
        fields: [['ent', t('cEnt')], ['reg', t('regNo')], ['st', t('cStatus'), ['PENDING', 'PARTIAL', 'COMPLETED', 'OVERDUE'].map(function (s) { return [s, stName(s)]; })]],
        vals: function (e) { return { ent: e.name + ' ' + (e.nameEn || ''), reg: e.id, st: e.status }; },
        heads: [[t('cEnt')], [t('regNo')], [t('cDue')], [t('penaltyAmt'), 1]],
        row: function (e) {
          var pen = penOf(e);
          return '<tr data-open="' + e.id + '"><td style="padding-left:16px"><span class="co">' + e.name + '</span></td><td class="num">' + e.id + '</td>' +
            '<td class="num" style="color:' + (daysLeft(e.due) < 0 ? 'var(--bad)' : 'var(--ink2)') + '">' + e.due + '</td>' +
            '<td class="r num" style="color:' + (pen ? 'var(--bad)' : 'var(--muted)') + ';padding-right:16px">' + (pen ? fmt(pen) : '-') + '</td></tr>';
        } });
    } else if (S.dashTab === 'signed') {   // 09/11: Enterprise | TIN | Date | Amount
      card = listCard({ key: 'apSigned', title: t('apRecent'), empty: t('apNoRecent'), all: signedAll.slice().reverse(),
        fields: [['ent', t('cEnt')], ['reg', t('regNo')]],
        vals: function (o) { return { ent: o.e.name + ' ' + (o.e.nameEn || ''), reg: o.e.id }; },
        heads: [[t('cEnt')], [t('regNo')], [t('cDate')], [t('cAmt'), 1]],
        row: function (r) {
          return '<tr data-open="' + r.e.id + '"><td style="padding-left:16px"><span class="co">' + r.e.name + '</span></td><td class="num">' + r.e.id + '</td>' +
            '<td class="num">' + r.h.d + '</td><td class="r num" style="padding-right:16px">' + (r.h.v ? fmt(r.h.v) : '-') + '</td></tr>';
        } });
    } else if (S.dashTab === 'approved') {   // 11/12 DEC-372: requests this Approver approved and signed (Approve = Sign, DEC-254); the Super Admin's read-only copy lists every Approver's
      card = listCard({ key: 'apApproved', title: t('apApprovedTitle'), empty: t('apApprovedEmpty'), all: approvedList(),
        fields: [['ref', t('cCapNo')], ['ent', t('cEnt')], ['reg', t('regNo')], ['mode', t('cCapType'), [['cash', t('modeCash')], ['asset', t('modeAsset')], ['labour', t('modeLabour')]], '', modeMatch(function (o) { return o.mode; })]],   // same filters as Pending approval
        vals: function (o) { return { ref: o.ref, ent: o.e.name + ' ' + (o.e.nameEn || ''), reg: o.e.id, mode: o.mode }; },
        heads: [[t('cCapNo')], [t('cEnt')], [t('regNo')], [t('cCapType')], [t('cAmt'), 1], [t('apApprovedOn')]],
        row: function (o) {
          return '<tr data-apdone="' + esc(o.e.id) + '|' + o.r.idx + '"><td style="padding-left:16px" class="num">' + (o.ref ? esc(o.ref) : '-') + '</td>' +
            '<td><span class="co">' + o.e.name + '</span></td><td class="num">' + o.e.id + '</td>' +
            '<td>' + (o.mode ? modeLbl(o.mode) : '-') + '</td><td class="r num">' + (o.amt ? fmt(o.amt) : '-') + '</td>' +
            '<td class="num" style="padding-right:16px">' + esc(o.at) + '</td></tr>';
        } });
      card = card.replace(/(<h3>[^<]*<\/h3>)<span class="cnt"[^>]*>[^<]*<\/span>/, '$1');   // no count badge next to the title (the pager shows the total)
    } else if (S.dashTab === 'waivereq') {   // 03/12 DEC-354 (shared/waive-request.js)
      card = window.__rcmsWr.card('approver');
    } else {   // Pending approval (and 'rejq'); 09/11 plain card; 17/11 DEC-159: no "Verified by" filter / column
      // DEC-144: Pending approval and "Awaiting Approve Reject" (S.dashTab 'rejq') split the queue by rvRejPending; DEC-143 oldest first + "Submitted" age column
      // (window.__rcmsRv.queueByAge / queueAgeCell, shared/staff-dashboards.js); key apQueueAge / apRejQAge = own pager / filter state, out of the newest-first sort table
      var rq = S.dashTab === 'rejq';
      card = listCard({ key: rq ? 'apRejQAge' : 'apQueueAge', title: t(rq ? 'mxRejQTitle' : 'apQueue'), empty: t(rq ? 'mxRejQEmpty' : 'apNoQueue'),
        all: X.queueByAge(myQ.filter(function (p) { return !!p[0].rvRejPending === rq; })),
        fields: [['ref', t('cCapNo')], ['ent', t('cEnt')], ['reg', t('regNo')], ['mode', t('cCapType'), [['cash', t('modeCash')], ['asset', t('modeAsset')], ['labour', t('modeLabour')]], '', modeMatch(function (p) { return p[0].mode; })]],
        vals: function (p) { var x = p[0]; return { ref: x.ref, ent: x.ent.name + ' ' + (x.ent.nameEn || ''), reg: x.ent.id, mode: x.mode, chk: verifier(x) }; },
        heads: [[t('cCapNo')], [t('cEnt')], [t('regNo')], [t('cCapType')], [t('cAmt'), 1], [t('mxSubmitted')]],
        row: function (p) {
          var x = p[0];
          return '<tr ' + (open[p[1]] ? 'data-apbundle="' + open[p[1]] + '"' : 'data-task="' + p[1] + '"') + '><td style="padding-left:16px" class="num">' + x.ref + '</td>' +
            '<td><span class="co">' + x.ent.name + '</span></td><td class="num">' + x.ent.id + '</td>' +
            '<td>' + modeLbl(x.mode) + '</td><td class="r num">' + fmt(x.amt) + '</td>' + X.queueAgeCell(x).replace('<td class="num" style="', '<td class="num" style="padding-right:16px;') + '</tr>';   // DEC-336: no Action column; the row opens the page view only, "Review" lives on that page
        } });
      card = card.replace(/(<h3>[^<]*<\/h3>)<span class="cnt"[^>]*>[^<]*<\/span>/, '$1');   // 25/11: no count badge next to the title (the pager shows the total)
    }
    var ac = X.apCounts();
    var tabBar = '<div class="ftabs">' + [['queue', t('ckMAtAp'), ac.q], ['rejq', t('mxMenuRejQ'), ac.rej], ['waivereq', t('wrMenu'), window.__rcmsWr.pending('approver')], ['approved', t('apApprovedTab'), null]].map(function (tb) {   // same pill tab strip as the Maker workspace; 11/12 DEC-372: + Approved (done work, no count)
      return '<div class="ft' + (S.dashTab === tb[0] ? ' on' : '') + '" data-subtab="dash:' + tb[0] + '">' + tb[1] + (tb[2] === null ? '' : ' <b class="num">' + tb[2] + '</b>') + '</div>';
    }).join('') + '</div>';
    return shell(t('apTitle'), '', '<div class="toolbar">' + tabBar + '</div>' + card, '', greet);
  }
  // 23/11 DEC-283: tab / sidebar counts. DEC-144: the queue count leaves out the pending rejects; dec227: and the split requests held or bundled
  X.apCounts = function () {
    var pend = S.tasks.filter(function (x) { return x.rvRejPending && (x.stage === 'approve' || x.stage === 'mxRejPend'); });
    var q = Math.max(0, S.tasks.filter(function (x) { return x.stage === 'approve'; }).length - pend.filter(function (x) { return x.stage === 'approve'; }).length), n = X.apbExtra();
    if (n) q = Math.max(0, q - n);
    return { q: q, rej: pend.length };
  };
  function verifier(x) { var chk = (x.trail || []).filter(function (t2) { return /Checker/.test(t2.who); }).slice(-1)[0]; return chk ? chk.who.replace(/ \(.*/, '') : x.by; }

  // 25/11 DEC-309 / DEC-336 (01/12): Review reserves the request for 15 minutes (BE claim with timeout; other Approvers no longer see it), so a confirm modal comes first (same as the Maker Fix, DEC-306).
  // A row click opens the review page view only (S.apView: no Return / Reject / Approve, no Cancel / Approve on Pending reject; the tranche page hides Return / Reject per request and "Approve all");
  // that page carries a text button "Review" (data-apreview, X.apTask.decide / vBundle bar) -> apClaim modal -> "Start reviewing" reopens the page with the decide actions. The Super Admin (S.ro, DEC-310) gets no Review button.
  // S.apView is set by a capture listener on the row, cleared in bind on any other view.
  Object.assign(D.en, { apReviewBtn: 'Review', apClTitle: 'Start reviewing this request?', apClMsg: '{item} will be reserved for you for {min} minutes. Other Approvers will not see it in their lists until you decide, cancel or the time runs out.', apClOk: 'Start reviewing' });
  Object.assign(D.lo, { apReviewBtn: 'ກວດສອບ', apClTitle: 'ເລີ່ມກວດສອບຄຳຂໍນີ້ບໍ?', apClMsg: '{item} ຈະຖືກຈອງໄວ້ໃຫ້ທ່ານ {min} ນາທີ. Approver ຄົນອື່ນຈະບໍ່ເຫັນຄຳຂໍນີ້ ຈົນກວ່າທ່ານຈະຕັດສິນ, ຍົກເລີກ ຫຼື ໝົດເວລາ.', apClOk: 'ເລີ່ມກວດສອບ' });
  var CLAIM_MIN = 15;
  var _vModal = vModal;
  vModal = function () {
    var m = S.modal;
    if (!m || m.type !== 'apClaim') return _vModal.apply(this, arguments);
    if (!m.name && m.val) {   // item of the page: 'task|<idx>' or 'bundle|<ent>|<tr>'
      var pv = m.val.split('|');
      if (pv[0] === 'bundle') {
        var refs = X.apbRefs(), en = S.ents.filter(function (q) { return q.id === pv[1]; })[0];
        m.name = en ? en.name : ''; m.ref = refs.length ? refs[0] + (refs.length > 1 ? ' +' + (refs.length - 1) : '') : '';
      } else { var tk0 = S.tasks[+pv[1]]; m.name = tk0 ? tk0.ent.name : ''; m.ref = tk0 ? tk0.ref : ''; }
    }
    var item = '<b>' + (m.ref ? '<span class="num">' + esc(m.ref) + '</span> · ' : '') + esc(m.name || '') + '</b>';
    return '<div class="veil" id="veil"><div class="modal" style="max-width:460px"><h3>' + t('apClTitle') + '</h3>' +
      '<p>' + t('apClMsg').replace('{item}', item).replace('{min}', '<b class="num">' + CLAIM_MIN + '</b>') + '</p>' +
      '<div class="acts"><button class="btn" data-apclaimok="1">' + t('apClOk') + '</button><button class="btn ghost" data-close>' + t('cancel') + '</button></div></div></div>';   // .acts is row-reverse: primary on the right
  };
  var _bind = bind;
  bind = function () {
    if (S.view !== 'task' && S.view !== 'apBundle') S.apView = false;   // DEC-309: the view-only flag never leaks past the review pages
    _bind.apply(this, arguments);
    var openReview = function (v, ro) {   // v = 'task|<idx>' or 'bundle|<ent>|<tr>'
      var p = v.split('|'); S.apView = !!ro;
      if (p[0] === 'bundle') { S.apBundle = { ent: p[1], tr: p[2] }; S.apbOpen = {}; go('apBundle'); } else { S.taskI = +p[1]; go('task'); }
    };
    document.querySelectorAll('[data-apclaimok]').forEach(function (b) {
      b.onclick = function () {
        var m = S.modal; S.modal = null;
        if (m && m.val) openReview(m.val, false); else render();
      };
    });
    document.querySelectorAll('[data-apreview]').forEach(function (b) {   // DEC-336: the button is on the review pages (task / tranche); Cancel in the modal = stay read-only
      b.onclick = function (ev) {
        ev.stopPropagation();
        if (S.ro) return;
        S.modal = { type: 'apClaim', val: b.getAttribute('data-apreview') }; render();
      };
    });
    if ((S.view !== 'dash' && !(S.ro && S.view === 'saApprover')) || S.role !== 'approver') return;   // 25/11 DEC-310: the Super Admin's copy of this workspace ('saApprover', S.ro: every row opens view only)
    document.querySelectorAll('tr[data-task], tr[data-apbundle]').forEach(function (r) {
      r.addEventListener('click', function () { S.apView = true; }, true);   // row click = view only; capture runs before the row handlers (upstream data-task, approver-bundle.js data-apbundle)
    });
  };

  vApproverDash = function () {
    var held = X.apbHold();   // DEC-227 (screens/approver-bundle.js)
    if (['queue', 'rejq', 'waivereq', 'approved'].indexOf(S.dashTab) < 0) S.dashTab = 'queue';   // 11/12 DEC-372: + Approved   // 03/12 DEC-354: + Waive requests tab   // 23/11 DEC-283: two tabs (no Overview, no Pending signature, no Penalty proofs: DEC-336), default Pending approval
    try { return page(held.open); }
    finally { held.restore(); }
  };
})();

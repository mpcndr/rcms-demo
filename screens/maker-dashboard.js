/* screens/maker-dashboard.js - code of screen maker-dashboard: vMakerDash, ONE definition (23/11 stage B6). Screen states: screens/maker-dashboard.states.js.
   23/11 DEC-251: no sidebar sub-menus; in-page tabs (S.dashTab: Drafts / Returned for correction, DEC-035) were the page then, replaced by DEC-332. The old Pending result (mkPend) and Due / Overdue (mkDue) tabs are gone.
   01/12 DEC-332: no tabs; one table of every submitted request (X.payRows of every enterprise, drafts excluded), filters Enterprise / TIN / Status (Capital details row status, replaces Returned by); Fix only on rows that can be fixed.
   replaces base vMakerDash (upstream) + wraps from: review-2026-11-06.js (A15 reason ellipsis; mkPend "Valuation (Appraiser)" stage pill + filter option, was a listCard wrap),
   review-2026-11-08-z-capital-flow.js (F10 Drafts sub-menu), review-2026-11-08-zz-capital-no.js ("Capital no." label, was a text replace of the page),
   zzz...-d2-play-state-2026-11-20.js (mkPend: "Pending reject" / held-at-tranche "Approved" pill, was a listCard wrap). Sorting (newest first) stays in listCard (RV_SORT).
   window.__rcmsRv.allDrafts: the Drafts sub-menu count (shell/nav.js). makerReturned() (the Returned list) is in shared/capital-common.js (also read by the sidebar and bind).
   @patches: vMakerDash, bind, vModal
*/
(function () {
  var X = window.__rcmsRv = window.__rcmsRv || {};
  // Drafts are private to the side that created them (d.byRole = 'owner' | 'maker')
  function visDrafts(e) { var side = S.ro ? 'maker' : S.role; return (e.rvDrafts || (e.rvDrafts = [])).filter(function (d) { return d.byRole === side; }); }   // 25/11 DEC-310: the Super Admin (approver + S.ro) sees the Maker's drafts
  function allDrafts() {   // [{e, d}] across every enterprise, newest first (savedAt, then draft number)
    var out = [];
    S.ents.forEach(function (e) { visDrafts(e).forEach(function (d) { out.push({ e: e, d: d }); }); });
    var key = function (x) {
      var m = /^(\d+)\/(\d+)\/(\d+) (\d+):(\d+)/.exec(x.d.savedAt || '');
      return (m ? m[3] + m[2] + m[1] + m[4] + m[5] : '') + ('000000' + String(x.d.id).replace(/\D/g, '')).slice(-6);
    };
    return out.sort(function (a, b) { return key(a) < key(b) ? 1 : -1; });
  }
  X.allDrafts = allDrafts;
  function taskOf(ref) { return ref ? S.tasks.filter(function (q) { return q.ref === ref; })[0] : null; }
  function ell(inner) { return inner === '-' ? inner : '<span class="rv-ell" title="' + esc(inner.replace(/<[^>]*>/g, '')) + '">' + inner + '</span>'; }   // A15

  Object.assign(D.en, { mkSubBy: 'Submitted by', mkClTitle: 'Start editing this request?', mkClMsg: '{item} will be reserved for you for {min} minutes. Other Makers will not see it in their lists until you submit, cancel or the time runs out.', mkClOk: 'Start editing', mkAllTitle: 'Submitted requests', mkColSt: 'Status', mkNoAll: 'No submitted requests' }); Object.assign(D.lo, { mkSubBy: 'ຍື່ນໂດຍ', mkClTitle: 'ເລີ່ມແກ້ໄຂລາຍການນີ້ບໍ?', mkClMsg: '{item} ຈະຖືກຈອງໄວ້ໃຫ້ທ່ານ {min} ນາທີ. Maker ຄົນອື່ນຈະບໍ່ເຫັນລາຍການນີ້ ຈົນກວ່າທ່ານຈະສົ່ງ, ຍົກເລີກ ຫຼື ໝົດເວລາ.', mkClOk: 'ເລີ່ມແກ້ໄຂ', mkAllTitle: 'ຄຳຮ້ອງທີ່ຍື່ນແລ້ວ', mkColSt: 'ສະຖານະ', mkNoAll: 'ບໍ່ມີຄຳຮ້ອງທີ່ຍື່ນ' });   // 23/11 DEC-251; 25/11 mkFixBtn (removed 01/12 DEC-335: the Edit button is on the View page); 01/12 DEC-332 (mkAllTitle / mkColSt / mkNoAll)
  function allRows() {   // 01/12 DEC-332: [{e, r}] every submitted capital request of every enterprise (drafts excluded), newest first
    var out = [];
    S.ents.forEach(function (e) {
      var cur = X.curRetIdx(e);
      X.payRows(e).forEach(function (r) {
        if (r.st === 'returned' && r.idx !== cur) return;   // 01/12 Black: a returned request already resubmitted is the same request at its new status (DEC-096 same wfCapitalId), so only the open returned request stays as a Returned row
        out.push({ e: e, r: r });
      });
    });
    return out.sort(function (a, b) { return (parseD(b.r.h && b.r.h.d) - parseD(a.r.h && a.r.h.d)) || (b.r.idx - a.r.idx); });
  }
  function stPill(r) { return (X.rowPill && X.rowPill(r)) || histPill(r.st); }
  function stLbl(r) { return stPill(r).replace(/<[^>]*>/g, '').trim(); }   // the visible status word, used as filter value
  function rsnOf(e, r) {
    var f = X.firmRet && X.firmRet(e);
    if (f && f.tk.ref === r.ref) return L(f.pay.ret.reason);
    return r.reason && (r.reason.en || r.reason.lo) ? L(r.reason) : '-';
  }
  vMakerDash = function () {
    // 01/12 DEC-332: no tabs; one table of every submitted capital request of every enterprise, drafts excluded
    var rows = allRows();
    var card = listCard({ key: 'mkAll', title: t('mkAllTitle'), empty: t('mkNoAll'), all: rows, hot: 1,
      fields: [['ent', t('cEnt')], ['reg', t('regNo')], ['sts', t('mkColSt'), optsOf(rows, function (x) { return stLbl(x.r); })]],
      vals: function (x) { return { ent: x.e.name + ' ' + (x.e.nameEn || ''), reg: x.e.id, sts: stLbl(x.r) }; },
      heads: [[t('cEnt')], [t('regNo')], [t('mkColSt')], [t('ckReason')], [t('mkSubBy')], [t('cDate')]],
      row: function (x) {
        var e = x.e, r = x.r;
        return '<tr data-mkrow="' + e.id + '|' + r.idx + '"><td style="padding-left:16px"><span class="co">' + e.name + '</span>' + (r.ref ? '<div class="num" style="color:var(--muted);font-size:11px">' + esc(r.ref) + '</div>' : '') + '</td><td class="num">' + e.id + '</td>' +
          '<td>' + stPill(r) + '</td><td class="mk-rsn" style="color:var(--muted);font-size:11px">' + ell(rsnOf(e, r)) + '</td><td>' + esc((r.h && r.h.u) || '-') + '</td><td class="num" style="padding-right:16px">' + ((r.h && r.h.d) || '-') + '</td></tr>';
      } });
    card = card.replace(/(<h3>[^<]*<\/h3>)<span class="cnt"[^>]*>[^<]*<\/span>/, '$1');   // 01/12 DEC-335: no count badge next to the title
    return shell(t('mkTitle'), '', card, '', t('mkGreeting') + ' <b>' + who().n + '</b>');
  };

  // 25/11 Black DEC-306, 01/12 DEC-335: Edit on the View page (Maker) reserves the item for 15 minutes (BE claim with timeout; other Makers no longer see it), so a confirm modal comes first.
  // The Edit button keeps its shared handler (data-rvedit / data-cfpedit, shared/capital-common.js / capital-flow.js); this page asks first and, on "Start editing", clicks it again with S.mkClaimOk set.
  var CLAIM_MIN = 15;
  function itemOfTx() {   // the request on the View page: {name, ref}
    var tx = S.tx, e = tx && rvEntOf(tx.ent), row = e && X.payRows(e).filter(function (x) { return x.idx === tx.idx; })[0];
    var q = row && X.reqOf ? X.reqOf(e, row) : null;   // same source as the View page's request no. (request-view.js q.ref)
    return { name: e ? e.name : '', ref: (q && q.ref) || (row && row.ref) || '' };
  }
  var _vModal = vModal;
  vModal = function () {
    var m = S.modal;
    if (!m || m.type !== 'mkClaim') return _vModal.apply(this, arguments);
    if (m.first && !m.name) {   // picker state: the request open on the View page
      var it0 = itemOfTx(); m.name = it0.name; m.ref = it0.ref;
    }
    var item = '<b>' + (m.ref ? '<span class="num">' + esc(m.ref) + '</span> · ' : '') + esc(m.name || '') + '</b>';
    return '<div class="veil" id="veil"><div class="modal" style="max-width:460px"><h3>' + t('mkClTitle') + '</h3>' +
      '<p>' + t('mkClMsg').replace('{item}', item).replace('{min}', '<b class="num">' + CLAIM_MIN + '</b>') + '</p>' +
      '<div class="acts"><button class="btn" data-mkclaimok="1">' + t('mkClOk') + '</button><button class="btn ghost" data-close>' + t('cancel') + '</button></div></div></div>';   // .acts is row-reverse: primary on the right
  };

  // 01/12 DEC-335: no Fix button; every row click = the View page. Maker's Edit button on the View page (request-view.js) = confirm modal, then the edit form (resubmit / asset-fix).
  var _bind = bind;
  bind = function () {
    _bind.apply(this, arguments);
    var sa = S.ro && S.role === 'approver' && S.view === 'saMaker';   // 25/11 DEC-310: Super Admin sees this workspace view only: row click opens the View page, no Edit / claim
    if (S.view === 'tx' && S.role === 'maker' && !S.ro && S.tx && !S.tx.draft) {
      document.querySelectorAll('[data-rvedit], [data-cfpedit]').forEach(function (b) {   // DEC-306: confirm before the claim
        var orig = b.onclick, attr = b.dataset.rvedit != null ? 'rvedit' : 'cfpedit';
        if (!orig) return;
        b.onclick = function (ev) {
          ev.stopPropagation();
          if (S.mkClaimOk) { S.mkClaimOk = false; return orig.call(b, ev); }
          var it = itemOfTx();
          S.modal = { type: 'mkClaim', attr: attr, val: b.dataset[attr], name: it.name, ref: it.ref }; render();
        };
      });
      document.querySelectorAll('[data-mkclaimok]').forEach(function (b) {
        b.onclick = function () {
          var m = S.modal; S.modal = null; render();
          var sel = m && m.attr ? '[data-' + m.attr + '="' + String(m.val).replace(/"/g, '\\"') + '"]' : '[data-rvedit], [data-cfpedit]';
          var btn = document.querySelector(sel) || document.querySelector('[data-rvedit], [data-cfpedit]');
          if (btn) { S.mkClaimOk = true; btn.click(); }
        };
      });
    }
    if (!sa && (S.view !== 'dash' || S.role !== 'maker')) return;
    var back = sa ? 'saMaker' : 'dash';
    var open = function (v, ro) { var p = v.split('|'), i = +p[1]; if (!(i >= 0)) return; S.tx = { ent: p[0], idx: i, back: back, ro: ro }; go('tx'); };
    document.querySelectorAll('tr[data-mkrow]').forEach(function (r) { r.style.cursor = 'pointer'; r.onclick = function () { open(r.dataset.mkrow, true); }; });
  };
})();

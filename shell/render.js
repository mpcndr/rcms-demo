/* shell/render.js - render(), go(), vDash(): ONE definition each (23/11 stage B5).
   render(): replaces base render (upstream) + wraps from: review-2026-11-09-build-stamp (core/build-stamp.js, now window.__rcmsBuildNote), zzzzzz-admin-settings (apilog view),
     zzzzzzzzzzzz-moic-1611 (viewer role, ro-mode, DEC-134 TIN pass), zzzzzzzzzzzzzzzz-review-1711 (ro-mode for External), approve-sign-split (S.detailFrom),
     regfee-lock (DEC-205 interstitial, screens/owner-enterprise-list.js), ereceipt (e-Receipt view), dec230-234 (DEC-234 check button, with the interstitial).
   go(): replaces base go + wraps from zzzzzz-admin-settings (apilog) and ereceipt (screens/documents-viewers.js).
   vDash(): replaces base vDash + wraps from zzzzzzzzzzzzzzzz-review-1711 (DEC-152 Owner landing), nid-hero (ministry dashboards, screens/owner-enterprise-list.js),
     penalty-proofs (screens/penalty-proofs.js), dec227-approver-bundle (screens/approver-bundle.js). Screen views come in through window.__rcmsRv hooks at render time.
   01/12: view() routes 'public' / 'publicDetail' / 'publicStats' (public landing page, screens/public-portal.js) before the login / role logic; the registration-fee lock skips them.
   @patches: render, go, vDash
*/
(function () {
  var X = window.__rcmsRv = window.__rcmsRv || {};

  /* DEC-134: TIN instead of the ELN registration number, on every text node of the page and the modal */
  var tinOf = rvTinOf;   // core/helpers.js
  function tinPass() {
    ['#frame', '#veil'].forEach(function (sel) {
      var root = document.querySelector(sel); if (!root) return;
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
      while ((n = w.nextNode())) {
        var pn = n.parentNode && n.parentNode.nodeName;
        if (pn === 'TEXTAREA' || pn === 'SCRIPT' || pn === 'STYLE') continue;
        if (/ELN-\d{4}-\d{4}/.test(n.nodeValue)) list.push(n);
      }
      list.forEach(function (x) { x.nodeValue = x.nodeValue.replace(/ELN-\d{4}-\d{4}/g, function (m) { return tinOf(m); }); });
    });
  }

  function view() {
    if (S.view === 'public') return X.ppView();   // 01/12 public landing page + read-only enterprise page: no app shell, before the login / role logic (screens/public-portal.js)
    if (S.view === 'publicDetail') return X.ppDetail();
    if (S.view === 'publicStats') return X.ppStats();   // 01/12 public statistics page (nationwide overview moved off the results page, DEC-334 item 4)
    if (S.view === 'login') return vLogin();
    if (S.mobile) return vMobile();
    switch (S.view) {
      case 'dash': return vDash();
      case 'ent': return vList();
      case 'detail': return vDetail();
      case 'tx': return vTxDetail();
      case 'mycap': return vOwnerDash();
      case 'declare': return vDeclare();
      case 'inspect': case 'approveQ': return vQueue();
      case 'task': return vTask();
      case 'valdash': return vValDash();
      case 'valfirm': return vValFirm();
      case 'valjobdetail': return vValJobDetail();
      case 'valQueue': S.saFrom = 'valQueue'; return vValQueue();   // 25/11 DEC-310: also the Super Admin's Valuation Job menu (S.saFrom = the view the row pages go back to)
      case 'saMaker': S.saFrom = 'saMaker'; return vMakerDash();   // DEC-310: Super Admin (approver + S.ro) sees each role workspace read-only: the role code sees S.ro and hides every action
      case 'saChecker': S.saFrom = 'saChecker'; return vCheckerDash();
      case 'saApprover': S.saFrom = 'saApprover'; return vApproverDash();
      case 'fin': return vFin();
      case 'rep': return vRep();
      case 'set': return vSet();
      case 'portal': return vPortal();
      case 'cert': return vCert();
      case 'sdash': return vSummaryDash();
    }
    return vDash();
  }

  render = function () {
    // view aliases: 'ereceipt' = the e-Receipt page over the Owner capital page (S.erView), 'apilog' = the API log tab of System Settings (S.apilog, DEC-162)
    if (S.view === 'ereceipt') { S.erView = true; S.view = 'mycap'; } else if (S.view !== 'mycap') S.erView = false;
    var rf = document.getElementById('rfveil'); if (rf) rf.remove();
    if (X.rfLocked() && S.view !== 'login' && S.view !== 'public' && S.view !== 'publicDetail' && S.view !== 'publicStats') return X.rfPage();   // DEC-205: unpaid registration fee -> only the interstitial
    if (S.view !== 'detail') S.detailFrom = null;
    if (S.role === 'viewer') { S.role = 'approver'; S.ro = true; }   // DEC-141: a screen / login that set the raw id
    if (S.view === 'apilog') { S.apilog = true; S.view = 'set'; } else if (S.view !== 'set') S.apilog = false;
    var bodyEl = document.querySelector('.body'), prevTop = bodyEl ? bodyEl.scrollTop : 0;
    var keepScroll = render._key === S.view + ':' + S.mobile;
    document.body.className = (lang === 'lo' ? 'lo' : '');
    document.documentElement.lang = lang;
    $('#frame').innerHTML = view();
    var v = $('#veil'); if (v) v.remove();
    if (S.modal) document.body.insertAdjacentHTML('beforeend', vModal());
    bind();
    if (keepScroll) {
      var newBody = document.querySelector('.body');
      if (newBody) newBody.scrollTop = prevTop;
      setTimeout(function () { var b = document.querySelector('.body'); if (b) b.scrollTop = prevTop; }, 0);
    }
    render._key = S.view + ':' + S.mobile;
    if (window.__rcmsBuildNote) window.__rcmsBuildNote();
    document.body.classList.toggle('ro-mode', (!!S.ro && S.role === 'approver') || S.role === 'external');   // read-only look: Super Admin (DEC-141), External (DEC-161)
    tinPass();
  };

  go = function (v) {
    S.apilog = v === 'apilog'; S.erView = v === 'ereceipt';
    S.view = v === 'apilog' ? 'set' : v === 'ereceipt' ? 'mycap' : v;
    S.mobile = false; S.bell = false; S.umenu = false; S.navOpen = false; render();
  };

  vDash = function () {
    if (S.view === 'apBundle' && S.role === 'approver') return X.apbView();   // DEC-227 tranche bundle
    if (S.view === 'penproofs') return X.ppvView();
    if (S.view === 'wrTask' && X.wrView) return X.wrView();   // 03/12 DEC-354 waive request review page (shared/waive-request.js)
    if (S.role === 'owner' || S.role === 'newuser') return vOwnerList();   // DEC-152: every Owner (one enterprise too) lands on My enterprises
    var dash = function () {
      return S.role === 'admin' ? vAdminDash() : S.role === 'maker' ? vMakerDash() : S.role === 'checker' ? vCheckerDash() : S.role === 'approver' ? vApproverDash() : vStaffDash();
    };
    return S.view === 'dash' ? X.nhDash(dash) : dash();   // ministry roles: scope bar + hero above the dashboard
  };
})();

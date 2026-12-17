/* shell/nav.js - Sidebar and app frame: menus(), shell(), roleHome(), ONE definition each (23/11 stage B5).
   menus(): replaces base menus (upstream) + wraps from: review-2026-11-08-z-capital-flow (Maker Drafts, DEC-035), zzzzzz-admin-settings (Settings tabs, API log DEC-162),
     zzzzzzzzzzzz-moic-1611 (Approver "Pending reject", DEC-144), zzzzzzzzzzzzzzz-nav-groups (workspace labels, Search first), zzzzzzzzzzzzzzzz-review-1711 (DEC-154 / DEC-172 sidebar,
     no section labels), zzzzzzzzzzzzzzzzzz-real-sync (S6 no Appraiser Dashboard; reversed 01/12: Appraiser Dashboard), approve-sign-split (DEC-202 Pending signature), penalty-proofs (Penalty proofs menu),
     dec215-216 (Approver: no Overdue / penalties), dec230-234 (DEC-230 Reports last), d3-part2 (B9 Checker: no Returned sub-menu), dec227-approver-bundle (queue count).
   shell(): replaces base shell (upstream) + wraps from: zzzzzzzzzzzz-moic-1611 (View only chip, user-menu tick of the viewer), review-2026-11-09-zz-mekong-account (tick of the
     Mekong firm), zzzzzzzzzzzzzzz-nav-groups (collapsible parents), approve-sign-split (detail opened from Pending signature). variants/multi-company.js still wraps it once.
   Counts come from the screens that own them, through window.__rcmsRv hooks called at render time: allDrafts (screens/maker-dashboard.js), awaitingList
   (screens/approver-dashboard.js), ppvPending (screens/penalty-proofs.js), apbExtra (screens/approver-bundle.js).
   23/11 DEC-283: Checker, Approver and Admin menus are flat: Dashboard ('sdash', screens/summary-dashboard.js), Search (24/11 Black: Dashboard first), the role workspace ('dash' = in-page tabs, no sidebar sub-menus), Reports
     (Admin: Dashboard, Search, Settings, API log, Reports). One badge on the workspace item = the sum of the tab counts; no Penalty proofs menu (it is a workspace tab, S.dashTab 'penproofs'); the Pending signature sub-menu
     and its shell() special case are gone (DEC-254). roleHome: Checker / Approver / Admin land on 'sdash'.
     08/12 DEC-371: the Maker gets the same Dashboard first in its menu and lands on it (Dashboard, Search, Maker workspace, Reports).
   01/12 DEC-322 multi-role accounts (like rcms-web): for a multi-role account (S.acctId, shell/accounts.js) menus() returns ONE merged menu (Dashboard, Search, one workspace row per held role,
     Settings + API log if Admin, Reports); each row carries its acting role as it[5] and renders data-navrole; the bind wrap sets S.role from that before the row's own click handler runs
     (onclick wrap: no later wrap in shared/ or screens/ re-assigns onclick on [data-nav] / [data-subtab]). Single-role menus are unchanged. Header (frame): role line = all roles of the account;
     the avatar menu has no role switcher and no Clear cache; the demo tool "Switch account" is a floating button at the bottom-right (.swd, S.swOpen; accounts in two groups, Clear cache in its footer).
     02/12 DEC-342 (revised the same day at Tim's request; first cut was two groups): a multi-role account holding Admin plus Checker or Approver gets ONE collapsible Dashboard parent
     with Capital overview (business sdash) and System overview (admin sdash) under it; the other rows stay flat. Group rows = it[6] children [key, label, role], toggles in S.navG.
     01/12 (decision of the day) the Appraiser gets a dashboard: menu Dashboard ('valdash', view vValDash from screens/valfirm-dashboard.js) + Valuation portal; roleHome('valfirm') = 'valdash'.
   @vars: S, D, ACCTS, LU
   @patches: menus, shell, roleHome, bind
*/
(function () {
  'use strict';
  var X = window.__rcmsRv = window.__rcmsRv || {};
  // nav-groups 17/11: the main menu is named per role, so a multi-role user can tell them apart (key stays 'dash')
  Object.assign(D.en, { nvMaker: 'Maker workspace', nvChecker: 'Checker workspace', nvAdmin: 'Admin dashboard', nvDash: 'Dashboard' });
  Object.assign(D.en, { nvDashCap: 'Capital overview', nvDashSys: 'System overview' });   // 02/12 DEC-342
  Object.assign(D.lo, { nvDashCap: 'ພາບລວມທຶນ', nvDashSys: 'ພາບລວມລະບົບ' });   // 02/12 DEC-342
  Object.assign(D.en, { nvValJob: 'Valuation Job' }); D.lo.nvValJob = 'ວຽກປະເມີນມູນຄ່າ';   // 25/11 DEC-310: Super Admin menu
  var SW_TXT = { swTitle: 'Switch account', swNote: 'Demo tool - not in the real system', swSingle: 'Single role', swMulti: 'Multiple roles' };   // 01/12 floating demo tool (lo = English text on purpose)
  Object.assign(D.en, SW_TXT); Object.assign(D.lo, SW_TXT);
  Object.assign(D.lo, { nvMaker: 'ພື້ນທີ່ວຽກ Maker', nvChecker: 'ພື້ນທີ່ວຽກ Checker', nvAdmin: 'ໜ້າຫຼັກ Admin', nvDash: 'ແດຊບອດ' });   // 23/11 DEC-283: nvDash = the Dashboard menu (sdash)

  /* menus(): [key, icon, label, count, subs] per row; sub = [key, label, count, mute]. No section labels in any role (17/11). */
  menus = function () {
    var I = luSvg;
    var nStage = function (st) { return S.tasks.filter(function (x) { return x.stage === st; }).length; };
    var ent = ['ent', I('search'), 'ent'];          // nav-groups 17/11: Search Enterprises first; 24/11 (Black): below Dashboard where the role has one
    var rep = ['rep', I('chartColumn'), 'rep'];     // DEC-230: Reports last; DEC-172: every staff role has it
    if (!LU.chartPie) LU.chartPie = '<path d="M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z"/><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/>';   // lucide chart-pie (Reports uses chartColumn)
    var sdash = ['sdash', I('chartPie'), 'nvDash'];   // 23/11 DEC-283: summary dashboard (Checker / Approver / Admin)
    var ma = X.multiAcct();
    if (ma) {   // 01/12 DEC-322: ONE merged menu for a multi-role account; it[5] = acting role of the row
      var has = function (r) { return ma.roles.indexOf(r) >= 0; }, firstHeld = ['maker', 'checker', 'approver', 'admin'].filter(has)[0];
      var row = function (r, role) { return [r[0], r[1], r[2], r[3], r[4], role]; };
      var pick = function (order) { return order.filter(has)[0]; };
      var out = [];
      if (has('admin') && (has('checker') || has('approver'))) {   // 02/12 DEC-342 (rev. Tim): one Dashboard parent, two dashboards under it; child = [key, label, acting role]
        out.push(['grp:dash', I('chartPie'), 'nvDash', undefined, undefined, undefined, [['sdash', 'nvDashCap', pick(['approver', 'checker'])], ['sdash', 'nvDashSys', 'admin']]]);
      } else out.push(row(sdash, pick(['approver', 'checker', 'admin', 'maker'])));   // 08/12 DEC-371: a Maker-only account has the Dashboard too
      out.push(row(ent, pick(['maker', 'checker', 'approver', 'admin'])));
      if (has('maker')) out.push(row(['dash', I('layoutDashboard'), 'nvMaker'], 'maker'));
      if (has('checker')) out.push(row(['dash', I('layoutDashboard'), 'nvChecker'], 'checker'));
      if (has('approver')) out.push(row(['dash', I('layoutDashboard'), 'apMenu'], 'approver'));
      if (has('admin')) {
        out.push(row(['set', I('settings'), 'set', undefined, [['param', 'rwSet.nav.subItems.parameters'], ['enttype', 'rwSet.nav.subItems.enterpriseTypes']]], 'admin'));
        out.push(row(['apilog', I('plug'), 'rwSet.nav.subItems.apiLog'], 'admin'));
      }
      out.push(row(rep, firstHeld));
      return out;
    }
    if (S.role === 'owner' || S.role === 'newuser') return [['dash', I('wallet'), 'myCap']];
    if (S.role === 'maker') {
      return [sdash, ent, ['dash', I('layoutDashboard'), 'nvMaker'],   // 23/11 DEC-251: no sub-menus (Returned / Drafts are in-page tabs); 23/11 DEC-252: no count badge
        rep];   // 23/11 DEC-252: Maker has no Valuation Queue any more (was DEC-154); 08/12 DEC-371: Dashboard (same summary dashboard as Checker / Approver), Search, Maker workspace, Reports
    }
    if (S.role === 'valfirm') return [['valdash', I('chartPie'), 'nvDash'], ['valfirm', I('clipboardList'), 'valPortal']];   // 01/12: the Appraiser has a Dashboard (was: real-sync S6, no Appraiser Dashboard)
    if (S.role === 'external') return [['portal', I('globe'), 'portal']];
    // DEC-154 (+ 17/11 follow-up): Checker and Approver have no Finance and no Valuation Queue
    if (S.role === 'checker') {   // 23/11 DEC-283: flat; badge = To verify + Penalty proofs (the Forwarded tab is not counted)
      var nc = nStage('checker') + X.ppvPending() + (X.csPending ? X.csPending() : 0) + (window.__rcmsWr ? window.__rcmsWr.pending('checker') : 0);   // 03/12 DEC-354: + Waive requests · 17/12 DEC-377: + Certificate fee slips
      return [sdash, ent, ['dash', I('layoutDashboard'), 'nvChecker', nc || ''], rep];
    }
    if (S.role === 'approver') {   // the read-only Super Admin is approver + S.ro (DEC-141)
      // 02/12 DEC-343: Super Admin Dashboard parent, view only (no acting-role switch; c[3] = S.sdSys mode)
      if (S.ro) return [['grp:dash', I('chartPie'), 'nvDash', undefined, undefined, undefined, [['sdash', 'nvDashCap', '', 'cap'], ['sdash', 'nvDashSys', '', 'sys']]], ent, ['saMaker', I('layoutDashboard'), 'nvMaker'], ['valQueue', I('scale'), 'nvValJob'], ['saChecker', I('clipboardCheck'), 'nvChecker'], ['saApprover', I('signature'), 'apMenu'], rep];   // 25/11 DEC-310: Super Admin sees every role workspace, view only
      // 23/11 DEC-283: flat; badge = Pending approval + Pending reject (DEC-336: Penalty proofs are Checker-only; counts from screens/approver-dashboard.js: DEC-144 split, dec227 bundle exclusion)
      var ac = X.apCounts(), na = ac.q + ac.rej + (window.__rcmsWr ? window.__rcmsWr.pending('approver') : 0);   // 03/12 DEC-354: + Waive requests   // DEC-336: no Penalty proofs here
      return [sdash, ent, ['dash', I('layoutDashboard'), 'apMenu', na || ''], rep];
    }
    return [sdash, ent,   // 23/11 DEC-283/284: the Admin dashboard is the summary dashboard; 25/11 DEC-303: Settings = Parameter + Enterprise type and document (S.setTab 'param' / 'enttype')
      ['set', I('settings'), 'set', undefined, [['param', 'rwSet.nav.subItems.parameters'], ['enttype', 'rwSet.nav.subItems.enterpriseTypes']]],
      ['apilog', I('plug'), 'rwSet.nav.subItems.apiLog'], rep];   // DEC-162 API log
  };

  roleHome = function (role) {   // 01/12: the firm lands on its Dashboard (real-sync S6: it was the job list)
    return role === 'valfirm' ? 'valdash' : role === 'external' ? 'portal'
      : (role === 'checker' || role === 'approver' || role === 'admin' || role === 'maker') ? 'sdash'   // 23/11 DEC-283 / DEC-284; 08/12 DEC-371: the Maker lands on the Dashboard too
      : (role === 'owner' || role === 'newuser') ? 'dash' : 'ent';   // 23/11 DEC-251: the Maker landed on Search Enterprises ('ent') until 08/12 DEC-371
  };

  /* user-menu tick: the two firms share role 'valfirm' (S.acct marks Mekong), the viewer is approver + S.ro (DEC-141) */
  function acctOn(id) {
    var a = ACCTS.filter(function (x) { return x.id === id; })[0];
    if (a && a.roles.length > 1) return S.acctId === id;   // DEC-322: a multi-role account is on only while it is the signed-in one
    if (S.acctId) return false;                            // ... and then no single-role account is
    if (id === 'valfirm2') return S.role === 'valfirm' && S.acct === 'valfirm2';
    if (id === 'valfirm') return S.role === 'valfirm' && !S.acct;
    if (id === 'viewer') return !!S.ro && S.role === 'approver';
    if (id === 'approver') return S.role === 'approver' && !S.ro;
    return id === S.role;
  }
  var SA_VIEWS = /^(saMaker|saChecker|saApprover|valQueue)$/;
  function navOn(it) {
    var v = S.view, k = it[0];
    if (S.ro && S.role === 'approver' && (v === 'task' || v === 'tx' || v === 'apBundle' || v === 'penproofs' || v === 'valjobdetail')) {   // 25/11 DEC-310: a page opened from a workspace row keeps that workspace lit (S.saFrom; the request View page: S.tx.back)
      var from = v === 'tx' && S.tx && SA_VIEWS.test(S.tx.back || '') ? S.tx.back : v === 'tx' ? '' : S.saFrom || 'saApprover';
      if (from) return k === from;
    }
    return k === v || (k === 'ent' && (v === 'detail' || v === 'declare' || v === 'cert' || v === 'tx')) ||
      (k === 'dash' && S.role === 'owner' && (v === 'tx' || v === 'mycap' || v === 'declare' || v === 'cert')) ||
      ((k === 'inspect' || k === 'approveQ') && v === 'task') || (k === 'dash' && (S.role === 'approver' || S.role === 'checker') && (v === 'task' || v === 'penproofs' || v === 'apBundle')) || (k === 'valfirm' && v === 'valjobdetail');
  }
  /* sidebar: a parent with children is collapsible (nav-groups 17/11): chevron, click toggles; default = only the active parent open,
     a user toggle is kept in S.navX until the active parent changes */
  /* multi-role menu (it[5] set): workspace rows and admin rows are lit only for their own acting role; shared rows (Dashboard, Search, Reports) by the page alone */
  function rowOn(it) { return it[5] && /^(dash|set|apilog)$/.test(it[0]) ? S.role === it[5] && navOn(it) : navOn(it); }
  /* 02/12 DEC-342: child row of a group (it[6]); the business Dashboard and the Admin Dashboard are the same view 'sdash', told apart by the acting role */
  function childOn(c) {
    var k = c[0], r = c[2];
    if (k.indexOf(':') > 0) { var p = k.split(':'); return S.role === r && S.view === p[0] && S.setTab === p[1]; }
    if (k === 'sdash' && c[3]) return S.view === 'sdash' && (c[3] === 'sys') === !!S.sdSys;   // 02/12 DEC-343 Super Admin
    if (k === 'sdash') return S.view === 'sdash' && (r === 'admin' ? S.role === 'admin' : S.role !== 'admin');
    if (k === 'dash' || k === 'apilog') return S.role === r && navOn([k]);
    return navOn([k]);
  }
  function sideRows() {
    var items = menus(), act = '';
    items.forEach(function (it) { if (it[4] && rowOn(it)) act = it[0]; });
    if (S.navAct !== act) { S.navAct = act; S.navX = {}; }
    S.navX = S.navX || {};
    return items.map(function (it) {
      var row = '<span class="ic">' + it[1] + '</span><span class="lbl">' + t(it[2]) + '</span>' + ''   /* 23/11 DEC-286: no count badge on any menu item, every role */;
      var nr = it[5] ? ' data-navrole="' + it[5] + '"' : '';
      if (it[6]) {   // 02/12 DEC-342 group row: open by default, the user's toggle kept in S.navG
        var gk = it[0], gOpen = !(S.navG && S.navG[gk] === false);
        return '<div class="mi par grp' + (gOpen ? ' open' : '') + '" data-navg="' + gk + '">' + row + '<span class="nvchev">' + luSvg('chevronDown') + '</span></div>' +
          (gOpen ? it[6].map(function (c) {
            var tab = c[0].indexOf(':') > 0;
            return '<div class="mi sub' + (childOn(c) ? ' on' : '') + '" ' + (tab ? 'data-subtab="' : 'data-nav="') + c[0] + '"' + (c[2] ? ' data-navrole="' + c[2] + '"' : '') + (c[3] ? ' data-sdmode="' + c[3] + '"' : '') + '><span class="lbl">' + t(c[1]) + '</span></div>';
          }).join('') : '');
      }
      if (!it[4]) return '<div class="mi' + (rowOn(it) ? ' on' : '') + '" data-nav="' + it[0] + '"' + nr + '>' + row + '</div>';
      var k = it[0], on = k === act, open = S.navX[k] !== undefined ? !!S.navX[k] : on;
      var curSub = k === 'fin' ? S.finTab : k === 'dash' ? S.dashTab : S.setTab;
      return '<div class="mi par' + (on ? ' on' : '') + (open ? ' open' : '') + '" data-navx="' + k + '"' + nr + '>' + row + '<span class="nvchev">' + luSvg('chevronDown') + '</span></div>' +
        (open ? it[4].map(function (s) {
          return '<div class="mi sub' + (on && curSub === s[0] ? ' on' : '') + '" data-subtab="' + k + ':' + s[0] + '"' + nr + '>' +
            '<span class="lbl">' + t(s[1]) + '</span>' + '' + '</div>';
        }).join('') : '');
    }).join('');
  }
  function frame(title, crumb, inner, right, sub) {
    var w = who(), ic15 = function (n) { return luSvg(n).replace('<svg', '<svg width="15" height="15"'); };
    var ro = S.ro && S.role === 'approver' ? '<span class="mx-ro" title="' + esc(t('mxViewOnly')) + '">' + luSvg('eye') + t('mxViewOnly') + '</span>' : '';   // DEC-141 View only chip
    return '<div class="app' + (S.mini ? ' mini' : '') + (S.navOpen ? ' navopen' : '') + '">' + '<div class="navveil" data-navclose></div>' +
      '<div class="side"><div class="sh"><button class="burger" data-burger aria-label="Menu">☰</button>' +
      '<div class="brand"><img class="moic-logo" src="' + LOGO + '" alt="MOIC"><span><b>RCMS</b><small>MOIC · APB</small></span></div></div>' + sideRows() +
      '<div class="sfoot">' + t('sysName') + '</div></div>' +
      '<div class="main"><div class="top"><button class="mburger" data-navopen aria-label="' + t('menuLbl') + '">☰</button><div class="ttl">' +
      (crumb ? '<div class="crumb" data-nav="' + crumb[1] + '">← ' + crumb[0] + '</div>' : '') +
      '<div class="title">' + title + '</div>' + (sub ? '<div class="tsub">' + sub + '</div>' : '') + '</div><div class="rt">' + ro + (right || '') +
      '<div class="lang"><span' + (lang === 'lo' ? ' class="on"' : '') + ' data-lang="lo">ລາວ</span>' +
      '<span' + (lang === 'en' ? ' class="on"' : '') + ' data-lang="en">EN</span></div>' +
      '<div class="bell" data-help title="' + t('helpCenter') + '">' + luSvg('circleHelp') + '</div>' +
      bellPanel() +
      '<div class="bellwrap"><div class="ubtn' + (S.umenu ? ' open' : '') + '" data-user><span class="avatar">' + w.av + '</span>' +
      '<span class="uinfo"><b>' + w.n + '</b><span title="' + esc(w.r) + '">' + w.r + '</span></span><span class="car">▾</span></div>' +
      (S.umenu ? '<div class="upanel"><div class="uh"><div class="t2">' + t('signedAs') + '</div>' +
        '<div class="n2">' + w.n + '</div><div class="r2">' + w.r + '</div></div>' +
        '<div class="ui" data-soon="' + t('profile') + '">' + ic15('user') + ' ' + t('profile') + '</div>' +
        '<div class="ui out" data-logout>' + ic15('logOut') + ' ' + t('logout') + '</div></div>' : '') +
      '</div></div></div>' +
      '<div class="body"><div class="wrap">' + inner + '</div></div></div></div>' + switcher(ic15);
  }
  /* 01/12 floating demo tool: pill bottom-right (above the build-stamp chip) + panel opening above it; accounts in two groups, Clear cache in the footer */
  function switcher(ic15) {
    if (!LU.users) LU.users = '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>';   // lucide users
    var grp = function (label, list) {
      return '<div class="swd-g">' + label + '</div>' + list.map(function (a) {
        var cur = acctOn(a.id);
        return '<div class="swd-row' + (cur ? ' on' : '') + '" data-switchrole="' + a.id + '"><span class="swd-av">' + a.av + '</span>' +
          '<span class="swd-t"><b>' + a.nm + '</b><small>' + a.user + '</small>' +
          '<span class="swd-chips">' + a.roles.map(function (r) { return '<i>' + X.roleName(r) + '</i>'; }).join('') + '</span></span>' +
          (cur ? '<span class="chk">✓</span>' : '') + '</div>';
      }).join('');
    };
    return '<div class="swd">' + (S.swOpen ? '<div class="swd-panel"><div class="swd-h"><b>' + t('swTitle') + '</b><small>' + t('swNote') + '</small></div>' +
      '<div class="swd-list">' + grp(t('swSingle'), ACCTS.filter(function (a) { return a.roles.length === 1; })) +
      grp(t('swMulti'), ACCTS.filter(function (a) { return a.roles.length > 1; })) + '</div>' +
      '<div class="swd-f" data-clearcache>' + ic15('refresh') + ' ' + t('clearCache') + '</div></div>' : '') +
      '<button class="swd-btn' + (S.swOpen ? ' open' : '') + '" data-swtoggle>' + ic15('users') + '<span>' + t('swTitle') + '</span></button></div>';
  }
  /* click outside / Escape closes the panel; capture phase so a row that stops propagation (sidebar, buttons) still closes it; DOM removed directly, the handler's own render follows */
  function swClose() { S.swOpen = false; var p = document.querySelector('.swd-panel'); if (p) p.remove(); }
  document.addEventListener('click', function (ev) { if (S.swOpen && !ev.target.closest('.swd')) swClose(); }, true);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && S.swOpen) swClose(); }, true);
  shell = function (title, crumb, inner, right, sub) { return frame(title, crumb, inner, right, sub); };   // 23/11 DEC-283: the Pending signature special case is gone

  var _bind = bind;
  bind = function () {
    _bind.apply(this, arguments);
    document.querySelectorAll('[data-navx]').forEach(function (el) {   // parent row: open / close only, no navigation
      el.onclick = function (ev) { ev.stopPropagation(); S.navX = S.navX || {}; S.navX[el.dataset.navx] = !el.classList.contains('open'); render(); };
    });
    document.querySelectorAll('[data-switchrole]').forEach(function (el) {   // 02/12 DEC-343: an account switch lands on Capital overview again
      var old = el.onclick;
      el.onclick = function (ev) { S.sdSys = false; return old && old.call(el, ev); };
    });
    document.querySelectorAll('[data-sdmode]').forEach(function (el) {   // 02/12 DEC-343: Super Admin Dashboard children pick the business or the Admin view of 'sdash'
      var old = el.onclick;
      el.onclick = function (ev) { S.sdSys = el.dataset.sdmode === 'sys'; return old && old.call(el, ev); };
    });
    document.querySelectorAll('[data-navg]').forEach(function (el) {   // 02/12 DEC-342 group row: open / close only, no navigation
      el.onclick = function (ev) { ev.stopPropagation(); S.navG = S.navG || {}; S.navG[el.dataset.navg] = !el.classList.contains('open'); render(); };
    });
    document.querySelectorAll('[data-swtoggle]').forEach(function (el) {
      el.onclick = function (ev) { ev.stopPropagation(); S.swOpen = !S.swOpen; S.umenu = false; S.bell = false; render(); };
    });
    document.querySelectorAll('.swd [data-clearcache]').forEach(function (el) {   // upstream opens the Reset confirm; the panel closes first
      var old = el.onclick;
      el.onclick = function (ev) { S.swOpen = false; return old && old.call(el, ev); };
    });
    if (S.ro && S.role === 'approver' && /^sa(Maker|Checker|Approver)$/.test(S.view)) {   // 25/11 DEC-310: the in-page tabs of a Super Admin workspace stay on that workspace (upstream goes to 'dash')
      document.querySelectorAll('[data-subtab^="dash:"]').forEach(function (el) {
        el.onclick = function (ev) { ev.stopPropagation(); S.dashTab = el.dataset.subtab.split(':')[1]; go(S.view); };
      });
    }
    document.querySelectorAll('[data-navrole]').forEach(function (el) {   // 01/12 DEC-322: a row of a multi-role menu first switches the acting role, then runs its own handler
      var old = el.onclick;
      el.onclick = function (ev) {
        var r = el.dataset.navrole;
        // 02/12: a parent row (Settings) only opens / closes, so it keeps the acting role and the page
        if (S.role !== r && !el.hasAttribute('data-navx')) { S.role = r; S.dashTab = firstTab(r); S.ro = false; S.sel = null; S.modal = null; }
        return old && old.call(el, ev);
      };
    });
  };
})();

// ==== from patches/zzzzzzzzzzzzzzzz-review-1711-2026-11-17.js (part): text only ====
(function () {
  /* DEC-155 "Awaiting / waiting" -> "Pending" on pills and menu names (D.en only) */
  Object.assign(D.en, {
    ckMAtAp: 'Pending approval', mkMWait: 'Pending result', mkPending: 'Submitted - pending result', mkAwaitApprove: 'Pending approval',
    ckKQueue: 'Pending my review', ckAtApprover: 'Forwarded - pending approval', apKQueue: 'Pending my approval', apKValue: 'Value pending sign-off',
    apQueue: 'Pending approval', stDue: 'Pending payment', hasPending: 'A submission is already pending a decision',
    valWait: 'Pending acceptance', valOut: 'Pending firm approval', cfValWait: 'Pending the owner to correct this asset',
    mxMenuRejQ: 'Pending reject', mxRejQTitle: 'Pending reject', stRejPend: 'Pending reject', mxRejReqDoneS: "Pending the Approver's decision"
  });
  /* DEC-156: Owner sees only "Pending" while the open task is a reject request (stage names mapped in t(), core/i18n.js) */
  D.lo.mxMenuRejQ = 'Pending reject'; D.lo.mxRejQTitle = 'Pending reject';   // 17/11: the lo text was English already
  D.en.rvPendOnly = 'Pending reject'; D.lo.rvPendOnly = D.lo.stRejPend || 'Pending reject';   // 21/11 DEC-246: Owner / Maker read "Pending reject" too
  /* DEC-161 External agency portal: View button */
  D.en.pdView = 'View'; D.lo.pdView = 'ເບິ່ງ';
})();

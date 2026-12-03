/* shell/accounts.js - Demo accounts and role switching: who(), switchRole() ONE definition each (23/11 stage B5), the extra ACCTS entries and the login-button account mapping.
   who() / switchRole(): replace base who / switchRole (upstream) + wraps from review-2026-11-09-zz-mekong-account and zzzzzzzzzzzz-moic-1611 (viewer role).
   The user-menu tick of both extra accounts is drawn by shell() (shell/nav.js).
   Two extra accounts share an upstream role id, so every role check (nav, views, permissions) works unchanged:
   - 'valfirm2' = Mekong Appraisal (user mekong.appraisal, 09/11): role 'valfirm' + S.acct = 'valfirm2'; only who() (which firm's jobs are listed / signed in as) reads S.acct.
   - 'viewer' = Super Admin, read-only (DEC-141; renamed from Ministry viewer 17/11): role 'approver' + S.ro.
   01/12 DEC-322 multi-role accounts (like rcms-web): every ACCTS entry has `roles` (array of role ids); two placeholder accounts hold several roles ('multi3' Maker + Checker + Approver,
   'multi4' the same + Admin). S.acctId = id of the signed-in multi-role account (undefined / null for every other account); S.role stays the ACTING role (a real role id), so every
   role check elsewhere is untouched. who().r = all role display names joined with ', '; who() returns the multi-role account whatever the acting role is.
   Shared with shell/nav.js through window.__rcmsRv: roleName, multiAcct, landingRole. logout() is wrapped here to clear S.acctId / S.swOpen (reset() rebuilds S, so it needs nothing).
   @vars: S, ACCTS, USERS_SEED
   @patches: who, switchRole, logout, bind
*/
(function () {
  'use strict';
  var X = window.__rcmsRv = window.__rcmsRv || {};
  /* role display names: system role names, the same in lo and en (01/12) */
  var ROLE_NAME = { owner: 'Owner', newuser: 'Owner', maker: 'MOIC Maker', checker: 'MOIC Checker', approver: 'MOIC Approver', admin: 'Admin', valfirm: 'Appraiser', external: 'External Agency', viewer: 'Super Admin' };
  X.roleName = function (r) { return ROLE_NAME[r] || r; };
  ACCTS.forEach(function (a) { a.roles = [a.id]; });   // upstream accounts hold exactly one role
  ACCTS.splice(ACCTS.map(function (a) { return a.id; }).indexOf('valfirm') + 1, 0,
    { id: 'valfirm2', user: 'mekong.appraisal', nm: 'Mekong Appraisal', rl: { lo: 'ບໍລິສັດປະເມີນ · In-network Firm', en: 'Valuation firm · In-network (Mekong)' }, av: 'MA' });
  USERS_SEED.splice(USERS_SEED.map(function (u) { return u.nm; }).indexOf('Lao Valuation Co., Ltd.') + 1, 0,
    { nm: 'Mekong Appraisal', org: 'VAL', role: 'In-network firm', active: 1, pwd: '41', online: 0 });
  var VIEWER = { id: 'viewer', user: 'viewer.moic', nm: 'ທ. ວິໄຊ ສຸກສະຫວັນ', rl: { lo: 'Super Admin (ອ່ານຢ່າງດຽວ)', en: 'Super Admin (read-only)' }, av: 'SA' };   // placeholder name
  VIEWER.roles = ['viewer'];
  ACCTS.splice(ACCTS.map(function (a) { return a.id; }).indexOf('approver') + 1, 0, VIEWER);
  ACCTS.forEach(function (a) { if (a.id === 'valfirm2') a.roles = ['valfirm']; });
  /* DEC-322: SUPER_ADMIN, OWNER and APPRAISER hold one role; MOIC_MAKER / CHECKER / APPROVER and RCMS_ADMIN can be combined on one account. Placeholder demo accounts and names. */
  ACCTS.splice(ACCTS.map(function (a) { return a.id; }).indexOf('admin') + 1, 0,
    { id: 'multi3', user: 'phonesavanh.k', nm: 'ທ. ພອນສະຫວັນ ຄຳມະນີ', rl: { lo: 'Maker + Checker + Approver', en: 'Maker + Checker + Approver' }, av: 'ພສ', roles: ['maker', 'checker', 'approver'] },   // placeholder
    { id: 'multi4', user: 'somphone.v', nm: 'ທ. ສົມພອນ ວົງສະຫວັນ', rl: { lo: 'Maker + Checker + Approver + Admin', en: 'Maker + Checker + Approver + Admin' }, av: 'ສພ', roles: ['maker', 'checker', 'approver', 'admin'] });   // placeholder

  function acct(id) { return ACCTS.filter(function (x) { return x.id === id; })[0]; }
  function multi(id) { var a = id && acct(id); return a && a.roles.length > 1 ? a : null; }   // the multi-role account of an id, else null
  X.multiAcct = function () { return multi(S.acctId); };
  function landing(a) { return ['approver', 'checker', 'admin', 'maker'].filter(function (r) { return a.roles.indexOf(r) >= 0; })[0]; }   // acting role right after sign-in / switch
  X.landingRole = landing;
  who = function () {
    var a = multi(S.acctId) || (S.ro && S.role === 'approver' ? VIEWER : (S.role === 'valfirm' && S.acct && acct(S.acct)) || acct(S.role) || ACCTS[0]);
    return { n: a.nm, r: a.roles.map(X.roleName).join(', '), av: a.av };
  };

  function home(id) {   // id = upstream role id
    S.role = id; S.view = roleHome(id); S.dashTab = firstTab(id); S.mobile = false; S.read = false; S.bell = false; S.umenu = false; S.modal = null; S.sel = null;
  }
  switchRole = function (id) {
    var wasMulti = !!S.acctId, m = multi(id);
    S.swOpen = false;   // the floating Switch account panel (shell/nav.js)
    if (m) {   // DEC-322: sign in as a multi-role account, acting role = landing role
      var lr = landing(m);
      S.acctId = id; S.ro = false; S.acct = null; home(lr);
      render(); return toast(t('roleSwitched'), who().n + ' · ' + who().r, true);
    }
    S.acctId = null;
    var wasRo = !!S.ro, acctId = id === 'valfirm2' ? 'valfirm2' : null, target = id === 'viewer' ? 'approver' : id === 'valfirm2' ? 'valfirm' : id;
    S.ro = id === 'viewer';
    if (target === 'approver' && S.role === 'approver' && wasRo !== S.ro) {   // approver <-> viewer: same role id
      S.view = 'sdash'; S.dashTab = 'queue';   // 23/11 DEC-283: Approver <-> viewer lands on the dashboard
      S.mobile = false; S.read = false; S.bell = false; S.umenu = false; S.modal = null; S.sel = null;
      render(); return toast(t('roleSwitched'), who().n + ' · ' + who().r, true);
    }
    if (target === 'valfirm' && S.role === 'valfirm' && (S.acct || null) !== acctId) {   // firm -> the other firm: same role id
      S.acct = acctId; home('valfirm'); S.valI = 0;
      render(); return toast(t('roleSwitched'), who().n + ' · ' + who().r, true);
    }
    S.acct = acctId;
    if (target === S.role && !wasMulti) { S.umenu = false; return render(); }
    home(target);
    render(); toast(t('roleSwitched'), who().n + ' · ' + who().r, true);
  };

  var _logout = logout;
  logout = function () { S.acctId = null; S.swOpen = false; return _logout.apply(this, arguments); };   // no stale multi-role account after Log out

  var _bind = bind;
  bind = function () {
    _bind();
    var dl = document.getElementById('doLogin');
    if (dl) {   // the login picker lists the extra accounts: sign in with the upstream role id
      var old = dl.onclick;
      dl.onclick = function (ev) {
        var ma = multi(S.pick); S.swOpen = false;
        if (ma) { S.acctId = ma.id; S.pick = landing(ma); S.ro = false; S.acct = null; return old && old.call(dl, ev); }   // DEC-322: multi-role account, same pattern as the viewer
        S.acctId = null;
        S.ro = S.pick === 'viewer'; if (S.ro) S.pick = 'approver';
        if (S.pick === 'valfirm2') { S.pick = 'valfirm'; S.acct = 'valfirm2'; } else S.acct = null;
        return old && old.call(dl, ev);
      };
    }
  };
})();

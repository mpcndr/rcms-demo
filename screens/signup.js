/* screens/signup.js - code of screens signup and login (the sign-up pages are steps of vLogin). Screen states: screens/signup.states.js, screens/login.states.js.
   vLogin: ONE wrap of the upstream base (23/11 stage B5; wraps from zzzzz-docs-2026-11-10 = step 3 drop boxes, regfee-lock = DEC-205 done-page note). The base is kept:
   it is ~100 lines of upstream login / OTP / sign-up markup and only two spots change. variants/multi-company.js wraps it once more (extra enterprise blocks).
   The sign-up document list (SU_DOC, X.suDocs) stays in shared/declare-form.js: moving it here changed the multi-enterprise sign-up step 3 (23/11 trial).
   08/12: the Home link is a primary button with the home icon, the same height as the language switch (stretched to its row, 28px or more in Lao) and the same corner radius.
   01/12: the Login page gets a "Home" link (left of the language switch) and a clickable logo that go back to the public landing page (view 'public'); the click is bound in screens/public-portal.js (data-pphome).
   @vars: S, D, LU
   @patches: suFileErr, suDocsFor, vLogin, bind
*/
// ==== from patches/zzzzz-docs-2026-11-10.js (part) + regfee-lock (sign-up done note) ====
(function () {
  var X = window.__rcmsRv = window.__rcmsRv || {};
  var SU_MAX = 15 * 1024 * 1024;
  Object.assign(D.en, { suRegFeeNote: 'After you log in, you pay the one-time registration fee of 300,000 LAK by QR before you can use RCMS.' });
  Object.assign(D.lo, { suRegFeeNote: 'ຫຼັງຈາກເຂົ້າສູ່ລະບົບ ທ່ານຕ້ອງຊຳລະຄ່າທຳນຽມລົງທະບຽນຄັ້ງດຽວ 300,000 ກີບ ດ້ວຍ QR ກ່ອນຈຶ່ງໃຊ້ RCMS ໄດ້.' });
  var _suFileErr = suFileErr;
  suFileErr = function (f) { return _suFileErr(f) || (f.size > SU_MAX ? t('suErrSize') : ''); };
  // Old shape [[key, optional]] per document (null for an Owner who has not picked the enterprise type yet): X.suDocs, shared/declare-form.js
  function suDocsOld(su) { return X.suDocs(su); }
  // Upstream's shape ({k, lbl, req}) for its vLogin / Create Account check, built from the same legacy keys.
  suDocsFor = function (su) {
    return (suDocsOld(su) || []).map(function (d) { return { k: d[0], lbl: L(SU_DOC[d[0]]), req: !d[1] }; });
  };
  function suDocField(su) {   // markup of the 75db59f upstream sign-up (data-sudrop / -sufile / -surm)
    var docs = su.docs || {}, docErr = su.docErr || {};
    return function (d) {
      var k = d[0], f = docs[k], lbl = L(SU_DOC[k]);
      return '<div class="field sudoc"><label>' + lbl + (d[1] ? ' <span style="color:var(--muted)">' + t('suOptional') + '</span>' : ' *') + '</label>' +
        (f ? '<div class="filelist"><div class="filerow up"><span class="fic">' + luSvg('circleCheck') + '</span>' +
            '<div class="fmeta"><b>' + esc(f.name) + '</b><span>' + fileSize(f.size) + '</span></div>' +
            '<span class="frm" data-surm="' + k + '" title="' + t('cancel') + '">\u2715</span></div></div>'
          : '<div class="drop" data-sudrop="' + k + '" role="button" tabindex="0"><span class="dropIcon">\u2b06</span><b>' + t('suDropT') + '</b></div>') +
        '<input type="file" hidden accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" data-sufile="' + k + '">' +
        (docErr[k] ? '<div class="hint err">' + docErr[k] + '</div>' : '') + '</div>';
    };
  }
  var _vLogin = vLogin;
  vLogin = function () {
    var su = S.signup;
    if (su) { su.docs = su.docs || {}; su.docErr = su.docErr || {}; }   // upstream's Create Account link now starts the form with files/upErr only
    var h = _vLogin();
    if (S.loginStep === 'signupDone') {   // DEC-205: no payment step at sign-up, one info line before the Back button
      var note = '<div class="sc-note" style="border:1px solid var(--line);border-radius:10px;margin:0 0 12px;align-items:flex-start"><span class="ni">' + luSvg('info') + '</span><div class="nt">' + t('suRegFeeNote') + '</div></div>';
      return h.replace(/<button class="btn"[^>]*data-backcred="1">/, function (m) { return note + m; });
    }
    if (S.loginStep !== 'signup' || !su || su.step !== 3) return h;
    var head = '<div class="hint uprule">' + t('suFileRule') + '</div>', at = h.indexOf(head + '<div class="uplist"');
    var end = at < 0 || !X.divEnd ? -1 : X.divEnd(h, at + head.length);
    if (end < 0) { console.warn('[docs] sign-up upload slots not found; old drop boxes skipped'); return h; }
    var list = suDocsOld(su);
    return h.slice(0, at) + '<div class="hint" style="margin:-4px 0 12px">' + t('suFileRule') + '</div>' +
      (list ? list.map(suDocField(su)).join('') : '<div class="hint" style="padding:6px 0 12px">' + t('suPickFirst') + '</div>') + h.slice(end);
  };
  var _bindSu = bind;
  bind = function () {
    _bindSu.apply(this, arguments);
    if (!S.signup) return;
    var all = function (sel) { return document.querySelectorAll(sel); };
    var sue = $('#suEtype');
    if (sue) {   // documents differ per enterprise type, so a new type starts from an empty upload list (75db59f behaviour)
      var prevEt = sue.onchange;
      sue.onchange = function (ev) { S.signup.docs = {}; S.signup.docErr = {}; if (prevEt) return prevEt.call(sue, ev); };
    }
    var suTake = function (k, file) {
      if (!file) return;
      var su = S.signup, err = suFileErr(file);
      su.docs = su.docs || {}; su.docErr = su.docErr || {};
      if (err) { su.docErr[k] = err + ' (' + file.name + ')'; delete su.docs[k]; }
      else { su.docErr[k] = ''; su.docs[k] = { name: file.name, size: file.size }; }
      su.err = ''; render();
    };
    all('[data-sufile]').forEach(function (inp) { inp.onchange = function () { suTake(inp.dataset.sufile, inp.files && inp.files[0]); }; });
    all('[data-sudrop]').forEach(function (el) {
      var k = el.dataset.sudrop, pick = function () { var inp = document.querySelector('[data-sufile="' + k + '"]'); if (inp) inp.click(); };
      el.onclick = pick;
      el.onkeydown = function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(); } };
      el.ondragover = function (ev) { ev.preventDefault(); el.classList.add('drag'); };
      el.ondragleave = function () { el.classList.remove('drag'); };
      el.ondrop = function (ev) { ev.preventDefault(); el.classList.remove('drag'); var dt = ev.dataTransfer && ev.dataTransfer.files; suTake(k, dt && dt[0]); };
    });
    all('[data-surm]').forEach(function (b) { b.onclick = function () { delete S.signup.docs[b.dataset.surm]; render(); }; });
    var create = $('#doSuCreate');
    if (create && create.onclick) {   // upstream checks filesOf(su, key): mirror su.docs into su.files first
      var prevCr = create.onclick;
      create.onclick = function (ev) {
        var su = S.signup, docs = su.docs || {};
        su.files = Object.keys(docs).map(function (k) { return { k: k, name: docs[k].name, size: docs[k].size }; });
        return prevCr.call(create, ev);
      };
    }
  };
})();

// ==== 01/12: Login page -> back to the public landing page ====
(function () {
  if (!LU.home) LU.home = '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>';   // 08/12: Lucide "house" for the Login Home button
  Object.assign(D.en, { ppHome: 'Home' });
  Object.assign(D.lo, { ppHome: 'ໜ້າຫຼັກ' });
  var _vLogin2 = vLogin;
  vLogin = function () {
    var h = _vLogin2.apply(this, arguments);
    return h.replace(/<div class="lang" style="width:max-content;margin:0 0 28px auto">([\s\S]*?)<\/div>/, function (m, inner) {
      return '<div style="display:flex;align-items:center;justify-content:space-between;margin:0 0 28px"><button type="button" class="btn sm" data-pphome="1" style="align-self:stretch;min-height:28px;height:auto;padding:0 11px;border-radius:8px;font-size:11.5px;display:inline-flex;align-items:center;gap:5px">' + luSvg('home').replace('<svg', '<svg aria-hidden="true"') + t('ppHome') + '</button><div class="lang" style="width:max-content">' + inner + '</div></div>';
    }).replace('id="loginLogo"', 'id="loginLogo" data-pphome="1" style="cursor:pointer"')
      // 04/12: login left panel without the "Verify enterprise status" link and the 3 figures (Registered enterprises / Trillion LAK / Business processes)
      .replace(/<div><span class="vlink" data-verify="1">[\s\S]*?<\/span><\/div>/, '')
      .replace(/<div class="stat">(?:<div><div class="n num">[^<]*<\/div><div class="l">[^<]*<\/div><\/div>){3}<\/div>/, '');
  };
})();

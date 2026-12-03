/* Multi-company variant (DEC-126): one account can hold MANY enterprises (sign-up can submit several enterprises; 17/11 DEC-151/154: no add-after-login, no Checker link review).
   Injected inside the app IIFE, right before the window.__rcms hook, (see build.mjs).
   Patches closure functions by reassignment; every patched name is checked by build.mjs from the next two lines.
   @vars: S, D, SU_DOC, ACCTS, OWNER_ENTS
   @patches: reset, shell, vOwnerList, vLogin, bind, clearCache
   State lives in S.d2 (created lazily because reset() replaces S), so switchRole keeps it.
   Request = {id, owner:'owner'|'other', ownerName, regNo, etype, docs:{k:{name,size}}, status:'pending'|'returned'|'approved', reason, at} */
(function () {
  var rvSortBy = function (l, k) { return window.__rcmsRv.sortBy(l, k); }, rvParseDT = function (s) { return window.__rcmsRv.parseDT(s); };   // newest-first helpers from the shared patch
  // Sign-up documents in the 75db59f shape ([[key, optional]], null until an Owner picks the type). Upstream #28 changed suDocsFor to {k, lbl, req}
  // slots; the shared patch zzzzz-docs-2026-11-10.js keeps the old model (su.docs map) and its handlers for block 1 and this page.
  var suDocs = function (su) { return window.__rcmsRv.suDocs(su); };

  /* ---------- text (LO + EN). Existing keys are reused wherever one fits (regNo, suEtype, cStatus, cancel, ...) ---------- */
  Object.assign(D.lo, {
    d2ReqTitle: 'ຄຳຂໍເຊື່ອມວິສາຫະກິດ',
    d2StPending: 'ລໍຖ້າກວດເອກະສານ', d2StReturned: 'ຖືກຕີກັບ', d2StApproved: 'ອະນຸມັດແລ້ວ',
    d2FirstTitle: 'ເອກະສານຂອງວິສາຫະກິດທຳອິດ',
    d2FirstNote: 'ນີ້ແມ່ນວິສາຫະກິດທຳອິດຂອງບັນຊີ ທ່ານເພີ່ມວິສາຫະກິດອື່ນໄດ້ຢູ່ບ່ອນນີ້',
    d2AddAnother: '+ ເພີ່ມວິສາຫະກິດອີກ', d2EntN: 'ວິສາຫະກິດທີ', d2MaxEnts: 'ເພີ່ມໄດ້ສູງສຸດ 10 ວິສາຫະກິດຕໍ່ການສະໝັກ',
    d2ErrDupBlock: 'ເລກ TIN ນີ້ຊ້ຳກັບວິສາຫະກິດອື່ນໃນໃບສະໝັກນີ້', d2SuList: 'ວິສາຫະກິດທີ່ສົ່ງມາ',
    d2Verify: 'ກວດສອບ', d2TinFound: 'ພົບໃນ eBRS', d2TinEmpty: 'ກະລຸນາໃສ່ເລກ TIN ກ່ອນ', d2TinNotFound: 'ບໍ່ພົບເລກ TIN ນີ້ໃນ eBRS, ກະລຸນາກວດສອບແລ້ວລອງໃໝ່'
  });
  Object.assign(D.en, {
    d2ReqTitle: 'Enterprise link requests',
    d2StPending: 'Pending document review', d2StReturned: 'Returned', d2StApproved: 'Approved',
    d2FirstTitle: 'Documents for your first enterprise',
    d2FirstNote: 'This is the first enterprise on your account. You can add more here.',
    d2AddAnother: '+ Add another enterprise', d2EntN: 'Enterprise', d2MaxEnts: 'Up to 10 enterprises per sign-up',
    d2ErrDupBlock: 'This TIN is used by another enterprise in this application', d2SuList: 'Enterprises submitted',
    d2Verify: 'Verify', d2TinFound: 'Found in eBRS', d2TinEmpty: 'Enter the TIN first', d2TinNotFound: 'This TIN was not found in eBRS. Check the number and try again.'
  });

  /* ---------- state ---------- */
  var NOW = '04/08/2026 09:47';   // the demo's fixed "today" (see daysLeft in src/index.html)
  function seed() { return { reqs: [], seq: 1 }; }   // only the sign-up extras (finishSignup) become requests; the Owner add / Checker review flow is gone (DEC-151/154)
  function D2() { if (!S.d2) S.d2 = seed(); return S.d2; }
  function etLabel(k) { var e = suEtype(k); return e ? L(e) : (k || '-'); }
  function copyDocs(d) { return JSON.parse(JSON.stringify(d || {})); }
  function reqPill(r) {
    var m = { pending: ['p-rev', 'd2StPending'], returned: ['p-bad', 'd2StReturned'], approved: ['p-ok', 'd2StApproved'] }[r.status];
    return '<span class="pill ' + m[0] + '">' + t(m[1]) + '</span>';
  }

  /* ---------- shell wrapper: lets a view add to the page body and keep the sidebar highlight ---------- */
  var d2Hook = null;
  var _shell = shell;
  shell = function (title, crumb, inner, right, sub) {
    var hook = d2Hook; d2Hook = null;
    if (!hook) return _shell(title, crumb, inner, right, sub);
    if (hook.inner) inner = hook.inner(inner);
    return _shell(title, crumb, inner, right, sub);
  };

  /* ---------- landing rule (DEC-126, 16/11): 1 enterprise -> its page straight away; 2+ -> the list (upstream vDash).
     OWNER_ENTS is module-level, so reset() restores the default 5 and screen entries may shrink it to one. ---------- */
  var DEFAULT_ENTS = OWNER_ENTS.slice(), _reset = reset;
  reset = function () { OWNER_ENTS = DEFAULT_ENTS.slice(); _reset(); };
  /* DEC-151/152 (17/11): no "+ Add enterprise" in the portal; every Owner lands on the list (patch zzzzzzzzzzzzzzzz-review-1711). */

  /* ---------- shared pieces ---------- */
  function noteBar(cls, icon, html, style) {
    return '<div class="sc-note ' + cls + '" style="border-radius:10px;margin:0 0 14px;' + (style || '') + '"><span class="ni">' + luSvg(icon) +
      '</span><div class="nt">' + html + '</div></div>';
  }


  /* ---------- owner list: the new user (just signed up) sees the requests made at sign-up ---------- */
  var _vOwnerList = vOwnerList;
  vOwnerList = function () {
    if (S.role === 'newuser') {
      var nu = rvSortBy(D2().reqs.filter(function (r) { return r.owner === 'newuser'; }), function (r) { return [rvParseDT(r.at)]; });   // newest first
      if (!nu.length) return _vOwnerList();
      var nuCard = '<div style="margin-top:16px"><div class="card"><div class="h"><h3>' + t('d2ReqTitle') + '</h3><span class="cnt" style="margin-left:auto">' + nu.length + '</span></div>' +
        '<div class="c" style="padding:12px 0 0"><table><thead><tr><th style="padding-left:16px">' + t('regNo') + '</th><th>' + t('suEtype') + '</th><th>' + t('cDate') + '</th><th>' + t('cStatus') + '</th></tr></thead><tbody>' +
        nu.map(function (r) { return '<tr><td style="padding-left:16px" class="num">' + esc(r.regNo) + '</td><td>' + etLabel(r.etype) + '</td><td class="num">' + r.at + '</td><td>' + reqPill(r) + '</td></tr>'; }).join('') +
        '</tbody></table></div></div></div>';
      d2Hook = { inner: function (i) { return i + nuCard; } };
      try { return _vOwnerList(); } finally { d2Hook = null; }
    }
    return _vOwnerList();   // Owner: upstream list as is (DEC-151: no Add button, no link-request cards)
  };

  /* ---------- sign-up step 3 (Owner): first-enterprise note ---------- */
  /* ---------- sign-up step 3 (Owner): first-enterprise note + extra enterprise blocks ----------
     Block 1 is upstream's own form (S.signup.regNo/etype/docs). Extra blocks live in S.signup.extra =
     [{regNo, etype, docs, docErr, err}] and use their own attributes (data-xsu/-xetype/-xdrop/-xfile/-xrm/-xdel) so they never
     collide with block 1's handlers (those key documents by name only). */
  var MAX_ENTS = 10 /* DEC-320: at most 10 enterprises per sign-up (rcms-web MAX_ENTERPRISES) */, FILE_ACCEPT = '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png';
  function extras() { return (S.signup && S.signup.extra) || []; }
  function extraBody(n, b) {   // same two sections as block 1: enterprise details, then the per-type documents
    var list = b.etype ? suDocs({ role: 'owner', etype: b.etype }) : null, docs = b.docs || {}, docErr = b.docErr || {};
    var docField = function (d) {
      var k = d[0], f = docs[k], key = n + '|' + k;
      return '<div class="field sudoc"><label>' + L(SU_DOC[k]) + (d[1] ? ' <span style="color:var(--muted)">' + t('suOptional') + '</span>' : ' *') + '</label>' +
        (f ? '<div class="filelist"><div class="filerow up"><span class="fic">' + luSvg('circleCheck') + '</span><div class="fmeta"><b>' + esc(f.name) + '</b><span>' + fileSize(f.size) + '</span></div>' +
            '<span class="frm" data-xrm="' + key + '" title="' + t('cancel') + '">✕</span></div></div>'
          : '<div class="drop" data-xdrop="' + key + '" role="button" tabindex="0"><span class="dropIcon">⬆</span><b>' + t('suDropT') + '</b></div>') +
        '<input type="file" hidden accept="' + FILE_ACCEPT + '" data-xfile="' + key + '">' +
        (docErr[k] ? '<div class="hint err">' + docErr[k] + '</div>' : '') + '</div>';
    };
    return '<fieldset class="suname"><legend>' + t('suEntSec') + '</legend>' +
      tinField(n + 1, 'xReg' + n, 'data-xsu="' + n + '|regNo"', b.regNo, b.tinChk) +
      '<div class="field"><label for="xEt' + n + '">' + t('suEtype') + ' *</label><select id="xEt' + n + '" data-xetype="' + n + '"><option value="">' + t('suEtypePick') + '</option>' +
        SU_ETYPES.map(function (x) { return '<option value="' + x.k + '"' + (b.etype === x.k ? ' selected' : '') + '>' + L(x) + '</option>'; }).join('') + '</select></div></fieldset>' +
      '<fieldset class="suname"><legend>' + t('suDocsSec') + '</legend><div class="hint" style="margin:-4px 0 12px">' + t('suFileRule') + '</div>' +
      (list ? list.map(docField).join('') : '<div class="hint" style="padding:6px 0 12px">' + t('suPickFirst') + '</div>') + '</fieldset>' +
      (b.err ? '<div class="hint err" style="margin:0 0 12px">' + b.err + '</div>' : '');
  }

  /* Accordion (always, even with a single block; Yok 25/11). Block index 0 = upstream's block 1, i = extra[i-1].
     S.signup.openBlock = the expanded block (-1 = all collapsed); toggling edits the DOM in place, no re-render, so nothing jumps. */
  function openIdx() {
    var o = S.signup.openBlock, tot = 1 + extras().length;
    return o == null ? 0 : (o >= tot ? tot - 1 : o);
  }
  /* ---------- TIN verify (mock eBRS lookup). State per block: S.signup.tinChk (block 1) / extra[i-1].tinChk = {v, st:'ok'|'bad', name, msg} ---------- */
  function tinBlock(i) { var su = S.signup; return i === 0 ? su : su.extra[i - 1]; }
  function tinParts(i, val, chk) {   // chk only counts while the TIN still equals the verified value
    var v = (val || '').trim(), c = chk && chk.v === v ? chk : null, id = 'd2tin-' + i;
    var o = { cls: c && c.st === 'bad' ? ' ferr' : '', dis: false, id: id };
    if (c && c.st === 'ok') {
      o.dis = true; o.ok = true; o.btn = t('d2Verify');   // check mark sits inside the TIN input; button stays, disabled
      o.res = t('d2TinFound') + ': <b>' + esc(c.name) + '</b>';
    } else {
      o.btn = t('d2Verify');
      o.res = c ? '<div class="hint err">' + t(c.msg) + '</div>' : '';
    }
    return o;
  }
  function tinField(i, inputId, dataAttr, val, chk) {
    var o = tinParts(i, val, chk);
    return '<div class="field' + o.cls + (o.ok ? ' d2-tin-v' : '') + '" data-tin="' + i + '"><label for="' + inputId + '">' + t('suRegNo') + ' *</label>' +
      '<div class="d2-tin"><span class="d2-tin-in"><input id="' + inputId + '" ' + dataAttr + ' placeholder="ELN-2025-xxxx" value="' + esc(val || '') + '">' +
      '<span class="d2-tin-chk" aria-hidden="true">' + luSvg('circleCheck') + '</span></span>' +
      '<button type="button" class="btn d2-vbtn" data-xverify="' + i + '" aria-describedby="' + o.id + '"' + (o.dis ? ' disabled' : '') + '>' + o.btn + '</button></div>' +
      '<div class="d2-tin-res" id="' + o.id + '" role="status">' + o.res + '</div></div>';
  }
  function paintTin(i) {   // in place, so the input keeps focus
    var f = document.querySelector('[data-tin="' + i + '"]'), b = tinBlock(i);
    if (!f) return;
    var o = tinParts(i, b.regNo, b.tinChk), btn = f.querySelector('.d2-vbtn');
    f.classList[o.cls ? 'add' : 'remove']('ferr'); f.classList[o.ok ? 'add' : 'remove']('d2-tin-v');
    btn.disabled = o.dis; btn.innerHTML = o.btn;
    f.querySelector('.d2-tin-res').innerHTML = o.res;
  }
  function tinLookup(v) {
    if (!v) return { st: 'bad', msg: 'd2TinEmpty' };
    var e = S.ents.filter(function (x) { return x.id === v || rvTinOf(x.id) === v; })[0];
    if (e) return { st: 'ok', name: lang === 'lo' ? e.name : (e.nameEn || e.name) };
    if (/^(\d{10}|ELN-\d{4}-\d{4})$/.test(v)) return { st: 'ok', name: 'Enterprise ' + v.slice(-4) + ' Co., Ltd.' };
    return { st: 'bad', msg: 'd2TinNotFound' };
  }

  function headInner(i) {   // one line: chevron + "Enterprise N"
    return '<span class="d2-chev">' + luSvg('chevronDown') + '</span><b>' + t('d2EntN') + ' ' + (i + 1) + '</b>';
  }
  function accItem(i, bodyHtml) {
    var open = openIdx() === i;
    return '<div class="d2-acc-item' + (open ? ' d2-open' : '') + '"' + (i > 0 ? ' data-xblock="' + (i - 1) + '"' : ' data-xblock1="1"') + '>' +
      '<div class="d2-acc-h"><button type="button" class="d2-acc-t" data-xtoggle="' + i + '" aria-expanded="' + open + '" aria-controls="d2acc-' + i + '">' + headInner(i) + '</button>' +
      (i > 0 ? '<button type="button" class="d2-del" data-xdel="' + (i - 1) + '" title="' + t('payRemove') + '" aria-label="' + t('payRemove') + ' ' + t('d2EntN') + ' ' + (i + 1) + '">' + luSvg('trash2') + '</button>' : '') + '</div>' +
      '<div class="d2-acc-body' + (open ? '' : ' d2-acc-closed') + '" id="d2acc-' + i + '">' + bodyHtml + '</div></div>';
  }
  function applyOpen() {
    var o = openIdx();
    Array.prototype.forEach.call(document.querySelectorAll('.d2-acc-item'), function (it, i) {
      it.classList[i === o ? 'add' : 'remove']('d2-open');
      var b = it.querySelector('.d2-acc-t'); if (b) b.setAttribute('aria-expanded', String(i === o));
      var body = it.querySelector('.d2-acc-body'); if (body) body.classList[i === o ? 'remove' : 'add']('d2-acc-closed');
    });
  }
  function scrollOpen() {
    setTimeout(function () { var el = document.querySelector('.d2-acc-item.d2-open'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 30);
  }

  var _vLogin = vLogin;
  vLogin = function () {
    var h = _vLogin();
    if (S.loginStep === 'signup' && S.signup && S.signup.step === 3 && S.signup.role === 'owner') {
      var anchor = '<h2>' + t('suDocTitle') + '</h2>';
      if (h.indexOf(anchor) < 0) { console.warn('[D2] sign-up step 3 title anchor not found; first-enterprise note skipped'); return h; }
      h = h.replace(anchor, function () {
        return '<h2>' + t('d2FirstTitle') + '</h2>' +
          noteBar('warn', 'clock', t('d2FirstNote'), 'border-top:0;');
      });
      var btnAnchor = '<button class="btn" style="width:100%;padding:12px;margin-top:6px;font-size:13.5px" id="doSuCreate">';
      if (h.indexOf(btnAnchor) < 0) { console.warn('[D2] Create Account button anchor not found; extra enterprise blocks skipped'); return h; }
      var ex = extras();
      var addBtn = ex.length + 1 < MAX_ENTS
        ? '<button type="button" class="btn ghost" data-xadd="1" style="width:100%;margin:6px 0 16px">' + t('d2AddAnother') + '</button>'
        : '<div class="hint" style="margin:0 0 14px">' + t('d2MaxEnts') + '</div>';
      {   // always an accordion, even with one enterprise (Yok 25/11)
        var entAnchor = '<fieldset class="suname"><legend>' + t('suEntSec') + '</legend>', si = h.indexOf(entAnchor), bi = h.indexOf(btnAnchor);
        if (si < 0 || si > bi) { console.warn('[D2] block 1 anchor not found; accordion skipped'); return h; }
        var tinOld = '<div class="field"><label for="suRegNo">' + t('suRegNo') + ' *</label><input id="suRegNo" data-su="regNo" placeholder="ELN-2025-xxxx" value="' + esc(S.signup.regNo || '') + '"></div>', b1 = h.slice(si, bi);
        if (b1.indexOf(tinOld) < 0) console.warn('[D2] block 1 TIN field anchor not found; Verify button skipped');
        else b1 = b1.replace(tinOld, function () { return tinField(0, 'suRegNo', 'data-su="regNo"', S.signup.regNo, S.signup.tinChk); });
        var acc = '<div class="d2-acc">' + accItem(0, b1) + ex.map(function (b, i) { return accItem(i + 1, extraBody(i, b)); }).join('') + '</div>';
        h = h.slice(0, si) + acc + addBtn + h.slice(bi);
      }
    }
    if (S.loginStep === 'signupDone' && S.signup && S.signup.role === 'owner' && extras().length) {
      var doneAnchor = '<button class="btn" style="width:100%;padding:12px;margin-top:10px;font-size:13.5px" data-backcred="1">';
      if (h.indexOf(doneAnchor) < 0) { console.warn('[D2] sign-up done anchor not found; enterprise list skipped'); return h; }
      var rows = [{ regNo: S.signup.regNo, etype: S.signup.etype }].concat(extras()).map(function (b) {
        return '<div><span class="k">' + esc(b.regNo || '') + ' · ' + etLabel(b.etype) + '</span><span class="v"><span class="pill p-rev">' + t('d2StPending') + '</span></span></div>';
      }).join('');
      h = h.replace(doneAnchor, function (m) {
        return '<div style="margin:14px 0"><div class="fsh"><span class="n">' + t('d2SuList') + '</span></div><div class="kv">' + rows + '</div></div>' + m;
      });
    }
    return h;
  };

  // Create Account with extra blocks: validate every block (required fields, required docs per type, duplicates), then let upstream's handler finish block 1.
  function validateAll() {
    var su = S.signup, need = suDocs(su), e1 = '', any = false, seen = {};
    var r1 = (su.regNo || '').trim();
    if (!r1 || !need) e1 = t('errRequired');
    else {
      var miss = need.filter(function (d) { return !d[1] && !su.docs[d[0]]; });
      if (miss.length) e1 = t('suErrDoc') + ': ' + miss.map(function (d) { return L(SU_DOC[d[0]]); }).join(', ');
    }
    if (e1) any = true;
    if (r1) seen[r1.toLowerCase()] = 1;
    extras().forEach(function (b) {
      var reg = (b.regNo || '').trim(), nd = b.etype ? suDocs({ role: 'owner', etype: b.etype }) : null;
      b.err = '';
      if (reg && seen[reg.toLowerCase()]) b.err = t('d2ErrDupBlock');
      else if (!reg || !nd) b.err = t('errRequired');
      else {
        var m = nd.filter(function (d) { return !d[1] && !(b.docs || {})[d[0]]; });
        if (m.length) b.err = t('suErrDoc') + ': ' + m.map(function (d) { return L(SU_DOC[d[0]]); }).join(', ');
      }
      if (reg) seen[reg.toLowerCase()] = 1;
      if (b.err) any = true;
    });
    su.err = e1;
    if (any) { var first = e1 ? 0 : -1; extras().forEach(function (b, i) { if (first < 0 && b.err) first = i + 1; }); su.openBlock = first; }
    return !any;
  }
  function finishSignup() {   // extras become link requests the Checker reviews (owner:'newuser' = the person who just signed up)
    var su = S.signup, st = D2(), nm = { lo: (su.firstLo || '') + ' ' + (su.lastLo || ''), en: (su.firstEn || '') + ' ' + (su.lastEn || '') };
    extras().forEach(function (b) {
      st.reqs.push({ id: 'LR-000' + (st.seq++), owner: 'newuser', ownerName: nm, regNo: b.regNo.trim(), etype: b.etype, docs: copyDocs(b.docs), status: 'pending', at: NOW });
    });
  }

  var _bind = bind;
  bind = function () {
    _bind();
    var all = function (sel) { return document.querySelectorAll(sel); };
    /* sign-up step 3: extra enterprise blocks */
    var su = S.signup, ex = su && su.extra;
    all('[data-xadd]').forEach(function (b) {
      b.onclick = function () {
        su.extra = su.extra || [];
        if (su.extra.length + 1 >= MAX_ENTS) return;
        su.extra.push({ regNo: '', etype: '', docs: {}, docErr: {} });
        su.openBlock = su.extra.length;   // expand the new block, collapse the rest
        render(); scrollOpen();
      };
    });
    all('[data-xdel]').forEach(function (b) {
      b.onclick = function () {
        var n = Number(b.dataset.xdel), o = openIdx();
        su.extra.splice(n, 1);
        su.openBlock = o === n + 1 ? n : (o > n + 1 ? o - 1 : o);   // removing the open block opens the previous one
        render(); scrollOpen();
      };
    });
    all('[data-xtoggle]').forEach(function (b) {
      b.onclick = function () { var i = Number(b.dataset.xtoggle); su.openBlock = openIdx() === i ? -1 : i; applyOpen(); };
    });
    all('[data-xsu]').forEach(function (el) {
      el.oninput = function () { var p = el.dataset.xsu.split('|'); var blk = ex[Number(p[0])]; blk[p[1]] = el.value; if (p[1] === 'regNo') { delete blk.tinChk; paintTin(Number(p[0]) + 1); } };
    });
    if (S.loginStep === 'signup' && su && su.step === 3) { var r1 = $('#suRegNo'); if (r1) r1.addEventListener('input', function () { delete su.tinChk; paintTin(0); }); }   // block 1's own handler runs first
    all('[data-xverify]').forEach(function (btn) {
      btn.onclick = function () {
        var i = Number(btn.dataset.xverify), b = tinBlock(i), v = (b.regNo || '').trim(), r = tinLookup(v);
        r.v = v; b.tinChk = r; paintTin(i);
      };
    });
    all('[data-xetype]').forEach(function (el) {
      el.onchange = function () { var b = ex[Number(el.dataset.xetype)]; b.etype = el.value; b.docs = {}; b.docErr = {}; b.err = ''; render(); };
    });
    var xTake = function (key, file) {
      if (!file) return;
      var p = key.split('|'), b = ex[Number(p[0])], err = suFileErr(file);
      if (err) { b.docErr[p[1]] = err + ' (' + file.name + ')'; delete b.docs[p[1]]; }
      else { b.docErr[p[1]] = ''; b.docs[p[1]] = { name: file.name, size: file.size }; }
      b.err = ''; render();
    };
    all('[data-xfile]').forEach(function (inp) { inp.onchange = function () { xTake(inp.dataset.xfile, inp.files && inp.files[0]); }; });
    all('[data-xdrop]').forEach(function (el) {
      var key = el.dataset.xdrop, pickFile = function () { var inp = document.querySelector('[data-xfile="' + key + '"]'); if (inp) inp.click(); };
      el.onclick = pickFile;
      el.onkeydown = function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pickFile(); } };
      el.ondragover = function (ev) { ev.preventDefault(); el.classList.add('drag'); };
      el.ondragleave = function () { el.classList.remove('drag'); };
      el.ondrop = function (ev) { ev.preventDefault(); el.classList.remove('drag'); var dt = ev.dataTransfer && ev.dataTransfer.files; xTake(key, dt && dt[0]); };
    });
    all('[data-xrm]').forEach(function (b) {
      b.onclick = function () { var p = b.dataset.xrm.split('|'); delete ex[Number(p[0])].docs[p[1]]; render(); };
    });
    var create = $('#doSuCreate');
    if (create && su && su.role === 'owner' && ex && ex.length) {
      var orig = create.onclick;
      create.onclick = function (ev) {
        if (!validateAll()) { render(); scrollOpen(); return; }
        orig.call(create, ev);
        if (S.loginStep === 'signupDone') finishSignup();
      };
    }
  };

  // "Clear cache" restores the demo data, so it also drops the requests made by sign-up.
  var _clearCache = clearCache;
  clearCache = function () { S.d2 = null; _clearCache(); };

  /* ---------- helpers for the screen index (variants/multi-company.screens.js) ---------- */
  window.__rcmsLu = luSvg;   // lucide icons for the overlay chrome (variants/multi-company.overlay.js)
  window.__rcmsD2 = {
    ensure: D2,
    setOwnerEnts: function (ids) { OWNER_ENTS = ids.slice(); }
  };
})();

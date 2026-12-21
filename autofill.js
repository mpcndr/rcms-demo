/* Auto-fill for the mockups (both designs). Mockup control, not product UI.
   Fills forms through the app's own DOM handlers (value + input/change events, real File objects) so its validation runs.
   NEVER presses submit/next/approve. Fills empty fields only. Shortcut: Alt+F (the app uses Esc and Alt+L/M/B/Q/R//).
   Registry: FORMS = [{id, match(S), fill()}] checked in order; modal entries come first.  Test hook: window.__rcmsAutofill. */
(function () {
  'use strict';

  var P = {   // one consistent sample person / enterprise for every form
    titleLo: 'mr', firstLo: 'ສົມສັກ', lastLo: 'ພົມມະວົງ', firstEn: 'Somsack', lastEn: 'Phommavong',
    email: 'somsack.p@example.la', cid: '010123456789', passport: 'PA1234567',
    user: 'lao.agri', pass: 'Demo#2026', newPass: 'Rcms@2026!', otp: '123456',
    regNos: ['ELN-2026-4821', 'ELN-2026-4822', 'ELN-2026-4823', 'ELN-2026-4824'],
    acctNo: '010-2-45821-3', phone: '+856 20 5512 3456'
  };
  var DOC_NAMES = {
    REG_DOC_SET: 'registration-doc-set.pdf', POA_WITH_ID: 'power-of-attorney-id.pdf', SHARE_CERT: 'share-certificate.pdf',
    regCert: 'enterprise-certificate-4821.pdf', ownerId: 'owner-id-card.pdf', partnerAgree: 'partnership-agreement.pdf',
    partnerIds: 'partners-id-cards.pdf', articles: 'articles-of-association.pdf', shareholders: 'shareholder-register.pdf',
    authLetter: 'letter-of-authorization.pdf', estDecision: 'establishment-decision.pdf', jvAgree: 'joint-venture-agreement.pdf',
    appointLetter: 'appointment-letter.pdf', idCard: 'citizen-id-card.jpg', passport: 'passport-copy.pdf', staffCard: 'employee-id-card.png',
    coopCert: 'cooperative-certificate.pdf', coopCharter: 'cooperative-charter.pdf', memberList: 'member-list.pdf'
  };
  var ASSET_SAMPLE = {   // optional + required asset fields per category (price field is allocated separately)
    land: { deedNo: '4471-C', landParcelNo: 'PL-4471', totalArea: '12,000', address: 'Ban Hai Sok, Vientiane Capital' },
    building: { buildingName: 'Warehouse A', buildingType: 'Warehouse', noOfFloor: '2', usageArea: '1,800', estimatedYear: '2019' },
    car: { licenseNo: 'ກຂ 8821', chassisNo: 'MR0FZ22G5P7654321', manufactory: 'Toyota Hilux Revo', modelYear: '2023', carColor: 'White' },
    machine: { machineName: 'CNC milling machine', machinePledgeType: 'Pledge', manufactory: 'Haas', model: 'VF-2', capacity: '5 tons/day' }
  };
  var PRICE_KEY = { land: 'landEstimatedPrice', building: 'totalPrice', car: 'estimatedPrice', machine: 'estimatedPrice' };   // = ASSET_PRICE_KEY, src/index.html:1525

  function api() { return window.__rcms; }
  function S() { return api().getS(); }
  function q(sel) { return document.querySelector(sel); }
  function qa(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function tick(ms) { return new Promise(function (r) { setTimeout(r, ms || 25); }); }
  function fmt(n) { return Number(n).toLocaleString('en-US'); }
  function numOf(v) { return Number(String(v == null ? '' : v).replace(/[^0-9]/g, '')) || 0; }

  /* ---------- DOM helpers (always re-query: the app re-renders on input) ---------- */
  function setNative(el, v) {
    var proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
  }
  function fire(el, type) { el.dispatchEvent(new Event(type, { bubbles: true })); }
  async function textF(sel, v) {         // 21/12 DEC-391: overwrite (pay once 100% sets each type's amount)
    var el = q(sel); if (!el || String(el.value || '') === v) return 0;
    setNative(el, v); fire(el, 'input'); el = q(sel); if (el) fire(el, 'change'); await tick(); return 1;
  }
  async function text(sel, v) {          // empty text input/textarea -> value; returns 1 when changed
    var el = q(sel);
    if (!el || String(el.value || '').trim() !== '') return 0;
    setNative(el, v); fire(el, 'input');
    el = q(sel); if (el) fire(el, 'change');
    await tick(); return 1;
  }
  async function pick(sel, pref) {       // select still on its placeholder -> a sensible option
    var el = q(sel);
    if (!el || el.value !== '') return 0;
    var opts = Array.prototype.slice.call(el.options).filter(function (o) { return o.value !== ''; });
    if (!opts.length) return 0;
    var o = opts.filter(function (x) { return x.value === pref; })[0] || opts[0];
    setNative(el, o.value); fire(el, 'input'); fire(el, 'change');
    await tick(); return 1;
  }
  async function setSelect(sel, v) {     // select to a specific value when it is not already there
    var el = q(sel);
    if (!el || el.value === v) return 0;
    if (!Array.prototype.some.call(el.options, function (o) { return o.value === v; })) return 0;
    setNative(el, v); fire(el, 'input'); fire(el, 'change');
    await tick(); return 1;
  }
  async function otp(boxSel, digits) {   // every empty box
    var n = 0, boxes = qa(boxSel + ' input');
    for (var i = 0; i < boxes.length; i++) {
      var el = qa(boxSel + ' input')[i];
      if (el && el.value === '') { setNative(el, digits.charAt(i) || '1'); fire(el, 'input'); n++; await tick(10); }
    }
    return n;
  }
  var PNG = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='), function (c) { return c.charCodeAt(0); });
  function makeFile(name) {
    var ext = (name.split('.').pop() || '').toLowerCase();
    if (ext === 'png') return new File([PNG], name, { type: 'image/png' });
    if (ext === 'jpg' || ext === 'jpeg') return new File([new Uint8Array([255, 216, 255, 224, 0, 16, 74, 70, 73, 70, 0, 1, 255, 217])], name, { type: 'image/jpeg' });
    return new File(['%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n'], name, { type: 'application/pdf' });
  }
  async function attach(sel, name) {     // <input type=file>: the app's change handler + suFileErr validation run
    var inp = q(sel); if (!inp) return 0;
    var dt = new DataTransfer(); dt.items.add(makeFile(name)); inp.files = dt.files;
    fire(inp, 'change'); await tick(40); return 1;
  }
  async function dropFile(sel, name) {   // drop zones (payment blocks, valuation job) listen to 'drop'
    var el = q(sel); if (!el) return 0;
    var dt = new DataTransfer(); dt.items.add(makeFile(name));
    el.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }));
    await tick(40); return 1;
  }

  /* ---------- shared fillers ---------- */
  function freeRegNo() {
    var st = S(), used = {};
    st.ents.forEach(function (e) { used[e.id] = 1; });
    if (st.d2) st.d2.reqs.forEach(function (r) { used[r.regNo] = 1; });
    if (st.signup) { used[st.signup.regNo] = 1; (st.signup.extra || []).forEach(function (b) { used[b.regNo] = 1; }); }   // blocks already typed in this form
    return P.regNos.filter(function (r) { return !used[r]; })[0] || 'ELN-2026-4899';
  }
  async function signupDocs(needReg) {   // sign-up step 3 and D2 add-enterprise share this markup (suRegNo/suEtype/data-sudrop)
    var n = 0, tried = {};
    if (needReg && q('#suRegNo')) n += await text('#suRegNo', freeRegNo());
    if (q('#suEtype')) n += await pick('#suEtype', 'company');
    for (var i = 0; i < 12; i++) {
      var drop = q('[data-sudrop]');
      if (!drop) break;
      var k = drop.getAttribute('data-sudrop');
      if (tried[k]) break; tried[k] = 1;
      n += await attach('[data-sufile="' + k + '"]', DOC_NAMES[k] || (k + '.pdf'));
    }
    // sign-up: extra enterprise blocks (own reg no / type / documents each)
    var ex = (S().signup && S().signup.extra) || [], TYPES = ['sole', 'coop', 'partnership', 'statejv'];
    for (var j = 0; j < ex.length; j++) {
      n += await text('[data-xsu="' + j + '|regNo"]', freeRegNo());
      n += await pick('[data-xetype="' + j + '"]', TYPES[j % TYPES.length]);
      var xt = {};
      for (var m = 0; m < 12; m++) {
        var xd = q('[data-xblock="' + j + '"] [data-xdrop]');
        if (!xd) break;
        var key = xd.getAttribute('data-xdrop'), xk = key.split('|')[1];
        if (xt[key]) break; xt[key] = 1;
        n += await attach('[data-xfile="' + key + '"]', DOC_NAMES[xk] || (xk + '.pdf'));
      }
    }
    return n;
  }
  function amtOf(p) {
    if (p.type === 'cash') return numOf(p.amt);
    if (p.type === 'labour') return numOf((p.lb || {}).value);
    return numOf((p.vals || {})[PRICE_KEY[p.cat]]);
  }
  async function declare() {
    var n = 0, st = S(), e = st.ents.filter(function (x) { return x.id === st.sel; })[0], f = st.form;
    if (!e || !f) return 0;
    var remain = e.cap - e.paid, split = e.paid === 0 && f.payMode === 'partial';
    var target = split ? Math.round(e.cap * 0.3) : remain;   // = rvInst().target (review 06/11): the minimum in split mode, else the outstanding amount
    // 20/11: Declaration 2 pays every type that still has an amount: add the missing item rows first (the form starts with one Cash item)
    var rv1 = window.__rcmsRv, nb1 = rv1 && rv1.needByType ? rv1.needByType(e, f) : null;
    var allTypes = nb1 && (nb1.d2 || f.payMode === 'full');   // 21/12 14:39 DEC-391: Pay once 100% also needs every type at its own amount (the per-type check)
    if (allTypes && rv1.payNewItem) {
      var added = 0;
      ['cash', 'asset', 'labour'].forEach(function (k) { if ((nb1.need[k] || 0) > 0 && !f.pays.some(function (p0) { return p0.type === k; })) { f.pays.push(rv1.payNewItem(k)); added++; } });
      if (added && window.__rcms && window.__rcms.render) { window.__rcms.render(); await new Promise(function (r) { setTimeout(r, 30); }); }
    }
    var empty = [], have = 0;
    f.pays.forEach(function (p, i) { var a = amtOf(p); if (a) have += a; else empty.push(i); });
    var rest = Math.max(0, target - have), share = empty.length ? Math.floor(rest / empty.length) : 0;
    // 20/11: Declaration 2 must equal what each type still has to pay (eBRS per type): the first empty item of a type takes it, the others stay empty
    var rv0 = window.__rcmsRv, nb = rv0 && rv0.needByType ? rv0.needByType(e, f) : null, firstOf = {};
    var byType = nb && (nb.d2 || f.payMode === 'full');
    var forceAmt = !!(nb && !nb.d2 && f.payMode === 'full');
    if (nb && !nb.d2 && f.payMode === 'full') empty = f.pays.map(function (p0, i0) { return i0; });   // DEC-391: pay once = each type's first item gets its full amount, also over a pre-filled value
    if (byType) f.pays.forEach(function (p0, i0) { if (empty.indexOf(i0) >= 0 && firstOf[p0.type] == null) firstOf[p0.type] = i0; });
    for (var i = 0; i < f.pays.length; i++) {
      var p = S().form.pays[i], pre = '[data-pf="' + i + '|';
      var mine = empty.indexOf(i) >= 0 ? (empty.indexOf(i) === empty.length - 1 ? rest - share * (empty.length - 1) : share) : 0;
      if (byType && empty.indexOf(i) >= 0) mine = firstOf[p.type] === i ? (nb.need[p.type] || 0) : 0;
      var amt = mine ? fmt(mine) : '';
      var shSel = q(pre + 'shareholder"]');   // the shareholder / owner of the item: first listed one
      if (shSel && shSel.tagName === 'SELECT' && !shSel.value) {
        var so = Array.prototype.filter.call(shSel.options, function (o) { return o.value; })[0];
        if (so) { shSel.value = so.value; shSel.dispatchEvent(new Event('change', { bubbles: true })); n++; }
      }
      if (p.type === 'cash') {
        if (amt) n += await (forceAmt ? textF : text)(pre + 'amt"]', amt);
        n += await text(pre + 'acctNo"]', P.acctNo);
        n += await text(pre + 'acctName"]', e.nameEn || e.name);
      } else if (p.type === 'labour') {
        n += await text(pre + 'lb.name"]', P.firstEn + ' ' + P.lastEn);
        n += await text(pre + 'lb.idNo"]', P.cid);
        n += await text(pre + 'lb.role"]', 'Site engineer');
        n += await text(pre + 'lb.months"]', '12');
        if (amt) n += await (forceAmt ? textF : text)(pre + 'lb.value"]', amt);
      } else {
        var smp = ASSET_SAMPLE[p.cat] || {};
        for (var k in smp) n += await text(pre + 'vals.' + k + '"]', smp[k]);
        if (amt) n += await (forceAmt ? textF : text)(pre + 'vals.' + PRICE_KEY[p.cat] + '"]', amt);
        // 11/11 DEC-089: MOIC (default) has no firm field; only an out-of-network firm is a text input (an in-network firm is a select that already has a value)
        if ((p.firmType === 'out') && q(pre + 'firmName"]')) n += await text(pre + 'firmName"]', 'Indochina Asset');
      }
      if (p.type === 'labour') n += await text('[data-rvremark="' + i + '"]', 'Two site engineers worked on this project for 12 months.');
      // one upload box per document type (review 06/11 S1): drop a file into every Required box that is still empty
      var rv = window.__rcmsRv, DOCF = { BANK_STATEMENT: 'bank-transfer-statement.pdf', BOL_CAPITAL_IMPORT_CONFIRMATION: 'bol-capital-import-confirmation.pdf', BOL_LETTER: 'bol-letter.pdf',
        PARTNERSHIP_AGREEMENT: 'partnership-agreement.pdf', TITLE_DEED: 'title-deed-copy.pdf', OWNERSHIP_TRANSFER: 'ownership-transfer.pdf',
        VEHICLE_REGISTRATION: 'vehicle-registration.pdf', receiptCopy: 'receipt-copy.pdf' };
      var boxes = rv ? rv.docOpts(S().form.pays[i]).filter(function (o) { return o.req; }) : [];
      for (var bi = 0; bi < boxes.length; bi++) {
        var bk = boxes[bi].k;
        if (!S().form.pays[i].files.some(function (x) { return x.k === bk; })) n += await dropFile('[data-rvdrop="' + i + '|' + bk + '"]', DOCF[bk] || (bk + '.pdf'));
      }
    }
    var fm = S().form;   // 10/11: the petition form (one per declaration)
    if (fm && !(fm.petition && fm.petition.length) && q('[data-ptdrop="PETITION"]')) n += await dropFile('[data-ptdrop="PETITION"]', 'petition-form-signed.pdf');
    return n;
  }

  /* ---------- registry ---------- */
  var FORMS = [
    // modals first: while one is open only the modal's own fields are offered
    { id: 'modal-forgot-id', match: function (s) { return s.modal && s.modal.type === 'forgot' && (s.modal.step || 'id') === 'id' && q('#forgotId'); },
      fill: async function () { return text('#forgotId', P.email); } },
    { id: 'modal-forgot-otp', match: function (s) { return s.modal && s.modal.type === 'forgot' && s.modal.step === 'otp' && q('#otp3'); },
      fill: async function () { return otp('#otp3', P.otp); } },
    { id: 'modal-forgot-new', match: function (s) { return s.modal && s.modal.type === 'forgot' && s.modal.step === 'new' && q('#newPw1'); },
      fill: async function () { return (await text('#newPw1', P.newPass)) + (await text('#newPw2', P.newPass)); } },
    { id: 'modal-backreason', match: function (s) { return s.modal && s.modal.type === 'backreason' && q('#reasonExtTxt'); },
      fill: async function () {
        return (await text('#reasonIntTxt', 'Bank slip does not show the payer name; asked the Maker to re-check with the customer.')) +
          (await text('#reasonExtTxt', 'Please upload a clearer transfer slip that shows the account name and the amount.'));
      } },
    { id: 'modal-approve', match: function (s) { return s.modal && s.modal.type === 'approve' && q('#otp2'); },
      fill: async function () { return otp('#otp2', P.otp); } },
    { id: 'modal-verify', match: function (s) { return s.modal && s.modal.type === 'verify' && q('#verifyQ'); },
      fill: async function () { return text('#verifyQ', 'ELN-2025-1001'); } },
    { id: 'modal-adduser', match: function (s) { return s.modal && s.modal.type === 'adduser' && q('#newUName'); },
      fill: async function () { return text('#newUName', P.firstEn + ' ' + P.lastEn); } },

    // login page
    { id: 'login-cred', match: function (s) { return !s.modal && s.view === 'login' && (s.loginStep || 'cred') === 'cred' && q('#loginUser'); },
      fill: async function () { return (await text('#loginUser', P.user)) + (await text('#loginPass', P.pass)); } },
    { id: 'login-otp', match: function (s) { return !s.modal && s.view === 'login' && s.loginStep === 'otp' && q('#otp'); },
      fill: async function () { return otp('#otp', P.otp); } },
    { id: 'signup-1', match: function (s) { return !s.modal && s.view === 'login' && s.loginStep === 'signup' && (s.signup || {}).step === 1 && q('#doSignup'); },
      fill: async function () {
        var n = 0;
        n += await text('#suEmail', P.email);
        n += await text('#suIdNo', (S().signup.idType === 'pp') ? P.passport : P.cid);
        n += await pick('#suRole', 'owner');
        n += await text('#su_firstLo', P.firstLo); n += await text('#su_lastLo', P.lastLo);
        n += await text('#su_firstEn', P.firstEn); n += await text('#su_lastEn', P.lastEn);
        return n;
      } },
    { id: 'signup-2', match: function (s) { return !s.modal && s.view === 'login' && s.loginStep === 'signup' && (s.signup || {}).step === 2 && q('#suOtp'); },
      fill: async function () { return otp('#suOtp', P.otp); } },
    { id: 'signup-3', match: function (s) { return !s.modal && s.view === 'login' && s.loginStep === 'signup' && (s.signup || {}).step === 3 && q('#doSuCreate'); },
      fill: async function () { return signupDocs(true); } },

    // payment declaration (Maker / Owner); fills the blocks already on screen, never adds one
    { id: 'declare', match: function (s) { return !s.modal && s.view === 'declare' && q('#submitDeclare'); },
      fill: async function () {
        if (!S().form.pays.length) { toast('ยังไม่มีบล็อกการชำระ — กด "+ เพิ่มการชำระ" ก่อน แล้วกดกรอกอัตโนมัติอีกครั้ง'); return -1; }
        return declare();
      } },

    // valuation job result (Valuation firm)
    { id: 'valjob-submit', match: function (s) { return !s.modal && s.view === 'valjobdetail' && q('[data-submitjob]'); },
      fill: async function () {
        var n = 0, job = S().valjobs[S().valI];
        n += await text('#fjRemark', 'Site inspected; value agrees with comparable market prices.');
        if (q('[data-rvvdrop="valReport"]') && !S().valForm.files.some(function (x) { return x.k === 'valReport'; })) n += await dropFile('[data-rvvdrop="valReport"]', 'valuation-report-' + (job ? job.id : 'VAL') + '.pdf');
        return n;
      } },

    // enterprise list advanced search: a filter that returns results (the first enterprise's type; DEC-330: no Province / ISIC filters)
    { id: 'ent-adv-search', match: function (s) { return !s.modal && s.view === 'ent' && q('#adv-etype'); },
      fill: async function () { return await pick('#adv-etype', S().ents[0].type.lo); } }
  ];

  /* ---------- engine ---------- */
  function current() {
    var s; try { s = S(); } catch (e) { return null; }
    if (!s) return null;
    for (var i = 0; i < FORMS.length; i++) { try { if (FORMS[i].match(s)) return FORMS[i]; } catch (e) { /* ignore */ } }
    return null;
  }
  var busy = false, btn = null, hintT = null;
  function toast(msg) {
    var t = document.createElement('div'); t.className = 'scr-toast'; t.textContent = msg; document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2600);
  }
  async function run() {
    if (busy) return null;
    var f = current();
    if (!f) { toast('จอนี้ไม่มีฟอร์มให้กรอก'); return null; }
    busy = true;
    var n = 0;
    try { n = await f.fill(); } catch (e) { if (window.console) console.error('autofill ' + f.id + ' failed', e); n = -2; }
    busy = false; evaluate();
    if (n === -1) return { form: f.id, changed: 0 };
    if (n === -2) { toast('กรอกอัตโนมัติไม่สำเร็จ'); return { form: f.id, changed: 0, error: true }; }
    toast(n > 0 ? 'กรอกให้แล้ว ' + n + ' ช่อง — ตรวจแล้วกดปุ่มของฟอร์มเอง' : 'กรอกครบแล้ว');
    return { form: f.id, changed: n };
  }
  function evaluate() {
    if (!btn) return;
    var f = current();
    btn.disabled = !f;
    btn.title = f ? 'กรอกฟอร์มของจอนี้อัตโนมัติ (Alt+F)' : 'จอนี้ไม่มีฟอร์มให้กรอก';
    btn.setAttribute('data-form', f ? f.id : '');
  }
  function init() {
    var dock = document.getElementById('scr-dock');
    if (!dock) { dock = document.createElement('div'); dock.id = 'scr-dock'; dock.className = 'scr-dock'; document.body.appendChild(dock); }
    btn = document.createElement('button');
    btn.type = 'button'; btn.id = 'scr-fill'; btn.className = 'scr-fill';
    btn.innerHTML = 'กรอกอัตโนมัติ <kbd>Alt+F</kbd>';
    btn.addEventListener('click', function () { run(); });
    dock.appendChild(btn);
    var timer = null;
    new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(evaluate, 50); }).observe(document.body, { childList: true, subtree: true });
    document.addEventListener('keydown', function (ev) {
      if (ev.altKey && !ev.ctrlKey && !ev.metaKey && ev.code === 'KeyF') { ev.preventDefault(); run(); }   // ev.code: on macOS Alt+F types "ƒ"
    });
    evaluate();
  }
  window.__rcmsAutofill = { run: run, forms: FORMS, current: function () { var f = current(); return f ? f.id : null; }, evaluate: evaluate };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

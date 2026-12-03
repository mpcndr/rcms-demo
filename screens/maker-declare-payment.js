/* screens/maker-declare-payment.js - Maker-only parts of the Declare Capital Payment form (the form itself: shared/declare-form.js).
   09/11 "Owner contact" box - ONLY when a Maker (counter) fills the form. Its own card directly above the "Capital being paid" card (vDeclare calls X.ocBox).
   Fields: Email (required) + Mobile (optional), prefilled from eBRS (mock: e.email / e.mobile on some seed enterprises) with a muted "From eBRS · editable" hint;
   empty + "Not available from eBRS" hint otherwise. State: S.form.contact = {email, mobile, src:{email, mobile}} ('ebrs' | '').
   Saved in drafts (cfSaveDraft, shared/capital-flow.js), pushed into the task on submit (task.contact), remembered per enterprise (e.ocContact) for Resubmit after Return.
   Validation at Submit only (DEC-035), never on Save draft. Staff see it on the case card (vTask, shared/task-review.js).
   Hooks for shared/declare-form.js: X.ocInit / ocBox (vDeclare), ocBind (bind), ocBlocked (X.preSubmit / X.partSubmit), ocPost (X.postSubmit).
   (moved 23/11 stage B2 from the review-2026-11-09-owner-contact.js sections of shared/declare-form-base.js and shared/declare-form.js)
   @vars: D
*/
(function () {
  var X = window.__rcmsRv = window.__rcmsRv || {};
  Object.assign(D.en, {
    ocTitle: 'Owner contact', ocHint: 'Used to contact the owner about this request', ocEmail: 'Email', ocMobile: 'Mobile number',
    ocFromEbrs: 'From eBRS · editable', ocNoEbrs: 'Not available from eBRS — please enter', errMobile: 'Invalid mobile number', ocRow: 'Owner contact'
  });
  Object.assign(D.lo, {
    ocTitle: 'ຂໍ້ມູນຕິດຕໍ່ເຈົ້າຂອງ',
    ocHint: 'ໃຊ້ເພື່ອຕິດຕໍ່ເຈົ້າຂອງກ່ຽວກັບຄຳຮ້ອງນີ້', ocEmail: 'ອີເມວ', ocMobile: 'ເບີໂທລະສັບມືຖື',
    ocFromEbrs: 'ຈາກ eBRS · ແກ້ໄຂໄດ້', ocNoEbrs: 'ບໍ່ມີຂໍ້ມູນຈາກ eBRS — ກະລຸນາປ້ອນ', errMobile: 'ເບີໂທລະສັບບໍ່ຖືກຕ້ອງ', ocRow: 'ຂໍ້ມູນຕິດຕໍ່ເຈົ້າຂອງ'
  });
  var EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  function jcopy(o) { return JSON.parse(JSON.stringify(o)); }
  function curEnt() { return S.ents.filter(function (x) { return x.id === S.sel; })[0]; }
  function mobileOk(v) { return /^\+?[\d\s-]+$/.test(v) && v.replace(/\D/g, '').length >= 8 && v.replace(/\D/g, '').length <= 15; }
  function errsOf(c) {
    var er = {}, em = ((c && c.email) || '').trim(), mb = ((c && c.mobile) || '').trim();
    if (!em) er.email = t('errRequired'); else if (!EMAIL_RE.test(em)) er.email = t('errEmail');
    if (mb && !mobileOk(mb)) er.mobile = t('errMobile');
    return er;
  }
  function fromEbrs(e) {
    var em = e.email || '', mb = e.mobile || '';
    return { email: em, mobile: mb, src: { email: em ? 'ebrs' : '', mobile: mb ? 'ebrs' : '' } };
  }
  // resubmit / partial resubmit: the contact of the original submission, else eBRS
  function initContact(e, f) {
    if (f.contact) return;
    var prev = null;
    if (f.rvPartial) { var tk = S.tasks.filter(function (x) { return x.ref === f.rvPartial; })[0]; prev = tk && tk.contact; }
    else if (f.rvResub) prev = (e.rvRet && e.rvRet.contact) || e.ocContact;
    f.contact = prev ? jcopy(prev) : fromEbrs(e);
    if (!f.contact.src) f.contact.src = { email: '', mobile: '' };
  }
  X.ocInit = initContact;

  /* ---- form box ---- */
  function field(id, key, lbl, req, c, er, type) {
    var src = c.src && c.src[key];
    return '<div class="field"><label for="' + id + '">' + lbl + (req ? ' *' : '') + '</label>' +
      '<input id="' + id + '" data-oc="' + key + '" type="' + type + '" autocomplete="off" value="' + esc(c[key] || '') + '">' +
      (er ? '<div class="hint err">' + er + '</div>' : '<div class="hint">' + t(src ? 'ocFromEbrs' : 'ocNoEbrs') + '</div>') + '</div>';
  }
  X.ocBox = function (f) {
    var c = f.contact, er = f.ocErr || {};
    return '<div class="card" id="ocBox"><div class="c" style="padding:16px"><div class="fsec">' +
      '<div class="fsh"><span class="n">' + t('ocTitle') + '</span></div><div class="fsub">' + t('ocHint') + '</div>' +
      '<div class="oc-grid">' + field('ocEmail', 'email', t('ocEmail'), true, c, er.email, 'email') +
      field('ocMobile', 'mobile', t('ocMobile'), false, c, er.mobile, 'tel') + '</div></div></div></div>';
  };
  X.ocBind = function () {
    ['ocEmail', 'ocMobile'].forEach(function (id) {
      var el = document.getElementById(id); if (!el || !S.form || !S.form.contact) return;
      el.oninput = function () { S.form.contact[el.dataset.oc] = el.value; };
    });
  };

  /* ---- validation at Submit only: true = blocked (every item error is shown with it) ---- */
  function scrollBox() { setTimeout(function () { var b = document.getElementById('ocBox'); if (b && b.scrollIntoView) b.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 0); }
  X.ocBlocked = function (f) {
    if (S.role !== 'maker') return false;
    var e = curEnt(); if (e) initContact(e, f);
    var er = errsOf(f.contact);
    f.ocErr = (er.email || er.mobile) ? er : null;
    if (!f.ocErr) return false;
    // one Submit shows every error: also run the item checks the submit handler would run (payErr per item, errNoPay when empty)
    if (f.rvPartial) (f.editable || []).forEach(function (i) { var p = f.pays[i]; if (p) { p.err = payErr(p); if (p.err) p.open = true; } });
    else if (!f.pays.length) f.err = t('errNoPay');
    else f.pays.forEach(function (p) { p.err = payErr(p); if (p.err) p.open = true; });
    render(); scrollBox(); return true;
  };
  // after a submit: the task and the enterprise keep the contact (Resubmit after Return starts from it)
  X.ocPost = function (e, f, tk) {
    if (tk && S.role === 'maker' && f.contact) { tk.contact = jcopy(f.contact); e.ocContact = jcopy(f.contact); }
    if (f.contact) f.ocErr = null;
  };
})();

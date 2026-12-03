/* screens/penalty-proofs.js - code of screen penalty-proofs (penalty payment proofs). Screen states: screens/penalty-proofs.states.js.
   Load order: build-order.json. Each "// ==== from patches/<file>" section is code moved from that old patch file (23/11, no logic change);
   a section marked "(part)" is one piece of a split file, and "dup" helpers in it are copies of tiny helpers of that old file. */
// ==== from patches/zzzzzzzzzzz-penalty-review-2026-11-16.js ====
/* Shared patch (both designs): 16/11 DEC-123 proof of penalty payment record. 17/11: the "Penalty payments" menu, its queue / review pages and the Return / Reject modal
   (Checker + Approver) are gone (Waive moves to the enterprise detail page), so only the record kept by the proof upload remains:
     window.__rcmsPen.create(iv, by, file, note) -> iv.pr = { st:'PENDING', by:'maker'|'owner', file, note, at, reason, trail:[...] }
   called by the proof modal of shared/penalty-waive.js (guarded there). Since DEC-212 (19/11) the Penalty proofs review below sets iv.pr.st again.
   No closure function is patched.
   @vars: S
*/
(function () {
  'use strict';
  var TODAY = '04/08/2026', TIME_UP = '10:30';
  var P = window.__rcmsPen = window.__rcmsPen || {};
  // Upload (Maker or Owner): a fresh PENDING record that keeps the old trail rows
  P.create = function (iv, by, file, note) {
    var old = iv.pr && iv.pr.trail ? iv.pr.trail : [], at = TODAY + ' ' + TIME_UP;
    iv.pr = { st: 'PENDING', by: by === 'owner' ? 'owner' : 'maker', file: file, note: note || '', at: at, reason: '', trail: old.concat([{ who: by === 'owner' ? 'owner' : 'maker', act: 'up', at: at }]) };
    return iv.pr;
  };
})();

// ==== from patches/zzzzzzzzzzzzzzzzzzzzzzzzzzzzz-penalty-proofs-2026-11-19.js (part; dup helpers: invOf, seed, role, entOf, trLbl, byLbl, rows, isPending, visible, stPill, entName, actLbl, whoLbl, TODAY, TIME, now) ====
/* Shared patch: DEC-212 (19/11, Black) - penalty payment proofs get their OWN review menu for Checker and Approver ("Penalty proofs"), (the old Fee slips menu was removed; see admin-settings).
   Builds on the review record of zzzzzzzzzzz-penalty-review-2026-11-16.js: iv.pr = { st:'PENDING'|'CHECKED'|'REJECTED'|'APPROVED', by:'owner'|'maker', file, note, at, reason, trail:[{who, act, at, name?, reason?}] }
   (window.__rcmsPen.create is called by the proof modal when an Owner / Maker uploads a penalty proof -> iv.status PROOF_SENT).
   1. Sidebar menu 'penproofs' (checker + approver; 23/11 DEC-283: no longer a sidebar menu, it is the 'Penalty proofs' tab of the Checker / Approver workspace, S.dashTab 'penproofs'), badge = rows waiting for that role (checker: pr.st PENDING, approver: CHECKED).
   2. One table card, tabs Pending / Done: Enterprise (name + ELN no.), Invoice no., Tranche, Amount, Uploaded by, Uploaded at, Status pill. Row click -> review modal (S.modal.type 'ppvreview').
   3. Modal: proof file placeholder, invoice summary (tier, tranche, issued, due), uploader note, trail. (until 01/12: Checker [Pass] -> CHECKED, Approver [Approve]; now the Checker approves) [Reject] (reason required) -> REJECTED.
      Approver [Approve] -> APPROVED, invoice PAID (paidAt, new RCP no., channel 'transfer') / [Reject] same. Reject puts the invoice back to PENDING and keeps pr.reason.
      Owner My Invoices and the Maker penalty card show a rejected proof as Due + "Proof rejected - reason" (Upload proof button is back because the status is PENDING again).
   4. Seed (lazy, first Checker / Approver render of a session state; S is rebuilt by reset): INV-2026-1201 (ELN-2025-1007) Owner PENDING, INV-2026-1204 (ELN-2024-1009) Maker PENDING, INV-2026-1205 (ELN-2024-1009) Owner CHECKED.
   Uses the fs-* look of zzzzzzzzzzzzzzzzzzzzzzzz-fee-slips-2026-11-18.css. State: S.ppvSeeded, S.ppvTab, S.ppvReason, S.ppvErr.
   01/12 DEC-336 / DEC-337: the Checker decides penalty proofs FINALLY (no Approver stage, no CHECKED step): Checker Approve = what the Approver's Approve did (proof APPROVED, invoice PAID, receipt issued),
   Reject keeps "reason required" (proof REJECTED, invoice back to PENDING). The list has the shared pager (paginate, 10 per page like listCard); a row click opens the proof modal READ-ONLY with a text
   "Review" button -> claim modal 'ppvClaim' ("Start reviewing this proof?", 15 min, other Checkers do not see it) -> Start reviewing = Approve / Reject appear (S.ppvRev = invoice id).
   @vars: S, D
   @patches: vModal, bind
   (reads t, esc, fmt, luSvg, shell, render, toast, who, lang, L)
*/
(function () {
  'use strict';
  var TODAY = '04/08/2026', TIME = '11:05';
  Object.assign(D.en, {
    ppvMenu: 'Penalty proofs', ppvTitle: 'Penalty payment proofs', ppvPending: 'Pending', ppvDone: 'Done', ppvEmpty: 'No proofs in this list',
    ppvColEnt: 'Enterprise', ppvColInv: 'Invoice no.', ppvColTr: 'Tranche', ppvColAmt: 'Amount (LAK)', ppvColBy: 'Uploaded by', ppvColAt: 'Uploaded at',
    ppvOwner: 'Owner', ppvMaker: 'Maker', ppvChecker: 'Checker',
    ppvStPending: 'Pending', ppvStRejected: 'Rejected', ppvStApproved: 'Approved',
    ppvRevTitle: 'Review penalty proof', ppvFile: 'Proof of payment', ppvIssued: 'Issued', ppvDue: 'Due', ppvNote: 'Uploader note', ppvTrail: 'History', ppvNoNote: '-',
    ppvReasonLbl: 'Reason (required to reject)', ppvReasonPh: 'Tell the uploader why the proof is rejected', ppvReasonErr: 'Enter the reason before rejecting',
    ppvApprove: 'Approve', ppvReject: 'Reject', ppvClose: 'Close', ppvReview: 'Review',
    ppvClTitle: 'Start reviewing this proof?', ppvClMsg: 'Proof of {item} will be reserved for you for {min} minutes. Other Checkers will not see it in their lists until you decide, cancel or the time runs out.', ppvClOk: 'Start reviewing',
    ppvApproved: 'Proof approved - penalty invoice is paid', ppvRejected: 'Proof rejected - the uploader can upload again',
    ppvActUp: 'Uploaded proof', ppvActApprove: 'Approved', ppvActReject: 'Rejected', ppvRejHint: 'Proof rejected: {why}'
  });
  Object.assign(D.lo, {
    ppvMenu: 'ຫຼັກຖານຊຳລະຄ່າປັບ', ppvTitle: 'ຫຼັກຖານການຊຳລະຄ່າປັບໄໝ', ppvPending: 'ລໍຖ້າ', ppvDone: 'ສຳເລັດແລ້ວ', ppvEmpty: 'ບໍ່ມີຫຼັກຖານໃນລາຍການນີ້',
    ppvColEnt: 'ວິສາຫະກິດ', ppvColInv: 'ເລກທີ່ໃບແຈ້ງໜີ້', ppvColTr: 'ສ່ວນທຶນ', ppvColAmt: 'ຈຳນວນເງິນ (LAK)', ppvColBy: 'ອັບໂຫຼດໂດຍ', ppvColAt: 'ອັບໂຫຼດເມື່ອ',
    ppvOwner: 'ເຈົ້າຂອງ', ppvMaker: 'Maker', ppvChecker: 'Checker',
    ppvStPending: 'ລໍຖ້າ', ppvStRejected: 'ປະຕິເສດ', ppvStApproved: 'ອະນຸມັດແລ້ວ',
    ppvRevTitle: 'ກວດຫຼັກຖານຊຳລະຄ່າປັບ', ppvFile: 'ຫຼັກຖານການຊຳລະ', ppvIssued: 'ວັນທີອອກ', ppvDue: 'ວັນຄົບກຳນົດ', ppvNote: 'ໝາຍເຫດຜູ້ອັບໂຫຼດ', ppvTrail: 'ປະຫວັດ', ppvNoNote: '-',
    ppvReasonLbl: 'ເຫດຜົນ (ຈຳເປັນເມື່ອປະຕິເສດ)', ppvReasonPh: 'ບອກຜູ້ອັບໂຫຼດວ່າເປັນຫຍັງຈຶ່ງປະຕິເສດຫຼັກຖານ', ppvReasonErr: 'ກະລຸນາໃສ່ເຫດຜົນກ່ອນປະຕິເສດ',
    ppvApprove: 'ອະນຸມັດ', ppvReject: 'ປະຕິເສດ', ppvClose: 'ປິດ', ppvReview: 'ກວດສອບ',
    ppvClTitle: 'ເລີ່ມກວດສອບຫຼັກຖານນີ້ບໍ?', ppvClMsg: 'ຫຼັກຖານຂອງ {item} ຈະຖືກຈອງໄວ້ໃຫ້ທ່ານ {min} ນາທີ. Checker ຄົນອື່ນຈະບໍ່ເຫັນລາຍການນີ້ ຈົນກວ່າທ່ານຈະຕັດສິນ, ຍົກເລີກ ຫຼື ໝົດເວລາ.', ppvClOk: 'ເລີ່ມກວດສອບ',
    ppvApproved: 'ອະນຸມັດຫຼັກຖານແລ້ວ - ໃບແຈ້ງໜີ້ຄ່າປັບຊຳລະແລ້ວ', ppvRejected: 'ປະຕິເສດຫຼັກຖານແລ້ວ - ຜູ້ອັບໂຫຼດອັບໂຫຼດໃໝ່ໄດ້',
    ppvActUp: 'ອັບໂຫຼດຫຼັກຖານ', ppvActApprove: 'ອະນຸມັດ', ppvActReject: 'ປະຕິເສດ', ppvRejHint: 'ຫຼັກຖານຖືກປະຕິເສດ: {why}'
  });

  function role() { return 'checker'; }   // 01/12 DEC-336: the Checker is the only reviewer of penalty proofs
  function invOf(id) { return S.invs.filter(function (x) { return x.id === id; })[0]; }
  function entOf(iv) { return S.ents.filter(function (x) { return x.id === iv.ent; })[0]; }
  function trLbl(e, iv) { return window.__rcmsPw.trLbl(e, iv); }   // shared/task-review.js
  function now() { return TODAY + ' ' + TIME; }
  function byLbl(k) { return t(k === 'maker' ? 'ppvMaker' : 'ppvOwner'); }

  /* 4: lazy seed */
  function seed() {
    if (S.ppvSeeded) return;
    S.ppvSeeded = true;
    var put = function (id, by, note, at) {
      var iv = invOf(id); if (!iv || iv.status !== 'PENDING') return;
      iv.status = 'PROOF_SENT'; iv.proofFile = 'bank-slip.pdf'; iv.proofAt = at.slice(0, 10); iv.proofNote = note;
      iv.pr = { st: 'PENDING', by: by, file: 'bank-slip.pdf', note: note, at: at, reason: '', trail: [{ who: by, act: 'up', at: at }] };
    };
    put('INV-2026-1201', 'owner', 'Paid at BCEL One, slip attached', '04/08/2026 09:15');
    put('INV-2026-1204', 'maker', 'Walk-in at the APB counter, paid in cash', '04/08/2026 10:20');
    put('INV-2026-1205', 'owner', 'Transfer from the company account', '03/08/2026 15:05');
  }
  window.__rcmsPen = window.__rcmsPen || {}; window.__rcmsPen.seedProofs = seed;   // 20/11 D3 Part 2 (C11): d3-part2 calls it at the end of reset / clearCache, so the Owner's penalty figures do not change when staff first open the page
  function rows() {
    seed();
    return S.invs.filter(function (iv) { return iv.kind === 'penalty' && iv.pr; });
  }
  function isPending(iv) { return iv.pr.st === 'PENDING' && iv.status === 'PROOF_SENT'; }
  function visible() { return true; }
  function stPill(iv) {
    var m = { PENDING: ['p-warn', 'ppvStPending'], REJECTED: ['p-bad', 'ppvStRejected'], APPROVED: ['p-ok', 'ppvStApproved'] }[iv.pr.st] || ['p-idle', 'ppvStPending'];
    return '<span class="pill ' + m[0] + '">' + t(m[1]) + '</span>';
  }
  function entName(e) { return e ? (lang === 'lo' ? e.name : (e.nameEn || e.name)) : '-'; }

  /* 2: list view */
  function ppvCard() {   // 23/11 DEC-283: the card alone, also the "Penalty proofs" tab of the Checker / Approver workspace (S.dashTab 'penproofs')
    var tab = S.ppvTab === 'done' ? 'done' : 'pending';
    var all = rows().filter(visible), np = all.filter(isPending), nd = all.filter(function (x) { return !isPending(x); });
    var list = tab === 'pending' ? np : nd;
    var chip = function (k, lbl, n) { return '<button type="button" class="fs-chip' + (tab === k ? ' on' : '') + '" data-ppvtab="' + k + '">' + t(lbl) + ' <span>' + n + '</span></button>'; };
    var pg = paginate('ppv' + tab, list, tab);   // 01/12 DEC-336: same pager + page size (10) as the other workspace tables
    var body = list.length ? '<table><thead><tr><th style="padding-left:16px">' + t('ppvColEnt') + '</th><th>' + t('ppvColInv') + '</th><th>' + t('ppvColTr') + '</th><th class="r">' + t('ppvColAmt') + '</th><th>' + t('ppvColBy') + '</th><th>' + t('ppvColAt') + '</th><th style="padding-right:16px">' + t('cStatus') + '</th></tr></thead><tbody>' +
      pg.items.map(function (iv) {
        var e = entOf(iv);
        return '<tr class="fs-row" data-ppvopen="' + iv.id + '"><td style="padding-left:16px"><b>' + esc(entName(e)) + '</b><div class="fs-sub num">' + iv.ent + '</div></td><td class="num">' + iv.id + '</td><td>' + esc(trLbl(e, iv)) +
          '</td><td class="r num">' + fmt(iv.amt) + '</td><td>' + byLbl(iv.pr.by) + '</td><td class="num">' + iv.pr.at + '</td><td style="padding-right:16px">' + stPill(iv) + '</td></tr>';
      }).join('') + '</tbody></table>' + pg.bar : '<div class="empty">' + t('ppvEmpty') + '</div>';
    // 25/11 DEC-308: no count badge next to the title (the tab pill shows it)
    var inner = '<div class="card"><div class="h"><h3>' + t('ppvTitle') + '</h3></div><div class="c" style="padding:12px 0 0"><div class="fs-chips">' + chip('pending', 'ppvPending', np.length) + chip('done', 'ppvDone', nd.length) + '</div>' + body + '</div></div>';
    return inner;
  }
  function vList() { return shell(t('ppvTitle'), '', ppvCard()); }
  var X = window.__rcmsRv = window.__rcmsRv || {};
  X.ppvCard = ppvCard;
  X.ppvView = vList;   // S.view 'penproofs' (vDash, shell/render.js): kept for deep links; no menu points here since 23/11 DEC-283
  X.ppvPending = function () { return rows().filter(visible).filter(isPending).length; };   // sidebar count (shell/nav.js)

  /* 3: review modal */
  function actLbl(a) { return t({ up: 'ppvActUp', approve: 'ppvActApprove', reject: 'ppvActReject' }[a] || 'ppvActUp'); }
  function whoLbl(k) { return t({ owner: 'ppvOwner', maker: 'ppvMaker', checker: 'ppvChecker' }[k] || 'ppvOwner'); }
  var _vModal = vModal;
  vModal = function () {
    var m = S.modal;
    if (m && m.type === 'ppvClaim') {   // 01/12 DEC-336: claim confirm before the proof becomes decidable
      var civ = invOf(m.id); if (!civ || !civ.pr) return '';
      var item = '<b><span class="num">' + esc(civ.id) + '</span> · ' + esc(entName(entOf(civ))) + '</b>';
      return '<div class="veil" id="veil"><div class="modal" style="max-width:460px"><h3>' + t('ppvClTitle') + '</h3>' +
        '<p>' + t('ppvClMsg').replace('{item}', item).replace('{min}', '<b class="num">15</b>') + '</p>' +
        '<div class="acts"><button class="btn" data-ppvclaimok="' + civ.id + '">' + t('ppvClOk') + '</button><button class="btn ghost" data-ppvclaimno="' + civ.id + '">' + t('cancel') + '</button></div></div></div>';   // .acts is row-reverse: primary on the right
    }
    if (!m || m.type !== 'ppvreview') return _vModal.apply(this, arguments);
    var iv = invOf(m.id); if (!iv || !iv.pr) return '';
    var e = entOf(iv), canAct = isPending(iv) && !S.ro, open = canAct && S.ppvRev === iv.id, pr = iv.pr;
    var kv = function (k, v, cls) { return '<div><span class="k">' + k + '</span><span class="v' + (cls ? ' ' + cls : '') + '">' + v + '</span></div>'; };
    var tier = window.__rcmsPw.tierLbl(iv);
    var trail = (pr.trail || []).map(function (x) {
      return '<div class="fs-sub" style="margin-top:3px"><span class="num">' + x.at + '</span> · ' + whoLbl(x.who) + (x.name ? ' (' + esc(x.name) + ')' : '') + ' · ' + actLbl(x.act) + (x.reason ? ' · ' + esc(x.reason) : '') + '</div>';
    }).join('');
    var foot = open
      ? '<button class="btn" data-ppvdo="approve">' + t('ppvApprove') + '</button><button class="btn danger" data-ppvdo="reject">' + t('ppvReject') + '</button><button class="btn ghost" data-close>' + t('ppvClose') + '</button>'
      : (canAct ? '<button class="btn" data-ppvreview="' + iv.id + '">' + t('ppvReview') + '</button>' : '') + '<button class="btn ghost" data-close>' + t('ppvClose') + '</button>';   // read-only: text "Review" button, no Approve / Reject
    return '<div class="veil" id="veil"><div class="modal fs-modal"><h3>' + t('ppvRevTitle') + ' · <span class="num">' + iv.id + '</span> ' + stPill(iv) + '</h3>' +
      '<div class="fs-slip"><span class="fs-ico">' + luSvg('receipt') + '</span><div><b>' + t('ppvFile') + '</b><div class="fs-sub num">' + esc(pr.file || 'bank-slip.pdf') + ' · 312 KB</div></div></div>' +
      '<div class="kv">' + kv(t('ppvColEnt'), esc(entName(e)) + '<div class="fs-sub num">' + iv.ent + '</div>') + kv(t('ppvColInv'), '<span class="num">' + iv.id + '</span> · ' + tier) +
      kv(t('ppvColTr'), esc(trLbl(e, iv))) + kv(t('ppvColAmt'), fmt(iv.amt) + ' LAK', 'num') + kv(t('ppvIssued'), iv.iss || '-', 'num') + kv(t('ppvDue'), iv.due || '-', 'num') +
      kv(t('ppvColBy'), byLbl(pr.by)) + kv(t('ppvColAt'), pr.at, 'num') + kv(t('ppvNote'), esc(pr.note || t('ppvNoNote'))) +
      (pr.st === 'REJECTED' ? kv(t('ppvReasonLbl').replace(/ \(.*\)/, ''), esc(pr.reason || '')) : '') + kv(t('ppvTrail'), trail) + '</div>' +
      (open ? '<div class="field" style="margin-top:14px"><label>' + t('ppvReasonLbl') + '</label><textarea rows="3" data-ppvreason placeholder="' + esc(t('ppvReasonPh')) + '">' + esc(S.ppvReason || '') + '</textarea>' +
        (S.ppvErr ? '<div class="fs-err">' + t('ppvReasonErr') + '</div>' : '') + '</div>' : '') +
      '<div class="acts" style="margin-top:16px">' + foot + '</div></div></div>';
  };

  /* Owner / Maker: a rejected proof = invoice PENDING again + the reason under the pill. window.__rcmsRv.ppRejHint(iv), called next to the status pill of the
     Owner invoice rows (vOwnerDash, screens/owner-capital-detail.js) and the Maker penalties card (vDetail, screens/enterprise-detail.js); was a text insert into those pages until 23/11 stage B6 */
  (window.__rcmsRv = window.__rcmsRv || {}).ppRejHint = function (iv) {
    if (iv.kind !== 'penalty' || iv.status !== 'PENDING' || !iv.pr || iv.pr.st !== 'REJECTED') return '';
    return '<div class="hint" style="margin-top:4px;white-space:normal">' + esc(t('ppvRejHint').replace('{why}', iv.pr.reason || '')) + '</div>';
  };

  var _bind = bind;
  bind = function () {
    _bind.apply(this, arguments);
    var each = function (sel, fn) { document.querySelectorAll(sel).forEach(fn); };
    each('[data-ppvtab]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.ppvTab = b.dataset.ppvtab; render(); }; });
    each('[data-ppvopen]', function (r) { r.onclick = function () { S.ppvReason = ''; S.ppvErr = false; S.ppvRev = null; S.modal = { type: 'ppvreview', id: r.dataset.ppvopen }; render(); }; });
    each('[data-ppvreview]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.modal = { type: 'ppvClaim', id: b.dataset.ppvreview }; render(); }; });
    each('[data-ppvclaimok]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.ppvRev = b.dataset.ppvclaimok; S.modal = { type: 'ppvreview', id: S.ppvRev }; render(); }; });
    each('[data-ppvclaimno]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.modal = { type: 'ppvreview', id: b.dataset.ppvclaimno }; render(); }; });   // Cancel: back to the read-only proof
    each('[data-ppvreason]', function (ta) { ta.oninput = function () { S.ppvReason = ta.value; }; });
    each('[data-ppvdo]', function (b) {
      b.onclick = function (ev) {
        ev.stopPropagation();
        var iv = invOf(S.modal.id); if (!iv || !iv.pr) return;
        var what = b.dataset.ppvdo, nm = who().n, at = now(), pr = iv.pr;
        if (what === 'reject') {
          if (!(S.ppvReason || '').trim()) { S.ppvErr = true; render(); return; }
          pr.st = 'REJECTED'; pr.rejRole = 'checker'; pr.reason = S.ppvReason.trim(); pr.trail.push({ who: role(), act: 'reject', at: at, name: nm, reason: pr.reason });
          iv.status = 'PENDING';
          S.modal = null; S.ppvRev = null; S.ppvReason = ''; S.ppvErr = false; render(); toast(t('ppvReject'), t('ppvRejected'), false); return;
        }
        pr.st = 'APPROVED'; pr.trail.push({ who: 'checker', act: 'approve', at: at, name: nm });
        iv.status = 'PAID'; iv.paidAt = TODAY; iv.channel = 'transfer'; iv.receipt = 'RCP-2026-0' + (600 + S.invs.indexOf(iv));
        S.modal = null; S.ppvRev = null; render(); toast(t('ppvApprove'), t('ppvApproved'), true);
      };
    });
  };
})();

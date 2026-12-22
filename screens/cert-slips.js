/* screens/cert-slips.js - 17/12 DEC-377: capital certificate by payment slip (no QR, no 15-minute download window). Screen states: screens/cert-slips.states.js.
   Owner (Capital Details, button "Request certificate" built by X.ownerCertAct in screens/owner-capital-detail.js; modals in screens/owner-invoices.js):
     Request certificate -> modal "Upload payment slip" (slip + note) -> [Request certificate] = certificate-fee invoice INV-CRT-… (kind certfee, status PROOF_SENT) + slip record iv.cs
     -> waiting for the Checker -> Checker approves -> Request certificate opens the certificate modal (Close / Download) -> Download saves the file and closes the modal;
     one request = one download, the next click starts again with the upload. A rejected slip: the next click opens the upload again with the reason (same invoice).
   Checker: tab "Certificate fee slips" after Penalty proofs in the workspace (S.dashTab 'certslips', screens/checker-dashboard.js), card "Certificate fee slips", chips Pending | Done,
     columns Enterprise | Invoice no. | Amount (LAK) | Uploaded at | Status. Row click = review modal: slip, invoice data, Owner note; pending: reason + Approve / Reject (reason required).
     Approve = invoice PAID + receipt + certificate no. + History row (e.certLog); Reject = invoice back to PENDING, the Owner sees the reason in the upload modal and uploads again.
   My Invoices lists a certificate-fee invoice only once it is PAID (17/12: a pending or rejected slip is not an invoice line for the Owner).
   Record: iv.cs = { st: 'PENDING'|'APPROVED'|'REJECTED', file, note, at, reason, by, name, dl, trail: [{ act: up|approve|reject, at, name, reason }] }; invoice iss / due (+30 days) / tr (latest fully paid tranche) on the certfee invoice; e.certReq = id of the open request (cleared after the download).
   window.__rcmsRv: csCard, csPending, csReqOf, csSubmit, csDownloaded.
   @vars: S, D
   @patches: vModal, bind
*/
(function () {
  'use strict';
  var TODAY = '04/08/2026', TIME = '11:05';
  var X = window.__rcmsRv = window.__rcmsRv || {};
  Object.assign(D.en, {
    csMenu: 'Approve fee', csTitle: 'Approve fee', csEmpty: 'No slips in this list',   // 21/12 DEC-384: was Certificate fee slips
    csType: 'Type', csTyCert: 'Request certificate', csTySub: 'Submission fee', csSubRevTitle: 'Submission fee slip', csReq: 'Request no.', csUpNote: 'Uploader note',
    csSubApproved: 'Fee approved - the request is now in To verify', csSubRejected: 'Slip rejected - the request is returned to the submitter', csReasonPhS: 'Tell the submitter why the slip is rejected',
    csReturn: 'Return', csStReturned: 'Returned', csRetReason: 'Return reason', csRtBy: 'Returned by', csRtAt: 'Returned at', csReasonLblR: 'Reason (required to return)', csReasonPhR: 'Tell the submitter why the slip is returned', csReasonErrR: 'Enter the reason before returning',   // 21/12 DEC-387
    csRevTitle: 'Certificate fee slip', csFile: 'Payment slip', csNote: 'Owner note', csReasonLbl: 'Reason (required to reject)', csReasonPh: 'Tell the Owner why the slip is rejected',
    csReasonErr: 'Enter the reason before rejecting', csApproved: 'Slip approved - the Owner can download the certificate', csRejected: 'Slip rejected - the Owner can upload again',
    csStPending: 'Pending', csStApproved: 'Approved', csStRejected: 'Rejected', csActUp: 'Uploaded slip', csRejReason: 'Reject reason', csApBy: 'Approved by', csApAt: 'Approved at', csRjBy: 'Rejected by', csRjAt: 'Rejected at'
  });
  Object.assign(D.lo, {
    csMenu: 'ອະນຸມັດຄ່າທຳນຽມ', csTitle: 'ອະນຸມັດຄ່າທຳນຽມ', csEmpty: 'ບໍ່ມີສະລິບໃນລາຍການນີ້',
    csType: 'ປະເພດ', csTyCert: 'ຂໍໃບຢັ້ງຢືນ', csTySub: 'ຄ່າທຳນຽມຍື່ນຄຳຮ້ອງ', csSubRevTitle: 'ສະລິບຄ່າທຳນຽມຍື່ນຄຳຮ້ອງ', csReq: 'ເລກຄຳຮ້ອງ', csUpNote: 'ໝາຍເຫດຂອງຜູ້ອັບໂຫຼດ',
    csSubApproved: 'ອະນຸມັດຄ່າທຳນຽມແລ້ວ - ຄຳຮ້ອງເຂົ້າລາຍການລໍຖ້າກວດສອບ', csSubRejected: 'ປະຕິເສດສະລິບແລ້ວ - ຄຳຮ້ອງຖືກສົ່ງກັບໃຫ້ຜູ້ຍື່ນ', csReasonPhS: 'ບອກຜູ້ຍື່ນວ່າເປັນຫຍັງຈຶ່ງປະຕິເສດສະລິບ',
    csReturn: 'ສົ່ງກັບ', csStReturned: 'ສົ່ງກັບແລ້ວ', csRetReason: 'ເຫດຜົນທີ່ສົ່ງກັບ', csRtBy: 'ສົ່ງກັບໂດຍ', csRtAt: 'ສົ່ງກັບເມື່ອ', csReasonLblR: 'ເຫດຜົນ (ຈຳເປັນເມື່ອສົ່ງກັບ)', csReasonPhR: 'ບອກຜູ້ຍື່ນວ່າເປັນຫຍັງຈຶ່ງສົ່ງສະລິບກັບ', csReasonErrR: 'ກະລຸນາໃສ່ເຫດຜົນກ່ອນສົ່ງກັບ',
    csRevTitle: 'ສະລິບຄ່າທຳນຽມໃບຢັ້ງຢືນ', csFile: 'ສະລິບການຊຳລະ', csNote: 'ໝາຍເຫດຂອງເຈົ້າຂອງ', csReasonLbl: 'ເຫດຜົນ (ຈຳເປັນເມື່ອປະຕິເສດ)', csReasonPh: 'ບອກເຈົ້າຂອງວ່າເປັນຫຍັງຈຶ່ງປະຕິເສດສະລິບ',
    csReasonErr: 'ກະລຸນາໃສ່ເຫດຜົນກ່ອນປະຕິເສດ', csApproved: 'ອະນຸມັດສະລິບແລ້ວ - ເຈົ້າຂອງດາວໂຫຼດໃບຢັ້ງຢືນໄດ້', csRejected: 'ປະຕິເສດສະລິບແລ້ວ - ເຈົ້າຂອງອັບໂຫຼດໃໝ່ໄດ້',
    csStPending: 'ລໍຖ້າ', csStApproved: 'ອະນຸມັດແລ້ວ', csStRejected: 'ປະຕິເສດ', csActUp: 'ອັບໂຫຼດສະລິບ', csRejReason: 'ເຫດຜົນທີ່ປະຕິເສດ', csApBy: 'ອະນຸມັດໂດຍ', csApAt: 'ອະນຸມັດເມື່ອ', csRjBy: 'ປະຕິເສດໂດຍ', csRjAt: 'ປະຕິເສດເມື່ອ'
  });

  function invOf(id) { return S.invs.filter(function (x) { return x.id === id; })[0]; }
  function entOf(id) { return S.ents.concat(typeof ownerEnts === 'function' ? ownerEnts() : []).filter(function (x) { return x.id === id; })[0]; }
  function entName(e) { return e ? (lang === 'lo' ? e.name : (e.nameEn || e.name)) : '-'; }
  function certNo(e) { var ci = e && X.tr && X.ownerCertInfo ? X.ownerCertInfo(e, X.tr.calc(e), true) : null; return ci ? ci.no : ''; }
  function addDays(dmy, n) { var p = dmy.split('/'), d = new Date(Date.UTC(+p[2], +p[1] - 1, +p[0] + n)); return ('0' + d.getUTCDate()).slice(-2) + '/' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '/' + d.getUTCFullYear(); }
  // 17/12: tranche shown for the fee = the latest fully paid tranche (the one the certificate covers up to)
  function lastFullTr(e) {   // no fully paid tranche in a demo seed -> the first tranche
    var all = e && X.tr ? X.tr.calc(e) : [], rows = all.filter(function (r) { return r.paid >= r.cap; });
    return rows.length ? rows[rows.length - 1].id : all.length ? all[0].id : '';
  }
  function trLbl(e, iv) { return window.__rcmsPw && window.__rcmsPw.trLbl ? window.__rcmsPw.trLbl(e, iv).replace(/ · /g, ' - ') : '-'; }   // 'Tranche 1 - Registered capital' (no middle dot)
  // invoice data of a new fee invoice: issued = upload day, due = +30 days (as the real screen)
  function feeDates(iv, day) { iv.iss = day; iv.due = addDays(day, 30); }
  function newInvId() {
    var n = 0; S.invs.forEach(function (x) { var m = /^INV-CRT-2026-(\d+)$/.exec(x.id); if (m) n = Math.max(n, Number(m[1])); });
    return 'INV-CRT-2026-' + ('000' + (n + 1)).slice(-4);
  }

  /* Owner side: the open request of an enterprise (or null) */
  X.csReqOf = function (e) { var iv = e && e.certReq ? invOf(e.certReq) : null; return iv && iv.cs ? iv : null; };
  X.csSubmit = function (e, file, note) {   // Request certificate in the upload modal: new invoice, or the rejected one again
    var iv = X.csReqOf(e), at = TODAY + ' ' + TIME;
    if (!iv || iv.cs.st !== 'REJECTED') {
      iv = { id: newInvId(), ent: e.id, kind: 'certfee', title: { en: 'Capital certificate fee', lo: 'ຄ່າທຳນຽມໃບຢັ້ງຢືນທຶນ' }, amt: X.CERT_FEE, tr: lastFullTr(e) };
      feeDates(iv, TODAY); S.invs.push(iv);
    }
    iv.status = 'PROOF_SENT'; iv.proofAt = TODAY;
    var trail = iv.cs && iv.cs.trail ? iv.cs.trail : [];   // a re-upload after a reject keeps the earlier lines
    trail.push({ act: 'up', at: at, name: who().n });
    iv.cs = { st: 'PENDING', by: S.role === 'maker' ? 'maker' : 'owner', name: who().n, file: file, note: note || '', at: at, reason: '', trail: trail };
    e.certReq = iv.id;
    return iv;
  };
  X.csDownloaded = function (e) { var iv = X.csReqOf(e); if (iv) iv.cs.dl = true; e.certReq = null; };   // one request = one download

  /* lazy seed (first Checker render of a session): ELN-2025-1016 pending, ELN-2025-1011 approved earlier, ELN-2025-1001 rejected (17/12) */
  function seed() {
    if (S.csSeeded) return;
    S.csSeeded = true;
    var put = function (eid, st, file, note, at, id, up, ck) {
      var e = entOf(eid); if (!e || S.invs.some(function (x) { return x.id === id; })) return;
      var why = st === 'REJECTED' ? 'The slip amount does not match the certificate fee (100,000 LAK).' : '';
      var trail = [{ act: 'up', at: at, name: up }].concat(st === 'APPROVED' ? [{ act: 'approve', at: at.slice(0, 10) + ' 16:30', name: ck }] : st === 'REJECTED' ? [{ act: 'reject', at: at.slice(0, 10) + ' 15:20', name: ck, reason: why }] : []);
      var iv = { id: id, ent: eid, kind: 'certfee', title: { en: 'Capital certificate fee', lo: 'ຄ່າທຳນຽມໃບຢັ້ງຢືນທຶນ' }, amt: X.CERT_FEE, tr: lastFullTr(e),
        status: st === 'APPROVED' ? 'PAID' : st === 'REJECTED' ? 'PENDING' : 'PROOF_SENT', proofAt: at.slice(0, 10), cs: { st: st, by: 'owner', name: up, file: file, note: note, at: at, reason: why, dl: st === 'APPROVED', trail: trail } };
      feeDates(iv, at.slice(0, 10));
      if (st === 'APPROVED') { iv.paidAt = at.slice(0, 10); iv.receipt = 'RCP-' + id.slice(4); iv.channel = 'transfer'; iv.certNo = certNo(e); }
      else e.certReq = id;   // pending or rejected: the open request of that enterprise
      S.invs.push(iv);
    };
    put('ELN-2025-1016', 'PENDING', 'certificate-fee-slip.pdf', 'Transferred from BCEL One', '04/08/2026 09:40', 'INV-CRT-2026-0101', '990000000016');
    put('ELN-2025-1011', 'APPROVED', 'slip-apb.jpg', '', '02/08/2026 14:12', 'INV-CRT-2026-0100', '990000000011', 'FE0000004');
    /* 21/12 DEC-384: a capital payment request sent with a submission fee slip, held in Approve fee (stage feewait) until the slip is approved */
    var base = S.tasks.filter(function (x) { return x.stage === 'checker' && x.ent; })[0];
    if (base && !S.tasks.some(function (x) { return x.ref === 'CAP-202608-000990'; })) {
      var tk = {}; Object.keys(base).forEach(function (k) { tk[k] = k === 'ent' ? base.ent : JSON.parse(JSON.stringify(base[k] === undefined ? null : base[k])); });
      tk.ref = 'CAP-202608-000990'; tk.stage = 'feewait'; tk.sbfNext = 'checker'; tk.sbfInv = 'INV-SUB-2026-0090'; tk.at = '10:20';
      S.tasks.push(tk);
      var se = tk.ent, sat = '04/08/2026 10:20', sby = '990000000002';
      if (!tk.tr) tk.tr = 1;   // the request's tranche (shown in Approve fee)
      S.invs.push({ id: 'INV-SUB-2026-0090', ent: se.id, kind: 'sysfee', title: { en: 'Submission fee', lo: 'ຄ່າທຳນຽມຍື່ນຄຳຮ້ອງ' }, amt: (X.subFee && X.subFee()) || 50000, iss: '04/08/2026', due: '04/08/2026',
        status: 'PROOF_SENT', proofAt: '04/08/2026', proofFile: 'submission-fee-slip.jpg', tr: tk.tr, task: tk.ref,
        cs: { st: 'PENDING', by: 'owner', name: sby, file: 'submission-fee-slip.jpg', note: '', at: sat, reason: '', trail: [{ act: 'up', at: sat, name: sby }] } });
    }
    put('ELN-2025-1001', 'REJECTED', 'slip-bcel.png', 'Paid at the BCEL counter', '03/08/2026 10:05', 'INV-CRT-2026-0099', '990000001001', 'FE0000004');
  }
  function rows() { seed(); return S.invs.filter(function (iv) { return (iv.kind === 'certfee' || iv.kind === 'sysfee') && iv.cs; }); }   // 21/12 DEC-384: + submission fee slips
  function isSub(iv) { return iv.kind === 'sysfee'; }
  function tyPill(iv) { return '<span class="pill ' + (isSub(iv) ? 'p-proof' : 'p-idle') + '">' + t(isSub(iv) ? 'csTySub' : 'csTyCert') + '</span>'; }
  function taskOf(iv) { return iv.task ? S.tasks.filter(function (x) { return x.ref === iv.task; })[0] : null; }
  function isPending(iv) { return iv.cs.st === 'PENDING'; }
  function stPill(iv) {
    var m = { PENDING: ['p-warn', 'csStPending'], APPROVED: ['p-ok', 'csStApproved'], REJECTED: ['p-bad', 'csStRejected'] }[iv.cs.st] || ['p-idle', 'csStPending'];   // 21/12 DEC-387: a submission fee slip is Returned, not Rejected
    return '<span class="pill ' + m[0] + '">' + t(m[1]) + '</span>';
  }
  X.csPending = function () { return rows().filter(isPending).length; };

  /* Checker card: same look as Penalty proofs (fs-* table, Pending / Done chips, shared pager) */
  X.csCard = function () {
    var tab = S.csTab === 'done' ? 'done' : 'pending';
    var all = rows().slice().reverse(), np = all.filter(isPending), nd = all.filter(function (x) { return !isPending(x); });
    var list = tab === 'pending' ? np : nd;
    var chip = function (k, lbl, n) { return '<button type="button" class="fs-chip' + (tab === k ? ' on' : '') + '" data-cstab="' + k + '">' + t(lbl) + ' <span>' + n + '</span></button>'; };
    var pg = paginate('cs' + tab, list, tab);
    var body = list.length ? '<table><thead><tr><th style="padding-left:16px">' + t('ppvColEnt') + '</th><th>' + t('csType') + '</th><th>' + t('ppvColInv') + '</th><th class="r">' + t('ppvColAmt') + '</th><th>' + t('ppvColAt') +
      '</th><th style="padding-right:16px">' + t('cStatus') + '</th></tr></thead><tbody>' +
      pg.items.map(function (iv) {
        var e = entOf(iv.ent);
        return '<tr class="fs-row" data-csopen="' + iv.id + '"><td style="padding-left:16px"><b>' + esc(entName(e)) + '</b><div class="fs-sub num">' + iv.ent + '</div></td><td>' + tyPill(iv) + '</td><td class="num">' + iv.id +
          '</td><td class="r num">' + fmt(iv.amt) + '</td><td class="num">' + iv.cs.at + '</td><td style="padding-right:16px">' + stPill(iv) + '</td></tr>';
      }).join('') + '</tbody></table>' + pg.bar : '<div class="empty">' + t('csEmpty') + '</div>';
    return '<div class="card"><div class="h"><h3>' + t('csTitle') + '</h3></div><div class="c" style="padding:12px 0 0"><div class="fs-chips">' +
      chip('pending', 'ppvPending', np.length) + chip('done', 'ppvDone', nd.length) + '</div>' + body + '</div></div>';
  };

  /* 17/12: rejected slip alert in the Owner upload modal = the team's red banner (rv-banner, as the rejected-request banner): head, Reason line, next step */
  X.csRejBox = function (iv) {
    var cs = iv.cs, last = (cs.trail || []).filter(function (x) { return x.act === 'reject'; }).pop() || {};
    return '<div class="rv-banner cs-rej" role="alert"><span class="ni">' + luSvg('triangleAlert') + '</span><div class="nt"><b class="rv-bh1">' +
      t('ocRejHead').replace('{inv}', '<span class="num">' + esc(iv.id) + '</span>').replace('{date}', '<span class="num">' + esc(last.at || cs.at) + '</span>') + '</b>' +
      '<div class="rv-bsub"><b>' + t('rvReason') + '</b>' + esc(cs.reason || '') + '</div><div class="rv-bsub">' + t('ocRejNext') + '</div></div></div>';
  };
  function decided(cs, sub) {   // the Checker decision of the slip: two rows, none while pending
    var d = (cs.trail || []).filter(function (x) { return x.act === 'approve' || x.act === 'reject'; }).pop();
    if (!d) return '';
    var ap = d.act === 'approve', row = function (k, v) { return '<div><span class="k">' + t(k) + '</span><span class="v num">' + esc(v || '-') + '</span></div>'; };
    return row(ap ? 'csApBy' : 'csRjBy', d.name) + row(ap ? 'csApAt' : 'csRjAt', d.at);   // 21/12 14:11 DEC-388: Reject again for a submission fee too
  }
  var _vModal = vModal;
  vModal = function () {
    var m = S.modal;
    if (!m || m.type !== 'csreview') return _vModal.apply(this, arguments);
    var iv = invOf(m.id); if (!iv || !iv.cs) return '';
    var e = entOf(iv.ent), cs = iv.cs, open = isPending(iv) && !S.ro;
    var kv = function (k, v, cls) { return '<div><span class="k">' + k + '</span><span class="v' + (cls ? ' ' + cls : '') + '">' + v + '</span></div>'; };
    var foot = open
      ? '<button class="btn" data-csdo="approve">' + t('ppvApprove') + '</button><button class="btn danger" data-csdo="reject">' + t('ppvReject') + '</button><button class="btn ghost" data-close>' + t('ppvClose') + '</button>'
      : '<button class="btn ghost" data-close>' + t('ppvClose') + '</button>';
    return '<div class="veil" id="veil"><div class="modal fs-modal"><h3>' + t(isSub(iv) ? 'csSubRevTitle' : 'csRevTitle') + ' <span class="num">' + iv.id + '</span> ' + stPill(iv) + '</h3>' +
      '<div class="fs-slip" data-slipopen="' + esc(cs.file || 'payment-slip.pdf') + '" role="button" title="' + esc(t('fileTipOpen')) + '" style="cursor:pointer"><span class="fs-ico">' + luSvg('receipt') + '</span><div><b>' + t('csFile') + '</b><div class="fs-sub num">' + esc(cs.file || 'payment-slip.pdf') + ' · 284 KB</div></div></div>' +
      // 17/12: rows as the real review screen: Enterprise, Invoice no., Tranche, Amount, Issued, Due, Uploaded by, Uploaded at, Uploader note, History
      /* 22/12 DEC-399: one row set for both fee types; no Type row (the title says it); Enterprise first; Request no. '-' for a certificate fee (an invoice, not a workflow request), Uploader note '-' for a submission fee (no note) */
      '<div class="kv">' + kv(t('ppvColEnt'), esc(entName(e)) + '<div class="fs-sub num">' + iv.ent + '</div>') + kv(t('csReq'), esc(isSub(iv) && iv.task ? iv.task : '-'), 'num') + kv(t('ppvColInv'), iv.id, 'num') + kv(t('ppvColTr'), esc(trLbl(e, iv))) +
      kv(t('ppvColAmt'), fmt(iv.amt) + ' LAK', 'num') + kv(t('ppvIssued'), iv.iss || '-', 'num') + kv(t('ppvDue'), '-', 'num') +   // 17/12: a certificate fee has no deadline
     
      kv(t('ppvColBy'), esc(cs.name || t('ppvOwner')), 'num') + kv(t('ppvColAt'), cs.at, 'num') + kv(t('ppvNote'), esc(cs.note || '-')) + (cs.st === 'REJECTED' ? kv(t('csRejReason'), esc(cs.reason || '')) : '') +   // 17/12: Reject reason row
      
      decided(cs, isSub(iv)) + '</div>' +   // 17/12: Approved by / Approved at (or Rejected by / Rejected at) instead of the History row
      (open ? '<div class="field" style="margin-top:14px"><label>' + t('csReasonLbl') + '</label><textarea rows="3" data-csreason placeholder="' + esc(t(isSub(iv) ? 'csReasonPhS' : 'csReasonPh')) + '">' + esc(S.csReason || '') + '</textarea>' +
        (S.csErr ? '<div class="fs-err">' + t('csReasonErr') + '</div>' : '') + '</div>' : '') +
      '<div class="acts" style="margin-top:16px">' + foot + '</div></div></div>';
  };

  var _bind = bind;
  bind = function () {
    _bind.apply(this, arguments);
    var each = function (sel, fn) { document.querySelectorAll(sel).forEach(fn); };
    each('[data-cstab]', function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.csTab = b.dataset.cstab; render(); }; });
    each('[data-csopen]', function (r) { r.onclick = function () { S.csReason = ''; S.csErr = false; S.modal = { type: 'csreview', id: r.dataset.csopen }; render(); }; });
    each('[data-csreason]', function (ta) { ta.oninput = function () { S.csReason = ta.value; }; });
    each('[data-csdo]', function (b) {
      b.onclick = function (ev) {
        ev.stopPropagation();
        var iv = invOf(S.modal.id); if (!iv || !iv.cs) return;
        var e = entOf(iv.ent);
        if (b.dataset.csdo === 'reject') {
          if (!(S.csReason || '').trim()) { S.csErr = true; render(); return; }
          iv.cs.st = 'REJECTED'; iv.cs.reason = S.csReason.trim(); iv.cs.by2 = who().n; iv.status = 'PENDING';
          (iv.cs.trail = iv.cs.trail || []).push({ act: 'reject', at: TODAY + ' ' + TIME, name: who().n, reason: iv.cs.reason });
          if (isSub(iv) && window.__rcmsRv.sbfRetReq) window.__rcmsRv.sbfRetReq(iv, taskOf(iv));   // 21/12 DEC-388: the held request is returned to the submitter (edit all, resubmit, the fee slip again last)
          if (false) { var rt = taskOf(iv); if (rt) (rt.trail = rt.trail || []).push({ who: who().n, act: { en: 'Submission fee slip rejected', lo: 'ປະຕິເສດສະລິບຄ່າທຳນຽມຍື່ນຄຳຮ້ອງ' }, at: TODAY + ' ' + TIME }); }   // 21/12 DEC-384: the request stays held (open question: how the submitter re-uploads)
          S.modal = null; S.csReason = ''; S.csErr = false; render(); toast(t('ppvReject'), t(isSub(iv) ? 'csSubRejected' : 'csRejected'), false); return;
        }
        (iv.cs.trail = iv.cs.trail || []).push({ act: 'approve', at: TODAY + ' ' + TIME, name: who().n });
        iv.cs.st = 'APPROVED'; iv.cs.by2 = who().n; iv.status = 'PAID'; iv.paidAt = TODAY; iv.channel = 'transfer'; iv.receipt = 'RCP-' + iv.id.slice(4);
        if (isSub(iv)) {   // 21/12 DEC-384: submission fee approved = the held request moves on (To verify, or the valuer first for a valued asset)
          var tk = taskOf(iv);
          if (tk && tk.stage === 'feewait') { tk.stage = tk.sbfNext || 'checker'; (tk.trail = tk.trail || []).push({ who: who().n, act: { en: 'Submission fee approved', lo: 'ອະນຸມັດຄ່າທຳນຽມຍື່ນຄຳຮ້ອງ' }, at: TODAY + ' ' + TIME }); }
          S.modal = null; render(); toast(t('ppvApprove'), t('csSubApproved'), true); return;
        }
        iv.certNo = certNo(e);
        if (e) (e.certLog = e.certLog || []).push({ d: TODAY, u: e.name, inv: iv.id, no: iv.certNo, amt: iv.amt });   // DEC-329 History row, now when the fee is approved
        S.modal = null; render(); toast(t('ppvApprove'), t('csApproved'), true);
      };
    });
  };
})();

/* shared/req-audit.js - per-request History (audit log) card (DEC-299, 25/11). Serves request-view (vTxDetail: Owner, Maker, viewer) and task-review (vTask: Checker, Approver, viewer).
   X.auditOf(e, req)  -> log entries, oldest first: { act, by, at, desc, note, old, new }   (old / new = snapshots, see snap())
   X.auditDiff(o, n)  -> the changes between two snapshots, grouped Cash / Asset / Labour / Other (computed here, never hard-coded)
   X.histCard(e, req) -> the collapsible card HTML (default collapsed); S.rqHistOpen[ref] = card open, S.rqHistRow[ref|i] = row expanded.
   req = { ref, pays, by, at, counter (Maker walk-in), st (row.st), stage (task stage), tk, h (hist row) }.
   Entries: a hand-written story for ONE request of ELN-2025-1010 (S.rqStory === its ref, set by the owner-tx-history / checker-task-history states), otherwise derived from
   the pays, the task trail and the enterprise hist rows of that ref.
   @vars: D, S
   @patches: bind
*/
  if (typeof LU !== 'undefined' && !LU.history) LU.history = '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>';   // lucide history (header icon)
(function () {
  'use strict';
  var X = window.__rcmsRv = window.__rcmsRv || {};

  Object.assign(D.en, {
    raTitle: 'History', raEntries: 'entries', raEntry: 'entry', raEmpty: 'No history yet',
    raCAct: 'Action', raCDesc: 'Description', raCBy: 'Updated by', raCAt: 'Updated date',
    raSubmitOwner: 'Owner submit', raSubmitMaker: 'Maker submit', raResubOwner: 'Owner edit and resubmit', raResubMaker: 'Maker edit and resubmit',
    raAssign: 'Assign appraisal company', raApprRes: 'Appraisal result', raCkApprove: 'Checker approve', raCkReturn: 'Checker return', raCkReject: 'Checker reject',
    raApApprove: 'Approver approve', raApReturn: 'Approver return', raApReject: 'Approver confirm reject',
    raDSubmit: 'Capital payment request submitted', raDResub: 'Request corrected and sent again', raDAssign: 'Asset items sent to the appraisal company',
    raDAppr: 'Appraisal company confirmed the value of the asset items', raDAssign1: 'Asset item sent to the appraisal company', raDAppr1: 'Appraisal company confirmed the value of the asset item', raDCkApprove: 'Verified and sent to the Approver', raDApApprove: 'Request approved, capital recorded',
    raDCkReturn: 'Request sent back for correction', raDReject: 'Request rejected',
    raNoDiff: 'No item changes in this action', raReqStatus: 'Request status',
    raFAmt: 'Amount', raFAppr: 'Appraised value', raFApproved: 'Approved amount', raFStatus: 'Status',
    raBAdded: 'Added', raBRemoved: 'Removed', raBChanged: 'Changed', raBSubmitted: 'Submitted', raAddW: 'Add', raRmW: 'Remove', raSystem: 'System', raMore: 'Show more ({n})', raLess: 'Show less',
    raLA_FULL_PAYMENT: 'Full Capital Payment Submitted', raLA_RESUBMIT_WORKFLOW_CAPITAL: 'Resubmitted after revision', raLA_CHECKER_RETURN: 'Returned for revision by Checker', raLA_CHECKER_APPROVE: 'Approved by the Checker',
    raLS_SUBMITTED: 'Submitted', raLS_RETURNED: 'Returned', raLS_VERIFIED: 'Verified'
  });
  Object.assign(D.lo, {
    raTitle: 'ປະຫວັດ', raEntries: 'ລາຍການ', raEntry: 'ລາຍການ', raEmpty: 'ຍັງບໍ່ມີປະຫວັດ',
    raCAct: 'ການດຳເນີນການ', raCDesc: 'ລາຍລະອຽດ', raCBy: 'ອັບເດດໂດຍ', raCAt: 'ວັນທີອັບເດດ',
    raSubmitOwner: 'ເຈົ້າຂອງຍື່ນຄຳຂໍ', raSubmitMaker: 'Maker ຍື່ນຄຳຂໍ', raResubOwner: 'ເຈົ້າຂອງແກ້ໄຂ ແລະ ຍື່ນໃໝ່', raResubMaker: 'Maker ແກ້ໄຂ ແລະ ຍື່ນໃໝ່',
    raAssign: 'ມອບໝາຍບໍລິສັດປະເມີນ', raApprRes: 'ຜົນການປະເມີນ', raCkApprove: 'Checker ອະນຸມັດ', raCkReturn: 'Checker ສົ່ງກັບ', raCkReject: 'Checker ປະຕິເສດ',
    raApApprove: 'Approver ອະນຸມັດ', raApReturn: 'Approver ສົ່ງກັບ', raApReject: 'Approver ຢືນຢັນປະຕິເສດ',
    raDSubmit: 'ຍື່ນຄຳຂໍແຈ້ງຊຳລະທຶນ', raDResub: 'ແກ້ໄຂຄຳຂໍ ແລະ ສົ່ງໃໝ່', raDAssign: 'ສົ່ງລາຍການຊັບສິນໃຫ້ບໍລິສັດປະເມີນ',
    raDAppr: 'ບໍລິສັດປະເມີນຢືນຢັນມູນຄ່າຂອງຊັບສິນແລ້ວ', raDAssign1: 'ສົ່ງຊັບສິນໃຫ້ບໍລິສັດປະເມີນ', raDAppr1: 'ບໍລິສັດປະເມີນຢືນຢັນມູນຄ່າຂອງຊັບສິນແລ້ວ', raDCkApprove: 'ກວດສອບແລ້ວ ສົ່ງຕໍ່ຜູ້ອະນຸມັດ', raDApApprove: 'ອະນຸມັດຄຳຂໍ ບັນທຶກທຶນແລ້ວ',
    raDCkReturn: 'ສົ່ງຄຳຂໍກັບໃຫ້ແກ້ໄຂ', raDReject: 'ປະຕິເສດຄຳຂໍ',
    raNoDiff: 'ບໍ່ມີການປ່ຽນແປງລາຍການໃນການດຳເນີນການນີ້', raReqStatus: 'ສະຖານະຄຳຂໍ',
    raFAmt: 'ຈຳນວນເງິນ', raFAppr: 'ມູນຄ່າປະເມີນ', raFApproved: 'ຈຳນວນທີ່ອະນຸມັດ', raFStatus: 'ສະຖານະ',
    raBAdded: 'ເພີ່ມ', raBRemoved: 'ລຶບ', raBChanged: 'ປ່ຽນແປງ', raBSubmitted: 'ຍື່ນແລ້ວ', raAddW: 'ເພີ່ມ', raRmW: 'ລຶບ', raSystem: 'ລະບົບ', raMore: 'ເບິ່ງເພີ່ມເຕີມ ({n})', raLess: 'ຫຍໍ້ລົງ',
    raLA_FULL_PAYMENT: 'ຍື່ນຊຳລະທຶນທັງໝົດ 100%', raLA_RESUBMIT_WORKFLOW_CAPITAL: 'ຍື່ນຄືນໃໝ່ຫຼັງແກ້ໄຂ', raLA_CHECKER_RETURN: 'ສົ່ງກັບໃຫ້ແກ້ໄຂໂດຍ Checker', raLA_CHECKER_APPROVE: 'ກວດສອບໂດຍ Checker',
    raLS_SUBMITTED: 'ຍື່ນແລ້ວ', raLS_RETURNED: 'ສົ່ງກັບແກ້ໄຂ', raLS_VERIFIED: 'ກວດສອບແລ້ວ'
  });

  var GROUPS = ['cash', 'asset', 'labour', 'other'];
  var FIELDS = [['amt', 'raFAmt'], ['appraised', 'raFAppr'], ['status', 'raFStatus']];
  var ACT = { submitOwner: 'raSubmitOwner', submitMaker: 'raSubmitMaker', resubOwner: 'raResubOwner', resubMaker: 'raResubMaker', assign: 'raAssign', apprRes: 'raApprRes',
    ckApprove: 'raCkApprove', ckReturn: 'raCkReturn', ckReject: 'raCkReject', apApprove: 'raApApprove', apReturn: 'raApReturn', apReject: 'raApReject' };
  var ACT_PILL = { submitOwner: 'p-pend', submitMaker: 'p-pend', resubOwner: 'p-pend', resubMaker: 'p-pend', assign: 'p-appr', apprRes: 'p-appr', ckApprove: 'p-rev', ckReturn: 'p-warn', ckReject: 'p-bad', apApprove: 'p-ok', apReturn: 'p-warn', apReject: 'p-bad' };
  // 04/12: Activity = activity.name and Status = status.name of the backend log (sample log 04/12). Codes not seen in a real log yet keep the mockup's own wording.
  var LOG = { submitOwner: ['FULL_PAYMENT', 'SUBMITTED'], submitMaker: ['FULL_PAYMENT', 'SUBMITTED'], resubOwner: ['RESUBMIT_WORKFLOW_CAPITAL', 'SUBMITTED'], resubMaker: ['RESUBMIT_WORKFLOW_CAPITAL', 'SUBMITTED'],
    ckReturn: ['CHECKER_RETURN', 'RETURNED'], ckApprove: ['CHECKER_APPROVE', 'VERIFIED'] };
  var LS_PILL = { SUBMITTED: 'p-pend', RETURNED: 'p-warn', VERIFIED: 'p-appr' };
  function logAct(en) { var l = /^submit/.test(en.act) && !en.full ? null : LOG[en.act];   // FULL_PAYMENT only for Pay once 100%; split / custom submit codes not seen in a log yet
    return l ? t('raLA_' + l[0]) : (typeof en.desc === 'string' ? en.desc : L(en.desc)) || t(ACT[en.act]); }
  function logSt(en) { var l = /^submit/.test(en.act) && !en.full ? ['', 'SUBMITTED'] : LOG[en.act]; return l ? [t('raLS_' + l[1]), LS_PILL[l[1]]] : [statusLbl(en.nw && en.nw.status), ACT_PILL[en.act]]; }   // not seen yet: the request status after the action
  function keyOf(it) { return it.type === 'asset' && it.cat === 'other' ? 'other' : it.type; }
  function grpLbl(g) { return g === 'other' ? t('otherType') : ptLabel(g); }
  function statusLbl(c) { return c ? t('rvLbl' + c) : '-'; }
  function num(v) { return v == null || v === '' ? null : Number(v) || 0; }

  /* snapshot of the request items: { status, items: [{ id, type, cat, amt, appraised, approved, status }] }; opts adjust per entry
     (pays = the final items; ids are item.rqId or 'p' + index, stable across entries of one log) */
  function snap(pays, status, o) {
    o = o || {};
    return { status: status, items: (pays || []).map(function (p, i) {
      if (o.skip && o.skip(p, i)) return null;
      var decl = num(X.declOf ? X.declOf(p) : payDecl(p)), apr = o.appr && p.type === 'asset' && p.appraised != null ? Number(p.appraised) || 0 : null;
      var counted = o.approved ? payAmt(p) : null;
      var amt = o.amt ? o.amt(p, i, decl) : decl;
      return { id: p.rqId || ('p' + i), type: p.type, cat: p.type === 'asset' ? p.cat : null, amt: amt, appraised: apr, approved: counted, status: (o.itemStatus && (p.type === 'asset' || /^(APPROVED|COMPLETED)$/.test(o.itemStatus))) ? o.itemStatus : 'PENDING' };
    }).filter(Boolean) };
  }
  function payDecl(p) {   // declared amount of an item (cash amount / labour value / asset price)
    if (p.type === 'cash') return numOf(p.amt);
    if (p.type === 'labour') return numOf((p.lb || {}).value);
    return numOf((p.vals || {})[ASSET_PRICE_KEY[p.cat]]);
  }

  /* ---------- diff of two snapshots (items matched by id, never by index) ---------- */
  X.auditDiff = function (o, n) {
    var out = { status: null, groups: [] };
    if (n && (!o || o.status !== n.status) && n.status) out.status = { old: o ? o.status : null, nw: n.status };
    var oi = {}, ni = {}, ids = [];
    ((o && o.items) || []).forEach(function (it) { oi[it.id] = it; if (ids.indexOf(it.id) < 0) ids.push(it.id); });
    ((n && n.items) || []).forEach(function (it) { ni[it.id] = it; if (ids.indexOf(it.id) < 0) ids.push(it.id); });
    var label = function (it) {   // "Cash #2" (number in its group inside its own snapshot) / the asset category name
      var g = keyOf(it), list = ((ni[it.id] ? n : o).items).filter(function (x) { return keyOf(x) === g; }), k = list.indexOf(it) + 1;
      return (g === 'asset' ? t(it.cat + 'Type') : grpLbl(g)) + ' #' + k;   // 04/12: always numbered, so an item keeps one name on every row (Land #1)
    };
    GROUPS.forEach(function (g) {
      var lines = [];
      ids.forEach(function (id) {
        var a = oi[id], b = ni[id], it = b || a;
        if (keyOf(it) !== g) return;
        var kind = !o ? 'submitted' : !a ? 'added' : !b ? 'removed' : 'changed', fl = [];
        FIELDS.forEach(function (f) {
          var ov = a ? a[f[0]] : null, nv = b ? b[f[0]] : null;
          if (f[0] === 'status' && kind !== 'changed') return;   // a new / removed / first-submitted item: its status is the request status, not worth a line
          if (kind === 'changed' ? ov !== nv : (kind === 'removed' ? ov != null : nv != null)) fl.push({ f: f[1], k: f[0], ov: ov, nv: nv });
        });
        if (kind === 'changed' && !fl.length) return;
        lines.push({ item: label(it), kind: kind, fields: fl });
      });
      if (lines.length) out.groups.push({ g: g, lines: lines });
    });
    return out;
  };

  /* ---------- entries ---------- */
  function when(req, add) { var m = /^(\d\d\/\d\d\/\d{4})(?: (\d\d:\d\d))?/.exec(req.at || ''); return m ? m[1] + ' ' + ((add != null ? add : m[2]) || '09:00') : (req.at || '') + ' ' + (add || '09:00'); }
  function hasFirm(pays) { return (pays || []).some(function (p) { return p.type === 'asset' && X.firmType(p) !== 'moic'; }); }
  function hasAppr(pays) { return (pays || []).some(function (p) { return p.type === 'asset' && p.appraised != null; }); }

  // the hand-written story of one E1010 request: Owner submit -> Checker return -> Owner edit + resubmit -> assign appraisal -> appraisal result -> Checker approve -> Approver approve.
  // Built from the request's final items (>= 2 cash items + 1 asset): the first submit had cash A - 20M, no 2nd cash, and an extra vehicle (50M) that the resubmit removed.
  function storyOf(req, cut) {
    var pays = req.pays, cash = pays.filter(function (p) { return p.type === 'cash'; }), A = cash[0], B = cash.length > 1 ? cash[cash.length - 1] : null;
    var car = { id: 'p-car', type: 'asset', cat: 'car', amt: 50000000, appraised: null, approved: null, status: 'PENDING' };
    var first = snap(pays, 'PENDING', { skip: function (p) { return p === B; }, amt: function (p, i, d) { return p === A ? d - 20000000 : d; } });
    first.items.push(car);
    var resub = snap(pays, 'PENDING'), asg = snap(pays, 'APPRAISAL_PENDING', { itemStatus: 'APPRAISAL_PENDING' }), res = snap(pays, 'APPRAISAL_COMPLETED', { appr: true, itemStatus: 'APPRAISAL_COMPLETED' });
    var ck = snap(pays, 'APPROVED', { appr: true, approved: true, itemStatus: 'APPROVED' }), ap = snap(pays, 'COMPLETED', { appr: true, approved: true, itemStatus: 'COMPLETED' });
    var ret = { items: first.items, status: 'RETURNED' }, m = req.counter, firm = (pays.filter(function (p) { return p.type === 'asset' && p.firmName; })[0] || {}).firmName || 'Mekong Appraisal';
    var all = [
      { act: m ? 'submitMaker' : 'submitOwner', by: req.by, at: '01/08/2026 09:10', desc: t('raDSubmit'), old: null, nw: first },
      { act: 'ckReturn', by: 'ນ. ສີວິໄລ (Checker)', at: '01/08/2026 14:20', desc: t('raDCkReturn'), note: 'Vehicle registration copy is unreadable; cash amount does not match the bank slip', old: first, nw: ret },
      { act: m ? 'resubMaker' : 'resubOwner', by: req.by, at: '02/08/2026 10:05', desc: t('raDResub'), old: ret, nw: resub },
      { act: 'assign', by: t('raSystem'), at: '02/08/2026 10:06', desc: t('raDAssign1'), old: resub, nw: asg },
      { act: 'apprRes', by: firm, at: '03/08/2026 16:40', desc: t('raDAppr1'), old: asg, nw: res },
      { act: 'ckApprove', by: 'ນ. ສີວິໄລ (Checker)', at: '04/08/2026 10:04', desc: t('raDCkApprove'), note: 'Appraised value matches the declared value', old: res, nw: ck },
      { act: 'apApprove', by: 'ທ. ບຸນມີ (Approver)', at: '04/08/2026 11:30', desc: t('raDApApprove'), old: ck, nw: ap }];
    return all.slice(0, cut);
  }

  X.auditOf = function (e, req) {
    var pays = req.pays || [], tk = req.tk || null, K = X.seedKit || {};
    if (S.rqStory && S.rqStory === req.ref && e && e.id === 'ELN-2025-1010') {
      var stage = tk ? tk.stage : (req.st === 'complete' ? 'done' : 'approve');
      return storyOf(req, stage === 'done' ? 7 : stage === 'approve' ? 6 : 5);
    }
    var maker = !!req.counter || !!(tk && tk.trail && tk.trail[0] && /\(Maker\)/.test(tk.trail[0].who || '')), out = [];
    var firm = hasFirm(pays), subSt = firm ? 'PENDING' : 'PENDING', prev = snap(pays, subSt);
    out.push({ act: maker ? 'submitMaker' : 'submitOwner', by: req.by, at: when(req), desc: t('raDSubmit'), old: null, nw: prev });
    if (firm) {   // 04/12: one row per asset - each asset is its own appraisal job (own firm, own timing)
      var step = function (base, id, set, reqSt) {
        return { status: reqSt, items: base.items.map(function (it) { return it.id === id ? Object.assign({}, it, set) : it; }) };
      };
      var full = snap(pays, 'APPRAISAL_COMPLETED', { appr: true, itemStatus: 'APPRAISAL_COMPLETED' });
      var assets = [];
      pays.forEach(function (p, i) { if (p.type === 'asset') assets.push({ p: p, id: p.rqId || ('p' + i) }); });
      assets.forEach(function (x) {
        var n = step(prev, x.id, { status: 'APPRAISAL_PENDING' }, 'APPRAISAL_PENDING');
        out.push({ act: 'assign', by: t('raSystem'), at: when(req), desc: t('raDAssign1')   /* sent by the system right at submit */, old: prev, nw: n }); prev = n;
      });
      var done = assets.filter(function (x) { return x.p.appraised != null; });
      done.forEach(function (x, k) {
        var fi = full.items.filter(function (it) { return it.id === x.id; })[0] || {};
        var n = step(prev, x.id, { status: 'APPRAISAL_COMPLETED', appraised: fi.appraised }, k === assets.length - 1 ? 'APPRAISAL_COMPLETED' : 'APPRAISAL_PENDING');
        out.push({ act: 'apprRes', by: x.p.firmName || t('raSystem'), at: when(req, (15 + Math.floor(k / 3)) + ':' + ['00', '20', '40'][k % 3]), desc: t('raDAppr1'), old: prev, nw: n }); prev = n;
      });
    }
    var apprOn = hasAppr(pays), have = {};
    var push = function (act, by, at, desc, note, status) {
      var withAppr = apprOn && (status === 'APPROVED' || status === 'COMPLETED'), n = snap(pays, status, { appr: apprOn, approved: withAppr, itemStatus: status });
      out.push({ act: act, by: by, at: at, desc: desc, note: note || '', old: prev, nw: n }); prev = n; have[act] = 1;
    };
    var why = function (h) { return String(L(h.a) || '').replace(/^(Returned for correction|Rejected|ຕີກັບໃຫ້ແກ້ໄຂ|ປະຕິເສດ)\s*-\s*/, ''); };   // the step is in Activity already: Note keeps the reason only
    var rows = (e && e.hist || []).filter(function (h) { return h && req.ref && h.ref === req.ref && h.u !== 'System'; });
    rows.forEach(function (h, i) {
      var at = h.d + ' ' + (10 + i) + ':00', ap = h.rvBy === 'approver';
      if (K.isReturn && K.isReturn(h)) push(ap ? 'apReturn' : 'ckReturn', h.u, at, t('raDCkReturn'), why(h), 'RETURNED');   // 04/12: Activity = the step only, the reason goes to Note
      else if (h.st === 'rejected') push(ap ? 'apReject' : 'ckReject', h.u, at, t('raDReject'), why(h), 'REJECTED');
      else if (K.isVerified && K.isVerified(h)) push('ckApprove', h.u, at, t('raDCkApprove'), '', 'APPROVED');
      else if (h.st === 'complete' && Number(h.v) > 0) push('apApprove', h.u, at, t('raDApApprove'), '', 'COMPLETED');
    });
    if (tk && tk.trail) tk.trail.slice(1).forEach(function (x) {
      if (/Verified|ກວດສອບແລ້ວ/.test(L(x.act) || '') && !have.ckApprove) push('ckApprove', String(x.who || '').replace(/ \(.*/, '') + ' (Checker)', x.at, t('raDCkApprove'), '', 'APPROVED');
    });
    if ((req.st === 'approved' || (tk && tk.stage === 'approve')) && !have.ckApprove) push('ckApprove', 'Checker', when(req, '11:00'), t('raDCkApprove'), '', 'APPROVED');
    if (req.st === 'complete' && !have.apApprove) push('apApprove', 'Approver', when(req, '13:00'), t('raDApApprove'), '', 'COMPLETED');
    return out;
  };

  /* ---------- render ---------- */
  function val(f, v) {
    if (v == null) return '<span class="ra-nil">&mdash;</span>';
    return f === 'status' ? esc(statusLbl(v)) : '<span class="num">' + fmt(v) + '</span>';
  }
  function diffHtml(en) {
    var d = X.auditDiff(en.old, en.nw), h = '';
    if (d.status) h += '<div class="ra-st"><b>' + t('raReqStatus') + ':</b> ' + esc(statusLbl(d.status.old)) + ' &rarr; ' + esc(statusLbl(d.status.nw)) + '</div>';
    d.groups.forEach(function (gr) {
      h += '<div class="ra-grp"><div class="ra-gh">' + grpLbl(gr.g) + '</div>';
      gr.lines.forEach(function (ln) {
        var pill = { submitted: ['raBSubmitted', 'p-pend'], added: ['raBAdded', 'p-ok'], removed: ['raBRemoved', 'p-bad'], changed: ['raBChanged', 'p-warn'] }[ln.kind];
        ln.fields.forEach(function (f, i) {
          h += '<div class="ra-ln"><span class="ra-it">' + (i === 0 ? esc(ln.item) : '') + '</span><span class="ra-f">' + t(f.f) + '</span>' +
            '<span class="ra-v">' + (ln.kind === 'submitted' ? val(f.k, f.nv) : val(f.k, f.ov) + ' <i>&rarr;</i> ' + val(f.k, f.nv)) + '</span>' +
            '<span class="ra-b">' + (i === 0 ? '<span class="pill ' + pill[1] + '">' + t(pill[0]) + '</span>' : '') + '</span></div>';
        });
      });
      h += '</div>';
    });
    return h || '<div class="ra-none">' + t('raNoDiff') + '</div>';
  }
  // 04/12: change details inside the Activity cell (one line per item, like a change log): "[Changed] Cash #1: Amount 100,000,000 → 120,000,000"
  function changeLines(en) {
    var d = X.auditDiff(en.old, en.nw), out = [];
    if (/^(ap(Approve|Return|Reject)|ck(Approve|Return|Reject))$/.test(en.act)) {   // 04/12: the Approver (and a Checker reject) decides on the whole request, not per item: one request-level line (status), no item lines; the reason is in Note
      return d.status ? '<div class="ra-cls"><div class="ra-cl">' + t('raReqStatus') + ': ' + (d.status.old ? esc(statusLbl(d.status.old)) : '-') + ' &rarr; ' + esc(statusLbl(d.status.nw)) + '</div></div>' : '';
    }
    var owner = /^(submit|edit|resub)/i.test(en.act) || /Owner|Maker/.test(en.act);
    var v = function (f, x) { return x == null ? '-' : f === 'status' ? esc(statusLbl(x)) : '<span class="num">' + fmt(x) + '</span>'; };
    d.groups.forEach(function (gr) {
      gr.lines.forEach(function (ln) {
        // 04/12: no [tag] in front. Owner / Maker: changed = old -> new, added = Add -> new, removed = old -> Remove, first submit = value only.
        // Checker / Appraisal / System: status only, without the "Status" label (Cash #1: Pending Review -> Approved)
        if (!owner) {
          var st = ln.fields.filter(function (f) { return f.k === 'status'; })[0];
          if (!st) return;
          out.push('<div class="ra-cl">' + esc(ln.item) + ': ' + v('status', st.ov) + ' &rarr; ' + v('status', st.nv) + '</div>');
          return;
        }
        var parts = ln.fields.map(function (f) {
          var val = ln.kind === 'submitted' || ln.kind === 'added' ? t('raAddW') + ' &rarr; ' + v(f.k, f.nv) : ln.kind === 'removed' ? v(f.k, f.ov) + ' &rarr; ' + t('raRmW') : v(f.k, f.ov) + ' &rarr; ' + v(f.k, f.nv);
          return t(f.f) + ' ' + val;
        });
        out.push('<div class="ra-cl">' + esc(ln.item) + (parts.length ? ': ' + parts.join(', ') : '') + '</div>');
      });
    });
    if (owner && d.status) out.unshift('<div class="ra-cl">' + t('raReqStatus') + ': ' + (d.status.old ? esc(statusLbl(d.status.old)) : '-') + ' &rarr; ' + esc(statusLbl(d.status.nw)) + '</div>');   // 04/12: edit and resubmit = Request status Returned -> Pending Review (other edits than Amount are not detailed)
    if (!out.length) return '';
    var MAX = 3, k = en.at + '|' + en.act, open = S.rqHistMore && S.rqHistMore[k];   // 04/12: long change lists fold after 3 lines (Show more / Show less)
    if (out.length <= MAX + 1) return '<div class="ra-cls">' + out.join('') + '</div>';
    return '<div class="ra-cls">' + (open ? out : out.slice(0, MAX)).join('') +
      '<button type="button" class="ra-more" data-ramore="' + esc(k) + '">' + (open ? t('raLess') : t('raMore').replace('{n}', out.length - MAX)) + '</button></div>';
  }
  X.histCard = function (e, req) {   // 04/12: always open, no collapse and no row expand; same table as the History tab of Capital & History (Date | Activity | Status | By | Note + pager)
    var list = X.auditOf(e, req).slice().reverse(), ref = req.ref || '-', full = /ONETIME/.test(req.pt || req.ptype || '');
    list.forEach(function (en) { en.full = full; });
    var pg = paginate('rqhist', list, ref);
    var rows = list.length ? pg.items.map(function (en) {
      return '<tr><td style="padding-left:16px" class="num ra-at">' + esc(en.at || '') + '</td><td class="ra-act"><div class="ra-desc">' + esc(logAct(en)) + '</div>' + changeLines(en) + '</td>' +
        '<td class="ra-st" style="white-space:nowrap"><span class="pill ' + logSt(en)[1] + '">' + esc(logSt(en)[0]) + '</span></td><td class="ra-by" style="white-space:nowrap">' + esc(en.by || '') + '</td>' +
        '<td class="ra-note" style="padding-right:16px">' + (en.note ? esc(en.note) : '-')   /* 04/12: Note = the reason / comment of the action, seen by everyone incl. the Owner */ + '</td></tr>';
    }).join('') : '<tr><td colspan="5" style="padding:24px;text-align:center;color:var(--muted)">' + t('raEmpty') + '</td></tr>';
    return '<div class="card" data-rqhist="' + esc(ref) + '"><div class="h"><h3>' + t('raTitle') + '</h3></div><div class="c" style="padding:0">' +
      '<table class="rv-logtbl ra-tbl"><thead><tr><th style="padding-left:16px;width:150px">' + t('cDate') + '</th><th style="width:38%">' + t('cAct') + '</th><th>' + t('cStatus') + '</th><th>' + t('hlBy') + '</th><th style="padding-right:16px;width:28%">' + t('hlNote') + '</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      (list.length ? pg.bar : '') + '</div></div>';
  };

  /* ---------- clicks ---------- */
  var _bindRa = bind;
  bind = function () {
    _bindRa();
    document.querySelectorAll('[data-ramore]').forEach(function (b) {
      b.onclick = function () { var k = b.getAttribute('data-ramore'); S.rqHistMore = S.rqHistMore || {}; S.rqHistMore[k] = !S.rqHistMore[k]; render(); };
    });
    document.querySelectorAll('[data-rqh]').forEach(function (b) {
      b.onclick = function () { var k = b.getAttribute('data-rqh'); S.rqHistOpen = S.rqHistOpen || {}; S.rqHistOpen[k] = !S.rqHistOpen[k]; render(); };
    });
    document.querySelectorAll('[data-rqhr]').forEach(function (r) {
      r.onclick = function () { var k = r.getAttribute('data-rqhr'); S.rqHistRow = S.rqHistRow || {}; S.rqHistRow[k] = !S.rqHistRow[k]; render(); };
    });
  };
})();

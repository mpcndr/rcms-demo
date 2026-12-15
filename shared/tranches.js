/* shared/tranches.js - Instalment (tranche) engine (10/11): window.__rcmsRv.tr (TR.build / calc / overDays / label ...), tranche picker in the declare form.
   Serves owner-capital-detail, owner-declare-payment, maker-declare-payment, enterprise-detail, owner-invoices, dashboards.
   Load order: build-order.json. Each "// ==== from patches/<file>" section is code moved from that old patch file (23/11, no logic change);
   a section marked "(part)" is one piece of a split file, and "dup" helpers in it are copies of tiny helpers of that old file. */
// ==== from patches/zzz-tranches-2026-11-10.js (part; dup helpers: B, X, pad, addDays, addYear, dm, num, lblObj, shortObj, penInvs, dueBlock, tx, planLine) ====
/* Shared patch (both designs): 10/11 capital TRANCHES (DEC-071 / DEC-074 / DEC-079 / DEC-081 / DEC-083 + customer sheet #21).
   Registered capital and every capital increase are separate tranches: e.tranches = [{id:'T1', kind:'REGISTERED'|'INCREASE', cap, start, due}]
   (T1 = registered capital, due = e.due; one tranche per e.capChg entry, due = increase date + 1 year). e.cap / e.paid stay the SUMS; the paid amount per
   tranche is derived by applying e.paid to the oldest tranche first (TR.calc), so approvals keep working untouched.
   Overdue clock per tranche: day 1-60 grace (no penalty), day 61-120 tier 1 invoice, day 121-180 tier 2 invoice, after day 180 no new invoice and the
   certificate use is suspended until paid (Article 17). Max 2 penalty invoices per tranche (iv.tr = tranche id, iv.iss = issue date).
   History rows carry no tranche tag (17/11 real-sync; TR.histTag removed 23/11). Helpers live in window.__rcmsRv.tr and are called from review-2026-11-06.js (banner, invoices, Maker penalty card, Finance penalty list) and
   review-2026-11-08-z-capital-flow.js (history log). This file also: wraps X.applyIncrease (pushes a tranche), the owner e-mail notifications (X.trNotifs, read by bizNotifs in shell/notifications.js) (30 days before due, grace overdue,
   penalty issued - sent by the daily 08:00 batch) and the staff notification wording.
   Declare: per-tranche payment rule (TR.payRule / TR.ctx / TR.hint) lives further down; TR.item renders one tranche card for the Declare picker (shared/declare-form.js) and for the read-only Owner list (TR.listCard).
   (The tranche demo enterprises ELN-2025-1015 / 1016 / 1017 and their penalty invoices are seeded in data/seed.js.)
   @vars: D, S, STAFF_N
*/
(function () {
  'use strict';
  var X = window.__rcmsRv = window.__rcmsRv || {};
  var TR = X.tr = {};

  /* ---------- date helpers ---------- */
  function pad(n) { return ('0' + n).slice(-2); }
  function addDays(s, n) {
    var p = String(s).split('/'), d = new Date(Date.UTC(+p[2], +p[1] - 1, +p[0] + n));
    return pad(d.getUTCDate()) + '/' + pad(d.getUTCMonth() + 1) + '/' + d.getUTCFullYear();
  }
  function addYear(s) { var m = String(s || '').match(/^(\d{2})\/(\d{2})\/(\d{4})$/); return m ? m[1] + '/' + m[2] + '/' + (Number(m[3]) + 1) : s; }
  function dm(s) { return String(s).slice(0, 5); }
  function B(lo, en) { return { lo: lo, en: en }; }
  function num(v) { return '<b class="num">' + fmt(v) + '</b>'; }

  /* ---------- tranche model ---------- */
  function lblObj(tr, n) {
    return tr.kind === 'REGISTERED'
      ? B('ງວດທີ ' + n + ' · ທຶນຈົດທະບຽນ', 'Tranche ' + n + ' · Registered capital')
      : B('ງວດທີ ' + n + ' · ເພີ່ມທຶນວັນທີ ' + tr.start, 'Tranche ' + n + ' · Capital increase dated ' + tr.start);
  }
  function shortObj(n) { return B('ງວດທີ ' + n, 'Tranche ' + n); }
  TR.build = function (e) {   // from existing data (never cached here: seeds are cloned before the wrapper runs)
    var chg = e.capChg || [], base = chg.length ? chg[0].from : e.cap;
    var out = [{ id: 'T1', kind: 'REGISTERED', cap: base, start: e.reg, due: e.due }];
    chg.forEach(function (c, i) { out.push({ id: 'T' + (i + 2), kind: 'INCREASE', cap: c.to - c.from, start: c.date, due: addYear(c.date) }); });
    return out;
  };
  TR.ensure = function (e) { if (!e.tranches) e.tranches = TR.build(e); return e.tranches; };
  TR.raw = function (e) { return e.tranches || TR.build(e); };
  TR.calc = function (e) {   // approved requests that carry a tranche (e.trPay) pay that tranche; any other paid money (legacy rows) is applied to the oldest tranche first
    var alloc = e.trPay || {}, raw = TR.raw(e), sum = 0, got = {};
    raw.forEach(function (t) { got[t.id] = Math.min(alloc[t.id] || 0, t.cap); sum += got[t.id]; });
    var rem = Math.max(0, (e.paid || 0) - sum);
    return raw.map(function (t, i) {
      var room = t.cap - got[t.id], add = Math.min(rem, room); rem -= add;
      var p = got[t.id] + add;
      var out = t.cap - p, left = daysLeft(t.due), over = out > 0 && left < 0 ? -left : 0;
      var st = out <= 0 ? 'paid' : over <= 0 ? 'open' : over <= 60 ? 'grace' : over <= 120 ? 't1' : over <= 180 ? 't2' : 'susp';
      return { id: t.id, n: i + 1, kind: t.kind, start: t.start, due: t.due, cap: t.cap, paid: p, out: out, left: left, over: over, late: Math.max(0, -left), st: st, lbl: lblObj(t, i + 1), shortLbl: shortObj(i + 1) };
    });
  };
  function rowOf(e, id) { var r = TR.calc(e).filter(function (x) { return x.id === (id || 'T1'); })[0]; return r || TR.calc(e)[0]; }
  TR.overDays = function (e) { return TR.calc(e).reduce(function (a, r) { return Math.max(a, r.over); }, 0); };   // oldest unpaid tranche
  TR.overOf = function (e, id) { var r = rowOf(e, id); return r ? r.late : 0; };                                  // days past that tranche's due date
  TR.label = function (e, id) { var r = rowOf(e, id); return r ? L(r.lbl) : '-'; };
  TR.chip = function (e, id) { var r = rowOf(e, id); return r ? '<span class="rv-chip tr">' + esc(L(r.lbl)) + '</span>' : ''; };
  TR.syncStatus = function (e) {   // enterprise OVERDUE as soon as any unpaid tranche is past its due date
    if (['PENDING', 'PARTIAL', 'INCREASE_PENDING'].indexOf(e.status) >= 0 && TR.calc(e).some(function (r) { return r.over > 0; })) e.status = 'OVERDUE';
  };
  function penInvs(e) { return S.invs.filter(function (x) { return x.ent === e.id && x.kind === 'penalty'; }); }

  /* ---------- overdue banner text: one line per overdue unpaid tranche ---------- */
  TR.overHead = function (e) {
    var rows = TR.calc(e).filter(function (r) { return r.over > 0; });
    return rows.map(function (r) {
      var head = '<span class="rv-trl">' + esc(L(r.lbl)) + '</span>: ';
      var amt = num(r.out), n = '<b class="num">' + r.over + '</b>', due = '<span class="num">' + r.due + '</span>', d61 = '<span class="num">' + addDays(r.due, 61) + '</span>';
      var tail = r.st === 'grace'
        ? B('ຢູ່ໃນໄລຍະຜ່ອນຜັນ: ຈະບໍ່ຄິດຄ່າປັບກ່ອນວັນທີ 61 (' + d61 + '); ໃຫ້ສົ່ງພຽງແຕ່ການແຈ້ງເຕືອນ.', 'Grace period: no penalty applies before day 61 (' + d61 + '); send a reminder only.')
        : r.st === 't1' ? B('ໃຊ້ຄ່າປັບລະດັບ 1 (ວັນທີ 61–120).', 'The Tier 1 penalty applies (days 61–120).')
        : r.st === 't2' ? B('ໃຊ້ຄ່າປັບລະດັບ 2 (ວັນທີ 121–180).', 'The Tier 2 penalty applies (days 121–180).')
        : B('ເກີນວັນທີ 180: ບໍ່ອອກໃບແຈ້ງໜີ້ຄ່າປັບໃໝ່; ໂຈະການນຳໃຊ້ໃບຢັ້ງຢືນຈົນກວ່າຈະຊຳລະ (ມາດຕາ 17).', 'Past day 180: no new penalty invoice is issued; certificate use is suspended until paid (Article 17).');
      var main = lang === 'lo'
        ? 'ມີຍອດທຶນຄົງຄ້າງ ' + amt + ' LAK ແລະ ເກີນກຳນົດຊຳລະ ' + n + ' ວັນ (ວັນຄົບກຳນົດ: ' + due + '). '
        : 'Outstanding capital of LAK ' + amt + ' is ' + n + ' days overdue (due date: ' + due + '). ';
      return head + main + L(tail);
    }).join('<br>');
  };

  TR.daysChip = function (r) {
    if (r.st === 'paid') return '<span class="rv-trd ok">' + L(B('ຊຳລະຄົບ', 'Paid in full')) + '</span>';
    if (r.over > 0) return '<span class="rv-trd over">' + L(B(r.over + ' ວັນເກີນກຳນົດ', r.over + ' days overdue')) + '</span>';
    return '<span class="rv-trd' + (r.left <= 30 ? ' soon' : '') + '">' + L(B('ເຫຼືອ ' + r.left + ' ວັນ', r.left + ' days left')) + '</span>';
  };
  /* ---------- one tranche card: shared by the Declare picker (radio, clickable) and the read-only "Capital tranches" list on the Owner Capital Details page ---------- */
  function dueBlock(r) {   // prominent due date, coloured by state: overdue = red, within 30 days = amber, paid = muted
    var cls = r.st === 'paid' ? 'ok' : r.over > 0 ? 'over' : r.left <= 30 ? 'soon' : '';
    return '<div class="rv-trdue' + (cls ? ' ' + cls : '') + '"><span class="rv-trdl">' + tx('trDueL') + '</span><b class="num">' + r.due + '</b></div>';
  }
  TR.item = function (e, r, o) {   // o: {radio, on, dis, locked, rule, draft}; radio=false -> read-only (no input, not clickable)
    o = o || {};
    var rule = o.rule || TR.payRule(e, r.id), dis = rule.mode === 'BLOCKED', on = !!o.on, tag = o.radio ? 'label' : 'div';
    return '<' + tag + ' class="rv-trpick' + (o.radio ? '' : ' ro') + (on ? ' on' : '') + (o.radio && dis ? ' dis' : '') + '" data-rvtr="' + r.id + '">' +
      (o.radio ? '<input type="radio" name="trpick" data-trpick="' + r.id + '"' + (on ? ' checked' : '') + (dis || o.locked ? ' disabled' : '') + '>' : '') +
      '<div class="rv-trpb"><div><b>' + esc(L(r.lbl)) + '</b> ' + TR.daysChip(r) + (o.draft || '') + '</div>' +
      '<div class="rv-trpm"><span>' + tx('trCap') + ' <b class="num">' + fmt(r.cap) + '</b></span><span>' + tx('trPaidL') + ' <b class="num">' + fmt(r.paid) + '</b></span><span>' + tx('trOutL') + ' <b class="num">' + fmt(r.out) + '</b></span></div>' +
      (o.radio && dis && r.st !== 'paid' ? '<div class="rv-bsub"><span class="pill p-idle">' + planLine(e, r, rule) + '</span></div>' : '') + '</div>' + dueBlock(r) + '</' + tag + '>';
  };
  TR.listCard = function (e) {   // read-only "Capital tranches" card (Owner Capital Details, right after the capital summary)
    var rows = TR.calc(e);
    return '<div class="card rv-trcard" data-rvstate="tranches" style="margin-bottom:16px"><div class="h"><h3>' + L(B('ງວດທຶນ', 'Capital tranches')) + '</h3></div><div class="c" style="padding:14px 16px 6px">' +
      rows.map(function (r) { return TR.item(e, r, { radio: false }); }).join('') + '</div></div>';
  };

  /* ---------- history rows: which tranche an action belongs to (only when the enterprise has more than one) ---------- */


  /* ---------- eBRS capital increase pushes a new tranche ---------- */
  var _apply = X.applyIncrease;
  X.applyIncrease = function (e, addAmt, dateStr) {
    TR.ensure(e);   // before the upstream mutation: T1 keeps the pre-increase capital
    var r = _apply(e, addAmt, dateStr), n = e.tranches.length + 1;
    e.tranches.push({ id: 'T' + n, kind: 'INCREASE', cap: addAmt, start: dateStr, due: addYear(dateStr) });
    var h = e.hist[e.hist.length - 1]; if (h && h.rvInc) h.tr = 'T' + n;
    TR.syncStatus(e);
    return r;
  };

  /* ---------- owner notifications (e-mail, daily 08:00 batch) ---------- */
  // window.__rcmsRv.trNotifs: read by bizNotifs (shell/notifications.js); they replace the upstream "14 days left" item
  X.trNotifs = function () {
    var mine = ownerEnts(), multi = mine.length > 1, gen = [];
    mine.forEach(function (e) {
      var nm = multi ? L({ lo: e.name, en: e.nameEn || e.name }) + ' · ' : '';
      TR.calc(e).forEach(function (r) {
        var sh = r.shortLbl, full = L(r.lbl);
        if (r.out > 0 && r.left >= 0 && r.left <= 30) {   // one reminder, 30 days before the tranche due date
          gen.push({ t: B('📧 ອີເມວ · 08:00 · ອີກ 30 ວັນຄົບກຳນົດ — ' + sh.lo, '📧 Email · 08:00 · 30 days before due — ' + sh.en),
            s: B(nm + full + ' · ຍັງຄ້າງ ' + fmt(r.out) + ' ກີບ · ຄົບກຳນົດ ' + r.due + ' ຫາກບໍ່ຊຳລະ ສະຖານະຈະເປັນ ເກີນກຳນົດ', nm + full + ' · ' + fmt(r.out) + ' LAK outstanding · due ' + r.due + '. If not paid the status becomes Overdue.'),
            x: dm(addDays(r.due, -30)) + ' · 08:00', c: 'var(--warn)' });
        }
        if (r.st === 'grace') {   // day 1-60: overdue, no penalty yet
          gen.push({ t: B('📧 ອີເມວ · 08:00 · ເກີນກຳນົດ — ເຫຼືອ 60 ວັນກ່ອນມີຄ່າປັບ — ' + sh.lo, '📧 Email · 08:00 · Overdue — 60 days to pay before a penalty — ' + sh.en),
            s: B(nm + full + ' · ເກີນກຳນົດ ' + r.over + ' ວັນ · ຊຳລະ ' + fmt(r.out) + ' ກີບ ກ່ອນ ' + addDays(r.due, 60) + ' ເພື່ອຫຼີກລ່ຽງຄ່າປັບ', nm + full + ' · ' + r.over + ' days overdue · pay ' + fmt(r.out) + ' LAK by ' + addDays(r.due, 60) + ' to avoid a penalty'),
            x: dm(addDays(r.due, 1)) + ' · 08:00', c: 'var(--warn)' });
        }
      });
      penInvs(e).forEach(function (iv) {   // one e-mail each time a penalty invoice is issued
        var r = rowOf(e, iv.tr), sh = r.shortLbl;
        gen.push({ t: B('📧 ອີເມວ · 08:00 · ອອກໃບແຈ້ງໜີ້ຄ່າປັບຊ່ວງ ' + iv.tier + ' — ' + sh.lo + ' — ' + iv.id, '📧 Email · 08:00 · Penalty tier ' + iv.tier + ' issued — ' + sh.en + ' — ' + iv.id),
          s: B(nm + L(r.lbl) + ' · ' + fmt(iv.amt) + ' ກີບ', nm + L(r.lbl) + ' · ' + fmt(iv.amt) + ' LAK'),   // 15/12 DEC-376: a penalty invoice has no due date (BRD 5.8), so no "pay by"
          x: dm(iv.iss || iv.due) + ' · 08:00', c: iv.status === 'PENDING' ? 'var(--bad)' : 'var(--line)' });
      });
    });
    return gen;
  };

  /* ================= Declare: tranche picker + per-tranche payment rule (DEC-082 / DEC-084) ================= */
  Object.assign(D.en, {
    trPickTitle: 'Select capital tranche', trPickSub: 'One request pays one tranche. Choose the tranche you are paying now.',
    trPaidFull: 'Paid in full', trInReview: 'Nothing left to declare - the remaining amount is filed and under review', trNotPaid: 'Nothing paid yet - choose full payment or split 30/70',
    trRemainHint: 'Split · instalment 1 paid - remaining {p}% due ({amt} LAK)', trRemainRule: 'Remaining balance of {tr}: pay the full {amt} LAK. The plan is locked.',
    trPlanChipRem: 'Remaining balance of the selected tranche', trPlanFixed: 'The payment plan cannot be changed after the request is submitted',
    trErrPaid: '{tr} is already paid in full.', trErrReview: '{tr} has nothing left to declare: the remaining amount is already filed and under review.',
    trPaying: 'Paying', trAuto: 'Selected automatically (only one tranche can be paid now)', trCap: 'Capital', trPaidL: 'Paid', trOutL: 'Outstanding', trDueL: 'Due',
    trTaskHdr: 'Capital tranche', trDraftNote: 'Draft per tranche is pending the team (DEC-065): one draft per enterprise, the selected tranche is stored in it.'
  });
  Object.assign(D.lo, {
    trPickTitle: 'ເລືອກງວດ', trPickSub: 'ຄຳຂໍໜຶ່ງຄັ້ງຊຳລະໄດ້ໜຶ່ງງວດ. ເລືອກງວດທີ່ຈະຊຳລະຕອນນີ້.',
    trPaidFull: 'ຊຳລະຄົບແລ້ວ', trInReview: 'ບໍ່ມີຍອດເຫຼືອທີ່ຈະແຈ້ງ - ຍອດເຫຼືອຖືກຍື່ນແລ້ວ ກຳລັງກວດສອບ', trNotPaid: 'ຍັງບໍ່ໄດ້ຊຳລະ - ເລືອກຊຳລະເຕັມ ຫຼື ແບ່ງ 30/70',
    trRemainHint: 'ແບ່ງຊຳລະ · ງວດທີ 1 ຊຳລະແລ້ວ - ຍອດເຫຼືອ {p}% ({amt} ກີບ)', trRemainRule: 'ຍອດຄົງເຫຼືອຂອງ {tr}: ຊຳລະເຕັມ {amt} ກີບ. ລັອກແຜນການຊຳລະ.',
    trPlanChipRem: 'ຍອດຄົງເຫຼືອຂອງງວດທີ່ເລືອກ', trPlanFixed: 'ບໍ່ສາມາດປ່ຽນແຜນການຊຳລະໄດ້ຫຼັງຈາກສົ່ງຄຳຂໍ',
    trErrPaid: '{tr} ຊຳລະຄົບແລ້ວ.', trErrReview: '{tr} ບໍ່ມີຍອດເຫຼືອທີ່ຈະແຈ້ງ: ຍອດເຫຼືອຖືກຍື່ນແລ້ວ ແລະ ກຳລັງກວດສອບ.',
    trPaying: 'ກຳລັງຊຳລະ', trAuto: 'ເລືອກອັດຕະໂນມັດ (ຊຳລະໄດ້ພຽງງວດດຽວໃນຕອນນີ້)', trCap: 'ທຶນ', trPaidL: 'ຊຳລະແລ້ວ', trOutL: 'ຄົງຄ້າງ', trDueL: 'ຄົບກຳນົດ',
    trTaskHdr: 'ງວດ', trDraftNote: 'ຮ່າງຕໍ່ງວດ ລໍທີມຕັດສິນ (DEC-065): ມີໜຶ່ງຮ່າງຕໍ່ວິສາຫະກິດ ແລະ ເກັບງວດທີ່ເລືອກໄວ້ໃນຮ່າງ.'
  });
  function taskTr(e, x) {   // a request without tr (legacy / seeded) belongs to the oldest unpaid tranche
    if (x.tr) return x.tr;
    var r = TR.calc(e).filter(function (q) { return q.out > 0; })[0];
    return r ? r.id : 'T1';
  }
  TR.taskTr = taskTr;
  TR.pend = function (e, id, exceptRef) {
    return (S.tasks || []).filter(function (x) { return x.ent.id === e.id && x.ref !== exceptRef && taskTr(e, x) === id; }).reduce(function (a, x) { return a + x.amt; }, 0);
  };
  /* mock of the BE response: what the API tells the FE about paying tranche `id` -> {mode:'CHOOSE'|'REMAINING'|'BLOCKED', min, max, reason}
     DEC-235 (19/11, back to DEC-208 + DEC-216): at most 2 declarations per tranche.
     CHOOSE = nothing paid, nothing pending: Declaration 1 (FULL = min = max = outstanding, SPLIT = min 30% of the tranche capital, not cumulative, max = outstanding)
     REMAINING = Declaration 1 already paid or still pending (DEC-197 point 2: Declaration 2 can be filed while Declaration 1 is in review): Declaration 2 must complete the rest, min = max = outstanding - pending
     BLOCKED = paid in full (PAID) or the remaining amount is already filed and under review, i.e. Declaration 2 is pending (REVIEW) */
  TR.payRule = function (e, id, exceptRef) {
    var r = rowOf(e, id);
    if (r.out <= 0) return { mode: 'BLOCKED', reason: 'PAID', min: 0, max: 0 };
    var pend = TR.pend(e, id, exceptRef), allowed = r.out - pend;
    if (allowed <= 0) return { mode: 'BLOCKED', reason: 'REVIEW', min: 0, max: 0 };
    if (r.paid > 0 || pend > 0) return { mode: 'REMAINING', reason: '', min: allowed, max: allowed };
    return { mode: 'CHOOSE', reason: '', min: Math.round(r.cap * 0.3), max: r.out };
  };
  TR.ctx = function (e, f) {   // null for a single-tranche enterprise: Declare stays exactly as before
    if (!f || !e || TR.raw(e).length < 2) return null;
    var rows = TR.calc(e), ex = f.rvPartial || null;
    if (!f.tr || !rows.some(function (r) { return r.id === f.tr; })) {
      var id = null;
      if (f.rvResub && e.rvRet) (e.hist || []).forEach(function (h) { if (h.ref === e.rvRet.ref && h.tr) id = h.tr; });
      if (!id) { var pay = rows.filter(function (r) { return TR.payRule(e, r.id, ex).mode !== 'BLOCKED'; })[0]; id = (pay || rows.filter(function (r) { return r.out > 0; })[0] || rows[0]).id; }
      f.tr = id;
    }
    return { tr: f.tr, row: rowOf(e, f.tr), rule: TR.payRule(e, f.tr, ex), pend: TR.pend(e, f.tr, ex), rows: rows, ex: ex };
  };
  TR.hint = function (cx) {
    var e = S.ents.filter(function (x) { return x.id === S.sel; })[0], r = cx.row;
    return L({ lo: D.lo.trRemainRule, en: D.en.trRemainRule }).replace('{tr}', esc(L(r.lbl))).replace('{amt}', '<b class="num">' + fmt(cx.rule.max) + '</b>');
  };
  function tx(k) { return L({ lo: D.lo[k], en: D.en[k] }); }
  function planLine(e, r, rule) {
    if (rule.mode === 'BLOCKED') return tx(rule.reason === 'PAID' ? 'trPaidFull' : 'trInReview');
    if (rule.mode === 'REMAINING') return tx('trRemainHint').replace('{p}', Math.round(r.out / r.cap * 100)).replace('{amt}', fmt(r.out));
    return tx('trNotPaid');
  }
  // The Declare tranche picker (card of TR.item radios) is built by vDeclare in shared/declare-form.js (23/11 stage B2). The old auto-selected
  // "Paying" strip (never shown: the full list is always shown, user rule 10/11) and the trWork tranche-switch handler (replaced 17/11 by the
  // switch-confirm handler in shared/declare-form.js) were removed.
  /* an approved request pays its own tranche (e.trPay) and the status follows the tranches: approve() in shared/task-review.js (23/11 stage B3). */
  /* Checker / Approver task page: the tranche banner is built by vTask (shared/task-review.js, 23/11 stage B3). */

  STAFF_N[0].s = B('ລະບົບນັບມື້ເກີນກຳນົດແຍກຕາມງວດ ແລະ ອອກໃບແຈ້ງໜີ້ຄ່າປັບມື້ທີ 61 ແລະ 121 ລໍເຈົ້າໜ້າທີ່ກວດສອບ',
    'Overdue is tracked per capital tranche; penalty invoices are issued automatically on day 61 and day 121 after each tranche due date, awaiting officer review');
})();

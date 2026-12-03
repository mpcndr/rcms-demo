/* shared/capital-increase.js - Capital increase (09/11): window.__rcmsRv.applyIncrease, increase tasks and their approve / bind hooks.
   Serves owner-capital-detail (inc-s* states), checker/approver task review, enterprise-detail.
   Load order: build-order.json. Each "// ==== from patches/<file>" section is code moved from that old patch file (23/11, no logic change);
   a section marked "(part)" is one piece of a split file, and "dup" helpers in it are copies of tiny helpers of that old file. */
// ==== from patches/review-2026-11-09-increase.js ====
/* Shared patch (both designs): 09/11 "increase registered capital from eBRS" (เพิ่มทุน). Rules decided by the user 09/11:
   rvApplyIncrease(e, addAmt, dateStr) = eBRS sync (never user-submitted): e.capChg.push({date, from, to, src:'eBRS'}), e.cap += addAmt, e.incDue = dateStr + 1 year
   (R5 answered, DEC-079: each increase is its own tranche with due = date + 1 year), e.due (original part) unchanged. Status PENDING / PARTIAL / COMPLETED -> INCREASE_PENDING (OVERDUE stays). One history row (not a payment).
   In-flight requests are NOT touched (keep amount + payment_type); every task records capAtSubmit (submit hook in review-2026-11-06.js + seeded tasks in data/seed.js).
   Approval: paid >= cap -> COMPLETED; in the increase cycle stay INCREASE_PENDING while paid <= latest capChg.from, PARTIAL once paid > from (INCREASE_PARTIAL does not exist in the DB).
   Declare rules for INCREASE_PENDING live in review-2026-11-06.js (rvIncSplit / rvCanPartial / rvSplitMin, marked "09/11 increase capital").
   UI: demo button in the case strip (X.incSimBtn). (The yellow owner banner and the orange Checker / Approver warning were removed 10/11; capAtSubmit is still recorded.)
   @vars: D, S
   @patches: bind
*/
(function () {
  var X = window.__rcmsRv = window.__rcmsRv || {};
  Object.assign(D.en, {
    incHistAct: 'eBRS · Capital increase {from} → {to} LAK', incSim: 'Simulate eBRS capital increase +300M',
    incInstMeta: 'Increase from eBRS · not paid yet', rvHintSplitInc: 'Enter {min} – {max} LAK for this payment (minimum 30% of the increase). The rest is paid later.'
  });
  Object.assign(D.lo, {
    incHistAct: 'eBRS · ເພີ່ມທຶນ {from} → {to} ກີບ', incSim: 'ຈຳລອງ eBRS ເພີ່ມທຶນ +300M',
    incInstMeta: 'ເພີ່ມຈາກ eBRS · ຍັງບໍ່ໄດ້ຊຳລະ', rvHintSplitInc: 'ກະລຸນາປ້ອນ {min} – {max} ກີບ (ຂັ້ນຕ່ຳ 30% ຂອງທຶນທີ່ເພີ່ມ). ຍອດທີ່ເຫຼືອຊຳລະພາຍຫຼັງ.'
  });
  X.INC_TODAY = '04/08/2026';   // the mockup's "today" (submits / trails use it); demo button and inc-* screens apply the increase on this date
  function addYear(d) { var m = String(d || '').match(/^(\d{2})\/(\d{2})\/(\d{4})$/); return m ? m[1] + '/' + m[2] + '/' + (Number(m[3]) + 1) : d; }
  function lastChg(e) { return e && e.capChg && e.capChg.length ? e.capChg[e.capChg.length - 1] : null; }
  var incMeta = function () { return { lo: D.lo.incInstMeta, en: D.en.incInstMeta }; };

  X.applyIncrease = function (e, addAmt, dateStr) {
    var from = e.cap, to = from + addAmt, ins = e.insts || (e.insts = []);
    (e.capChg = e.capChg || []).push({ date: dateStr, from: from, to: to, src: 'eBRS' });
    var inFlight = ins.some(function (x) { return x.state === 'review'; });
    var wasPaid = e.paid >= from;
    e.cap = to; e.incDue = addYear(dateStr);   // e.due (original part) unchanged
    if (e.status === 'PENDING' || e.status === 'PARTIAL' || e.status === 'COMPLETED') e.status = 'INCREASE_PENDING';
    if (!inFlight) {   // instalment cards follow the new capital (cards of in-flight requests are never touched)
      if (wasPaid) { if (!ins[0]) ins[0] = { no: 1, amt: from, state: 'paid', meta: { lo: '', en: '' } }; ins[1] = { no: 2, amt: addAmt, state: 'due', meta: incMeta() }; ins.length = 2; }
      else if (e.paid === 0) { var i1 = Math.round(to * 0.3); if (ins[0] && ins[0].state === 'due') ins[0].amt = i1; if (ins[1] && ins[1].state !== 'paid') ins[1].amt = to - (ins[0] ? ins[0].amt : 0); }
      else if (ins[1] && ins[1].state !== 'paid') ins[1].amt += addAmt;
    }
    e.hist.push({ d: dateStr, a: { lo: D.lo.incHistAct.replace('{from}', fmt(from)).replace('{to}', fmt(to)), en: D.en.incHistAct.replace('{from}', fmt(from)).replace('{to}', fmt(to)) },
      m: '', v: 0, u: 'eBRS', f: '-', ch: '', st: 'complete', rvInc: { from: from, to: to, add: addAmt } });   // not a payment: no mode, v = 0
    return e;
  };

  /* ---- demo button ---- */
  X.incSimBtn = function () { return '<button type="button" class="rv-case rv-sim" data-rvincsim="1">' + t('incSim') + '</button>'; };

  /* ---- approval: the status in the increase cycle is set by approve() in shared/task-review.js (one definition, 23/11 stage B3) ---- */

  /* ---- demo button in the case strip ---- */
  var _bindInc = bind;
  bind = function () {
    _bindInc();
    document.querySelectorAll('[data-rvincsim]').forEach(function (b) {
      b.onclick = function () { var e = ownerEnt(); if (!e) return; X.applyIncrease(e, 300000000, X.INC_TODAY); render(); };
    });
  };
})();

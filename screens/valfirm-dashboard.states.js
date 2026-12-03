// Screen states of "valfirm-dashboard" (view 'valdash', 01/12) for the screen index (picker). Loaded by build.mjs inside the screens.js closure: helpers and R() come from screens/_lib.js;
// the picker order is screens/_order.json (not the order of this file).
  R('valfirm-dash', G.valfirm, 'ใหม่ 01/12 · Valuation firm (Lao Valuation) · Dashboard สรุปวัตถุที่ต้องประเมินมูลค่า: 3 chip + donut ตามประเภททรัพย์สิน คำนวณจากงานของ firm (ตัดสินใจ 01/12 · แทนส่วน "ไม่มี dashboard ให้ firm" ของ DEC-284)', 'valfirm', 'valdash');
  R('valfirm-dash-empty', G.valfirm, 'ใหม่ 01/12 · Valuation firm ที่ยังไม่มีงาน · Dashboard chip เป็น 0 + ข้อความว่าง แทน donut', 'valfirm', 'valdash', function (S) {
    // 01/12 D4: this firm has no job - its jobs and the asset items they belong to go to the other in-network firm, so every request waiting for appraisal keeps its job (before: S.valjobs = [])
    var me = 'Lao Valuation Co., Ltd.', to = 'Mekong Appraisal';
    S.valjobs.forEach(function (j) {
      if (j.firm !== me) return;
      j.firm = to;
      var tk = S.tasks.filter(function (x) { return x.ref === j.rvTaskRef; })[0];
      [tk && tk.pays].concat(tk ? tk.ent.hist.filter(function (h) { return h.ref === tk.ref; }).map(function (h) { return h.pays; }) : []).forEach(function (ps) {
        (ps || []).forEach(function (p) { if (p.firmName === me) p.firmName = to; });
      });
    });
  });

/* screens/enterprise-search.js - code of screen enterprise-search (Search Enterprises list). Screen states: screens/enterprise-search.states.js.
   Load order: build-order.json. */
// ==== from patches/review-2026-11-08-zz-no-export.js ====
/* Shared patch (both designs): 08/11 no "Export to Excel" / "Print" buttons on table pages.
   - exportActs() (Finance toolbar, vFin) returns '' - the toolbar keeps its tab bar and spacer.
   - vList (Search Enterprises, every role): no Export / Print buttons and no count badge after the card title; status chips and the pager text stay.
   23/11 stage B4: vList is ONE definition below (no wrap).
   Left alone: Reports page "Export" (report generator, not a table), receipt / certificate "Download PDF", row-level Download PDF, file open/download controls.
   Also: the registration-date label/column (cRegD) reads "Registered Date" / "ວັນທີຈົດທະບຽນ" (only used as the registration date column + registration detail label).
   @vars: D
   @patches: vList, exportActs
*/
D.en.cRegD = 'Registered Date';
D.lo.cRegD = 'ວັນທີຈົດທະບຽນ';
exportActs = function () { return ''; };
(function () {
  var tinOf = rvTinOf;   // core/helpers.js
  /* DEC-135 (partial): Cash / Asset / Labour of the registered capital next to the Capital column, Maker only (labour not in eBRS yet) */
  function splitOf(e) {
    var cb = window.__rcmsRv && window.__rcmsRv.capBy ? window.__rcmsRv.capBy(e) : null;   // 20/11 C15: the same per-type capital the Declare page uses (capBy), three types summing to the capital
    if (cb) return { cash: cb.cash, asset: cb.asset, labour: cb.labour };
    var d = Number(e.id.replace(/\D/g, '')) % 7, cashPct = 0.5 + d * 0.05, cash = Math.round(e.cap * cashPct / 1000000) * 1000000;
    return { cash: cash, asset: e.cap - cash, labour: 0 };
  }
  // replaces upstream vList + wraps from: review-2026-11-08-zz-no-export (no Export / Print, no count badge), zzzzzzzzzzzz-moic-1611 (TIN filter, DEC-135 columns),
  // zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz-d3-part2 (INCREASE_PENDING chip)
  vList = function () {
    var adv = S.adv, q = adv && (adv.regNo || '').trim(), back = null, m = null;
    // a full TIN typed in the registration-no. filter is matched as the enterprise's ELN id (the box keeps the typed TIN)
    if (q && /^\d{6,}$/.test(q)) { m = S.ents.filter(function (e) { return tinOf(e) === q; })[0]; if (m) { back = adv.regNo; adv.regNo = m.id; } }
    try {
      var c = counts(), tot = S.ents.length, maker = S.role === 'maker';
      var kw = (adv.kw || '').trim().toLowerCase();
      var list = S.ents.filter(function (e) {
        if (S.tab !== 'ALL' && e.status !== S.tab) return false;
        if (kw && (e.name + ' ' + (e.nameEn || '')).toLowerCase().indexOf(kw) < 0) return false;
        if (adv.regNo && e.id.toLowerCase().indexOf(adv.regNo.trim().toLowerCase()) < 0) return false;
        if (adv.etype && e.type.lo !== adv.etype) return false;
        if (adv.regFrom && parseD(e.reg) < Number(adv.regFrom.replace(/-/g, ''))) return false;
        if (adv.regTo && parseD(e.reg) > Number(adv.regTo.replace(/-/g, ''))) return false;
        var upd = lastUpd(e);
        if (adv.updFrom && parseD(upd) < Number(adv.updFrom.replace(/-/g, ''))) return false;
        if (adv.updTo && parseD(upd) > Number(adv.updTo.replace(/-/g, ''))) return false;
        return true;
      });
      // status chips replace the status dropdown (09/11 increase capital: + INCREASE_PENDING)
      var chips = '<div class="chips">' + [['ALL', t('allSt'), tot], ['PENDING', stName('PENDING'), c.PENDING], ['PARTIAL', stName('PARTIAL'), c.PARTIAL],
        ['COMPLETED', stName('COMPLETED'), c.COMPLETED], ['OVERDUE', stName('OVERDUE'), c.OVERDUE], ['INCREASE_PENDING', stName('INCREASE_PENDING'), c.INCREASE_PENDING || 0]]
        .map(function (o) { return '<span class="chipf' + (S.tab === o[0] ? ' on' : '') + '" data-tab="' + o[0] + '">' + o[1] + ' <b>' + fmt(o[2]) + '</b></span>'; }).join('') + '</div>';
      var pg = paginate('ent', list, S.tab + '|' + JSON.stringify(adv));
      var rows = pg.items.map(function (e) {
        var lf = e.cap - e.paid, sp = maker ? splitOf(e) : null;
        return '<tr data-open="' + e.id + '"><td style="padding-left:18px;min-width:150px"><span class="co">' + e.name + '</span></td>' +
          '<td class="num">' + e.id + '</td><td>' + L(e.type) + '</td><td class="num">' + e.reg + '</td><td class="num">' + e.due + '</td>' +
          '<td class="r num">' + fmt(e.cap) + '</td>' +
          (sp ? '<td class="r num">' + fmt(sp.cash) + '</td><td class="r num">' + fmt(sp.asset) + '</td><td class="r num">' + (sp.labour ? fmt(sp.labour) : '-') + '</td>' : '') +
          '<td class="r num">' + fmt(e.paid) + '</td>' +
          '<td class="r num"' + (lf ? ' style="color:var(--' + (e.status === 'OVERDUE' ? 'bad' : 'warn') + ');font-weight:600"' : '') + '>' + fmt(lf) + '</td>' +
          '<td class="r" style="padding-right:18px">' + pill(e.status) + '</td></tr>';
      }).join('');
      var body = rows ? '<table class="tight"><thead><tr><th style="padding-left:18px">' + t('cEnt') + '</th><th>' + t('regNo') + '</th><th>' + t('cType') + '</th>' +
        '<th>' + t('cRegD') + '</th><th>' + t('cDue') + '</th><th class="r">' + t('cCap') + ' (LAK)</th>' +
        (maker ? '<th class="r">' + t('modeCash') + '</th><th class="r">' + t('modeAsset') + '</th><th class="r">' + t('modeLabour') + '</th>' : '') + '<th class="r">' + t('cPaid') + '</th>' +
        '<th class="r">' + t('cLeft') + '</th><th class="r" style="padding-right:18px">' + t('cStatus') + '</th></tr></thead><tbody>' + rows + '</tbody></table>' + pg.bar
        : '<div class="empty"><b>' + t('noMatch') + '</b>' + t('noMatchS') + '</div>';
      // Search card: every criterion visible. Fields edit a draft (S.advDraft); Search / Enter applies it. Dropdown values are language-independent.
      var d = S.advDraft || adv;
      var opt = function (v, lbl, cur) { return '<option value="' + esc(v) + '"' + (cur === v ? ' selected' : '') + '>' + lbl + '</option>'; };
      var etypeOpts = MASTER.etype.map(function (x) { return opt(x.lo, L(x), d.etype); }).join('');
      var fld = function (k, lbl, ctl) { return '<div class="field"><label for="adv-' + k + '">' + lbl + '</label>' + ctl + '</div>'; };
      var txt = function (k, type) { return '<input' + (type ? ' type="' + type + '"' : '') + ' id="adv-' + k + '" data-adv="' + k + '" value="' + esc(m && k === 'regNo' && (d[k] || '') === m.id ? back : (d[k] || '')) + '">'; };
      var sel = function (k, all, opts) { return '<select id="adv-' + k + '" data-adv="' + k + '"><option value="">' + all + '</option>' + opts + '</select>'; };
      // 01/12 DEC-330: no ISIC filter, no Province filter or column (every staff role)
      var panel = filterBar(
        fld('kw', t('fltName'), txt('kw')) + fld('regNo', t('regNo'), txt('regNo')) +
        fld('etype', t('fltEtype'), sel('etype', t('finAll'), etypeOpts)) +
        fld('regFrom', t('fltRegFrom'), txt('regFrom', 'date')) + fld('regTo', t('fltRegTo'), txt('regTo', 'date')) +
        fld('updFrom', t('fltUpdFrom'), txt('updFrom', 'date')) + fld('updTo', t('fltUpdTo'), txt('updTo', 'date')),
        'data-clearadv', 'data-advsearch');
      // 08/11: no Export / Print buttons and no count badge on table pages
      var inner = panel + '<div class="card"><div class="h" style="padding-bottom:14px"><h3>' + t('entList') + '</h3>' +
        '<div style="flex-basis:100%">' + chips + '</div></div>' + '<div class="c" style="padding:0">' + body + '</div></div>';
      return shell(t('ent'), '', inner);
    } finally { if (back !== null) adv.regNo = back; }
  };
})();

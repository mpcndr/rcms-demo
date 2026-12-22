/* screens/enterprise-detail.js - code of screen enterprise-detail (staff enterprise page vDetail: capital summary, shareholders, registration card, penalties, certificates, history).
   Screen states: screens/enterprise-detail.states.js.
   23/11 stage B4: vDetail, regDetailCard and entBrief are ONE definition each here (no wrap). regDetailCard / entBrief are also used by the Owner capital page,
   the request View page, the Declare form and the review pages. DEC-290 (24/11): the Capital certificates card is gone; the read-only Capital tranches card (X.tr.listCard) sits above the history.
   Hooks it reads (called at render time, so the load order does not matter): window.__rcmsRv.statusBanner / waitTxt / pendSum / tr (shared/capital-common.js, shared/tranches.js),
   window.__rcmsRv.shHolding (screens/request-view.js), window.__rcmsPw.penCard (shared/task-review.js).
   @patches: regDetailCard, entBrief, mountRegMap, vDetail
*/
(function () {
  var X = window.__rcmsRv = window.__rcmsRv || {};
  var TODAY = '04/08/2026';
  function ent(id) { return S.ents.filter(function (e) { return e.id === id; })[0]; }
  function num(v) { return '<span class="num">' + v + '</span>'; }
  function sec(title, rows) {
    return '<section class="rsec"><h4>' + title + '</h4><dl class="sl">' +
      rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl></section>';
  }

  /* =================== registration card (regDetailCard) and enterprise brief (entBrief) =================== */
  /* 25/11 DEC-293: Remark from eBRS sits where the map was, after Province / District / Village. Display only; '-' when eBRS sends none.
     Mock values per enterprise (eBRS field name not known yet); ELN-2025-1007 and every enterprise not listed show '-'. */
  var REG_REMARK = {
    'ELN-2025-1001': { lo: 'ຍ້າຍທີ່ຕັ້ງສຳນັກງານໃຫຍ່ ມາຢູ່ບ້ານ ໂພນສີນວນ ແຕ່ 03/2026', en: 'Head office moved to Ban Phonsinuan from 03/2026' },
    'ELN-2025-1002': { lo: 'ສາຂາໂຮງງານ ຢູ່ເມືອງ ໄຊທານີ', en: 'Factory branch in Xaythany district' },
    'ELN-2024-1004': { lo: 'ທີ່ຢູ່ຕາມໃບອະນຸຍາດລົງທຶນ ເລກທີ 0412', en: 'Address as in investment licence No. 0412' },
    'ELN-2025-1005': { lo: 'ເຊົ່າອາຄານ ສັນຍາ 5 ປີ', en: 'Leased building, 5-year contract' },
    'ELN-2024-1008': { lo: 'ບໍ່ແຮ່ຢູ່ນອກເຂດບ້ານ ຕາມແຜນທີ່ຂອງກົມບໍ່ແຮ່', en: 'Quarry outside the village, per the Department of Mines map' }
  };
  function remarkOf(e) { var r = e.remark || REG_REMARK[e.id]; return r ? L(r) : '-'; }
  function remarkLbl() { return lang === 'lo' ? 'ໝາຍເຫດ' : 'Remark'; }
  // 01/12 (Black): Registered capital (current, after approved increases = e.cap) in the Registration column, right after Enterprise type; every screen with this card.
  D.en.regCapLbl = 'Registered capital'; D.lo.regCapLbl = 'ທຶນຈົດທະບຽນ';
  function capRow(e) { return [t('regCapLbl'), num(fmt(e.cap || 0) + ' LAK')]; }
  // A20 (06/11): registration status (eBRS) has its own values; upstream hard-coded the "Operating" pill.
  var RV_REG = { 'ACTIVE': ['p-ok', 'regActive'], 'SUSPENDED': ['p-warn', 'regSuspended'], 'UNDER-LIQUIDATION': ['p-warn', 'regLiquidation'],
    'DEACTIVATED': ['p-bad', 'regDeactivated'], 'MERGED': ['p-idle', 'regMerged'] };   // eBRS RegistrationObjectStatusId = REGISTER-RECORD-STATUS-<key>
  function regPill(e) {
    var k = RV_REG[e && e.regSt] ? e.regSt : 'ACTIVE', x = RV_REG[k];
    return '<span class="pill ' + x[0] + '" title="' + esc('REGISTER-RECORD-STATUS-' + k) + '">' + t(x[1]) + '</span>';
  }
  var REG_NOTE = '<div class="dn-note"><span class="dn-tag">รีวิว 06/11</span><span class="dn-txt">ค่าจำลอง - สถานะการจดทะเบียนจาก eBRS (RegistrationObjectStatusId ใน seed: ACTIVE, SUSPENDED, UNDER-LIQUIDATION, DEACTIVATED, MERGED) · แยกอิสระจากสถานะทุน (Capital status) · ยังต้องยืนยันรายการ code ทั้งหมดกับ eBRS (ผู้ใช้เอ่ยถึง Dissolved / Divided ด้วย แต่ไม่พบในข้อมูล) · Mock values - eBRS registration status, independent of the capital status; full code list still to confirm.</span></div>';
  // 01/12 (Black): Identity | Registration | Location in three columns (rgrid auto-fit drops to two, then one, on narrow screens).
  // replaces upstream regDetailCard + wraps from: review-2026-11-06 (eBRS pill), review-2026-11-08-z-capital-flow (Paid text of the finance row),
  // review-2026-11-09-zz-no-fin-row, no-tax-section-2026-11-19. 19/11 (Black): no "Tax & finance" section (no data source; the finance row went with it on 09/11).
  // 01/12 (Black, public page review): opt.remarkBottom moves Remark to a full-width row under the three columns (public detail page only).
  // 03/12 DEC-345 (public detail redesign): opt.pub = public detail page only. The names are the page title there, so they are left out of the card;
  // Identity = TIN, holder, entity type · Registration = date, status, capital · Location; Remark as an amber strip under the columns. Staff / Owner pages unchanged.
  // 03/12 (15:07 review): opt.head = html of a navy band put INSIDE the card, above its header (public detail page).
  // 03/12 (15:07 review): ISIC and Capital account removed from the registration card everywhere (public, staff / Owner card, entBrief).
  LU.idCard = LU.idCard || '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="11" r="2.5"/><path d="M14 10h4M14 14h4M6 16.5c.6-1.5 1.7-2 3-2s2.4.5 3 2"/>';
  LU.mapPin = LU.mapPin || '<path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>';
  function pubT(icon, title) { return '<span class="reg-pub-ic">' + luSvg(icon) + '</span>' + title; }   // public card: icon tile + title as the column heading
  /* 03/12 DEC-351: ISIC is back in the staff / Owner registration card (Registration column), from registration.isic[] = { code, nameLo, nameEn }
     (code sent separately by the backend; no parsing of the name). Order = API order. 04/12: card shows ONE line (first item, ellipsis) + "View all (n)";
     "View all (n)" opens a window (Code | Business activity, "Total n" bottom left, Close bottom right; no ×). Public detail page has no ISIC.
     Mock lists: ELN-2025-1016 = 15 activities (window), ELN-2025-1001 = 4 (in-card expand), every other enterprise = 2. */
  var ISIC_ALL = [
    ['10620', 'ການຜະລິດແປ້ງ ແລະຜະລິດຕະພັນແປ້ງ', 'Manufacture of starches and starch products'], ['01110', null, 'Growing of cereals (except rice), leguminous crops and oil seeds'],
    ['46300', null, 'Wholesale of food, beverages and tobacco'], ['47211', null, 'Retail sale of food in specialized stores'],
    ['01120', null, 'Growing of rice'], ['01610', null, 'Support activities for crop production'], ['10610', null, 'Manufacture of grain mill products'],
    ['10750', null, 'Manufacture of prepared meals and dishes'], ['10800', null, 'Manufacture of prepared animal feeds'],
    ['46200', null, 'Wholesale of agricultural raw materials and live animals'], ['49230', null, 'Freight transport by road'], ['52100', null, 'Warehousing and storage'],
    ['52240', null, 'Cargo handling'], ['70200', null, 'Management consultancy activities'], ['82920', null, 'Packaging activities']
  ].map(function (r) { return { code: r[0], nameLo: r[1], nameEn: r[2] }; });
  var ISIC_N = { 'ELN-2025-1016': 15, 'ELN-2025-1001': 4 };
  var ISIC_TXT = { isicLbl: ['ISIC', 'ISIC'], isicMore: ['Show {n} more', 'ສະແດງເພີ່ມ {n}'], isicLess: ['Show less', 'ສະແດງໜ້ອຍລົງ'], isicAll: ['View all ({n})', 'ເບິ່ງທັງໝົດ ({n})'],
    isicCode: ['Code', 'ລະຫັດ'], isicAct: ['Business activity', 'ກິດຈະກຳທຸລະກິດ'], isicTotal: ['Total', 'ລວມ'], isicClose: ['Close', 'ປິດ'] };
  Object.keys(ISIC_TXT).forEach(function (k) { D.en[k] = ISIC_TXT[k][0]; D.lo[k] = ISIC_TXT[k][1]; });
  function isicOf(e) { return ISIC_ALL.slice(0, ISIC_N[e.id] || 2); }
  function isicName(r) { return (lang === 'lo' ? (r.nameLo || r.nameEn) : (r.nameEn || r.nameLo)) || '-'; }
  function isicCell(e) {   // 04/12: ONE line in the card (first item, name cut with ellipsis, full name on hover) so the row is no taller than the others; "View all (n)" opens the window
    var list = isicOf(e);
    if (!list.length) return '-';
    var r = list[0], nm = isicName(r);
    return '<div class="isic-1"><span class="isic-c num">' + esc(r.code) + '</span><span class="isic-n" title="' + esc(nm) + '">' + esc(nm) + '</span>' +
      (list.length > 1 ? '<button type="button" class="isic-b" data-isicall="' + esc(e.id) + '" aria-haspopup="dialog">' + t('isicAll').replace('{n}', list.length) +
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path></svg></button>' : '') + '</div>';
  }
  function isicModal(e) {
    if (S.isicModal !== e.id) return '';
    var list = isicOf(e);
    return '<div class="isic-ov"><button type="button" class="isic-bg" data-isicclose="1" aria-label="' + esc(t('isicClose')) + '"></button>' +
      '<div class="isic-dlg" role="dialog" aria-modal="true" aria-labelledby="isicT"><div class="isic-dh"><h2 id="isicT">ISIC</h2><div>' + esc(lang === 'lo' ? e.name : (e.nameEn || e.name)) + '</div></div>' +
      '<div class="isic-db"><table><thead><tr><th class="isic-tc">' + t('isicCode') + '</th><th>' + t('isicAct') + '</th></tr></thead><tbody>' +
      list.map(function (r) { return '<tr><td class="isic-tc num">' + esc(r.code) + '</td><td>' + esc(isicName(r)) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<div class="isic-df"><span>' + t('isicTotal') + ' <b class="num">' + list.length + '</b></span><button type="button" class="isic-close" data-isicclose="1">' + t('isicClose') + '</button></div></div></div>';
  }
  var _bindIsic = bind;
  bind = function () {
    _bindIsic();
    document.querySelectorAll('[data-isicmore]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); var id = b.dataset.isicmore; S.isicOpen = S.isicOpen === id ? null : id; render(); }; });
    document.querySelectorAll('[data-isicall]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.isicModal = b.dataset.isicall; render(); }; });
    document.querySelectorAll('[data-isicclose]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); S.isicModal = null; render(); }; });
  };

  regDetailCard = function (e, opt) {
    var rb = !!(opt && opt.remarkBottom);
    var pm = PROV_META[e.prov.lo] || PROV_META['ນະຄອນຫຼວງວຽງຈັນ'];
    var district = e.district ? L(e.district) : L(pm.district), village = e.village ? L(e.village) : L(pm.village);
    if (opt && opt.pub) {
      return '<div class="card reg-pub">' + (opt.head || '') + '<div class="h"><h3>' + t('regCardTitle') + '</h3>' +
        '<span style="margin-left:auto;font-size:11px;color:var(--muted)">' + t('mapSyncedAt') + ' 09:15</span></div>' +
        '<div class="rgrid reg-pub-g"><div class="rcol">' +
        sec(pubT('idCard', t('secIdentity')), [[t('regNo'), num(e.id)], [t('repLbl'), e.rep || '-'], [t('entType'), L(e.type)]]) +
        '</div><div class="rcol">' +
        sec(pubT('fileText', t('secRegistration')), [[t('cRegD'), num(e.reg)], [t('regStatusLbl'), regPill(e) + REG_NOTE], capRow(e)]) +
        '</div><div class="rcol">' +
        sec(pubT('mapPin', t('secLocation')), [[t('cProv'), L(e.prov)], [t('districtLbl'), district], [t('villageLbl'), village]]) +
        '</div></div><div class="reg-rmk reg-pub-rmk"><div class="reg-rmk-k">' + remarkLbl() + '</div><div class="reg-rmk-v">' + remarkOf(e) + '</div></div></div>';
    }
    return '<div class="card" style="margin-bottom:14px"><div class="h"><h3>' + t('regCardTitle') + '</h3>' +
      '<span style="margin-left:auto;font-size:11px;color:var(--muted)">' + t('mapSyncedAt') + ' 09:15</span></div>' +
      '<div class="c"><div class="rgrid"><div class="rcol">' +
      sec(t('secIdentity'), [[t('regNo'), num(e.id)], [t('nameLoLbl'), e.name], [t('nameEnLbl'), e.nameEn || '-'], [t('repLbl'), e.rep || '-']]) +
      '</div><div class="rcol">' +
      sec(t('secRegistration'), [[t('cRegD'), num(e.reg)], [t('regStatusLbl'), regPill(e) + REG_NOTE], [t('entType'), L(e.type)], capRow(e), [t('isicLbl'), isicCell(e)]]) +
      '</div><div class="rcol">' +
      sec(t('secLocation'), [[t('cProv'), L(e.prov)], [t('districtLbl'), district], [t('villageLbl'), village]].concat(rb ? [] : [[remarkLbl(), remarkOf(e)]])) +
      '</div></div>' + (rb ? '<div class="reg-rmk"><div class="reg-rmk-k">' + remarkLbl() + '</div><div class="reg-rmk-v">' + remarkOf(e) + '</div></div>' : '') + '</div></div>' + isicModal(e);
  };
  // replaces upstream entBrief + wraps from: review-2026-11-06 (eBRS pill), no-tax-section-2026-11-19. 24/11 DEC-263: no map and no map link; Location is text only.
  entBrief = function (e) {
    var open = !!S.entOpen;
    var pm = PROV_META[e.prov.lo] || PROV_META['ນະຄອນຫຼວງວຽງຈັນ'];
    var body = open
      ? '<div class="rgrid rgrid2" style="margin-top:-18px">' +
        sec(t('secIdentity'), [[t('regNo'), num(e.id)], [t('nameLoLbl'), e.name], [t('nameEnLbl'), e.nameEn || '-'], [t('repLbl'), e.rep || '-']]) +
        sec(t('secRegistration'), [[t('cRegD'), num(e.reg)], [t('regStatusLbl'), regPill(e)], [t('entType'), L(e.type)], capRow(e), [t('isicLbl'), isicCell(e)]]) +
        sec(t('secLocation'), [[t('cProv'), L(e.prov)], [t('districtLbl'), e.district ? L(e.district) : L(pm.district)], [t('villageLbl'), e.village ? L(e.village) : L(pm.village)], [remarkLbl(), remarkOf(e)]]) + '</div>'
      : '<div class="pv"><div><span class="k">' + t('regNo') + '</span><span class="v">' + e.id + '</span></div>' +
        '<div><span class="k">' + t('entNameLbl') + '</span><span class="v">' + (lang === 'lo' ? e.name : (e.nameEn || e.name)) + '</span></div>' +
        '<div><span class="k">' + t('regStatusLbl') + '</span>' + regPill(e) + '</div></div>';
    return '<div class="card"><div class="h"><h3>' + t('regCardTitle') + '</h3>' +
      '<span style="margin-left:auto;font-size:11px;color:var(--muted)">' + t('mapSyncedAt') + ' 09:15</span>' + tglBtn('data-tglent="1"', open) + '</div>' +
      '<div class="c">' + body + '</div></div>' + (open ? isicModal(e) : '');
  };
  /* 24/11 DEC-263 (no map anywhere, replaces DEC-214): the registration card has no map, so the upstream map mount does nothing.
     Kept as a no-op because upstream render() still calls mountRegMap after each render. */
  mountRegMap = function () {
    if (regMapInst) { try { regMapInst.remove(); } catch (x) { /* old Leaflet instance */ } regMapInst = null; }
  };

  /* =================== penalties card =================== */
  function pens(e) { return S.invs.filter(function (x) { return x.ent === e.id && x.kind === 'penalty'; }).sort(function (a, b) { return (a.tr || '').localeCompare(b.tr || '') || (a.tier || 0) - (b.tier || 0); }); }
  function tierLbl(iv) { return iv.tier ? t(iv.tier === 1 ? 'rvTier1' : 'rvTier2') : L(iv.title); }
  function penHead(cls) { return '<div class="card' + cls + '" style="margin-bottom:16px"><div class="h"><h3>' + t('penTab') + '</h3></div><div class="c" style="padding:12px 0 0">'; }
  // read-only (P9 penalty rules: one invoice per tier per tranche)
  function roPenCard(e) {
    var rows = pens(e).map(function (iv) {
      return '<tr><td style="padding-left:16px" class="num">' + iv.id + '</td><td>' + tierLbl(iv) + '</td><td>' + (X.tr ? X.tr.label(e, iv.tr) : '-') + '</td>' +
        '<td class="r num">' + fmt(iv.amt) + '</td><td class="num">' + iv.due + '</td><td class="r" style="padding-right:16px">' + rvInvPill(iv) + '</td></tr>';
    }).join('');
    if (!rows) return '';
    return penHead('') +
      '<table><thead><tr><th style="padding-left:16px">' + t('cRef') + '</th><th>' + t('rvTierCol') + '</th><th>' + t('trCol') + '</th>' +
      '<th class="r">' + t('cAmt') + ' (LAK)</th><th>' + t('cDue') + '</th><th class="r" style="padding-right:16px">' + t('cStatus') + '</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
  }
  // Maker: "Upload proof of payment" is the only action (16/11 DEC-099)
  function makerPenCard(e) {
    var rows = pens(e).map(function (iv) {
      var W = window.__rcmsWr, wopen = W && iv.wr && iv.status === 'PENDING' && (iv.wr.st === 'REQUESTED' || iv.wr.st === 'CHECKED');   // 03/12 DEC-354: no buttons while a waive request is open
      var act = iv.status === 'PENDING' && !wopen ? '<span class="pw-acts">' + (W ? W.makerAct(iv) : '') + '<button class="btn ghost sm" data-pproof="' + iv.id + '">' + luSvg('upload') + t('ppBtn') + '</button></span>' : '';
      return '<tr class="pw-row" data-wrinfo="' + iv.id + '"><td style="padding-left:16px" class="num">' + iv.id + '</td><td>' + tierLbl(iv) + '</td><td>' + esc(window.__rcmsPw.trLbl(e, iv)) + '</td>' +   // 03/12: row = info modal (Close only); no waive lines
        '<td class="r num">' + fmt(iv.amt) + '</td><td class="num">' + iv.due + '</td><td class="r">' + (W ? W.pill(iv) : rvInvPill(iv)) + X.ppRejHint(iv) + '</td><td class="r pw-act" style="padding-right:16px">' + act + '</td></tr>';
    }).join('');
    if (!rows) return '';
    return penHead(' pw-card') +
      '<div class="pw-note">' + luSvg('info') + '<span>' + t('ppWalkin') + '</span></div>' +
      '<table><thead><tr><th style="padding-left:16px">' + t('cRef') + '</th><th>' + t('rvTierCol') + '</th><th>' + t('trCol') + '</th><th class="r">' + t('cAmt') + ' (LAK)</th><th>' + t('cDue') + '</th><th class="r">' + t('cStatus') + '</th><th class="r" style="padding-right:16px">' + t('pwAction') + '</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
  }
  function penSection(e) {
    if (S.role === 'maker') return X.invCard ? '' : makerPenCard(e);   // 21/12 DEC-382: no Penalties card for the Maker; it gets the Owner's My Invoices & Receipts card at the bottom of the page (see vDetail)
    // 17/11 DEC-157: Checker / Approver get the waive card of the review page; DEC-215 (19/11): only the Checker waives, the Approver's card is read-only
    if ((S.role === 'checker' || S.role === 'approver') && !S.ro) return window.__rcmsPw.penCard(e, S.role === 'approver', true);
    return roPenCard(e);
  }

  /* =================== the page =================== */
  // Maker notes under the capital summary: one line per overdue unpaid tranche (shared/tranches.js overHead) + certificate note; past day 180 (DEC-071) the suspension line
  function makerNotes(e) {
    if (e.status !== 'OVERDUE') return [];
    var d = X.tr ? X.tr.overDays(e) : Math.max(0, -daysLeft(e.due));
    return [{ tone: 'bad', text: (X.tr ? X.tr.overHead(e) : '') + ' ' + t('rvCert') + (d > 180 ? '<br>' + t('rvOver120') : '') }]
      .concat(X.penLocked(e) && e.cap - e.paid > 0 ? [{ tone: 'bad', text: t('mkPenBlock') }] : []);   // DEC-259: why the declare button is locked
  }
  Object.assign(D.en, { mkPenBlock: 'Unpaid penalty — every penalty invoice must be paid (upload the proof in My Invoices & Receipts) before a capital payment can be declared' });
  Object.assign(D.lo, { mkPenBlock: 'ມີຄ່າປັບຄ້າງຊຳລະ — ຕ້ອງຊຳລະໃບແຈ້ງໜີ້ຄ່າປັບທຸກໃບ (ອັບໂຫຼດຫຼັກຖານໃນ ໃບແຈ້ງໜີ້ ແລະ ໃບຮັບເງິນ) ກ່ອນແຈ້ງຊຳລະທຶນ' });
  // replaces base vDetail (shared/capital-common.js 06/11) + wraps from: zzzzzzzzzz-penalty-waive (Maker proof button), zzzzzzzzzzzz-moic-1611 (certificates),
  // zzzzzzzzzzzzzzzz-review-1711 (Checker / Approver waive card, external crumb), zzzzzzzzzzzzzzzzzzz-approve-sign-split (certificates card),
  // dec215-216 (Approver penalties read-only), dec208-shareholders (holding card). No other file wraps it (23/11 stage B6: the Maker's rejected-proof hint = window.__rcmsRv.ppRejHint, screens/penalty-proofs.js).
  vDetail = function () {
    var e = ent(S.sel), pend = pendingOf(e.id);
    var payBtn = (e.status !== 'COMPLETED' && S.role === 'maker') ? (e.rvRet ? ''
      : X.penLocked(e) ? '<button class="btn" disabled title="' + esc(t('mkPenBlock')) + '">' + t('addPaymentBtn') + '</button>'   // 01/12 D4, DEC-259: an unpaid penalty blocks a declaration at the counter too (the Owner page already locked it)
      : (pend && e.cap - e.paid - X.pendSum(e) <= 0)
        ? '<button class="btn ghost" disabled>' + X.waitTxt(pend) + '</button>'
        : '<button class="btn" data-pay="1">' + t('addPaymentBtn') + '</button>')
      : '';
    // 08/11: "Print data / certificate" only once capital is complete (other staff roles). 18/12 DEC-378: not for the Checker (the Approver keeps it).
    // 18/12 DEC-378: the Maker gets "Request certificate" in its place, same button, rules and slip flow as the Owner (X.ownerCertAct, modals in screens/owner-invoices.js), after the Declare button
    var cert = S.role === 'maker' ? (X.ownerCertAct ? X.ownerCertAct(e) : '') : '';
    var acts = S.role === 'maker' ? (cert ? (payBtn ? payBtn + ' ' + cert : cert) : payBtn)
      : (e.status === 'COMPLETED' && S.role !== 'checker' ? '<button class="btn ghost" data-soon="' + t('printData') + '">' + luSvg('printer') + t('printData') + '</button>' : '') + payBtn;
    var inner = X.statusBanner(e) + capSummary(e, acts, S.role === 'maker' ? makerNotes(e) : []) +
      regDetailCard(e).replace('<div class="card" style="margin-bottom:14px">', '<div class="card" style="margin-bottom:16px">') + penSection(e) + X.shHolding(e) + (X.tr ? X.tr.listCard(e) : '') + historySection(e) + (X.adCard ? X.adCard(e) : '') + (S.role === 'maker' && X.invCard ? X.invCard(e, true) : '');   /* 22/12 14:59 DEC-401: Additional documents above My Invoices & Receipts (reverts DEC-393) */   // 21/12 DEC-381: Additional documents card under Capital & History (staff only, screens/additional-docs.js)   // DEC-290: shareholders card directly above the read-only Capital tranches card (was the certificates card)
    // 17/11: the external (read-only) portal goes back to the portal
    return shell(e.name, [t('ent'), S.role === 'external' ? 'portal' : 'ent'], inner, '', e.nameEn ? e.nameEn + ' · <span class="num">' + e.id + '</span>' : '<span class="num">' + e.id + '</span>');
  };
})();

/* Mockup chrome: top-centre badge, Thai design-notes popover. Classic script; runs once at load. */
(function () {
  var b = document.createElement('div');
  b.className = 'd2b'; b.id = 'd2-badge';
  b.innerHTML = '<span class="d2b-t" id="d2-badge-t">RCMS mockup<span class="d2b-long"> · 1 บัญชีมีได้หลายบริษัท (DEC-126)</span></span>' +
    '<button type="button" id="d2-cases-btn" class="d2b-cases">' + (window.__rcmsLu ? '<span class="d2b-ic">' + window.__rcmsLu('clipboardList') + '</span>' : '') + 'เลือกเคส</button>' +
    '<span class="d2b-sep">|</span><button type="button" id="d2-notes-btn">โน้ตดีไซน์</button>';
  var n = document.createElement('div');
  n.className = 'd2n'; n.id = 'd2-notes';
  n.innerHTML =
    '<button type="button" class="d2n-x" id="d2-notes-x" aria-label="ปิด">✕</button>' +
    '<h3>โน้ตดีไซน์ · 1 บัญชีมีได้หลายบริษัท</h3>' +
    '<p><b>16/11 DEC-126 (พี่บอล):</b> Owner 1 บัญชีมีได้หลายบริษัท แทน DEC-017 · ดีไซน์แบบ 1 บัญชี : 1 บริษัท ถูกลบออกจาก mockup แล้ว (17/11)</p>' +
    '<h4>ลักษณะของดีไซน์นี้</h4><ul>' +
    '<li>ตอนสมัคร (ขั้น 3 ของ Owner) กรอกบริษัทแรก และกด "+ เพิ่มวิสาหกิจอีก" เพื่อกรอกบริษัทที่ 2-5 ได้ทันที (แต่ละบริษัทมีเลขทะเบียน ประเภท และเอกสารของตัวเอง ตรวจเลขทะเบียนซ้ำ) หรือจะเพิ่มทีหลังเข้าระบบด้วยปุ่ม "+ เพิ่มวิสาหกิจ" ก็ได้</li><li>บริษัทที่ 2 เป็นต้นไปที่กรอกตอนสมัครจะกลายเป็นคำขอเชื่อมบริษัทที่ Checker ตรวจ เหมือนกับที่เพิ่มหลังเข้าระบบ</li>' +
    '<li>หน้าแรกของ Owner (DEC-126): มีบริษัทเดียว → เข้าหน้ารายละเอียดบริษัทนั้นเลย (มีปุ่ม "+ เพิ่มวิสาหกิจ") · มี 2 บริษัทขึ้นไป → รายการบริษัทให้เลือก + รายการคำขอเชื่อม (รอตรวจ / ถูกตีกลับ พร้อมเหตุผล) และเมื่ออนุมัติแล้วบริษัทจะขึ้นเป็นแถวปกติ</li>' +
    '<li>หน้าเพิ่มบริษัท: เลขทะเบียน + ประเภทวิสาหกิจ + เอกสารตามประเภท (ใช้ชุดเดียวกับขั้นตอน 3 ตอนสมัคร) ไม่มีขั้น OTP อีเมล</li>' +
    '<li>ปุ่ม "เลือกเคส" ด้านบนพาไปจอของแต่ละเคส (ทุก role ทุกสถานะ) · รายการจอทั้งหมดอยู่ที่ปุ่ม "รายการจอ" มุมล่าง</li>' +
    '<li>ฝั่ง Checker มีแท็บใหม่ "คำขอเชื่อมวิสาหกิจ" สำหรับตรวจเอกสาร อนุมัติ หรือตีกลับพร้อมเหตุผล</li>' +
    '</ul>' +
    '<h4>คำถามที่ยังไม่มีข้อสรุป</h4><ul>' +
    '<li>ใครเป็นผู้อนุมัติคำขอเชื่อมบริษัท: Checker / Admin / อัตโนมัติผ่านการจับคู่ข้อมูลจาก eBRS (เลขทะเบียน + CID ของกรรมการ)</li>' +
    '<li>บริษัทเดียวผูกกับหลายบัญชีได้หรือไม่ (เช่น กรรมการหลายคน หรือผู้ทำบัญชี)</li>' +
    '<li>เจ้าของบัญชียกเลิกการเชื่อมบริษัท (unlink) เองได้หรือไม่</li></ul>' +
    '<div class="d2n-as"><b>สมมติฐานในโมเดลนี้:</b> Checker เป็นผู้ตรวจคำขอเชื่อมบริษัท — ยังไม่ได้ยืนยัน</div>';
  document.body.appendChild(b);
  document.body.appendChild(n);
  var c = document.createElement('div');
  c.className = 'd2c'; c.id = 'd2-cases';
  document.body.appendChild(c);
  function esc(s) { return String(s).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); }
  function icon(k) { return window.__rcmsLu ? '<span class="d2c-ic">' + window.__rcmsLu(k) + '</span>' : ''; }
  function curHash() { var h = decodeURIComponent((location.hash || '').replace(/^#/, '')).split('@'); return { id: h[0], en: h[1] === 'en' }; }
  function caseGroups() {
    var base = (window.RCMS_CASES || []).slice(), rv = (window.__rcmsRv && window.__rcmsRv.caseGroups) || [];
    var mid = rv.map(function (g) { return ['Owner · ' + g[0], 'wallet', g[1].map(function (e) { return [e[1], e[2]]; })]; });
    return base.slice(0, 2).concat(mid, base.slice(2));
  }
  function renderCases() {
    var cur = curHash(), suffix = cur.en ? '@en' : '';
    c.innerHTML =
      '<button type="button" class="d2n-x" id="d2-cases-x" aria-label="ปิด">✕</button>' +
      '<h3>เลือกเคสตัวอย่าง</h3><p class="d2c-hint">กดเพื่อเปิดจอของเคสนั้น · ภาษาตามจอที่เปิดอยู่</p>' +
      '<div class="d2c-today"><b>flow ใหม่วันนี้ (04/12)</b> ป้ายสีเขียว = flow ใหม่ · ขีดฆ่า = ตัดออกแล้ว ยังเก็บไว้ดูแต่กดไม่ได้</div>' +
      caseGroups().map(function (g) {
        // 03/12: e[2] 'new' = flow of today (badge), 'old' = no longer in the flow (struck through, not a link); g[3] 'new' = highlighted group
        return '<div class="d2c-g' + (g[3] === 'new' ? ' d2c-gnew' : '') + '"><div class="d2c-gh">' + icon(g[1]) + esc(g[0]) + '</div><div class="d2c-chips">' +
          g[2].map(function (e) {
            if (e[2] === 'old') return '<span class="d2c-chip d2c-off" aria-disabled="true" title="ตัดออกแล้ว 03/12 (ไม่อยู่ใน flow แล้ว)"><span class="d2c-tag d2c-tag-old">ตัดออก</span><s>' + esc(e[1]) + '</s></span>';
            return '<a class="d2c-chip' + (e[0] === cur.id ? ' d2c-on' : '') + '" href="#' + esc(e[0]) + suffix + '">' + (e[2] === 'new' ? '<span class="d2c-tag">ใหม่ ' + ((/ใหม่ (\d\d\/\d\d)/.exec(g[0]) || [0, '03/12'])[1]) + '</span>' : '') + esc(e[1]) + '</a>';
          }).join('') +
          '</div></div>';
      }).join('') +
      '<div class="d2c-foot"><button type="button" id="d2-cases-all">ดูทุกจอ (' + ((window.RCMS_SCREENS || []).length) + ' จอ)</button></div>';
  }
  function toggle(on) { n.className = 'd2n' + (on ? ' d2n-open' : ''); if (on) toggleCases(false); }
  function isOpen() { return n.className.indexOf('d2n-open') >= 0; }
  function toggleCases(on) {
    if (on) { renderCases(); toggle(false); }
    c.className = 'd2c' + (on ? ' d2c-open' : '');
  }
  function casesOpen() { return c.className.indexOf('d2c-open') >= 0; }
  document.getElementById('d2-badge-t').addEventListener('click', function () { toggle(!isOpen()); });
  document.getElementById('d2-notes-btn').addEventListener('click', function () { toggle(!isOpen()); });
  document.getElementById('d2-notes-x').addEventListener('click', function () { toggle(false); });
  document.getElementById('d2-cases-btn').addEventListener('click', function (ev) { ev.stopPropagation(); toggleCases(!casesOpen()); });
  c.addEventListener('click', function (ev) {
    var t = ev.target.closest ? ev.target : null; if (!t) return;
    if (t.closest('#d2-cases-x')) toggleCases(false);
    else if (t.closest('.d2c-chip')) toggleCases(false);   // the hash change itself opens the screen (screens.js)
    else if (t.closest('#d2-cases-all')) { toggleCases(false); var f = document.getElementById('scr-fab'); if (f) f.click(); }
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { toggleCases(false); toggle(false); } });
  document.addEventListener('click', function (ev) {
    if (casesOpen() && !c.contains(ev.target) && !b.contains(ev.target)) toggleCases(false);
  });
})();

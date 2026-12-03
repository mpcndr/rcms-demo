/* core/build-stamp.js - Build stamp chip + "newer build" check (window.__rcmsBuildCheck; render() in shell/render.js repaints the notice through window.__rcmsBuildNote).
   Load order: build-order.json. Each "// ==== from patches/<file>" section is code moved from that old patch file (23/11, no logic change);
   a section marked "(part)" is one piece of a split file, and "dup" helpers in it are copies of tiny helpers of that old file. */
// ==== from patches/review-2026-11-09-build-stamp.js ====
/* Shared patch (both designs): 09/11 build stamp chip + "new version available" notice.
   Build id comes from window.__RCMS_BUILD ({id,label,short}, injected by build.mjs). Over http(s) the page polls
   version.json (written by deploy.sh) and offers a Refresh when the deployed id differs from this page's id.
*/
(function () {
  var B = window.__RCMS_BUILD;
  if (!B) return;
  Object.assign(D.en, { bsNew: 'A newer version of this mockup is available ({label}).', bsRefresh: 'Refresh', bsCopied: 'Copied' });
  Object.assign(D.lo, { bsNew: 'ມີເວີຊັນໃໝ່ຂອງ mockup ນີ້ ({label}).', bsRefresh: 'ໂຫຼດໃໝ່', bsCopied: 'ສຳເນົາແລ້ວ' });

  var chip = null, note = null, latest = null, dismissedId = null;

  function mount() {
    if (chip || !document.body) return;
    chip = document.createElement('button');
    chip.type = 'button'; chip.className = 'bs-chip';
    chip.textContent = 'Build ' + B.short;
    chip.title = B.label;
    chip.addEventListener('click', function () {
      var done = function () { chip.textContent = t('bsCopied'); setTimeout(function () { chip.textContent = 'Build ' + B.short; }, 1200); };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(B.label).then(done, fallback); return; }
      } catch (e) { /* fall through */ }
      fallback();
      function fallback() {
        var ta = document.createElement('textarea'); ta.value = B.label; ta.style.cssText = 'position:fixed;opacity:0;left:0;top:0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (e) { /* ignore */ }
        ta.remove(); done();
      }
    });
    document.body.appendChild(chip);
  }

  function paintNote() {
    var show = latest && latest.id !== B.id && latest.id !== dismissedId;
    if (!show) { if (note) { note.remove(); note = null; } return; }
    if (!note) {
      note = document.createElement('div'); note.className = 'bs-note'; note.setAttribute('role', 'status');
      document.body.appendChild(note);
    }
    var label = String(latest.label || latest.id).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
    note.innerHTML = '<span>' + t('bsNew').replace('{label}', label) + '</span>' +
      '<button type="button" class="bs-go">' + t('bsRefresh') + '</button>' +
      '<button type="button" class="bs-x" aria-label="Close">×</button>';
    note.querySelector('.bs-go').onclick = function () { location.reload(); };
    note.querySelector('.bs-x').onclick = function () { dismissedId = latest.id; paintNote(); };
  }

  function check() {
    if (!/^https?:$/.test(location.protocol) || typeof fetch !== 'function') return;
    fetch('version.json?_=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || typeof j.id !== 'string' || !j.id) return;
      latest = j; paintNote();
    }).catch(function () { /* ignore */ });
  }
  window.__rcmsBuildCheck = check;

  window.__rcmsBuildNote = function () { if (note) paintNote(); };   // called at the end of render() (shell/render.js)

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  check();
  setInterval(check, 60000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') check(); });
})();

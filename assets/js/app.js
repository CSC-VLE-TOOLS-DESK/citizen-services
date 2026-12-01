/* Citizen Services - standalone engine. Pages: home, service (customer file), register, rates.
   All data stays in this browser: small data in localStorage, documents and photos in IndexedDB. */
(function () {
  'use strict';
  var S = window.SERVICES || [], DOCS = window.DOCS || {}, FORMS = window.FORMS || { common: [], cats: {}, svc: {} };
  var RK = 'cs_rates', JK = 'cs_jobs', CK = 'cs_centre', ST = ['Received', 'Processing', 'Completed', 'Delivered', 'Rejected'];
  var body = document.body, app = document.getElementById('app'), ROOT = body.getAttribute('data-root') || '';
  function $(q, r) { return (r || app).querySelector(q); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ld(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function sv(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast('Could not save in this browser', true); return false; } }
  function num(v) { v = parseFloat(v); return isFinite(v) && v > 0 ? v : 0; }
  function inr(v) { return '₹' + Number(v).toLocaleString('en-IN'); }
  function find(id) { return S.filter(function (x) { return x.id === id; })[0]; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function csvCell(v) { v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }
  function maskAadhaar(v) { var d = String(v || '').replace(/\D/g, ''); return d.length >= 4 ? 'XXXX XXXX ' + d.slice(-4) : (v ? 'XXXX' : ''); }
  function safeName(s) { return String(s).replace(/[^a-z0-9._-]+/gi, '_').replace(/^_+|_+$/g, '').slice(0, 60) || 'file'; }
  var tt;
  function toast(m, bad) {
    var t = document.querySelector('.toast'); if (t) t.remove(); clearTimeout(tt);
    t = document.createElement('div'); t.className = 'toast' + (bad ? ' bad' : ''); t.setAttribute('role', 'status'); t.textContent = m; document.body.appendChild(t);
    tt = setTimeout(function () { t.remove(); }, 3000);
  }
  function download(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); }
  function printHTML(inner) {
    var f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0;visibility:hidden'; document.body.appendChild(f);
    var d = f.contentWindow.document; d.open(); d.write(inner); d.close();
    f.contentWindow.focus(); setTimeout(function () { f.contentWindow.print(); setTimeout(function () { f.remove(); }, 2000); }, 400);
  }
  function loadScript(src) { return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = function () { rej(new Error('Could not load ' + src)); }; document.head.appendChild(s); }); }
  function dataURL(blob) { return new Promise(function (res) { if (!blob) return res(''); var r = new FileReader(); r.onload = function () { res(r.result); }; r.readAsDataURL(blob); }); }
  var CATS = []; S.forEach(function (x) { if (CATS.indexOf(x.cat) < 0) CATS.push(x.cat); });

  /* ---------- IndexedDB (customer files) ---------- */
  var DB = null;
  function db() { return DB || (DB = new Promise(function (res, rej) { var r = indexedDB.open('cs_files', 1); r.onupgradeneeded = function () { r.result.createObjectStore('cases', { keyPath: 'id' }); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; })); }
  function tx(mode, fn) { return db().then(function (d) { return new Promise(function (res, rej) { var t = d.transaction('cases', mode), q = fn(t.objectStore('cases')); t.oncomplete = function () { res(q && q.result); }; t.onerror = t.onabort = function () { rej(t.error); }; }); }); }
  var Cases = { get: function (id) { return tx('readonly', function (s) { return s.get(id); }); }, put: function (c) { return tx('readwrite', function (s) { return s.put(c); }); }, del: function (id) { return tx('readwrite', function (s) { return s.delete(id); }); } };

  /* ---------- images and camera ---------- */
  function loadImg(blob) { return new Promise(function (res, rej) { var u = URL.createObjectURL(blob), i = new Image(); i.onload = function () { URL.revokeObjectURL(u); res(i); }; i.onerror = function () { URL.revokeObjectURL(u); rej(new Error('Not a readable image')); }; i.src = u; }); }
  function jpg(c, q) { return new Promise(function (r) { c.toBlob(r, 'image/jpeg', q); }); }
  async function shrink(blob, maxKB) {
    var img = await loadImg(blob), s = Math.min(1, 1600 / Math.max(img.width, img.height)), w = Math.round(img.width * s), h = Math.round(img.height * s), c = document.createElement('canvas');
    function draw() { c.width = w; c.height = h; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h); }
    draw(); var q = 0.85, b = await jpg(c, q), g = 0;
    if (maxKB) { while (b.size > maxKB * 1024 && g++ < 16) { if (q > 0.45) q -= 0.1; else { w = Math.round(w * 0.85); h = Math.round(h * 0.85); draw(); } b = await jpg(c, q); } }
    return b;
  }
  async function passportPhoto(blob) { // crop to 35:45 and 413x531 px
    var img = await loadImg(blob), r = 35 / 45, sw = img.width, sh = img.height, cw, ch;
    if (sw / sh > r) { ch = sh; cw = sh * r; } else { cw = sw; ch = sw / r; }
    var c = document.createElement('canvas'); c.width = 413; c.height = 531; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 413, 531);
    x.drawImage(img, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 0, 413, 531); return jpg(c, 0.92);
  }
  function camera(kind) { // kind: 'photo' (front camera, guide) or 'doc' (rear camera). Resolves Blob or null.
    return new Promise(function (resolve) {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast('Camera is not available here. Use Upload instead.', true); return resolve(null); }
      var facing = kind === 'photo' ? 'user' : 'environment', stream = null;
      var o = document.createElement('div'); o.className = 'cam'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Camera');
      o.innerHTML = '<div class="vw"><video autoplay playsinline muted></video>' + (kind === 'photo' ? '<div class="guide"></div>' : '') + '</div><div class="btn-row"><button class="btn" data-a="snap" type="button">Capture</button><button class="btn-line" data-a="flip" type="button" style="background:#fff">Switch camera</button><button class="btn-line" data-a="x" type="button" style="background:#fff">Cancel</button></div><p style="color:#fff;font-size:13px;margin:0">' + (kind === 'photo' ? 'Face inside the frame, plain light background.' : 'Keep the document flat and fully inside the picture.') + '</p>';
      document.body.appendChild(o); var v = o.querySelector('video');
      function stop() { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); }
      function done(b) { stop(); o.remove(); resolve(b); }
      function start() { stop(); navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: facing }, width: { ideal: 1920 } }, audio: false }).then(function (s) { stream = s; v.srcObject = s; }).catch(function () { toast('Camera permission was not given. Use Upload instead.', true); done(null); }); }
      o.onclick = function (e) {
        var a = e.target.getAttribute && e.target.getAttribute('data-a'); if (!a) return;
        if (a === 'x') done(null);
        else if (a === 'flip') { facing = facing === 'user' ? 'environment' : 'user'; start(); }
        else if (a === 'snap') {
          if (!v.videoWidth) { toast('Camera is still starting', true); return; }
          var c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0);
          jpg(c, 0.92).then(done);
        }
      };
      start();
    });
  }

  /* ---------- HOME ---------- */
  function home() {
    var rates = ld(RK, {}), cat = '';
    app.innerHTML = '<div class="field"><label for="q" class="hint">Search a service</label><input id="q" type="search" placeholder="Aadhaar, PAN, passport, licence…" autocomplete="off"></div>' +
      '<div class="chips" id="ch"></div><div class="count" id="ct"></div><div class="grid" id="gr"></div><p class="empty" id="em" hidden>No service found. Try another word.</p>';
    $('#ch').innerHTML = ['All'].concat(CATS).map(function (c) { return '<button class="chip" type="button" aria-pressed="' + (c === 'All') + '" data-c="' + esc(c) + '">' + esc(c) + ' (' + (c === 'All' ? S.length : S.filter(function (x) { return x.cat === c; }).length) + ')</button>'; }).join('');
    function draw() {
      var q = $('#q').value.trim().toLowerCase();
      var r = S.filter(function (x) { return (!cat || x.cat === cat) && (!q || (x.name + ' ' + x.cat).toLowerCase().indexOf(q) > -1); });
      $('#ct').textContent = r.length + ' of ' + S.length + ' services';
      $('#em').hidden = r.length > 0;
      $('#gr').innerHTML = r.map(function (x) {
        var t = num((rates[x.id] || {}).g) + num((rates[x.id] || {}).s);
        var P = (window.PORTALS || {})[x.id] || ['📄', '', ''], u = P[1] ? '<a class="go" href="' + esc(P[1]) + '" target="_blank" rel="noopener noreferrer">🌐 ' + esc(P[2] || 'Official site') + '</a>' : '';
        return '<div class="sc"><div class="ic" aria-hidden="true">' + P[0] + '</div><span><span class="n">' + x.n + '</span><b>' + esc(x.name) + '</b></span><span class="hint">' + esc(x.cat) + '</span>' + (t ? '<span class="f">Fee: ' + inr(t) + '</span>' : '<span class="hint">Fee: on enquiry</span>') + '<div class="acts">' + u + '<a class="fill" href="' + ROOT + 'services/' + x.id + '.html">📝 Fill form here</a></div></div>';
      }).join('');
    }
    $('#ch').onclick = function (e) { var b = e.target.closest('.chip'); if (!b) return; cat = b.getAttribute('data-c') === 'All' ? '' : b.getAttribute('data-c'); [].forEach.call(document.querySelectorAll('.chip'), function (c) { c.setAttribute('aria-pressed', c === b); }); draw(); };
    $('#q').oninput = draw; draw();
  }

  /* ---------- SERVICE: customer file ---------- */
  function service() {
    var id = body.getAttribute('data-service'), svc = find(id);
    if (!svc) { app.innerHTML = '<p class="err">Service not found.</p>'; return; }
    var docsList = DOCS[svc.cat] || [], fields = (FORMS.common || []).concat((FORMS.cats || {})[svc.cat] || [], (FORMS.svc || {})[id] || []);
    var seen = {}; fields = fields.filter(function (f) { if (seen[f.k]) return false; seen[f.k] = 1; return true; });
    var rate = ld(RK, {})[id] || {}, cid = new URLSearchParams(location.search).get('case') || '';
    var C = { id: '', svc: id, f: {}, docs: {}, photo: null, sign: null, fee: { g: rate.g || '', s: rate.s || '' }, rm: '', st: 'Received', created: 0 };
    var dirty = false, signDirty = false, curDoc = '', extras = [];

    function wide(f) { return f.t === 'textarea' ? ' wide' : ''; }
    function fieldHTML(f) {
      var v = C.f[f.k] || '', id2 = 'f_' + f.k, lab = '<label for="' + id2 + '">' + esc(f.l) + (f.r ? ' <span class="req" aria-hidden="true">*</span>' : '') + '</label>', inp;
      if (f.t === 'select') inp = '<select id="' + id2 + '" data-k="' + f.k + '"><option value="">Select</option>' + f.o.map(function (o) { return '<option' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
      else if (f.t === 'textarea') inp = '<textarea id="' + id2 + '" data-k="' + f.k + '" maxlength="400">' + esc(v) + '</textarea>';
      else inp = '<input id="' + id2 + '" data-k="' + f.k + '" type="' + (f.t === 'number' ? 'number' : f.t) + '" ' + (f.t === 'tel' ? 'inputmode="numeric" maxlength="10" ' : '') + (f.t === 'number' ? 'inputmode="decimal" min="0" ' : '') + 'value="' + esc(v) + '" autocomplete="off" maxlength="120">';
      return '<div class="field' + wide(f) + '">' + lab + inp + '</div>';
    }
    var PP = (window.PORTALS || {})[id] || ['📄', '', ''];
    app.innerHTML = (PP[1] ? '<div class="official"><span class="ic" aria-hidden="true">' + PP[0] + '</span><div><b>Want to apply directly on the official site?</b><div class="hint">' + (/sarathi/.test(PP[1]) ? 'Opens Sarathi in a new tab. Step 1: choose your state, then pick the service.' : 'Opens the government site in a new tab.') + '</div></div><a class="btn" href="' + esc(PP[1]) + '" target="_blank" rel="noopener noreferrer">🌐 ' + esc(PP[2] || 'Open official site') + '</a></div>' : '') + '<div class="steps" role="tablist" id="steps"></div>' +
      '<div class="card pane" id="p1"><h3>Applicant details</h3><div class="fgrid" id="fg"></div></div>' +
      '<div class="card pane" id="p2" hidden><h3>Documents</h3><p class="hint">Upload a file, or take a picture with the camera. Images are made smaller automatically. PDF files up to 5 MB are allowed.</p>' +
      '<div class="field" style="max-width:300px"><label for="cmp">Make images smaller than</label><select id="cmp"><option value="">Normal (good quality)</option><option value="50">50 KB</option><option value="100">100 KB</option><option value="200" selected>200 KB</option><option value="500">500 KB</option></select></div>' +
      '<div id="dl"></div><div class="bar" style="margin-top:12px"><div class="field"><label for="xl">Add another document</label><input id="xl" placeholder="Name, e.g. Marksheet" maxlength="40"></div><button class="btn-line" id="xa" type="button">Add</button></div><input type="file" id="fi" accept="image/*,application/pdf" hidden></div>' +
      '<div class="card pane" id="p3" hidden><div class="t-grid"><div><h3>Customer photo</h3><div class="photo" id="ph">No photo</div><div class="btn-row"><button class="btn btn-sm" id="pc" type="button">Take photo</button><button class="btn-line btn-sm" id="pu" type="button">Upload photo</button><button class="btn-line btn-sm" id="pr" type="button">Remove</button></div><input type="file" id="pf" accept="image/*" hidden><p class="hint">Saved as passport size (35 x 45 mm, 413 x 531 px).</p></div>' +
      '<div><h3>Signature</h3><canvas class="sigc" id="sg" width="420" height="150" aria-label="Signature pad"></canvas><div class="btn-row"><button class="btn-line btn-sm" id="sc" type="button">Clear signature</button></div><p class="hint" id="sh">Sign with finger, mouse or pen.</p></div></div></div>' +
      '<div class="card pane" id="p4" hidden><div class="t-grid"><div><h3>Fees</h3><div class="row2"><div class="field"><label for="g">Govt. fee (₹)</label><input id="g" type="number" min="0" inputmode="decimal"></div><div class="field"><label for="s">Service charge (₹)</label><input id="s" type="number" min="0" inputmode="decimal"></div></div><div class="tot" id="tot"></div><button class="btn-line btn-sm" id="rt" type="button">Save as default rate</button>' +
      '<div class="field" style="margin-top:12px"><label for="st">Status</label><select id="st">' + ST.map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select></div><div class="field"><label for="rm">Remarks</label><input id="rm" maxlength="120" autocomplete="off"></div></div>' +
      '<div><h3>Finish</h3><div class="btn-row" style="flex-direction:column;align-items:stretch"><button class="btn" id="pa" type="button">Print application form</button><button class="btn-line" id="zp" type="button">Download customer file (ZIP)</button><button class="btn-wa" id="wa" type="button">WhatsApp message</button><button class="btn-line" id="sl" type="button">Print fee slip</button><button class="btn-line" id="dx" type="button" hidden>Delete this customer file</button></div>' +
      '<div class="note">This tool prepares the customer file at your centre. Submit the application on the official portal yourself. Customer data is saved only in this browser. Do not use it on a shared computer without deleting files after work.</div></div></div></div>' +
      '<div class="bottombar"><button class="btn" id="save" type="button">Save application</button><button class="btn-line" id="nx" type="button">Next step</button><span class="hint" id="msg" role="status"></span></div>';
    $('#fg').innerHTML = fields.map(fieldHTML).join('');
    var tabNames = ['1 Details', '2 Documents', '3 Photo & signature', '4 Fees & finish'], cur = 1;
    function showTab(n) { cur = n; for (var i = 1; i <= 4; i++) $('#p' + i).hidden = i !== n; [].forEach.call(document.querySelectorAll('.step'), function (b, i) { b.setAttribute('aria-selected', i + 1 === n); }); $('#nx').hidden = n === 4; window.scrollTo({ top: 0, behavior: 'smooth' }); }
    function allDocs() { return docsList.map(function (l, i) { return { key: 'd' + i, label: l }; }).concat(extras); }
    $('#steps').innerHTML = tabNames.map(function (n, i) { return '<button class="step" role="tab" type="button" data-t="' + (i + 1) + '" aria-selected="false">' + n + '<small></small></button>'; }).join('');
    function stepsDraw() {
      var req = fields.filter(function (f) { return f.r; }), got = req.filter(function (f) { return (C.f[f.k] || '').trim(); }).length, dl = allDocs(), dg = dl.filter(function (d) { return C.docs[d.key]; }).length;
      var sub = [req.length ? got + '/' + req.length + ' required' : '', dg + '/' + dl.length + ' added', (C.photo ? 'photo ✓' : 'no photo') + (C.sign || signDirty ? ' · sign ✓' : ''), inr(num($('#g').value) + num($('#s').value))];
      [].forEach.call(document.querySelectorAll('.step small'), function (el, i) { el.textContent = sub[i]; });
    }
    function docsDraw() {
      $('#dl').innerHTML = allDocs().map(function (d) {
        var x = C.docs[d.key], thumb = '';
        if (x && /^image\//.test(x.type)) thumb = '<img alt="" src="' + URL.createObjectURL(x.blob) + '">';
        return '<div class="drow" data-d="' + d.key + '">' + thumb + '<span class="dn">' + esc(d.label) + '</span><span class="ds' + (x ? ' ok' : '') + '">' + (x ? esc(x.name) + ' · ' + Math.round(x.size / 1024) + ' KB' : 'Not added') + '</span>' +
          '<button class="btn btn-sm" data-a="up" type="button">Upload</button><button class="btn-line btn-sm" data-a="cam" type="button">Camera</button>' + (x ? '<button class="btn-line btn-sm" data-a="view" type="button">View</button><button class="btn-line btn-sm" data-a="rm" type="button">Remove</button>' : '') + '</div>';
      }).join('');
      stepsDraw();
    }
    function photoDraw() { var p = $('#ph'); p.innerHTML = C.photo ? '<img alt="Customer photo" src="' + URL.createObjectURL(C.photo) + '">' : 'No photo'; stepsDraw(); }
    function feeUpd() { $('#tot').textContent = 'Total to collect: ' + inr(num($('#g').value) + num($('#s').value)); C.fee = { g: $('#g').value, s: $('#s').value }; stepsDraw(); }
    function mark() { dirty = true; $('#msg').textContent = 'Unsaved changes'; }
    function collect() { fields.forEach(function (f) { var e = $('#f_' + f.k); if (e) C.f[f.k] = e.value.trim(); }); C.rm = $('#rm').value.trim(); C.st = $('#st').value; C.fee = { g: $('#g').value, s: $('#s').value }; }
    function fill() { fields.forEach(function (f) { var e = $('#f_' + f.k); if (e) e.value = C.f[f.k] || ''; }); $('#g').value = C.fee.g || ''; $('#s').value = C.fee.s || ''; $('#rm').value = C.rm || ''; $('#st').value = C.st || 'Received'; }

    /* events */
    app.addEventListener('input', function (e) { if (e.target.id === 'g' || e.target.id === 's') feeUpd(); if (e.target.getAttribute && e.target.getAttribute('data-k')) C.f[e.target.getAttribute('data-k')] = e.target.value; mark(); stepsDraw(); });
    app.addEventListener('change', function (e) { if (e.target.id === 'st' || e.target.getAttribute('data-k')) { C.st = $('#st').value; mark(); stepsDraw(); } });
    $('#steps').onclick = function (e) { var b = e.target.closest('.step'); if (b) showTab(+b.getAttribute('data-t')); };
    $('#nx').onclick = function () { showTab(Math.min(4, cur + 1)); };
    async function attach(key, label, blob, name) {
      try {
        var out = blob, type = blob.type;
        if (/^image\//.test(type)) { out = await shrink(blob, +$('#cmp').value || 0); type = 'image/jpeg'; name = name.replace(/\.[a-z0-9]+$/i, '') + '.jpg'; }
        else if (type === 'application/pdf') { if (blob.size > 5 * 1048576) { toast('PDF is larger than 5 MB', true); return; } }
        else { toast('Only images and PDF files are allowed', true); return; }
        C.docs[key] = { label: label, name: name, type: type, size: out.size, blob: out }; mark(); docsDraw();
      } catch (e) { toast(e.message || 'Could not add this file', true); }
    }
    function labelOf(key) { var d = allDocs().filter(function (x) { return x.key === key; })[0]; return d ? d.label : key; }
    $('#dl').onclick = async function (e) {
      var b = e.target.closest('button'), row = e.target.closest('.drow'); if (!b || !row) return; var key = row.getAttribute('data-d'), a = b.getAttribute('data-a');
      if (a === 'up') { curDoc = key; $('#fi').click(); }
      else if (a === 'cam') { var bl = await camera('doc'); if (bl) attach(key, labelOf(key), bl, safeName(labelOf(key)) + '.jpg'); }
      else if (a === 'view') { var u = URL.createObjectURL(C.docs[key].blob); window.open(u, '_blank', 'noopener'); }
      else if (a === 'rm') { delete C.docs[key]; mark(); docsDraw(); }
    };
    $('#fi').onchange = function () { var f = this.files[0]; this.value = ''; if (f && curDoc) attach(curDoc, labelOf(curDoc), f, f.name); };
    $('#xa').onclick = function () { var l = $('#xl').value.trim(); if (!l) { toast('Type the document name first', true); return; } extras.push({ key: 'x' + (extras.length + 1) + '_' + Date.now().toString(36), label: l, extra: 1 }); $('#xl').value = ''; mark(); docsDraw(); };
    async function setPhoto(bl) { if (!bl) return; try { C.photo = await passportPhoto(bl); mark(); photoDraw(); } catch (e) { toast('Could not use this photo', true); } }
    $('#pc').onclick = async function () { setPhoto(await camera('photo')); };
    $('#pu').onclick = function () { $('#pf').click(); };
    $('#pf').onchange = function () { var f = this.files[0]; this.value = ''; if (f) setPhoto(f); };
    $('#pr').onclick = function () { C.photo = null; mark(); photoDraw(); };
    /* signature pad */
    var sg = $('#sg'), sx = sg.getContext('2d'), drawing = false, last = null;
    sx.lineWidth = 2.5; sx.lineCap = 'round'; sx.strokeStyle = '#111';
    function pos(e) { var r = sg.getBoundingClientRect(); return { x: (e.clientX - r.left) * sg.width / r.width, y: (e.clientY - r.top) * sg.height / r.height }; }
    sg.onpointerdown = function (e) { drawing = true; last = pos(e); sg.setPointerCapture(e.pointerId); };
    sg.onpointermove = function (e) { if (!drawing) return; var p = pos(e); sx.beginPath(); sx.moveTo(last.x, last.y); sx.lineTo(p.x, p.y); sx.stroke(); last = p; signDirty = true; };
    sg.onpointerup = sg.onpointercancel = function () { if (drawing) { drawing = false; mark(); $('#sh').textContent = 'Signature captured.'; stepsDraw(); } };
    $('#sc').onclick = function () { sx.clearRect(0, 0, sg.width, sg.height); C.sign = null; signDirty = false; mark(); $('#sh').textContent = 'Sign with finger, mouse or pen.'; stepsDraw(); };
    function drawSign(blob) { loadImg(blob).then(function (im) { sx.drawImage(im, 0, 0, sg.width, sg.height); $('#sh').textContent = 'Signature captured.'; }); }
    $('#rt').onclick = function () { var a = ld(RK, {}); a[id] = { g: num($('#g').value) || '', s: num($('#s').value) || '' }; if (sv(RK, a)) toast('Default rate saved'); };

    /* output helpers */
    function mobileOk() { var m = ($('#f_mobile') || {}).value || ''; m = m.replace(/\D/g, ''); return m.length === 10 ? m : null; }
    function waText() {
      var un = allDocs().filter(function (d) { return !C.docs[d.key] && !d.extra; }).map(function (d) { return d.label; }), v = { g: num($('#g').value), s: num($('#s').value) };
      return 'Service: ' + svc.name + '\n' + (C.f.name ? 'Customer: ' + C.f.name + '\n' : '') + (C.id ? 'Token: ' + C.id + '\n' : '') + (un.length ? 'Documents still needed:\n- ' + un.join('\n- ') + '\n' : 'All documents received.\n') + 'Govt. fee: ' + inr(v.g) + '\nService charge: ' + inr(v.s) + '\nTotal: ' + inr(v.g + v.s);
    }
    async function appHTML() {
      collect(); var ce = ld(CK, {}), ph = await dataURL(C.photo), sgd = '';
      if (signDirty || C.sign) { sgd = signDirty ? sg.toDataURL('image/png') : await dataURL(C.sign); }
      var rows = fields.filter(function (f) { return (C.f[f.k] || '').trim(); }).map(function (f) { var v = f.k === 'aadhaar' ? maskAadhaar(C.f[f.k]) : C.f[f.k]; return '<tr><td style="width:38%"><b>' + esc(f.l) + '</b></td><td>' + esc(v) + '</td></tr>'; }).join('');
      var dr = allDocs().map(function (d) { var x = C.docs[d.key]; return '<li>' + (x ? '[x] ' : '[ ] ') + esc(d.label) + (x ? ' <small>(' + esc(x.name) + ')</small>' : '') + '</li>'; }).join('');
      var v = { g: num($('#g').value), s: num($('#s').value) };
      return '<!doctype html><html><head><meta charset="utf-8"><title>Application - ' + esc(svc.name) + '</title><style>body{font-family:Arial,sans-serif;font-size:13px;padding:22px;color:#111}table{border-collapse:collapse;width:100%}td{border:1px solid #888;padding:5px 7px;vertical-align:top}h1{font-size:18px;margin:0}h2{font-size:15px;margin:14px 0 6px}.top{display:flex;justify-content:space-between;gap:14px;align-items:flex-start}.ph{width:110px;height:141px;border:1px solid #444;object-fit:cover}ul{margin:4px 0;padding-left:18px;list-style:none}.sig{display:flex;justify-content:space-between;margin-top:34px}.sig div{width:44%;border-top:1px solid #333;padding-top:4px;text-align:center}</style></head><body>' +
        '<div class="top"><div><h1>' + esc(ce.n || 'Citizen Services Centre') + '</h1><div>' + esc(ce.a || '') + ' ' + esc(ce.p || '') + '</div><h2>APPLICATION FORM: ' + esc(svc.name) + '</h2><div>' + esc(svc.cat) + ' | Date: ' + new Date().toLocaleDateString('en-IN') + (C.id ? ' | Token: ' + esc(C.id) : '') + '</div></div>' + (ph ? '<img class="ph" alt="" src="' + ph + '">' : '') + '</div>' +
        '<h2>Applicant details</h2><table>' + rows + '</table><h2>Documents</h2><ul>' + dr + '</ul><h2>Fees</h2><table><tr><td>Govt. fee</td><td>' + inr(v.g) + '</td><td>Service charge</td><td>' + inr(v.s) + '</td><td><b>Total</b></td><td><b>' + inr(v.g + v.s) + '</b></td></tr></table>' +
        '<p style="margin-top:12px">I declare that the information and documents given above are true and correct.</p><div class="sig"><div>' + (sgd ? '<img alt="" src="' + sgd + '" style="height:46px;display:block;margin:0 auto 4px">' : '') + 'Applicant signature</div><div>Operator signature and stamp</div></div></body></html>';
    }
    $('#pa').onclick = async function () { printHTML(await appHTML()); };
    $('#sl').onclick = function () {
      collect(); var ce = ld(CK, {}), v = { g: num($('#g').value), s: num($('#s').value) };
      printHTML('<!doctype html><body style="font-family:Arial,sans-serif;padding:20px;max-width:380px"><h3 style="margin:0">' + esc(ce.n || 'Citizen Services Centre') + '</h3><div style="font-size:12px">' + esc(ce.a || '') + ' ' + esc(ce.p || '') + '</div><hr><b>' + esc(svc.name) + '</b><br>' + esc(C.f.name || '') + ' ' + esc(C.f.mobile || '') + '<br>' + (C.id ? 'Token: ' + esc(C.id) + '<br>' : '') + new Date().toLocaleDateString('en-IN') + '<table style="width:100%;margin-top:8px"><tr><td>Govt. fee</td><td align="right">' + inr(v.g) + '</td></tr><tr><td>Service charge</td><td align="right">' + inr(v.s) + '</td></tr><tr><td><b>Total</b></td><td align="right"><b>' + inr(v.g + v.s) + '</b></td></tr></table><p style="font-size:11px">Thank you.</p></body>');
    };
    $('#wa').onclick = function () { collect(); var m = mobileOk(); if (!m && ($('#f_mobile').value || '').trim()) { toast('Enter a 10 digit mobile number', true); return; } window.open('https://wa.me/' + (m ? '91' + m : '') + '?text=' + encodeURIComponent(waText()), '_blank', 'noopener'); };
    $('#zp').onclick = async function () {
      try {
        collect(); await loadScript(ROOT + 'assets/js/jszip.min.js'); var z = new window.JSZip();
        z.file('application.html', await appHTML()); z.file('data.json', JSON.stringify({ service: svc.name, token: C.id, fields: C.f, fee: C.fee, status: C.st, remarks: C.rm }, null, 1));
        if (C.photo) z.file('photo.jpg', C.photo); if (signDirty) { var sb = await new Promise(function (r) { sg.toBlob(r, 'image/png'); }); z.file('signature.png', sb); } else if (C.sign) z.file('signature.png', C.sign);
        allDocs().forEach(function (d, i) { var x = C.docs[d.key]; if (x) z.file('documents/' + (i + 1) + '_' + safeName(d.label) + (x.type === 'application/pdf' ? '.pdf' : '.jpg'), x.blob); });
        download(await z.generateAsync({ type: 'blob' }), safeName((C.f.name || 'customer') + '_' + svc.id) + '.zip'); toast('Customer file downloaded');
      } catch (e) { toast(e.message || 'Could not create the ZIP file', true); }
    };
    $('#dx').onclick = async function () {
      if (!C.id || !confirm('Delete this customer file and its documents from this browser?')) return;
      await Cases.del(C.id); var j = ld(JK, []).filter(function (x) { return x.tok !== C.id; }); sv(JK, j); dirty = false; location.href = ROOT + 'register.html';
    };
    $('#save').onclick = async function () {
      collect();
      var bad = false; fields.forEach(function (f) { var e = $('#f_' + f.k); if (f.r && e && !e.value.trim()) { e.classList.add('bad'); bad = true; } else if (e) e.classList.remove('bad'); });
      var m = ($('#f_mobile').value || '').replace(/\D/g, '');
      if (bad || m.length !== 10) { showTab(1); toast(bad ? 'Fill the fields marked *' : 'Enter a 10 digit mobile number', true); if (!bad) $('#f_mobile').classList.add('bad'); return; }
      try {
        var jobs = ld(JK, []), d = today();
        if (!C.id) { C.id = 'CS-' + d.replace(/-/g, '') + '-' + ('00' + (jobs.filter(function (j) { return j.d === d; }).length + 1)).slice(-3); C.created = Date.now(); }
        if (signDirty) { C.sign = await new Promise(function (r) { sg.toBlob(r, 'image/png'); }); signDirty = false; }
        C.extras = extras; C.updated = Date.now(); await Cases.put(C);
        var v = { g: num($('#g').value), s: num($('#s').value) }, j = jobs.filter(function (x) { return x.tok === C.id; })[0], rec = { tok: C.id, cid: C.id, d: j ? j.d : d, id: id, svc: svc.name, cust: C.f.name, mob: m, g: v.g, s: v.s, t: v.g + v.s, st: C.st, rm: C.rm };
        if (j) jobs[jobs.indexOf(j)] = rec; else jobs.unshift(rec);
        sv(JK, jobs); dirty = false; $('#msg').textContent = 'Saved. Token ' + C.id; $('#dx').hidden = false; toast('Saved: ' + C.id);
        history.replaceState(null, '', '?case=' + encodeURIComponent(C.id));
      } catch (e) { toast('Could not save the file: ' + (e && e.message ? e.message : 'storage error'), true); }
    };
    window.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

    /* load an existing case, then draw */
    (async function () {
      if (cid) {
        try {
          var c = await Cases.get(cid);
          if (c && c.svc === id) { C = c; extras = c.extras || []; fill(); if (C.sign) drawSign(C.sign); $('#dx').hidden = false; $('#msg').textContent = 'Token ' + C.id; }
          else toast('That customer file was not found in this browser', true);
        } catch (e) { toast('Could not open the saved file', true); }
      }
      photoDraw(); docsDraw(); feeUpd(); showTab(1);
    })();
  }

  /* ---------- REGISTER ---------- */
  function register() {
    var jobs = ld(JK, []);
    app.innerHTML = '<div class="card"><div class="kpi" id="kp"></div><div class="bar"><div class="field"><label for="q">Search</label><input id="q" type="search" placeholder="Name, mobile, token, service"></div>' +
      '<div class="field"><label for="f">Status</label><select id="f"><option value="">All</option>' + ST.map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select></div>' +
      '<button class="btn-line" id="csv" type="button">Export CSV</button><button class="btn-line" id="clr" type="button">Clear all</button></div>' +
      '<div class="wrapx"><table><thead><tr><th>Token</th><th>Date</th><th>Customer</th><th>Service</th><th>Total</th><th>Status</th><th></th></tr></thead><tbody id="tb"></tbody></table></div>' +
      '<p class="empty" id="em" hidden>No entries yet. Open a service, fill the application and press "Save application".</p><p class="hint">Stored only in this browser. Export a CSV regularly as a backup, because clearing browser data deletes it.</p></div>';
    function draw() {
      var q = $('#q').value.trim().toLowerCase(), f = $('#f').value, td = today(), c = 0, p = 0, sum = 0;
      jobs.forEach(function (j) { if (j.d === td) { c++; if (j.st !== 'Rejected') sum += j.t; } if (j.st === 'Received' || j.st === 'Processing') p++; });
      $('#kp').innerHTML = '<div><b>' + c + '</b>Today</div><div><b>' + inr(sum) + '</b>Today collection</div><div><b>' + p + '</b>Pending</div><div><b>' + jobs.length + '</b>All entries</div>';
      var sh = jobs.map(function (j, i) { return { j: j, i: i }; }).filter(function (x) { return (!f || x.j.st === f) && (!q || (x.j.tok + ' ' + x.j.cust + ' ' + x.j.mob + ' ' + x.j.svc).toLowerCase().indexOf(q) > -1); });
      $('#tb').innerHTML = sh.map(function (x) {
        var j = x.j, link = ROOT + 'services/' + esc(j.id) + '.html' + (j.cid ? '?case=' + encodeURIComponent(j.cid) : '');
        return '<tr><td>' + esc(j.tok) + '</td><td>' + esc(j.d) + '</td><td>' + esc(j.cust) + '<br><small>' + esc(j.mob) + '</small></td><td><a href="' + link + '">' + esc(j.svc) + '</a>' + (j.cid ? '<br><small><a href="' + link + '">Open file</a></small>' : '') + '</td><td>' + inr(j.t) + '</td>' +
          '<td><select data-i="' + x.i + '" aria-label="Status">' + ST.map(function (s) { return '<option' + (s === j.st ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></td><td><button class="btn-line" data-d="' + x.i + '" type="button" aria-label="Delete">✕</button></td></tr>';
      }).join('');
      $('#em').hidden = sh.length > 0;
    }
    app.onchange = function (e) { var i = e.target.getAttribute && e.target.getAttribute('data-i'); if (i != null && e.target.tagName === 'SELECT') { jobs[+i].st = e.target.value; sv(JK, jobs); draw(); } if (e.target.id === 'f') draw(); };
    app.onclick = async function (e) { var b = e.target.closest('[data-d]'); if (b && confirm('Delete this entry and its saved file?')) { var j = jobs.splice(+b.getAttribute('data-d'), 1)[0]; sv(JK, jobs); if (j && j.cid) { try { await Cases.del(j.cid); } catch (x) { /* ignore */ } } draw(); } };
    $('#q').oninput = draw;
    $('#clr').onclick = async function () { if (jobs.length && confirm('Delete ALL entries and saved files? Export a CSV first.')) { for (var i = 0; i < jobs.length; i++) { if (jobs[i].cid) { try { await Cases.del(jobs[i].cid); } catch (x) { /* ignore */ } } } jobs = []; sv(JK, jobs); draw(); } };
    $('#csv').onclick = function () {
      if (!jobs.length) { toast('Nothing to export', true); return; }
      var rows = [['Token', 'Date', 'Customer', 'Mobile', 'Service', 'Govt fee', 'Service charge', 'Total', 'Status', 'Remarks']].concat(jobs.map(function (j) { return [j.tok, j.d, j.cust, j.mob, j.svc, j.g, j.s, j.t, j.st, j.rm]; }));
      download(new Blob(['\ufeff' + rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n')], { type: 'text/csv' }), 'register-' + today() + '.csv');
    };
    draw();
  }

  /* ---------- RATES + CENTRE ---------- */
  function rates() {
    var rt = ld(RK, {}), ce = ld(CK, {});
    app.innerHTML = '<div class="card" style="margin-bottom:14px"><h3>Your centre details (shown on printed forms and slips)</h3><div class="fgrid"><div class="field"><label for="cn">Centre name</label><input id="cn" maxlength="80" value="' + esc(ce.n || '') + '"></div><div class="field"><label for="cp">Phone</label><input id="cp" maxlength="20" value="' + esc(ce.p || '') + '"></div><div class="field wide"><label for="ca">Address</label><input id="ca" maxlength="160" value="' + esc(ce.a || '') + '"></div></div></div>' +
      '<div class="card"><div class="bar"><div class="field"><label for="q">Search</label><input id="q" type="search" placeholder="Search service"></div>' +
      '<div class="field"><label for="c">Category</label><select id="c"><option value="">All</option>' + CATS.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="bs">Service charge for shown (₹)</label><input id="bs" type="number" min="0" inputmode="decimal"></div><button class="btn" id="ap" type="button">Apply</button></div>' +
      '<div class="bar"><button class="btn-line" id="ex" type="button">Export rates</button><button class="btn-line" id="im" type="button">Import rates</button><input id="fi" type="file" accept="application/json,.json" hidden></div>' +
      '<div class="wrapx"><table><thead><tr><th>No.</th><th>Service</th><th>Govt. fee ₹</th><th>Your charge ₹</th><th>Total</th></tr></thead><tbody id="tb"></tbody></table></div>' +
      '<p class="hint">Changes save automatically in this browser and fill the fees on every service page. Fees change often, so check the official fee before you enter it.</p></div>';
    function shown() { var q = $('#q').value.trim().toLowerCase(), c = $('#c').value; return S.filter(function (x) { return (!c || x.cat === c) && (!q || x.name.toLowerCase().indexOf(q) > -1); }); }
    function draw() {
      $('#tb').innerHTML = shown().map(function (x) {
        var r = rt[x.id] || {}; return '<tr data-id="' + x.id + '"><td>' + x.n + '</td><td><a href="' + ROOT + 'services/' + x.id + '.html">' + esc(x.name) + '</a></td><td><input data-k="g" type="number" min="0" aria-label="Govt fee" value="' + esc(r.g || '') + '"></td><td><input data-k="s" type="number" min="0" aria-label="Service charge" value="' + esc(r.s || '') + '"></td><td class="tt">' + inr(num(r.g) + num(r.s)) + '</td></tr>';
      }).join('');
    }
    app.oninput = function (e) {
      var i = e.target;
      if (i.id === 'cn' || i.id === 'cp' || i.id === 'ca') { sv(CK, { n: $('#cn').value, p: $('#cp').value, a: $('#ca').value }); return; }
      var tr = i.closest && i.closest('tr[data-id]'); if (!tr || !i.getAttribute('data-k')) return;
      var id = tr.getAttribute('data-id'), r = rt[id] = rt[id] || {}; r[i.getAttribute('data-k')] = i.value; sv(RK, rt); tr.querySelector('.tt').textContent = inr(num(r.g) + num(r.s));
    };
    $('#q').oninput = draw; $('#c').onchange = draw;
    $('#ap').onclick = function () { var v = $('#bs').value; if (v === '') { toast('Enter the service charge first', true); return; } var l = shown(); l.forEach(function (x) { (rt[x.id] = rt[x.id] || {}).s = v; }); sv(RK, rt); draw(); toast('Applied to ' + l.length + ' services'); };
    $('#ex').onclick = function () { download(new Blob([JSON.stringify(rt, null, 1)], { type: 'application/json' }), 'rates.json'); };
    $('#im').onclick = function () { $('#fi').click(); };
    $('#fi').onchange = function () {
      var f = this.files[0]; if (!f) return; var fr = new FileReader();
      fr.onload = function () {
        try { var o = JSON.parse(fr.result), n = 0; if (!o || typeof o !== 'object' || Array.isArray(o)) throw 0;
          S.forEach(function (x) { if (o[x.id] && typeof o[x.id] === 'object') { rt[x.id] = { g: num(o[x.id].g) || '', s: num(o[x.id].s) || '' }; n++; } });
          sv(RK, rt); draw(); toast('Imported rates for ' + n + ' services');
        } catch (e) { toast('This is not a valid rates file', true); }
      };
      fr.readAsText(f); this.value = '';
    };
    draw();
  }

  var P = { home: home, service: service, register: register, rates: rates }[body.getAttribute('data-page')];
  if (P && app) P();
})();

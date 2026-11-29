/* Citizen Services - standalone engine. Pages: home, service, register, rates. Data stays in this browser (localStorage). */
(function () {
  'use strict';
  var S = window.SERVICES || [], DOCS = window.DOCS || {}, RK = 'cs_rates', JK = 'cs_jobs';
  var ST = ['Received', 'Processing', 'Completed', 'Delivered', 'Rejected'];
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
  var tt;
  function toast(m, bad) {
    var t = document.querySelector('.toast'); if (t) t.remove(); clearTimeout(tt);
    t = document.createElement('div'); t.className = 'toast' + (bad ? ' bad' : ''); t.setAttribute('role', 'status'); t.textContent = m; document.body.appendChild(t);
    tt = setTimeout(function () { t.remove(); }, 2800);
  }
  function download(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
  function printHTML(inner) {
    var f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0;visibility:hidden'; document.body.appendChild(f);
    var d = f.contentWindow.document; d.open(); d.write('<!doctype html><title>Slip</title><body style="font-family:Arial,sans-serif;padding:20px">' + inner + '</body>'); d.close();
    f.contentWindow.focus(); setTimeout(function () { f.contentWindow.print(); setTimeout(function () { f.remove(); }, 1500); }, 250);
  }
  var CATS = []; S.forEach(function (x) { if (CATS.indexOf(x.cat) < 0) CATS.push(x.cat); });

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
        return '<a class="sc" href="' + ROOT + 'services/' + x.id + '.html"><span><span class="n">' + x.n + '</span><b>' + esc(x.name) + '</b></span><span class="hint">' + esc(x.cat) + '</span>' + (t ? '<span class="f">Fee: ' + inr(t) + '</span>' : '<span class="hint">Fee: on enquiry</span>') + '</a>';
      }).join('');
    }
    $('#ch').onclick = function (e) { var b = e.target.closest('.chip'); if (!b) return; cat = b.getAttribute('data-c') === 'All' ? '' : b.getAttribute('data-c'); [].forEach.call(document.querySelectorAll('.chip'), function (c) { c.setAttribute('aria-pressed', c === b); }); draw(); };
    $('#q').oninput = draw; draw();
  }

  /* ---------- SERVICE ---------- */
  function service() {
    var id = body.getAttribute('data-service'), svc = find(id);
    if (!svc) { app.innerHTML = '<p class="err">Service not found.</p>'; return; }
    var r = (ld(RK, {})[id]) || {}, docs = DOCS[svc.cat] || [];
    app.innerHTML = '<div class="t-grid"><div class="card"><p><span class="pill">' + esc(svc.cat) + '</span> <span class="hint">Service ' + svc.n + ' of ' + S.length + '</span></p>' +
      '<h3>Documents checklist</h3><ul class="docs" id="dl">' + docs.map(function (d, i) { return '<li><label><input type="checkbox" data-i="' + i + '"> <span>' + esc(d) + '</span></label></li>'; }).join('') + '</ul>' +
      '<p class="hint">Draft list for this category. Confirm the exact documents on the official portal before you apply.</p>' +
      '<h3>Fees</h3><div class="row2"><div class="field"><label for="g">Govt. fee (₹)</label><input id="g" type="number" min="0" inputmode="decimal" value="' + esc(r.g || '') + '"></div>' +
      '<div class="field"><label for="s">Service charge (₹)</label><input id="s" type="number" min="0" inputmode="decimal" value="' + esc(r.s || '') + '"></div></div>' +
      '<div class="tot" id="tot"></div><button class="btn-line" id="rate" type="button">Save as default rate</button></div>' +
      '<div class="card"><h3>Customer</h3><div class="field"><label for="nm">Customer name</label><input id="nm" maxlength="60" autocomplete="off"></div>' +
      '<div class="field"><label for="mb">Mobile (10 digits)</label><input id="mb" inputmode="numeric" maxlength="10" autocomplete="off"></div>' +
      '<div class="field"><label for="rm">Remarks</label><input id="rm" maxlength="120" autocomplete="off"></div>' +
      '<div class="btn-row"><button class="btn" id="save" type="button">Save to register</button><button class="btn-wa" id="wa" type="button">WhatsApp</button><button class="btn-line" id="pr" type="button">Print slip</button><button class="btn-line" id="cp" type="button">Copy</button></div>' +
      '<p class="hint" id="msg" role="status"></p><p class="hint">Details are stored only in this browser. <a href="' + ROOT + 'register.html">Register</a> · <a href="' + ROOT + 'rates.html">Rate card</a></p></div></div>';
    function vals() { var g = num($('#g').value), s = num($('#s').value); return { g: g, s: s, t: g + s }; }
    function upd() { $('#tot').textContent = 'Total to collect: ' + inr(vals().t); }
    $('#g').oninput = $('#s').oninput = upd; upd();
    $('#rate').onclick = function () { var v = vals(), a = ld(RK, {}); a[id] = { g: v.g || '', s: v.s || '' }; if (sv(RK, a)) toast('Default rate saved'); };
    function text() {
      var v = vals(), nm = $('#nm').value.trim(), un = [];
      docs.forEach(function (d, i) { if (!$('#dl input[data-i="' + i + '"]').checked) un.push(d); });
      return 'Service: ' + svc.name + '\n' + (nm ? 'Customer: ' + nm + '\n' : '') + (un.length ? 'Documents still needed:\n- ' + un.join('\n- ') + '\n' : 'All documents received.\n') +
        'Govt. fee: ' + inr(v.g) + '\nService charge: ' + inr(v.s) + '\nTotal: ' + inr(v.t);
    }
    function mobile() { var m = $('#mb').value.replace(/\D/g, ''); if (m && m.length !== 10) { toast('Enter a 10 digit mobile number', true); return null; } return m; }
    $('#wa').onclick = function () { var m = mobile(); if (m === null) return; window.open('https://wa.me/' + (m ? '91' + m : '') + '?text=' + encodeURIComponent(text()), '_blank', 'noopener'); };
    $('#cp').onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(text()) : Promise.reject()).then(function () { toast('Copied'); }, function () { toast('Copy is not available here', true); }); };
    $('#save').onclick = function () {
      var m = mobile(); if (m === null) return; var nm = $('#nm').value.trim();
      if (!nm) { toast('Enter the customer name', true); $('#nm').focus(); return; }
      var jobs = ld(JK, []), d = today(), k = jobs.filter(function (j) { return j.d === d; }).length + 1, v = vals(), tok = 'CS-' + d.replace(/-/g, '') + '-' + ('00' + k).slice(-3);
      jobs.unshift({ tok: tok, d: d, id: id, svc: svc.name, cust: nm, mob: m, g: v.g, s: v.s, t: v.t, st: 'Received', rm: $('#rm').value.trim() });
      if (sv(JK, jobs)) { $('#msg').textContent = 'Saved. Token ' + tok; toast('Saved: ' + tok); }
    };
    $('#pr').onclick = function () {
      var v = vals(), nm = $('#nm').value.trim();
      printHTML('<h2>' + esc(svc.name) + '</h2><p>' + esc(svc.cat) + ' · ' + new Date().toLocaleDateString('en-IN') + '</p>' + (nm ? '<p><b>Customer:</b> ' + esc(nm) + ' ' + esc($('#mb').value) + '</p>' : '') +
        '<table border="1" cellpadding="6" style="border-collapse:collapse;width:100%"><tr><td>Govt. fee</td><td>' + inr(v.g) + '</td></tr><tr><td>Service charge</td><td>' + inr(v.s) + '</td></tr><tr><td><b>Total</b></td><td><b>' + inr(v.t) + '</b></td></tr></table><h3>Documents</h3><ul>' +
        docs.map(function (d, i) { return '<li>' + ($('#dl input[data-i="' + i + '"]').checked ? '[x] ' : '[ ] ') + esc(d) + '</li>'; }).join('') + '</ul>');
    };
  }

  /* ---------- REGISTER ---------- */
  function register() {
    var jobs = ld(JK, []);
    app.innerHTML = '<div class="card"><div class="kpi" id="kp"></div><div class="bar"><div class="field"><label for="q">Search</label><input id="q" type="search" placeholder="Name, mobile, token, service"></div>' +
      '<div class="field"><label for="f">Status</label><select id="f"><option value="">All</option>' + ST.map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select></div>' +
      '<button class="btn-line" id="csv" type="button">Export CSV</button><button class="btn-line" id="clr" type="button">Clear all</button></div>' +
      '<div class="wrapx"><table><thead><tr><th>Token</th><th>Date</th><th>Customer</th><th>Service</th><th>Total</th><th>Status</th><th></th></tr></thead><tbody id="tb"></tbody></table></div>' +
      '<p class="empty" id="em" hidden>No entries yet. Open a service and press "Save to register".</p><p class="hint">Stored only in this browser. Export a CSV regularly as a backup, because clearing browser data deletes it.</p></div>';
    function draw() {
      var q = $('#q').value.trim().toLowerCase(), f = $('#f').value, td = today(), c = 0, p = 0, sum = 0;
      jobs.forEach(function (j) { if (j.d === td) { c++; if (j.st !== 'Rejected') sum += j.t; } if (j.st === 'Received' || j.st === 'Processing') p++; });
      $('#kp').innerHTML = '<div><b>' + c + '</b>Today</div><div><b>' + inr(sum) + '</b>Today collection</div><div><b>' + p + '</b>Pending</div><div><b>' + jobs.length + '</b>All entries</div>';
      var sh = jobs.map(function (j, i) { return { j: j, i: i }; }).filter(function (x) { return (!f || x.j.st === f) && (!q || (x.j.tok + ' ' + x.j.cust + ' ' + x.j.mob + ' ' + x.j.svc).toLowerCase().indexOf(q) > -1); });
      $('#tb').innerHTML = sh.map(function (x) {
        var j = x.j; return '<tr><td>' + esc(j.tok) + '</td><td>' + esc(j.d) + '</td><td>' + esc(j.cust) + '<br><small>' + esc(j.mob) + '</small></td><td><a href="' + ROOT + 'services/' + esc(j.id) + '.html">' + esc(j.svc) + '</a></td><td>' + inr(j.t) + '</td>' +
          '<td><select data-i="' + x.i + '" aria-label="Status">' + ST.map(function (s) { return '<option' + (s === j.st ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></td><td><button class="btn-line" data-d="' + x.i + '" type="button" aria-label="Delete">✕</button></td></tr>';
      }).join('');
      $('#em').hidden = sh.length > 0;
    }
    app.onchange = function (e) { var i = e.target.getAttribute && e.target.getAttribute('data-i'); if (i != null && e.target.tagName === 'SELECT') { jobs[+i].st = e.target.value; sv(JK, jobs); draw(); } if (e.target.id === 'f') draw(); };
    app.onclick = function (e) { var b = e.target.closest('[data-d]'); if (b && confirm('Delete this entry?')) { jobs.splice(+b.getAttribute('data-d'), 1); sv(JK, jobs); draw(); } };
    $('#q').oninput = draw;
    $('#clr').onclick = function () { if (jobs.length && confirm('Delete ALL entries? Export a CSV first.')) { jobs = []; sv(JK, jobs); draw(); } };
    $('#csv').onclick = function () {
      if (!jobs.length) { toast('Nothing to export', true); return; }
      var rows = [['Token', 'Date', 'Customer', 'Mobile', 'Service', 'Govt fee', 'Service charge', 'Total', 'Status', 'Remarks']].concat(jobs.map(function (j) { return [j.tok, j.d, j.cust, j.mob, j.svc, j.g, j.s, j.t, j.st, j.rm]; }));
      download(new Blob(['\ufeff' + rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n')], { type: 'text/csv' }), 'register-' + today() + '.csv');
    };
    draw();
  }

  /* ---------- RATES ---------- */
  function rates() {
    var rt = ld(RK, {});
    app.innerHTML = '<div class="card"><div class="bar"><div class="field"><label for="q">Search</label><input id="q" type="search" placeholder="Search service"></div>' +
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
      var i = e.target, tr = i.closest && i.closest('tr[data-id]'); if (!tr || !i.getAttribute('data-k')) return;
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

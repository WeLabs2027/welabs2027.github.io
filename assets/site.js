/* ===== WELABS site settings: edit these values ===== */
var CONFIG = {
  email: "welabs.ksa@outlook.com", // mailbox that receives requests
  phone: "",          // e.g. "+966 5X XXX XXXX"
  cr: "",             // Commercial Registration number
  vat: "",            // VAT registration number
  formEndpoint: "",   // optional form service URL (Formspree or Google Apps Script)
  firebase: {apiKey: "AIzaSyBjGJgLARKA-ESshIKwHe6cO3NrbcCLHl8", authDomain: "welabs-90a56.firebaseapp.com", projectId: "welabs-90a56", appId: "1:575202554288:web:6455e732e99ceaa9a32675"}, // Firebase web config (public by design)
  phoneOtp: false,    // set to true once SMS sign-in is enabled (Blaze plan) in Firebase
  web3formsKey: "b6ceb187-98af-4a83-936e-d4eb994cf722" // Web3Forms access key: requests are sent directly, no email app needed
};
/* Sends a request directly when a form service is set. Returns a Promise, or null when none is set. */
function welabsSend(subject, fields) {
  if (CONFIG.web3formsKey) {
    var d = {access_key: CONFIG.web3formsKey, subject: subject, from_name: 'WELABS website'};
    for (var k in fields) d[k] = fields[k];
    return fetch('https://api.web3forms.com/submit', {method: 'POST', headers: {'Content-Type': 'application/json', 'Accept': 'application/json'}, body: JSON.stringify(d)})
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || j.success === false) throw new Error(j.message || r.status); }); });
  }
  if (CONFIG.formEndpoint) {
    var p = {_subject: subject}; for (var k2 in fields) p[k2] = fields[k2];
    var gs = /script\.google\.com/.test(CONFIG.formEndpoint);
    return fetch(CONFIG.formEndpoint, gs ? {method: 'POST', mode: 'no-cors', headers: {'Content-Type': 'text/plain'}, body: JSON.stringify(p)}
                                      : {method: 'POST', headers: {'Accept': 'application/json', 'Content-Type': 'application/json'}, body: JSON.stringify(p)})
      .then(function (r) { if (!gs && !r.ok) throw new Error(r.status); });
  }
  return null;
}

(function(){try{var f=localStorage.getItem('welabs_fs');if(f&&f!=='1')document.documentElement.classList.add('fs'+f);}catch(e){}})();

(function () {
  var MSG = {
    en: {tbd:"To be announced", req:"Please fill in all required fields with a valid email.", opened:"Your email app should now open with your request filled in. Please press Send there. If nothing opened, copy the text below and email it to ", sent:"Thank you. Your request has been sent and our team will contact you.", noEmail:"Online requests open soon. Please keep the text below.", fail:"Sorry, the request could not be sent. Please try again later.", subj:"WELABS website request", lang:"English", cr:"CR", vat:"VAT"},
    ar: {tbd:"يُعلن قريباً", req:"يرجى تعبئة جميع الحقول المطلوبة وإدخال بريد إلكتروني صحيح.", opened:"سيُفتح تطبيق البريد لديك وفيه طلبك جاهزاً. يرجى الضغط على إرسال هناك. إن لم يُفتح، انسخ النص أدناه وأرسله إلى ", sent:"شكراً لك. تم إرسال طلبك وسيتواصل معك فريقنا.", noEmail:"سيتاح إرسال الطلبات عبر الموقع قريباً. يرجى حفظ النص أدناه.", fail:"عذراً، تعذّر إرسال الطلب. يرجى المحاولة لاحقاً.", subj:"طلب من موقع وي لابز", lang:"العربية", cr:"السجل التجاري", vat:"الرقم الضريبي"}
  };
  var lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
  function t(k) { return MSG[lang][k]; }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function set(id, html) { var el = $(id); if (el) el.innerHTML = html; }

  try { localStorage.setItem('welabs_lang', lang); } catch (e) {}

  // contact details from CONFIG
  var tbd = '<span class="tbd">' + t('tbd') + '</span>';
  var mail = CONFIG.email ? '<a href="mailto:' + esc(CONFIG.email) + '" dir="ltr">' + esc(CONFIG.email) + '</a>' : '';
  set('cEmail', mail || tbd);
  set('fEmail', mail);
  set('tbEmail', CONFIG.email ? '<svg><use href="#i-mail"/></svg>' + mail : '');
  set('cPhone', CONFIG.phone ? '<a href="tel:' + esc(CONFIG.phone.replace(/\s/g, '')) + '" dir="ltr">' + esc(CONFIG.phone) + '</a>' : tbd);
  var reg = [CONFIG.cr && (t('cr') + ' ' + esc(CONFIG.cr)), CONFIG.vat && (t('vat') + ' ' + esc(CONFIG.vat))].filter(Boolean).join(' · ');
  set('cReg', reg || tbd);
  set('fLegal', reg);
  if ($('yr')) $('yr').textContent = new Date().getFullYear();

  // mobile menu and dropdown
  var nav = $('nav'), mb = $('menuBtn');
  if (mb) mb.addEventListener('click', function () { var o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o); });
  document.querySelectorAll('.dd>button').forEach(function (b) {
    b.addEventListener('click', function () { var d = b.parentNode; var o = d.classList.toggle('open'); b.setAttribute('aria-expanded', o); });
  });
  document.addEventListener('click', function (e) { document.querySelectorAll('.dd.open').forEach(function (d) { if (!d.contains(e.target)) d.classList.remove('open'); }); });

  // form
  var form = $('reqForm'), notice = $('formNotice');
  if (form) {
    try {
      var ty = new URL(location.href).searchParams.get('type');
      if (ty && form.type.querySelector('option[value="' + ty.replace(/[^a-z]/g, '') + '"]')) form.type.value = ty;
      var it = new URL(location.href).searchParams.get('item');
      if (it && form.ref) form.ref.value = it.replace(/[^A-Za-z0-9-]/g, '').slice(0, 20);
    } catch (e) {}
    var show = function (kind, text, extra) {
      notice.className = 'notice ' + kind;
      notice.textContent = text;
      if (extra) { var pre = document.createElement('pre'); pre.style.cssText = 'white-space:pre-wrap;font:13px/1.5 ui-monospace,monospace;background:#fff;border:1px solid #CBD7E5;border-radius:8px;padding:10px;margin:10px 0 0;direction:ltr;text-align:left'; pre.textContent = extra; notice.appendChild(pre); }
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.website.value) return;
      var v = function (n) { return form[n].value.trim(); };
      var bad = ['name', 'org', 'email', 'message'].some(function (n) { return !v(n); }) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email'));
      if (bad) { show('err', t('req')); return; }
      var typeText = form.type.options[form.type.selectedIndex].text;
      var body = ['Request type: ' + typeText, 'Name: ' + v('name'), 'Organisation: ' + v('org'), 'Email: ' + v('email'), 'Phone: ' + v('phone'), 'City: ' + v('city'), 'Instrument / item codes: ' + v('ref'), 'Language: ' + t('lang'), '', 'Details:', v('message')].join('\n');
      var subject = t('subj') + ' – ' + typeText + ' – ' + v('org');
      var btn = form.querySelector('button[type=submit]');
      var sending = welabsSend(subject, {request_type: typeText, name: v('name'), organisation: v('org'), email: v('email'), replyto: v('email'), phone: v('phone'), city: v('city'), reference: v('ref'), message: v('message'), language: t('lang')});
      if (sending) {
        btn.disabled = true;
        sending.then(function () { form.reset(); show('ok', t('sent')); }).catch(function () { show('err', t('fail'), subject + '\n\n' + body); }).then(function () { btn.disabled = false; });
        return;
      }
      if (!CONFIG.email) { show('err', t('noEmail'), subject + '\n\n' + body); return; }
      location.href = 'mailto:' + CONFIG.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      show('ok', t('opened') + CONFIG.email + '.', body);
    });
  }

  // reveal on scroll
  var rvs = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, {rootMargin: '0px 0px -8% 0px'});
    rvs.forEach(function (el) { io.observe(el); });
  } else rvs.forEach(function (el) { el.classList.add('in'); });
})();

/* ===== Quote list, catalogue, PWA ===== */
(function () {
  var lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
  var M = {en: {add: 'Add to quote list', addS: 'Add', added: 'Added ✓', res: 'products', req: 'Please add at least one item and fill in your name, organisation and a valid email.', opened: 'Your email app should now open with your list. Please press Send there. If nothing opened, copy the text below and email it to ', subj: 'WELABS quotation request', rm: 'Remove', sending: 'Sending your request…', sent: 'Thank you. Your quotation request has been sent. Our team will reply by email.', fail: 'Sorry, the request could not be sent. Please try again, or email the text below to welabs.ksa@outlook.com.'},
           ar: {add: 'أضف إلى قائمة عرض السعر', addS: 'أضف', added: 'تمت الإضافة ✓', res: 'منتج', req: 'يرجى إضافة صنف واحد على الأقل وتعبئة الاسم والجهة وبريد إلكتروني صحيح.', opened: 'سيُفتح تطبيق البريد لديك وفيه قائمتك. يرجى الضغط على إرسال هناك. إن لم يُفتح، انسخ النص أدناه وأرسله إلى ', subj: 'طلب عرض سعر من موقع وي لابز', rm: 'إزالة', sending: 'جارٍ إرسال طلبك…', sent: 'شكراً لك. تم إرسال طلب عرض السعر وسيرد فريقنا عبر البريد الإلكتروني.', fail: 'عذراً، تعذّر إرسال الطلب. يرجى المحاولة مرة أخرى أو إرسال النص أدناه إلى welabs.ksa@outlook.com.'}}[lang];
  var KEY = 'welabs_quote';
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function save(l) { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch (e) {} badge(); }
  function badge() {
    var n = load().reduce(function (a, x) { return a + 1; }, 0);
    document.querySelectorAll('[data-qcount]').forEach(function (el) { el.textContent = n; el.hidden = !n; });
  }
  function add(id, q, n, c) {
    var l = load(), f = l.filter(function (x) { return x.id === id; })[0];
    if (f) f.q = Math.min(9999, f.q + q); else l.push(n ? {id: id, q: q, n: n, c: c || ''} : {id: id, q: q});
    save(l);
  }
  badge();
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.addq');
    if (!b) return;
    var q = 1, qs = b.getAttribute('data-qty');
    if (qs) { var inp = document.querySelector(qs); q = Math.max(1, parseInt(inp && inp.value, 10) || 1); }
    add(b.getAttribute('data-id'), q, b.getAttribute('data-name'), b.getAttribute('data-group'));
    var sp = b.querySelector('span'); b.classList.add('done'); sp.textContent = M.added;
    setTimeout(function () { b.classList.remove('done'); sp.textContent = b.getAttribute('data-short') ? M.addS : M.add; }, 1600);
  });

  // catalogue filter + search
  var list = document.getElementById('plist');
  if (list) {
    var cards = [].slice.call(list.querySelectorAll('.pcard'));
    var params = new URL(location.href).searchParams;
    var cat = params.get('cat') || '', qInput = document.querySelector('.ph .psearch input');
    if (qInput) qInput.value = params.get('q') || '';
    var apply = function () {
      var words = (qInput ? qInput.value : '').toLowerCase().split(/\s+/).filter(Boolean), n = 0;
      cards.forEach(function (c) {
        var ok = (!cat || c.getAttribute('data-cat') === cat) && words.every(function (w) { return c.getAttribute('data-text').indexOf(w) > -1; });
        c.hidden = !ok; if (ok) n++;
      });
      document.getElementById('rcount').textContent = n + ' ' + M.res;
      document.getElementById('pempty').hidden = n > 0;
      document.querySelectorAll('#chips .chip, #side button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-cat') === cat); });
      var u = new URL(location.href); cat ? u.searchParams.set('cat', cat) : u.searchParams.delete('cat');
      qInput && qInput.value ? u.searchParams.set('q', qInput.value) : u.searchParams.delete('q');
      history.replaceState(null, '', u);
    };
    document.querySelectorAll('#chips .chip, #side button').forEach(function (b) {
      b.addEventListener('click', function () { cat = b.getAttribute('data-cat'); apply(); });
    });
    if (qInput) {
      qInput.addEventListener('input', apply);
      qInput.form.addEventListener('submit', function (e) { e.preventDefault(); apply(); });
    }
    apply();
  }

  function logH(n, s) { try { var h = JSON.parse(localStorage.getItem('welabs_hist')) || []; h.push({t: Date.now(), n: n, s: s}); localStorage.setItem('welabs_hist', JSON.stringify(h.slice(-50))); } catch (e) {} }
  // quote list page
  var ql = document.getElementById('qList');
  if (ql) {
    var data = JSON.parse(document.getElementById('catData').textContent);
    var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); };
    var render = function () {
      var l = load().filter(function (x) { return data[x.id] || x.n; });
      ql.innerHTML = l.map(function (x) {
        var d = data[x.id] || {n: x.n, c: x.c, u: 'reference-materials/'};
        return '<li data-id="' + x.id + '"><div><a href="../products/' + d.u + '">' + esc(d.n) + '</a><small><span dir="ltr">' + x.id + '</span> · ' + esc(d.c) + '</small></div>' +
          '<div class="st"><button type="button" data-d="-1" aria-label="-">−</button><input type="number" min="1" max="9999" value="' + x.q + '" aria-label="Qty"><button type="button" data-d="1" aria-label="+">+</button></div>' +
          '<button type="button" class="rm" aria-label="' + M.rm + '">×</button></li>';
      }).join('');
      document.getElementById('qEmpty').hidden = l.length > 0;
      document.getElementById('qCount').textContent = l.length ? '(' + l.length + ')' : '';
      document.getElementById('qClear').hidden = !l.length;
    };
    var setQ = function (id, q) { var l = load(); l.forEach(function (x) { if (x.id === id) x.q = Math.max(1, Math.min(9999, q || 1)); }); save(l); };
    ql.addEventListener('click', function (e) {
      var li = e.target.closest('li'); if (!li) return; var id = li.getAttribute('data-id');
      if (e.target.classList.contains('rm')) { save(load().filter(function (x) { return x.id !== id; })); render(); }
      var d = e.target.getAttribute('data-d');
      if (d) { var inp = li.querySelector('input'); inp.value = Math.max(1, (parseInt(inp.value, 10) || 1) + +d); setQ(id, +inp.value); }
    });
    ql.addEventListener('change', function (e) { var li = e.target.closest('li'); if (li && e.target.tagName === 'INPUT') setQ(li.getAttribute('data-id'), parseInt(e.target.value, 10)); });
    document.getElementById('qClear').addEventListener('click', function () { save([]); render(); });
    render();
    var qf = document.getElementById('qForm'), qn = document.getElementById('qNotice');
    qf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (qf.website.value) return;
      var v = function (n) { return qf[n].value.trim(); };
      var l = load().filter(function (x) { return data[x.id] || x.n; });
      if ((!l.length && !v('more')) || !v('name') || !v('org') || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email'))) { qn.className = 'notice err'; qn.textContent = M.req; return; }
      var lines = l.map(function (x, i) { return (i + 1) + '. ' + x.id + ' – ' + (data[x.id] ? data[x.id].n : x.n) + ' – Qty ' + x.q; });
      var body = ['Quotation request (no prices shown on website)', '', 'Items:'].concat(lines, ['', 'Other items / notes: ' + v('more'), '', 'Name: ' + v('name'), 'Organisation: ' + v('org'), 'Email: ' + v('email'), 'Mobile: ' + v('phone'), 'City: ' + v('city'), 'Urgency: ' + v('urg')]).join('\n');
      var subject = M.subj + ' – ' + v('org');
      var showText = function (cls, msg) { qn.className = 'notice ' + cls; qn.textContent = msg; var pre = document.createElement('pre'); pre.style.cssText = 'white-space:pre-wrap;font:13px/1.5 ui-monospace,monospace;background:#fff;border:1px solid #CBD7E5;border-radius:8px;padding:10px;margin:10px 0 0;direction:ltr;text-align:left'; pre.textContent = body; qn.appendChild(pre); };
      var sending = welabsSend(subject, {request_type: 'Quotation (quote list)', items: lines.join('\n'), other_items: v('more'), name: v('name'), organisation: v('org'), email: v('email'), replyto: v('email'), phone: v('phone'), city: v('city'), urgency: v('urg'), language: lang});
      var btn = qf.querySelector('button[type=submit]');
      if (sending) {
        btn.disabled = true; qn.className = 'notice'; qn.textContent = M.sending;
        sending.then(function () { logH(l.length, v('urg')); save([]); render(); qf.reset(); qn.className = 'notice ok'; qn.textContent = M.sent; })
          .catch(function () { showText('err', M.fail); }).then(function () { btn.disabled = false; });
        return;
      }
      logH(l.length, v('urg'));
      var to = CONFIG.email || '';
      location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      showText('ok', M.opened + to + '.');
    });
  }

  // reference materials request -> quote list line
  var rmf = document.getElementById('rmForm');
  if (rmf) rmf.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = function (id) { return document.getElementById(id).value.trim(); }, msg = document.getElementById('rmMsg');
    if (!v('rm_a')) { msg.className = 'authmsg err'; msg.textContent = lang === 'ar' ? 'يرجى إدخال اسم المادة.' : 'Please enter the analyte or product name.'; return; }
    var name = [v('rm_a'), v('rm_m'), v('rm_c'), v('rm_g')].filter(Boolean).join(' – ');
    add('WL-RM-REQ-' + Date.now().toString(36).toUpperCase(), Math.max(1, parseInt(v('rm_q'), 10) || 1), name, lang === 'ar' ? 'مواد مرجعية حسب الطلب' : 'Reference material request');
    rmf.reset(); msg.className = 'authmsg ok'; msg.textContent = M.added + (lang === 'ar' ? ' – يمكنك إضافة مادة أخرى أو فتح قائمة عرض السعر.' : ' – add another or open your quote list.');
  });

  // PWA: service worker + install button
  var root = document.querySelector('link[rel=manifest]');
  if ('serviceWorker' in navigator && root && location.protocol === 'https:') {
    navigator.serviceWorker.register(new URL('sw.js', root.href).href).catch(function () {});
  }
  var deferred = null, ib = document.getElementById('installBtn');
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; if (ib) ib.hidden = false; });
  if (ib) ib.addEventListener('click', function () { if (!deferred) return; deferred.prompt(); deferred.userChoice.then(function () { deferred = null; ib.hidden = true; }); });
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) { var im = document.getElementById('installedMsg'); if (im) im.hidden = false; }
})();

/* ===== Account: settings, history, Firebase sign-in (password now, phone OTP when enabled) ===== */
(function () {
  var lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
  var M = {en: {off: 'Sign-in is being set up.', bad: 'Please enter a valid email and a password of at least 8 characters.', regd: 'Account created. You are now signed in.', reset: 'A password reset link has been sent to your email.', phone: 'Enter a valid Saudi mobile number (5XXXXXXXX).', sent: 'Code sent by SMS.', code: 'Enter the 6-digit code.', hi: 'Signed in as ', reg: 'Create account', sign: 'Sign in', toReg: 'New here? Create an account', toSign: 'Already registered? Sign in', items: 'items', fail: 'Sign-in failed: '},
           ar: {off: 'يجري إعداد تسجيل الدخول.', bad: 'يرجى إدخال بريد إلكتروني صحيح وكلمة مرور من 8 أحرف على الأقل.', regd: 'تم إنشاء الحساب وتسجيل دخولك.', reset: 'تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك.', phone: 'أدخل رقم جوال سعودي صحيح (5XXXXXXXX).', sent: 'تم إرسال الرمز برسالة نصية.', code: 'أدخل الرمز المكوّن من 6 أرقام.', hi: 'تم تسجيل الدخول باسم ', reg: 'إنشاء حساب', sign: 'تسجيل الدخول', toReg: 'جديد؟ أنشئ حساباً', toSign: 'لديك حساب؟ سجّل الدخول', items: 'أصناف', fail: 'تعذّر تسجيل الدخول: '}}[lang];
  var $ = function (id) { return document.getElementById(id); };
  // text size
  var seg = $('fsSeg');
  if (seg) {
    var cur = '1'; try { cur = localStorage.getItem('welabs_fs') || '1'; } catch (e) {}
    var mark = function () { seg.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-fs') === cur); }); };
    seg.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; cur = b.getAttribute('data-fs');
      var h = document.documentElement; h.classList.remove('fs2', 'fs3'); if (cur !== '1') h.classList.add('fs' + cur);
      try { localStorage.setItem('welabs_fs', cur); } catch (e2) {} mark();
    });
    mark();
  }
  // request history
  var hist = $('hist');
  if (hist) {
    var hs = []; try { hs = JSON.parse(localStorage.getItem('welabs_hist')) || []; } catch (e) {}
    hist.innerHTML = hs.slice().reverse().slice(0, 20).map(function (h) { return '<li>' + new Date(h.t).toLocaleString(lang === 'ar' ? 'ar-SA' : 'en-GB') + '<small>' + h.n + ' ' + M.items + (h.s ? ' · ' + h.s : '') + '</small></li>'; }).join('');
    $('histEmpty').hidden = hs.length > 0;
  }
  // auth
  var box = $('authBox'), FB = (typeof CONFIG !== 'undefined') && CONFIG.firebase;
  var otpTab = box && box.querySelector('[data-tab=otp]');
  if (otpTab && !(FB && CONFIG.phoneOtp)) otpTab.hidden = true;
  var prefill = function (u) {
    if (!u) return;
    var nm = u.displayName || '';
    [['q_name', nm.split(' | ')[0]], ['q_org', nm.split(' | ')[1] || ''], ['q_email', u.email || ''], ['q_phone', u.phoneNumber || ''], ['f_name', nm.split(' | ')[0]], ['f_org', nm.split(' | ')[1] || ''], ['f_email', u.email || ''], ['f_phone', u.phoneNumber || '']]
      .forEach(function (p) { var el = $(p[0]); if (el && !el.value && p[1]) el.value = p[1]; });
  };
  if (!FB) { if (box) box.setAttribute('data-off', ''); return; }
  if (!box && !$('qForm') && !$('reqForm')) return;
  if ($('authOff')) $('authOff').hidden = true;
  var base = (document.querySelector('link[rel=manifest]') ? new URL('assets/', document.querySelector('link[rel=manifest]').href).href : 'https://www.gstatic.com/firebasejs/10.14.1/');
  var load = function (src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); };
  load(base + 'firebase-app-compat.js').then(function () { return load(base + 'firebase-auth-compat.js'); }).then(function () {
    firebase.initializeApp(FB);
    var auth = firebase.auth(); auth.languageCode = lang;
    auth.onAuthStateChanged(function (u) {
      prefill(u);
      if (box) { $('authOut').hidden = !!u; $('authIn').hidden = !u; if (u) $('whoami').textContent = M.hi + (u.displayName ? u.displayName.replace(' | ', ', ') + ' · ' : '') + (u.email || u.phoneNumber || ''); }
      document.querySelectorAll('.acc-b').forEach(function (a) { a.classList.toggle('on', !!u); });
    });
    if (!box) return;
    var msg = function (cls, t) { var m = $('authMsg'); m.className = 'authmsg ' + cls; m.textContent = t; };
    var err = function (e) { msg('err', M.fail + ((e && e.message) || e).replace('Firebase: ', '')); };
    var reg = false;
    box.querySelectorAll('.seg [data-tab]').forEach(function (b) { b.addEventListener('click', function () {
      box.querySelectorAll('.seg [data-tab]').forEach(function (x) { x.classList.toggle('on', x === b); });
      $('pwForm').hidden = b.getAttribute('data-tab') !== 'pw'; $('otpForm').hidden = b.getAttribute('data-tab') !== 'otp'; msg('', '');
    }); });
    $('toggleReg').addEventListener('click', function () { reg = !reg; $('nameRow').hidden = !reg; $('pwGo').textContent = reg ? M.reg : M.sign; this.textContent = reg ? M.toSign : M.toReg; $('a_pw').autocomplete = reg ? 'new-password' : 'current-password'; });
    $('pwForm').addEventListener('submit', function (e) {
      e.preventDefault(); var em = $('a_email').value.trim(), pw = $('a_pw').value;
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em) || pw.length < 8) { msg('err', M.bad); return; }
      (reg ? auth.createUserWithEmailAndPassword(em, pw).then(function (c) { var n = $('a_name').value.trim(); return (n ? c.user.updateProfile({displayName: n.replace(/\s*[,،]\s*/, ' | ')}) : null); }).then(function () { var u = auth.currentUser; msg('ok', M.regd); prefill(u); $('whoami').textContent = M.hi + (u.displayName ? u.displayName.replace(' | ', ', ') + ' · ' : '') + u.email; })
           : auth.signInWithEmailAndPassword(em, pw)).catch(err);
    });
    $('forgot').addEventListener('click', function () { var em = $('a_email').value.trim(); if (!em) { msg('err', M.bad); return; } auth.sendPasswordResetEmail(em).then(function () { msg('ok', M.reset); }).catch(err); });
    $('signOut').addEventListener('click', function () { auth.signOut(); });
    if (CONFIG.phoneOtp) {
      var conf = null, rv = new firebase.auth.RecaptchaVerifier('recap', {size: 'invisible'});
      $('otpForm').addEventListener('submit', function (e) {
        e.preventDefault(); var n = $('a_phone').value.replace(/\D/g, '').replace(/^0/, '');
        if (!/^5\d{8}$/.test(n)) { msg('err', M.phone); return; }
        auth.signInWithPhoneNumber('+966' + n, rv).then(function (c) { conf = c; $('codeRow').hidden = false; $('a_code').focus(); msg('ok', M.sent); }).catch(err);
      });
      $('otpVerify').addEventListener('click', function () { var c = $('a_code').value.trim(); if (!/^\d{6}$/.test(c) || !conf) { msg('err', M.code); return; } conf.confirm(c).catch(err); });
    }
  }).catch(function () { if (box) box.setAttribute('data-off', ''); });
})();

/* ===== Mobile app layer: search placeholder, add-to-list toast, banner dots ===== */
(function () {
  var ar = document.documentElement.lang === 'ar';
  document.querySelectorAll('.msearch input').forEach(function (i) {
    i.placeholder = i.getAttribute(ar ? 'data-ph-ar' : 'data-ph-en');
    var q = new URL(location.href).searchParams.get('q'); if (q && /\/products\/$/.test(location.pathname)) i.value = q;
  });
  // keep catalogue filter in sync when searching from the header on the catalogue page
  var ms = document.querySelector('.msearch'), ps = document.querySelector('.ph .psearch input');
  if (ms && ps) {
    var mi = ms.querySelector('input');
    mi.addEventListener('input', function () { ps.value = mi.value; ps.dispatchEvent(new Event('input', {bubbles: true})); });
    ms.addEventListener('submit', function (e) { e.preventDefault(); ps.value = mi.value; ps.dispatchEvent(new Event('input', {bubbles: true})); mi.blur(); });
  }
  var toast, tt;
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.addq');
    if (!b) return;
    if (b.classList.contains('mplus')) { b.classList.add('done'); setTimeout(function () { b.classList.remove('done'); }, 1400); }
    if (!toast) {
      toast = document.createElement('div'); toast.className = 'toast'; toast.setAttribute('role', 'status');
      var base = (document.querySelector('.tabbar a[href*="/quote/"]') || {}).href || '../quote/';
      toast.innerHTML = '<span>' + (ar ? 'أُضيف إلى قائمة عرض السعر' : 'Added to your quote list') + '</span><a href="' + base + '">' + (ar ? 'عرض القائمة' : 'View list') + '</a>';
      document.body.appendChild(toast);
    }
    toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('show'); }, 2600);
    document.querySelectorAll('[data-qcount]').forEach(function (el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); });
  });
  var tr = document.getElementById('bTrack'), dots = document.querySelectorAll('#bDots i');
  if (tr && dots.length) {
    var cur = 0, set = function (i) { dots.forEach(function (d, k) { d.classList.toggle('on', k === i); }); cur = i; };
    tr.addEventListener('scroll', function () {
      var w = tr.firstElementChild.getBoundingClientRect().width + 10;
      set(Math.min(dots.length - 1, Math.round(Math.abs(tr.scrollLeft) / w)));
    }, {passive: true});
    var auto = setInterval(function () {
      if (document.hidden || !tr.offsetParent) return;
      var n = (cur + 1) % dots.length, w = tr.firstElementChild.getBoundingClientRect().width + 10;
      tr.scrollTo({left: (ar ? -1 : 1) * n * w, behavior: 'smooth'});
    }, 5000);
    tr.addEventListener('touchstart', function () { clearInterval(auto); }, {passive: true});
  }
})();

/* ===== Phone shown in "Desktop site" mode: offer the app layout ===== */
(function () {
  var ar = document.documentElement.lang === 'ar';
  var small = Math.min(screen.width, screen.height) <= 600, wide = window.innerWidth >= 900;
  var touch = window.matchMedia && matchMedia('(pointer:coarse)').matches;
  if (!(small && wide && touch) || sessionStorage.getItem('welabs_dsk')) return;
  var b = document.createElement('div'); b.className = 'dsknote';
  b.innerHTML = '<span>' + (ar ? 'تعرض الآن نسخة الكمبيوتر. لعرض نسخة التطبيق: من قائمة المتصفح ⋮ ألغِ تحديد «موقع لسطح المكتب» (Desktop site).' : 'You are seeing the desktop version. For the app layout, open the browser menu ⋮ and untick "Desktop site".') + '</span><button type="button" aria-label="Close">×</button>';
  document.body.insertBefore(b, document.body.firstChild);
  b.querySelector('button').onclick = function () { b.remove(); sessionStorage.setItem('welabs_dsk', 1); };
})();

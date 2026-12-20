/* ===== WELABS site settings: edit these values ===== */
var CONFIG = {
  email: "welabs.ksa@outlook.com", // mailbox that receives requests
  phone: "",          // e.g. "+966 5X XXX XXXX"
  cr: "",             // Commercial Registration number
  vat: "",            // VAT registration number
  formEndpoint: ""    // optional form service URL; empty = visitor's email app
};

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
      if (CONFIG.formEndpoint) {
        fetch(CONFIG.formEndpoint, {method: 'POST', headers: {'Accept': 'application/json', 'Content-Type': 'application/json'}, body: JSON.stringify({_subject: subject, type: typeText, name: v('name'), organisation: v('org'), email: v('email'), phone: v('phone'), city: v('city'), reference: v('ref'), message: v('message'), language: t('lang')})})
          .then(function (r) { if (!r.ok) throw new Error(r.status); form.reset(); show('ok', t('sent')); })
          .catch(function () { show('err', t('fail')); });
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

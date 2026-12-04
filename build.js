// Builds dist/index.html from content.json. Run: node build.js
const fs = require('fs');
const path = require('path');
const c = JSON.parse(fs.readFileSync(path.join(__dirname, 'content.json'), 'utf8'));
c.site = c.site || {};
c.strip = c.strip || [];
const ICONS = [
 "<svg viewBox=\"0 0 24 24\"><path d=\"M4 19.5A2.5 2.5 0 0 1 6.5 17H20\"/><path d=\"M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z\"/><path d=\"M9 7h7M9 11h5\"/></svg>",
 "<svg viewBox=\"0 0 24 24\"><path d=\"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z\"/><path d=\"M14 2v6h6\"/><circle cx=\"11\" cy=\"14\" r=\"2.5\"/><path d=\"m13 16 2.5 2.5\"/></svg>",
 "<svg viewBox=\"0 0 24 24\"><path d=\"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z\"/><path d=\"M14 2v6h6\"/><path d=\"m8.5 14.5 2 2 4-4\"/></svg>",
 "<svg viewBox=\"0 0 24 24\"><path d=\"M4 21V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v15\"/><path d=\"M15 11h3a2 2 0 0 1 2 2v8\"/><path d=\"M2 21h20\"/><path d=\"M8 8h3M8 12h3M8 16h3\"/></svg>",
 "<svg viewBox=\"0 0 24 24\"><path d=\"M12 3v18\"/><path d=\"M5 7h14\"/><path d=\"m5 7-3 7a3 3 0 0 0 6 0z\"/><path d=\"m19 7-3 7a3 3 0 0 0 6 0z\"/><path d=\"M8 21h8\"/></svg>",
 "<svg viewBox=\"0 0 24 24\"><rect x=\"2\" y=\"7\" width=\"20\" height=\"14\" rx=\"2\"/><path d=\"M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2\"/><path d=\"M2 13h20\"/></svg>",
 "<svg viewBox=\"0 0 24 24\"><rect x=\"2\" y=\"3\" width=\"20\" height=\"14\" rx=\"2\"/><path d=\"M8 21h8M12 17v4\"/><path d=\"M7 12l3-3 2 2 4-4\"/></svg>",
 "<svg viewBox=\"0 0 24 24\"><path d=\"M3 3v18h18\"/><path d=\"M7 15l4-4 3 3 5-6\"/><circle cx=\"19\" cy=\"8\" r=\"1.5\"/></svg>",
 "<svg viewBox=\"0 0 24 24\"><path d=\"M12 3a7 7 0 1 0 7 9 5.5 5.5 0 0 1-7-9z\"/><path d=\"M17 3v4M15 5h4\"/></svg>",
 "<svg viewBox=\"0 0 24 24\"><path d=\"M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z\"/><path d=\"m9 12 2 2 4-4\"/></svg>",
 "<svg viewBox=\"0 0 24 24\"><path d=\"m2 9 10-5 10 5-10 5z\"/><path d=\"M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5\"/><path d=\"M22 9v6\"/></svg>"
];
const ORDER = [5, 1, 2, 0, 7, 6, 4, 8, 10];
const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
const GENERIC = '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 12h8M12 8v8"/></svg>';
const FB = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v7h4v-7h3l1-4h-4V8z"/></svg>';
const YT = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/></svg>';
const PL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h12M3 11h12M3 16h7"/><path d="m17 13 5 3-5 3z"/></svg>';

const esc = (v) => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const list = (a) => (Array.isArray(a) ? a : []);
const safeUrl = (u) => (/^https?:\/\//i.test(String(u || '').trim()) ? esc(String(u).trim()) : '');
const phoneDigits = String(c.contact.phone || '').replace(/\D/g, '');
const waNumber = phoneDigits.startsWith('20') ? phoneDigits : '20' + phoneDigits.replace(/^0/, '');
const WA = 'https://wa.me/' + waNumber;

const services = list(c.services.items).map((s, i) => `
        <article class="svc">
          <span class="svc-icon" aria-hidden="true">${ICONS[ORDER[i]] || GENERIC}</span>
          <h3>${esc(s.title)}</h3>
          <p>${esc(s.text)}</p>
        </article>`).join('\n');

const why = list(c.why.items).map((w, i) => `
        <div class="why-item">
          <span class="why-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
          <h3>${esc(w.title)}</h3>
          <p>${esc(w.text)}</p>
        </div>`).join('\n');

const social = [
  [c.social.facebook_url, FB, 'صفحتنا على فيسبوك'],
  [c.social.youtube_url, YT, 'قناتنا على يوتيوب'],
  [c.social.playlist_url, PL, c.social.playlist_label || 'قايمة الفيديوهات'],
].filter((x) => safeUrl(x[0])).map((x) =>
  `          <li><a class="social-link" href="${safeUrl(x[0])}" target="_blank" rel="noopener">${x[1]}<span>${esc(x[2])}</span></a></li>`).join('\n');

const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(c.site.name)}</title>
  <meta name="description" content="${esc(c.site.description)}">
  <meta name="theme-color" content="#0B1F3A">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="ar_EG">
  <meta property="og:site_name" content="${esc(c.site.name)}">
  <meta property="og:title" content="${esc(c.site.name)}">
  <meta property="og:description" content="${esc(c.site.description)}">
  <link rel="icon" href="assets/img/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="32x32" href="assets/img/favicon-32.png">
  <link rel="apple-touch-icon" href="assets/img/logo-192.png">
  <link rel="preload" href="assets/fonts/tajawal-800-arabic.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="assets/fonts/tajawal-400-arabic.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="assets/css/fonts.css">
  <link rel="stylesheet" href="assets/css/styles.css">
  <style>
    .consult{border:0;padding:0;border-radius:18px;max-width:min(480px,calc(100vw - 24px));width:100%;box-shadow:0 24px 60px rgba(6,18,37,.45);background:#fff;color:#16202E;font-family:inherit}
    .consult::backdrop{background:rgba(6,18,37,.62)}
    .consult-box{padding:1.5rem 1.4rem 1.4rem}
    .consult-head{display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;margin-bottom:.4rem}
    .consult h2{margin:0;font-size:1.35rem;line-height:1.4}
    .consult-close{background:none;border:0;font-size:1.8rem;line-height:1;cursor:pointer;color:#6B7787;padding:0 .3rem}
    .consult-sub{margin:0 0 1rem;color:#3C4757;font-size:.97rem;line-height:1.8}
    .consult label{display:block;font-weight:700;font-size:.95rem;margin:.8rem 0 .3rem}
    .consult input,.consult textarea{width:100%;box-sizing:border-box;border:1px solid #D9D2C0;border-radius:10px;padding:.7rem .8rem;font:inherit;font-size:1rem;background:#FBFAF7;color:#16202E}
    .consult textarea{min-height:120px;resize:vertical}
    .consult input:focus,.consult textarea:focus{outline:3px solid #C9A24B;outline-offset:1px}
    .consult .trap{position:absolute;inset-inline-start:-9999px;width:1px;height:1px;overflow:hidden}
    .consult-send{margin-top:1.1rem;width:100%;border:0;cursor:pointer;font:inherit;font-weight:700}
    .consult-send[disabled]{opacity:.6;cursor:wait}
    .consult-msg{margin:.9rem 0 0;font-size:.97rem;line-height:1.8;border-radius:10px;padding:.7rem .8rem}
    .consult-msg.ok{background:#EAF5EC;color:#1E5B2B}
    .consult-msg.bad{background:#FBECEA;color:#8A2A1D}
    .consult-wa{display:inline-block;margin-top:.5rem;font-weight:700}
  </style>
</head>
<body>
<a class="skip" href="#main">تخطّى للمحتوى</a>

<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="#top" aria-label="${esc(c.site.name)} - الصفحة الرئيسية">
      <img class="brand-logo" src="assets/img/logo-96.png" width="52" height="52" alt="شعار ${esc(c.site.short_name)}">
      <span class="brand-text">
        <strong>${esc(c.site.short_name)}</strong>
        <small>${esc(c.site.tagline)}</small>
      </span>
    </a>

    <button class="nav-toggle" aria-expanded="false" aria-controls="site-nav" aria-label="القائمة">
      <span></span><span></span><span></span>
    </button>

    <nav class="site-nav" id="site-nav">
      <ul class="nav-list">
        <li><a href="#services">خدماتنا</a></li>
        <li><a href="#about">عن المكتب</a></li>
        <li><a href="#why">لماذا نحن</a></li>
        <li><a href="#contact">تواصل معنا</a></li>
      </ul>
      <a class="btn btn-gold btn-sm" href="${WA}" data-consult>اطلب استشارة مجانًا</a>
    </nav>
  </div>
</header>

<main id="main">
  <section class="hero" id="top">
    <div class="pattern" aria-hidden="true"></div>
    <div class="container hero-grid">
      <div class="hero-copy">
        <p class="eyebrow">${esc(c.hero.eyebrow)}</p>
        <h1><span class="nb">${esc(c.hero.title_1)}</span> <span class="nb">${esc(c.hero.title_2)} <span class="gold">${esc(c.hero.title_gold)}</span></span></h1>
        <p class="lead">${esc(c.hero.lead)}</p>
        <div class="hero-actions">
          <a class="btn btn-gold" href="${WA}" target="_blank" rel="noopener">${esc(c.hero.button_main)}</a>
          <a class="btn btn-ghost" href="#services">${esc(c.hero.button_second)}</a>
        </div>
        <ul class="hero-facts">
${list(c.hero.bullets).map((b) => `          <li>${esc(b.text)}</li>`).join('\n')}
        </ul>
      </div>

      <aside class="hero-card" aria-label="${esc(c.hero.card_title)}">
        <p class="card-kicker">${esc(c.hero.card_title)}</p>
        <ul class="card-list">
${list(c.hero.card_items).map((b) => `          <li>${CHECK} ${esc(b.text)}</li>`).join('\n')}
        </ul>
      </aside>
    </div>
  </section>

  <div class="strip">
    <div class="container strip-inner">
${list(c.strip).map((b) => `      <span>${esc(b.text)}</span>`).join('\n')}
    </div>
  </div>

  <section class="section" id="services">
    <div class="container">
      <div class="section-head">
        <p class="eyebrow eyebrow-dark">خدماتنا</p>
        <h2>${esc(c.services.title)}</h2>
        <p class="section-sub">${esc(c.services.subtitle)}</p>
      </div>

      <div class="svc-grid">${services}
      </div>
    </div>
  </section>

  <section class="section section-cream" id="about">
    <div class="container about-grid">
      <div class="about-copy">
        <p class="eyebrow eyebrow-dark">عن المكتب</p>
        <h2>${esc(c.about.title)}</h2>
        <p>${esc(c.about.text_1)}</p>
        <p>${esc(c.about.text_2)}</p>
        <a class="text-link" href="#contact">${esc(c.about.link_text)}</a>
      </div>

      <aside class="facts-card">
        <h3>${esc(c.about.facts_title)}</h3>
        <ul>
${list(c.about.facts).map((f) => `          <li><span class="dot" aria-hidden="true"></span> ${esc(f.text)}</li>`).join('\n')}
        </ul>
      </aside>
    </div>
  </section>

  <section class="section why" id="why">
    <div class="pattern" aria-hidden="true"></div>
    <div class="container">
      <div class="section-head section-head-light">
        <p class="eyebrow">لماذا نحن</p>
        <h2>${esc(c.why.title)}</h2>
      </div>
      <div class="why-grid">${why}
      </div>
    </div>
  </section>

  <section class="section section-cream" id="contact">
    <div class="container">
      <div class="section-head">
        <p class="eyebrow eyebrow-dark">تواصل معنا</p>
        <h2>${esc(c.contact.title)}</h2>
        <p class="section-sub">${esc(c.contact.subtitle)}</p>
      </div>

      <div class="contact-grid">
        <a class="contact-card" href="${WA}" target="_blank" rel="noopener">
          <span class="contact-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 21l2.1-5.4A8.5 8.5 0 1 1 21 11.5z"/></svg></span>
          <span class="contact-label">واتساب واتصال</span>
          <span class="contact-value" dir="ltr">${esc(c.contact.phone)}</span>
          <span class="contact-note">أسرع طريقة توصلنا بيها</span>
        </a>

        <div class="contact-card">
          <span class="contact-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 6 10-6"/></svg></span>
          <span class="contact-label">البريد الإلكتروني</span>
          <a class="contact-value" dir="ltr" href="mailto:${esc(c.contact.email)}">${esc(c.contact.email)}</a>
          <span class="contact-note">لإرسال المستندات</span>
        </div>

        <div class="contact-card">
          <span class="contact-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg></span>
          <span class="contact-label">العنوان</span>
          <span class="contact-value">${esc(c.contact.address)}</span>
          <span class="contact-note">${esc(c.contact.address_note)}</span>
        </div>

        <div class="contact-card">
          <span class="contact-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span>
          <span class="contact-label">مواعيد العمل</span>
          <span class="contact-value">${esc(c.contact.hours)}</span>
          <span class="contact-note">${esc(c.contact.hours_note)}</span>
        </div>
      </div>
${social ? `
      <div class="social" aria-label="صفحاتنا على الإنترنت">
        <p class="social-title">تابعنا</p>
        <ul class="social-list">
${social}
        </ul>
      </div>
` : ''}    </div>
  </section>
</main>

<footer class="site-footer">
  <div class="container footer-inner">
    <div class="footer-brand">
      <img class="brand-logo brand-logo-sm" src="assets/img/logo-96.png" width="44" height="44" alt="" aria-hidden="true">
      <div>
        <strong>${esc(c.site.short_name)}</strong>
        <span>${esc(c.site.tagline)}</span>
      </div>
    </div>
    <nav class="footer-nav" aria-label="روابط التذييل">
      <a href="#services">خدماتنا</a>
      <a href="#about">عن المكتب</a>
      <a href="#why">لماذا نحن</a>
      <a href="#contact">تواصل معنا</a>
    </nav>
    <p class="copyright">© <span id="year">${new Date().getFullYear()}</span> ${esc(c.site.name)}. كل الحقوق محفوظة.</p>
  </div>
</footer>

<script>
  (function () {
    var header = document.querySelector('.site-header');
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('site-nav');
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        header.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
    document.getElementById('year').textContent = new Date().getFullYear();
  })();
</script>

<dialog class="consult" id="consult" aria-labelledby="consult-title">
  <div class="consult-box">
    <div class="consult-head">
      <h2 id="consult-title">اطلب استشارة مجانًا</h2>
      <button type="button" class="consult-close" aria-label="إغلاق" data-close>&times;</button>
    </div>
    <p class="consult-sub">اكتب سؤالك أو طلبك وسيب رقمك، وهيوصل لمكتب أحمد توفيق للمحاسبة.</p>
    <form id="consult-form" novalidate>
      <label for="cf-name">الاسم</label>
      <input id="cf-name" name="name" type="text" autocomplete="name" required maxlength="80">
      <label for="cf-phone">رقم الموبايل</label>
      <input id="cf-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" required maxlength="20" placeholder="01xxxxxxxxx" style="text-align:right">
      <label for="cf-q">سؤالك أو طلبك</label>
      <textarea id="cf-q" name="question" required maxlength="1500"></textarea>
      <div class="trap" aria-hidden="true"><label>لا تملأ هذا الحقل<input type="text" name="botcheck" tabindex="-1" autocomplete="off"></label></div>
      <button class="btn btn-gold consult-send" type="submit">إرسال</button>
      <p class="consult-msg" id="consult-msg" role="status" aria-live="polite" hidden></p>
    </form>
  </div>
</dialog>

<script>
  (function () {
    var ENDPOINT = 'https://api.web3forms.com/submit';
    var WAURL = '${WA}';
    var dlg = document.getElementById('consult');
    var form = document.getElementById('consult-form');
    var msg = document.getElementById('consult-msg');
    var sendBtn = form.querySelector('.consult-send');
    function openDlg(e) {
      e.preventDefault();
      var nav = document.querySelector('.site-header');
      if (nav) nav.classList.remove('nav-open');
      msg.hidden = true;
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
      document.getElementById('cf-name').focus();
    }
    function closeDlg() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
    document.querySelectorAll('[data-consult]').forEach(function (a) { a.addEventListener('click', openDlg); });
    dlg.querySelector('[data-close]').addEventListener('click', closeDlg);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) closeDlg(); });
    function show(kind, html) { msg.className = 'consult-msg ' + kind; msg.innerHTML = html; msg.hidden = false; }
    function waLink(d) {
      var t = 'السلام عليكم، أنا ' + d.name + '. طلب استشارة من الموقع: ' + d.question + ' (رقمي: ' + d.phone + ')';
      return WAURL + '?text=' + encodeURIComponent(t);
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = { name: form.name.value.trim(), phone: form.phone.value.trim(), question: form.question.value.trim() };
      var digits = d.phone.replace(/[^0-9]/g, '');
      if (!d.name || !d.question || digits.length < 8) { show('bad', 'من فضلك اكتب الاسم ورقم الموبايل وسؤالك.'); return; }
      if (form.botcheck.value) { show('ok', 'وصلت رسالتك. شكرًا.'); return; }
      sendBtn.disabled = true; sendBtn.textContent = 'جاري الإرسال...';
      var payload = { access_key: '3c43f705-2be1-486b-beb7-adabf5c321b3', subject: 'طلب استشارة جديد من الموقع', from_name: 'موقع مكتب أحمد توفيق', name: d.name, phone: d.phone, message: d.question, botcheck: '' };
      fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j && (j.success === true || j.success === 'true')) {
            form.reset();
            show('ok', 'وصلت رسالتك للمكتب. شكرًا.<br>لو حابب توصلنا أسرع، ابعتها كمان على واتساب:<br><a class="consult-wa" target="_blank" rel="noopener" href="' + waLink(d) + '">ابعت على واتساب</a>');
          } else { throw new Error('bad'); }
        })
        .catch(function () {
          show('bad', 'حصلت مشكلة ومقدرناش نبعت رسالتك. جرّب تاني، أو ابعتها على واتساب:<br><a class="consult-wa" target="_blank" rel="noopener" href="' + waLink(d) + '">ابعت على واتساب</a>');
        })
        .then(function () { sendBtn.disabled = false; sendBtn.textContent = 'إرسال'; });
    });
  })();
</script>
</body>
</html>
`;

const out = path.join(__dirname, 'dist');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.cpSync(path.join(__dirname, 'assets'), path.join(out, 'assets'), { recursive: true });
for (const f of ['robots.txt', 'sitemap.xml', 'google67f4334810a9e091.html']) {
  if (fs.existsSync(path.join(__dirname, f))) fs.copyFileSync(path.join(__dirname, f), path.join(out, f));
}
console.log('built dist/index.html', html.length, 'bytes');

(function () {
  var doc = document, body = doc.body, root = doc.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };

  /* ---------- Header: solid on scroll, hides on scroll down ---------- */
  var header = $('.site-header'), lastY = window.scrollY, mcta = $('.mobile-cta');
  function onScrollHeader() {
    var y = window.scrollY;
    if (header) {
      header.classList.toggle('solid', y > 40);
      if (!body.classList.contains('nav-open')) header.classList.toggle('hide', y > 640 && y > lastY + 2);
      if (y < lastY - 2) header.classList.remove('hide');
    }
    if (mcta) mcta.classList.toggle('show', y > 420);
    lastY = y;
  }

  /* ---------- Menus ---------- */
  var toggle = $('.menu-toggle');
  if (toggle) toggle.addEventListener('click', function () {
    var open = body.classList.toggle('nav-open');
    header.classList.remove('hide');
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    toggle.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
  });
  $$('.has-menu > .nav-link').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var li = btn.parentElement, open = !li.classList.contains('open');
      $$('.has-menu.open').forEach(function (o) { if (o !== li) { o.classList.remove('open'); o.firstElementChild.setAttribute('aria-expanded', 'false'); } });
      li.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open);
    });
  });
  doc.addEventListener('click', function (e) {
    if (!e.target.closest('.has-menu') && window.innerWidth > 1060) $$('.has-menu.open').forEach(function (o) { o.classList.remove('open'); o.firstElementChild.setAttribute('aria-expanded', 'false'); });
    if (!e.target.closest('#proto')) closeProto();
  });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { $$('.has-menu.open').forEach(function (o) { o.classList.remove('open'); }); closeProto(); }
  });

  /* ---------- Toast + out-of-scope links ---------- */
  var toast = $('#toast'), tt;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(tt);
    tt = setTimeout(function () { toast.classList.remove('show'); }, 3800);
  }
  $$('[data-proto]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      showToast('"' + a.getAttribute('data-proto') + '" is part of the full sitemap and will be designed in the full build.');
    });
  });
  var proto = $('#proto');
  function closeProto() { if (proto) { proto.classList.remove('open'); proto.querySelector('button').setAttribute('aria-expanded', 'false'); } }
  if (proto) proto.querySelector('button').addEventListener('click', function () { this.setAttribute('aria-expanded', proto.classList.toggle('open')); });

  /* ---------- Split headlines into words ---------- */
  var wi = 0;
  function splitWords(node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var parts = n.textContent.split(/(\s+)/), frag = doc.createDocumentFragment();
        parts.forEach(function (p) {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(doc.createTextNode(' ')); return; }
          var w = doc.createElement('span'); w.className = 'w';
          var s = doc.createElement('span'); s.style.setProperty('--i', wi++); s.textContent = p;
          w.appendChild(s); frag.appendChild(w);
        });
        node.replaceChild(frag, n);
      } else if (n.nodeType === 1) splitWords(n);
    });
  }
  $$('.split').forEach(function (el) { wi = 0; splitWords(el); });

  /* ---------- Reveal on view ---------- */
  var revealEls = $$('[data-reveal], .split');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
    revealEls.forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('in');
      else io.observe(el);
    });
  } else revealEls.forEach(function (el) { el.classList.add('in'); });

  /* ---------- Count-up numbers ---------- */
  function countUp(el) {
    var to = parseFloat(el.getAttribute('data-count')), start = null, dur = 2200;
    if (reduce) { el.textContent = to; return; }
    function step(t) {
      if (!start) start = t;
      var p = Math.min(1, (t - start) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = $$('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { countUp(en.target); co.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { c.textContent = reduce ? c.getAttribute('data-count') : '0'; co.observe(c); });
  }

  /* ---------- Hero slideshow (slow crossfade + Ken Burns) ---------- */
  var slides = $$('.hero-slide'), dots = $$('.hero-dots button'), cap = $('[data-hero-caption]'), cnt = $('[data-hero-count]');
  if (slides.length) {
    var cur = 0, DUR = 7000, timer;
    root.style.setProperty('--dur', DUR / 1000 + 's');
    function go(i) {
      slides.forEach(function (s, k) { s.classList.toggle('prev', k === cur && k !== i); s.classList.toggle('active', k === i); });
      dots.forEach(function (d, k) { d.classList.remove('active'); d.classList.toggle('done', k < i); });
      if (dots[i]) { void dots[i].offsetWidth; dots[i].classList.add('active'); }
      if (cap) { cap.style.opacity = 0; setTimeout(function () { cap.textContent = slides[i].getAttribute('data-caption'); cap.style.opacity = 1; }, 500); }
      if (cnt) cnt.textContent = '0' + (i + 1) + ' / 0' + slides.length;
      cur = i;
      clearTimeout(timer);
      if (!reduce) timer = setTimeout(function () { go((cur + 1) % slides.length); }, DUR);
    }
    dots.forEach(function (d, k) { d.addEventListener('click', function () { go(k); }); });
    go(0);
  }

  /* ---------- Statement: words light up while scrolling ---------- */
  var stmt = $('.statement-text'), sws = [];
  if (stmt) {
    (function wrap(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = doc.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(doc.createTextNode(' ')); return; }
            var s = doc.createElement('span'); s.className = 'sw'; s.textContent = p; frag.appendChild(s); sws.push(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) wrap(n);
      });
    })(stmt);
    if (reduce) sws.forEach(function (s) { s.classList.add('lit'); });
  }

  /* ---------- Data center story ---------- */
  var steps = $$('.story-step'), storyImgs = $$('.story-media img'), storyCap = $('[data-story-cap]');
  if (steps.length && 'IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var i = steps.indexOf(en.target);
        steps.forEach(function (s, k) { s.classList.toggle('on', k === i); });
        storyImgs.forEach(function (im, k) { im.classList.toggle('on', k === i); });
        if (storyCap) storyCap.textContent = en.target.getAttribute('data-cap') || '';
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(function (s) { so.observe(s); });
  }

  /* ---------- Product families: hover/focus reveals image ---------- */
  var famRows = $$('.fam-row'), famImgs = $$('.fam-media img'), famN = $('[data-fam-n]');
  function famShow(i) {
    famRows.forEach(function (r, k) { r.classList.toggle('on', k === i); });
    famImgs.forEach(function (im, k) { im.classList.toggle('on', k === i); });
    if (famN) famN.textContent = '0' + (i + 1);
  }
  famRows.forEach(function (r, i) {
    r.addEventListener('mouseenter', function () { famShow(i); });
    r.addEventListener('focus', function () { famShow(i); });
  });

  /* ---------- Data center tabs ---------- */
  var tabs = $$('.dcx-tabs [role=tab]');
  function selectTab(t, focus) {
    tabs.forEach(function (b) {
      var on = b === t;
      b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
      doc.getElementById(b.getAttribute('aria-controls')).hidden = !on;
    });
    $$('.dcx-media img').forEach(function (im) { im.classList.toggle('on', im.getAttribute('data-tab') === t.id); });
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') selectTab(tabs[(i + 1) % tabs.length], true);
      if (e.key === 'ArrowLeft') selectTab(tabs[(i + tabs.length - 1) % tabs.length], true);
    });
  });

  /* ---------- Parallax + scroll-linked progress (one rAF loop) ---------- */
  var px = $$('[data-parallax]'), lines = $$('.progress-line i'), ticking = false;
  function frame() {
    ticking = false;
    var vh = window.innerHeight;
    if (!reduce) px.forEach(function (el) {
      var r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var f = parseFloat(el.getAttribute('data-parallax')) || 0.1;
      var off = (r.top + r.height / 2 - vh / 2) * f;
      el.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0)';
    });
    lines.forEach(function (l) {
      var r = l.closest('section').getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (vh - r.top) / (r.height + vh * 0.2)));
      l.style.transform = 'scaleX(' + p.toFixed(3) + ')';
    });
    if (sws.length && !reduce) {
      var r2 = stmt.getBoundingClientRect();
      var p2 = Math.min(1, Math.max(0, (vh * 0.85 - r2.top) / (r2.height + vh * 0.25)));
      var n = Math.round(p2 * sws.length);
      sws.forEach(function (s, k) { s.classList.toggle('lit', k < n); });
    }
    onScrollHeader();
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  frame();

  /* ---------- Testimonial rail ---------- */
  var rail = $('.rail');
  $$('[data-rail]').forEach(function (b) {
    b.addEventListener('click', function () {
      var card = rail.firstElementChild, w = card ? card.getBoundingClientRect().width + 16 : 400;
      rail.scrollBy({ left: b.getAttribute('data-rail') === 'next' ? w : -w, behavior: reduce ? 'auto' : 'smooth' });
    });
  });
  if (rail) rail.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') rail.scrollBy({ left: 400 });
    if (e.key === 'ArrowLeft') rail.scrollBy({ left: -400 });
  });

  /* ---------- Market panels: touch support ---------- */
  $$('.panel').forEach(function (p) {
    p.addEventListener('mouseenter', function () { $$('.panel.open').forEach(function (o) { o.classList.remove('open'); }); p.classList.add('open'); });
  });

  /* ---------- Sub-nav highlight ---------- */
  var sub = $$('.subnav a');
  if (sub.length && 'IntersectionObserver' in window) {
    var map = {};
    sub.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var sno = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { sub.forEach(function (a) { a.classList.remove('active'); }); if (map[en.target.id]) map[en.target.id].classList.add('active'); } });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(map).forEach(function (id) { var el = doc.getElementById(id); if (el) sno.observe(el); });
  }

  /* ---------- Gated downloads (prototype) ---------- */
  var EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  $$('form[data-unlock]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = f.querySelector('input[type=email]');
      if (!EMAIL.test(input.value)) { input.focus(); showToast('Please enter a valid work email.'); return; }
      var p = doc.createElement('p'); p.style.cssText = 'margin:16px 0 0;color:#fff';
      p.textContent = 'Submittal package requested. In the live site it would arrive by email within minutes. (Prototype: nothing is sent.)';
      f.replaceWith(p);
    });
  });
  $$('[data-download]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); showToast('Prototype: this would download "' + b.getAttribute('data-download') + '".'); });
  });

  /* ---------- Lead source tracking (every form, every channel) ----------
     Captures ad/campaign parameters and the Google Ads click id on arrival,
     keeps them for the visit, remembers the first-touch source, and writes
     them into hidden fields on every quote form. Events go to dataLayer
     for Google Tag Manager / GA4 / Google Ads conversion tracking. */
  window.dataLayer = window.dataLayer || [];
  var TRACK_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid'];
  var touch = (function () {
    var params = new URLSearchParams(location.search), t = {}, fromAd = false;
    try { t = JSON.parse(sessionStorage.getItem('bf_touch') || '{}'); } catch (e) { t = {}; }
    TRACK_KEYS.forEach(function (k) { if (params.get(k)) fromAd = true; });
    if (fromAd) TRACK_KEYS.forEach(function (k) { t[k] = params.get(k) || ''; });
    var refHost = '';
    try { refHost = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) { refHost = ''; }
    if (!t.landing_page || fromAd) {
      t.landing_page = (location.pathname.split('/').pop() || 'index.html') + (location.search || '');
      t.referrer = refHost || '(direct)';
    }
    if (!t.utm_source) {
      t.utm_source = /google\./.test(refHost) ? 'google' : (refHost && refHost !== location.hostname ? refHost : '(direct)');
      t.utm_medium = /google\./.test(refHost) ? 'organic' : (refHost && refHost !== location.hostname ? 'referral' : '(none)');
    }
    try { sessionStorage.setItem('bf_touch', JSON.stringify(t)); } catch (e) {}
    var first = null;
    try { first = localStorage.getItem('bf_first_touch'); } catch (e) {}
    if (!first) {
      first = t.utm_source + ' / ' + t.utm_medium;
      try { localStorage.setItem('bf_first_touch', first); } catch (e) {}
    }
    t.first_touch_source = first;
    return t;
  })();

  $$('[data-call]').forEach(function (a) { a.addEventListener('click', function () { window.dataLayer.push({ event: 'phone_click', page: location.pathname, source: touch.utm_source }); }); });
  $$('[data-email]').forEach(function (a) { a.addEventListener('click', function () { window.dataLayer.push({ event: 'email_click', page: location.pathname, source: touch.utm_source }); }); });

  // Pre-select "I am a" from links like contact.html?role=gc
  var catParam = new URLSearchParams(location.search).get('category');
  var catSel = $('select[name="product_category"]');
  if (catParam && catSel) Array.prototype.forEach.call(catSel.options, function (o) { if (o.getAttribute('data-key') === catParam) catSel.value = o.value; });
  var roleParam = new URLSearchParams(location.search).get('role');
  var roleSel = $('select[name="role"]');
  if (roleParam && roleSel) Array.prototype.forEach.call(roleSel.options, function (o) { if (o.value === roleParam) roleSel.value = roleParam; });

  /* ---------- Selects: show the prompt option as soft placeholder text ---------- */
  $$('select.input').forEach(function (sel) {
    function upd() { sel.classList.toggle('is-empty', !sel.value || (sel.value === 'Not sure yet' && !sel.dataset.touched)); }
    sel.addEventListener('change', function () { sel.dataset.touched = '1'; upd(); });
    upd();
  });

  /* ---------- Lead forms (category quote forms + contact form) ---------- */
  $$('form[data-lead]').forEach(function (f) {
    var card = f.parentElement, success = $('.lead-success', card);
    function setE(field, on) { if (!field) return; field.classList.toggle('invalid', on); var i = field.querySelector('.input'); if (i) i.setAttribute('aria-invalid', on); }
    function bad(i) { return !i.value.trim() || (i.type === 'email' && !EMAIL.test(i.value)); }
    f.addEventListener('input', function (e) { var fl = e.target.closest('.field'); if (fl && fl.classList.contains('invalid')) setE(fl, bad(e.target)); });
    f.addEventListener('change', function (e) { var fl = e.target.closest('.field'); if (fl && fl.classList.contains('invalid') && e.target.classList.contains('input')) setE(fl, bad(e.target)); });
    var fin = $('input[type=file]', f), fl = $('.file-list', f), drop = $('.drop', f);
    if (fin) {
      fin.addEventListener('change', function () { fl.textContent = fin.files.length ? '✓ ' + Array.prototype.map.call(fin.files, function (x) { return x.name; }).join(', ') : ''; });
      ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function () { drop.classList.add('drag'); }); });
      ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function () { drop.classList.remove('drag'); }); });
    }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = null;
      $$('.input[required]', f).forEach(function (i) { var b = bad(i); setE(i.closest('.field'), b); if (b && !first) first = i; });
      if (first) { first.focus(); return; }
      // fill hidden tracking fields
      var hidden = { page_url: location.pathname.split('/').pop() || 'index.html' };
      TRACK_KEYS.concat(['landing_page', 'referrer', 'first_touch_source']).forEach(function (k) { hidden[k] = touch[k] || ''; });
      Object.keys(hidden).forEach(function (k) { var h = f.querySelector('input[type=hidden][name="' + k + '"]'); if (h) h.value = hidden[k]; });
      var data = {};
      new FormData(f).forEach(function (v, k) { if (typeof v === 'string') data[k] = data[k] ? data[k] + ', ' + v : v; });
      window.dataLayer.push({ event: 'quote_request', form_name: data.form_name, product_category: data.product_category, lead_source: data.utm_source, lead_medium: data.utm_medium, campaign: data.utm_campaign });
      // prototype confirmation + visible tracking summary (built with textContent, never markup)
      f.hidden = true;
      success.textContent = '';
      var tick = doc.createElement('div'); tick.className = 'tick'; tick.innerHTML = '<svg class="icon"><use href="#i-check"/></svg>';
      var h3 = doc.createElement('h3'); h3.textContent = 'Thanks' + (data.first_name ? ', ' + data.first_name : '') + '. Your quote request is in.';
      var p = doc.createElement('p'); p.textContent = 'A rep will reply within one business day with pricing and lead times. Prototype: nothing is sent or stored.';
      var box = doc.createElement('div'); box.className = 'track';
      var bt = doc.createElement('b'); bt.textContent = 'Lead tracking captured with this request';
      var dl = doc.createElement('dl');
      [['Form', data.form_name], ['Product category', data.product_category], ['Source / medium', (data.utm_source || '') + ' / ' + (data.utm_medium || '')], ['Campaign', data.utm_campaign || '(none)'], ['Keyword', data.utm_term || '(none)'], ['Google Ads click ID', data.gclid || '(none)'], ['Landing page', data.landing_page], ['Referrer', data.referrer], ['First touch', data.first_touch_source], ['Submitted from', data.page_url]].forEach(function (r) {
        var dt = doc.createElement('dt'); dt.textContent = r[0]; var dd = doc.createElement('dd'); dd.textContent = r[1] || '(none)'; dl.appendChild(dt); dl.appendChild(dd);
      });
      box.appendChild(bt); box.appendChild(dl);
      success.appendChild(tick); success.appendChild(h3); success.appendChild(p); success.appendChild(box);
      success.hidden = false; success.focus();
    });
  });

  /* ---------- Request a Quote: multi-step form ---------- */
  var form = $('#quote-form');
  if (!form) return;
  body.classList.add('no-mobile-cta');
  var panels = $$('.step-panel', form), bars = $$('.progress li');
  var back = $('[data-back]', form), next = $('[data-next]', form), submit = $('[data-submit]', form), cur2 = 0;
  var qs = new URLSearchParams(location.search);
  if (qs.get('type')) { var r = form.querySelector('input[name="project_type"][value="' + CSS.escape(qs.get('type')) + '"]'); if (r) r.checked = true; }
  if (qs.get('product')) { var c = form.querySelector('input[name="products"][value="' + CSS.escape(qs.get('product')) + '"]'); if (c) c.checked = true; }
  function show(i) {
    panels.forEach(function (pn, k) { pn.hidden = k !== i; });
    bars.forEach(function (b, k) { b.classList.toggle('done', k < i); b.classList.toggle('current', k === i); if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    back.style.visibility = i === 0 ? 'hidden' : 'visible';
    next.hidden = i === panels.length - 1;
    submit.hidden = i !== panels.length - 1;
    cur2 = i;
  }
  function setErr(field, on) { if (!field) return; field.classList.toggle('invalid', on); var inp = field.querySelector('.input'); if (inp) inp.setAttribute('aria-invalid', on); }
  function validate(i) {
    var ok = true, pn = panels[i], first = null;
    $$('[data-required-group]', pn).forEach(function (g) {
      var any = pn.querySelector('input[name="' + g.getAttribute('data-required-group') + '"]:checked');
      setErr(g, !any); if (!any) { ok = false; first = first || g.querySelector('input'); }
    });
    $$('.input[required]', pn).forEach(function (inp) {
      var bad = !inp.value.trim() || (inp.type === 'email' && !EMAIL.test(inp.value));
      setErr(inp.closest('.field'), bad); if (bad) { ok = false; first = first || inp; }
    });
    if (first) first.focus();
    return ok;
  }
  function recheck(e) {
    var f = e.target.closest('.field');
    if (!f || !f.classList.contains('invalid')) return;
    var inp = f.querySelector('.input');
    if (inp) setErr(f, !inp.value.trim() || (inp.type === 'email' && !EMAIL.test(inp.value)));
    else setErr(f, !f.querySelector('input:checked'));
  }
  form.addEventListener('input', recheck);
  form.addEventListener('change', recheck);
  next.addEventListener('click', function () { if (validate(cur2)) { show(cur2 + 1); $('.form-card').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } });
  back.addEventListener('click', function () { show(cur2 - 1); });
  var fileIn = $('#drawings', form), list = $('.file-list', form), drop = $('.drop', form);
  if (fileIn) {
    fileIn.addEventListener('change', function () {
      var names = Array.prototype.map.call(fileIn.files, function (f) { return f.name; });
      list.textContent = names.length ? '✓ ' + names.join(', ') : '';
    });
    ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function () { drop.classList.add('drag'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function () { drop.classList.remove('drag'); }); });
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate(cur2)) return;
    var name = ($('#first_name', form) || {}).value || '';
    form.hidden = true;
    $('.progress').hidden = true;
    var s = $('#quote-success');
    s.hidden = false;
    var who = $('[data-name]', s); if (who) who.textContent = name ? ', ' + name : '';
    s.focus();
  });
  show(0);
})();

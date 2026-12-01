(function () {
  var body = document.body;

  // Mobile menu
  var toggle = document.querySelector('.menu-toggle');
  if (toggle) toggle.addEventListener('click', function () {
    document.documentElement.style.setProperty('--nav-top', document.querySelector('.site-header').getBoundingClientRect().bottom + 'px');
    var open = body.classList.toggle('nav-open');
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    toggle.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
  });

  // Dropdowns (click for touch + keyboard; hover handled in CSS)
  document.querySelectorAll('.has-menu > .nav-link').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var li = btn.parentElement, open = !li.classList.contains('open');
      document.querySelectorAll('.has-menu.open').forEach(function (o) { if (o !== li) { o.classList.remove('open'); o.firstElementChild.setAttribute('aria-expanded', 'false'); } });
      li.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open);
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.has-menu') && window.innerWidth > 1060) {
      document.querySelectorAll('.has-menu.open').forEach(function (o) { o.classList.remove('open'); o.firstElementChild.setAttribute('aria-expanded', 'false'); });
    }
    if (!e.target.closest('#proto')) closeProto();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      document.querySelectorAll('.has-menu.open').forEach(function (o) { o.classList.remove('open'); });
      closeProto();
    }
  });

  // Toast for pages outside prototype scope
  var toast = document.getElementById('toast'), tt;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(tt);
    tt = setTimeout(function () { toast.classList.remove('show'); }, 3600);
  }
  document.querySelectorAll('[data-proto]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      showToast('"' + a.getAttribute('data-proto') + '" is part of the full sitemap and will be designed in the full build.');
    });
  });
  window.bfToast = showToast;

  // Prototype panel
  var proto = document.getElementById('proto');
  function closeProto() { if (proto) { proto.classList.remove('open'); proto.querySelector('button').setAttribute('aria-expanded', 'false'); } }
  if (proto) proto.querySelector('button').addEventListener('click', function () {
    var open = proto.classList.toggle('open');
    this.setAttribute('aria-expanded', open);
  });

  // Reveal on scroll
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // Sticky sub-nav highlighting
  var sub = document.querySelectorAll('.subnav a');
  if (sub.length && 'IntersectionObserver' in window) {
    var map = {};
    sub.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { sub.forEach(function (a) { a.classList.remove('active'); }); var a = map[en.target.id]; if (a) a.classList.add('active'); }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) so.observe(el); });
  }

  // Gated downloads (prototype behaviour)
  document.querySelectorAll('form[data-unlock]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = f.querySelector('input[type=email]');
      if (!input.value || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(input.value)) { input.focus(); showToast('Please enter a valid work email.'); return; }
      f.innerHTML = '<p style="margin:0;color:var(--cream)"><b>Submittal package on its way.</b> Check your inbox in a few minutes. (Prototype: no email is sent.)</p>';
    });
  });
  document.querySelectorAll('[data-download]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); showToast('Prototype: this would download "' + b.getAttribute('data-download') + '".'); });
  });

  // ---------- Request a Quote multi-step form ----------
  var form = document.getElementById('quote-form');
  if (!form) return;
  body.classList.add('no-mobile-cta');
  var panels = form.querySelectorAll('.step-panel');
  var bars = document.querySelectorAll('.progress li');
  var back = form.querySelector('[data-back]'), next = form.querySelector('[data-next]'), submit = form.querySelector('[data-submit]');
  var cur = 0;

  // Prefill project type from ?type=
  var t = new URLSearchParams(location.search).get('type');
  if (t) { var r = form.querySelector('input[name="project_type"][value="' + t + '"]'); if (r) r.checked = true; }
  var p = new URLSearchParams(location.search).get('product');
  if (p) { var c = form.querySelector('input[name="products"][value="' + p + '"]'); if (c) c.checked = true; }

  function show(i) {
    panels.forEach(function (pn, k) { pn.hidden = k !== i; });
    bars.forEach(function (b, k) { b.classList.toggle('done', k < i); b.classList.toggle('current', k === i); if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    back.style.visibility = i === 0 ? 'hidden' : 'visible';
    next.hidden = i === panels.length - 1;
    submit.hidden = i !== panels.length - 1;
    cur = i;
  }
  function setErr(field, on) { if (!field) return; field.classList.toggle('invalid', on); var inp = field.querySelector('.input'); if (inp) inp.setAttribute('aria-invalid', on); }
  function validate(i) {
    var ok = true, pn = panels[i], first = null;
    pn.querySelectorAll('[data-required-group]').forEach(function (g) {
      var name = g.getAttribute('data-required-group');
      var any = pn.querySelector('input[name="' + name + '"]:checked');
      setErr(g, !any); if (!any) { ok = false; first = first || g.querySelector('input'); }
    });
    pn.querySelectorAll('.input[required]').forEach(function (inp) {
      var bad = !inp.value.trim() || (inp.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(inp.value));
      setErr(inp.closest('.field'), bad); if (bad) { ok = false; first = first || inp; }
    });
    if (first) first.focus();
    return ok;
  }
  form.addEventListener('change', function (e) { var f = e.target.closest('.field'); if (f && f.classList.contains('invalid')) validate(cur); });
  next.addEventListener('click', function () { if (validate(cur)) { show(cur + 1); form.scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
  back.addEventListener('click', function () { show(cur - 1); });

  var fileIn = form.querySelector('#drawings'), list = form.querySelector('.file-list'), drop = form.querySelector('.drop');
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
    if (!validate(cur)) return;
    var name = (form.querySelector('#first_name') || {}).value || '';
    form.hidden = true;
    document.querySelector('.progress').hidden = true;
    var s = document.getElementById('quote-success');
    s.hidden = false;
    var who = s.querySelector('[data-name]'); if (who) who.textContent = name ? ', ' + name : '';
    s.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  show(0);
})();

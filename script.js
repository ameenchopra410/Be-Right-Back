(function () {
  'use strict';
  var d = document, root = d.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Mobile menu */
  var bg = d.getElementById('bg'), dr = d.getElementById('dr');
  if (bg && dr) {
    var setMenu = function (on) {
      bg.classList.toggle('on', on); dr.classList.toggle('on', on);
      bg.setAttribute('aria-expanded', on ? 'true' : 'false');
    };
    bg.addEventListener('click', function () { setMenu(!dr.classList.contains('on')); });
    dr.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* Scroll reveal */
  var targets = d.querySelectorAll('h2, .about, .mc, .og a, .lg > div, .faq > *, .car');
  var i;
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    for (i = 0; i < targets.length; i++) {
      targets[i].classList.add('rv');
      targets[i].style.setProperty('--d', (i % 3) * 0.08 + 's');
      io.observe(targets[i]);
    }
  }

  /* Carousel */
  var car = d.getElementById('car'), dots = d.getElementById('dots');
  if (car && dots) {
    var data = [
      ['img/rose.webp', 'Rose Latte'], ['img/matcha.webp', 'Umami Matcha'], ['img/cake.webp', 'Onde-Onde'],
      ['img/cheese.webp', 'Cheesecake & Latte Art'], ['img/orange.webp', 'Iced Orange Americano'],
      ['img/strawberry.webp', 'Iced Strawberry Matcha'], ['img/oat.webp', 'Iced Shaken Oat Vanilla']
    ];
    var n = data.length, cur = 0, items = [], dotEls = [], step = 150, timer = null, visible = true;
    data.forEach(function (x, k) {
      var it = d.createElement('div'); it.className = 'it';
      it.setAttribute('aria-label', x[1]);
      var im = d.createElement('img'); im.src = x[0]; im.alt = x[1]; im.decoding = 'async'; im.draggable = false;
      var sp = d.createElement('span'); sp.textContent = x[1];
      it.appendChild(im); it.appendChild(sp); car.appendChild(it); items.push(it);
      var dt = d.createElement('i'); dots.appendChild(dt); dotEls.push(dt);
      it.addEventListener('click', function () { if (!moved) go(k); });
      
    });
    function layout() {
      for (var k = 0; k < n; k++) {
        var o = ((k - cur + n + Math.floor(n / 2)) % n) - Math.floor(n / 2);
        var a = Math.abs(o);
        var s = 1;
        var el = items[k];
        el.style.transform = 'translate3d(calc(-50% + ' + (o * step) + 'px),-50%,0) scale(' + s + ')';
        el.style.opacity = a > 1 ? 0 : (a === 1 ? 0.9 : 1);
        el.style.zIndex = 10 - a;
        el.style.pointerEvents = a > 1 ? 'none' : 'auto';
        el.setAttribute('aria-hidden', a > 1 ? 'true' : 'false');
        dotEls[k].classList.toggle('on', k === cur);
      }
    }
    function measure() { step = (items[0].offsetWidth || 170) + (window.innerWidth < 760 ? 26 : 50); layout(); }
    function go(k) { cur = (k + n) % n; layout(); restart(); }
    function restart() {
      clearInterval(timer);
      if (reduce || !visible) return;
      timer = setInterval(function () { cur = (cur + 1) % n; layout(); }, 1000);
    }
    var sx = 0, moved = false, down = false;
    car.addEventListener('pointerdown', function (e) { down = true; moved = false; sx = e.clientX; clearInterval(timer); });
    car.addEventListener('pointermove', function (e) { if (down && Math.abs(e.clientX - sx) > 8) moved = true; });
    function end(e) {
      if (!down) return; down = false;
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1)); else restart();
      setTimeout(function () { moved = false; }, 0);
    }
    car.addEventListener('pointerup', end);
    car.addEventListener('pointercancel', function () { down = false; restart(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; restart(); }).observe(car);
    }
    d.addEventListener('visibilitychange', function () { if (d.hidden) clearInterval(timer); else restart(); });
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(measure, 120); });
    measure(); restart();
  }

  /* FAQ */
  var qs = d.getElementById('qs');
  if (qs) {
    var faq = [
      ['How do I order a whole cake?', 'Fill in our online order form or message us on WhatsApp at +60 17 887 0665. Your order is confirmed once we reply.'],
      ['What sizes do the whole cakes come in?', 'Cream cakes and cheesecakes come in 6" and 8". Cupcakes are sold in sets of 6 or 12, and mini cupcakes come as a box of 50.'],
      ['Do you supply cafe wholesale?', 'Yes. We offer cafe wholesale supply. Message us on WhatsApp to talk about what you need.'],
      ['Which cheesecakes contain gelatine?', 'The non-bake cheesecakes: Berry Purple, Ready to Mango and Oreo-ly?'],
      ['When are you open?', 'Every day from 11 am to 9 pm, except Tuesday when we are closed.']
    ];
    faq.forEach(function (f) {
      var q = d.createElement('div'); q.className = 'q';
      var b = d.createElement('button'); b.setAttribute('aria-expanded', 'false');
      var s = d.createElement('span'); s.textContent = f[0]; b.appendChild(s);
      b.insertAdjacentHTML('beforeend', '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>');
      var a = d.createElement('div'); a.className = 'a'; var p = d.createElement('p'); p.textContent = f[1]; a.appendChild(p);
      q.appendChild(b); q.appendChild(a); qs.appendChild(q);
      b.addEventListener('click', function () {
        var open = !q.classList.contains('open');
        Array.prototype.forEach.call(qs.children, function (o) {
          o.classList.remove('open'); o.querySelector('.a').style.maxHeight = 0; o.querySelector('button').setAttribute('aria-expanded', 'false');
        });
        if (open) { q.classList.add('open'); a.style.maxHeight = a.scrollHeight + 'px'; b.setAttribute('aria-expanded', 'true'); }
      });
    });
  }
  /* Keyboard focus ring only for keyboard users */
  d.addEventListener('keydown', function (e) { if (e.key === 'Tab') root.classList.add('kb'); });
  d.addEventListener('pointerdown', function () { root.classList.remove('kb'); });

  /* Nav shadow on scroll */
  var nv = d.querySelector('nav');
  if (nv) { var tick = false; window.addEventListener('scroll', function () {
    if (tick) return; tick = true;
    requestAnimationFrame(function () { nv.classList.toggle('sh', window.scrollY > 8); tick = false; });
  }, { passive: true }); }

  /* Policy pop-ups */
  var mds = d.querySelectorAll('.md'), openMd = null;
  function closeMd() {
    if (!openMd) return;
    if (openMd.id === 'play') d.dispatchEvent(new Event('gameclose'));
    openMd.classList.remove('on'); openMd.setAttribute('aria-hidden', 'true'); root.classList.remove('lock'); openMd = null;
  }
  function showMd(id) {
    var m = d.getElementById(id); if (!m) return;
    closeMd(); m.classList.add('on'); m.setAttribute('aria-hidden', 'false'); root.classList.add('lock'); openMd = m;
    var mb = m.querySelector('.mb'); if (mb) mb.scrollTop = 0;
    if (id === 'play') d.dispatchEvent(new Event('gameopen'));
  }
  d.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="#terms"],a[href="#privacy"],a[href="#cookies"],a[href="#play"]');
    if (a) { e.preventDefault(); if (dr) { dr.classList.remove('on'); bg.classList.remove('on'); } showMd(a.getAttribute('href').slice(1)); return; }
    if (openMd && ((e.target === openMd && openMd.id !== 'play') || e.target.closest('.mx'))) closeMd();
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMd(); });
  if (/^#(terms|privacy|cookies)$/.test(location.hash)) showMd(location.hash.slice(1));
})();

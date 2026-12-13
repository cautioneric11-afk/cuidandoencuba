(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  document.documentElement.classList.add('js');

  /* Header turns solid after the hero */
  var head = document.querySelector('header.site--over');
  var hero = document.querySelector('.vhero');
  function onScroll() { if (head && hero) head.classList.toggle('is-solid', scrollY > hero.offsetHeight - 80); }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Hero video: plays muted when present; poster stays until a frame paints */
  var v = document.querySelector('.vhero video');
  if (v && !reduce) {
    var mobile = innerWidth <= 860 && v.dataset.srcMobile;
    v.src = mobile ? v.dataset.srcMobile : v.dataset.src;
    v.addEventListener('playing', function () { v.classList.add('is-playing'); });
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }

  /* Headline word-by-word */
  document.querySelectorAll('[data-reveal="lines"]').forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach(function (w, i) {
      var s = document.createElement('span');
      s.className = 'w'; s.textContent = w;
      s.style.transitionDelay = (i * 55) + 'ms';
      el.appendChild(s); el.appendChild(document.createTextNode(' '));
    });
  });

  /* Report lines type in one by one */
  document.querySelectorAll('[data-reveal="report"] .rl').forEach(function (el, i) {
    el.style.transitionDelay = (150 + i * 140) + 'ms';
  });

  /* Reveal on scroll, staggered by siblings */
  var targets = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        if (!el.style.transitionDelay && el.dataset.reveal !== 'report') el.style.transitionDelay = Math.min(sib, 6) * 70 + 'ms';
        el.classList.add('is-in'); io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    targets.forEach(function (el) { io.observe(el); });
    /* hero content is visible on load */
    if (hero) hero.querySelectorAll('[data-reveal]').forEach(function (el, i) {
      setTimeout(function () { el.classList.add('is-in'); }, 120 + i * 120);
    });
  } else {
    targets.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Plan cards tilt toward the pointer */
  if (fine && !reduce) document.querySelectorAll('[data-tilt]').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      c.style.transform = 'perspective(900px) rotateX(' + (-y * 6).toFixed(2) + 'deg) rotateY(' + (x * 6).toFixed(2) + 'deg) translateY(-4px)';
    });
    c.addEventListener('pointerleave', function () { c.style.transform = ''; });
  });

  /* El apagón: the room is dark, your pointer is the flashlight, then the light comes on */
  var A = document.querySelector('.apagon');
  if (A) {
    var dark = A.querySelector('.apagon__dark'), glow = A.querySelector('.apagon__glow'), img = A.querySelector('.apagon__room');
    var LAMP = { x: 0.674, y: 0.525 }, tx = 0, ty = 0, px = 0, py = 0, run = false, lit = false, t0 = performance.now();
    function lampXY() {
      var r = A.getBoundingClientRect(), iw = img.naturalWidth || 16, ih = img.naturalHeight || 9;
      var s = Math.max(r.width / iw, r.height / ih), dw = iw * s, dh = ih * s;
      return { x: (r.width - dw) / 2 + LAMP.x * dw, y: (r.height - dh) / 2 + LAMP.y * dh };
    }
    function placeGlow() { var L = lampXY(); glow.style.setProperty('--gx', L.x + 'px'); glow.style.setProperty('--gy', L.y + 'px'); }
    function light() { if (lit) return; lit = true; placeGlow(); A.classList.add('is-lit'); }
    A.querySelector('.apagon__btn').addEventListener('click', light);
    if (fine) A.addEventListener('pointermove', function (e) { var r = A.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; });
    function frame(now) {
      if (!run || lit) return;
      var r = A.getBoundingClientRect();
      if (!fine) { var k = (now - t0) / 1000; tx = r.width * (0.5 + 0.25 * Math.sin(k * 0.5)); ty = r.height * (0.6 + 0.12 * Math.sin(k * 0.8 + 1)); }
      if (!px) { px = tx || r.width * 0.4; py = ty || r.height * 0.6; }
      px += (tx - px) * 0.12; py += (ty - py) * 0.12;
      dark.style.setProperty('--ax', px.toFixed(1) + 'px'); dark.style.setProperty('--ay', py.toFixed(1) + 'px');
      requestAnimationFrame(frame);
    }
    addEventListener('resize', placeGlow);
    if (reduce) { placeGlow(); A.classList.add('is-lit'); }
    else if ('IntersectionObserver' in window) {
      var auto = null;
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && e.intersectionRatio > 0.55) {
            if (!run) { run = true; tx = tx || A.clientWidth * 0.4; ty = ty || A.clientHeight * 0.6; requestAnimationFrame(frame); }
            if (!auto) auto = setTimeout(light, fine ? 4500 : 3000);
          }
        });
      }, { threshold: [0, 0.55, 0.8] }).observe(A);
    } else light();
  }
})();

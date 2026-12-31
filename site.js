/* Out of Market: motion and interaction. Everything here degrades to a static page. */
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Scroll reveal: sections and cards rise in once. Visible without JS; .js scopes the hidden start. */
  var revealables = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, kids = el.querySelectorAll('[data-reveal-child]');
        el.classList.add('in');
        kids.forEach(function (k, i) { k.style.transitionDelay = Math.min(i * 70, 420) + 'ms'; k.classList.add('in'); });
        io.unobserve(el);
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add('in'); el.querySelectorAll('[data-reveal-child]').forEach(function (k) { k.classList.add('in'); }); });
  }

  /* 95:5 dots: ripple out from the five rose dots (anime.js when present), and answer the cursor. */
  var dots = document.getElementById('dots');
  if (dots) {
    var N = 100, lit = [3, 27, 45, 68, 91], frag = document.createDocumentFragment();
    for (var i = 0; i < N; i++) {
      var d = document.createElement('i');
      if (lit.indexOf(i) > -1) d.className = 'on';
      d.setAttribute('data-k', lit.indexOf(i) > -1 ? 'in' : 'out');
      frag.appendChild(d);
    }
    dots.appendChild(frag);
    var tip = document.getElementById('dotTip');
    dots.addEventListener('pointermove', function (ev) {
      var t = ev.target; if (!t || t.tagName !== 'I' || !tip) return;
      tip.textContent = t.getAttribute('data-k') === 'in' ? 'In market this quarter' : 'Will buy eventually. Not now.';
      tip.classList.add('show');
      var r = dots.getBoundingClientRect();
      tip.style.left = (ev.clientX - r.left) + 'px';
      tip.style.top = (ev.clientY - r.top) + 'px';
    });
    dots.addEventListener('pointerleave', function () { if (tip) tip.classList.remove('show'); });
    var revealDots = function () {
      if (reduce) { dots.classList.add('in'); return; }
      if (window.anime) {
        dots.classList.add('in');
        anime({
          targets: dots.children, scale: [0.55, 1], opacity: [0.45, 1],
          delay: anime.stagger(22, { grid: [20, 5], from: lit[2] }),
          duration: 650, easing: 'easeOutCubic'
        });
      } else { dots.classList.add('in'); }
    };
    if ('IntersectionObserver' in window) {
      var o2 = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { revealDots(); o2.disconnect(); } }); }, { threshold: 0.35 });
      o2.observe(dots);
    } else revealDots();
  }

  /* Exploded stack: collapsed at the bottom of its frame, it pulls apart as the figure rises through the screen. */
  document.querySelectorAll('[data-explode]').forEach(function (fig) {
    var slabs = Array.prototype.slice.call(fig.querySelectorAll('.slab')), n = slabs.length, GAP = 12, SPREAD = 34;
    function place(p) { /* p 0 collapsed, 1 exploded. Layer index 0 is the top of the stack. */
      slabs.forEach(function (g) {
        var i = +g.getAttribute('data-i');
        var y = i * GAP + SPREAD * ((n - 1) * (1 - p) + i * p);
        g.setAttribute('transform', 'translate(0,' + y.toFixed(1) + ')');
      });
      if (p > 0.6) fig.classList.add('in');
    }
    if (reduce) { place(1); return; }
    var ticking = false;
    function onScroll() {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        var r = fig.getBoundingClientRect(), vh = window.innerHeight;
        var start = vh * 0.85, end = vh * 0.25;
        var p = Math.min(1, Math.max(0, (start - r.top) / (start - end)));
        place(p); ticking = false;
      });
    }
    place(0); window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onScroll); onScroll();
  });

  /* Ticker pause */
  var b = document.getElementById('tickerPause'), k = b && b.closest('.ticker');
  if (b && k) b.addEventListener('click', function () { var p = k.classList.toggle('paused'); b.setAttribute('aria-pressed', p); b.textContent = p ? 'Play' : 'Pause'; });

  /* Flip cards */
  document.querySelectorAll('.flip button').forEach(function (btn) {
    btn.addEventListener('click', function () { var f = btn.parentNode; f.classList.toggle('on'); btn.setAttribute('aria-pressed', f.classList.contains('on')); });
  });

  /* Lightbox for article figures */
  var figs = document.querySelectorAll('.body figure img');
  if (figs.length) {
    var lb = document.createElement('div'); lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Figure, enlarged'); lb.hidden = true;
    lb.innerHTML = '<button type="button" class="lb-close" aria-label="Close">Close</button><img alt=""><p class="lb-cap"></p>';
    document.body.appendChild(lb);
    var lbImg = lb.querySelector('img'), lbCap = lb.querySelector('.lb-cap'), lbClose = lb.querySelector('.lb-close'), last = null;
    function open(img) { last = img; lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt; var c = img.closest('figure').querySelector('figcaption'); lbCap.textContent = c ? c.textContent : ''; lb.hidden = false; document.body.style.overflow = 'hidden'; lbClose.focus(); }
    function close() { lb.hidden = true; document.body.style.overflow = ''; if (last) last.closest('figure').querySelector('button').focus(); }
    figs.forEach(function (img) {
      var wrap = document.createElement('button'); wrap.type = 'button'; wrap.className = 'fig-btn'; wrap.setAttribute('aria-label', 'Enlarge figure');
      img.parentNode.insertBefore(wrap, img); wrap.appendChild(img);
      wrap.addEventListener('click', function () { open(img); });
    });
    lbClose.addEventListener('click', close);
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lb.hidden) close(); });
  }

  /* Live chart: the 6sense comparison, when ECharts is present */
  var chartEl = document.getElementById('chart-6sense');
  if (chartEl && window.echarts) {
    var cs = getComputedStyle(root);
    var cream = cs.getPropertyValue('--cream').trim(), sage = cs.getPropertyValue('--sage').trim(), rose = cs.getPropertyValue('--rose-light').trim(), track = cs.getPropertyValue('--track').trim();
    chartEl.closest('.chart-wrap').classList.add('live');
    var ch = echarts.init(chartEl, null, { renderer: 'svg' });
    var cats = ['Journey done before first contact', 'Bought their pre-contact favorite', 'Winner on the day-one shortlist'];
    ch.setOption({
      backgroundColor: 'transparent', animationDuration: reduce ? 0 : 900, animationEasing: 'cubicOut',
      grid: { left: 8, right: 56, top: 44, bottom: 8, containLabel: true },
      legend: { top: 0, left: 0, textStyle: { color: cream, fontFamily: 'Inter', fontSize: 13 }, itemWidth: 12, itemHeight: 12, icon: 'circle' },
      tooltip: { trigger: 'axis', axisPointer: { type: 'none' }, backgroundColor: '#223F32', borderColor: track, textStyle: { color: cream, fontFamily: 'Inter' }, valueFormatter: function (v) { return v + '%'; } },
      xAxis: { type: 'value', min: 50, max: 100, axisLabel: { color: sage, formatter: '{value}%', fontFamily: 'Inter' }, splitLine: { lineStyle: { color: track } }, axisLine: { show: false }, axisTick: { show: false } },
      yAxis: { type: 'category', data: cats, inverse: true, axisLabel: { color: cream, fontFamily: 'Inter', fontSize: 13, width: 170, overflow: 'break' }, axisLine: { show: false }, axisTick: { show: false } },
      series: [
        { name: '2024', type: 'bar', data: [69, 83, 85], barWidth: 10, itemStyle: { color: sage, borderRadius: 5 }, barGap: '40%' },
        { name: '2025', type: 'bar', data: [61, 77, 95], barWidth: 10, itemStyle: { color: rose, borderRadius: 5 }, label: { show: true, position: 'right', color: cream, fontFamily: 'Jost', fontWeight: 500, formatter: '{c}%' } }
      ]
    });
    var fit = function () { var w = chartEl.clientWidth; if (w > 0) ch.resize({ width: w, height: 300 }); };
    requestAnimationFrame(fit); setTimeout(fit, 250); setTimeout(fit, 1200);
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(chartEl);
    window.addEventListener('resize', fit);
  }
})();

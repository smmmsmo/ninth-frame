// The movement on this page. Visitors who ask their device for less motion get a still page.
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s) { return document.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function loop(fn) { // fn(seconds since start, seconds since last frame)
    if (still) { fn(0, 0); return; }
    var start = performance.now(), last = start;
    requestAnimationFrame(function f(now) {
      fn(Math.max(0, now - start) / 1000, Math.min(.05, Math.max(0, now - last) / 1000)); last = now; requestAnimationFrame(f);
    });
  }
  function fit(c) { // sharp canvas at any screen density
    var x = c.getContext('2d'), o = { x: x, w: 0, h: 0 };
    function size() {
      var d = Math.min(devicePixelRatio || 1, 2);
      o.w = c.clientWidth; o.h = c.clientHeight; c.width = o.w * d; c.height = o.h * d; x.setTransform(d, 0, 0, d, 0, 0);
      if (o.redraw) o.redraw();
    }
    addEventListener('resize', size); size(); return o;
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  var mouse = { x: -999, y: -999 };
  addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });
  // The headline is on the timeline: the playhead moves it, the effect decides how.
  var LEN = 12, FPS = 24, time = 0, playing = !still, scrub = false, h = $('h1 span'), text = h.textContent, letters = [];
  $('h1').setAttribute('aria-label', text); h.setAttribute('aria-hidden', 'true'); h.textContent = '';
  text.split(' ').forEach(function (w, i) {
    if (i) h.appendChild(document.createTextNode(' '));
    var box = document.createElement('span'); box.className = 'word'; h.appendChild(box);
    w.split('').forEach(function (l) { var s = document.createElement('span'); s.textContent = l; box.appendChild(s); letters.push(s); });
  });
  var fx = {
    Wave: function (i, t) { return 'translateY(' + Math.sin(t * 3 - i * .45) * .13 + 'em)'; },
    Stretch: function (i, t) { return 'scaleY(' + (1 + .32 * Math.sin(t * 2.4 - i * .3)) + ')'; },
    Tumble: function (i, t) { var p = Math.max(0, Math.min(1, (t % 4) * 1.6 - i * .11)), e = 1 - Math.pow(1 - p, 3); return 'rotate(' + e * 360 + 'deg)'; },
    Glitch: function (i, t) { var k = Math.floor(t * 12), n = Math.sin(k * 91.7 + i * 47.3) * 43758.5; n -= Math.floor(n); return n > .8 ? 'translate(' + (n - .9) * 2.4 + 'em,' + (.9 - n) + 'em) skewX(' + (n - .9) * 300 + 'deg)' : 'none'; }
  };
  var names = Object.keys(fx), now = 0, auto = true, panel = $('.effects');
  names.forEach(function (n, i) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = n; panel.appendChild(b);
    b.addEventListener('click', function () { auto = false; pick(i); if (!playing) toggle(); });
  });
  function pick(i) { now = i; Array.prototype.forEach.call(panel.children, function (b, k) { b.setAttribute('aria-pressed', k === i); }); }
  pick(0);
  var play = $('.play'); play.textContent = playing ? 'Pause' : 'Play';
  function toggle() { playing = !playing; play.textContent = playing ? 'Pause' : 'Play'; }
  play.addEventListener('click', toggle);
  // Drag along the ruler to scrub.
  var line = $('.timeline'), ruler = $('.ruler'), head = $('.head'), clips = $$('.link');
  function seek(e) { var r = ruler.getBoundingClientRect(); time = Math.max(0, Math.min(.9999, (e.clientX - r.left) / r.width)) * LEN; }
  ruler.addEventListener('pointerdown', function (e) { scrub = true; ruler.setPointerCapture(e.pointerId); seek(e); });
  ruler.addEventListener('pointermove', function (e) { if (scrub) seek(e); });
  ['pointerup', 'pointercancel'].forEach(function (n) { ruler.addEventListener(n, function () { scrub = false; }); });
  function two(n) { return (n < 10 ? '0' : '') + n; }
  var o = fit($('.levels')), level = [];
  function frame(dt) {
    if (playing && !scrub) { time += dt; if (time >= LEN) { time -= LEN; if (auto) pick((now + 1) % names.length); } }
    var L = line.getBoundingClientRect(), r = ruler.getBoundingClientRect(), X = r.left - L.left + time / LEN * r.width, f = Math.floor(time * FPS);
    head.style.transform = 'translateX(' + X + 'px)';
    $('.code').textContent = '00:00:' + two(Math.floor(f / FPS)) + ':' + two(f % FPS);
    letters.forEach(function (s, i) { s.style.transform = time === 0 && still ? 'none' : fx[names[now]](i, time); });
    var on = 0; clips.forEach(function (c) { var b = c.getBoundingClientRect(), hit = X + L.left >= b.left && X + L.left <= b.right; c.classList.toggle('on', hit); if (hit) on++; });
    var x = o.x, n = 14, w = o.w / n; x.clearRect(0, 0, o.w, o.h);
    for (var i = 0; i < n; i++) {
      var want = (.12 + on * .24) * (.55 + .45 * Math.sin(time * (5 + i % 5) + i * 1.9)); if (!playing && !scrub) want = .05;
      level[i] = (level[i] || 0) + (want - (level[i] || 0)) * .25; var rows = Math.floor(o.h / 9);
      for (var k = 0; k < rows; k++) { x.fillStyle = k / rows < level[i] * 1.2 ? (k / rows > .7 ? '#ffb84d' : k / rows > .45 ? '#b79cff' : '#5fd0b5') : '#36393d'; x.fillRect(i * w + 1.5, o.h - k * 9 - 7, w - 3, 6); }
    }
  }
  // This one always runs, so Play and scrubbing work even when it starts still.
  var before = performance.now();
  requestAnimationFrame(function f(t) { frame(Math.min(.05, Math.max(0, t - before) / 1000)); before = t; requestAnimationFrame(f); });
})();

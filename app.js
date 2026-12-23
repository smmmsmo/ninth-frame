// Fills the page from site.js. You should not need to change this file.
(function () {
  var S = window.SITE;
  if (!S) return;
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  // Accepts "youtube.com/@x" as well as "https://youtube.com/@x"
  function clean(url) {
    url = (url || '').trim();
    if (!url) return '';
    if (!/^[a-z][a-z0-9+.-]*:/i.test(url)) url = 'https://' + url;
    return /^https?:\/\//i.test(url) ? url : '';
  }
  function open(a, url) { a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; }

  document.title = S.name + ' | ' + S.tagline;
  var meta = document.querySelector('meta[name=description]');
  if (meta) meta.content = S.intro;
  each('[data-t]', function (n) { var v = S[n.getAttribute('data-t')]; if (v) n.textContent = v; });

  each('[data-link]', function (a) {
    var url = clean(S.links[a.getAttribute('data-link')]);
    if (!url) return;
    open(a, url);
    a.querySelector('.state').textContent = 'Visit';
  });

  each('[data-topics]', function (list) {
    list.textContent = '';
    S.topics.forEach(function (t) {
      var li = el('li', 'topic');
      li.appendChild(el('h3', '', t.title));
      li.appendChild(el('p', '', t.text));
      list.appendChild(li);
    });
  });

  each('[data-videos]', function (list) {
    list.textContent = '';
    S.videos.forEach(function (v) {
      var url = clean(v.link), li = el('li', 'video'), a = el('a', 'card'), thumb = el('span', 'thumb');
      if (url) open(a, url);
      var id = url.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/);
      if (id) {
        var img = el('img');
        img.src = 'https://i.ytimg.com/vi/' + id[1] + '/hqdefault.jpg';
        img.alt = ''; img.loading = 'lazy';
        thumb.appendChild(img);
      }
      a.appendChild(thumb);
      a.appendChild(el('span', 'video-title', v.title));
      a.appendChild(el('span', 'video-state', url ? 'Watch' : 'Coming soon'));
      li.appendChild(a);
      list.appendChild(li);
    });
  });
})();

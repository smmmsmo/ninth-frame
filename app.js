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
})();

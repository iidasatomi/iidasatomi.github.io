/* Fills photo, video and news lists from data/content.js (edited via /admin/).
   Every target keeps its original static HTML as a fallback, so the pages still read without JavaScript. */
(function () {
  var D = window.SITE_DATA;
  if (!D) return;
  var EN = location.pathname.indexOf('/en/') === 0;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var url = function (s) { return /^(https?:)?\/\//.test(s) || s.charAt(0) === '/' ? s : '/' + s; };
  var thumb = function (id) { return 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'; };
  var watch = function (id) { return 'https://www.youtube.com/watch?v=' + id; };

  /* Fashion gallery */
  var gal = $('gal-fashion');
  if (gal && D.photos && D.photos.length) {
    gal.innerHTML = D.photos.filter(function (p) { return p.fashion; }).map(function (p) {
      var cap = EN ? (p.en || p.ja) : p.ja;
      var alt = EN ? cap + ', hair and makeup by Satomi Iida' : 'ヘアメイク 飯田さとみ｜' + cap + 'のヘアメイク';
      return '<figure><img loading="lazy" src="' + esc(url(p.src)) + '" alt="' + esc(alt) + '"><figcaption>' + esc(cap) + '</figcaption></figure>';
    }).join('');
  }

  /* Music videos */
  var mv = $('vids-mv');
  if (mv && D.mv && D.mv.length) {
    mv.innerHTML = D.mv.map(function (m) {
      var song = EN ? (m.song_en || m.song) : m.song;
      var title = EN ? esc(m.artist) + ', “' + esc(song) + '”' : esc(m.artist) + '「' + esc(song) + '」';
      var alt = EN ? m.artist + ', ' + song + ' music video, hair and makeup by Satomi Iida' : m.artist + '「' + song + '」ミュージックビデオ ヘアメイク：飯田さとみ';
      var sub = EN ? 'Music video hair and makeup · Watch on YouTube' : 'MV ヘアメイク ／ YouTubeで見る';
      return '<a href="' + watch(m.id) + '" target="_blank" rel="noopener"><img loading="lazy" src="' + thumb(m.id) + '" alt="' + esc(alt) + '"><b>' + title + '</b><span>' + sub + '</span></a>';
    }).join('');
  }

  /* Commercials */
  var cm = $('vids-cm');
  if (cm && D.cm && D.cm.length) {
    cm.innerHTML = D.cm.map(function (c) {
      var film = c.kind === 'film';
      var brand = EN ? (c.brand_en || c.brand_ja) : c.brand_ja, ttl = EN ? (c.title_en || c.title_ja) : c.title_ja;
      var title = EN ? esc(brand) + ', “' + esc(ttl) + '”' : esc(brand) + '「' + esc(ttl) + '」';
      var alt = EN ? brand + ', ' + ttl + ', hair and makeup by Satomi Iida' : brand + '「' + ttl + '」 ヘアメイク：飯田さとみ';
      var sub = EN ? (film ? 'Brand film' : 'TV commercial') + ' · Watch on YouTube' : (film ? 'ムービー' : 'テレビCM') + ' ／ YouTubeで見る';
      return '<a href="' + watch(c.id) + '" target="_blank" rel="noopener"><img loading="lazy" src="' + thumb(c.id) + '" alt="' + esc(alt) + '"><b>' + title + '</b><span>' + sub + '</span></a>';
    }).join('');
  }

  /* News */
  var news = (D.news || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
  var fmtDate = function (d, en) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); if (!m) return esc(d || '');
    if (!en) return m[1] + '.' + m[2] + '.' + m[3];
    return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m[2] - 1] + ' ' + (+m[3]) + ', ' + m[1];
  };
  var para = function (t) { return esc(t).replace(/\n/g, '<br>'); };
  var linkOf = function (n, en) {
    if (!n.link) return '';
    var label = en ? (n.link_label_en || 'Read more') : (n.link_label || '詳しくはこちら');
    return '<p class="news-link"><a class="u" href="' + esc(n.link) + '" target="_blank" rel="noopener">' + esc(label) + '</a></p>';
  };
  var item = function (n, en) {
    var t = en ? (n.en_title || n.ja_title) : n.ja_title, b = en ? (n.en_body || n.ja_body) : n.ja_body;
    var img = n.image ? '<img class="news-img" loading="lazy" src="' + esc(url(n.image)) + '" alt="' + esc(t) + '">' : '';
    return '<article class="news-item" id="' + esc(n.id) + '"><time datetime="' + esc(n.date) + '">' + fmtDate(n.date, en) + '</time><div><h3>' + esc(t) + '</h3>' +
      (b ? '<p>' + para(b) + '</p>' : '') + img + linkOf(n, en) + '</div></article>';
  };

  var list = $('news-list');
  if (list) {
    if (news.length) list.innerHTML = news.map(function (n) { return item(n, EN); }).join('');
    else list.innerHTML = '<p class="news-empty">' + (EN ? 'No news yet.' : '現在お知らせはありません。') + '</p>';
    if (location.hash) { var t = $(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  }

  var latest = $('news-latest');
  if (latest) {
    var sec = $('news');
    if (!news.length) { if (sec) sec.hidden = true; }
    else {
      if (sec) sec.hidden = false;
      latest.innerHTML = news.slice(0, 3).map(function (n) {
        var t = n.ja_title, e = n.en_title || n.ja_title;
        return '<a class="news-row" href="/news/#' + esc(n.id) + '" data-hja="/news/#' + esc(n.id) + '" data-hen="/en/news/#' + esc(n.id) + '"><time>' + fmtDate(n.date, false) + '</time><span class="l-ja">' + esc(t) + '</span><span class="l-en">' + esc(e) + '</span></a>';
      }).join('');
      var rows = latest.querySelectorAll('a.news-row');
      var sync = function () { var en = document.documentElement.lang === 'en'; [].forEach.call(rows, function (a) { a.setAttribute('href', en ? a.dataset.hen : a.dataset.hja); }); var all = $('news-all'); if (all) all.setAttribute('href', en ? '/en/news/' : '/news/'); };
      sync();
      new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    }
  }
})();

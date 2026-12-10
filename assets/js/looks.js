/* UI overhaul PREVIEW helpers (only loaded when ?look=... is chosen, see _includes/head/preview-looks.html).
   Adds structure the three preview designs share: project cards, a home welcome, an "at a glance" box.
   Leaves the excerpt images (glow-stack / mc-stack) inside .archive__item-excerpt so the hover glows
   and the runner punch animation keep working untouched. */
(function () {
  var look = document.documentElement.getAttribute('data-look');

  function cards() {
    var items = document.querySelectorAll('.archive__item');
    items.forEach(function (art, i) {
      art.classList.add('look-card');
      art.setAttribute('data-sheet', (i + 1) + ' of ' + items.length);
      var p = art.querySelector('.archive__item-excerpt p');
      if (!p) { return; }
      var blurb = document.createElement('span');
      blurb.className = 'look-blurb';
      while (p.firstChild && !(p.firstChild.nodeName === 'BR') && !(p.firstChild.nodeType === 1 && p.firstChild.querySelector && (p.firstChild.querySelector('img') || p.firstChild.nodeName === 'IMG'))) {
        blurb.appendChild(p.firstChild);
      }
      if (p.firstChild && p.firstChild.nodeName === 'BR') { p.removeChild(p.firstChild); }
      var media = document.createElement('span');
      media.className = 'look-media';
      while (p.firstChild) { media.appendChild(p.firstChild); }
      p.appendChild(media);
      p.appendChild(blurb);
      var date = art.querySelector('.page__date');
      if (date) { date.classList.add('look-date'); }
    });
  }

  function glance() {
    var content = document.querySelector('.page__content');
    if (!content) { return; }
    var role = null;
    content.querySelectorAll(':scope > p').forEach(function (p) {
      if (!role && /^\s*Role:/.test(p.textContent)) { role = p; }
    });
    if (!role) { return; }
    var txt = role.textContent;
    var m = txt.match(/Role:\s*([^\n]*?)\s*(?:Tools:|$)/);
    var t = txt.match(/Tools:\s*([\s\S]*)$/);
    var roleTxt = m ? m[1].trim() : '';
    var parts = roleTxt.split(' · ');
    var dateEl = document.querySelector('.page__inner-wrap .page__date, .page__meta .page__date, .page__date');
    var timeline = dateEl ? dateEl.textContent.replace(/Timeline:/, '').trim() : '';
    var box = document.createElement('aside');
    box.className = 'look-glance';
    box.setAttribute('aria-label', 'At a glance');
    var html = '<h2 class="look-glance__title">At a glance</h2><dl>';
    html += '<dt>Role</dt><dd data-label="Role">' + parts[0] + '</dd>';
    if (parts[1]) { html += '<dt>Team</dt><dd data-label="Team">' + parts.slice(1).join(' · ') + '</dd>'; }
    if (timeline) { html += '<dt>Timeline</dt><dd data-label="Timeline">' + timeline + '</dd>'; }
    if (t) {
      html += '<dt>Tools</dt><dd data-label="Tools" class="look-tools">' + t[1].trim().split(/,\s*/).map(function (x) {
        return '<span>' + x + '</span>';
      }).join('') + '</dd>';
    }
    html += '</dl>';
    box.innerHTML = html;
    content.insertBefore(box, content.firstChild);
    role.style.display = 'none';
    if (dateEl && timeline) { dateEl.style.display = 'none'; }
    /* the Contents list skips this heading: it has no id */
  }

  function welcome() {
    var tpl = document.getElementById('look-featured');
    var content = document.querySelector('.page__content');
    if (!tpl || !content) { return; }
    var lead = content.querySelector(':scope > p');
    if (lead) { lead.classList.add('look-lead'); }
    var wrap = document.createElement('section');
    wrap.className = 'look-featured';
    wrap.innerHTML = '<h2 class="look-featured__title">Latest projects</h2><div class="look-featured__row"></div>';
    var row = wrap.querySelector('.look-featured__row');
    tpl.content.querySelectorAll('.look-feat').forEach(function (a) {
      var img = a.querySelector('img.glow-target') || a.querySelector('img:not(.glow)');
      var card = document.createElement('a');
      card.className = 'look-feat-card';
      card.href = a.getAttribute('href');
      card.innerHTML = '<span class="look-feat-card__img"><img src="' + (img ? img.getAttribute('src') : '') + '" alt=""></span>' +
        '<span class="look-feat-card__name">' + a.getAttribute('data-title') + '</span>' +
        '<span class="look-feat-card__when">' + a.getAttribute('data-timeline') + '</span>';
      row.appendChild(card);
    });
    var after = content.querySelectorAll(':scope > p')[1] || lead;
    if (after) { after.parentNode.insertBefore(wrap, after.nextSibling); } else { content.appendChild(wrap); }
    document.body.classList.add('look-home');
  }

  function depthGauge(maxDepth) {
    var M = maxDepth || 10;
    var g = document.createElement('div');
    g.className = 'look-depth';
    g.setAttribute('aria-hidden', 'true');
    var ticks = '';
    for (var i = 0; i <= 10; i += 1) { ticks += '<span class="look-depth__tick' + (i % 5 === 0 ? ' is-major' : '') + '" style="top:' + (i * 10) + '%">' + (i % 5 === 0 ? Math.round(i * M / 10) + ' m' : '') + '</span>'; }
    g.innerHTML = '<div class="look-depth__rail">' + ticks + '<span class="look-depth__probe"><b>0.0 m</b></span></div>';
    document.body.appendChild(g);
    var probe = g.querySelector('.look-depth__probe');
    var label = probe.querySelector('b');
    function upd() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var f = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      probe.style.top = (f * 100) + '%';
      label.textContent = (f * M).toFixed(M > 20 ? 0 : 1) + ' m';
    }
    window.addEventListener('scroll', upd, { passive: true });
    upd();
  }


  /* ===== bold looks (cad, cinema, dive) ===== */
  var SHORT = { 'pobs': 'POBS', 'blnc': 'BLNC', 'herc-open-source-leg': 'Open-Source Leg', 'hatchling-robot': 'Hatchling',
    'foam-cube-cutting-jig': 'Foam Jig', 'gaming-history': 'Gaming', 'mechanical-incubator-tournament': 'Incubator',
    'print-in-place-mechanisms': 'Print in Place', 'turtle-fidget-spinners': 'Spinners', 'aggie-robotics-whoop5': 'Whoop5',
    'cypress-falls-science-olympiad': 'Science Olympiad' };
  function slugOf(url) { var m = (url || '').match(/\/([^\/]+)\/?$/); return m ? m[1] : ''; }
  function shortOf(url, title) { return SHORT[slugOf(url)] || title; }
  function projects() {
    var tpl = document.getElementById('look-projects');
    if (!tpl) { return []; }
    var out = [];
    tpl.content.querySelectorAll('.look-col').forEach(function (c) {
      var col = { name: c.getAttribute('data-name'), url: c.getAttribute('data-url'), items: [] };
      c.querySelectorAll('.look-proj').forEach(function (a) {
        var img = a.querySelector('img.glow-target') || a.querySelector('img.mc-skin') || a.querySelector('img:not(.glow):not(.mc-glow):not(.mc-shadow)');
        col.items.push({ title: a.getAttribute('data-title'), url: a.getAttribute('href'), timeline: a.getAttribute('data-timeline'),
          img: img ? img.getAttribute('src') : '', short: shortOf(a.getAttribute('href'), a.getAttribute('data-title')) });
      });
      out.push(col);
    });
    return out;
  }
  function esc(t) { return String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function here(u) { var a = document.createElement('a'); a.href = u; return a.pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, ''); }
  function loadModelViewer() {
    if (document.querySelector('script[src*="model-viewer"]')) { return; }
    var sc = document.createElement('script'); sc.type = 'module';
    sc.src = 'https://ajax.googleapis.com/ajax/libs/model-viewer/4.4.0/model-viewer.min.js';
    document.head.appendChild(sc);
  }
  var POBS = { src: '/images/portfolioImages/pobs/chassisModel/chassisModel.glb', poster: '/images/portfolioImages/pobs/chassisModel/chassisModelPoster.png' };
  function isHome() { return location.pathname === '/' || location.pathname === '/index.html'; }
  function pageTitle() { var h = document.querySelector('.page__title'); return h ? h.textContent.trim() : document.title; }
  var PART = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5 14 4.8v6.4L8 14.5 2 11.2V4.8z" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M2 4.8 8 8l6-3.2M8 8v6.5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>';
  var FOLDER = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 3.5h4.5l1.5 1.5h7v8h-13z" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>';

  function cad() {
    var main = document.getElementById('main');
    if (!main) { return; }
    document.body.classList.add('cad');
    var side = document.querySelector('.sidebar');
    var av = side && side.querySelector('img.author__avatar');
    var links = side ? side.querySelectorAll('.author__urls a') : [];
    var tree = document.createElement('aside');
    tree.className = 'cad-tree';
    var h = '<div class="cad-tree__who">' + (av ? '<img src="' + esc(av.getAttribute('src')) + '" alt="">' : '') +
      '<div><b>Khanathan Vo</b><span>B.S. Mechanical Engineering, Class of 2028</span></div></div><div class="cad-tree__label">Projects</div><ul class="cad-tree__root">';
    projects().forEach(function (c) {
      var open = here(c.url) || c.items.some(function (it) { return here(it.url); }) || c.name === 'Portfolio';
      h += '<li><details' + (open ? ' open' : '') + '><summary><a class="cad-node' + (here(c.url) ? ' is-current' : '') + '" href="' + esc(c.url) + '">' + FOLDER + esc(c.name) + '</a></summary><ul>';
      c.items.forEach(function (it) {
        h += '<li><a class="cad-node' + (here(it.url) ? ' is-current' : '') + '" href="' + esc(it.url) + '" title="' + esc(it.title) + '">' + PART + '<span>' + esc(it.short) + '</span></a></li>';
      });
      h += '</ul></details></li>';
    });
    h += '<li><a class="cad-node' + (here('/cv/') ? ' is-current' : '') + '" href="/cv/">' + PART.replace('M8 1.5', 'M3 1.5h10v13H3z M8 1.5') + '<span>CV</span></a></li></ul><div class="cad-tree__links">';
    links.forEach(function (a) { h += '<a href="' + esc(a.getAttribute('href')) + '">' + esc(a.textContent.trim()) + '</a>'; });
    h += '</div>';
    tree.innerHTML = h;
    main.insertBefore(tree, main.firstChild);

    var glanceBox = document.querySelector('.look-glance');
    var toc = document.querySelector('.page-contents');
    if (glanceBox || (toc && toc.style.display !== 'none')) {
      var props = document.createElement('aside');
      props.className = 'cad-props';
      props.innerHTML = '<div class="cad-props__head">Properties</div>';
      if (glanceBox) { props.appendChild(glanceBox); }
      if (toc) { props.appendChild(toc); }
      main.appendChild(props);
      document.body.classList.add('cad-has-props');
    }
    var bar = document.createElement('div');
    bar.className = 'cad-status';
    bar.innerHTML = '<span>Viewing: ' + esc(isHome() ? 'Home' : pageTitle()) + '</span><span>College Station, Texas</span><span>Texas A&amp;M University</span><span class="cad-status__units">MMGS</span>';
    document.body.appendChild(bar);
    var triad = document.createElement('div');
    triad.className = 'cad-triad';
    triad.setAttribute('aria-hidden', 'true');
    triad.innerHTML = '<svg viewBox="0 0 60 60"><line x1="18" y1="42" x2="50" y2="42" stroke="#e0473f" stroke-width="2.4"/><line x1="18" y1="42" x2="18" y2="8" stroke="#2fa84f" stroke-width="2.4"/><line x1="18" y1="42" x2="4" y2="56" stroke="#3a6fe0" stroke-width="2.4"/><text x="52" y="46" fill="#e0473f">X</text><text x="13" y="7" fill="#2fa84f">Y</text><text x="0" y="52" fill="#3a6fe0">Z</text></svg>';
    document.body.appendChild(triad);

    if (isHome()) {
      if (look !== 'cadx') { loadModelViewer(); }
      var content = document.querySelector('.page__content');
      var hero = document.createElement('section');
      hero.className = 'cad-hero';
      hero.innerHTML = '<model-viewer src="' + POBS.src + '" poster="' + POBS.poster + '" alt="3D model of the POBS underwater vehicle" camera-controls auto-rotate rotation-per-second="14deg" camera-orbit="-40deg 68deg 110%" shadow-intensity="0.9" exposure="1" touch-action="pan-y" interaction-prompt="none"></model-viewer>' +
        '<div class="cad-hero__text"><h1>Khanathan Vo</h1><p>Mechanical engineering student at Texas A&amp;M designing robots, from underwater vehicles to self-balancing rovers.</p></div>' +
        '<div class="cad-hero__tag">POBS chassis &middot; drag to rotate</div>';
      var inner = document.querySelector('.page__inner-wrap');
      inner.parentNode.insertBefore(hero, inner);
    }
  }

  function cinema() {
    var main = document.getElementById('main');
    if (!main) { return; }
    document.body.classList.add('cine');
    var side = document.querySelector('.sidebar');
    var all = projects();
    if (isHome()) {
      var hero = document.createElement('section');
      hero.className = 'cine-hero';
      hero.innerHTML = '<h1 class="cine-hero__name"><span>Khanathan</span><span>Vo</span></h1>' +
        '<img class="cine-hero__img" src="/images/portfolioImages/pobs/cadRender/cadRender.png" alt="CAD render of the POBS submersible">' +
        '<p class="cine-hero__line">Mechanical engineering, Texas A&amp;M, Class of 2028. I design robots that are mechanically complex, or just good to look at.</p>' +
        '<a class="cine-hero__down" href="#cine-work">See the work</a>';
      main.parentNode.insertBefore(hero, main);
      var scenes = document.createElement('section');
      scenes.className = 'cine-scenes';
      scenes.id = 'cine-work';
      var hs = '';
      (all[0] ? all[0].items : []).forEach(function (it, i) {
        hs += '<a class="cine-scene' + (i % 2 ? ' is-flip' : '') + '" href="' + esc(it.url) + '"><span class="cine-scene__big" aria-hidden="true">' + esc(it.short) + '</span>' +
          '<img class="cine-scene__img" src="' + esc(it.img) + '" alt=""><span class="cine-scene__meta"><b>' + esc(it.title) + '</b><span>' + esc(it.timeline) + '</span><span class="cine-scene__go">Open project</span></span></a>';
      });
      scenes.innerHTML = '<h2 class="cine-scenes__title">Selected work</h2>' + hs;
      main.parentNode.insertBefore(scenes, main);
      var feat = document.querySelector('.look-featured');
      if (feat) { feat.remove(); }
    }
    document.querySelectorAll('.list__item').forEach(function (li) {
      var a = li.querySelector('.archive__item-title a');
      if (a) { li.setAttribute('data-short', shortOf(a.getAttribute('href'), a.textContent.trim())); }
    });
    if (side) {
      var band = document.createElement('section');
      band.className = 'cine-about';
      band.appendChild(side);
      var foot = document.querySelector('.page__footer');
      foot.parentNode.insertBefore(band, foot);
    }
  }

  function dive() {
    if (!isHome()) { return; }
    var main = document.getElementById('main');
    document.body.classList.add('dive-home');
    var items = [];
    projects().forEach(function (c) { c.items.forEach(function (it) { it.col = c.name; items.push(it); }); });
    var sec = document.createElement('section');
    sec.className = 'dive';
    var h = '<div class="dive__surface"><div class="dive__sky"></div><svg class="dive__wave" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30 Q 75 5 150 30 T 300 30 T 450 30 T 600 30 T 750 30 T 900 30 T 1050 30 T 1200 30 V60 H0z"/></svg>' +
      '<div class="dive__intro"><h1>Khanathan Vo</h1><p>Mechanical engineering, Texas A&amp;M. Scroll down to dive through my projects.</p></div></div><div class="dive__water"><div class="dive__line" aria-hidden="true"></div>';
    var depth = 0;
    items.forEach(function (it, i) {
      depth += (it.col === 'Portfolio' ? 6 : it.col === 'Side Projects' ? 9 : 12);
      if (i === 0 || items[i - 1].col !== it.col) { h += '<h2 class="dive__zone">' + esc(it.col) + '</h2>'; }
      h += '<a class="dive__stop' + (i % 2 ? ' is-right' : '') + '" href="' + esc(it.url) + '"><span class="dive__depth">' + depth + ' m</span>' +
        '<img src="' + esc(it.img) + '" alt=""><span class="dive__name">' + esc(it.title) + '</span><span class="dive__when">' + esc(it.timeline) + '</span></a>';
    });
    h += '</div><div class="dive__floor"><p>You reached the bottom. Read more <a href="#main">about me</a>, or see my <a href="/cv/">CV</a>.</p></div>';
    sec.innerHTML = h;
    main.parentNode.insertBefore(sec, main);
    var sub = document.createElement('img');
    sub.className = 'dive__sub';
    sub.src = '/images/portfolioImages/pobs/cadRender/cadRender.png';
    sub.alt = '';
    sub.setAttribute('aria-hidden', 'true');
    document.body.appendChild(sub);
    var feat = document.querySelector('.look-featured');
    if (feat) { feat.remove(); }
    var water = sec.querySelector('.dive__water');
    function upd() {
      var r = water.getBoundingClientRect();
      var f = Math.min(1, Math.max(0, (window.innerHeight * 0.5 - r.top) / r.height));
      document.documentElement.style.setProperty('--dive', f.toFixed(3));
      sub.classList.toggle('is-on', r.top < window.innerHeight * 0.6 && r.bottom > window.innerHeight * 0.4);
    }
    window.addEventListener('scroll', upd, { passive: true });
    upd();
    return depth;
  }

  function cadx() {
    document.body.classList.add('cadx');
    document.querySelectorAll('.list__item').forEach(function (li) {
      var a = li.querySelector('.archive__item-title a');
      if (a) { li.setAttribute('data-short', shortOf(a.getAttribute('href'), a.textContent.trim())); }
    });
    if (!isHome()) { return; }
    var h1 = document.querySelector('.cad-hero__text h1');
    if (h1) { h1.innerHTML = '<span>Khanathan</span><span>Vo</span>'; }
    var hero = document.querySelector('.cad-hero');
    var all = projects();
    if (hero) {
      var mv = hero.querySelector('model-viewer'); if (mv) { mv.remove(); }
      var tag = hero.querySelector('.cad-hero__tag'); if (tag) { tag.remove(); }
      hero.classList.add('has-featured');
      var ft = document.createElement('div');
      ft.className = 'cadx-featured';
      var fh = '<h2 class="cadx-featured__title">Featured</h2><div class="cadx-featured__row">';
      (all[0] ? all[0].items : []).slice(0, 3).forEach(function (it) {
        fh += '<a class="cadx-feat" href="' + esc(it.url) + '"><span class="cadx-feat__img"><img src="' + esc(it.img) + '" alt=""></span>' +
          '<span class="cadx-feat__name">' + esc(it.title) + '</span><span class="cadx-feat__when">' + esc(it.timeline) + '</span></a>';
      });
      ft.innerHTML = fh + '</div>';
      hero.appendChild(ft);
    }
    var scenes = document.createElement('section');
    scenes.className = 'cadx-scenes';
    var hs = '<h2 class="cadx-scenes__title">Selected work</h2>';
    (all[0] ? all[0].items : []).forEach(function (it, i) {
      hs += '<a class="cadx-scene' + (i % 2 ? ' is-flip' : '') + '" href="' + esc(it.url) + '"><span class="cadx-scene__big" aria-hidden="true">' + esc(it.short) + '</span>' +
        '<img class="cadx-scene__img" src="' + esc(it.img) + '" alt=""><span class="cadx-scene__meta"><b>' + esc(it.title) + '</b><span>' + esc(it.timeline) + '</span><span class="cadx-scene__go">Open project</span></span></a>';
    });
    scenes.innerHTML = hs;
    if (hero) { hero.parentNode.insertBefore(scenes, hero.nextSibling); }
    var feat = document.querySelector('.look-featured');
    if (feat) { feat.remove(); }
  }

  document.addEventListener('DOMContentLoaded', function () {
    cards();
    glance();
    welcome();
    if (look === 'sonar') { depthGauge(); }
    if (look === 'dive') { depthGauge(isHome() ? dive() : 10); }
    if (look === 'cad') { cad(); }
    if (look === 'cadx') { cad(); cadx(); }
    if (look === 'cinema') { cinema(); }
  });
})();

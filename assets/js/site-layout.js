/* Site layout ("CAD workspace"), loaded on every page by _includes/head/site-layout.html.
   Builds: project cards in the project selection area, the "At a glance" box on project pages,
   the feature tree (left), Properties panel (right: At a glance + Contents), status bar, XYZ triad,
   and on Home the name + Featured table + Selected work screens. Styles: assets/css/site-layout.css.
   Leaves the excerpt images (glow-stack / mc-stack) inside .archive__item-excerpt so the hover glows
   and the runner punch animation keep working untouched. Comments here are block comments only. */
(function () {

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




  /* ===== workspace shell ===== */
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
      var content = document.querySelector('.page__content');
      var hero = document.createElement('section');
      hero.className = 'cad-hero';
      hero.innerHTML = '<div class="cad-hero__text"><h1>Khanathan Vo</h1><p>Mechanical engineering student at Texas A&amp;M designing robots, from underwater vehicles to self-balancing rovers.</p></div>';
      var inner = document.querySelector('.page__inner-wrap');
      inner.parentNode.insertBefore(hero, inner);
    }
  }



  function cadx() {
    document.body.classList.add('cadx');
    document.querySelectorAll('.list__item').forEach(function (li) {
      var a = li.querySelector('.archive__item-title a');
      if (a) { li.setAttribute('data-short', shortOf(a.getAttribute('href'), a.textContent.trim())); }
    });
    if (!isHome()) { return; }
    var h1 = document.querySelector('.cad-hero__text h1');
    if (h1) { h1.innerHTML = '<span>Khanathan Vo</span>'; }
    var hero = document.querySelector('.cad-hero');
    var all = projects();
    if (hero) {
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
  }

  document.addEventListener('DOMContentLoaded', function () {
    cards();
    glance();
    if (isHome()) {
      document.body.classList.add('look-home');
      var lead = document.querySelector('.page__content > p');
      if (lead) { lead.classList.add('look-lead'); }
    }
    cad();
    cadx();
  });
})();

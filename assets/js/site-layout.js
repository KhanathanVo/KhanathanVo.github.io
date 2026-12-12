/* Site layout ("CAD workspace"), loaded on every page by _includes/head/site-layout.html.
   Builds: project cards in the project selection area, the "At a glance" box on project pages,
   the feature tree (left), Properties panel (right: At a glance + Contents), status bar, XYZ triad,
   and on Home the name + Featured table + Selected work screens. Styles: assets/css/site-layout.css.
   Leaves the excerpt images (glow-stack / mc-stack) inside .archive__item-excerpt so the hover glows
   and the runner punch animation keep working untouched. Comments here are block comments only. */
(function () {

  function cards() {
    var items = document.querySelectorAll('.archive .archive__item');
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
    var html = '<dl>';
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
    'cypress-falls-science-olympiad': 'Science Olympiad', 'meen-curriculum-projects': 'MEEN Curriculum' };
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
        var para = a.querySelector('p');
        col.items.push({ title: a.getAttribute('data-title'), url: a.getAttribute('href'), timeline: a.getAttribute('data-timeline'),
          blurb: para ? para.textContent.trim() : '',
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

  /* drag tab on a side panel: drag to resize, down to fully hidden; a click hides or restores it */
  function resizer(panel, side) {
    var root = document.documentElement;
    var v = side === 'left' ? '--cad-tree-w' : '--cad-props-w';
    var key = 'cadPanel-' + side;
    var tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'cad-tab cad-tab--' + side;
    tab.setAttribute('aria-label', side === 'left' ? 'Resize or hide the feature tree' : 'Resize or hide the Properties panel');
    document.body.appendChild(tab);
    var last = 0;
    var apply = function (w) {
      w = Math.max(0, Math.round(w));
      root.style.setProperty(v, w + 'px');
      panel.classList.toggle('is-hidden', w === 0);
      tab.classList.toggle('is-closed', w === 0);
    };
    var cur = function () { return panel.getBoundingClientRect().width; };
    /* the left width is kept in sessionStorage (reset on reload, see _includes/head/site-layout.html) */
    var store = function () { return side === 'left' ? sessionStorage : localStorage; };
    var saved = null;
    try { saved = store().getItem(key); } catch (e) { saved = null; }
    if (saved !== null && saved !== '' && !isNaN(+saved)) { apply(+saved); }
    var save = function (w) { try { store().setItem(key, String(w)); } catch (e) { /* ignore */ } };
    /* the default width (the stylesheet's, without a dragged width) */
    var defW = function () {
      var keep = root.style.getPropertyValue(v), hid = panel.classList.contains('is-hidden');
      root.style.removeProperty(v); panel.classList.remove('is-hidden');
      var d = panel.getBoundingClientRect().width;
      if (keep) { root.style.setProperty(v, keep); }
      if (hid) { panel.classList.add('is-hidden'); }
      return d;
    };
    var snapTo = 0;
    var startX = 0, startW = 0, moved = false, dragging = false;
    tab.addEventListener('pointerdown', function (e) {
      dragging = true; moved = false; startX = e.clientX; startW = panel.classList.contains('is-hidden') ? 0 : cur();
      snapTo = side === 'left' ? defW() : 0;
      tab.setPointerCapture(e.pointerId);
      document.body.classList.add('cad-dragging');
      e.preventDefault();
    });
    tab.addEventListener('pointermove', function (e) {
      if (!dragging) { return; }
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 3) { moved = true; }
      if (!moved) { return; }
      var w = startW + (side === 'left' ? dx : -dx);
      var max = Math.min(560, window.innerWidth * 0.45);
      w = Math.min(max, w);
      if (w < 60) { w = 0; }
      if (snapTo && Math.abs(w - snapTo) <= 8) { w = snapTo; }   /* gentle snap to the default width (left tree) */
      apply(w);
    });
    var end = function () {
      if (!dragging) { return; }
      dragging = false;
      document.body.classList.remove('cad-dragging');
      if (!moved) {
        if (panel.classList.contains('is-hidden')) { root.style.removeProperty(v); panel.classList.remove('is-hidden'); tab.classList.remove('is-closed'); if (last) { apply(last); } }
        else { last = cur(); apply(0); }
      }
      save(panel.classList.contains('is-hidden') ? 0 : cur());
    };
    tab.addEventListener('pointerup', end);
    tab.addEventListener('pointercancel', end);
  }

  /* Feature tree between pages: the page is new, but the tree should look like it stayed and moved.
     On leaving a page its tree state is saved (open folders, selected item, its Contents list, scroll);
     the next page first draws the tree that way, then animates to its own state: folders open or close,
     the old Contents list folds away, the selection slides to the new item and its Contents list unfolds. */
  function folderKey(d) { var a = d.querySelector('summary a'); return a ? a.getAttribute('href') : ''; }
  function saveTree(tree) {
    var cur = tree.querySelector('.cad-node.is-current');
    var toc = tree.querySelector('.cad-toc');
    var st = { t: Date.now(), scroll: tree.scrollTop, cur: cur ? cur.getAttribute('href') : '',
      toc: toc ? toc.outerHTML : '', open: [] };
    tree.querySelectorAll('details').forEach(function (d) { if (d.open) { st.open.push(folderKey(d)); } });
    try { sessionStorage.setItem('cadTree', JSON.stringify(st)); } catch (e) { /* ignore */ }
  }
  function slide(el, from, to, ms, done) {
    el.style.overflow = 'hidden';
    el.style.height = from + 'px';
    el.getBoundingClientRect();
    el.style.transition = 'height ' + ms + 'ms cubic-bezier(.3,.7,.3,1)';
    el.style.height = to + 'px';
    setTimeout(function () { el.style.transition = ''; el.style.height = ''; el.style.overflow = ''; if (done) { done(); } }, ms + 20);
  }
  function treeMotion(tree) {
    window.addEventListener('pagehide', function () { saveTree(tree); });
    var st = null;
    try { st = JSON.parse(sessionStorage.getItem('cadTree') || 'null'); sessionStorage.removeItem('cadTree'); } catch (e) { st = null; }
    if (!st || Date.now() - st.t > 8000) { return; }
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var newCur = tree.querySelector('.cad-node.is-current');
    var newToc = tree.querySelector('.cad-toc');
    var oldCur = null;
    tree.querySelectorAll('.cad-node').forEach(function (a) { if (a.getAttribute('href') === st.cur) { oldCur = a; } });
    tree.scrollTop = st.scroll;
    if (reduce || oldCur === newCur) { return; }
    var MS = 260;
    /* 1. draw the old state */
    var opening = [], closing = [];
    tree.querySelectorAll('details').forEach(function (d) {
      var was = st.open.indexOf(folderKey(d)) !== -1;
      if (was && !d.open) { d.open = true; closing.push(d); }
      if (!was && d.open) { d.open = false; opening.push(d); }
    });
    var oldToc = null;
    if (st.toc && oldCur && oldCur.parentNode) {
      var box = document.createElement('div');
      box.innerHTML = st.toc;
      oldToc = box.firstChild;
      oldToc.classList.add('cad-toc--old');
      oldCur.parentNode.appendChild(oldToc);
    }
    if (newCur) { newCur.classList.remove('is-current'); newCur.classList.add('is-target'); }
    if (oldCur) { oldCur.classList.add('is-current'); }
    if (newToc) { newToc.style.display = 'none'; }
    tree.scrollTop = st.scroll;
    /* 2. folders open / close and the old Contents folds away */
    requestAnimationFrame(function () {
      opening.forEach(function (d) {
        var ul = d.querySelector('ul'); d.open = true; slide(ul, 0, ul.scrollHeight, MS);
      });
      closing.forEach(function (d) {
        var ul = d.querySelector('ul'); slide(ul, ul.scrollHeight, 0, MS, function () { d.open = false; });
      });
      if (oldToc) { slide(oldToc, oldToc.scrollHeight, 0, MS, function () { oldToc.remove(); }); }
      /* 3. the selection slides to the new item */
      setTimeout(function () {
        if (!newCur) { if (oldCur) { oldCur.classList.remove('is-current'); } return; }
        var tr = tree.getBoundingClientRect();
        var to = newCur.getBoundingClientRect();
        var ghost = document.createElement('div');
        ghost.className = 'cad-sel-ghost';
        var place = function (r) {
          ghost.style.top = (r.top - tr.top + tree.scrollTop) + 'px';
          ghost.style.left = (r.left - tr.left) + 'px';
          ghost.style.width = r.width + 'px';
          ghost.style.height = r.height + 'px';
        };
        if (oldCur) { place(oldCur.getBoundingClientRect()); oldCur.classList.remove('is-current'); }
        else { place(to); ghost.style.opacity = '0'; }
        tree.appendChild(ghost);
        ghost.getBoundingClientRect();
        ghost.style.transition = 'top ' + MS + 'ms cubic-bezier(.3,.7,.3,1), left ' + MS + 'ms, width ' + MS + 'ms, height ' + MS + 'ms, opacity ' + MS + 'ms';
        place(to);
        ghost.style.opacity = '1';
        var vis = to.top - tr.top;
        if (vis < 0 || vis + to.height > tr.height) { newCur.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
        /* 4. the new item is selected and its Contents list unfolds */
        setTimeout(function () {
          newCur.classList.remove('is-target');
          newCur.classList.add('is-current');
          requestAnimationFrame(function () { ghost.remove(); });
          if (newToc) { newToc.style.display = ''; slide(newToc, 0, newToc.scrollHeight, MS); }
        }, MS + 10);
      }, opening.length || closing.length || oldToc ? MS - 60 : 0);
    });
  }

  function cad() {
    var main = document.getElementById('main');
    if (!main) { return; }
    document.body.classList.add('cad');
    var side = document.querySelector('.sidebar');
    var av = side && side.querySelector('img.author__avatar');
    var tree = document.createElement('aside');
    tree.className = 'cad-tree';
    /* SolidWorks-style two-layer top bar: profile "command" row on top, page tabs (the theme menu) below */
    var cmd = '<a class="cad-cmd__who" href="/" title="Home">' + (av ? '<img src="' + esc(av.getAttribute('src')) + '" alt="">' : '') +
      '<div><b>Khanathan Vo</b><span>B.S. Mechanical Engineering</span><span>Texas A&amp;M University, Class of 2028</span></div></a>';
    /* GitHub, LinkedIn and email from the (hidden) theme sidebar, as big icon-over-label buttons */
    var btns = [];
    if (side) {
      var mail = side.querySelector('.author__email');
      if (mail) {
        var addr = mail.textContent.trim();
        btns.push('<a class="cad-cmd__btn" href="mailto:' + esc(addr) + '" title="' + esc(addr) + '"><i class="fas fa-envelope" aria-hidden="true"></i><span>Email</span></a>');
      }
      side.querySelectorAll('.author__urls a').forEach(function (a) {
        var i = a.querySelector('i');
        var label = a.textContent.trim();
        btns.push('<a class="cad-cmd__btn" href="' + esc(a.getAttribute('href')) + '"' + (/^https?:/.test(a.getAttribute('href')) ? ' target="_blank" rel="noopener"' : '') + '>' +
          (i ? '<i class="' + esc(i.className.replace(/icon-pad-right|fa-fw/g, '').trim()) + '" aria-hidden="true"></i>' : '') + '<span>' + esc(label) + '</span></a>');
      });
    }
    /* Email first, then LinkedIn, then GitHub (longest label first, Khanh's order) */
    btns = btns.slice(0, 1).concat(btns.slice(1).sort(function (x, y) { return y.replace(/<[^>]+>/g, '').length - x.replace(/<[^>]+>/g, '').length; }));
    if (btns.length) { cmd += '<div class="cad-cmd__sep" aria-hidden="true"></div><div class="cad-cmd__group">' + btns.join('') + '</div>'; }
    var mastWrap = document.querySelector('.masthead__inner-wrap');
    if (mastWrap) {
      var cmdRow = document.createElement('div');
      cmdRow.className = 'cad-cmd';
      cmdRow.innerHTML = cmd;
      mastWrap.insertBefore(cmdRow, mastWrap.firstChild);
      document.body.classList.add('cad-two-row');
      /* window buttons at the right end of the tab row (cosmetic for now: they do nothing) */
      var menu = document.querySelector('.masthead__menu');
      if (menu) {
        var S = 'fill="none" stroke="currentColor" stroke-width="1.3"';
        var win = document.createElement('div');
        win.className = 'cad-win';
        win.setAttribute('aria-hidden', 'true');
        win.innerHTML = [
          '<svg viewBox="0 0 20 20"><rect x="4.5" y="2.5" width="11" height="15" ' + S + '/><path d="M7.5 2.5v15" ' + S + '/><path d="M5.6 8.2 7.1 10l-1.5 1.8z" fill="currentColor"/></svg>',
          '<svg viewBox="0 0 20 20"><rect x="4.5" y="2.5" width="11" height="15" ' + S + '/><path d="M12.5 2.5v15" ' + S + '/><path d="M13.4 8.2 14.9 10l-1.5 1.8z" fill="currentColor"/></svg>',
          '<svg viewBox="0 0 20 20"><path d="M4 14.5h12" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
          '<svg viewBox="0 0 20 20"><rect x="3.5" y="7.5" width="10" height="9" ' + S + '/><path d="M6.5 7.5v-3h10v9h-3" ' + S + '/></svg>',
          '<svg viewBox="0 0 20 20"><path d="M4.5 4.5l11 11M15.5 4.5l-11 11" ' + S + '/></svg>'
        ].map(function (svg) { return '<span class="cad-win__btn">' + svg + '</span>'; }).join('');
        menu.appendChild(win);
      }
    }
    var h = '';
    h += '<div class="cad-tree__label">Projects</div><ul class="cad-tree__root">';
    projects().forEach(function (c) {
      var open = here(c.url) || c.items.some(function (it) { return here(it.url); }) || c.name === 'Portfolio';
      h += '<li><details' + (open ? ' open' : '') + '><summary><a class="cad-node' + (here(c.url) ? ' is-current' : '') + '" href="' + esc(c.url) + '">' + FOLDER + esc(c.name) + '</a></summary><ul>';
      c.items.forEach(function (it) {
        h += '<li><a class="cad-node' + (here(it.url) ? ' is-current' : '') + '" href="' + esc(it.url) + '" title="' + esc(it.title) + '">' + PART + '<span>' + esc(it.short) + '</span></a></li>';
      });
      h += '</ul></details></li>';
    });
    h += '<li><a class="cad-node' + (here('/cv/') ? ' is-current' : '') + '" href="/cv/">' + PART.replace('M8 1.5', 'M3 1.5h10v13H3z M8 1.5') + '<span>CV</span></a></li></ul>';
    tree.innerHTML = h;
    main.insertBefore(tree, main.firstChild);
    resizer(tree, 'left');
    var mast = document.querySelector('.masthead');
    var setTop = function () {
      if (!mast) { return; }
      document.documentElement.style.setProperty('--cad-top', Math.floor(mast.getBoundingClientRect().bottom) + 'px');
      /* bottom of the upper (profile) row: the Properties panel starts here, beside the tab row */
      var row1 = mast.querySelector('.cad-cmd');
      if (row1) { document.documentElement.style.setProperty('--cad-top-1', Math.floor(row1.getBoundingClientRect().bottom) + 'px'); }
      try {
        sessionStorage.setItem('cadTop', Math.floor(mast.getBoundingClientRect().bottom) + 'px');
        if (row1) { sessionStorage.setItem('cadTop1', Math.floor(row1.getBoundingClientRect().bottom) + 'px'); }
      } catch (e) { /* ignore */ }
    };
    setTop();
    window.addEventListener('resize', setTop);
    window.addEventListener('load', setTop);
    if (mast && window.ResizeObserver) { new ResizeObserver(setTop).observe(mast); }

    var glanceBox = document.querySelector('.look-glance');
    var toc = document.querySelector('.page-contents');
    if (toc && toc.cadBuild) { toc.cadBuild(); }
    /* Contents: hang the page's section list under the open project in the tree, like a timeline */
    var cur = tree.querySelector('ul ul .cad-node.is-current');
    if (toc && cur && toc.style.display !== 'none') {
      var list = toc.querySelector('.page-contents__list');
      if (list) {
        list.classList.add('cad-toc');
        cur.parentNode.appendChild(list);
      }
      toc.style.display = 'none';
      toc = null;
    }
    treeMotion(tree);
    if (glanceBox || (toc && toc.style.display !== 'none')) {
      var props = document.createElement('aside');
      props.className = 'cad-props';
      props.innerHTML = '<div class="cad-props__head">Properties</div>';
      if (glanceBox) { props.appendChild(glanceBox); }
      if (toc) { props.appendChild(toc); }
      main.appendChild(props);
      document.body.classList.add('cad-has-props');
      resizer(props, 'right');
    }
    var bar = document.createElement('div');
    bar.className = 'cad-status';
    bar.innerHTML = '<span>Viewing: ' + esc(isHome() ? 'Home' : pageTitle()) + '</span><span>Houston, Texas</span><span>Texas A&amp;M University</span><span class="cad-status__units">MMGS</span>';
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
      hero.innerHTML = '<div class="cad-hero__text"><h1>Khanathan Vo</h1></div>';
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
      ft.innerHTML = '<h2 class="cadx-featured__title">Featured Project</h2><div class="cadx-featured__row"></div>';
      /* the Featured project is rendered by _includes/home-featured.html (so the glow + punch attach); move it here */
      var fe = document.getElementById('home-featured');
      if (fe) {
        var ex = fe.querySelector('.archive__item-excerpt');
        var para = ex.querySelector('p');
        var blurb = fe.querySelector('.cadx-feat__blurb');
        if (para) {
          while (para.firstChild && para.firstChild.nodeType === 3) { blurb.appendChild(para.firstChild); }
          para.querySelectorAll('br').forEach(function (b) { b.remove(); });
          while (para.firstChild) { ex.appendChild(para.firstChild); }
          para.remove();
        }
        fe.hidden = false;
        ft.querySelector('.cadx-featured__row').appendChild(fe);
      }
      /* About page intro (the .cadx-intro block at the top of _pages/about.md) goes above Featured */
      var intro = document.querySelector('.page__content .cadx-intro');
      if (intro) { hero.appendChild(intro); }
      hero.appendChild(ft);
    }
  }

  /* Project tiles: size each glow-stack to its image so the glow (positioned in % of the stack)
     lines up. Limiting only the image's height left the stack wider than the image. */
  function fitGlows() {
    /* Each glow was drawn for the size the excerpt asks for (width='500', height:150px ...); showing
       images at that size keeps every outline the same thickness. Only shrink when the tile is too
       narrow, and then shrink all images of one tile by the same factor. Hand-composed groups
       (Cypress Falls) keep their own sizes. */
    document.querySelectorAll('.look-media, .cadx-feat__img').forEach(function (box) {
      var stacks = Array.prototype.filter.call(box.children, function (c) { return c.classList.contains('glow-stack'); });
      if (!stacks.length) { return; }
      var parts = stacks.map(function (st) {
        var img = st.querySelector('.glow-target');
        var g = st.querySelector('.glow');
        return { st: st, img: img, attrW: parseFloat(img.getAttribute('width')), styleH: parseFloat(img.style.height),
          gw: g ? (parseFloat(g.style.width) / 100 || 1) : 1 };
      });
      function fit() {
        if (parts.some(function (p) { return !p.img.naturalWidth; })) { return; }
        var total = 0;
        parts.forEach(function (p) {
          var r = p.img.naturalWidth / p.img.naturalHeight;
          p.w = p.attrW || (p.styleH ? p.styleH * r : p.img.naturalWidth);
          total += p.w * p.gw;
        });
        var cs = getComputedStyle(box);
        var avail = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - (parts.length - 1) * 28;
        var k = Math.min(1, avail / total);
        parts.forEach(function (p) {
          p.st.style.width = Math.floor(p.w * k) + 'px';
          p.st.style.maxWidth = 'none';
          p.img.style.width = '100%';
          p.img.style.height = 'auto';
          p.img.style.maxHeight = 'none';
        });
      }
      parts.forEach(function (p) { if (!p.img.complete) { p.img.addEventListener('load', fit); } });
      fit();
      window.addEventListener('resize', fit);
    });
  }

  (function () {
    cards();
    glance();
    if (isHome()) {
      document.body.classList.add('look-home');
      var lead = document.querySelector('.page__content > p');
      if (lead) { lead.classList.add('look-lead'); }
    }
    cad();
    cadx();
    fitGlows();
  })();
})();

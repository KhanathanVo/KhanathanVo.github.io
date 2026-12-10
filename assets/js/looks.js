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

  function depthGauge() {
    var g = document.createElement('div');
    g.className = 'look-depth';
    g.setAttribute('aria-hidden', 'true');
    var ticks = '';
    for (var i = 0; i <= 10; i += 1) { ticks += '<span class="look-depth__tick' + (i % 5 === 0 ? ' is-major' : '') + '" style="top:' + (i * 10) + '%">' + (i % 5 === 0 ? i + ' m' : '') + '</span>'; }
    g.innerHTML = '<div class="look-depth__rail">' + ticks + '<span class="look-depth__probe"><b>0.0 m</b></span></div>';
    document.body.appendChild(g);
    var probe = g.querySelector('.look-depth__probe');
    var label = probe.querySelector('b');
    function upd() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var f = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      probe.style.top = (f * 100) + '%';
      label.textContent = (f * 10).toFixed(1) + ' m';
    }
    window.addEventListener('scroll', upd, { passive: true });
    upd();
  }

  document.addEventListener('DOMContentLoaded', function () {
    cards();
    glance();
    welcome();
    if (look === 'sonar') { depthGauge(); }
  });
})();

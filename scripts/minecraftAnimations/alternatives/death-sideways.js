/* NOT USED ON THE SITE - kept for reference.
   An earlier version of the Gaming History death, where the skin tips over onto its side
   (rotates in the screen plane) instead of falling backwards. Standalone: it takes the smoke
   sheet's URL and its .json numbers (from make-death-smoke.py) as arguments, and expects the
   skin layer to have class mc-skin and its shadow mc-shadow. The site's version is mcDeath in
   _includes/footer/project-image-interactions.html. */
/* Minecraft-style death for an image stack: the skin flashes red, is knocked up and back,
   tips over onto its side, then vanishes in a puff of smoke (timed like the Pig Death clip).
   mcDeath(stack, smokeUrl, smokeMeta, done)
     stack      element holding the layers; .mc-skin is the model, .mc-shadow its shadow
     smokeUrl   sprite sheet made by extract_death_smoke.py; smokeMeta its .json contents
     done       called when the smoke has finished */
function mcDeath(stack, smokeUrl, M, done) {
  var skin = stack.querySelector('.mc-skin'), shadow = stack.querySelector('.mc-shadow');
  var glow = stack.querySelector('.mc-glow');
  /* visible pixels of the skin, as fractions of the image box */
  var c = document.createElement('canvas'), w = c.width = skin.naturalWidth, h = c.height = skin.naturalHeight;
  var ctx = c.getContext('2d'); ctx.drawImage(skin, 0, 0);
  var d = ctx.getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (var y = 0; y < h; y += 2) for (var x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 10) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  /* red "hurt" copy of the skin, laid exactly over it */
  ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = 'rgba(255,0,0,0.35)'; ctx.fillRect(0, 0, w, h);
  c.style.cssText = skin.style.cssText + ';opacity:0;pointer-events:none;transition:none;';
  skin.parentNode.insertBefore(c, skin.nextSibling);
  var r = stack.getBoundingClientRect(), H = r.height * (y1 - y0) / h;
  var ox = (x0 + x1) / 2 / w, oy = y1 / h;                     /* feet, as fractions */
  var origin = ox * 100 + '% ' + oy * 100 + '%';
  /* Motion based on the Pig Death clip. Flight, size and tilt each have their own timing:
     0-0.27 s    turns red, stands still
     0.27-0.5 s  tips about halfway over (-45 deg) where it stands
     0.5-1.0 s   delayed knockback: one hop up and back (shrinking as it flies away from the
                 camera) while it keeps tipping, landing flat on its side (-90 deg) at 1.0 s;
                 the tilt only ever turns one way
     1.3 s       vanishes into smoke
     Each list: [time ms, value, easing to the next point]; x and y are fractions of the
     skin's height (negative = left / up). */
  var T = 1300;                                                /* until the skin vanishes */
  var X = [[0, 0, 'linear'], [500, 0, 'ease-out'], [1000, -0.18, 'linear'], [T, -0.18]];
  var Y = [[0, 0, 'linear'], [500, 0, 'ease-out'], [720, -0.32, 'ease-in'], [1000, -0.06, 'linear'], [T, -0.06]];
  var S = [[0, 1, 'linear'], [500, 1, 'ease-out'], [1000, 0.52, 'linear'], [T, 0.52]];
  var R = [[0, 0, 'linear'], [270, 0, 'ease-in'], [500, -45, 'ease-out'], [720, -55, 'ease-in'], [1000, -90, 'linear'], [T, -90]];
  function track(list, fmt) {
    return list.map(function (k) { return { offset: k[0] / T, easing: k[2] || 'linear', v: fmt(k[1]) }; });
  }
  function play(el, prop, list, fmt) {
    el.animate(track(list, fmt).map(function (f) { var o = { offset: f.offset, easing: f.easing }; o[prop] = f.v; return o; }),
               { duration: T, fill: 'forwards' });
  }
  /* x and y move together, so merge their time points */
  var times = X.concat(Y).map(function (k) { return k[0]; }).filter(function (t, i, a) { return a.indexOf(t) === i; }).sort(function (p, q) { return p - q; });
  function at(list, t) {                                       /* value of a track at time t */
    for (var i = 0; i < list.length - 1; i++) if (t <= list[i + 1][0]) {
      var p = (t - list[i][0]) / (list[i + 1][0] - list[i][0]), e = list[i][2];
      p = e === 'ease-in' ? p * p : e === 'ease-out' ? 1 - (1 - p) * (1 - p) : p;
      return list[i][1] + (list[i + 1][1] - list[i][1]) * p;
    }
    return list[list.length - 1][1];
  }
  var XY = [], step = 1000 / 60;                               /* sample x/y every 60th of a second */
  for (var t = 0; t <= T; t += step) XY.push([t, [at(X, t), at(Y, t)]]);
  XY.push([T, [at(X, T), at(Y, T)]]);
  function moveAll(el, yMax) {
    el.style.transition = 'none'; el.style.transformOrigin = origin;
    el.animate(XY.map(function (k) {
      return { offset: k[0] / T, translate: k[1][0] * H + 'px ' + Math.max(k[1][1], yMax) * H + 'px' };
    }), { duration: T, fill: 'forwards' });
    play(el, 'scale', S, function (v) { return String(v); });
  }
  [skin, c].forEach(function (el) {
    moveAll(el, -10);
    play(el, 'rotate', R, function (v) { return v + 'deg'; });
  });
  c.animate([{ opacity: 0 }, { opacity: 1, offset: 270 / T }, { opacity: 1 }], { duration: T, fill: 'forwards' });
  if (glow) glow.style.opacity = '0';
  if (shadow) moveAll(shadow, -0.06);    /* shadow stays on the ground, shrinks as the skin flies back */
  setTimeout(function () {
    [skin, c, shadow].forEach(function (el) { if (el) el.style.visibility = 'hidden'; });
    /* centre of the skin lying on its side, on screen */
    var L = H * at(S, T), lx = at(X, T) * H, ly = at(Y, T) * H;
    var cx = r.left + ox * r.width + lx - L / 2, cy = r.top + oy * r.height + ly - 0.12 * L;
    var k = L / M.mobW, sm = document.createElement('div');
    sm.setAttribute('aria-hidden', 'true');
    sm.style.cssText = 'position:fixed; left:0; top:0; z-index:2000; pointer-events:none; transition:none;' +
      'background-repeat:no-repeat; background-image:url(' + smokeUrl + ');' +
      'width:' + M.w * k + 'px; height:' + M.h * k + 'px; background-size:' + M.cols * M.w * k + 'px auto;' +
      'transform:translate(' + (cx - M.cx * k) + 'px,' + (cy - M.cy * k) + 'px);';
    document.body.appendChild(sm);
    var start = null;
    function step(t) {
      if (start === null) start = t;
      var i = Math.floor((t - start) / 1000 * M.fps);
      if (i >= M.n) { sm.remove(); if (done) done(); return; }
      sm.style.backgroundPosition = -(i % M.cols) * M.w * k + 'px ' + -Math.floor(i / M.cols) * M.h * k + 'px';
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }, T);
}

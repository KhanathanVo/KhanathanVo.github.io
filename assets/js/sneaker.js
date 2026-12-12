/* Sneaker easter egg (loaded after site-layout.js by _layouts/default.html).
   A crouching Minecraft avatar hides behind the feature tree at the bottom of the window; at the
   tree's default width only the front of its head peeks past the tree's edge. Dragging the tree
   narrower than its default width reveals it: it holds still for 1.5 s, sneaks a few steps, stares
   at the camera for 1.5 s, then sneaks away to the left, behind the tree and fully off the page.
   Dragging wider never starts it.
   It comes back to its hiding spot (ready to play again), sliding in from the left edge, when the
   tree sits for 5 s either at its default width or at least 30 px past the sprite's resting edge.
   On the third reveal (counted per tab, reset on reload), and on a 50/50 coin flip for every later
   one, the runner from the project-list click animation runs in from the right instead and punches
   it 1 s into its walk after the stare; the sneaker
   dies like a Minecraft mob in the pose it had at that moment (red, falls back, hop, smoke), the
   runner waits 1 s, then runs on to the left until it is off the page. The runner, death tracks and
   smoke come from window.mcFX (_includes/footer/project-image-interactions.html).
   Sprite sheet: images/sideProjectImages/gamingHistory/minecraftSkin/sneakSprites.png (138 frames
   of 170x199 px, 12 per row, 30 fps), made from a render with the background, name tag and shadow
   removed and the Gaming History ellipse shadow added. dx = how far each frame has moved, in sheet
   px, negative = left. Comments are block comments only (production HTML compression). */
(function () {
  var SNEAK = {
    src: '/images/sideProjectImages/gamingHistory/minecraftSkin/sneakSprites.png',
    w: 170, h: 199, cols: 12, n: 138, fps: 30,
    scale: 0.45,          /* screen px per sheet px */
    headFront: 145,       /* sheet x of the front of the head in frame 0 (its rightmost point) */
    feet: 190,            /* sheet y of the soles */
    peek: 3,              /* screen px of the head showing past the tree at its default width */
    rearmPx: 30,          /* the tree pulled this far past the sprite's edge ... */
    rearmMs: 5000,        /* ... (or left at its default width) this long puts the sprite back */
    hold: 45,             /* frames each pause lasts (1.5 s) */
    stare: 17,            /* frame where it looks at the camera */
    runFoot: [90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,84,76,82,82,82,90,90,90,90,92,92,92,92,92,92,92,92,92,92,92,92,92,92,92,92,92,92,92,92,92,92,92,82,76,84,84,84,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,94,94,94,94,94,94,94,94,94,94,94,94,92,92,92,92,88,88,88,88,84,84,84,78,78,78,78,76,76,76],   /* runner: its ground line in each sheet frame (lowest body pixel within 4 frames, so jumps stay jumps), sheet px from the frame top */
    loopFrom: 87, loopTo: 117, /* walking frames repeated if it is still on the page at the end */
    punchAt: 30,          /* runner reveal: frames into the walk after the stare when the punch lands (1 s) */
    slideMs: 900,         /* respawn: slides in from the left edge, this long */
    dx: [0,-2,-4,-5,-7,-9,-9,-9,-9,-9,-9,-9,-8,-8,-7,-7,-6,-6,-5,-5,-5,-5,-5,-6,-8,-9,-10,-11,-11,-12,-12,-13,-15,-16,-17,-19,-21,-25,-29,-33,-38,-43,-48,-53,-58,-63,-68,-73,-78,-83,-89,-94,-99,-104,-109,-114,-119,-124,-129,-134,-139,-144,-149,-154,-158,-163,-168,-173,-178,-183,-188,-193,-198,-203,-208,-213,-218,-223,-228,-233,-238,-243,-248,-253,-257,-262,-267,-271,-276,-280,-285,-289,-294,-298,-303,-307,-312,-317,-322,-326,-331,-335,-340,-344,-349,-354,-358,-363,-367,-372,-376,-380,-385,-389,-393,-398,-402,-406,-410,-414,-418,-423,-427,-431,-435,-440,-444,-448,-453,-457,-462,-466,-471,-475,-479,-483,-486,-489]
  };

  function start() {
    var tree = document.querySelector('.cad-tree');
    if (!tree || !window.ResizeObserver) { return; }
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
    if (getComputedStyle(tree).position !== 'fixed') { return; }
    /* the tree's default width: its width without a dragged width */
    var root = document.documentElement;
    var defW = function () {
      var keep = root.style.getPropertyValue('--cad-tree-w'), hid = tree.classList.contains('is-hidden');
      root.style.removeProperty('--cad-tree-w'); tree.classList.remove('is-hidden');
      var d = tree.getBoundingClientRect().width;
      if (keep) { root.style.setProperty('--cad-tree-w', keep); }
      if (hid) { tree.classList.add('is-hidden'); }
      return d;
    };
    var def = defW();
    var treeW = function () { return tree.classList.contains('is-hidden') ? 0 : tree.getBoundingClientRect().width; };

    var S = SNEAK, k = S.scale;
    var el = document.createElement('div');
    el.className = 'cad-sneaker';
    el.setAttribute('aria-hidden', 'true');
    var rows = Math.ceil(S.n / S.cols);
    var BASE = 'position:fixed; left:0; bottom:28px; z-index:4; pointer-events:none; transition:none;';
    el.style.cssText = BASE + 'width:' + (S.w * k) + 'px; height:' + (S.h * k) +
      'px; background:url(' + S.src + ') no-repeat; background-size:' + (S.cols * S.w * k) + 'px ' + (rows * S.h * k) + 'px;';
    var left0 = def + S.peek - (S.headFront + 1) * k;
    var curF = 0, curX = 0;
    var show = function (f, x) {
      curF = f; curX = x;
      el.style.backgroundPosition = (-(f % S.cols) * S.w * k) + 'px ' + (-Math.floor(f / S.cols) * S.h * k) + 'px';
      el.style.transform = 'translateX(' + (left0 + x * k) + 'px)';
    };
    show(0, 0);
    document.body.appendChild(el);

    /* the play order: pause, a few steps, stare pause, the rest of the walk */
    var seq = [], i;
    for (i = 0; i < S.hold; i++) { seq.push(0); }
    for (i = 1; i < S.stare; i++) { seq.push(i); }
    for (i = 0; i < S.hold; i++) { seq.push(S.stare); }
    for (i = S.stare + 1; i < S.n; i++) { seq.push(i); }
    var loopLen = S.loopTo - S.loopFrom, loopDx = S.dx[S.loopTo] - S.dx[S.loopFrom];
    /* frame and offset at step j, walking on in a loop after the last frame */
    var at = function (j) {
      if (j < seq.length) { return [seq[j], S.dx[seq[j]]]; }
      var m = j - seq.length + (S.n - 1 - S.loopFrom);
      return [S.loopFrom + (m % loopLen), S.dx[S.loopFrom + (m % loopLen)] + Math.floor(m / loopLen) * loopDx];
    };

    var state = 'hidden', run = 0, timer = null, extras = [], fxImgs = null;
    var plays = 0;
    try { plays = +(sessionStorage.getItem('sneakerPlays') || 0); } catch (e) { plays = 0; }
    var loadFx = function () {
      if (fxImgs || !window.mcFX) { return; }
      fxImgs = { run: new Image(), smoke: new Image() };
      fxImgs.run.src = window.mcFX.SHEETS + 'runPunchSprites.png';
      fxImgs.smoke.src = window.mcFX.SHEETS + 'deathSmoke.png';
    };
    if (plays >= 2) { loadFx(); }
    var clearExtras = function () {
      extras.forEach(function (x) { if (x.cancel) { x.cancel(); } else { x.remove(); } });
      extras = [];
    };
    var hide = function () {              /* back in its hiding spot, ready to play again */
      run++; clearExtras(); state = 'hidden';
      /* slide in from beyond the left edge instead of popping in (one pose, no walk) */
      el.style.transition = 'none'; el.style.display = ''; show(0, -(left0 + S.w * k) / k - 10);
      el.getBoundingClientRect();
      el.style.transition = 'transform ' + S.slideMs + 'ms cubic-bezier(.25,.7,.3,1)';
      show(0, 0);
    };
    var gone = function () { state = 'done'; el.style.display = 'none'; };
    if (treeW() < def - 2) { gone(); }    /* opened narrower than the default: nothing to hide behind */

    var play = function () {
      var me = ++run, t0 = null;
      state = 'playing'; el.style.transition = 'none';
      plays++;
      try { sessionStorage.setItem('sneakerPlays', String(plays)); } catch (e) { /* ignore */ }
      if (plays >= 2) { loadFx(); }
      /* the 3rd reveal is always the runner, every later one is a coin flip */
      var special = (plays === 3 || (plays > 3 && Math.random() < 0.5)) && fxImgs && fxImgs.run.complete && fxImgs.run.naturalWidth &&
        fxImgs.smoke.complete && fxImgs.smoke.naturalWidth;
      var punchJ = S.hold + (S.stare - 1) + S.hold + S.punchAt, runnerJ = -1;
      if (special) { runnerJ = punchJ - Math.round(window.mcFX.RUN.deathAt / 1000 * S.fps); }
      var step = function (now) {
        if (me !== run) { return; }
        if (t0 === null) { t0 = now; }
        var j = Math.floor((now - t0) / 1000 * S.fps);
        if (special && j >= punchJ) { die(me); return; }
        if (special && runnerJ >= 0 && j >= runnerJ) { runnerJ = -1; runner(me, at(punchJ)); }
        var p = at(j);
        show(p[0], p[1]);
        if (left0 + p[1] * k + S.w * k < 0) { gone(); return; }   /* fully off the page */
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    /* ---- third reveal: the runner and the death ---- */
    var cellBox = function (f) {          /* visible pixels of frame f: [x0, y0, x1, y1, legsL, legsR] in sheet px */
      var c = document.createElement('canvas'); c.width = S.w; c.height = S.h;
      var g = c.getContext('2d'); g.drawImage(sheetImg, -(f % S.cols) * S.w, -Math.floor(f / S.cols) * S.h);
      var d = g.getImageData(0, 0, S.w, S.h).data, x0 = S.w, y0 = S.h, x1 = 0, y1 = 0, x, y;
      for (y = 0; y < S.h; y++) { for (x = 0; x < S.w; x++) { if (d[(y * S.w + x) * 4 + 3] > 200) {
        if (x < x0) { x0 = x; } if (x > x1) { x1 = x; } if (y < y0) { y0 = y; } if (y > y1) { y1 = y; } } } }
      var lx0 = x1, lx1 = x0;
      for (y = Math.floor(y1 - (y1 - y0) / 4); y <= y1; y++) { for (x = x0; x <= x1; x++) {
        if (d[(y * S.w + x) * 4 + 3] > 200) { if (x < lx0) { lx0 = x; } if (x > lx1) { lx1 = x; } } } }
      return [x0, y0, x1, y1, lx0, lx1, c];
    };
    var sheetImg = new Image(); sheetImg.src = S.src;

    var runner = function (me, target) {  /* runs in from the right to where the sneaker will be at the punch */
      var FX = window.mcFX, R = FX.RUN, s = R.scale;   /* the same size as in the project-list click animation */
      var box = cellBox(target[0]);
      var cellL = left0 + target[1] * k, cellT = window.innerHeight - 28 - S.h * k;
      /* every runner frame stands with the bottom of its body on the sneaker's soles */
      var cx = cellL + (box[4] + box[5]) / 2 * k, ground = cellT + (box[3] + 1) * k;
      var W = window.innerWidth, f0 = 0;
      if (cx + FX.runFrame(0)[1] * s > W) { while (f0 < R.n - 1 && cx + FX.runFrame(f0 + 1)[1] * s > W) { f0++; } }
      else { while (cx + FX.runFrame(f0)[1] * s <= W && f0 > -2000) { f0--; } }
      var r = document.createElement('div');
      r.setAttribute('aria-hidden', 'true');
      r.style.cssText = 'position:fixed; left:0; top:0; z-index:4; pointer-events:none; transition:none;' +
        'background-repeat:no-repeat; width:' + R.w * s + 'px; height:' + R.h * s + 'px;' +
        'background-image:url(' + fxImgs.run.src + '); background-size:' + R.cols * R.w * s + 'px auto;';
      document.body.appendChild(r); extras.push(r);
      var put = function (i, x) {
        r.style.backgroundPosition = -(i % R.cols) * R.w * s + 'px ' + -Math.floor(i / R.cols) * R.h * s + 'px';
        r.style.transform = 'translate(' + x + 'px,' + (ground - S.runFoot[i] * s) + 'px)';
      };
      /* after the punch: wait 1 s, then run on to the left at the speed it came in */
      var v = (FX.runFrame(f0)[1] - FX.RUN_DX[R.runEnd]) * s / R.runMs;   /* px per ms */
      var strideMs = (FX.RUN_DX[R.loopStart] - FX.RUN_DX[R.loopStart + R.loopLen]) * s / v;
      var t0 = null;
      var step = function (now) {
        if (me !== run) { return; }
        if (t0 === null) { t0 = now; }
        var e = now - t0, fr;
        if (e < R.runMs) { fr = FX.runFrame(f0 + Math.floor(e / R.runMs * (R.runEnd - f0))); put(fr[0], cx + fr[1] * s); }
        else if (e < R.totalMs + 1000) {
          var vv = Math.min(R.n - 1, R.runEnd + Math.floor((e - R.runMs) / (R.totalMs - R.runMs) * (R.n - 1 - R.runEnd)));
          put(vv, cx + FX.RUN_DX[vv] * s);
        } else {
          var e2 = e - R.totalMs - 1000;
          var f = R.loopStart + Math.floor(e2 / strideMs * R.loopLen) % R.loopLen;
          var x = cx - v * e2 + FX.RUN_DX[R.runEnd] * s;
          put(f, x);
          if (x + R.w * s < 0) { r.remove(); return; }
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    var die = function (me) {             /* Minecraft mob death in the current pose (see mcDeath) */
      var FX = window.mcFX, D = FX.DEATH, sp = D.speed, T = D.T / sp, M = FX.SMOKE;
      var tr = function (list, t) { return FX.trackAt(list, t * sp); };
      var box = cellBox(curF), base = box[6];
      var red = document.createElement('canvas'); red.width = S.w; red.height = S.h;
      var g = red.getContext('2d'); g.drawImage(base, 0, 0);
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,0,0,0.35)'; g.fillRect(0, 0, S.w, S.h);
      var cellL = left0 + curX * k;
      var H = (box[3] - box[1]) * k, big = Math.max(H, (box[2] - box[0]) * k);
      var ox = (box[0] + box[2]) / 2 / S.w, oy = box[3] / S.h, origin = ox * 100 + '% ' + oy * 100 + '%';
      el.style.display = 'none';
      var ts = [], t;
      for (t = 0; t < T; t += 1000 / 60) { ts.push(t); }
      ts.push(T);
      [base, red].forEach(function (c, n) {
        c.setAttribute('aria-hidden', 'true');
        c.style.cssText = BASE + 'width:' + S.w * k + 'px; height:' + S.h * k + 'px; transform-origin:' + origin + ';' +
          'translate:' + cellL + 'px 0;' + (n ? 'opacity:0;' : '');
        document.body.insertBefore(c, el.nextSibling); extras.push(c);   /* under the runner */
        extras.push(c.animate(ts.map(function (t) {
          return { offset: t / T, translate: (cellL + tr(D.X, t) * H) + 'px ' + Math.max(tr(D.Y, t), -10) * H + 'px', scale: String(tr(D.S, t)),
                   transform: 'perspective(' + 3 * H + 'px) rotateZ(' + tr(D.LEAN, t) + 'deg) rotateX(' + tr(D.BACK, t) + 'deg)' };
        }), { duration: T, fill: 'forwards' }));
      });
      extras.push(red.animate([{ opacity: 0 }, { opacity: 1, offset: 270 / D.T }, { opacity: 1 }], { duration: T, fill: 'forwards' }));
      setTimeout(function () {
        if (me !== run) { return; }
        base.style.visibility = red.style.visibility = 'hidden';
        var L = H * tr(D.S, T), lean = tr(D.LEAN, T) * Math.PI / 180, up = L * Math.cos(tr(D.BACK, T) * Math.PI / 180) / 2;
        var footX = cellL + ox * S.w * k, footY = window.innerHeight - 28 - S.h * k + oy * S.h * k;
        var cx = footX + tr(D.X, T) * H + up * Math.sin(lean), cy = footY + tr(D.Y, T) * H - up * Math.cos(lean);
        var q = big * tr(D.S, T) / M.mobW;
        var sm = document.createElement('div');
        sm.setAttribute('aria-hidden', 'true');
        sm.style.cssText = 'position:fixed; left:0; top:0; z-index:4; pointer-events:none; transition:none; background-repeat:no-repeat;' +
          'background-image:url(' + fxImgs.smoke.src + '); width:' + M.w * q + 'px; height:' + M.h * q + 'px; background-size:' + M.cols * M.w * q + 'px auto;' +
          'transform:translate(' + (cx - M.cx * q) + 'px,' + (cy - M.cy * q) + 'px);';
        document.body.insertBefore(sm, document.body.firstChild); extras.push(sm);   /* under the runner */
        var s0 = null;
        var puff = function (now) {
          if (me !== run) { return; }
          if (s0 === null) { s0 = now; }
          var i = Math.floor((now - s0) / 1000 * M.fps * sp);
          if (i >= M.n) { sm.remove(); state = 'done'; return; }
          sm.style.backgroundPosition = -(i % M.cols) * M.w * q + 'px ' + -Math.floor(i / M.cols) * M.h * q + 'px';
          requestAnimationFrame(puff);
        };
        requestAnimationFrame(puff);
      }, T);
    };

    var edge = def + S.peek;              /* the sprite's right edge at rest */
    var ro = new ResizeObserver(function () {
      var w = treeW();
      if (state === 'hidden' && w < def - 2) { play(); }
      var rest = w >= edge + S.rearmPx || Math.abs(w - def) <= 1;
      if (state !== 'hidden' && rest) {
        if (!timer) {
          timer = setTimeout(function () {
            timer = null;
            var w2 = treeW();
            if (state !== 'hidden' && (w2 >= edge + S.rearmPx || Math.abs(w2 - def) <= 1)) { hide(); }
          }, S.rearmMs);
        }
      } else if (timer) { clearTimeout(timer); timer = null; }
    });
    ro.observe(tree);
  }

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', start); }
  else { start(); }
})();

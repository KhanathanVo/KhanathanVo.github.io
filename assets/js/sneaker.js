/* Sneaker easter egg (loaded after site-layout.js by _layouts/default.html).
   A crouching Minecraft avatar hides behind the feature tree at the bottom of the window; at the
   tree's default width only the front of its head peeks past the tree's edge. The first time per
   page load the tree is dragged narrower than its default width, the avatar is revealed: it holds
   still for 1.5 s, sneaks a few steps, stares at the camera for 1.5 s, then sneaks away to the left,
   back behind the tree and off the page. Dragging wider never starts it.
   Sprite sheet: images/sideProjectImages/gamingHistory/minecraftSkin/sneakSprites.png (138 frames
   of 170x199 px, 12 per row, 30 fps; dx = how far each frame has moved, in sheet px, negative = left), made from a render with the background, name tag
   and shadow removed and the Gaming History ellipse shadow added. Numbers in SNEAK come from it.
   Comments are block comments only (production HTML compression). */
(function () {
  var SNEAK = {
    src: '/images/sideProjectImages/gamingHistory/minecraftSkin/sneakSprites.png',
    w: 170, h: 199, cols: 12, n: 138, fps: 30,
    scale: 0.75,          /* screen px per sheet px */
    headFront: 145,       /* sheet x of the front of the head in frame 0 (its rightmost point) */
    peek: 4,              /* screen px of the head showing past the tree at its default width */
    hold: 45,             /* frames each pause lasts (1.5 s) */
    stare: 17,            /* frame where it looks at the camera */
    dx: [0,-2,-4,-5,-7,-9,-9,-9,-9,-9,-9,-9,-8,-8,-7,-7,-6,-6,-5,-5,-5,-5,-5,-6,-8,-9,-10,-11,-11,-12,-12,-13,-15,-16,-17,-19,-21,-25,-29,-33,-38,-43,-48,-53,-58,-63,-68,-73,-78,-83,-89,-94,-99,-104,-109,-114,-119,-124,-129,-134,-139,-144,-149,-154,-158,-163,-168,-173,-178,-183,-188,-193,-198,-203,-208,-213,-218,-223,-228,-233,-238,-243,-248,-253,-257,-262,-267,-271,-276,-280,-285,-289,-294,-298,-303,-307,-312,-317,-322,-326,-331,-335,-340,-344,-349,-354,-358,-363,-367,-372,-376,-380,-385,-389,-393,-398,-402,-406,-410,-414,-418,-423,-427,-431,-435,-440,-444,-448,-453,-457,-462,-466,-471,-475,-479,-483,-486,-489]
  };

  function start() {
    var tree = document.querySelector('.cad-tree');
    if (!tree || !window.ResizeObserver) { return; }
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
    if (getComputedStyle(tree).position !== 'fixed' || tree.classList.contains('is-hidden')) { return; }
    /* the tree's default width: its width without the saved width from the drag tab */
    var root = document.documentElement;
    var saved = root.style.getPropertyValue('--cad-tree-w');
    root.style.removeProperty('--cad-tree-w');
    var def = tree.getBoundingClientRect().width;
    if (saved) { root.style.setProperty('--cad-tree-w', saved); }
    if (tree.getBoundingClientRect().width < def - 1) { return; } /* already narrower: nothing to hide behind */

    var S = SNEAK, k = S.scale;
    var el = document.createElement('div');
    el.className = 'cad-sneaker';
    el.setAttribute('aria-hidden', 'true');
    var rows = Math.ceil(S.n / S.cols);
    el.style.cssText = 'position:fixed; bottom:28px; z-index:4; pointer-events:none; width:' + (S.w * k) + 'px; height:' + (S.h * k) +
      'px; background:url(' + S.src + ') no-repeat; background-size:' + (S.cols * S.w * k) + 'px ' + (rows * S.h * k) + 'px;';
    var left0 = def + S.peek - (S.headFront + 1) * k;
    var show = function (f, x) {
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

    var played = false;
    var play = function () {
      var t0 = null;
      var step = function (now) {
        if (t0 === null) { t0 = now; }
        var j = Math.floor((now - t0) / 1000 * S.fps);
        if (j >= seq.length) { el.remove(); return; }   /* by the last frame it is off the page */
        show(seq[j], S.dx[seq[j]]);
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    var ro = new ResizeObserver(function () {
      if (played) { return; }
      var w = tree.getBoundingClientRect().width;
      if (w < def - 2) { played = true; ro.disconnect(); play(); }
    });
    ro.observe(tree);
  }

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', start); }
  else { start(); }
})();

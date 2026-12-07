// Opens linked images in an overlay with a close button.
// Applies to any link inside page content that wraps an image and points to an image file.
(function () {
  var IMG = /\.(png|jpe?g|gif|svg|webp)(\?.*)?$/i;
  var overlay, big, lastFocus;

  function build() {
    overlay = document.createElement("div");
    overlay.className = "lightbox";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Enlarged image");
    overlay.innerHTML =
      '<button type="button" class="lightbox__close" aria-label="Close enlarged image">&times;</button>' +
      '<img class="lightbox__img" alt="">';
    big = overlay.querySelector(".lightbox__img");
    overlay.addEventListener("click", function (e) {
      if (e.target !== big) close();
    });
    document.body.appendChild(overlay);
  }

  function open(href, alt) {
    if (!overlay) build();
    lastFocus = document.activeElement;
    big.src = href;
    big.alt = alt || "";
    overlay.classList.add("is-open");
    document.body.classList.add("lightbox-open");
    overlay.querySelector(".lightbox__close").focus();
  }

  function close() {
    overlay.classList.remove("is-open");
    document.body.classList.remove("lightbox-open");
    big.removeAttribute("src");
    if (lastFocus) lastFocus.focus();
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && overlay && overlay.classList.contains("is-open")) close();
  });

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest(".page__content a");
    if (!a || !a.querySelector("img") || !IMG.test(a.getAttribute("href") || "")) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    open(a.href, a.querySelector("img").alt);
  });
})();

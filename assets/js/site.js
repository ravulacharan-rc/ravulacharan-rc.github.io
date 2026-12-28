/* Don't Worry: everything also works without this file. */
(function () {
  "use strict";
  var root = document.documentElement, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.add("js");
  function all(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }

  // ---- menu
  var burger = document.querySelector(".burger"), nav = document.querySelector(".nav");
  function menu(open) { nav.classList.toggle("open", open); burger.setAttribute("aria-expanded", open); }
  if (burger) {
    burger.addEventListener("click", function () { menu(!nav.classList.contains("open")); });
    document.addEventListener("click", function (e) { if (!nav.contains(e.target) && !burger.contains(e.target)) menu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open") && !(drop && drop.open)) { menu(false); burger.focus(); } });
  }
  var drop = document.querySelector(".nav details");
  if (drop) {
    document.addEventListener("click", function (e) { if (!drop.contains(e.target)) drop.open = false; });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && drop.open) { drop.open = false; drop.querySelector("summary").focus(); } });
  }

  // ---- the first picture comes back, block by block: grey, then its colour, then a coarse picture, then all of it
  var canvas = document.querySelector(".hero canvas"), img = document.querySelector(".hero .scene img");
  function heal(first) {
    var box = canvas.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(box.width * dpr), H = Math.round(box.height * dpr);
    var size = Math.round(Math.max(38, Math.min(64, box.width / 24)) * dpr), nx = Math.ceil(W / size), ny = Math.ceil(H / size);
    canvas.width = W; canvas.height = H;
    var c = canvas.getContext("2d"), k = Math.max(W / img.naturalWidth, H / img.naturalHeight), iw = W / k, ih = H / k;
    var sx = (img.naturalWidth - iw) * 0.5, sy = (img.naturalHeight - ih) * 0.7;
    function small(n) {                                        // the picture with n points in every block
      var s = document.createElement("canvas");
      s.width = nx * n; s.height = ny * n;
      var x = s.getContext("2d");
      x.imageSmoothingQuality = "high";
      x.drawImage(img, sx, sy, iw * nx * size / W, ih * ny * size / H, 0, 0, s.width, s.height);
      return s;
    }
    var one = small(1), four = small(6), blocks = [], seed = first ? 5 : Math.random() * 1e6 | 0;
    function rnd() { seed = (seed * 16807 + 11) % 2147483647; return seed / 2147483647; }
    for (var y = 0; y < ny; y++) {                             // damage lies in runs, as on a real drive
      var x = 0;
      while (x < nx) {
        var lost = rnd() < 0.62, run = 1 + (rnd() * (lost ? 9 : 4) | 0);
        for (; run-- && x < nx; x++) if (lost) blocks.push({ x: x, y: y, at: 350 + (y / ny * 0.62 + x / nx * 0.12 + rnd() * 0.42) * 2300, state: -1, tone: rnd() });
      }
    }
    c.imageSmoothingEnabled = false;
    var begin = performance.now(), wait = first ? 450 : 250;
    (function step(now) {
      var t = now - begin - wait, left = 0;
      for (var i = 0; i < blocks.length; i++) {
        var b = blocks[i], want = t < b.at ? 0 : t < b.at + 170 ? 1 : t < b.at + 390 ? 2 : 3;
        if (want !== 3) left++;
        if (want === b.state) continue;
        b.state = want;
        var px = b.x * size, py = b.y * size;
        c.clearRect(px, py, size, size);
        if (want === 0) { c.fillStyle = "hsl(212 19% " + (37 + b.tone * 5) + "%)"; c.fillRect(px, py, size, size); }
        else if (want === 1) c.drawImage(one, b.x, b.y, 1, 1, px, py, size, size);
        else if (want === 2) c.drawImage(four, b.x * 6, b.y * 6, 6, 6, px, py, size, size);
      }
      if (left) requestAnimationFrame(step);
    })(begin);
  }
  if (canvas && img && !calm) {
    var start = function () { heal(true); };
    if (img.complete && img.naturalWidth) start(); else img.addEventListener("load", start, { once: true });
    var again = document.querySelector(".again");
    if (again) { again.hidden = false; again.addEventListener("click", function () { heal(false); }); }
  }

  // ---- how it goes: the window shows the step that is being read
  var walk = document.querySelector(".walk");
  if (walk && "IntersectionObserver" in window) {
    var items = all("li", walk), layers = all(".layer", walk);
    var show = function (n) { items.forEach(function (x, i) { x.classList.toggle("now", i === n); }); layers.forEach(function (x, i) { x.classList.toggle("on", i === n); }); };
    show(0);
    var watch = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) show(items.indexOf(e.target)); }); }, { rootMargin: "-48% 0px -48% 0px" });
    items.forEach(function (x) { watch.observe(x); });
  }

  // ---- before and after
  all(".compare").forEach(function (box) {
    var bar = box.querySelector("input");
    var set = function () { box.style.setProperty("--at", bar.value + "%"); };
    bar.addEventListener("input", set);
    set();
  });

  // ---- languages
  all(".tongue button").forEach(function (b, _, list) {
    b.addEventListener("click", function () {
      list.forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      var pic = document.getElementById("tongue"), src = pic.querySelector(".window > img");
      src.srcset = b.dataset.set;
      src.alt = b.dataset.alt;
    });
  });

  // ---- where am I on a long page?
  var links = all(".page aside a");
  if (links.length && "IntersectionObserver" in window) {
    var heads = links.map(function (a) { return document.getElementById(a.hash.slice(1)); });
    var mark = function () {
      var n = 0;
      heads.forEach(function (h, i) { if (h && h.getBoundingClientRect().top < 150) n = i; });
      links.forEach(function (a, i) { a.classList.toggle("now", i === n); });
    };
    addEventListener("scroll", mark, { passive: true });
    mark();
  }
})();

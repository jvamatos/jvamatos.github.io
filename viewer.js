// Opens a photo in a viewer. Click its right side for the next one, its left
// side for the one before; or use the arrows, swipe, or pick from the strip.
(function () {
  var links = [].slice.call(document.querySelectorAll('.photos a'));
  var main = document.querySelector('main');
  var box = document.createElement('div');
  if (!links.length) return;

  box.className = 'viewer';
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Photo viewer');
  box.innerHTML =
    '<p class="viewer-top"><span aria-live="polite"></span><button type="button" data-do="close">Close</button></p>' +
    '<div class="viewer-stage">' +
    '<button type="button" data-do="prev" aria-label="Previous photo">←</button>' +
    '<img alt="">' +
    '<button type="button" data-do="next" aria-label="Next photo">→</button></div>' +
    '<div class="viewer-strip"></div>';
  document.body.appendChild(box);

  var label = box.querySelector('span');
  var stage = box.querySelector('.viewer-stage');
  var big = stage.querySelector('img');
  var strip = box.querySelector('.viewer-strip');
  var now = -1, place = null;

  function sectionOf(i) { return links[i].closest('.photos'); }

  function fillStrip(section) {
    place = section;
    strip.textContent = '';
    links.forEach(function (link, i) {
      if (sectionOf(i) !== section) return;
      var small = link.querySelector('img');
      var pick = document.createElement('button');
      var img = document.createElement('img');
      pick.type = 'button';
      pick.dataset.i = i;
      img.loading = 'lazy';
      img.width = small.getAttribute('width');
      img.height = small.getAttribute('height');
      img.alt = small.alt;
      img.src = small.src;
      pick.appendChild(img);
      strip.appendChild(pick);
    });
  }

  // The photo that comes n after this one, going round inside the same place.
  function from(i, n) {
    var same = links.filter(function (link, k) { return sectionOf(k) === sectionOf(i); });
    return links.indexOf(same[(same.indexOf(links[i]) + n + same.length) % same.length]);
  }

  function show(i) {
    now = i;
    var link = links[now], small = link.querySelector('img'), wanted = now;
    var section = sectionOf(now);
    if (section !== place) fillStrip(section);

    // The small photo is already loaded, so show it until the big one arrives.
    big.src = small.currentSrc || small.src;
    big.alt = small.alt;
    var full = new Image();
    full.onload = function () { if (now === wanted) big.src = full.src; };
    full.src = link.href;
    [1, -1].forEach(function (n) {
      new Image().src = links[from(now, n)].href;
    });

    var picks = [].slice.call(strip.children), at = 0;
    picks.forEach(function (p, n) {
      var on = +p.dataset.i === now;
      if (on) { at = n; p.setAttribute('aria-current', 'true'); } else p.removeAttribute('aria-current');
    });
    var p = picks[at];
    strip.scrollLeft = p.offsetLeft - (strip.clientWidth - p.offsetWidth) / 2;

    var caption = link.parentNode.querySelector('figcaption');
    var name = caption ? caption.textContent : section.previousElementSibling.textContent;
    label.textContent = name + ' · ' + (at + 1) + ' of ' + picks.length;
  }

  function open(i) {
    box.hidden = false;
    main.inert = true;
    document.documentElement.style.overflow = 'hidden';
    show(i);
    stage.querySelector('[data-do=next]').focus({ preventScroll: true });
    // Lets the phone's back button close the viewer instead of leaving the page.
    history.pushState({ viewer: true }, '');
  }

  function close() { history.back(); }

  window.addEventListener('popstate', function () {
    if (box.hidden) return;
    box.hidden = true;
    main.inert = false;
    document.documentElement.style.overflow = '';
    // The photo may be one of those behind "See all".
    var more = links[now].closest('details');
    if (more) more.open = true;
    links[now].scrollIntoView({ block: 'center' });
    links[now].focus({ preventScroll: true });
  });

  links.forEach(function (link, i) {
    link.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      open(i);
    });
  });

  box.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) {
      if (e.target === big) {
        var r = big.getBoundingClientRect();
        show(from(now, e.clientX < r.left + r.width / 2 ? -1 : 1));
      }
      return;
    }
    if (b.dataset.i) show(+b.dataset.i);
    else if (b.dataset.do === 'close') close();
    else show(from(now, b.dataset.do === 'next' ? 1 : -1));
  });

  document.addEventListener('keydown', function (e) {
    if (box.hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') { e.preventDefault(); show(from(now, 1)); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(from(now, -1)); }
  });

  var startX = null, startY = 0;
  stage.addEventListener('touchstart', function (e) {
    var zoomed = window.visualViewport && window.visualViewport.scale > 1.05;
    startX = e.touches.length === 1 && !zoomed ? e.touches[0].clientX : null;
    startY = e.touches[0].clientY;
  }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX, dy = e.changedTouches[0].clientY - startY;
    startX = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(from(now, dx < 0 ? 1 : -1));
  }, { passive: true });
})();

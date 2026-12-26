// The photos page: a list of places with one photo next to it, and one place at a time.
// Without this script, the list links to all the photos further down.
(function () {
  var index = document.querySelector('.index');
  var names = Array.from(index.querySelectorAll('a'));
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var byScroll = matchMedia('(hover: none), (max-width: 47.99rem)');
  var now = -1, timer = 0, listAt = 0;

  function id(i) { return names[i].hash.slice(1); }
  function heading(i) { return document.getElementById(id(i)); }

  // Up to four photos of each place, the wide ones if there are any.
  var photos = names.map(function (name, i) {
    var all = heading(i).nextElementSibling;
    var wide = all.querySelectorAll('.wide img');
    return Array.from(wide.length ? wide : all.querySelectorAll('img')).slice(0, 4).map(function (img) { return img.getAttribute('src'); });
  });

  var frame = document.createElement('a');
  frame.className = 'index-photo';
  frame.tabIndex = -1;
  frame.setAttribute('aria-hidden', 'true');
  index.insertBefore(frame, index.firstChild);

  function put(i, n) {
    clearTimeout(timer);
    var img = new Image();
    img.alt = '';
    img.src = photos[i][n % photos[i].length];
    img.decode().catch(function () {}).then(function () {
      if (i !== now) { return; }
      var old = Array.from(frame.children);
      frame.appendChild(img);
      setTimeout(function () { old.forEach(function (o) { o.remove(); }); }, 350);
      // Goes round once and stops at the first photo.
      if (!calm && n < photos[i].length) { timer = setTimeout(put, 1700, i, n + 1); }
    });
  }

  function light(i) {
    if (i === now) { return; }
    if (now >= 0) { names[now].classList.remove('on'); }
    now = i;
    names[i].classList.add('on');
    frame.href = names[i].hash;
    put(i, 0);
  }

  // Without a mouse, scrolling goes through the names, from the first to the last.
  function follow() {
    if (!byScroll.matches || document.body.classList.contains('in-place')) { return; }
    var top = innerWidth < 768 ? Math.max(0, frame.getBoundingClientRect().bottom) : 0;
    var end = document.documentElement.scrollHeight - innerHeight;
    var line = top + (innerHeight - top) * (end > 0 ? Math.min(1, scrollY / end) : 0), best = 0, far = Infinity;
    names.forEach(function (name, i) {
      var r = name.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - line);
      if (d < far) { far = d; best = i; }
    });
    light(best);
  }

  names.forEach(function (name, i) {
    name.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { light(i); } });
    name.addEventListener('focus', function () { light(i); });
  });
  addEventListener('scroll', follow, { passive: true });
  addEventListener('resize', follow);

  // The way out of a place: back to the list, or on to the next one.
  var ways = document.createElement('p');
  ways.className = 'ways';
  ways.innerHTML = '<a href="#places">← All places</a> <a></a>';
  var back = document.createElement('p');
  back.className = 'back';
  back.innerHTML = '<a href="#places">← All places</a>';

  function go() {
    var i = names.findIndex(function (name) { return name.hash === location.hash; });
    var was = document.body.classList.contains('in-place');
    document.querySelectorAll('.here').forEach(function (x) { x.classList.remove('here'); });
    document.body.classList.toggle('in-place', i >= 0);
    if (i < 0) {
      if (was) { scrollTo(0, listAt); follow(); }
      return;
    }
    clearTimeout(timer);
    var title = heading(i), all = title.nextElementSibling, next = (i + 1) % names.length;
    title.classList.add('here');
    all.classList.add('here');
    all.querySelectorAll('details').forEach(function (d) { d.open = true; });
    title.before(back);
    all.after(ways);
    ways.lastChild.href = names[next].hash;
    ways.lastChild.textContent = names[next].textContent + ' →';
    light(i);
    scrollTo(0, 0);
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }

  index.addEventListener('click', function () { listAt = scrollY; });
  history.scrollRestoration = 'manual';
  addEventListener('hashchange', go);
  go();
  if (now < 0) { light(0); }
  follow();
})();

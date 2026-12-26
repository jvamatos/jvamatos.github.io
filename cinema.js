// Plays each film review as subtitles on a frame of the film.
// Without this script, the contact sheet links to the reviews on Letterboxd.
(function () {
  var cells = [].slice.call(document.querySelectorAll('.contact a'));
  var room = document.querySelector('.cinema'), filters = document.querySelector('.filters');
  var screen = room.querySelector('.screen'), sub = room.querySelector('.subtitle'), card = room.querySelector('.titlecard');
  var play = room.querySelector('[data-do=play]'), script = room.querySelector('.script');
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var now = 0, lines = [], at = 0, frames = [], timer = 0, playing = !calm, visible = true, shuffling = 0;

  // Cuts a review into subtitles of up to two lines, at sentences and commas when it can.
  function cut(text) {
    var out = [], max = 84;
    text.split('//').forEach(function (part) {
      var line = '';
      (part.match(/[^.!?…]+[.!?…]*[”’")]*\s*/g) || [part]).forEach(function (sentence) {
        if ((line + sentence).trim().length <= max) { line += sentence; return; }
        if (line.trim()) out.push(line.trim());
        line = sentence;
        while (line.trim().length > max) {
          var bit = line.slice(0, max + 1), stop = Math.max(bit.lastIndexOf(', '), bit.lastIndexOf(': ')) + 1;
          if (stop < 30) stop = bit.lastIndexOf(' ');
          out.push(line.slice(0, stop).trim());
          line = line.slice(stop);
        }
      });
      if (line.trim()) out.push(line.trim());
    });
    return out;
  }

  function setFrame(src) {
    var old = screen.querySelector('.frame');
    if (src && old.getAttribute('src') === src) return;
    // A fresh element, so that the fade starts again.
    var img = document.createElement('img');
    img.className = 'frame';
    img.alt = '';
    if (src) img.src = src;
    screen.replaceChild(img, old);
  }

  function line(i) {
    at = i;
    sub.textContent = lines[at];
    if (frames.length) setFrame(frames[Math.floor(at / 2) % frames.length]);
    wait();
  }

  function wait() {
    clearTimeout(timer);
    if (!playing || !visible) return;
    timer = setTimeout(forward, 1300 + lines[at].length * 55 + (at === lines.length - 1 ? 1200 : 0));
  }

  function forward() { if (at < lines.length - 1) line(at + 1); else step(1); }

  function show(i) {
    cells[now].removeAttribute('aria-current');
    now = i;
    var cell = cells[now], d = cell.dataset, name = cell.querySelector('span').textContent, f = (d.frames || '').split(':');
    cell.setAttribute('aria-current', 'true');
    frames = [];
    for (var n = 1; n <= +f[1]; n++) { frames.push('films/' + f[0] + '-' + n + '.jpg'); new Image().src = frames[n - 1]; }
    card.textContent = frames.length ? '' : name;
    if (!frames.length) setFrame('');
    room.querySelector('.now b').textContent = name;
    room.querySelector('.year').textContent = d.year;
    room.querySelector('.given').textContent = d.stars;
    script.textContent = '';
    // Most films have stars and no review. Those show only the stars.
    var review = d.review || d.stars;
    room.querySelector('details').style.visibility = d.review ? '' : 'hidden';
    review.split('//').forEach(function (part) {
      var p = document.createElement('p');
      p.textContent = part;
      script.appendChild(p);
    });
    lines = cut(review);
    line(0);
  }

  function shown() { return cells.filter(function (c) { return !c.parentNode.hidden; }); }

  function step(by) {
    var list = shown(), i = list.indexOf(cells[now]);
    show(cells.indexOf(i < 0 ? list[0] : list[(i + by + list.length) % list.length]));
  }

  function setPlaying(on) {
    playing = on;
    play.textContent = on ? 'Pause' : 'Play';
    wait();
  }

  function toScreen() {
    var r = screen.getBoundingClientRect();
    if (r.top < 0 || r.bottom > innerHeight) screen.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
  }

  // The light jumps around the contact sheet and stops on one film.
  function lucky() {
    if (shuffling) return;
    var list = shown().filter(function (c) { return c !== cells[now]; }), left = calm ? 1 : 9, lit = null;
    if (!list.length) return;
    clearTimeout(timer);
    (function hop() {
      if (lit) lit.classList.remove('lit');
      lit = list[Math.floor(Math.random() * list.length)];
      if (--left) { lit.classList.add('lit'); shuffling = setTimeout(hop, 90 + (9 - left) * 14); return; }
      shuffling = 0;
      show(cells.indexOf(lit));
      toScreen();
    })();
  }

  cells.forEach(function (cell, i) {
    cell.title = cell.querySelector('span').textContent + (cell.dataset.stars ? ' ' + cell.dataset.stars : '');
    cell.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      show(i);
      toScreen();
    });
  });

  screen.addEventListener('click', forward);
  room.querySelector('.controls').addEventListener('click', function (e) {
    var what = e.target.dataset.do;
    if (what === 'prev') step(-1);
    if (what === 'next') step(1);
    if (what === 'play') setPlaying(!playing);
    if (what === 'lucky') lucky();
  });
  filters.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    [].forEach.call(filters.children, function (x) { x.setAttribute('aria-pressed', x === b); });
    cells.forEach(function (c) { c.parentNode.hidden = +c.dataset.value < +b.dataset.min || +c.dataset.value > +b.dataset.max; });
  });
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });
  // Stops while nobody is looking at the screen.
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; wait(); }, { threshold: 0.3 }).observe(screen);
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) clearTimeout(timer); else wait(); });

  room.hidden = false;
  filters.hidden = false;
  play.textContent = playing ? 'Pause' : 'Play';
  show(0);
})();

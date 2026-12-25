// Clicking a film title opens its review at the bottom of the screen.
// Without this script, the titles are plain links to Letterboxd.
(function () {
  var links = [].slice.call(document.querySelectorAll('.wall a'));
  var lucky = document.querySelector('.surprise');
  var box = document.createElement('section'), now = -1;
  box.className = 'review';
  box.hidden = true;
  box.setAttribute('aria-label', 'Review');
  box.innerHTML =
    '<div><div aria-live="polite"><p class="review-title"><b></b> <i></i> <span></span></p><div class="review-text"></div></div>' +
    '<nav><button type="button" data-do="prev">← Previous</button><button type="button" data-do="next">Next →</button>' +
    '<button type="button" data-do="lucky">Surprise me</button><a>On Letterboxd</a>' +
    '<button type="button" data-do="close">Close</button></nav></div>';
  document.body.appendChild(box);
  var text = box.querySelector('.review-text');

  function show(i, scroll) {
    if (now >= 0) links[now].removeAttribute('aria-current');
    now = (i + links.length) % links.length;
    var link = links[now], d = link.dataset;
    link.setAttribute('aria-current', 'true');
    link.classList.add('read');
    box.querySelector('b').textContent = link.textContent;
    box.querySelector('i').textContent = d.year;
    box.querySelector('span').textContent = d.stars;
    box.querySelector('a').href = link.href;
    text.textContent = '';
    d.review.split('//').forEach(function (part) {
      var p = document.createElement('p');
      p.textContent = part;
      text.appendChild(p);
    });
    text.classList.toggle('long', d.review.length > 320);
    box.hidden = false;
    box.scrollTop = 0;
    document.body.style.paddingBottom = box.offsetHeight + 'px';
    var r = link.getBoundingClientRect(), free = innerHeight - box.offsetHeight;
    if (scroll || r.bottom > free || r.top < 0) scrollBy(0, r.top + r.height / 2 - free / 2);
    if (d.pics && window.popFilm) window.popFilm(d.pics);
  }

  function pick() {
    var fresh = links.map(function (l, i) { return i; }).filter(function (i) { return i !== now && !links[i].classList.contains('read'); });
    if (!fresh.length) fresh = links.map(function (l, i) { return i; });
    show(fresh[Math.floor(Math.random() * fresh.length)], true);
  }

  function close() {
    box.hidden = true;
    document.body.style.paddingBottom = '';
    links[now].removeAttribute('aria-current');
    links[now].focus({ preventScroll: true });
  }

  links.forEach(function (link, i) {
    link.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      show(i);
    });
  });
  box.addEventListener('click', function (e) {
    var what = e.target.dataset.do;
    if (what === 'prev') show(now - 1);
    if (what === 'next') show(now + 1);
    if (what === 'lucky') pick();
    if (what === 'close') close();
  });
  document.addEventListener('keydown', function (e) {
    if (box.hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') show(now + 1);
    if (e.key === 'ArrowLeft') show(now - 1);
  });
  lucky.hidden = false;
  lucky.addEventListener('click', pick);
})();

// Pass over a name to see what the place is, with photos that come and go. On a phone, tap it.
document.querySelectorAll('.places a[data-place]').forEach(function (name) {
  var place = name.closest('.place');
  var list = place.parentNode;
  var photos = Array.from(place.querySelectorAll('.sides img, .sides video'));
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var wait, turn, pointer = '';

  // One of the photos can be a short silent video: it plays from the start on its turn.
  function film(p) {
    if (!p.play || calm.matches) { return; }
    p.currentTime = 0;
    p.play().catch(function () {});
  }

  // Each photo stays while the next one arrives on the other side.
  function next(t) {
    var n = photos.length, now = photos[t % n], before = t ? photos[(t - 1) % n] : null;
    now.classList.toggle('left', t % 2 === 0);
    now.classList.toggle('right', t % 2 === 1);
    now.offsetWidth; // take the new side before it fades in
    photos.forEach(function (p) { p.classList.toggle('show', p === now || p === before); });
    film(now);
    var after = photos[(t + 1) % n];
    if (after.play && !calm.matches) { after.preload = 'auto'; }
    if (t + 1 < n || (n > 2 && !calm.matches)) {
      if (calm.matches && t) { return; }
      // A video stays until it has played to the end.
      var stay = now.duration && !calm.matches ? Math.max(1500, now.duration * 1000 - 1500) : t ? 1500 : 700;
      turn = setTimeout(next, stay, t + 1);
    }
  }

  function set(open) {
    if (open === place.classList.contains('on')) { return; }
    clearTimeout(turn);
    if (open && photos.length) { photos.forEach(function (p) { if (!p.play) { p.loading = 'eager'; } }); next(0); }
    else { photos.forEach(function (p) { p.classList.remove('show'); if (p.play) { p.pause(); } }); }
    place.classList.toggle('on', open);
    list.classList.toggle('open', !!list.querySelector('.on'));
  }

  name.addEventListener('pointerenter', function (e) {
    if (e.pointerType === 'mouse') { clearTimeout(wait); wait = setTimeout(set, 100, true); }
  });
  name.addEventListener('pointerleave', function (e) {
    if (e.pointerType === 'mouse') { clearTimeout(wait); set(false); }
  });
  name.addEventListener('focus', function () { if (name.matches(':focus-visible')) { set(true); } });
  name.addEventListener('blur', function () { set(false); });

  // On a phone the first tap opens it, the second one follows the link.
  name.addEventListener('pointerdown', function (e) { pointer = e.pointerType; });
  name.addEventListener('click', function (e) {
    var kind = pointer;
    pointer = '';
    if (kind && kind !== 'mouse' && !place.classList.contains('on')) { e.preventDefault(); set(true); }
  });
  document.addEventListener('click', function (e) { if (e.target !== name) { set(false); } });
});

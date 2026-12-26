// Pass over a name to see what the place is, with photos that come and go. On a phone, tap it.
document.querySelectorAll('.places a[data-place]').forEach(function (name) {
  var place = name.closest('.place');
  var list = place.parentNode;
  var photos = Array.from(place.querySelectorAll('.sides img'));
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var wait, turn, pointer = '';

  // Each photo stays while the next one arrives on the other side.
  function next(i) {
    photos.forEach(function (p, k) { p.classList.toggle('show', k === i || k === (i + photos.length - 1) % photos.length && place.dataset.begun === 'yes'); });
    place.dataset.begun = 'yes';
    if (photos.length > 2 && !(calm.matches && i > 0)) { turn = setTimeout(next, i ? 1500 : 700, (i + 1) % photos.length); }
    else if (i === 0 && photos.length === 2) { turn = setTimeout(next, 700, 1); }
  }

  function set(open) {
    if (open === place.classList.contains('on')) { return; }
    clearTimeout(turn);
    delete place.dataset.begun;
    if (open && photos.length) { photos.forEach(function (p) { p.loading = 'eager'; }); next(0); }
    else { photos.forEach(function (p) { p.classList.remove('show'); }); }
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

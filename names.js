// Pass over a name to see what the place is. On a phone, tap it.
document.querySelectorAll('.places a[data-place]').forEach(function (name) {
  var place = name.closest('.place');
  var list = place.parentNode;
  var wait, pointer = '';

  function set(open) {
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

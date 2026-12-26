// The words open a video at the side. On a phone, tap the words; tap anywhere to close it.
document.querySelectorAll('.clip').forEach(function (text) {
  var words = text.querySelector('[data-opens]');
  var video = text.querySelector('video');
  var wait, stop, pointer = '';

  var calm = matchMedia('(prefers-reduced-motion: reduce)');

  function isOpen() { return text.classList.contains('on'); }

  function set(open) {
    if (open === isOpen()) { return; }
    clearTimeout(stop);
    if (open) {
      if (!calm.matches) { video.play().catch(function () {}); }
    } else {
      stop = setTimeout(function () { video.pause(); video.currentTime = 0; }, 500);
    }
    text.classList.toggle('on', open);
    if (words.tagName === 'BUTTON') { words.setAttribute('aria-expanded', open); }
  }

  // A short wait, so the page doesn't change when the mouse is only passing by.
  words.addEventListener('pointerenter', function (e) {
    if (e.pointerType === 'mouse') { clearTimeout(wait); wait = setTimeout(set, 120, true); }
  });
  words.addEventListener('pointerleave', function (e) {
    if (e.pointerType === 'mouse') { clearTimeout(wait); set(false); }
  });

  words.addEventListener('pointerdown', function (e) { pointer = e.pointerType; });
  words.addEventListener('click', function (e) {
    var kind = pointer;
    pointer = '';
    if (kind === 'mouse') { return; }
    if (words.tagName === 'BUTTON') { return set(!isOpen()); }
    // A link: the first tap opens the video, the second one follows the link.
    if (kind && !isOpen()) { e.preventDefault(); set(true); }
  });
  document.addEventListener('click', function (e) { if (e.target !== words) { set(false); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); } });
  addEventListener('pagehide', function () { set(false); });

  // With a mouse, have the video ready before it is needed.
  if (matchMedia('(hover: hover)').matches) {
    addEventListener('load', function () { video.preload = 'auto'; });
  }
});

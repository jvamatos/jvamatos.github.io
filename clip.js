// The words open and the whole page becomes a video. On a phone, tap the words; tap anywhere to come back.
document.querySelectorAll('.clip').forEach(function (text) {
  var words = text.querySelector('[data-opens]');
  var video = text.querySelector('video');
  var wait, stop, pointer = '';

  // On an upright screen, use the tall cut if there is one, so nobody is left out at the sides.
  if (video.dataset.tall && matchMedia('(orientation: portrait)').matches) {
    video.poster = video.dataset.tallPoster;
    video.src = video.dataset.tall;
  }

  function isOpen() { return text.classList.contains('on'); }

  function set(open) {
    if (open === isOpen()) { return; }
    clearTimeout(stop);
    if (open) {
      var r = words.getBoundingClientRect();
      var x = r.left + r.width / 2, y = r.top + r.height / 2;
      video.style.setProperty('--x', x + 'px');
      video.style.setProperty('--y', y + 'px');
      // The soft edge is half of the circle, so it opens to twice the farthest corner.
      video.style.setProperty('--far', 2 * Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 'px');
      video.play().catch(function () {});
    } else {
      stop = setTimeout(function () { video.pause(); video.currentTime = 0; }, 800);
    }
    text.classList.toggle('on', open);
    document.body.classList.toggle('match', !!document.querySelector('.clip.on'));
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

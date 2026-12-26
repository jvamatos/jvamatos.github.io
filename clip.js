// The words open and the whole page becomes the match. On a phone, tap them; tap again to come back.
(function () {
  var button = document.querySelector('.clip button');
  var video = document.querySelector('.clip video');
  var wait, stop;

  // On an upright screen, use the tall cut, so nobody is left out at the sides.
  if (matchMedia('(orientation: portrait)').matches) {
    video.poster = 'hockey-tall.jpg?v=1';
    video.src = 'hockey-tall.mp4?v=1';
  }

  function set(open) {
    if (open === document.body.classList.contains('match')) { return; }
    clearTimeout(stop);
    if (open) {
      var r = button.getBoundingClientRect();
      var x = r.left + r.width / 2, y = r.top + r.height / 2;
      video.style.setProperty('--x', x + 'px');
      video.style.setProperty('--y', y + 'px');
      // The soft edge is half of the circle, so it opens to twice the farthest corner.
      video.style.setProperty('--far', 2 * Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 'px');
      video.play().catch(function () {});
    } else {
      stop = setTimeout(function () { video.pause(); video.currentTime = 0; }, 800);
    }
    document.body.classList.toggle('match', open);
    button.setAttribute('aria-expanded', open);
  }

  // A short wait, so the page doesn't change when the mouse is only passing by.
  button.addEventListener('pointerenter', function (e) {
    if (e.pointerType === 'mouse') { clearTimeout(wait); wait = setTimeout(set, 120, true); }
  });
  button.addEventListener('pointerleave', function (e) {
    if (e.pointerType === 'mouse') { clearTimeout(wait); set(false); }
  });
  button.addEventListener('click', function (e) {
    if (e.pointerType !== 'mouse') { set(!document.body.classList.contains('match')); }
  });
  document.addEventListener('click', function (e) { if (e.target !== button) { set(false); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); } });

  // With a mouse, have the video ready before it is needed.
  if (matchMedia('(hover: hover)').matches) {
    addEventListener('load', function () { video.preload = 'auto'; });
  }
})();

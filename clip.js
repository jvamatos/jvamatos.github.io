// The words open and the whole page becomes the match. On a phone, tap them; tap again to come back.
(function () {
  var button = document.querySelector('.clip button');
  var video = document.querySelector('.clip video');
  var timer;

  // On an upright screen, use the tall cut, so nobody is left out at the sides.
  if (matchMedia('(orientation: portrait)').matches) {
    video.poster = 'hockey-tall.jpg?v=1';
    video.src = 'hockey-tall.mp4?v=1';
  }

  function set(open) {
    if (open === document.body.classList.contains('match')) { return; }
    clearTimeout(timer);
    if (open) {
      var r = button.getBoundingClientRect();
      video.style.setProperty('--x', r.left + r.width / 2 + 'px');
      video.style.setProperty('--y', r.top + r.height / 2 + 'px');
      video.play().catch(function () {});
    } else {
      timer = setTimeout(function () { video.pause(); video.currentTime = 0; }, 450);
    }
    document.body.classList.toggle('match', open);
    button.setAttribute('aria-expanded', open);
  }

  // A short wait, so the page doesn't change when the mouse is only passing by.
  button.addEventListener('pointerenter', function (e) {
    if (e.pointerType === 'mouse') { clearTimeout(timer); timer = setTimeout(set, 120, true); }
  });
  button.addEventListener('pointerleave', function (e) {
    if (e.pointerType === 'mouse') { clearTimeout(timer); set(false); }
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

// Shows a short silent video while the mouse is on the words next to it. On a phone, tap them.
(function () {
  var button = document.querySelector('.clip button');
  var video = document.querySelector('.clip video');

  function set(open) {
    video.classList.toggle('open', open);
    button.setAttribute('aria-expanded', open);
    if (open) { video.play().catch(function () {}); } else { video.pause(); video.currentTime = 0; }
  }

  button.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { set(true); } });
  button.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { set(false); } });
  button.addEventListener('click', function (e) {
    if (e.pointerType !== 'mouse') { set(!video.classList.contains('open')); }
  });
  document.addEventListener('click', function (e) { if (e.target !== button) { set(false); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); } });

  // With a mouse, have the video ready before it is needed.
  if (matchMedia('(hover: hover)').matches) {
    addEventListener('load', function () { video.preload = 'auto'; });
  }
})();

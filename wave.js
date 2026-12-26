// A line of waves at the end of the page, drawn from left to right when it comes into view.
(function () {
  var wave = document.createElement('div');
  wave.className = 'wave';
  wave.setAttribute('aria-hidden', 'true');
  wave.innerHTML = '<svg viewBox="0 0 1200 56" preserveAspectRatio="none"><path d="M0 34C34 34 40 27 75 27C119 27 126 41 170 41C225 41 235 16 290 16C350 16 360 45 420 45C484 45 496 12 560 12C624 12 636 44 700 44C760 44 770 20 830 20C885 20 895 40 950 40C1001 40 1009 25 1060 25C1097 25 1103 34 1140 34C1168 34 1172 30 1200 30"/></svg>';
  document.body.append(wave);

  if (!('IntersectionObserver' in window)) { wave.classList.add('on'); return; }
  new IntersectionObserver(function (seen) {
    wave.classList.toggle('on', seen[seen.length - 1].isIntersecting);
  }, { threshold: 0.4 }).observe(wave);
})();

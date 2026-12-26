// A magnifying glass that follows the mouse over the strips of film.
(function () {
  var table = document.querySelector('.table');
  if (!table || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  var ZOOM = 2.6;
  var strips = [].slice.call(table.querySelectorAll('.strip'));
  var loupe = document.createElement('div');
  var view = document.createElement('div');
  var copies = [], x = 0, y = 0, waiting = false;

  loupe.className = 'loupe';
  loupe.hidden = true;
  loupe.setAttribute('aria-hidden', 'true');
  view.className = 'loupe-view';
  loupe.appendChild(view);
  table.appendChild(loupe);

  // Where a strip lies on the table, before its small rotation.
  function place(strip) {
    var left = 0, top = 0, el = strip;
    while (el && el !== table) { left += el.offsetLeft; top += el.offsetTop; el = el.offsetParent; }
    return { left: left, top: top, width: strip.offsetWidth, height: strip.offsetHeight };
  }

  // The glass shows a copy of each strip under it, drawn larger.
  function copy(i) {
    var c = strips[i].cloneNode(true);
    [].forEach.call(c.querySelectorAll('img'), function (img) { img.loading = 'eager'; });
    [].forEach.call(c.querySelectorAll('a'), function (a) { a.removeAttribute('href'); });
    c.style.transform = getComputedStyle(strips[i]).transform;
    view.appendChild(c);
    return c;
  }

  function draw() {
    waiting = false;
    var box = table.getBoundingClientRect();
    var tx = x - box.left - table.clientLeft, ty = y - box.top - table.clientTop;
    var under = document.elementFromPoint(x, y);
    var on = !!(under && under.closest('.table .photos'));
    loupe.hidden = !on;
    table.classList.toggle('looking', on);
    if (!on) return;

    var r = loupe.offsetWidth / 2, reach = r / ZOOM + 8;
    strips.forEach(function (strip, i) {
      var p = place(strip);
      var near = tx > p.left - reach && tx < p.left + p.width + reach && ty > p.top - reach && ty < p.top + p.height + reach;
      if (near && !copies[i]) copies[i] = copy(i);
      if (!copies[i]) return;
      copies[i].style.display = near ? '' : 'none';
      copies[i].style.left = p.left + 'px';
      copies[i].style.top = p.top + 'px';
    });
    loupe.style.transform = 'translate(' + (tx - r) + 'px,' + (ty - r) + 'px)';
    view.style.transform = 'translate(' + (r - tx * ZOOM) + 'px,' + (r - ty * ZOOM) + 'px) scale(' + ZOOM + ')';
  }

  function soon() {
    if (!waiting) { waiting = true; requestAnimationFrame(draw); }
  }

  document.addEventListener('mousemove', function (e) { x = e.clientX; y = e.clientY; soon(); });
  window.addEventListener('scroll', soon, { passive: true });
  document.documentElement.addEventListener('mouseleave', function () { loupe.hidden = true; });
  document.addEventListener('viewer', function () { loupe.hidden = true; });
})();

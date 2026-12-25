// While the page scrolls, images pop up anywhere on the screen and vanish.
// When the scrolling stops they go away, so the text can be read.
(function () {
  var names = [
    'past-lives-1', 'past-lives-2', 'past-lives-3', 'aftersun-1', 'aftersun-2',
    'aftersun-3', 'parasite-1', 'parasite-2', 'poor-things-1', 'poor-things-2',
    'poor-things-3', 'spirited-away-1', 'spirited-away-2', 'toy-story-4-1', 'wonka-1',
    'wonka-2', 'materialists-1', 'return-to-seoul-1', 'return-to-seoul-2', 'soul-1',
    'city-of-god-1', 'marty-supreme-1', 'whiplash-1', 'social-network-1', '12-angry-men-1'
  ];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var layer = document.createElement('div'), order = [], lastY = scrollY, moved = 0, lastTime = 0, lastSpot = -1;
  layer.className = 'pops';
  layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);
  var pics = [];
  // Only images that have finished loading can pop up.
  names.forEach(function (name) {
    var img = new Image();
    img.onload = function () { pics.push(img.src); };
    img.src = 'films/' + name + '.jpg';
  });

  function next() {
    if (!order.length) order = pics.slice().sort(function () { return Math.random() - 0.5; });
    return order.pop();
  }

  function pop() {
    var img = new Image(), w = innerWidth, h = innerHeight, spot;
    var size = Math.min(w * 0.75, h * 0.75) * (0.55 + Math.random() * 0.6);
    // Six areas of the screen; never the same one twice in a row.
    do { spot = Math.floor(Math.random() * 6); } while (spot === lastSpot);
    lastSpot = spot;
    img.alt = '';
    img.src = next();
    img.style.width = size + 'px';
    img.style.left = ((spot % 3) + 0.1 + Math.random() * 0.8) / 3 * w + 'px';
    img.style.top = (Math.floor(spot / 3) + 0.2 + Math.random() * 0.6) / 2 * h + 'px';
    img.style.setProperty('--turn', (Math.random() * 16 - 8) + 'deg');
    img.addEventListener('animationend', function () { img.remove(); });
    layer.appendChild(img);
    if (layer.children.length > 6) layer.firstChild.remove();
  }

  addEventListener('scroll', function () {
    var now = performance.now();
    moved += Math.abs(scrollY - lastY);
    lastY = scrollY;
    if (pics.length && moved > 70 && now - lastTime > 170) { moved = 0; lastTime = now; pop(); }
  }, { passive: true });
})();

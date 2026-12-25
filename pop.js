// While the page scrolls, images pop up anywhere on the screen and vanish.
// When the scrolling stops they go away, so the text can be read.
(function () {
  var names = [
    '12-angry-men-1', 'aftersun-1', 'aftersun-2', 'aftersun-3', 'aftersun-4',
    'aftersun-5', 'aftersun-6', 'aftersun-7', 'city-of-god-1', 'city-of-god-2',
    'city-of-god-3', 'city-of-god-4', 'marty-supreme-1', 'marty-supreme-2', 'marty-supreme-3',
    'marty-supreme-4', 'materialists-1', 'materialists-2', 'materialists-3', 'materialists-4',
    'materialists-5', 'parasite-1', 'parasite-2', 'parasite-3', 'parasite-4',
    'parasite-5', 'parasite-6', 'parasite-7', 'past-lives-1', 'past-lives-2',
    'past-lives-3', 'past-lives-4', 'past-lives-5', 'past-lives-6', 'past-lives-7',
    'past-lives-8', 'past-lives-9', 'poor-things-1', 'poor-things-2', 'poor-things-3',
    'poor-things-4', 'poor-things-5', 'poor-things-6', 'poor-things-7', 'poor-things-8',
    'return-to-seoul-1', 'return-to-seoul-2', 'return-to-seoul-3', 'return-to-seoul-4', 'return-to-seoul-5',
    'return-to-seoul-6', 'social-network-1', 'soul-1', 'soul-2', 'soul-3',
    'soul-4', 'spirited-away-1', 'spirited-away-2', 'spirited-away-3', 'spirited-away-4',
    'spirited-away-5', 'spirited-away-6', 'spirited-away-7', 'spirited-away-8', 'toy-story-4-1',
    'toy-story-4-2', 'toy-story-4-3', 'toy-story-4-4', 'toy-story-4-5', 'whiplash-1',
    'wonka-1', 'wonka-2', 'wonka-3', 'wonka-4', 'wonka-5'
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

  function pop(src) {
    var img = new Image(), w = innerWidth, h = innerHeight, spot;
    var size = Math.min(w * 0.7, h * 0.65) * (0.5 + Math.random() * 0.6);
    // Six areas of the screen; never the same one twice in a row.
    do { spot = Math.floor(Math.random() * 6); } while (spot === lastSpot);
    lastSpot = spot;
    img.alt = '';
    img.src = src || next();
    img.style.width = size + 'px';
    img.style.left = ((spot % 3) + 0.1 + Math.random() * 0.8) / 3 * w + 'px';
    img.style.top = (Math.floor(spot / 3) + 0.2 + Math.random() * 0.6) / 2 * h + 'px';
    img.style.setProperty('--turn', (Math.random() * 16 - 8) + 'deg');
    img.addEventListener('animationend', function () { img.remove(); });
    layer.appendChild(img);
    if (layer.children.length > 14) layer.firstChild.remove();
  }

  // Called by reviews.js: throws the images of one film on the screen.
  window.popFilm = function (film) {
    var own = pics.filter(function (src) { return src.indexOf('/' + film + '-') > 0; });
    own.forEach(function (src, i) { setTimeout(pop, i * 110, src); });
  };

  addEventListener('scroll', function () {
    var now = performance.now();
    moved += Math.abs(scrollY - lastY);
    lastY = scrollY;
    if (pics.length && moved > 55 && now - lastTime > 160) { moved = 0; lastTime = now; pop(); pop(); }
  }, { passive: true });
})();

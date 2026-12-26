(function () {
  var desk = document.querySelector('.desk');
  var sheet = desk.querySelector('.sheet');
  var stamp = desk.querySelector('.stamp');
  var title = desk.querySelector('.t-title');
  var line = desk.querySelector('.t-line');
  var pencil = desk.querySelector('.pencil');
  var read = desk.querySelector('.read');
  var items = Array.prototype.slice.call(document.querySelectorAll('.pile [data-line]'));
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var caret = document.createElement('span');
  var timer, left = [], steps = [], now = null;
  caret.className = 'caret';
  caret.setAttribute('aria-hidden', 'true');

  // "Se [Darwin|alguém] estudasse" → pieces, with the word that was dropped and the one that stayed.
  function pieces(text) {
    var out = [], re = /\[([^|\]]*)\|([^\]]*)\]/g, last = 0, m;
    while ((m = re.exec(text))) {
      out.push({ keep: text.slice(last, m.index) }, { drop: m[1] }, { keep: (/^\s|^$/.test(m[2]) ? '' : ' ') + m[2] });
      last = re.lastIndex;
    }
    out.push({ keep: text.slice(last) });
    return out;
  }

  function plan(el, text) {
    pieces(text).forEach(function (p) {
      if (p.drop === undefined) {
        Array.from(p.keep).forEach(function (c) {
          steps.push([c === '.' || c === '?' ? 260 : c === ',' ? 150 : 28 + Math.random() * 50, function () { put(el, document.createTextNode(c)); }]);
        });
        return;
      }
      var s = document.createElement('s'), marks = [];
      s.style.textDecoration = 'none';
      steps.push([0, function () { put(el, s); }]);
      Array.from(p.drop).forEach(function (c) {
        var i = document.createElement('i');
        i.textContent = c;
        marks.push(i);
        steps.push([28 + Math.random() * 45, function () { s.appendChild(i); }]);
      });
      steps.push([520, function () {}]);
      var each = Math.min(38, 1100 / marks.length);
      marks.forEach(function (i) { steps.push([each, function () { if (i.textContent !== ' ') { i.className = 'x'; } }]); });
      steps.push([260, function () {}]);
    });
  }

  function put(el, node) {
    if (caret.parentNode !== el) { el.appendChild(caret); }
    el.insertBefore(node, caret);
  }

  function step() {
    var s = steps.shift();
    if (!s) { return end(); }
    s[1]();
    timer = setTimeout(step, s[0]);
  }

  function end() {
    clearTimeout(timer);
    while (steps.length) { steps.shift()[1](); }
    pencil.classList.remove('wait');
  }

  function row(text) {
    var p = document.createElement('p');
    pieces(text).forEach(function (x) {
      var n = document.createElement(x.drop === undefined ? 'span' : 's');
      n.textContent = x.drop === undefined ? x.keep : x.drop;
      p.appendChild(n);
    });
    return p;
  }

  function show(item) {
    var d = item.dataset;
    if (now) { now.removeAttribute('aria-current'); }
    now = item;
    item.setAttribute('aria-current', 'true');
    title.textContent = line.textContent = pencil.textContent = '';
    stamp.textContent = d.date || 'Never published';
    pencil.classList.add('wait');
    pencil.appendChild(row(d.titleEn));
    pencil.appendChild(row(d.lineEn));
    read.hidden = !item.href;
    if (item.href) { read.href = item.href; }
    steps = [];
    plan(title, d.title);
    steps.push([450, function () {}]);
    plan(line, d.line);
    line.className = 'typed t-line' + (d.line.length > 170 ? ' longer' : d.line.length > 90 ? ' long' : '');
    sheet.className = 'sheet';
    // Keep the room the finished text needs, so the links below don't move while it types.
    sheet.style.minHeight = '';
    title.appendChild(row(d.title));
    line.appendChild(row(d.line));
    sheet.style.minHeight = sheet.offsetHeight + 'px';
    title.textContent = line.textContent = '';
    if (calm.matches) { end(); } else { timer = setTimeout(step, 450); }
  }

  function change(item) {
    clearTimeout(timer);
    steps = [];
    if (calm.matches || !now) { return show(item); }
    drop();
    sheet.className = 'sheet out';
    pencil.classList.add('wait');
    timer = setTimeout(show, 280, item);
  }

  function pull() {
    if (!left.length) {
      left = items.filter(function (i) { return i !== now; });
      for (var i = left.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1)), t = left[i];
        left[i] = left[j];
        left[j] = t;
      }
    }
    change(left.pop());
  }

  items.forEach(function (item) {
    item.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) { return; }
      e.preventDefault();
      left = left.filter(function (i) { return i !== item; });
      change(item);
      desk.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
    });
  });
  desk.querySelector('.pull').addEventListener('click', pull);
  // Click the text: first it finishes typing, then it makes way for another one.
  sheet.addEventListener('click', function () {
    if (steps.length) { return end(); }
    if (String(getSelection()) === '' && !sheet.classList.contains('out')) { pull(); }
  });

  // The heap: every letter that falls lands on the ones already there. The mouse kicks them.
  var canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
  var W, H, COL = 11, heights = [], letters = [], frame = 0, last = 0;
  canvas.className = 'fallen';
  canvas.setAttribute('aria-hidden', 'true');

  function add(c, x, y, size, color) {
    letters.push({ c: c, x: x, y: y, s: size, color: color, vx: (Math.random() - 0.5) * 160, vy: -Math.random() * 180, a: 0, va: (Math.random() - 0.5) * 7, col: -1, wait: Math.random() * 0.22 });
  }

  function drop() {
    var box = desk.getBoundingClientRect(), range = document.createRange();
    [title, line].forEach(function (el) {
      var size = parseFloat(getComputedStyle(el).fontSize), walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
      while ((n = walk.nextNode())) {
        for (var i = 0; i < n.length; i++) {
          if (!n.data[i].trim()) { continue; }
          range.setStart(n, i);
          range.setEnd(n, i + 1);
          var r = range.getBoundingClientRect();
          add(n.data[i], r.left - box.left + r.width / 2, r.top - box.top + r.height / 2, size, n.parentNode.tagName === 'I' ? '#8b8b8b' : '#1d1d1d');
        }
      }
    });
    var extra = letters.length - Math.round(W / COL * 7);
    if (extra > 0) {
      letters.splice(0, extra).forEach(function (l) { if (l.col >= 0) { wake(l.col, 0, 0); } });
    }
    run();
  }

  // Everything in a column starts falling again.
  function wake(col, vx, vy) {
    heights[col] = 0;
    letters.forEach(function (l) {
      if (l.col !== col) { return; }
      l.col = -1;
      l.vx = vx * (0.5 + Math.random());
      l.vy = vy * (0.4 + Math.random());
      l.va = (Math.random() - 0.5) * 12;
    });
  }

  function land(l) {
    var c = Math.max(0, Math.min(heights.length - 1, Math.floor(l.x / COL)));
    // Roll down to a lower neighbour, so the heap has slopes and not towers.
    for (var k = 0; k < 40; k++) {
      var a = c > 0 ? heights[c - 1] : 1e9, b = c < heights.length - 1 ? heights[c + 1] : 1e9;
      if (Math.min(a, b) > heights[c] - 9) { break; }
      c += a < b ? -1 : 1;
    }
    l.col = c;
    l.x = (c + 0.5) * COL;
    l.y = H - heights[c] - l.s * 0.3;
    heights[c] += l.s * 0.36;
  }

  function tick(t) {
    var dt = Math.min(0.033, (t - last) / 1000 || 0.016), moving = false;
    last = t;
    ctx.clearRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    letters.forEach(function (l) {
      if (l.col < 0) {
        moving = true;
        if (l.wait > 0) { l.wait -= dt; } else {
          l.vy += 2300 * dt;
          l.x += l.vx * dt;
          l.y += l.vy * dt;
          l.a += l.va * dt;
          if (l.x < 6 || l.x > W - 6) { l.vx *= -0.5; l.x = Math.max(6, Math.min(W - 6, l.x)); }
          var c = Math.max(0, Math.min(heights.length - 1, Math.floor(l.x / COL)));
          if (l.vy > 0 && l.y > H - heights[c] - l.s * 0.3) { land(l); }
        }
      }
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.a);
      ctx.fillStyle = l.color;
      ctx.font = l.s + 'px "Courier New", Courier, "Liberation Mono", monospace';
      ctx.fillText(l.c, 0, 0);
      ctx.restore();
    });
    frame = moving ? requestAnimationFrame(tick) : 0;
  }

  function run() { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } }

  function size() {
    var r = Math.min(2, devicePixelRatio || 1), w = desk.clientWidth, h = desk.clientHeight;
    if (w === W && h === H) { return; }
    var grew = h - (H || h), wide = w !== W;
    W = w;
    H = h;
    canvas.width = W * r;
    canvas.height = H * r;
    ctx.setTransform(r, 0, 0, r, 0, 0);
    if (wide) {
      heights = Array(Math.max(1, Math.ceil(W / COL))).fill(0);
      letters.forEach(function (l) { l.col = -1; l.x = Math.min(l.x, W - 6); });
    }
    letters.forEach(function (l) { l.y += grew; });
    run();
  }

  desk.addEventListener('pointermove', function (e) {
    if (calm.matches || e.pointerType !== 'mouse') { return; }
    var box = desk.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top, hit = false;
    for (var c = Math.max(0, Math.floor((x - 26) / COL)); c <= Math.min(heights.length - 1, Math.floor((x + 26) / COL)); c++) {
      if (heights[c] > 0 && y > H - heights[c] - 12) {
        wake(c, Math.max(-500, Math.min(500, e.movementX * 35)), -480);
        hit = true;
      }
    }
    if (hit) { run(); }
  });

  desk.hidden = false;
  if (!calm.matches) {
    desk.appendChild(canvas);
    size();
    new ResizeObserver(size).observe(desk);
    // It starts with the titles that were crossed out in the drafts.
    var old = '';
    items.forEach(function (i) { pieces(i.dataset.title).forEach(function (p) { if (p.drop) { old += p.drop.replace(/\s/g, ''); } }); });
    Array.from(old).slice(0, Math.round(W / COL * 2)).forEach(function (c) {
      add(c, Math.random() * W, H - 420 - Math.random() * 260, 16 + Math.random() * 16, '#8b8b8b');
    });
  }
  show(items[0]);
})();

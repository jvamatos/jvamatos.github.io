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
    sheet.className = 'sheet in';
    if (calm.matches) { end(); } else { timer = setTimeout(step, 450); }
  }

  function change(item) {
    clearTimeout(timer);
    steps = [];
    if (calm.matches || !now) { return show(item); }
    sheet.className = 'sheet out';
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
  // Click the paper: first it finishes typing, then it makes way for another one.
  sheet.addEventListener('click', function () {
    if (steps.length) { return end(); }
    if (String(getSelection()) === '' && !sheet.classList.contains('out')) { pull(); }
  });

  desk.hidden = false;
  show(items[0]);
})();

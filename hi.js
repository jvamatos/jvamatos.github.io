// The faces around "Hi!" appear once when the page opens, and again when the mouse or a finger passes over the words.
(function () {
  var title = document.querySelector('.hi');
  var words = title.querySelector('span');
  var faces = Array.from(title.querySelectorAll('img'));
  var last = faces[faces.length - 1];

  function hi() { title.classList.add('now'); }

  last.addEventListener('animationend', function () { title.classList.remove('now'); });
  words.addEventListener('pointerenter', hi);
  words.addEventListener('click', hi);

  // The name shows what it means, and the Master's opens a handwritten why.
  function opens(box) {
    var name = box.querySelector('button');
    var wait, pointer = '';

    function open(on) {
      clearTimeout(wait);
      if (on) { box.classList.toggle('under', innerWidth < 928 || name.getBoundingClientRect().top < 200); }
      box.classList.toggle('open', on);
      name.setAttribute('aria-expanded', on);
    }

    name.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'mouse') { wait = setTimeout(open, 100, true); }
    });
    name.addEventListener('pointerleave', function (e) {
      if (e.pointerType === 'mouse') { open(false); }
    });
    name.addEventListener('pointerdown', function (e) { pointer = e.pointerType; });
    name.addEventListener('click', function () {
      if (pointer !== 'mouse') { open(!box.classList.contains('open')); }
      pointer = '';
    });
    document.addEventListener('click', function (e) { if (e.target !== name) { open(false); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { open(false); } });
  }

  opens(title);
  opens(document.querySelector('.why'));

  var ink = document.querySelector('.ink');
  var said = ink.textContent.split(' ');
  ink.textContent = '';
  said.forEach(function (word, n) {
    var i = document.createElement('i');
    i.style.setProperty('--n', n);
    i.textContent = word;
    ink.append(i, ' ');
  });

  Promise.all(faces.map(function (face) { return face.decode(); })).then(function () { setTimeout(hi, 600); }, function () {});
})();

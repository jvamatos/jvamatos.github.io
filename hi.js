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

  // The name itself shows what it means.
  var name = title.querySelector('button');
  var wait, pointer = '';

  function open(on) {
    clearTimeout(wait);
    title.classList.toggle('open', on);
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
    if (pointer !== 'mouse') { open(!title.classList.contains('open')); }
    pointer = '';
  });
  document.addEventListener('click', function (e) { if (e.target !== name) { open(false); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { open(false); } });

  Promise.all(faces.map(function (face) { return face.decode(); })).then(function () { setTimeout(hi, 600); }, function () {});
})();

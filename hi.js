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

  Promise.all(faces.map(function (face) { return face.decode(); })).then(function () { setTimeout(hi, 600); }, function () {});
})();

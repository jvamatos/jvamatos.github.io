// The face next to "Hi!" appears once when the page opens, and again when the mouse or a finger passes over the words.
(function () {
  var title = document.querySelector('.hi');
  var words = title.querySelector('span');
  var face = title.querySelector('img');

  function hi() { title.classList.add('now'); }

  face.addEventListener('animationend', function () { title.classList.remove('now'); });
  words.addEventListener('pointerenter', hi);
  words.addEventListener('click', hi);

  face.decode().then(function () { setTimeout(hi, 600); }, function () {});
})();

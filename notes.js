// Passing over the marked words writes a comment by hand next to them. A finger opens and closes it.
(function () {
  document.querySelectorAll('.mark').forEach(function (mark) {
    var note = document.getElementById(mark.getAttribute('aria-controls'));
    var words = note.textContent.split(' ');
    var wait, pointer = '';

    note.textContent = '';
    words.forEach(function (word, n) {
      var i = document.createElement('i');
      i.style.setProperty('--n', n);
      i.textContent = word;
      note.append(i, ' ');
    });

    function open(on) {
      clearTimeout(wait);
      note.style.setProperty('--top', mark.offsetTop - 4 + 'px');
      mark.setAttribute('aria-expanded', on);
    }

    mark.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'mouse') { wait = setTimeout(open, 100, true); }
    });
    mark.addEventListener('pointerleave', function (e) {
      if (e.pointerType === 'mouse') { open(false); }
    });
    mark.addEventListener('pointerdown', function (e) { pointer = e.pointerType; });
    mark.addEventListener('click', function () {
      if (pointer !== 'mouse') { open(mark.getAttribute('aria-expanded') !== 'true'); }
      pointer = '';
    });
    document.addEventListener('click', function (e) { if (e.target !== mark) { open(false); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { open(false); } });
  });
})();

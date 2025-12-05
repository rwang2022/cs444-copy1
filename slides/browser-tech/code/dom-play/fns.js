const fns = (function() {
  const fns = {};

  function select(...elements) {
    elements.forEach((e) => e.style.backgroundColor = 'yellow');
  }

  fns.select = select;
  
  fns.f1 = () => select(...document.querySelectorAll('dt'));

  fns.f2 = () => select(document.querySelector('#bart'));

  fns.f3 = () => select(...document.querySelectorAll('.catchphrases'));

  fns.f4 = () => select(...document.querySelectorAll('#bart+dd .fullName'));

  return fns;
})();

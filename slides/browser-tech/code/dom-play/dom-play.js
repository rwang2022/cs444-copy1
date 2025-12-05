(function() {

  //const WIDGETS = [ 'html', 'script' ];

  const ENTITIES = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
  };

  function update() {
    let html = document.querySelector('textarea.html').value;
    for (const [c, entity] of Object.entries(ENTITIES)) {
      html = html.replaceAll(entity, c);
    }
    document.querySelector('div.html').innerHTML = html;
    const code = document.querySelector('input.script').value;
    if (code.startsWith('fns.')) {
      //dynamically insert script into page
      const script = document.createElement('script');
      document.head.append(script);
      script.innerText = code;
    }
    else if (code?.trim().length > 0) {
      fns.select(...document.querySelectorAll(code));
    }
  }

  function go() {
    //copy HTML src into textarea
    const html = document.querySelector('div.html').innerHTML;
    const htmlArea = document.querySelector('textarea.html');
    htmlArea.innerHTML = html;

    //set up form submit handlers
    for (const sel of ['form#dom-play', '#html-src']) {
      const form = document.querySelector(sel);
      form.addEventListener('submit', function(event) {
	update();
	event.preventDefault();
      });
    }
  }

  window.addEventListener('DOMContentLoaded', go);

})();


  

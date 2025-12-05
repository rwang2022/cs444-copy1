#!/usr/bin/env node

import http from 'http';
import Path from 'path';
import { parse } from 'querystring';

//https://medium.com/khojchakra/a-simple-nodejs-server-without-express-js-6773122d365f
//https://itnext.io/how-to-handle-the-post-request-body-in-node-js-without-using-a-framework-cd2038b93190

/****************************** Server Code ****************************/

/* similar setup to express without any route matching or HTTP verb
   methods.
*/

class App {
  constructor(routes) {
    this.routes = routes; this.sessions = {};
  }

  dispatch(req, res) {
    const { method, url } = req;
    const handlers = this.routes[method]?.[url.replace(/\?.*/, '')];
    if (handlers) { //set up nested calls threaded through next
      let next = () => {};
      for (const f of [...handlers].reverse()) {
	let next1 = next;
	next = () => f(req, res, next1);
      }
      next(); //run all handlers
    }
    else {
      do404(req, res);
    }
  }

  server() {
    return http.createServer((req, res) => {
      req.app = this;
      this.dispatch(req, res);
    });
  }

}

/******************************* Routes ********************************/

const ROUTES = {
  GET: {
    '/secure/html': [ doInjectHtml(true) ],
    '/insecure/html': [ doInjectHtml(false) ],
    '/secure/attribute': [ doInjectAttribute(true) ],
    '/insecure/attribute': [ doInjectAttribute(false) ],
    '/secure/url': [ doInjectUrl(true) ],
    '/insecure/url': [ doInjectUrl(false) ],
    '/secure/script': [ doInjectScript(true) ],
    '/insecure/script': [ doInjectScript(false) ],
    '/': [ doDocRoot, ],
  },
  POST: {
    '/submit': [ urlEncodedBody, doSubmit,],
  }
};



/*************************** Injection Handlers ************************/

function doInjectHtml(isSecure) {
  return (req, res) => {
    const input = req.app.sessions.input;
    const name = isSecure ? htmlEscape(input) : input;
    const prep = (isSecure) ? 'without' : 'with';
    const title = `HTML ${prep} Script Injection`;
    res.writeHead(200, { 'Content-Type': 'text/html', });
    res.end(`
      <!DOCTYPE html>
      <html lang="en-us">
        <head><title>${title}</title></head>
        <body>
         <h1>${title}</h1>
         Received input of <em>${htmlEscape(input)}</em><br>
         <strong>Name</strong>: ${name}
      </body>
    </html>
  `);
  };
}

// assumes that form submit handler has set up query parameters
// according to isSecure
function doInjectUrl(isSecure) {
  return (req, res) => {
    const html = htmlEscape(req.app.sessions.input);
    const prep = (isSecure) ? 'without' : 'with';
    const title = `URL ${prep} Script Injection`;
    res.writeHead(200, { 'Content-Type': 'text/html', });
    res.end(`
      <!DOCTYPE html>
      <html lang="en-us">
        <head><title>${title}</title></head>
        <body>
         <h1>${title}</h1>
         Received input of <em>${html}</em><br>
         <strong>Query Parameters</strong>: <span id="qParams"></span>
         <script>
           ${htmlEscape.toString()}

           document.addEventListener('DOMContentLoaded', () => {
             const search = new URL(window.location).searchParams;
             const id = search.get('id');
             const isSecure = search.get('isSecure');
             const qParams = \`id=[\${id}]; isSecure=[\${isSecure}]\`;
             document.querySelector('#qParams').innerHTML = htmlEscape(qParams);
           });
         </script>
      </body>
    </html>
  `);
  };
}

function doInjectAttribute(isSecure) {
  return (req, res) => {
    const input = req.app.sessions.input;
    const html = htmlEscape(input);
    const id = isSecure ? attrEscape(input) : input;
    const prep = (isSecure) ? 'without' : 'with';
    const title = `HTML Attribute ${prep} Script Injection`;
    res.writeHead(200, { 'Content-Type': 'text/html', });
    res.end(`
      <!DOCTYPE html>
      <html lang="en-us">
        <head><title>${title}</title></head>
        <body>
         <h1>${title}</h1>
         Received input of <em id="${id}">${html}</em>
      </body>
    </html>
  `);
  };
}

function doInjectScript(isSecure) {
  return (req, res) => {
    const input = req.app.sessions.input;
    const html = htmlEscape(input);
    const loginId = isSecure ? jsStringEscape(input) : input;
    const prep = (isSecure) ? 'Without' : 'With';
    const title = `${prep} Script Injection into Script`;
    res.writeHead(200, { 'Content-Type': 'text/html', });
    res.end(`
      <!DOCTYPE html>
      <html lang="en-us">
        <head><title>${title}</title></head>
        <body>
         <h1>${title}</h1>
         Received input of <em>${input}</em><br>
         <strong>Script output</strong>: <span id="output"></span>
         <script>
           ${htmlEscape.toString()}

           function setIsLoggedIn(loginId, isSecure) {
             const output = \`loginId=[\${loginId}]; isSecure=[\${isSecure}]\`;
             document.querySelector('#output').innerHTML = htmlEscape(output);
           }

           document.addEventListener('DOMContentLoaded', () => {
             setIsLoggedIn("${loginId}", false);
           });
         </script>
      </body>
    </html>
  `);
  };
}


/************************ Document Root Handler ************************/

function doDocRoot(req, res) {
  res.writeHead(200, { 'Content-Type': 'text/html', });
  res.end(HTML_FORM);
}

const CRACK_INPUTS = {
  html: "john <script>alert('cracked')</script>",
  attribute: 'john" title="Cracked!',
  url: 'john&isSecure=true',
  script: 'john", "true',
};

const HTML_FORM = `
  <!DOCTYPE html>
  <html lang="en-us">
    <head><title>XSS Injections Demo</title></head>
    <body>
      <h1>XSS Injections Demo</h1>
      <form method="POST" action="/submit">

        <p>
          <label><strong>Input</strong>:
          <input id="input" name="input" size="50">
          </label>
        </p>

        <p>
          <strong>Inject Into</strong>:<br>
          <label><input type="radio" name="into" value="html"> HTML</label>
          <br>
          <label><input type="radio" name="into" value="attribute"> 
            Attribute
          </label>
          <br>
          <label><input type="radio" name="into" value="url"> URL</label>
          <br>
          <label><input type="radio" name="into" value="script"> Script</label>
          <br>
        </p>

        <p>
          <label>
            <input type=checkbox name="isSecure">
            <strong>Inject securely</strong> 
          </label>
        </p>

        <p><button type="submit">Submit Injection</button></p>

      </form>

      <script>
        const INPUTS = 
          ${JSON.stringify(CRACK_INPUTS).replace('</script>', '<\\/script>')};

        document.addEventListener('DOMContentLoaded', () => {
          const input = document.querySelector('#input');
          document.querySelectorAll('[name=into]').forEach(radio => {
            radio.addEventListener('change', function () { 
              input.value = INPUTS[this.value]; 
            });
          });  
        });
      </script>
    </body>
  </html>
`;

/********************** Form Submission Handler ************************/

function doSubmit(req, res) {
  const { input, into, isSecure } = req.body;
  req.app.sessions.input = input;
  const secure = isSecure ? 'secure' : 'insecure';
  let url = `/${secure}/${into}`;
  if (into === 'url') {
    const qParam = isSecure ? queryParamEscape(input) : input;
    url += `?id=${qParam}&isSecure=false`;
  }
  res.writeHead(302, { 'Location': url, });
  res.end();
}  
const FORM_URLENCODED = 'application/x-www-form-urlencoded';

function urlEncodedBody(req, res, next) {
  let body = '';
  req.on('data', chunk => body += chunk.toString());
  req.on('end', () => {
    if (req.headers['content-type'] === FORM_URLENCODED) {
      req.body = parse(body);
      next();
    }
  });
}
	

function do404(req, res) {
  const url = decodeURI(req.url);
  res.end(`
    <!DOCTYPE html>
    <html lang="en-us">
      <body>
        The url <code>${htmlEscape(url)}</code> was not found.
      </body>
    </html>
  `);
}

/**************************** Escape Routines **************************/

//https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html#output-encoding-for-html-contexts
function htmlEscape(str) {
  return str
    .replace(/\&/g, '&amp;')
    .replace(/\</g, '&lt;')
    .replace(/\>/g, '&gt;')
    .replace(/\"/g, '&quot;')
    .replace(/\'/g, '&#39;')
}

function attrEscape(str) {
  const escFn = c => {
    return (c.match(/\<|\>|\&|\"|\'/))
      ? htmlEscape(c)
      : `#${c.charCodeAt().toString(16).padStart(2, '0')};`;
  };
  return str.replace(/\W/g, escFn);
}
		      
function jsStringEscape(str) {
  const escFn = c => `\\u${c.charCodeAt().toString(16).padStart(4, '0')}`;
  return str.replace(/(\"|\'|\\)/g, "\\$1");
}

function queryParamEscape(str) {
  return encodeURIComponent(str);
}
		      
/****************************** Top Level ******************************/

function go(args) {
  if (args.length !== 1 || !args[0].match(/^\d+$/)) usage();
  const port = Number(args[0]);
  new App(ROUTES).server().listen(port, () => {
    console.log(`server listening on port ${port}`)
  });
}
go(process.argv.slice(2));

function usage() {
  console.log(`${Path.basename(process.argv[1])} PORT`);
  process.exit(1);
}





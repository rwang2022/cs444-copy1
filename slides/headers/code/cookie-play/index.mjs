#!/usr/bin/env node

import { cwdPath } from 'cs544-node-utils';

import express from 'express';
import bodyparser from 'body-parser';


import Path from 'path';
import fs from 'fs';
import https from 'https';

//no validation!!

async function main() {

  if (process.argv.length !== 3) usage();
  const configPath = process.argv[2];
  const config = (await import(cwdPath(configPath))).default;
  const html = fs.readFileSync('./index.html', 'utf8');
  startHttpServers(config, html);
  startHttpsServers(config, html);
}

await main();

function startHttpServers(config, html) {
  for (const port of config.http.ports) {
    const app = express();
    setupServer('http', config.basePaths, app, port, html);
    app.listen(port, () => {
      console.log(`listening for http on port ${port}`);
    });
  }
}

function startHttpsServers(config, html) {
  const serverOpts = {
    key: fs.readFileSync(config.https.keyPath),
    cert: fs.readFileSync(config.https.certPath),
  };
  for (const port of config.https.ports) {
    const app = express();
    setupServer('https', config.basePaths, app, port, html);
    https.createServer(serverOpts, app)
      .listen(port, () => {
	console.log(`listening for https on port ${port}`);
      });
    }
}
    
const COOKIE_PREFIX = '544-';

function setupServer(scheme, basePaths, app, port, html) {

  const makeHtml = (req, path, html) => {
    const cookies = req.get('cookie');
    const host = req.get('host');
    const cookie_prefix = COOKIE_PREFIX;
    const env = { scheme, host, path, cookies, cookie_prefix }
    for (const [k, v] of Object.entries(env)) {
      html = html.replace(`\${${k}}`, v);
    }
    return html;
  };

  for (const path of basePaths) {
    app.get(`${path}/index.html`, (req, res) => {
      const cookies = req.get('cookie');
      res.send(makeHtml(req, path, html));
    });

    app.post(`${path}/set-cookie`, bodyparser.json(), (req, res) => {
      const { name, value, ...options } = req.body;
      options.httpOnly = !!options.httpOnly;
      options.secure = !!options.secure;
      if ((options.maxAge ?? '').trim().length > 0) {
	options.maxAge = 1000*Number(options.maxAge);
      }
      else {
	delete options.maxAge;
      }
      console.log(name, value, options);
      res.cookie(name, value, options);
      //set-cookie header cannot be read by fetch(), hence reflect in x-set-cookie
      //see <https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Set-Cookie>
      res.set('x-set-cookie', res.get('set-cookie'));
      console.log('x-set-cookie', res.get('x-set-cookie'));
      res.json({});
    });

    app.use((req, res) => {
      res.type('text').send(`got ${req.baseUrl}`);
    });

  }

}

function usage() {
  console.error(`usage: ${Path.basename(process.argv[1])} CONFIG_PATH`);
  process.exit(1);
}



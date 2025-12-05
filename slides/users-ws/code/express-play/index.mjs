#!/usr/bin/env node

import express from 'express';
import bodyparser from 'body-parser';

const PORT = 6789;

const app = express();
app.locals.port = PORT;
app.listen(PORT, () => console.log(`listening on port ${PORT}`));


//no path or method; runs on every request. Does not produce response.
app.use(function(req, res, next) {
  console.log(`logged request ${req.originalUrl}`);
  next(); //if not present, all subsequent handlers will be ignored
          //and all requests would hang
});

//Pull out req details as text
//<https://expressjs.com/en/4x/api.html#req>
function reqDetailsText(req) {
  const { hostname, ip, protocol, method, path } = req;
  const obj = { hostname, ip, protocol, method, path };
  return Object.entries(obj).map(([k, v]) => `${k}=${v}`).
    join('\n') + '\n';
}

//sends incorrect default Content-Type of text/html
app.get('/reqDetails', (req, res) => {
  res.send(reqDetailsText(req));
});

//sends correct default Content-Type of text/plain
app.get('/reqDetailsText', (req, res) => {
  res.type('text').
    send(reqDetailsText(req));
});

//query param Q available as req.query[Q]
app.get('/queryParams', (req, res) => res.json({result: req.query.id}));

//route param P available as req.params[P]
app.get('/routeParams/:id', (req, res) => res.json({result: req.params.id}));

//JSON input and output: common for web services
app.post('/json',
	 bodyparser.json(),
	 (req, res) => res.json({result: req.body}));

//normal form submission: url-encoded &-separated name=value in req body.
//<https://github.com/expressjs/body-parser#bodyparserurlencodedoptions>
app.post('/urlEncodedBody',
	 bodyparser.urlencoded({extended: false}),
	 (req, res) => res.json({result: req.body}));

//urlEncoded gives you a flat object, specifying extended true allows
//key-value pairs of type obj[prop]=val resulting in obj: { prop: val}.
//<https://www.npmjs.com/package/qs#readme>
app.post('/urlEncodedBodyExtended',
	 bodyparser.urlencoded({extended: true}),
	 (req, res) => res.json({result: req.body}));

//synchronous error
app.get('/syncError', (req, res) => { throw 'sync error'; });

//return rejected promise settled asynchronously
function asyncError(msg) {
  return new Promise((resolve, reject) =>
		     setTimeout(() => reject(msg), 10));
}

//asynch error: not caught; could TERMINATE SERVER!!!
app.get('/uncaughtAsyncError', async (req, res) => {
  await asyncError('uncaught async error');
});

//asynch error: caught using Promise catch
app.get('/promiseCatchAsyncError', (req, res, next) => {
  asyncError('promise caught asynch error').
    catch(next); //if async err, next(err) is called
});

//asynch error: caught using try-catch
app.get('/tryCatchAsyncError', async (req, res, next) => {
  try {
    await asyncError('try-catch caught asynch error');
  }
  catch(err) {
    next(err);
  }
});

//asynch error in main code, but sychronous error in error-handling
//code: not caught, request hangs.
//Hence important to keep error handling simple, or use a nested
//try-catch
app.get('/errorInErrorHandler', async (req, res, next) => {
  try {
    await asyncError('try-catch caught asynch error');
  }
  catch(err) {
    throw 'error within error handler';
    next(err);
  }
});


//asynch error in main code, but sychronous error in error-handling
//uses try-catch within first error handler to handle error.
app.get('/catchErrorInErrorHandler', async (req, res, next) => {
  try {
    await asyncError('try-catch caught asynch error');
  }
  catch(err) {
    try {
      throw 'error within error handler';
      next(err);
    }
    catch (nestErr) {
      next(`caught error\n${nestErr}\nwhile handling\n${err}`);
    }
  }
});


//these custom handlers must be after all other handlers as
//they will be triggered by all paths and do not call next()

//use custom handlers only when this script is invoked with an argument
const DO_CUSTOM_HANDLERS = process.argv.length > 2;

if (DO_CUSTOM_HANDLERS) {

  //handler for all methods and paths; will be triggered when no
  //other handler matches
  app.use((req, res) => {
    res.type('text').
      status(404).
      send(`no handler for ${req.originalUrl}\n`);
  });

  //4 args indicate error handler
  //if next() was called earlier with an arg,
  //this handler will be called with err set to that arg
  app.use((err, req, res, next) => { 
    res.type('text').
      status(500).
      send(`custom error for ${req.originalUrl}\n${err}\n`);
  });

}


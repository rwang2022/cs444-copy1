import cors from 'cors';
import Express from 'express';
import bodyparser from 'body-parser';
import cookieParser from 'cookie-parser';
import assert from 'assert';
import STATUS from 'http-status';

import { AuthServices, makeAuthServices } from './auth-services.js';
import { RegisteredUser } from './user.js';
import { Errors } from 'cs544-js-utils';
import { DEFAULT_INDEX, DEFAULT_COUNT } from './params.js';
import { Session, makeSessions } from './sessions.js';

import { Link, SelfLinks, NavLinks,
	 SuccessEnvelope, PagedEnvelope, ErrorEnvelope }
  from './response-envelopes.js';


const COOKIE_NAME = 'sid';
const COOKIE_OPTIONS = {
  secure: true,
  httpOnly: true,
  sameSite: 'strict' as 'strict',
};

//Based on 
//<https://plainenglish.io/blog/typed-express-request-and-response-with-typescript>
//Instead of depending on express.js types, specify query-string types
type RequestWithQuery = Express.Request
  & { query: { [_: string]: string|string[]|number } };

export type App = Express.Application;

type ServeRet = {
  app: App,
  close: () => void,
};

type SERVER_OPTIONS = {
  base?: string,
  cookieOptions?: Express.CookieOptions,
};
    
export function serve(model: AuthServices, options: SERVER_OPTIONS={})
  : ServeRet
{
  const app = Express();
  app.locals.model = model;
  const { base = '/auth', cookieOptions = COOKIE_OPTIONS,  } = options;
  app.locals.base = base;
  app.locals.cookieOptions = cookieOptions;
  app.locals.sessions = makeSessions<string>();
  setupRoutes(app);
  const close = () => app.locals.sessions.close();
  return { app, close };
}

type Role = (
  'admin'  // must be logged in as a user having admin role
  | 'user' // must be logged in as user with userId === req.params.userId
  | 'anon' // must not be logged in
);

function setupRoutes(app: Express.Application) {
  const base = app.locals.base;

  //allow cross-origin resource sharing
  app.use(cors(CORS_OPTIONS));

  //assume that all request bodies are parsed as JSON
  app.use(Express.json());

  // parse cookies
  app.use(cookieParser());

  //if uncommented, all requests are traced on the console
  //app.use(doTrace(app));
  
  app.use(`${base}`, setUser(app));
  app.post(`${base}/login`, doAuth(app, ['anon']), doLoginUser(app));
  app.post(`${base}/:userId/logout`, doAuth(app, ['admin', 'user']),
	   doLogoutUser(app));
  app.post(`${base}`, doAuth(app, ['admin', 'anon']), doRegisterUser(app));
  app.get(`${base}/:userId`, doAuth(app, ['admin', 'user']), doGetUser(app));
  app.get(`${base}`, doAuth(app, ['admin']), doFindUsers(app));
  app.delete(`${base}/:userId`, doAuth(app, ['admin', 'user']),
	     doDeleteUser(app));
  app.patch(`${base}/:userId`, doAuth(app, ['admin', 'user']),
	    doUpdateUser(app));
  app.delete(`${base}`, doAuth(app, ['admin',]),doClear(app));

  //must be last
  app.use(do404(app));  //custom handler for page not found
  app.use(doErrors(app)); //custom handler for internal errors
}

function doTrace(app: Express.Application) {
  return (async function(req: Express.Request, res: Express.Response, 
			 next: Express.NextFunction) {
    console.log(req.method, req.originalUrl);
    next();
  });
}

function setUser(app: Express.Application) {
  return (async function(req: Express.Request, res: Express.Response,
			 next: Express.NextFunction) {
    const sessionId = req.cookies[COOKIE_NAME];
    if (sessionId) {
      const sessionResult = app.locals.sessions.get(sessionId);
      if (sessionResult.isOk) {
	const session = sessionResult.val;
	if (!req.originalUrl.endsWith('/logout')) updateAuthCookie(res, session);
	const userId = session.data;
	const result = await app.locals.model.get({userId});
	if (result.isOk) {
	  res.locals.user = result.val;
	}
      }
    }
    next();
  });
}

function doLoginUser(app: Express.Application) {
  return (async function(req: Express.Request, res: Express.Response) {
    try {
      const result = await app.locals.model.login(req.body);
      if (!result.isOk) throw result;
      const { userId } = result.val;
      res.location(userId);
      const response = selfResult<RegisteredUser>(req, result.val);
      addAuthCookie(res, userId);
      res.json(response);
    }
    catch(err) {
      const mapped = mapResultErrors(err);
      res.status(mapped.status).json(mapped);
    }
  });
}

function doLogoutUser(app: Express.Application) {
  return (async function(req: Express.Request, res: Express.Response) {
    try {
      const { userId } = req.params;
      const sessionId = req.cookies[COOKIE_NAME];
      const sessionResult = app.locals.sessions.remove(sessionId);
      if (!sessionResult.isOk) throw sessionResult;
      res.clearCookie(COOKIE_NAME, COOKIE_OPTIONS);
      res.json(selfResult<undefined>(req, undefined));
    }
    catch(err) {
      const mapped = mapResultErrors(err);
      res.status(mapped.status).json(mapped);
    }
  });
}

/** Authorizations:
 *    A regular user can be created with or without any logged in user.
 *    An admin user can only be created by an admin logged in user.
 *    If the logged in user is an admin user, it stays logged in,
 *    otherwise the newly created user is logged in.
 */
function doRegisterUser(app: Express.Application) {
  return (async function(req: Express.Request, res: Express.Response) {
    try {
      const userInfo = req.body;
      const isAdmin = (userInfo.roles ?? '').indexOf('admin') >= 0;
      const isAdminLogin = isAdminUserLoggedIn(res);
      if (isAdmin && !isAdminLogin) {
	//only allow an admin user to create another admin user
	sendUnauthorizedResponse(res);
	return;
      }
      const result = await app.locals.model.register(userInfo);
      if (!result.isOk) throw result;
      const registeredUser = result.val;
      const { userId } = registeredUser;
      res.location(selfHref(req, userId));
      const response =
	selfResult<RegisteredUser>(req, registeredUser, STATUS.CREATED);
      if (!isAdminLogin) {
	//login newly created user
	addAuthCookie(res, registeredUser.userId);
      }
      res.status(STATUS.CREATED).json(response);
    }
    catch(err) {
      const mapped = mapResultErrors(err);
      res.status(mapped.status).json(mapped);
    }
  });
}


function doGetUser(app: Express.Application) {
  return (async function(req: Express.Request, res: Express.Response) {
    try {
      const { userId } = req.params;
      const result = await app.locals.model.get({userId});
      if (!result.isOk) throw result;
      const response = selfResult<RegisteredUser>(req, result.val);
      res.json(response);
    }
    catch(err) {
      const mapped = mapResultErrors(err);
      res.status(mapped.status).json(mapped);
    }
  });
}

function doFindUsers(app: Express.Application) {
  return (async function(req: RequestWithQuery, res: Express.Response) {
    try {
      const q = { ...req.query };      
      const index = Number(q.index ??  DEFAULT_INDEX);
      const count = Number(q.count ??  DEFAULT_COUNT);

      //by requesting one extra result, we ensure that we generate the
      //next link only if there are more than count remaining results
      const q1 = { ...q, count: count + 1, index, };
      
      const result = await app.locals.model.query(q1);
      if (!result.isOk) throw result;
      const response = pagedResult<RegisteredUser>(req, 'userId', result.val);
      res.json(response);
    }
    catch(err) {
      const mapped = mapResultErrors(err);
      res.status(mapped.status).json(mapped);
    }
  });
}

function doDeleteUser(app: Express.Application) {
  return (async function(req: Express.Request, res: Express.Response) {
    try {
      const { userId } = req.params;
      const result = await app.locals.model.remove({userId});
      if (!result.isOk) throw result;
      const response = selfResult<RegisteredUser>(req, result.val);
      res.json(response);
    }
    catch(err) {
      const mapped = mapResultErrors(err);
      res.status(mapped.status).json(mapped);
    }
  });
}

function doUpdateUser(app: Express.Application) {
  return (async function(req: Express.Request, res: Express.Response) {
    try {
      const { userId } = req.params;
      const result = await app.locals.model.update({...req.body, userId});
      if (!result.isOk) throw result;
      const response = selfResult<RegisteredUser>(req, result.val);
      res.json(response);
    }
    catch(err) {
      const mapped = mapResultErrors(err);
      res.status(mapped.status).json(mapped);
    }
  });
}

function doClear(app: Express.Application) {
  return (async function(req: Express.Request, res: Express.Response) {
    try {
      const result = await app.locals.model.clear();
      if (!result.isOk) throw result;
      res.json(selfResult<undefined>(req, undefined));
    }
    catch(err) {
      const mapped = mapResultErrors(err);
      res.status(mapped.status).json(mapped);
    }
  });
}

function doAuth(app: App, roles: Role[]) {
  return async function (req: Express.Request, res: Express.Response,
			  next: Express.NextFunction)
  {
    const loginUser = res.locals.user;
    const loginUserId = loginUser?.userId ?? null;
    const loginRoles = loginUser?.roles ?? '';
    if (roles.indexOf('admin') >= 0 && loginRoles.indexOf('admin') >= 0) {
      next();
    }
    else if (roles.indexOf('user') >= 0 && req.params.userId === loginUserId) {
      next();
    }
    else if (roles.indexOf('anon') >= 0 && !loginUser) {
      next();
    }
    else {
      sendUnauthorizedResponse(res);
    }
  };
}

function sendUnauthorizedResponse(res: Express.Response) {
  const err = Errors.errResult('unauthorized', 'AUTH');
  const mapped = mapResultErrors(err);
  res.status(mapped.status).json(mapped);
}

/** Default handler for when there is no route for a particular method
 *  and path.
 */
function do404(app: Express.Application) {
  return async function(req: Express.Request, res: Express.Response) {
    const message = `${req.method} not supported for ${req.originalUrl}`;
    const result = {
      status: STATUS.NOT_FOUND,
      errors: [	{ options: { code: 'NOT_FOUND' }, message, }, ],
    };
    res.status(404).json(result);
  };
}

/** Ensures a server error results in nice JSON sent back to client
 *  with details logged on console.
 */ 
function doErrors(app: Express.Application) {
  return async function(err: Error, req: Express.Request, res: Express.Response,
			next: Express.NextFunction) {
    const message = err.message ?? err.toString();
    const [status, code] = (err instanceof SyntaxError)
      ? ['BAD_REQUEST', 'SYNTAX' ]
      : ['INTERNAL_SERVER_ERROR', 'INTERNAL'];
    const result = {
      status: STATUS[status],
      errors: [ { options: { code }, message } ],
    };
    res.status(Number(STATUS[status])).json(result);
    if (status === 'INTERNAL_SERVER_ERROR') console.error(result.errors);
  };
}

/************************** Cookie Utilities ***************************/

function addAuthCookie(res: Express.Response, userId: string) {
  const session = res.app.locals.sessions.newSession(userId);
  const cookieOptions =
    { ...res.app.locals.cookieOptions, maxAge: session.maxAgeMillis };
  res.cookie(COOKIE_NAME, session.sessionId, cookieOptions);
}

function updateAuthCookie(res: Express.Response, session: Session<string>) {
  const cookieOptions =
    { ...res.app.locals.cookieOptions, maxAge: session.maxAgeMillis };
  res.cookie(COOKIE_NAME, session.sessionId, cookieOptions);
}

/** Return true iff there is a current logged in admin user 
 *  (cached in res.locals)
 */
function isAdminUserLoggedIn(res: Express.Response) : boolean {
  const user = res.locals.user as RegisteredUser;
  if (user) {
    const roles = (user.roles ?? []) as string[];
    if (roles.indexOf('admin') >= 0) return true;
  }
  return false;
}




/************************* HATEOAS Utilities ***************************/

/** Return original URL for req */
function requestUrl(req: Express.Request) {
  return `${req.protocol}://${req.get('host')}${req.originalUrl}`;
}

/** Return path for req.  If id specified extend with /id, otherwise add in
 *  any query params. 
 */
function selfHref(req: Express.Request, id: string = '') {
  const url = new URL(requestUrl(req));
  return url.pathname + (id ? `/${id}` : url.search);
}

/** Produce paging link for next (dir === 1), prev (dir === -1)
 *  for req having nResults results.  Return undefined if there
 *  is no such link.
 */
function pageLink(req: Express.Request, nResults: number, dir: 1|-1) {
  const url = new URL(requestUrl(req));
  const count = Number(req.query?.count ?? DEFAULT_COUNT);
  const index0 = Number(url.searchParams.get('index') ?? 0);
  if (dir > 0 ? nResults <= count : index0 <= 0) return undefined;
  const index = dir > 0 ? index0 + count : count > index0 ? 0 : index0 - count;
  url.searchParams.set('index', String(index));
  url.searchParams.set('count', String(count));
  return url.pathname + url.search;
}

/** Return a success envelope for a single result. */
function selfResult<T>(req: Express.Request, result: T,
		       status: number = STATUS.OK)
  : SuccessEnvelope<T>
{
  const method = req.method;
  return { isOk: true,
	   status,
	   links: { self: { rel: 'self', href: selfHref(req), method } },
	   result,
	 };
}


/** Return a paged envelope for multiple results for type T. */
function pagedResult<T>(req: Express.Request, idKey: keyof T, results: T[])
  : PagedEnvelope<T>
{
  const nResults = results.length;
  const result = //(T & {links: { self: string } })[]  =
    results.map(r => {
      const selfLinks : SelfLinks =
      { self: { rel: 'self', href: selfHref(req, r[idKey] as string),
		method: 'GET' } };
	return { result: r, links: selfLinks };
    });
  const links: NavLinks =
    { self: { rel: 'self', href: selfHref(req), method: 'GET' } };
  const next = pageLink(req, nResults, +1);
  if (next) links.next = { rel: 'next', href: next, method: 'GET', };
  const prev = pageLink(req, nResults, -1);
  if (prev) links.prev = { rel: 'prev', href: prev, method: 'GET', };
  const count = req.query.count ? Number(req.query.count) : DEFAULT_COUNT;
  return { isOk: true, status: STATUS.OK, links,
	   result: result.slice(0, count), };
}
 
/*************************** Mapping Errors ****************************/

//map from domain errors to HTTP status codes.  If not mentioned in
//this map, an unknown error will have HTTP status BAD_REQUEST.
const ERROR_MAP: { [code: string]: number } = {
  EXISTS: STATUS.CONFLICT,
  NOT_FOUND: STATUS.NOT_FOUND,
  BAD_REQ: STATUS.BAD_REQUEST,
  AUTH: STATUS.UNAUTHORIZED,
  DB: STATUS.INTERNAL_SERVER_ERROR,
  INTERNAL: STATUS.INTERNAL_SERVER_ERROR,
}

/** Return first status corresponding to first options.code in
 *  errors, but INTERNAL_SERVER_ERROR dominates other statuses.  Returns
 *  BAD_REQUEST if no code found.
 */
function getHttpStatus(errors: Errors.Err[]) : number {
  let status: number = 0;
  for (const err of errors) {
    if (err instanceof Errors.Err) {
      const code = err?.options?.code;
      const errStatus = (code !== undefined) ? ERROR_MAP[code] : -1;
      if (errStatus > 0 && status === 0) status = errStatus;
      if (errStatus === STATUS.INTERNAL_SERVER_ERROR) status = errStatus;
    }
  }
  return status !== 0 ? status : STATUS.BAD_REQUEST;
}

/** Map domain/internal errors into suitable HTTP errors.  Return'd
 *  object will have a "status" property corresponding to HTTP status
 *  code.
 */
function mapResultErrors(err: Error|Errors.ErrResult) : ErrorEnvelope {
  const errors = err instanceof Errors.ErrResult
    ? err.errors
    : [ new Errors.Err(err.message ?? err.toString(), {code: 'UNKNOWN'}), ];
  const status = getHttpStatus(errors);
  if (status === STATUS.INTERNAL_SERVER_ERROR)  console.error(errors);
  return { isOk: false, status, errors, };
} 

/**************************** CORS Options *****************************/

/** options which affect whether cross-origin (different scheme, domain or port)
 *  requests are allowed
 */
const CORS_OPTIONS = {
  //if localhost origin, reflect back in Access-Control-Allow-Origin res hdr
  // origin: /localhost:\d{4}/,
  
  // simple reflect req origin hdr back to Access-Control-Allow-Origin res hdr
  origin: true,

  //methods allowed for cross-origin requests
  methods: [ 'GET', 'PUT', ],

  //request headers allowed on cross-origin requests
  //used to allow JSON content
  allowedHeaders: [ 'Content-Type', ],

  //response headers exposed to cross-origin requests
  exposedHeaders: [  'Location', 'Content-Type', ],
};


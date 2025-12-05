import * as T from './chat-types.js';

import { Errors as E } from 'cs444-js-utils';

import * as Envelope from './response-envelopes.js';

export function makeChatWs(baseUrl: string) { return new ChatWs(baseUrl); }


export class ChatWs {

  constructor(private baseUrl: string ) { }

  //TODO: add methods as needed (most will simply be doHTTP() wrappers)

  /** Use fetch() to call the web services at `${this.baseUrl}/$url`
   *  using `method`.  If `method` is `GET`, then send `data` as query
   *  parameters; otherwise send `data` as a JSON body.
   *
   *  The returned `Result` will have `isOk` false if the response was
   *  in error and `.err` will contain an `E.Errs` object.  Otherwise
   *  the success result is returned in `.val` after casting to `T`.
   */
  private async doHTTP<T>(method: string, url: string,
  		          data: Record<string, any>={})
    : Promise<E.Result<T, E.Errs>>
  {
    try {
      const isGet = (method === 'GET');
      const url1 = new URL(url, this.baseUrl);
      if (isGet) {
	Object.entries(data)
	  .forEach(([k, v]) => url1.searchParams.set(k, v as string));
      }
      const attrs = isGet
	? { method }
	: { method,
	    headers: { 'Content-Type': 'application/json' },
	    body: JSON.stringify(data),
	  };
      const response = await fetch(url1, attrs);
      const envelope = (await response.json()) as Envelope.Envelope<T>;
      if (envelope.kind === Envelope.ERROR) {
	  return E.errResult(makeErrors(envelope.errors));
      }
      else {
	//slight mess here due to Envelope bug: PagedEnvelope<T> has result T[]
	return E.okResult(envelope.result as T);
      }
    }
    catch (err) {
      return E.errResult(makeErrors([err as Error]));
    }
  }
  
}

type WebErr = { message: string, options?: Record<string, string> };
function makeErrors(webErrs: WebErr[]) {
  const errs = new E.Errs();
  webErrs.forEach(e => errs.add(e));
  return errs;
}


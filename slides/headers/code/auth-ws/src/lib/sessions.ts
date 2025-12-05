import { Errors } from 'cs544-js-utils';

type SessionParams = {
  readonly timeoutSeconds?: number,
  readonly purgePeriodSeconds?: number,
};

export type Session<T> = {
  readonly sessionId: string,
  readonly maxAgeMillis: number,
  readonly data: T,
};

type StoredSession<T> = {
  readonly sessionId: string,
  expiresMillis: number,
  readonly data: T,
};


export function makeSessions<T>(params: SessionParams = {}) {
  return new Sessions<T>(params);
}

class Sessions<T> {
  private readonly timeoutMillis: number;
  private readonly purgePeriodMillis: number;
  private readonly sessions: { [sessionId: string]: StoredSession<T> };
  private readonly purgeId: ReturnType<typeof setInterval>;

  private idBase: number;

  constructor(params: SessionParams) {
    const {
      /** sessions timeout after this many seconds of inactivity */
      timeoutSeconds = 5*60,
      /** expired session are purged at this interval */
      purgePeriodSeconds = 1*60,
    } = params;
    this.timeoutMillis = timeoutSeconds * 1000;
    this.purgePeriodMillis = purgePeriodSeconds * 1000;
    this.idBase = 1;
    this.sessions = {};
    this.purgeId = setInterval(() => this.purge(),  this.purgePeriodMillis);
  }

  close() {
    clearInterval(this.purgeId);
  }

  private storedSessionToSession(storedSession: StoredSession<T>) : Session<T> {
    return { sessionId: storedSession.sessionId,
	     maxAgeMillis: this.timeoutMillis,
	     data: storedSession.data,
	   };
  }

  newSession(data: T) : Session<T> {
    const sessionId = this.genId();
    const storedSession : StoredSession<T> = {
      sessionId, data,
      expiresMillis: Date.now() + this.timeoutMillis,
    };
    this.sessions[sessionId] = storedSession;
    return this.storedSessionToSession(storedSession);
  }

  get(sessionId: string) : Errors.Result<Session<T>> {
    const storedSession = this.sessions[sessionId];
    if (storedSession) {
      this.refresh(sessionId);
      return Errors.okResult(this.storedSessionToSession(storedSession));
    }
    else {
      return Errors.errResult(`no session ${sessionId}`, { code: 'NOT_FOUND' });
    }
  }

  remove(sessionId: string) : Errors.Result<void> {
    const storedSession = this.sessions[sessionId];
    if (storedSession) {
      delete this.sessions[sessionId];
      return Errors.okResult(undefined);
    }
    else {
      return Errors.errResult(`no session ${sessionId}`, { code: 'NOT_FOUND' });
    }
  }

  private refresh(sessionId: string) : Errors.Result<void> {
    const storedSession = this.sessions[sessionId];
    if (storedSession) {
      storedSession.expiresMillis = Date.now() + this.timeoutMillis;
      return Errors.okResult(undefined);
    }
    else {
      return Errors.errResult(`no session ${sessionId}`, { code: 'NOT_FOUND' });
    }
  }

  // could make more efficient by linking sessions into doubly-linked
  // list ordered by expiry time
  private purge: ()=> void =  () => {
    const storedSessionCmp = (a: StoredSession<T>, b: StoredSession<T>) =>
      a.expiresMillis - b.expiresMillis;
    const sessions: StoredSession<T>[] =
      Object.values(this.sessions).sort(storedSessionCmp);
    const now = Date.now();
    for (const session of sessions) {
      if (session.expiresMillis > now) break;
      delete this.sessions[session.sessionId];
    }
  };
  
  private genId() {
    const id = String(this.idBase)
      + '_' + String(Math.random()).slice(2, 2 + N_SESSION_ID_DIGITS);
    this.idBase++;
    return id;
  }

}

const N_SESSION_ID_DIGITS = 2;

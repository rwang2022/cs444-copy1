import { makeValidator, Validator } from './validator.js';
import { AuthDao } from './auth-dao.js';
import { UserInfo, User, RegisteringUser, RegisteredUser } from './user.js';

import { Errors } from 'cs544-js-utils';

import bcrypt from 'bcrypt';

export function makeAuthServices(dao: AuthDao, rounds=DEFAULT_BCRYPT_ROUNDS) {
  return new AuthServices(dao, rounds);
}

export class AuthServices {

  private readonly dao: AuthDao;
  private readonly rounds: number;
  private readonly checker: Validator;
  
  constructor(dao: AuthDao, rounds: number) {
    this.dao = dao;
    this.checker = makeValidator(CMDS);
    this.rounds = rounds;
  }

  async register(user: RegisteringUser)
    : Promise<Errors.Result<RegisteredUser>>
  {
    const chk = this.checker.validate('register', user);
    if (!chk.isOk) return chk;
    const { loginId } = user;
    const loginIdResult = await this.dao.getByLoginId(loginId);
    if (loginIdResult.isOk === true) {
      const msg = `there is already a user for login ${loginId}`;
      return Errors.errResult(msg, { code: 'EXISTS' });
    }
    const passwordHash = await bcrypt.hash(user.password, this.rounds);
    const u = { passwordHash, ...user };
    delete u.password;
    return await this.dao.add(u);
  }

  async login(params: { loginId: string, password: string })
    : Promise<Errors.Result<RegisteredUser>>
  {
    const chk = this.checker.validate('login', params);
    if (!chk.isOk) return chk;
    const { loginId, password } = params;
    const u = await this.dao.getByLoginId(loginId);
    if (!u.isOk || !(await bcrypt.compare(password, u.val.passwordHash))) {
      return Errors.errResult(`invalid login`, { code: 'BAD_LOGIN' });
    }
    else {
      return u;
    }
  }

  async get(params: { userId: string })
    : Promise<Errors.Result<RegisteredUser>> 
  {
    const chk = this.checker.validate('get', params);
    if (!chk.isOk) return chk;
    const { userId } = params;
    return await this.dao.getByUserId(userId);
  }

  async query(params: { [key: string]: string|number })
    : Promise<Errors.Result<RegisteredUser[]>>
  {
    const chk = this.checker.validate('query', params);
    if (!chk.isOk) return chk;
    const result = await this.dao.query(chk.val);
    return result;
  }

  async remove(params: { userId: string }) : Promise<Errors.Result<void>> {
    const chk = this.checker.validate('remove', params);
    if (!chk.isOk) return chk;
    const { userId } = params;
    return await this.dao.remove(userId);
  }

  async update(params: { [key: string]: string })
    : Promise<Errors.Result<RegisteredUser>>
  {
    const chk = this.checker.validate('update', params);
    if (!chk.isOk) return chk;
    const updates = { ...params};
    delete updates.userId;
    return await this.dao.update(params.userId, updates);
  }

  async clear() {
    return await this.dao.clear();
  }

} // class AuthServices

const DEFAULT_BCRYPT_ROUNDS = 10;

const PW_RES = [ /\d/, /[A-Z]/, /[a-z]/, /\W/ ];
const MIN_PW_LEN = 8;

function chkPassword(pw: string) {
  if (/\s/.test(pw)) {
    return 'password cannot contain whitespace';
  }
  else if (pw.length < MIN_PW_LEN) {
    return `password must contain least ${MIN_PW_LEN} characters`;
  }
  else if (!PW_RES.every(re => re.test(pw))) {
    return `
      password must contain a one-or-more lowercase and uppercase
      alphabetic characters, a digit and a special character.
    `.replace(/\s+/g, ' ');
  }
  return '';
}

const CMDS = {
  register: {
    fields: {
      _id: { chk: () => `_id cannot be specified`,  },
      passwordHash: { chk: () => `passwordHash cannot be specified`,  },
      loginId: {
	chk: /[\w\-]+/,
	required: true,
      },
      firstName: {
	chk: /[\w\-\`\s\.]+/,
	required: true,
      },
      lastName: {
	chk: /[\w\-\`\s\.]+/,
	required: true,
      },
      password: {
	chk: (pw: string) => chkPassword(pw),
	required: true,
      },
    },
  },
  
  login: {
    fields: {
      loginId: { required: true, },
      password: { required: true, },
    },
  },
  
  get: {
    fields: {
      userId: { required: true, },
    },
  },

  query: {
    fields: {
      index: {
	chk: /\d+/,
	valFn: (v: string) => Number(v),
      },
      count: {
	chk: /\d+/,
	valFn: (v: string) => Number(v),
      },
    },
  },	
  
  remove: {
    fields: {
      userId: { required: true, },
    },
  },

  update: {
    fields: {
      userId: {	required: true,  },
      _id: { chk: () => `_id cannot be updated`,  },
      loginId: { chk: () => `loginId cannot be updated`,  },
      passwordHash: { chk: () => `passwordHash cannot be updated`,  },
      firstName: { chk: /[\w\-\`\s]+/,  },
      lastName: { chk: /[\w\-\`\s]+/, },
      password: { chk: (pw: string) => chkPassword(pw),  },
    },
  },
  
};

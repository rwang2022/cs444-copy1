import * as mongo from 'mongodb';

import { Errors } from 'cs544-js-utils';

import { User, RegisteredUser } from './user.js';

export async function makeAuthDao(dbUrl: string) {
  return await AuthDao.make(dbUrl);
}

type DbUser = RegisteredUser & { _id: string };

//options for new MongoClient()
const MONGO_OPTIONS = {
  ignoreUndefined: true,  //ignore undefined fields in queries
};

type NextId = { _id: string, count: number };

export class AuthDao {

  constructor(private readonly client: mongo.MongoClient,
	      private readonly users: mongo.Collection<DbUser>,
	      private readonly nextId: mongo.Collection<NextId>) {
  }

  static async make(dbUrl: string) : Promise<Errors.Result<AuthDao>> {
    try {
      const client =
	await (new mongo.MongoClient(dbUrl, MONGO_OPTIONS)).connect();
      const db = client.db();
      const users = db.collection<DbUser>(USERS_COLLECTION);
      const nextId = db.collection<NextId>(NEXT_ID_COLLECTION);
      await users.createIndex('loginId');
      return Errors.okResult(new AuthDao(client, users, nextId));
    }
    catch (error) {
      return Errors.errResult(error.message, 'DB');
    }
  }

  /** close off this DAO; implementing object is invalid after 
   *  call to close() 
   *
   *  Error Codes: 
   *    DB: a database error was encountered.
   */
  async close() : Promise<Errors.Result<void>> {
    try {
      await this.client.close();
      return Errors.VOID_RESULT;
    }
    catch (e) {
      return Errors.errResult(e.message, 'DB');
    }
  }

  /** add user.
   *  Error Codes: 
   *    DB: a database error was encountered.
   */
  async add(user: User) : Promise<Errors.Result<RegisteredUser>> {
    const userId = await this.#nextUserId();
    const registeredUser: RegisteredUser = { userId, ...user };
    const dbObj = { ...registeredUser, _id: userId, };
    try {
      const collection = this.users;
      await collection.insertOne(dbObj);
    }
    catch (e) {
      return Errors.errResult(e.message, 'DB');
    }
    return Errors.okResult(registeredUser);
  }

  /** retrieve user by userId.
   *
   *  Error codes:
   *    NOT_FOUND: no user found for userId
   *    DB: a database error.
   */
  async getByUserId(userId: string) : Promise<Errors.Result<RegisteredUser>> {
    try {
      const collection = this.users;
      const projection = { _id: false };
      const user = await collection.findOne({_id: userId}, {projection});
      if (user) {
	return Errors.okResult(user);
      }
      else {
	return Errors.errResult(`no user for id '${userId}'`,
				{ code: 'NOT_FOUND' });
      }
    }
    catch (e) {
      return Errors.errResult(e.message, 'DB');
    }
  }

  /** retrieve user by loginId.
   *
   *  Error codes:
   *    NOT_FOUND: no user found for userId
   *    DB: a database error.
   */
  async getByLoginId(loginId: string) : Promise<Errors.Result<RegisteredUser>> {
    try {
      const collection = this.users;
      const projection = { _id: false };
      const user = await collection.findOne({loginId}, {projection});
      if (user) {
	return Errors.okResult(user);
      }
      else {
	return Errors.errResult(`no user for id '${loginId}'`,
				{ code: 'NOT_FOUND' });
      }
    }
    catch (e) {
      return Errors.errResult(e.message, 'DB');
    }
  }

  /** return list of all users which match filter.  It is not an error
   *  if no users match.
   *
   *  Error codes:
   *    DB: a database error.
   */
  async query(filter: { [key: string]: string|number})
    : Promise<Errors.Result<RegisteredUser[]>>
  {
    try {
      const index: number = filter.index as number ?? 0;
      const count: number = filter.count as number ?? DEFAULT_COUNT;
      const collection = this.users;
      const q: { [key: string]: string } = {};
      for (const [k, v] of Object.entries(filter)) {
	if (typeof v === 'string') q[k] = v;
      }
      if (q.userId) q._id = q.userId;
      const projection = { _id: false };
      const cursor = await collection.find(q, {projection});
      const entries = await cursor
        .sort({loginId: 1}).skip(index).limit(count).toArray();
      return Errors.okResult(entries);
    }
    catch (e) {
      return Errors.errResult(e.message, 'DB');
    }
  }

  /** remove user specified userId.
   *
   *  Error codes:
   *    NOT_FOUND: no user found for userId
   *    DB: a database error.
   */
  async remove(userId: string) : Promise<Errors.Result<void>> {
    try {
      const collection = this.users;
      const delResult = await collection.deleteOne({_id: userId});
      if (!delResult) {
	return Errors.errResult(`unexpected falsy DeleteResult`, {code: 'DB'});
      }
      else if (delResult.deletedCount === 0) {
	const msg = `no user for userId ${userId}`;
	return Errors.errResult(msg, { code: 'NOT_FOUND' });
      }
      else if (delResult.deletedCount !== 1) {
	const msg = `expected 1 deletion; got ${delResult.deletedCount}`;
	return Errors.errResult(msg, 'DB');
      }
      else {
	return Errors.VOID_RESULT;
      }
    }
    catch (e) {
      return Errors.errResult(e.message, 'DB');
    }
  }

  /** add updates to user specified userId.
   *
   *  Error codes:
   *    NOT_FOUND: no user found for userId
   *    DB: a database error.
   */
  async update(userId: string, updates: {[key:string]: string})
    : Promise<Errors.Result<RegisteredUser>>
  {
    try {
      const collection = this.users;
      const updateOp = {$set: updates};
      const updateOpts = {
	projection: { _id: false },
	returnDocument: mongo.ReturnDocument.AFTER
      };
      const updateResult =
	await collection.findOneAndUpdate({_id: userId}, updateOp, updateOpts);
      if (!updateResult) {
	return Errors.errResult(`unexpected falsy UpdateResult`, {code: 'DB'});
      }
      else if (!updateResult.value) {
	const msg = `no user for userId ${userId}`;
	return Errors.errResult(msg, { code: 'NOT_FOUND' });
      }
      else {
	return Errors.okResult(updateResult.value);
      }
    }
    catch (e) {
      console.error(e);
      return Errors.errResult(e.message, 'DB');
    }
  }


  /** clear all data in this DAO.
   *
   *  Error Codes: 
   *    DB: a database error was encountered.
   */
  async clear() : Promise<Errors.Result<void>> {
    try {
      await this.users.deleteMany({});
      return Errors.VOID_RESULT;
    }
    catch (e) {
      return Errors.errResult(e.message, 'DB');
    }
  }
 
  async #nextUserId() : Promise<string> {
    const query = { _id: NEXT_ID_KEY };
    const update = { $inc: { [NEXT_ID_KEY]: 1 } };
    const options =
      { upsert: true, returnDocument: mongo.ReturnDocument.AFTER };
    const ret =  await this.nextId.findOneAndUpdate(query, update, options);
    const seq = ret.value[NEXT_ID_KEY];
    return String(seq) + Math.random().toFixed(RAND_LEN).replace(/^0\./, '_');
  }

} //class AuthDao

const USERS_COLLECTION = 'users';
const DEFAULT_COUNT = 5;

const NEXT_ID_COLLECTION = 'nextId';
const NEXT_ID_KEY = 'count';
const RAND_LEN = 2;

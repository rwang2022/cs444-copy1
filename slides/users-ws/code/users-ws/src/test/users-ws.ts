import { App, serve } from '../lib/users-ws.js';
import * as Envelope from '../lib/response-envelopes.js';

import STATUS from 'http-status';

import supertest from 'supertest';

import { assert, expect } from 'chai';


import { TestUsers, MemDbServer, AuthServices, makeAuthServices, User }
  from 'users-auth';

import { Errors as E } from 'cs444-js-utils';


type RegisteredUser = User.RegisteredUser;

const BASE = '/users';


describe('user web services', () => {
  
  let memDbServer : MemDbServer.MemDbServer;
  let authServices : AuthServices;
  let ws: ReturnType<typeof supertest>;

  beforeEach(async function () {
    memDbServer = await MemDbServer.startMemDbServer();
    const servicesResult = await makeAuthServices(memDbServer.uri);
    assert(servicesResult.isOk === true);
    authServices = servicesResult.val;
    const app: App = serve(authServices, { base: BASE}).app;
    ws = supertest(app);
  });
  
  afterEach(async function () {
    await authServices.close();
    await memDbServer.stop();
  });


  it('must successfully add a user', async () => {
    const url = BASE;
    const res =
      await ws.post(url)
	.set('Content-Type', 'application/json')
        .send(USERS[0]);
    expect(res.status).to.equal(STATUS.CREATED);
    expect(res.body?.kind).to.equal(Envelope.SELF_LINKED);
    const id = res.body.result.id;
    expect(id).to.be.a('string');
    expect(res.headers.location).to.equal(`${url}/${id}`);
    const links = res.body?.result?._links;
    expect(links?.self?.href).to.equal(`${url}/${id}`);
  });

  it('must error CONFLICT if adding an existing user', async () => {
    const url = BASE;
    const res1 =
      await ws.post(url)
	.set('Content-Type', 'application/json')
        .send(USERS[0]);
    expect(res1.status).to.equal(STATUS.CREATED);
    expect(res1.body?.kind).to.equal(Envelope.SELF_LINKED);
    expect(res1.body.result.id).to.be.a('string');
    const res2 =
      await ws.post(url)
	.set('Content-Type', 'application/json')
        .send(USERS[0]);
    expect(res2.status).to.equal(STATUS.CONFLICT);
    expect(res2.body?.kind).to.equal(Envelope.ERROR);
    expect(res2.body.errors?.[0]?.options?.code).to.equal('E_EXISTS');
  });
  
  it('should retrieve previously added users', async () => {
    const url = BASE;
    const userIds = [];
    for (const u of USERS) {
      const res =
	await ws.post(url)
	  .set('Content-Type', 'application/json')
          .send(u);
      expect(res.status).to.equal(STATUS.CREATED);
      expect(res.body?.kind).to.equal('selfLinkedResult');
      expect(res.body.result.id).to.be.a('string');
      const userId = res.body.result.id;
      userIds.push(userId);
    }
    expect(userIds).to.have.length(USERS.length);
    for (const userId of userIds) {
      const res = await ws.get(`${url}/${userId}`);
      expect(res.body.kind).to.equal(Envelope.SELF_LINKED);
      expect(res.body.result.id).to.be.a('string');
      expect(res.body.result.id).to.equal(userId);
    }
  });

  it('should error NOT_FOUND when retrieving with bad userId', async () => {
    const url = BASE;
    const userIds = [];
    for (const u of USERS) {
      const res =
	await ws.post(url)
	  .set('Content-Type', 'application/json')
          .send(u);
      expect(res.status).to.equal(STATUS.CREATED);
      expect(res.body?.kind).to.equal(Envelope.SELF_LINKED);
      expect(res.body.result.id).to.be.a('string');
      const userId = res.body.result.id;
      userIds.push(userId);
    }
    expect(userIds).to.have.length(USERS.length);
    for (const userId of userIds) {
      const res = await ws.get(`${url}/${userId}x`);
      expect(res.status).to.equal(STATUS.NOT_FOUND);
      expect(res.body?.kind).to.equal(Envelope.ERROR);
      expect(res.body?.status).to.equal(STATUS.NOT_FOUND);
      expect(res.body.errors?.[0]?.options?.code).to.equal('E_NOT_FOUND');
    }
  });

  it('should error BAD_REQUEST when adding user with bad values', async () => {
    const url = BASE;
    for (const [field, value] of BAD_VALS) {
      const user = { ...USERS[0], [field]: value };
      const res =
	await ws.post(url)
	  .set('Content-Type', 'application/json')
          .send(user);
      expect(res.status).to.equal(STATUS.BAD_REQUEST);
      expect(res.body?.kind).to.equal(Envelope.ERROR);
      expect(res.body.errors?.[0]?.options?.code).to.equal('E_BAD_VAL');
    }
  });
  
  it('should error BAD_REQUEST on missing fields', async () => {
    const url = BASE;
    const fields = new Set<keyof typeof USERS[0]>([ 'email', 'firstName',
						    'lastName', 'password']);
    for (const field of fields) {
      const user = { ...USERS[0] };
      delete user[field];
      const res =
	await ws.post(url)
	  .set('Content-Type', 'application/json')
          .send(user);
      expect(res.status).to.equal(STATUS.BAD_REQUEST);
      expect(res.body?.kind).to.equal(Envelope.ERROR);
      expect(res.body.errors?.[0]?.options?.code).to.equal('E_MISSING');
    }
  });
  
  it('should update previously registered users without errors', async () => {
    const url = BASE;
    const users = [];
    for (const u of USERS) {
      const res =
	await ws.post(url)
	  .set('Content-Type', 'application/json')
          .send(u);
      expect(res.status).to.equal(STATUS.CREATED);
      expect(res.body?.kind).to.equal(Envelope.SELF_LINKED);
      expect(res.body.result.id).to.be.a('string');
      users.push(res.body.result);
    }
    expect(users).to.have.length(USERS.length);
    for (const user of users) {
      const firstName = user.firstName + 'x';
      const u = { ...user, firstName };
      const res =
	await ws.patch(`${url}/${u.id}`)
	  .set('Content-Type', 'application/json')
          .send({firstName});
      expect(res.status).to.equal(STATUS.OK);
      expect(res.body?.kind).to.equal(Envelope.SELF_LINKED);
      expect(res.body.result).to.deep.equal(u);
    }
  });
  
  it('should error NOT_FOUND if deleting user with bad userId', async () => {
    const url = BASE;
    const userIds = [];
    for (const u of USERS) {
      const res =
	await ws.post(url)
	  .set('Content-Type', 'application/json')
          .send(u);
      expect(res.status).to.equal(STATUS.CREATED);
      expect(res.body?.kind).to.equal(Envelope.SELF_LINKED);
      expect(res.body.result.id).to.be.a('string');
      const userId = res.body.result.id;
      userIds.push(userId);
    }
    expect(userIds).to.have.length(USERS.length);
    for (const userId of userIds) {
      const res = await ws.patch(`${url}/${userId}x`)
	.set('Content-Type', 'application/json')
        .send({firstName: 'xxx'});
      expect(res.status).to.equal(STATUS.NOT_FOUND);
      expect(res.body?.kind).to.equal(Envelope.ERROR);
      expect(res.body.errors?.[0]?.options?.code).to.equal('E_NOT_FOUND');
    }
  });

  it('should error BAD_REQUEST on updating user with bad value', async () => {
    const url = BASE;
    const user = USERS[0];
    const res1 =
      await ws.post(url)
	.set('Content-Type', 'application/json')
        .send(user);
    expect(res1.status).to.equal(STATUS.CREATED);
    expect(res1.body?.kind).to.equal(Envelope.SELF_LINKED);
    expect(res1.body.result.id).to.be.a('string');
    const userId = res1.body.result.id;
    const firstName = user.firstName + ')';
    const res2 =
      await ws.patch(`${url}/${userId}`)
	.set('Content-Type', 'application/json')
        .send({firstName});
    expect(res2.status).to.equal(STATUS.BAD_REQUEST);
    expect(res2.body?.kind).to.equal(Envelope.ERROR);
    expect(res2.body.errors?.[0]?.options?.code).to.equal('E_BAD_VAL');
  });
  
  
  it('should deleting existing users', async () => {
    const url = BASE;
    const userIds = [];
    for (const u of USERS) {
      const res =
	await ws.post(url)
	  .set('Content-Type', 'application/json')
          .send(u);
      expect(res.status).to.equal(STATUS.CREATED);
      expect(res.body?.kind).to.equal(Envelope.SELF_LINKED);
      expect(res.body.result.id).to.be.a('string');
      const userId = res.body.result.id;
      userIds.push(userId);
    }
    expect(userIds).to.have.length(USERS.length);
    for (const userId of userIds) {
      const res1 = await ws.delete(`${url}/${userId}`);
      expect(res1.status).to.equal(STATUS.OK);
      expect(res1.body?.kind).to.equal(Envelope.UNLINKED);
      const res2 = await ws.get(`${url}/${userId}`);
      expect(res2.status).to.equal(STATUS.NOT_FOUND);
      expect(res2.body?.kind).to.equal(Envelope.ERROR);
      expect(res2.body.errors?.[0]?.options?.code).to.equal('E_NOT_FOUND');
    }
  });

  it('should error NOT_FOUND if deleting user with bad userId', async () => {
    const url = BASE;
    const userIds = [];
    for (const u of USERS) {
      const res =
	await ws.post(url)
	  .set('Content-Type', 'application/json')
          .send(u);
      expect(res.status).to.equal(STATUS.CREATED);
      expect(res.body?.kind).to.equal(Envelope.SELF_LINKED);
      expect(res.body.result.id).to.be.a('string');
      const userId = res.body.result.id;
      userIds.push(userId);
    }
    expect(userIds).to.have.length(USERS.length);
    for (const userId of userIds) {
      const res = await ws.delete(`${url}/${userId}x`);
      expect(res.status).to.equal(STATUS.NOT_FOUND);
      expect(res.body?.kind).to.equal(Envelope.ERROR);
      expect(res.body.errors?.[0]?.options?.code).to.equal('E_NOT_FOUND');
    }
  });

  it('should query users respecting offset and limit', async () => {
    const url = BASE;
    const users = [];
    for (const u of USERS) {
      const res =
	await ws.post(url)
	  .set('Content-Type', 'application/json')
          .send(u);
      expect(res.status).to.equal(STATUS.CREATED);
      expect(res.body?.kind).to.equal(Envelope.SELF_LINKED);
      expect(res.body.result.id).to.be.a('string');
      users.push(res.body.result);
    }
    expect(users.length).to.equal(USERS.length);
    const [offset, limit] = [2, 4];
    const url1 = `${url}?offset=${offset}&limit=${limit}`;
    const res = await ws.get(url1);
    expect(res.status).to.equal(STATUS.OK);
    expect(res.body?.kind).to.equal(Envelope.PAGED);
    const users1 = res.body.result;
    expect(users1).to.have.length(limit);
    const expected =
      [...users]
	.sort((u1, u2) => u1.email.localeCompare(u2.email))
	.slice(offset, offset + limit);
    expect(users1).to.deep.equal(expected);
  });
  
  it('should query users respecting filter, offset and limit', async () => {
    const url = BASE;
    const users = [];
    for (const u of USERS) {
      const res =
	await ws.post(url)
	  .set('Content-Type', 'application/json')
          .send(u);
      expect(res.status).to.equal(STATUS.CREATED);
      expect(res.body?.kind).to.equal(Envelope.SELF_LINKED);
      expect(res.body.result.id).to.be.a('string');
      users.push(res.body.result);
    }
    expect(users.length).to.equal(USERS.length);
    const [offset, limit] = [2, 3];
    const url1 = `${url}?lastName=smith&offset=${offset}&limit=${limit}`;
    const res = await ws.get(url1);
    expect(res.status).to.equal(STATUS.OK);
    expect(res.body?.kind).to.equal(Envelope.PAGED);
    const users1 = res.body.result;
    expect(users1).to.have.length(limit);
    const expected = 
      users.sort((u1, u2) => u1.email.localeCompare(u2.email))
	.filter(u => u.lastName === 'smith')
	.slice(offset, offset + limit);
    expect(users1).to.deep.equal(expected);
  });
  
});

const PASSWORD = 'Abcd1234!';

const PW = {
  password: PASSWORD,
  confirmPassword: PASSWORD,
};

const USERS = TestUsers.map(u0 => {
  const u = { ...u0, ...PW, };
  return u;
});

const BAD_VALS = [
  [ 'email', 'zerksis+', ],
  [ 'firstName', 'zerksis(' ],
  [ 'lastName', 'zerksis)' ],
  [ 'password', 'Abcd12344', ],
  [ 'password', 'Abcd12!', ],
  [ 'password', 'abcd1234!' ],
  [ 'password', 'abcdefgh!' ],
];


  

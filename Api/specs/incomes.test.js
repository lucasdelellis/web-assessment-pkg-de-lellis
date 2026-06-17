const supertest = require('supertest');

const app = require('../app');
const db = require('../db/connect-test');
const User = require('../models/user');
const Income = require('../models/income');
const { genereteAuthToken } = require('../helpers/auth');

jest.setTimeout(30000);

const agent = supertest.agent(app);

let owner;
let ownerToken;
let otherUser;
let otherUserToken;
let superuser;
let superuserToken;
let ownerIncome;
let otherIncome;

beforeAll(async () => await db.connect());
beforeEach(async () => {
  await db.clear();

  const OwnerCreation = async () => {
    owner = await new User({
      email: 'owner@meblabs.com',
      password: 'testtest',
      name: 'Owner',
      lastname: 'User',
      roles: ['user'],
      lang: 'EN',
      active: true
    }).save();

    ownerToken = genereteAuthToken(owner).token;
  };

  const OtherUserCreation = async () => {
    otherUser = await new User({
      email: 'other@meblabs.com',
      password: 'testtest',
      name: 'Other',
      lastname: 'User',
      roles: ['user'],
      lang: 'EN',
      active: true
    }).save();

    otherUserToken = genereteAuthToken(otherUser).token;
  };

  const SuperuserCreation = async () => {
    superuser = await new User({
      email: 'superuser@meblabs.com',
      password: 'testtest',
      name: 'Super',
      lastname: 'User',
      roles: ['superuser'],
      lang: 'EN',
      active: true
    }).save();

    superuserToken = genereteAuthToken(superuser).token;
  };

  const IncomesCreation = async () => {
    ownerIncome = await new Income({
      description: 'Owner income',
      category: 'Salary',
      amount: 1200.0,
      user: { id: owner._id }
    }).save();

    otherIncome = await new Income({
      description: 'Other income',
      category: 'Freelance',
      amount: 340.0,
      user: { id: otherUser._id }
    }).save();
  };

  await OwnerCreation();
  await OtherUserCreation();
  await SuperuserCreation();
  await IncomesCreation();
});
afterEach(async () => await jest.clearAllMocks());
afterAll(async () => await db.close());

describe('POST /incomes', () => {
  test('Owner creates an income with auto-assigned user_id', () =>
    agent
      .post('/incomes')
      .set('Cookie', `accessToken=${ownerToken}`)
      .send({ description: 'New income', category: 'Salary', amount: 99.99 })
      .expect(200)
      .then(res => {
        expect(res.body).toMatchObject({
          description: 'New income',
          category: 'Salary',
          amount: 99.99,
          user: { id: owner.id }
        });
        expect(res.body._id).toBeDefined();
        expect(res.body.createdAt).toBeDefined();
      }));

  test('Missing fields return 400', () =>
    agent
      .post('/incomes')
      .set('Cookie', `accessToken=${ownerToken}`)
      .send({})
      .expect(400)
      .then(res => expect(res.body.error).toBe(201)));

  test('Amount equal to 0 returns 400', () =>
    agent
      .post('/incomes')
      .set('Cookie', `accessToken=${ownerToken}`)
      .send({ description: 'Bad', category: 'X', amount: 0 })
      .expect(400)
      .then(res => expect(res.body.error).toBe(200)));

  test('Empty category returns 400', () =>
    agent
      .post('/incomes')
      .set('Cookie', `accessToken=${ownerToken}`)
      .send({ description: 'Bad', category: '', amount: 1 })
      .expect(400)
      .then(res => expect(res.body.error).toBe(200)));

  test('Description over 100 chars returns 400', () =>
    agent
      .post('/incomes')
      .set('Cookie', `accessToken=${ownerToken}`)
      .send({ description: 'a'.repeat(101), category: 'X', amount: 1 })
      .expect(400)
      .then(res => expect(res.body.error).toBe(200)));
});

describe('GET /incomes/:id', () => {
  test('Owner can read their own income', () =>
    agent
      .get(`/incomes/${ownerIncome.id}`)
      .set('Cookie', `accessToken=${ownerToken}`)
      .expect(200)
      .then(res =>
        expect(res.body).toMatchObject({
          _id: ownerIncome.id,
          description: 'Owner income',
          category: 'Salary',
          amount: 1200.0,
          user: { id: owner.id }
        })
      ));

  test('Superuser can read another users income', () =>
    agent
      .get(`/incomes/${ownerIncome.id}`)
      .set('Cookie', `accessToken=${superuserToken}`)
      .expect(200)
      .then(res => expect(res.body._id).toBe(ownerIncome.id)));

  test('Other user cannot read someone elses income', () =>
    agent.get(`/incomes/${ownerIncome.id}`).set('Cookie', `accessToken=${otherUserToken}`).expect(401));

  test('Invalid ObjectId format returns 400', () =>
    agent
      .get('/incomes/invalid-id')
      .set('Cookie', `accessToken=${ownerToken}`)
      .expect(400)
      .then(res => expect(res.body.error).toBe(200)));
});

describe('GET /incomes', () => {
  test('Returns only the authenticated users incomes', () =>
    agent
      .get('/incomes?sorter=createdAt')
      .set('Cookie', `accessToken=${ownerToken}`)
      .expect(200)
      .then(res => {
        expect(res.body).toHaveLength(1);
        expect(res.body[0]._id).toBe(ownerIncome.id);
      }));

  test('Superuser returns all incomes', () =>
    agent
      .get('/incomes?sorter=createdAt')
      .set('Cookie', `accessToken=${superuserToken}`)
      .expect(200)
      .then(res => {
        expect(res.body).toHaveLength(2);
        expect(res.body.map(e => e._id).sort()).toEqual([ownerIncome.id, otherIncome.id].sort());
      }));

  test('Superuser can filter by userId', () =>
    agent
      .get(`/incomes?userId=${otherUser.id}&sorter=createdAt`)
      .set('Cookie', `accessToken=${superuserToken}`)
      .expect(200)
      .then(res => {
        expect(res.body).toHaveLength(1);
        expect(res.body[0]._id).toBe(otherIncome.id);
      }));

  test('Regular user cannot use userId filter', () =>
    agent
      .get(`/incomes?userId=${otherUser.id}&sorter=createdAt`)
      .set('Cookie', `accessToken=${ownerToken}`)
      .expect(200)
      .then(res => {
        expect(res.body).toHaveLength(1);
        expect(res.body[0]._id).toBe(ownerIncome.id);
      }));
});

describe('PATCH /incomes/:id', () => {
  test('Owner can update their own income', () =>
    agent
      .patch(`/incomes/${ownerIncome.id}`)
      .set('Cookie', `accessToken=${ownerToken}`)
      .send({ description: 'Updated income', amount: 20 })
      .expect(200)
      .then(res =>
        expect(res.body).toMatchObject({
          _id: ownerIncome.id,
          description: 'Updated income',
          amount: 20,
          category: 'Salary'
        })
      ));

  test('Superuser can update another users income', () =>
    agent
      .patch(`/incomes/${ownerIncome.id}`)
      .set('Cookie', `accessToken=${superuserToken}`)
      .send({ category: 'Updated' })
      .expect(200)
      .then(res => expect(res.body.category).toBe('Updated')));

  test('Other user cannot update someone elses income', () =>
    agent
      .patch(`/incomes/${ownerIncome.id}`)
      .set('Cookie', `accessToken=${otherUserToken}`)
      .send({ amount: 1 })
      .expect(401));

  test('Invalid update payload returns 400', () =>
    agent
      .patch(`/incomes/${ownerIncome.id}`)
      .set('Cookie', `accessToken=${ownerToken}`)
      .send({ extraField: 'not-allowed' })
      .expect(400)
      .then(res => expect(res.body.error).toBe(202)));
});

describe('DELETE /incomes/:id', () => {
  test('Owner can soft-delete their own income', async () => {
    await agent
      .delete(`/incomes/${ownerIncome.id}`)
      .set('Cookie', `accessToken=${ownerToken}`)
      .expect(200)
      .then(res => expect(res.body.message).toBe('Income deleted successfully'));

    return agent.get(`/incomes/${ownerIncome.id}`).set('Cookie', `accessToken=${ownerToken}`).expect(404);
  });

  test('Superuser can soft-delete another users income', async () => {
    await agent.delete(`/incomes/${ownerIncome.id}`).set('Cookie', `accessToken=${superuserToken}`).expect(200);

    return agent.get(`/incomes/${ownerIncome.id}`).set('Cookie', `accessToken=${superuserToken}`).expect(404);
  });

  test('Other user cannot delete someone elses income', () =>
    agent.delete(`/incomes/${ownerIncome.id}`).set('Cookie', `accessToken=${otherUserToken}`).expect(401));
});

const supertest = require('supertest');

const app = require('../app');
const db = require('../db/connect-test');
const User = require('../models/user');
const Expense = require('../models/expense');
const { genereteAuthToken } = require('../helpers/auth');

jest.setTimeout(30000);

const agent = supertest.agent(app);

let owner;
let ownerToken;
let otherUser;
let otherUserToken;
let superuser;
let superuserToken;
let ownerExpense;
let otherExpense;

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

  const ExpensesCreation = async () => {
    ownerExpense = await new Expense({
      description: 'Owner expense',
      category: 'Food',
      amount: 12.5,
      user: { id: owner._id }
    }).save();

    otherExpense = await new Expense({
      description: 'Other expense',
      category: 'Travel',
      amount: 34.0,
      user: { id: otherUser._id }
    }).save();
  };

  await OwnerCreation();
  await OtherUserCreation();
  await SuperuserCreation();
  await ExpensesCreation();
});
afterEach(async () => await jest.clearAllMocks());
afterAll(async () => await db.close());

describe('POST /expenses', () => {
  test('Owner creates an expense with auto-assigned user_id', () =>
    agent
      .post('/expenses')
      .set('Cookie', `accessToken=${ownerToken}`)
      .send({ description: 'New expense', category: 'Office', amount: 99.99 })
      .expect(200)
      .then(res => {
        expect(res.body).toMatchObject({
          description: 'New expense',
          category: 'Office',
          amount: 99.99,
          user: { id: owner.id }
        });
        expect(res.body._id).toBeDefined();
        expect(res.body.createdAt).toBeDefined();
      }));

  test('Missing fields return 400', () =>
    agent
      .post('/expenses')
      .set('Cookie', `accessToken=${ownerToken}`)
      .send({})
      .expect(400)
      .then(res => expect(res.body.error).toBe(201)));

  test('Amount equal to 0 returns 400', () =>
    agent
      .post('/expenses')
      .set('Cookie', `accessToken=${ownerToken}`)
      .send({ description: 'Bad', category: 'X', amount: 0 })
      .expect(400)
      .then(res => expect(res.body.error).toBe(200)));

  test('Empty category returns 400', () =>
    agent
      .post('/expenses')
      .set('Cookie', `accessToken=${ownerToken}`)
      .send({ description: 'Bad', category: '', amount: 1 })
      .expect(400)
      .then(res => expect(res.body.error).toBe(200)));

  test('Description over 100 chars returns 400', () =>
    agent
      .post('/expenses')
      .set('Cookie', `accessToken=${ownerToken}`)
      .send({ description: 'a'.repeat(101), category: 'X', amount: 1 })
      .expect(400)
      .then(res => expect(res.body.error).toBe(200)));
});

describe('GET /expenses/:id', () => {
  test('Owner can read their own expense', () =>
    agent
      .get(`/expenses/${ownerExpense.id}`)
      .set('Cookie', `accessToken=${ownerToken}`)
      .expect(200)
      .then(res =>
        expect(res.body).toMatchObject({
          _id: ownerExpense.id,
          description: 'Owner expense',
          category: 'Food',
          amount: 12.5,
          user: { id: owner.id }
        })
      ));

  test('Superuser can read another users expense', () =>
    agent
      .get(`/expenses/${ownerExpense.id}`)
      .set('Cookie', `accessToken=${superuserToken}`)
      .expect(200)
      .then(res => expect(res.body._id).toBe(ownerExpense.id)));

  test('Other user cannot read someone elses expense', () =>
    agent.get(`/expenses/${ownerExpense.id}`).set('Cookie', `accessToken=${otherUserToken}`).expect(401));

  test('Invalid ObjectId format returns 400', () =>
    agent
      .get('/expenses/invalid-id')
      .set('Cookie', `accessToken=${ownerToken}`)
      .expect(400)
      .then(res => expect(res.body.error).toBe(200)));
});

describe('GET /expenses', () => {
  test('Returns only the authenticated users expenses', () =>
    agent
      .get('/expenses?sorter=createdAt')
      .set('Cookie', `accessToken=${ownerToken}`)
      .expect(200)
      .then(res => {
        expect(res.body).toHaveLength(1);
        expect(res.body[0]._id).toBe(ownerExpense.id);
      }));

  test('Superuser returns all expenses', () =>
    agent
      .get('/expenses?sorter=createdAt')
      .set('Cookie', `accessToken=${superuserToken}`)
      .expect(200)
      .then(res => {
        expect(res.body).toHaveLength(2);
        expect(res.body.map(e => e._id).sort()).toEqual([ownerExpense.id, otherExpense.id].sort());
      }));

  test('Superuser can filter by userId', () =>
    agent
      .get(`/expenses?userId=${otherUser.id}&sorter=createdAt`)
      .set('Cookie', `accessToken=${superuserToken}`)
      .expect(200)
      .then(res => {
        expect(res.body).toHaveLength(1);
        expect(res.body[0]._id).toBe(otherExpense.id);
      }));

  test('Regular user cannot use userId filter', () =>
    agent
      .get(`/expenses?userId=${otherUser.id}&sorter=createdAt`)
      .set('Cookie', `accessToken=${ownerToken}`)
      .expect(200)
      .then(res => {
        expect(res.body).toHaveLength(1);
        expect(res.body[0]._id).toBe(ownerExpense.id);
      }));
});

describe('PATCH /expenses/:id', () => {
  test('Owner can update their own expense', () =>
    agent
      .patch(`/expenses/${ownerExpense.id}`)
      .set('Cookie', `accessToken=${ownerToken}`)
      .send({ description: 'Updated expense', amount: 20 })
      .expect(200)
      .then(res =>
        expect(res.body).toMatchObject({
          _id: ownerExpense.id,
          description: 'Updated expense',
          amount: 20,
          category: 'Food'
        })
      ));

  test('Superuser can update another users expense', () =>
    agent
      .patch(`/expenses/${ownerExpense.id}`)
      .set('Cookie', `accessToken=${superuserToken}`)
      .send({ category: 'Updated' })
      .expect(200)
      .then(res => expect(res.body.category).toBe('Updated')));

  test('Other user cannot update someone elses expense', () =>
    agent
      .patch(`/expenses/${ownerExpense.id}`)
      .set('Cookie', `accessToken=${otherUserToken}`)
      .send({ amount: 1 })
      .expect(401));

  test('Invalid update payload returns 400', () =>
    agent
      .patch(`/expenses/${ownerExpense.id}`)
      .set('Cookie', `accessToken=${ownerToken}`)
      .send({ extraField: 'not-allowed' })
      .expect(400)
      .then(res => expect(res.body.error).toBe(202)));
});

describe('DELETE /expenses/:id', () => {
  test('Owner can soft-delete their own expense', async () => {
    await agent
      .delete(`/expenses/${ownerExpense.id}`)
      .set('Cookie', `accessToken=${ownerToken}`)
      .expect(200)
      .then(res => expect(res.body.message).toBe('Expense deleted successfully'));

    return agent.get(`/expenses/${ownerExpense.id}`).set('Cookie', `accessToken=${ownerToken}`).expect(404);
  });

  test('Superuser can soft-delete another users expense', async () => {
    await agent.delete(`/expenses/${ownerExpense.id}`).set('Cookie', `accessToken=${superuserToken}`).expect(200);

    return agent.get(`/expenses/${ownerExpense.id}`).set('Cookie', `accessToken=${superuserToken}`).expect(404);
  });

  test('Other user cannot delete someone elses expense', () =>
    agent.delete(`/expenses/${ownerExpense.id}`).set('Cookie', `accessToken=${otherUserToken}`).expect(401));
});

const Expense = require('../models/expense');
const { SendData, ServerError, NotFound, Unauthorized } = require('../helpers/response');
const getter = require('../helpers/getter');
const { canGetExpense, canUpdateExpense, canDeleteExpense } = require('../rbac/expenses');

module.exports.create = async (req, { locals: { user } }, next) => {
  try {
    const expense = new Expense({
      ...req.body,
      user: { id: user.id }
    });

    expense.__history = {
      user: user.id,
      event: 'create',
      method: 'create'
    };

    await expense.save();

    return next(SendData(expense.response()));
  } catch (err) {
    return next(ServerError(err));
  }
};

module.exports.getById = async ({ params: { id } }, { locals: { user } }, next) => {
  try {
    const expense = await canGetExpense(user, id);
    if (expense === null) return next(NotFound());
    if (!expense) return next(Unauthorized());

    return next(SendData(expense.response()));
  } catch (err) {
    return next(ServerError(err));
  }
};

module.exports.getByUser = async (req, res, next) => {
  try {
    const query = {};

    if (res.locals.grants.type !== 'any') {
      query['user.id'] = res.locals.user.id;
    } else if (req.query.userId) {
      query['user.id'] = req.query.userId;
    }

    const data = await getter(Expense, query, req, res);

    return next(SendData(data));
  } catch (err) {
    return next(ServerError(err));
  }
};

module.exports.update = async ({ params: { id }, body }, { locals: { user } }, next) => {
  try {
    const expense = await canUpdateExpense(user, id);
    if (expense === null) return next(NotFound());
    if (!expense) return next(Unauthorized());

    Object.assign(expense, body);

    expense.__history = {
      event: 'update',
      method: 'patch',
      user: user.id
    };

    await expense.save();

    return next(SendData(expense.response()));
  } catch (err) {
    return next(ServerError(err));
  }
};

module.exports.delete = async ({ params: { id } }, { locals: { user } }, next) => {
  try {
    const expense = await canDeleteExpense(user, id);
    if (expense === null) return next(NotFound());
    if (!expense) return next(Unauthorized());

    expense.__history = {
      event: 'delete',
      method: 'delete',
      user: user.id
    };

    await expense.softDelete();

    return next(SendData({ message: 'Expense deleted successfully' }));
  } catch (err) {
    return next(ServerError(err));
  }
};

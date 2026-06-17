const Income = require('../models/income');
const { SendData, ServerError, NotFound, Unauthorized } = require('../helpers/response');
const getter = require('../helpers/getter');
const { canGetIncome, canUpdateIncome, canDeleteIncome } = require('../rbac/incomes');

module.exports.create = async (req, { locals: { user } }, next) => {
  try {
    const income = new Income({
      ...req.body,
      user: { id: user.id }
    });

    income.__history = {
      user: user.id,
      event: 'create',
      method: 'create'
    };

    await income.save();

    return next(SendData(income.response()));
  } catch (err) {
    return next(ServerError(err));
  }
};

module.exports.getById = async ({ params: { id } }, { locals: { user } }, next) => {
  try {
    const income = await canGetIncome(user, id);
    if (income === null) return next(NotFound());
    if (!income) return next(Unauthorized());

    return next(SendData(income.response()));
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

    const data = await getter(Income, query, req, res);

    return next(SendData(data));
  } catch (err) {
    return next(ServerError(err));
  }
};

module.exports.update = async ({ params: { id }, body }, { locals: { user } }, next) => {
  try {
    const income = await canUpdateIncome(user, id);
    if (income === null) return next(NotFound());
    if (!income) return next(Unauthorized());

    Object.assign(income, body);

    income.__history = {
      event: 'update',
      method: 'patch',
      user: user.id
    };

    await income.save();

    return next(SendData(income.response()));
  } catch (err) {
    return next(ServerError(err));
  }
};

module.exports.delete = async ({ params: { id } }, { locals: { user } }, next) => {
  try {
    const income = await canDeleteIncome(user, id);
    if (income === null) return next(NotFound());
    if (!income) return next(Unauthorized());

    income.__history = {
      event: 'delete',
      method: 'delete',
      user: user.id
    };

    await income.softDelete();

    return next(SendData({ message: 'Income deleted successfully' }));
  } catch (err) {
    return next(ServerError(err));
  }
};

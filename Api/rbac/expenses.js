const Expense = require('../models/expense');

const expenseRbac = async (caller, resourceId) => {
  const expense = await Expense.findById(resourceId);
  if (!expense) return null;

  if (caller.grants?.type === 'any' || caller.roles?.includes('superuser')) return expense;
  if (expense.user.id.toString() === caller.id?.toString()) return expense;

  return false;
};

module.exports.canGetExpense = (caller, resourceId) => expenseRbac(caller, resourceId);

module.exports.canUpdateExpense = (caller, resourceId) => expenseRbac(caller, resourceId);

module.exports.canDeleteExpense = (caller, resourceId) => expenseRbac(caller, resourceId);

const Income = require('../models/income');

const incomeRbac = async (caller, resourceId) => {
  const income = await Income.findById(resourceId);
  if (!income) return null;

  if (caller.grants?.type === 'any' || caller.roles?.includes('superuser')) return income;
  if (income.user.id.toString() === caller.id?.toString()) return income;

  return false;
};

module.exports.canGetIncome = (caller, resourceId) => incomeRbac(caller, resourceId);

module.exports.canUpdateIncome = (caller, resourceId) => incomeRbac(caller, resourceId);

module.exports.canDeleteIncome = (caller, resourceId) => incomeRbac(caller, resourceId);

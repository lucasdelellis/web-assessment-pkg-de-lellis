const getMonthKey = dateString => {
  const date = dateString ? new Date(dateString) : new Date();
  if (Number.isNaN(date.getTime())) return null;

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

const sumByMonth = items =>
  (items || []).reduce((acc, item) => {
    const month = getMonthKey(item.createdAt);
    if (!month) return acc;

    acc[month] = (acc[month] || 0) + (Number(item.amount) || 0);
    return acc;
  }, {});

export const buildMonthlySummary = (incomes, expenses) => {
  const incomeByMonth = sumByMonth(incomes);
  const expenseByMonth = sumByMonth(expenses);

  const allMonths = new Set([...Object.keys(incomeByMonth), ...Object.keys(expenseByMonth)]);

  return Array.from(allMonths)
    .sort()
    .map(month => ({
      month,
      income: incomeByMonth[month] || 0,
      expense: expenseByMonth[month] || 0
    }));
};

export const formatMonthLabel = monthKey => {
  if (!monthKey) return '';
  const [year, month] = monthKey.split('-');
  return `${month}/${year}`;
};

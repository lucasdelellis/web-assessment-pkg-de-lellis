import { theme } from 'antd';
import { useTranslation } from 'react-i18next';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import config from '../../config';
import { formatMonthLabel } from '../../helpers/monthlySummary';

const { useToken } = theme;

const currencyFormatter = value =>
  new Intl.NumberFormat(config.defaultCostFormat, {
    style: 'currency',
    currency: config.defaultCurrency
  }).format(value);

const MonthlyBarChart = ({ data }) => {
  const { t } = useTranslation();
  const { token } = useToken();

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, left: 16, bottom: 8 }}>
        <CartesianGrid stroke={token.colorBorder} strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="month"
          tick={{ fill: token.colorText }}
          tickFormatter={formatMonthLabel}
          axisLine={{ stroke: token.colorBorder }}
          tickLine={{ stroke: token.colorBorder }}
        />
        <YAxis
          tick={{ fill: token.colorText }}
          tickFormatter={currencyFormatter}
          axisLine={{ stroke: token.colorBorder }}
          tickLine={{ stroke: token.colorBorder }}
        />
        <Tooltip
          formatter={value => [currencyFormatter(value)]}
          labelFormatter={label => formatMonthLabel(label)}
          contentStyle={{
            backgroundColor: token.colorBgElevated,
            borderColor: token.colorBorder,
            color: token.colorText
          }}
        />
        <Legend />
        <Bar dataKey="income" name={t('incomes:title')} fill={token.colorPrimary} radius={[4, 4, 0, 0]} />
        <Bar dataKey="expense" name={t('expenses:title')} fill={token.colorError} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default MonthlyBarChart;

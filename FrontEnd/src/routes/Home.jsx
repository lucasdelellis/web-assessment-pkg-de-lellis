import { useCallback, useEffect, useState } from 'react';
import { Card, Empty, Result } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBook } from '@fortawesome/free-solid-svg-icons';
import { useTranslation } from 'react-i18next';

import ContentPanel from '../components/core/layout/ContentPanel';
import MonthlyBarChart from '../components/charts/MonthlyBarChart';
import Api from '../helpers/core/Api';
import { buildMonthlySummary } from '../helpers/monthlySummary';

const Home = () => {
  const { t } = useTranslation();
  const [summaryData, setSummaryData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSummary = useCallback(async () => {
    setLoading(true);
    try {
      const [incomesRes, expensesRes] = await Promise.all([Api.get('/incomes'), Api.get('/expenses')]);

      const incomes = incomesRes.data || [];
      const expenses = expensesRes.data || [];

      setSummaryData(buildMonthlySummary(incomes, expenses));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const hasData = summaryData.length > 0;

  return (
    <ContentPanel title="Fullstack Test" loading={loading}>
      <Card title={t('common.monthlyOverview')} className="mt-4">
        {hasData ? (
          <div className="h-96 w-full">
            <MonthlyBarChart data={summaryData} />
          </div>
        ) : (
          <Empty description={t('common:noData')} />
        )}
      </Card>
    </ContentPanel>
  );
};

export default Home;

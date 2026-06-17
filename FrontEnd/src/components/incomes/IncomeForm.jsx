import { useEffect } from 'react';
import { Form, Input } from 'antd';
import { useTranslation } from 'react-i18next';

import CostInput from '../core/controls/CostInput';

const IncomeForm = ({ form, editingIncome }) => {
  const { t } = useTranslation();

  useEffect(() => {
    if (editingIncome) {
      form.setFieldsValue({
        description: editingIncome.description,
        category: editingIncome.category,
        amount: editingIncome.amount
      });
    } else {
      form.resetFields();
    }
  }, [editingIncome, form]);

  return (
    <Form form={form} layout="vertical">
      <Form.Item name="description" label={t('incomes:description')} rules={[{ required: true, max: 100 }]}>
        <Input maxLength={100} />
      </Form.Item>
      <Form.Item name="category" label={t('incomes:category')} rules={[{ required: true }]}>
        <Input />
      </Form.Item>
      <Form.Item name="amount" label={t('incomes:amount')} rules={[{ required: true, type: 'number', min: 0.01 }]}>
        <CostInput centsBased={false} min={0.01} style={{ width: '100%' }} />
      </Form.Item>
    </Form>
  );
};

export default IncomeForm;

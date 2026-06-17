import { useEffect } from 'react';
import { Form, Input } from 'antd';
import { useTranslation } from 'react-i18next';

import CostInput from '../core/controls/CostInput';

const ExpenseForm = ({ form, editingExpense }) => {
  const { t } = useTranslation();

  useEffect(() => {
    if (editingExpense) {
      form.setFieldsValue({
        description: editingExpense.description,
        category: editingExpense.category,
        amount: editingExpense.amount
      });
    } else {
      form.resetFields();
    }
  }, [editingExpense, form]);

  return (
    <Form form={form} layout="vertical">
      <Form.Item name="description" label={t('expenses:description')} rules={[{ required: true, max: 100 }]}>
        <Input maxLength={100} />
      </Form.Item>
      <Form.Item name="category" label={t('expenses:category')} rules={[{ required: true }]}>
        <Input />
      </Form.Item>
      <Form.Item name="amount" label={t('expenses:amount')} rules={[{ required: true, type: 'number', min: 0.01 }]}>
        <CostInput centsBased={false} min={0.01} style={{ width: '100%' }} />
      </Form.Item>
    </Form>
  );
};

export default ExpenseForm;

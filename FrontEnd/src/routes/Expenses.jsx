import { useState, useEffect, useCallback } from 'react';
import { Modal, Form } from 'antd';
import { useTranslation } from 'react-i18next';

import config from '../config';
import ContentPanel from '../components/core/layout/ContentPanel';
import Table from '../components/core/table/Table';
import ExpenseForm from '../components/expenses/ExpenseForm';
import Api from '../helpers/core/Api';

const Expenses = () => {
  const { t } = useTranslation();
  const [form] = Form.useForm();

  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const res = await Api.get('/expenses');
      console.log(res);
      setExpenses(res.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const openModal = expense => {
    setEditingExpense(expense || null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingExpense(null);
    form.resetFields();
  };

  const handleSave = () => {
    form
      .validateFields()
      .then(values => {
        const request = editingExpense
          ? Api.patch(`/expenses/${editingExpense._id}`, values)
          : Api.post('/expenses', values);

        return request.then(() => {
          fetchExpenses();
          closeModal();
        });
      })
      .catch(() => {});
  };

  const handleDelete = record => Api.delete(`/expenses/${record._id}`).then(fetchExpenses);

  const formatAmount = amount => {
    if (amount === undefined || amount === null) return '';
    return new Intl.NumberFormat(config.defaultCostFormat, {
      style: 'currency',
      currency: config.defaultCurrency
    }).format(amount);
  };

  const columns = [
    {
      title: t('expenses:description'),
      dataIndex: 'description',
      key: 'description'
    },
    {
      title: t('expenses:category'),
      dataIndex: 'category',
      key: 'category'
    },
    {
      title: t('expenses:amount'),
      dataIndex: 'amount',
      key: 'amount',
      render: amount => formatAmount(amount)
    }
  ];

  return (
    <ContentPanel title={t('expenses:title')}>
      <Table
        rowKey="_id"
        dataSource={expenses}
        loading={loading}
        columns={columns}
        pagination={false}
        locale={{ emptyText: t('expenses:noExpenses') }}
        addForm={{
          onClick: () => openModal(null)
        }}
        editCancelButtonOnRow
        onEdit={record => openModal(record)}
        deleteSaveButtonOnRow
        onDelete={handleDelete}
      />
      <Modal
        title={editingExpense ? t('expenses:editExpense') : t('expenses:newExpense')}
        open={isModalOpen}
        onOk={handleSave}
        onCancel={closeModal}
        destroyOnClose
      >
        <ExpenseForm form={form} editingExpense={editingExpense} />
      </Modal>
    </ContentPanel>
  );
};

export default Expenses;

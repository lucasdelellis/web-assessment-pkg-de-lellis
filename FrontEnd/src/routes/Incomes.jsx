import { useState, useEffect, useCallback } from 'react';
import { Modal, Form } from 'antd';
import { useTranslation } from 'react-i18next';

import config from '../config';
import ContentPanel from '../components/core/layout/ContentPanel';
import Table from '../components/core/table/Table';
import IncomeForm from '../components/incomes/IncomeForm';
import Api from '../helpers/core/Api';

const Incomes = () => {
  const { t } = useTranslation();
  const [form] = Form.useForm();

  const [incomes, setIncomes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIncome, setEditingIncome] = useState(null);

  const fetchIncomes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await Api.get('/incomes');
      console.log(res);
      setIncomes(res.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchIncomes();
  }, [fetchIncomes]);

  const openModal = income => {
    setEditingIncome(income || null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingIncome(null);
    form.resetFields();
  };

  const handleSave = () => {
    form
      .validateFields()
      .then(values => {
        const request = editingIncome
          ? Api.patch(`/incomes/${editingIncome._id}`, values)
          : Api.post('/incomes', values);

        return request.then(() => {
          fetchIncomes();
          closeModal();
        });
      })
      .catch(() => {});
  };

  const handleDelete = record => Api.delete(`/incomes/${record._id}`).then(fetchIncomes);

  const formatAmount = amount => {
    if (amount === undefined || amount === null) return '';
    return new Intl.NumberFormat(config.defaultCostFormat, {
      style: 'currency',
      currency: config.defaultCurrency
    }).format(amount);
  };

  const columns = [
    {
      title: t('incomes:description'),
      dataIndex: 'description',
      key: 'description'
    },
    {
      title: t('incomes:category'),
      dataIndex: 'category',
      key: 'category'
    },
    {
      title: t('incomes:amount'),
      dataIndex: 'amount',
      key: 'amount',
      render: amount => formatAmount(amount)
    }
  ];

  return (
    <ContentPanel title={t('incomes:title')}>
      <Table
        rowKey="_id"
        dataSource={incomes}
        loading={loading}
        columns={columns}
        pagination={false}
        locale={{ emptyText: t('incomes:noIncomes') }}
        addForm={{
          onClick: () => openModal(null)
        }}
        editCancelButtonOnRow
        onEdit={record => openModal(record)}
        deleteSaveButtonOnRow
        onDelete={handleDelete}
      />
      <Modal
        title={editingIncome ? t('incomes:editIncome') : t('incomes:newIncome')}
        open={isModalOpen}
        onOk={handleSave}
        onCancel={closeModal}
        destroyOnClose
      >
        <IncomeForm form={form} editingIncome={editingIncome} />
      </Modal>
    </ContentPanel>
  );
};

export default Incomes;

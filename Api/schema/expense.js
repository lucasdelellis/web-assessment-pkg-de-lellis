module.exports = {
  createExpense: {
    $id: 'createExpense',
    type: 'object',
    properties: {
      description: { type: 'string', maxLength: 100 },
      category: { type: 'string', minLength: 1 },
      amount: { type: 'number', exclusiveMinimum: 0 }
    },
    required: ['description', 'category', 'amount'],
    additionalProperties: false
  },
  updateExpense: {
    $id: 'updateExpense',
    type: 'object',
    properties: {
      description: { type: 'string', maxLength: 100 },
      category: { type: 'string', minLength: 1 },
      amount: { type: 'number', exclusiveMinimum: 0 }
    },
    additionalProperties: false
  },
  expenseId: {
    $id: 'expenseId',
    type: 'object',
    properties: {
      id: { $ref: 'objectId' }
    }
  }
};

module.exports = {
  createIncome: {
    $id: 'createIncome',
    type: 'object',
    properties: {
      description: { type: 'string', maxLength: 100 },
      category: { type: 'string', minLength: 1 },
      amount: { type: 'number', exclusiveMinimum: 0 }
    },
    required: ['description', 'category', 'amount'],
    additionalProperties: false
  },
  updateIncome: {
    $id: 'updateIncome',
    type: 'object',
    properties: {
      description: { type: 'string', maxLength: 100 },
      category: { type: 'string', minLength: 1 },
      amount: { type: 'number', exclusiveMinimum: 0 }
    },
    additionalProperties: false
  },
  incomeId: {
    $id: 'incomeId',
    type: 'object',
    properties: {
      id: { $ref: 'objectId' }
    }
  }
};

const mongoose = require('mongoose');
const softDelete = require('../helpers/softDelete');
const dbFields = require('../helpers/dbFields');
const mongooseHistory = require('../helpers/mongooseHistory');

const { Schema } = mongoose;

const schema = Schema(
  {
    description: {
      type: String,
      required: true,
      maxlength: 100,
      trim: true
    },
    category: {
      type: String,
      required: true,
      trim: true
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01
    },
    user: {
      _id: false,
      id: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
      }
    }
  },
  { timestamps: true }
);

schema.plugin(softDelete);
schema.plugin(dbFields, {
  fields: {
    public: ['_id', 'description', 'category', 'amount', 'user', 'createdAt'],
    listing: ['_id', 'description', 'category', 'amount', 'user', 'createdAt']
  }
});

schema.plugin(
  mongooseHistory({
    mongoose,
    modelName: 'expenses_h',
    userCollection: 'User',
    userFieldName: 'user',
    noDiffSaveOnMethods: []
  })
);

module.exports = mongoose.models.Expense || mongoose.model('Expense', schema);

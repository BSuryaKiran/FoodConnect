const mongoose = require('mongoose');

const replySchema = new mongoose.Schema({
  sender: String,
  senderRole: String,
  message: String,
  createdAt: String
}, { _id: false });

const reportSchema = new mongoose.Schema({
  clientId: {
    type: String,
    index: true
  },
  category: {
    type: String,
    required: true
  },
  subCategory: {
    type: String,
    required: true
  },
  priority: {
    type: String,
    default: 'medium'
  },
  message: {
    type: String,
    required: true
  },
  reporterName: String,
  reporterEmail: {
    type: String,
    index: true
  },
  reporterRole: String,
  reporterOrganization: String,
  status: {
    type: String,
    default: 'Open'
  },
  replies: [replySchema]
}, {
  timestamps: true
});

module.exports = mongoose.model('Report', reportSchema);

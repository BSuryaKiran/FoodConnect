const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
  clientId: {
    type: String,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.Mixed
  },
  userEmail: {
    type: String
  },
  donorName: {
    type: String
  },
  donorEmail: {
    type: String,
    index: true
  },
  foodType: {
    type: String,
    required: true
  },
  quantity: {
    type: String,
    required: true
  },
  unit: {
    type: String,
    default: 'kg'
  },
  expiryDate: {
    type: String
  },
  location: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  status: {
    type: String,
    default: 'available'
  },
  claimedBy: {
    type: String
  },
  claimedByEmail: {
    type: String
  },
  claimedAt: {
    type: String
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Donation', donationSchema);

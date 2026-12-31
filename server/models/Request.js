const mongoose = require('mongoose');

const contributionSchema = new mongoose.Schema({
  donorName: String,
  donorEmail: String,
  donorPhone: String,
  donorOrganization: String,
  donorAddress: String,
  quantity: Number,
  unit: String,
  sourceDonationId: mongoose.Schema.Types.Mixed,
  contributedAt: String
}, { _id: false });

const requestSchema = new mongoose.Schema({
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
  ownerEmail: {
    type: String,
    index: true
  },
  ownerName: {
    type: String
  },
  organization: {
    type: String,
    required: true
  },
  email: {
    type: String
  },
  phone: String,
  address: {
    type: String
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
  fulfilledQuantity: {
    type: Number,
    default: 0
  },
  contributions: [contributionSchema],
  urgency: {
    type: String,
    default: 'medium'
  },
  beneficiaries: {
    type: Number,
    default: 0
  },
  description: String,
  pickupPreference: {
    type: String,
    default: 'delivery'
  },
  storageCapacity: mongoose.Schema.Types.Mixed,
  distance: {
    type: Number,
    default: 5
  },
  deliveryFee: {
    type: Number,
    default: 0
  },
  deliveryFeePaid: {
    type: Boolean,
    default: false
  },
  paymentMethod: String,
  paymentDate: String,
  status: {
    type: String,
    default: 'Pending'
  },
  dateRequested: {
    type: String
  },
  matchedDonors: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Request', requestSchema);

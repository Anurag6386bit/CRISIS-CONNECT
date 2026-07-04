const mongoose = require('mongoose');

const donationDetailsSchema = new mongoose.Schema(
  {
    accountHolderName: { type: String, required: true },
    bankName: { type: String, required: true },
    accountNumber: { type: String, required: true },
    ifscCode: { type: String, required: true },
    upiId: { type: String },
    qrCodeImage: { type: String }, // path to uploaded QR image

    // only one record should really be "live" at a time - admin updates it in place
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('DonationDetails', donationDetailsSchema);
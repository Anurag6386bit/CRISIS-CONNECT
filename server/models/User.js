const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    mobile: { type: String, required: true },
    role: {
      type: String,
      enum: ['admin', 'public', 'volunteer'],
      default: 'public',
    },

    // volunteer-specific fields - only relevant when role is 'volunteer'
    // kept on the same schema rather than a separate collection because
    // a public user can upgrade to volunteer without needing a new account
    locality: { type: String, trim: true },
    skills: [{
      type: String,
      enum: ['driver', 'cooking', 'medical', 'bike', 'general help'],
    }],
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// hash password before saving, but only if it was actually changed
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

// never send the password hash back in API responses
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
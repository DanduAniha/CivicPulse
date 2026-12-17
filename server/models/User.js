const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name must be less than or equal to 50 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*\.\w{2,}$/, 'Please fill a valid email address'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters'],
    select: false, // never return password in queries by default
  },
  role: {
    type: String,
    enum: ['citizen', 'admin', 'departmentOfficer'],
    default: 'citizen',
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active',
  },
  department: {
    type: String, // only meaningful for departmentOfficer
    enum: ['roads', 'sanitation', 'water', 'streetlights', 'drainage', null],
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
},
{
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Virtual for full name (optional)
userSchema.virtual('fullName').get(function () {
  return this.name || 'Unnamed User';
});

module.exports = mongoose.model('User', userSchema);

const mongoose = require('mongoose');

const COMPLAINT_CATEGORIES = [
  'roads',
  'garbage',
  'water_leakage',
  'streetlights',
  'drainage',
  'other',
];

const COMPLAINT_STATUSES = ['open', 'in_review', 'resolved', 'closed'];

const SEVERITY_BASE = {
  roads: 30,
  garbage: 25,
  water_leakage: 40,
  streetlights: 20,
  drainage: 35,
  other: 15,
};

const statusHistorySchema = new mongoose.Schema({
  status: {
    type: String,
    enum: COMPLAINT_STATUSES,
    required: true,
  },
  changedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  changedAt: {
    type: Date,
    default: Date.now,
  },
  note: String,
  resolutionPhotos: {
    type: [String],
    default: undefined,
  },
}, { _id: false });

const complaintSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [120, 'Title must be less than or equal to 120 characters'],
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [2000, 'Description must be less than or equal to 2000 characters'],
  },
  reporter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  category: {
    type: String,
    enum: COMPLAINT_CATEGORIES,
    required: [true, 'Category is required'],
    default: 'other',
  },
  // Embedded GeoJSON Point directly in Complaint.
  // Coordinates are OPTIONAL when a human-readable address is supplied
  // (address-only complaints are supported in Phase C); when present they
  // must be a valid [longitude, latitude] pair.
  location: {
    type: {
      type: String,
      enum: ['Point'],
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      default: undefined,
      validate: {
        validator: function (v) {
          if (v === undefined || v === null || v.length === 0) return true;
          return v.length === 2 &&
            v[0] >= -180 && v[0] <= 180 &&
            v[1] >= -90 && v[1] <= 90;
        },
        message: 'Coordinates must be [longitude, latitude] within valid ranges',
      },
    },
  },
  // Human-readable location. Entered by the citizen manually, or populated
  // from reverse geocoding of their GPS fix (always editable before submit).
  address: {
    line: { type: String, trim: true, maxlength: [200, 'Address line must be at most 200 characters'], default: '' },
    locality: { type: String, trim: true, maxlength: [100, 'Locality must be at most 100 characters'], default: '' },
    city: { type: String, trim: true, maxlength: [100, 'City must be at most 100 characters'], default: '' },
    state: { type: String, trim: true, maxlength: [100, 'State must be at most 100 characters'], default: '' },
    landmark: { type: String, trim: true, maxlength: [200, 'Landmark must be at most 200 characters'], default: '' },
  },
  photos: [{
    type: String,
    trim: true,
  }],
  status: {
    type: String,
    enum: COMPLAINT_STATUSES,
    default: 'open',
  },
  priorityScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  assignedDepartment: {
    type: String,
    enum: ['roads', 'sanitation', 'water', 'streetlights', 'drainage', null],
    default: null,
  },
  duplicateOf: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Complaint',
    default: null,
  },
  voteCount: {
    type: Number,
    default: 0,
    min: 0,
  },
  feedback: {
    type: new mongoose.Schema({
      rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
        validate: Number.isInteger,
      },
      comment: {
        type: String,
        trim: true,
        maxlength: 500,
        default: '',
      },
      submittedAt: {
        type: Date,
        default: Date.now,
      },
    }, { _id: false }),
    default: undefined,
    select: false,
  },
  statusHistory: [statusHistorySchema],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// 2dsphere index on location for geospatial queries.
// Sparse so address-only complaints (no location field) are skipped by the
// index instead of failing MongoDB's GeoJSON extraction (code 16755).
complaintSchema.index({ location: '2dsphere' }, { sparse: true });

// Other useful indexes
complaintSchema.index({ reporter: 1, status: 1, createdAt: -1 });
complaintSchema.index({ assignedDepartment: 1 });
complaintSchema.index({ duplicateOf: 1 });
complaintSchema.index({ category: 1, status: 1 });

// Virtual for severity base score
complaintSchema.virtual('severityBase').get(function () {
  return SEVERITY_BASE[this.category] || SEVERITY_BASE.other;
});

// Static method: calculate priority score
complaintSchema.statics.calculatePriorityScore = function (complaint) {
  const severity = SEVERITY_BASE[complaint.category] || SEVERITY_BASE.other;
  const votes = complaint.voteCount || 0;
  const ageHours = (Date.now() - complaint.createdAt.getTime()) / (1000 * 60 * 60);
  // Age factor: up to 10 points based on age (capped at 72 hours)
  const ageFactor = Math.min(ageHours / 7.2, 10);
  // Vote factor: 2 points per vote, capped at 30
  const voteFactor = Math.min(votes * 2, 30);
  const score = Math.min(severity + voteFactor + ageFactor, 100);
  return Math.round(score);
};

// Instance method: update priority score
complaintSchema.methods.updatePriorityScore = function () {
  this.priorityScore = this.constructor.calculatePriorityScore(this);
  return this.priorityScore;
};

// Instance method: add status history entry
complaintSchema.methods.addStatusHistory = function (status, changedBy, note = '') {
  this.statusHistory.push({ status, changedBy, note });
  this.status = status;
  return this;
};

module.exports = mongoose.model('Complaint', complaintSchema);
module.exports.COMPLAINT_CATEGORIES = COMPLAINT_CATEGORIES;
module.exports.COMPLAINT_STATUSES = COMPLAINT_STATUSES;
module.exports.SEVERITY_BASE = SEVERITY_BASE;

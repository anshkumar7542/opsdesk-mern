import mongoose from 'mongoose';

export const SEVERITY_VALUES = ['low', 'medium', 'high', 'critical'];
export const STATUS_VALUES = ['open', 'investigating', 'resolved', 'closed'];

const noteSchema = new mongoose.Schema(
  {
    author: {
      type: String,
      required: [true, 'Note author is required'],
      trim: true,
      maxlength: [80, 'Author name cannot exceed 80 characters'],
    },
    message: {
      type: String,
      required: [true, 'Note message is required'],
      trim: true,
      maxlength: [1000, 'Note message cannot exceed 1000 characters'],
    },
    type: {
      type: String,
      enum: ['comment', 'status_change', 'system'],
      default: 'comment',
    },
  },
  {
    timestamps: true,
  }
);

const incidentSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      index: true,
      uppercase: true,
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Incident title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    service: {
      type: String,
      required: [true, 'Affected service is required'],
      trim: true,
      maxlength: [60, 'Service name cannot exceed 60 characters'],
      index: true,
    },
    severity: {
      type: String,
      enum: {
        values: SEVERITY_VALUES,
        message: `Severity must be one of: ${SEVERITY_VALUES.join(', ')}`,
      },
      default: 'medium',
      index: true,
    },
    status: {
      type: String,
      enum: {
        values: STATUS_VALUES,
        message: `Status must be one of: ${STATUS_VALUES.join(', ')}`,
      },
      default: 'open',
      index: true,
    },
    assignee: {
      type: String,
      trim: true,
      maxlength: [80, 'Assignee name cannot exceed 80 characters'],
      default: 'Unassigned',
    },
    environment: {
      type: String,
      enum: ['production', 'staging', 'development'],
      default: 'production',
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 6 && arr.every((tag) => tag.length <= 24),
        message: 'Up to 6 tags allowed, each at most 24 characters',
      },
    },
    notes: {
      type: [noteSchema],
      default: [],
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Compound index to speed up common filtered listings
incidentSchema.index({ status: 1, severity: 1, createdAt: -1 });
incidentSchema.index({
  title: 'text',
  description: 'text',
  service: 'text',
  assignee: 'text',
  key: 'text',
});

// Generate a human-readable incident key (e.g., OPS-4821) if absent
incidentSchema.pre('validate', function assignKey(next) {
  if (!this.key) {
    const suffix = Math.floor(1000 + Math.random() * 9000);
    const tail = Date.now().toString(36).slice(-2).toUpperCase();
    this.key = `OPS-${suffix}${tail}`;
  }
  next();
});

// Keep resolvedAt synchronized with status transitions
incidentSchema.pre('save', function syncResolvedAt(next) {
  if (this.isModified('status')) {
    if (this.status === 'resolved' || this.status === 'closed') {
      if (!this.resolvedAt) {
        this.resolvedAt = new Date();
      }
    } else {
      this.resolvedAt = null;
    }
  }
  next();
});

const Incident = mongoose.model('Incident', incidentSchema);

export default Incident;


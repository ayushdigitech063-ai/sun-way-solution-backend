const mongoose = require('mongoose');

const subServiceSchema = new mongoose.Schema(
  {
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      lowercase: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

subServiceSchema.index({ service: 1, name: 1 }, { unique: true });
subServiceSchema.index({ service: 1, slug: 1 }, { unique: true });

module.exports =
  mongoose.models.SubService || mongoose.model('SubService', subServiceSchema);

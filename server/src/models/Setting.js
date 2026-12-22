import mongoose from 'mongoose';

export const DEFAULT_MONTHLY_BUDGET = 25000;

const settingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'default',
    },
    monthlyBudget: {
      type: Number,
      required: true,
      min: [0, 'Monthly budget cannot be negative'],
      max: [100000000, 'Monthly budget exceeds the allowed limit'],
      default: DEFAULT_MONTHLY_BUDGET,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const Setting = mongoose.model('Setting', settingSchema);

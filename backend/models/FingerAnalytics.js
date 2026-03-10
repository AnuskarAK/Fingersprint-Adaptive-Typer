import mongoose from 'mongoose';

const fingerStatsSchema = new mongoose.Schema({
  accuracy: { type: Number, default: 0 },
  avgDelayMs: { type: Number, default: 0 },
  totalStrokes: { type: Number, default: 0 },
  errorCount: { type: Number, default: 0 }
}, { _id: false });

const fingerAnalyticsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true // One analytics document per user that gets constantly updated
  },
  leftPinky: { type: fingerStatsSchema, default: () => ({}) },
  leftRing: { type: fingerStatsSchema, default: () => ({}) },
  leftMiddle: { type: fingerStatsSchema, default: () => ({}) },
  leftIndex: { type: fingerStatsSchema, default: () => ({}) },
  rightIndex: { type: fingerStatsSchema, default: () => ({}) },
  rightMiddle: { type: fingerStatsSchema, default: () => ({}) },
  rightRing: { type: fingerStatsSchema, default: () => ({}) },
  rightPinky: { type: fingerStatsSchema, default: () => ({}) },
  thumbs: { type: fingerStatsSchema, default: () => ({}) }
}, { timestamps: true });

export default mongoose.model('FingerAnalytics', fingerAnalyticsSchema);

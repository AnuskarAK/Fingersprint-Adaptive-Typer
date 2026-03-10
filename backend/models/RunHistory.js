import mongoose from 'mongoose';

const keystrokeEventSchema = new mongoose.Schema({
  char: { type: String, required: true },       // The character expected to be typed
  typed: { type: String, required: true },      // What the user actually typed
  timeOffsetMs: { type: Number, required: true }, // Milliseconds since the start of the race
  isCorrect: { type: Boolean, required: true },
  finger: { type: String, required: true }      // e.g., 'leftPinky', 'rightIndex'
}, { _id: false });

const runHistorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  textId: { type: mongoose.Schema.Types.ObjectId, ref: 'PracticeText' }, // Nullable if AI generated one-off
  
  mode: { type: String, enum: ['standard', 'code', 'ai-generated', 'multiplayer'], required: true },
  
  // Final aggregated stats for quick querying
  wpm: { type: Number, required: true },
  accuracy: { type: Number, required: true },
  durationMs: { type: Number, required: true },
  
  // Time-series data for Ghost Replay
  keystrokes: [keystrokeEventSchema],
  
  isPersonalBest: { type: Boolean, default: false } // Flag to quickly fetch ghosts for standard texts
}, { timestamps: true });

export default mongoose.model('RunHistory', runHistorySchema);

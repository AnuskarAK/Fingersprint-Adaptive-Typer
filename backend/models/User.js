import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['admin', 'user'],
    default: 'user'
  },
  friendsList: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  highestWpm: {
    type: Number,
    default: 0
  },
  averageAccuracy: {
    type: Number,
    default: 0
  },
  averageWpm: {
    type: Number,
    default: 0
  },
  totalRaces: {
    type: Number,
    default: 0
  },
  weakWords: {
    type: Map,
    of: Number,
    default: {}
  },
  settings: {
    theme: { type: String, enum: ['glass-dark', 'glass-light', 'neon-cyber'], default: 'glass-dark' },
    asmrAudioEnabled: { type: Boolean, default: true },
    mechanicalKeySwitchType: { type: String, enum: ['blue-clicky', 'red-linear', 'brown-tactile'], default: 'blue-clicky' }
  },
  refreshJWT: {
    type: String
  }
}, { timestamps: true });

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

export default mongoose.model('User', userSchema);

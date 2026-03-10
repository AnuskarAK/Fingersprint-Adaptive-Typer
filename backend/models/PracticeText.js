import mongoose from 'mongoose';

const practiceTextSchema = new mongoose.Schema({
  title: { type: String },
  content: { type: String, required: true },
  
  // The category of the text
  type: { 
    type: String, 
    enum: ['standard', 'code', 'ai-generated'], 
    required: true 
  },
  
  // Code mode specifics
  codeLanguage: { type: String }, // e.g., 'javascript', 'html', 'python'
  
  // AI specifics: What was the prompt used to generate this?
  aiPrompt: { type: String },
  
  difficulty: { type: Number, min: 1, max: 5 }, // Calculated complexity score
  timesPlayed: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model('PracticeText', practiceTextSchema);

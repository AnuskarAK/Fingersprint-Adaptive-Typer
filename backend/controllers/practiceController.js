import PracticeText from '../models/PracticeText.js';
import FingerAnalytics from '../models/FingerAnalytics.js';

// Base seed data for Code Mode
const CODE_SNIPPETS = [
  { language: 'javascript', content: 'const fetchUser = async (id) => {\n  const res = await api.get(`/users/${id}`);\n  return res.data;\n};' },
  { language: 'python', content: 'def calculate_fibonacci(n):\n    if n <= 1:\n        return n\n    return calculate_fibonacci(n-1) + calculate_fibonacci(n-2)' },
  { language: 'react', content: 'const Header = ({ title }) => {\n  return (\n    <header className="navbar">\n      <h1>{title}</h1>\n    </header>\n  );\n};' }
];

// @desc    Get a developer code snippet
// @route   GET /api/v1/practice/code
// @access  Public
export const getDeveloperText = async (req, res) => {
  try {
    // Attempt to grab from DB first
    let texts = await PracticeText.find({ type: 'code' });
    
    // Seed DB if empty
    if (texts.length === 0) {
      texts = await PracticeText.insertMany(
        CODE_SNIPPETS.map(snippet => ({
          title: `${snippet.language} Snippet`,
          content: snippet.content,
          type: 'code',
          codeLanguage: snippet.language
        }))
      );
    }

    // Pick a random snippet
    const randomText = texts[Math.floor(Math.random() * texts.length)];
    res.json(randomText);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Generate adaptive text targeting weak fingers
// @route   GET /api/v1/practice/adaptive
// @access  Private
export const getAdaptiveText = async (req, res) => {
  try {
    const analytics = await FingerAnalytics.findOne({ userId: req.user._id });
    
    if (!analytics || !analytics.fingers) {
      return res.status(400).json({ message: 'No analytics data available yet. Play a standard game first!' });
    }

    // Identify top 2 weakest fingers (lowest accuracy or highest errors)
    const fingers = Object.entries(analytics.fingers).filter(([key, val]) => key !== 'thumbs');
    fingers.sort((a, b) => a[1].accuracy - b[1].accuracy);
    
    const weakestFingers = fingers.slice(0, 2).map(f => f[0]);
    
    // Fallback dictionary map representing characters typed by specific fingers
    const rightPinkyWords = ['p', 'pop', 'pump', 'plump', 'pool', 'loop'];
    const leftPinkyWords = ['a', 'q', 'z', 'zap', 'aqua', 'quack', 'pizza'];
    // ... we would map all fingers to dictionaries in a robust system
    
    // For now, return a mock adaptive payload
    res.json({
      title: 'Adaptive Session',
      content: `Targeting your weak fingers: ${weakestFingers.join(', ')}. Keep practicing consistently to build muscle memory.`,
      type: 'standard'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Generate text via LLM
// @route   POST /api/v1/practice/ai
// @access  Public
export const getAIText = async (req, res) => {
  const { prompt } = req.body;
  
  if (!prompt) return res.status(400).json({ message: 'Prompt is required' });

  try {
    // Check cache first
    const cachedText = await PracticeText.findOne({ aiPrompt: prompt, type: 'ai-generated' });
    if (cachedText) {
      return res.json(cachedText);
    }

    // If an API key is present, we would call OpenAI/Gemini here.
    // For now, simulate LLM generation:
    const mockGeneratedContent = `This is a generated response concerning: ${prompt}. It is uniquely crafted to challenge your dynamic reading and typing speed.`;

    const newText = await PracticeText.create({
      title: `AI: ${prompt}`,
      content: mockGeneratedContent,
      type: 'ai-generated',
      aiPrompt: prompt
    });

    res.status(201).json(newText);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

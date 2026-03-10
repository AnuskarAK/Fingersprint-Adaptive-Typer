import FingerAnalytics from '../models/FingerAnalytics.js';
import User from '../models/User.js';

export const saveSessionData = async (req, res) => {
  try {
    const { keystrokeHistory } = req.body;
    
    console.log('--- NEW TYPING SESSION RECEIVED ---');
    console.log(`Total Keys Typed: ${keystrokeHistory.length}`);
    
    if (keystrokeHistory.length > 0) {
      console.log('Sample Keystrokes:');
      console.log(keystrokeHistory.slice(0, 3));
    }

    // Process weak words if user is logged in
    if (req.user && keystrokeHistory.length > 0) {
      const user = await User.findById(req.user._id);
      
      // We will rebuild the words to find mistakes. 
      // Since keystrokeHistory is an array of objects: { expectedChar, typedChar, isCorrect, delayMs }
      // It's easier if we just track errors on `expectedChar` if it's alphanumeric
      
      let currentWord = '';
      let wordHasError = false;

      for (const stroke of keystrokeHistory) {
        if (stroke.expectedChar === ' ' || stroke.expectedChar === '\n') {
          if (wordHasError && currentWord.length > 1) {
            const wordToSave = currentWord.toLowerCase().replace(/[^a-z0-9]/g, '');
            if (wordToSave) {
              const currentCount = user.weakWords.get(wordToSave) || 0;
              user.weakWords.set(wordToSave, currentCount + 1);
            }
          }
          currentWord = '';
          wordHasError = false;
        } else {
          currentWord += stroke.expectedChar;
          if (!stroke.isCorrect) {
            wordHasError = true;
          }
        }
      }
      
      // Check last word
      if (wordHasError && currentWord.length > 1) {
         const wordToSave = currentWord.toLowerCase().replace(/[^a-z0-9]/g, '');
         if (wordToSave) {
           const currentCount = user.weakWords.get(wordToSave) || 0;
           user.weakWords.set(wordToSave, currentCount + 1);
         }
      }

      await user.save();
    }

    res.status(200).json({
      success: true,
      message: 'Session data received successfully',
      dataCount: keystrokeHistory.length
    });
  } catch (error) {
    console.error('Save Session Data Error:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

export const getStats = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }
    const user = await User.findById(req.user._id);
    
    // Sort weak words map and return top 10
    const weakWordsArray = Array.from(user.weakWords || new Map()).map(([word, count]) => ({ word, count }));
    weakWordsArray.sort((a, b) => b.count - a.count);
    
    res.status(200).json({
      success: true,
      stats: {
        totalRaces: user.totalRaces,
        highestWpm: user.highestWpm,
        averageWpm: user.averageWpm,
        averageAccuracy: user.averageAccuracy,
        weakWords: weakWordsArray.slice(0, 10)
      }
    });

  } catch (error) {
    console.error('Get Stats Error:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

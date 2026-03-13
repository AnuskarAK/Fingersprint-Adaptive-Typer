export const COMMON_WORDS = [
  "the", "be", "to", "of", "and", "a", "in", "that", "have", "I", 
  "it", "for", "not", "on", "with", "he", "as", "you", "do", "at", 
  "this", "but", "his", "by", "from", "they", "we", "say", "her", "she", 
  "or", "an", "will", "my", "one", "all", "would", "there", "their", "what", 
  "so", "up", "out", "if", "about", "who", "get", "which", "go", "me", 
  "when", "make", "can", "like", "time", "no", "just", "him", "know", "take", 
  "people", "into", "year", "your", "good", "some", "could", "them", "see", "other", 
  "than", "then", "now", "look", "only", "come", "its", "over", "think", "also", 
  "back", "after", "use", "two", "how", "our", "work", "first", "well", "way", 
  "even", "new", "want", "because", "any", "these", "give", "day", "most", "us",
  "system", "program", "computer", "data", "information", "network", "software", "hardware", "internet", "website",
  "design", "development", "project", "management", "business", "company", "team", "client", "customer", "service",
  "product", "quality", "experience", "solution", "process", "strategy", "technology", "innovation", "success", "future",
  "learning", "education", "knowledge", "skill", "ability", "training", "practice", "method", "approach", "concept",
  "problem", "challenge", "opportunity", "decision", "result", "effect", "impact", "value", "benefit", "advantage",
  "important", "significant", "essential", "critical", "necessary", "required", "basic", "fundamental", "primary", "main",
  "different", "various", "multiple", "several", "common", "general", "specific", "particular", "individual", "personal",
  "create", "build", "develop", "improve", "increase", "reduce", "maintain", "support", "provide", "include",
  "require", "involve", "consider", "suggest", "explain", "describe", "understand", "determine", "identify", "analyze",
  "measure", "evaluate", "compare", "apply", "implement", "achieve", "complete", "finish", "start", "begin",
  "continue", "change", "update", "modify", "adapt", "adjust", "improve", "enhance", "optimize", "maximize",
  "always", "often", "sometimes", "rarely", "never", "usually", "generally", "frequently", "occasionally", "constantly",
  "quickly", "slowly", "easily", "hardly", "simply", "exactly", "completely", "totally", "entirely", "fully",
  "really", "very", "much", "many", "more", "most", "less", "least", "well", "better",
  "best", "worst", "good", "bad", "great", "small", "large", "big", "little", "long",
  "short", "high", "low", "early", "late", "old", "new", "young", "strong", "weak"
];

export const generateRandomText = (wordCount = 30) => {
  const words = [];
  for (let i = 0; i < wordCount; i++) {
    const randomIndex = Math.floor(Math.random() * COMMON_WORDS.length);
    words.push(COMMON_WORDS[randomIndex]);
  }
  return words.join(' ');
};

export const generateMeaningfulSentence = () => {
  const sentences = [
    "The quick brown fox jumps over the lazy dog.",
    "A journey of a thousand miles begins with a single step.",
    "To be or not to be, that is the question.",
    "All that glitters is not gold.",
    "Practice makes perfect when you are typing consistently.",
    "Success usually comes to those who are too busy to be looking for it.",
    "Don't judge each day by the harvest you reap but by the seeds that you plant.",
    "The future belongs to those who believe in the beauty of their dreams.",
    "It is during our darkest moments that we must focus to see the light.",
    "Whoever is happy will make others happy too.",
    "Do not go where the path may lead, go instead where there is no path and leave a trail.",
    "You will face many defeats in life, but never let yourself be defeated.",
    "The greatest glory in living lies not in never falling, but in rising every time we fall.",
    "In the end, it's not the years in your life that count. It's the life in your years.",
    "Never let the fear of striking out keep you from playing the game.",
    "Life is either a daring adventure or nothing at all.",
    "Many of life's failures are people who did not realize how close they were to success when they gave up.",
    "You have brains in your head. You have feet in your shoes. You can steer yourself any direction you choose."
  ];
  return sentences[Math.floor(Math.random() * sentences.length)].toLowerCase();
};

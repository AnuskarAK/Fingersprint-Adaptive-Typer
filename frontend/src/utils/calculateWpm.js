export const calculateWpm = (typedChars, timeMs) => {
  if (timeMs === 0 || typedChars === 0) return 0;
  
  const timeMinutes = timeMs / 60000;
  // Standard WPM: 5 characters = 1 word
  const words = typedChars / 5;
  return Math.round(words / timeMinutes);
};

export const calculateAccuracy = (totalTyped, errors) => {
  if (totalTyped === 0) return 100;
  
  const correct = totalTyped - errors;
  const accuracy = (correct / totalTyped) * 100;
  // Prevent negative accuracy if backspaces cause weird states
  return Math.max(0, Math.round(accuracy));
};

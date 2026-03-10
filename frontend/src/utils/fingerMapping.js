// Maps standard QWERTY keys to their intended typing finger.
// Standard touch-typing rules apply.

const FINGER_MAP = {
  // Left Pinky
  'q': 'leftPinky', 'a': 'leftPinky', 'z': 'leftPinky', '1': 'leftPinky', '!': 'leftPinky', '`': 'leftPinky', '~': 'leftPinky',
  
  // Left Ring
  'w': 'leftRing', 's': 'leftRing', 'x': 'leftRing', '2': 'leftRing', '@': 'leftRing',
  
  // Left Middle
  'e': 'leftMiddle', 'd': 'leftMiddle', 'c': 'leftMiddle', '3': 'leftMiddle', '#': 'leftMiddle',
  
  // Left Index
  'r': 'leftIndex', 'f': 'leftIndex', 'v': 'leftIndex', '4': 'leftIndex', '$': 'leftIndex',
  't': 'leftIndex', 'g': 'leftIndex', 'b': 'leftIndex', '5': 'leftIndex', '%': 'leftIndex',
  
  // Right Index
  'y': 'rightIndex', 'h': 'rightIndex', 'n': 'rightIndex', '6': 'rightIndex', '^': 'rightIndex',
  'u': 'rightIndex', 'j': 'rightIndex', 'm': 'rightIndex', '7': 'rightIndex', '&': 'rightIndex',
  
  // Right Middle
  'i': 'rightMiddle', 'k': 'rightMiddle', ',': 'rightMiddle', '<': 'rightMiddle', '8': 'rightMiddle', '*': 'rightMiddle',
  
  // Right Ring
  'o': 'rightRing', 'l': 'rightRing', '.': 'rightRing', '>': 'rightRing', '9': 'rightRing', '(': 'rightRing',
  
  // Right Pinky
  'p': 'rightPinky', ';': 'rightPinky', ':': 'rightPinky', '/': 'rightPinky', '?': 'rightPinky', '0': 'rightPinky', ')': 'rightPinky',
  '-': 'rightPinky', '_': 'rightPinky', '=': 'rightPinky', '+': 'rightPinky', '[': 'rightPinky', '{': 'rightPinky', ']': 'rightPinky', '}': 'rightPinky', '\\': 'rightPinky', '|': 'rightPinky', '\'': 'rightPinky', '"': 'rightPinky',
  
  // Thumbs (Spacebar)
  ' ': 'thumbs'
};

/**
 * Returns the expected finger for a given character.
 * If the char is uppercase, it maps to the lowercase equivalent's finger
 * (Assuming the shift key doesn't drastically change the primarily assigned finger for the letter itself).
 */
export const getFingerForChar = (char) => {
  const lowerChar = char.toLowerCase();
  return FINGER_MAP[lowerChar] || 'unknown';
};

import { useState, useEffect, useCallback, useRef } from 'react';
import { getFingerForChar } from '../utils/fingerMapping';
import { sendSessionData } from '../services/analyticsApi';

export const getCurrentWord = (text, index) => {
  if (!text) return '';
  const start = text.lastIndexOf(' ', index - 1);
  const end = text.indexOf(' ', index);
  return text.substring(start === -1 ? 0 : start + 1, end === -1 ? text.length : end).trim();
};

export const getWeakWords = (mistakeMap, maxWords = 5) => {
  return Object.entries(mistakeMap)
    .filter(([word]) => word.length > 1) 
    .sort((a, b) => b[1] - a[1])         
    .slice(0, maxWords)                  
    .map(entry => entry[0]);             
};

export const useTypingEngine = (targetText, generateWords, userToken = null) => {
  const [typed, setTyped] = useState('');
  const [status, setStatus] = useState('idle'); // idle, typing, finished
  const [timeLeft, setTimeLeft] = useState(60); // 60 seconds timer
  
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const totalKeystrokes = useRef(0);
  const totalErrors = useRef(0);
  
  // Analytics Tracking
  const lastKeystrokeTime = useRef(null);
  const keystrokeHistory = useRef([]); // [{ expectedChar, typedChar, isCorrect, finger, delayMs }]

  const mistakeMap = useRef({});
  const keyMissMap = useRef({}); // Tracks exact characters missed (e.g., 'a': 4, 't': 2)

  // Ghost Racer Target (Default 60 WPM for now)
  const targetGhostWPM = 60;
  // Ghost Characters Typed = (WPM * 5 chars per word) * (time elapsed in minutes)
  const [ghostCharsTyped, setGhostCharsTyped] = useState(0);

  // 1. Timer & Round Logic
  useEffect(() => {
    let interval;
    if (status === 'typing' && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && status === 'typing') {
      setStatus('finished');
      const finalWpm = Math.round((typed.length / 5) / 1);
      setWpm(finalWpm);
    }
    return () => clearInterval(interval);
  }, [status, timeLeft, typed.length]);

  // Dynamic WPM for live UI updates while typing & Ghost Progress
  useEffect(() => {
    if (status === 'typing' && timeLeft < 60) {
      const timeElapsedMinutes = (60 - timeLeft) / 60;
      if (timeElapsedMinutes > 0) {
        setWpm(Math.round((typed.length / 5) / timeElapsedMinutes));
      }
      
      // Calculate ghost's raw character position
      const expectedGhostChars = Math.round((targetGhostWPM * 5) * timeElapsedMinutes);
      // Ensure ghost doesn't pass the target text length
      setGhostCharsTyped(Math.min(expectedGhostChars, targetText?.length || Infinity));
    }
  }, [typed.length, timeLeft, status, targetText]);

  // Handle end of test analytics
  useEffect(() => {
    if (status === 'finished' && keystrokeHistory.current.length > 0) {
      // Fire and forget for now
      sendSessionData(keystrokeHistory.current, userToken).catch(err => {
        console.error("Failed to save analytics session", err);
      });
    }
  }, [status, userToken]);

  const reset = useCallback(() => {
    setTyped('');
    setStatus('idle');
    setTimeLeft(60);
    setWpm(0);
    setAccuracy(100);
    setGhostCharsTyped(0);
    totalKeystrokes.current = 0;
    totalErrors.current = 0;
    lastKeystrokeTime.current = null;
    keystrokeHistory.current = [];
    mistakeMap.current = {};
    keyMissMap.current = {};
  }, []);

  // 2. The "New Round" Trigger
  const triggerNextRound = useCallback(() => {
    const weakWords = getWeakWords(mistakeMap.current);
    if (generateWords) generateWords(weakWords);

    reset();
  }, [generateWords, reset]);

  const keydownHandler = useCallback((event) => {
    if (status === 'finished' || !targetText) return;

    const { key } = event;

    if (key.length === 1 || key === 'Backspace' || key === 'Enter') {
      event.preventDefault();
    }

    if (key === 'Backspace') {
      const currentWord = getCurrentWord(targetText, typed.length);
      mistakeMap.current[currentWord] = (mistakeMap.current[currentWord] || 0) + 1;
      
      setTyped((prev) => prev.slice(0, -1));
      return;
    }

    let charToCompare = key === 'Enter' ? '\n' : key;

    if (charToCompare.length !== 1) return;

    if (status === 'idle') {
      setStatus('typing');
      lastKeystrokeTime.current = Date.now();
    }

    const timeNow = Date.now();
    const delayMs = lastKeystrokeTime.current ? timeNow - lastKeystrokeTime.current : 0;
    lastKeystrokeTime.current = timeNow;

    totalKeystrokes.current += 1;
    const expectedChar = targetText[typed.length];
    const isCorrect = key === expectedChar;
    
    if (!isCorrect) {
      totalErrors.current += 1;
      const currentWord = getCurrentWord(targetText, Math.min(typed.length, targetText.length - 1));
      if (currentWord) {
        mistakeMap.current[currentWord] = (mistakeMap.current[currentWord] || 0) + 1;
      }
      
      // Track EXACT key missed for the heatmap (normalize to lowercase)
      if (expectedChar && expectedChar !== ' ' && expectedChar !== '\n') {
         const lowerChar = expectedChar.toLowerCase();
         keyMissMap.current[lowerChar] = (keyMissMap.current[lowerChar] || 0) + 1;
      }
    }

    // Record Analytics
    keystrokeHistory.current.push({
      expectedChar,
      typedChar: charToCompare,
      isCorrect,
      finger: getFingerForChar(expectedChar) || 'unknown',
      delayMs
    });

    const newTyped = typed + charToCompare;
    setTyped(newTyped);

    setAccuracy(
      totalKeystrokes.current > 0 
        ? Math.round(((totalKeystrokes.current - totalErrors.current) / totalKeystrokes.current) * 100) 
        : 100
    );

    if (newTyped.length === targetText.length) {
      setStatus('finished');
      const timeElapsedMinutes = (60 - timeLeft) / 60;
      if (timeElapsedMinutes > 0) {
        setWpm(Math.round((targetText.length / 5) / timeElapsedMinutes));
      } else {
        setWpm(Math.round(targetText.length / 5)); // Instant completion fallback
      }
    }
  }, [status, targetText, typed, timeLeft]);

  useEffect(() => {
    window.addEventListener('keydown', keydownHandler);
    return () => {
      window.removeEventListener('keydown', keydownHandler);
    };
  }, [keydownHandler]);

  return {
    typed,
    status,
    timeLeft,
    wpm,
    accuracy,
    ghostCharsTyped,
    keyMissMap: keyMissMap.current,
    keystrokeHistory: keystrokeHistory.current,
    reset,
    triggerNextRound
  };
};

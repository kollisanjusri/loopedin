// client/src/store/pomodoroStore.js

import { create } from 'zustand';
import { onUserChange } from '../utils/userScopedStorage';

const POMODORO_TIME = 25 * 60;
const SHORT_BREAK_TIME = 5 * 60;
const LONG_BREAK_TIME = 15 * 60;

// Helper function to play the sound
const playNotification = () => {
  try {
    new Audio('/notification.mp3').play();
  } catch (e) {
    console.warn("Could not play sound. Place 'notification.mp3' in /public.");
  }
};

export const usePomodoroStore = create((set, get) => ({
  // --- State ---
  isOpen: false,
  mode: 'pomodoro',
  isActive: false,
  secondsLeft: POMODORO_TIME,
  pomodorosCompleted: 0,

  // --- Actions ---
  toggleTimer: () => {
    set((state) => ({ isOpen: !state.isOpen }));
  },

  // This is the main "tick" function (now called by the component)
  tick: () => {
    set((state) => ({ secondsLeft: state.secondsLeft - 1 }));
    if (get().secondsLeft <= 0) {
      playNotification();
      get().nextMode(); // Switch to the next mode
    }
  },

  // --- UPDATED: Start/Pause/Reset just change state ---
  // The component's useEffect will handle the interval
  startTimer: () => {
    set({ isActive: true });
  },

  pauseTimer: () => {
    set({ isActive: false });
  },

  resetTimer: () => {
    const { mode } = get();
    let newTime;
    if (mode === 'pomodoro') newTime = POMODORO_TIME;
    else if (mode === 'shortBreak') newTime = SHORT_BREAK_TIME;
    else newTime = LONG_BREAK_TIME;
    
    set({ isActive: false, secondsLeft: newTime });
  },

  setMode: (newMode) => {
    get().pauseTimer();
    let newTime;
    let newPomodoros = get().pomodorosCompleted;

    if (newMode === 'pomodoro') newTime = POMODORO_TIME;
    else if (newMode === 'shortBreak') newTime = SHORT_BREAK_TIME;
    else newTime = LONG_BREAK_TIME;
    
    set({ mode: newMode, secondsLeft: newTime, pomodorosCompleted: newPomodoros, isActive: false });
  },
  
  nextMode: () => {
    const { mode, pomodorosCompleted } = get();
    
    if (mode === 'pomodoro') {
      const newCount = pomodorosCompleted + 1;
      if (newCount % 4 === 0) {
        get().setMode('longBreak');
      } else {
        get().setMode('shortBreak');
      }
      set({ pomodorosCompleted: newCount });
    } else {
      get().setMode('pomodoro');
    }
  },
}));

onUserChange(() => {
  usePomodoroStore.setState({
    isOpen: false,
    mode: 'pomodoro',
    isActive: false,
    secondsLeft: POMODORO_TIME,
    pomodorosCompleted: 0,
  });
});
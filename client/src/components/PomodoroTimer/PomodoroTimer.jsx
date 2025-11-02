// client/src/components/PomodoroTimer/PomodoroTimer.jsx

// --- 1. Import 'useEffect' from React ---
import React, { useEffect } from 'react'; 
import { motion, AnimatePresence } from 'framer-motion';
import { usePomodoroStore } from '../../store/pomodoroStore';
import { HiOutlineX, HiPlay, HiPause, HiRefresh } from 'react-icons/hi';

// Helper function (unchanged)
const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
};

const PomodoroTimer = () => {
  const {
    isOpen,
    mode,
    isActive,
    secondsLeft,
    toggleTimer,
    startTimer,
    pauseTimer,
    resetTimer,
    setMode,
    tick, // --- 2. Get the 'tick' function ---
  } = usePomodoroStore();

  // --- 3. THIS IS THE FIX ---
  // This useEffect hook will run the timer
  useEffect(() => {
    let interval = null;

    if (isActive) {
      // If 'isActive' is true, start an interval
      // that calls the 'tick' function every second
      interval = setInterval(() => {
        tick();
      }, 1000);
    } else if (!isActive && interval) {
      // If 'isActive' is false, clear the interval
      clearInterval(interval);
    }

    // This is a "cleanup" function
    // It runs when the component unmounts or 'isActive' changes
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isActive, tick]); // Re-run this effect when 'isActive' or 'tick' changes
  
  const getModeClass = (m) =>
    `px-4 py-2 rounded-lg font-medium transition-all ${
      mode === m ? 'bg-primary text-white' : 'bg-white/10 text-white/70 hover:bg-white/20'
    }`;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          drag
          dragMomentum={false}
          dragConstraints={{ top: 10, left: 10, right: window.innerWidth - 300, bottom: window.innerHeight - 300 }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className="fixed bottom-24 right-24 w-72 bg-glass-bg backdrop-blur-lg border border-fuchsia-400/30 rounded-2xl shadow-xl z-40 text-white"
        >
          {/* --- Header (Unchanged) --- */}
          <div className="flex items-center justify-between p-4 border-b border-fuchsia-400/30 cursor-move">
            <h3 className="font-semibold">Pomodoro Timer</h3>
            <button onClick={toggleTimer} className="text-white/70 hover:text-white">
              <HiOutlineX className="w-5 h-5" />
            </button>
          </div>

          {/* --- Body (Unchanged) --- */}
          <div className="p-6 flex flex-col items-center">
            {/* Mode Toggles */}
            <div className="flex space-x-2 bg-black/20 p-1 rounded-lg mb-6">
              <button onClick={() => setMode('pomodoro')} className={getModeClass('pomodoro')}>
                Focus
              </button>
              <button onClick={() => setMode('shortBreak')} className={getModeClass('shortBreak')}>
                Short Break
              </button>
              <button onClick={() => setMode('longBreak')} className={getModeClass('longBreak')}>
                Long Break
              </button>
            </div>

            {/* Timer Display */}
            <h1 className="text-7xl font-bold my-4">{formatTime(secondsLeft)}</h1>

            {/* Controls */}
            <div className="flex items-center space-x-4">
              <button
                onClick={resetTimer}
                className="text-white/70 hover:text-white p-2"
                title="Reset Timer"
              >
                <HiRefresh className="w-6 h-6" />
              </button>
              
              <button
                onClick={isActive ? pauseTimer : startTimer}
                className="w-16 h-16 rounded-full bg-primary hover:bg-secondary flex items-center justify-center text-white shadow-lg"
              >
                {isActive ? (
                  <HiPause className="w-8 h-8" />
                ) : (
                  <HiPlay className="w-8 h-8" />
                )}
              </button>
              
              <div className="w-6 h-6"></div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PomodoroTimer;
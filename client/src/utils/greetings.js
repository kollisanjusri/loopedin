// client/src/utils/greetings.js

export const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 18) return 'Good Afternoon';
  return 'Good Evening';
};

// We'll make this AI-powered later. For now, it's a static quote.
export const getMotivationalQuote = () => {
  return "The best way to get started is to quit talking and begin doing. 🚀";
};
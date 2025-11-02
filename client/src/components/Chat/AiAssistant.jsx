// client/src/components/Chat/AiAssistant.jsx

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChatStore } from '../../store/chatStore';
import {
  HiOutlineSparkles,
  HiOutlineX,
  HiOutlinePaperAirplane,
  HiOutlineArrowsExpand,
  HiOutlineChevronDown,
  HiOutlineTrash, // --- 1. Import Trash Icon ---
} from 'react-icons/hi';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// (ChatBubble, LoadingBubble, and ChatInput components are unchanged)
// ... ChatBubble ...
const ChatBubble = ({ message }) => {
  const isUser = message.sender === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-3 rounded-2xl ${
          isUser
            ? 'bg-primary text-white'
            : 'bg-white/20'
        }`}
      >
        <Markdown remarkPlugins={[remarkGfm]}>{message.text}</Markdown>
      </div>
    </div>
  );
};

// ... LoadingBubble ...
const LoadingBubble = () => (
  <div className="flex justify-start">
    <div className="max-w-xs px-4 py-3 rounded-2xl bg-white/20">
      <div className="flex items-center space-x-1">
        <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce-short"></div>
        <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce-short delay-75"></div>
        <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce-short delay-150"></div>
      </div>
    </div>
  </div>
);

// ... ChatInput ...
const ChatInput = ({ onSend, isLoading }) => {
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim() && !isLoading) {
      onSend(text);
      setText('');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-4 border-t border-glass-border"
    >
      <div className="flex items-center space-x-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ask anything..."
          className="flex-1 px-4 py-3 rounded-lg bg-white/10 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-fuchsia-400"
          disabled={isLoading}
        />
        <button
          type="submit"
          className="p-3 rounded-lg bg-primary text-white shadow-lg hover:bg-secondary disabled:opacity-50"
          disabled={isLoading}
        >
          <HiOutlinePaperAirplane className="w-5 h-5" />
        </button>
      </div>
    </form>
  );
};

// --- This is the Main Component ---
const AiAssistant = () => {
  const {
    isChatOpen,
    isFullScreen,
    messages,
    isLoading,
    addMessage,
    toggleChat,
    toggleFullScreen,
    clearChat, // --- 2. Get the new 'clearChat' action ---
  } = useChatStore();

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const cardVariants = {
    closed: { opacity: 0, y: '100%' },
    open: { opacity: 1, y: 0 },
  };

  const getCardSize = () => {
    if (isFullScreen) {
      return 'w-full h-full rounded-none';
    }
    return 'w-[400px] h-[600px] rounded-t-2xl md:rounded-2xl';
  };

  return (
    <>
      {/* 1. Floating Chat Button */}
      <AnimatePresence>
        {!isChatOpen && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            onClick={toggleChat}
            className="fixed bottom-8 right-8 z-50 w-16 h-16 bg-gradient-to-br from-primary to-fuchsia-500 rounded-full shadow-xl flex items-center justify-center text-white"
          >
            <HiOutlineSparkles className="w-8 h-8" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* 2. Chat Window */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            variants={cardVariants}
            initial="closed"
            animate="open"
            exit="closed"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className={`fixed bottom-0 right-0 z-50 bg-glass-bg backdrop-blur-lg border border-glass-border shadow-xl flex flex-col ${getCardSize()}`}
          >
            {/* --- UPDATED: Header --- */}
            <header className="p-4 border-b border-glass-border flex items-center justify-between cursor-grab">
              <h3 className="font-semibold text-white">AI Assistant</h3>
              <div className="flex items-center space-x-2">
                
                {/* --- 3. NEW: Clear Chat Button --- */}
                <button
                  onClick={clearChat}
                  title="Clear Chat"
                  className="p-1 text-white/70 hover:text-white"
                >
                  <HiOutlineTrash className="w-5 h-5" />
                </button>
                
                <button
                  onClick={toggleFullScreen}
                  title="Toggle Fullscreen"
                  className="p-1 text-white/70 hover:text-white"
                >
                  {isFullScreen ? (
                    <HiOutlineChevronDown className="w-5 h-5" />
                  ) : (
                    <HiOutlineArrowsExpand className="w-5 h-5" />
                  )}
                </button>
                <button
                  onClick={toggleChat}
                  title="Close Chat"
                  className="p-1 text-white/70 hover:text-white"
                >
                  <HiOutlineX className="w-5 h-5" />
                </button>
              </div>
            </header>

            {/* Chat Messages */}
            <div className="flex-1 p-4 space-y-4 overflow-y-auto">
              {messages.map((msg, index) => (
                <ChatBubble key={index} message={msg} />
              ))}
              {isLoading && <LoadingBubble />}
              <div ref={chatEndRef} />
            </div>

            {/* Input */}
            <ChatInput onSend={addMessage} isLoading={isLoading} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AiAssistant;
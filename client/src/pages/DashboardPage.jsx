// client/src/pages/DashboardPage.jsx

import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useTaskStore } from '../store/taskStore';
import { useNoteStore } from '../store/noteStore';
import { useNewsStore } from '../store/newsStore';
import { getGreeting, getMotivationalQuote } from '../utils/greetings';
import DashboardCard from '../components/Dashboard/DashboardCard';
import TaskItem from '../components/Tasks/TaskItem';
import {
  HiOutlineCheck,
  HiOutlineLightBulb,
  HiOutlineRss,
  HiArrowRight,
  HiOutlineBookmark,
} from 'react-icons/hi';

const DashboardPage = () => {
  const { user } = useAuthStore((state) => state);
  const { tasks, fetchTasks } = useTaskStore((state) => state);
  const { notes, fetchNotes } = useNoteStore((state) => state);
  const { articles, fetchNews } = useNewsStore((state) => state);

  useEffect(() => {
    fetchTasks();
    fetchNotes();
    fetchNews();
  }, [fetchTasks, fetchNotes, fetchNews]);

  const todayTasks = tasks.filter((task) => task.status === 'Today').slice(0, 3);
  const pinnedNotes = notes.filter((note) => note.isPinned).slice(0, 2);
  const latestNews = articles.slice(0, 3);

  const greeting = getGreeting();
  const quote = getMotivationalQuote();
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="p-8 md:p-12 h-full">
      {/* --- Dashboard Header --- */}
      <header className="mb-10">
        <h1 className="text-4xl font-bold text-white mb-2">
          {greeting}, {user?.name.split(' ')[0]} 🌞
        </h1>
        <p className="text-lg text-white/60 mb-4">{today}</p>
        <p className="text-md text-pastel-violet italic">"{quote}"</p>
      </header>

      {/* --- 3-Column Grid --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* --- Column 1: Tasks --- */}
        <DashboardCard 
          // --- ADDED BORDER ---
          className="lg:col-span-1 border-t-4 border-green-400"
        >
          <div className="flex items-center space-x-3 mb-4">
            <HiOutlineCheck className="w-6 h-6 text-green-400" />
            <h2 className="text-2xl font-semibold text-white">Today's Tasks</h2>
          </div>
          <div className="space-y-3">
            {todayTasks.length > 0 ? (
              todayTasks.map((task) => (
                <TaskItem key={task._id} task={task} />
              ))
            ) : (
              <p className="text-white/50">No tasks for today. Add one!</p>
            )}
          </div>
          <Link
            to="/tasks"
            className="group flex items-center justify-end w-full mt-4 text-pastel-violet hover:text-white transition-all"
          >
            <span className="text-sm font-medium">View All Tasks</span>
            <HiArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
          </Link>
        </DashboardCard>

        {/* --- Column 2: Notes --- */}
        <DashboardCard 
          // --- ADDED BORDER ---
          className="lg:col-span-1 border-t-4 border-yellow-400"
        >
          <div className="flex items-center space-x-3 mb-4">
            <HiOutlineLightBulb className="w-6 h-6 text-yellow-400" />
            <h2 className="text-2xl font-semibold text-white">Pinned Notes</h2>
          </div>
          <div className="space-y-3">
            {pinnedNotes.length > 0 ? (
              pinnedNotes.map((note) => (
                <Link
                  key={note._id}
                  to="/notes"
                  className="block p-3 bg-yellow-400/10 border border-yellow-400/30 rounded-lg text-white/90 hover:bg-yellow-400/20 transition-all"
                >
                  <div className="flex items-center space-x-2">
                    <HiOutlineBookmark className="w-4 h-4 text-yellow-400" />
                    <span className="font-semibold truncate">{note.title}</span>
                  </div>
                  <p className="text-sm text-white/70 mt-1 truncate">
                    {note.content}
                  </p>
                </Link>
              ))
            ) : (
              <p className="text-white/50">
                Click the bookmark icon on a note to pin it here.
              </p>
            )}
          </div>
          <Link
            to="/notes"
            className="group flex items-center justify-end w-full mt-4 text-pastel-violet hover:text-white transition-all"
          >
            <span className="text-sm font-medium">View All Notes</span>
            <HiArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
          </Link>
        </DashboardCard>

        {/* --- Column 3: AI Daily Loop --- */}
        <DashboardCard 
          // --- ADDED BORDER ---
          className="lg:col-span-1 border-t-4 border-blue-400"
        >
          <div className="flex items-center space-x-3 mb-4">
            <HiOutlineRss className="w-6 h-6 text-blue-400" />
            <h2 className="text-2xl font-semibold text-white">Daily Loop</h2>
          </div>
          <div className="space-y-3">
            {latestNews.length > 0 ? (
              latestNews.map((article) => (
                <a
                  key={article.article_id}
                  href={article.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-3 bg-blue-400/10 border border-blue-400/30 rounded-lg text-white/90 hover:bg-blue-400/20 transition-all group"
                >
                  <p className="text-sm text-blue-300 mb-1 uppercase tracking-wider">
                    {article.source_id}
                  </p>
                  <p className="font-semibold truncate group-hover:text-white">
                    {article.title}
                  </p>
                </a>
              ))
            ) : (
              <p className="text-white/50">Loading latest news...</p>
            )}
          </div>
          <Link
            to="/news"
            className="group flex items-center justify-end w-full mt-4 text-pastel-violet hover:text-white transition-all"
          >
            <span className="text-sm font-medium">View All News</span>
            <HiArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
          </Link>
        </DashboardCard>
      </div>
    </div>
  );
};

export default DashboardPage;
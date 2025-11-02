// client/src/pages/ResourcePage.jsx

import React from 'react';
import { motion } from 'framer-motion';
import { HiOutlineExternalLink } from 'react-icons/hi';

// --- 1. UPDATED: Added new platforms to the first category ---
const resourceCategories = [
  {
    title: 'Job & Internship Platforms',
    titleColor: 'border-blue-400/50',
    cardColor: 'border-blue-400/30 hover:border-blue-400 bg-blue-400/10',
    items: [
      { name: 'LinkedIn', desc: 'The #1 professional networking and job site.', url: 'https://linkedin.com/' },
      { name: 'Naukri.com', desc: 'One of the largest job platforms in India.', url: 'https://www.naukri.com/' },
      { name: 'Internshala', desc: 'The most popular platform for internships in India.', url: 'https://internshala.com/' },
      { name: 'Unstop (f.k.a. Dare2Compete)', desc: 'Competitions, quizzes, and job listings.', url: 'https://unstop.com/' },
      { name: 'Indeed', desc: 'A massive, global job search engine.', url: 'https://indeed.com/' },
      { name: 'Wellfound (f.k.a. AngelList)', desc: 'The best platform for startup jobs.', url: 'https://wellfound.com/' },
      { name: 'Hirect', desc: 'A popular app for direct hiring at startups.', url: 'https://www.hirect.in/' },
      { name: 'Glassdoor', desc: 'Job listings with company reviews.', url: 'https://glassdoor.com/' },
    ]
  },
  {
    title: 'Resume & Portfolio Builders',
    titleColor: 'border-green-400/50',
    cardColor: 'border-green-400/30 hover:border-green-400 bg-green-400/10',
    items: [
      { name: 'Canva Resume', desc: 'Beautiful, easy-to-use resume templates.', url: 'https://www.canva.com/resumes/' },
      { name: 'Resume.io', desc: 'Professional, field-tested resume builder.', url: 'https://resume.io/' },
      { name: 'GitHub', desc: 'Your #1 portfolio as a developer.', url: 'https://github.com/' },
      { name: 'Behance', desc: 'The leading portfolio platform for designers.', url: 'https://www.behance.net/' },
    ]
  },
  {
    title: 'Learning & Documentation',
    titleColor: 'border-pastel-violet/50',
    cardColor: 'border-pastel-violet/30 hover:border-pastel-violet bg-pastel-violet/10',
    items: [
      { name: 'W3Schools', desc: 'The classic web dev learning resource.', url: 'https://www.w3schools.com/' },
      { name: 'GeeksforGeeks', desc: 'In-depth articles for CS topics.', url: 'https://www.geeksforgeeks.org/' },
      { name: 'JavaTpoint', desc: 'Tutorials for Java, Python, and more.', url: 'https://www.javatpoint.com/' },
      { name: 'MDN Web Docs', desc: 'The "bible" for web developers.', url: 'https://developer.mozilla.org/' },
      { name: 'freeCodeCamp', desc: 'Learn to code with free certs.', url: 'https://www.freecodecamp.org/' },
    ]
  },
  {
    title: 'Coding Challenges & Interview Prep',
    titleColor: 'border-yellow-400/50',
    cardColor: 'border-yellow-400/30 hover:border-yellow-400 bg-yellow-400/10',
    items: [
      { name: 'LeetCode', desc: 'The standard for technical interviews.', url: 'https://leetcode.com/' },
      { name: 'HackerRank', desc: 'Practice coding and get hired.', url: 'https://www.hackerrank.com/' },
      { name: 'CodeSignal', desc: 'Test your skills and get certified.', url: 'https://codesignal.com/' },
      { name: 'Stack Overflow', desc: 'The largest Q&A site for programmers.', url: 'https://stackoverflow.com/' },
    ]
  }
];

// (The rest of the file is unchanged)

const ResourceCard = ({ item, cardColor }) => (
  <a
    href={item.url}
    target="_blank"
    rel="noopener noreferrer"
    className={`
      bg-glass-bg backdrop-blur-lg border rounded-xl p-5
      flex flex-col group transition-all duration-200
      ${cardColor} 
    `}
  >
    <div className="flex items-center justify-between mb-2">
      <h3 className="text-xl font-semibold text-white group-hover:text-white">
        {item.name}
      </h3>
      <HiOutlineExternalLink className="w-5 h-5 text-white/50 group-hover:text-white" />
    </div>
    <p className="text-white/60 text-sm flex-1">
      {item.desc}
    </p>
  </a>
);

const ResourcePage = () => {
  return (
    <div className="p-8 md:p-12 h-full text-white">
      <motion.header
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <h1 className="text-4xl font-bold text-white mb-4">Student Resource Hub</h1>
        <p className="text-lg text-white/60">
          Your curated list of links for jobs, learning, and more.
        </p>
      </motion.header>

      <div className="space-y-12">
        {resourceCategories.map((category, index) => (
          <motion.section
            key={category.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <h2 className={`
              text-2xl font-semibold text-white mb-6 border-b-2 pb-2
              ${category.titleColor}
            `}>
              {category.title}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {category.items.map((item) => (
                <ResourceCard 
                  key={item.name} 
                  item={item} 
                  cardColor={category.cardColor}
                />
              ))}
            </div>
          </motion.section>
        ))}
      </div>
    </div>
  );
};

export default ResourcePage;
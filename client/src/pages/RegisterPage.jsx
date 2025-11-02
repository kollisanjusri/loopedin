// client/src/pages/RegisterPage.jsx

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { signup, error, clearError } = useAuthStore((state) => state);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();
    const success = await signup(name, email, password);
    if (success) {
      navigate('/');
    }
  };

  return (
    <div>
      {/* --- Logo for Mobile (hidden on large screens) --- */}
      <img
        src="/logo-main.png"
        alt="LoopedIn Logo"
        className="w-48 mb-6 lg:hidden"
      />

      <h2 className="text-3xl font-bold text-center text-white mb-8">
        Create Your Account
      </h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-500/20 border border-red-500/30 text-red-400 p-3 rounded-lg text-center">
            {error}
          </div>
        )}
        
        {/* Name Input */}
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-white/70"
          >
            Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 mt-1 rounded-lg bg-white/10 text-white border border-transparent placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-fuchsia-400"
          />
        </div>
        
        {/* Email Input */}
        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-white/70"
          >
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 mt-1 rounded-lg bg-white/10 text-white border border-transparent placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-fuchsia-400"
          />
        </div>

        {/* Password Input */}
        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-white/70"
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            minLength="6"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 mt-1 rounded-lg bg-white/10 text-white border border-transparent placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-fuchsia-400"
          />
        </div>

        {/* Submit Button */}
        <div>
          <button
            type="submit"
            className="w-full py-3 px-4 rounded-lg bg-primary text-white font-semibold shadow-lg hover:bg-secondary transition-all duration-300"
          >
            Sign Up
          </button>
        </div>
      </form>

      {/* Login Link */}
      <p className="mt-8 text-center text-sm text-white/60">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-medium text-fuchsia-400 hover:text-white"
        >
          Log In
        </Link>
      </p>
    </div>
  );
};

export default RegisterPage;
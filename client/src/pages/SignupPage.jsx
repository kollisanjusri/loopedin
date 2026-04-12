// client/src/pages/SignupPage.jsx

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuthStore } from '../store/authStore'; // 1. Import the store

const SignupPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login); // 2. Get the 'login' action

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      const response = await axios.post(
        import.meta.env.VITE_API_URL + '/auth/register',
        {
          name,
          email,
          password,
        }
      );

      console.log('Signup successful:', response.data);
      
      // THIS IS THE LINE WE CHANGED:
      login(response.data); // 3. Save user to store!
      
      navigate('/');

    } catch (err) {
      console.error('Signup error:', err.response.data.message);
      setError(err.response.data.message || 'Failed to sign up');
    }
  };
  
  // ... (rest of the file is the same)
  // ... (just make sure the import and the 'login' variable are added)
  return (
    <div>
      <h2 className="text-3xl font-bold text-center text-white mb-6">
        Create Account
      </h2>
      <form onSubmit={handleSubmit}>
        {error && <p className="text-red-300 text-center mb-4">{error}</p>}

        {/* Name Field */}
        <div className="mb-4">
          <label className="block text-white/80 text-sm mb-2" htmlFor="name">
            Name
          </label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-pastel-violet"
            placeholder="Your Name"
            required
          />
        </div>

        {/* Email Field */}
        <div className="mb-4">
          <label className="block text-white/80 text-sm mb-2" htmlFor="email">
            Email
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-pastel-violet"
            placeholder="you@example.com"
            required
          />
        </div>

        {/* Password Field */}
        <div className="mb-6">
          <label className="block text-white/80 text-sm mb-2" htmlFor="password">
            Password
          </label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-pastel-violet"
            placeholder="••••••••"
            required
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full bg-white text-deep-indigo font-bold py-3 px-4 rounded-lg shadow-lg hover:bg-white/90 transition duration-300"
        >
          Sign Up
        </button>
      </form>

      {/* Link to Login Page */}
      <p className="text-center text-white/70 mt-6">
        Already have an account?{' '}
        <Link to="/login" className="font-bold text-white hover:underline">
          Log In
        </Link>
      </p>
    </div>
  );
};

export default SignupPage;
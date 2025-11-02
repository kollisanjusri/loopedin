// client/src/pages/ProfilePage.jsx

import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { motion } from 'framer-motion';

const ProfilePage = () => {
  // 1. Get user data and the update action from the store
  const { user, updateProfile, loading, error, clearError } = useAuthStore(
    (state) => state
  );

  // 2. Form state
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // 3. Message state
  const [successMessage, setSuccessMessage] = useState('');
  const [formError, setFormError] = useState('');

  // 4. When the page loads, fill the 'name' input with the user's current name
  useEffect(() => {
    if (user) {
      setName(user.name);
    }
    // Clear any previous errors when component mounts
    clearError();
  }, [user, clearError]);

  // 5. Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Clear old messages
    setFormError('');
    setSuccessMessage('');
    clearError();

    // Check if passwords match
    if (password && password !== confirmPassword) {
      setFormError("Passwords do not match!");
      return;
    }

    // Call the update action from the store
    // We only pass the password if the user actually typed one
    const success = await updateProfile(name, password || null);

    if (success) {
      setSuccessMessage('Profile updated successfully!');
      // Clear password fields
      setPassword('');
      setConfirmPassword('');
    } else {
      // The store's 'error' state will be set, we can display it
      setFormError(error || 'Failed to update profile.');
    }
  };

  return (
    <div className="p-8 md:p-12 h-full text-white">
      {/* --- 1. Header --- */}
      <motion.header
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <h1 className="text-4xl font-bold text-white mb-4">Your Profile</h1>
        <p className="text-lg text-white/60">
          Manage your account details.
        </p>
      </motion.header>

      {/* --- 2. Profile Form (in a card) --- */}
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="max-w-2xl mx-auto"
      >
        <form
          onSubmit={handleSubmit}
          className="bg-glass-bg backdrop-blur-lg rounded-xl p-8 shadow-xl"
        >
          <div className="space-y-6">
            {/* --- Name Input --- */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-white/80">
                Name
              </label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-pastel-violet"
              />
            </div>

            {/* --- Email (Read-only) --- */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-white/80">
                Email
              </label>
              <input
                type="email"
                id="email"
                value={user?.email || ''}
                disabled // Don't let user change their email
                className="mt-1 w-full px-4 py-3 rounded-lg bg-white/10 text-white/50 cursor-not-allowed"
              />
            </div>
            
            <hr className="border-glass-border" />

            {/* --- New Password Input --- */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-white/80">
                New Password (optional)
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Leave blank to keep current password"
                className="mt-1 w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-pastel-violet"
              />
            </div>

            {/* --- Confirm Password Input --- */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-white/80">
                Confirm New Password
              </label>
              <input
                type="password"
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                className="mt-1 w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-pastel-violet"
              />
            </div>

            {/* --- Submit Button --- */}
            <button
              type="submit"
              className="w-full bg-primary hover:bg-secondary text-white font-bold py-3 px-6 rounded-lg shadow-lg transition duration-300"
              disabled={loading}
            >
              {loading ? 'Updating...' : 'Update Profile'}
            </button>
            
            {/* --- Success Message --- */}
            {successMessage && (
              <p className="text-green-400 text-center">{successMessage}</p>
            )}
            
            {/* --- Error Message --- */}
            {formError && (
              <p className="text-red-400 text-center">{formError}</p>
            )}
            {error && !formError && (
               <p className="text-red-400 text-center">{error}</p>
            )}
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default ProfilePage;
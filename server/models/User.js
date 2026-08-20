// server/models/User.js

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs'); // We installed this to hash passwords

// This is the "blueprint" for a User
const userSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true, // No two users can have the same email
    },
    password: {
      type: String,
      required: true,
    },
  },
  {
    // This automatically adds 'createdAt' and 'updatedAt' fields
    timestamps: true, 
  }
);

// --- PASSWORD MAGIC ---

// This function runs automatically BEFORE a new user is saved
userSchema.pre('save', async function (next) {
  // If the password wasn't changed, skip this
  if (!this.isModified('password')) {
    return next();
  }

  try {
    // "Salt" is a random string that makes the hash more secure
    const salt = await bcrypt.genSalt(10);
    // This encrypts the plain-text password
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// This adds a new 'matchPassword' function to our User model
userSchema.methods.matchPassword = async function (enteredPassword) {
  // This will compare the plain-text password with the encrypted one
  return await bcrypt.compare(enteredPassword, this.password);
};

// --- Create the Model ---

// This turns our 'blueprint' into a real model we can use
const User = mongoose.model('User', userSchema);

module.exports = User;
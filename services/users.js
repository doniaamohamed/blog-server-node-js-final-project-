const User = require('../models/users');
const APIError = require('../utils/APIError');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const util = require('util');
const crypto = require('crypto');
const mongoose = require('mongoose');

const {
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendPasswordResetConfirmation
} = require('./email');

const jwtSign = util.promisify(jwt.sign);


const signUp = async (userData) => {
  const { email, password } = userData;

  if (!email || !password) {
    throw new APIError('Email and password are required', 400);
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new APIError('User already exists', 400);
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    ...userData,
    password: hashedPassword
  });

  sendWelcomeEmail(user).catch(() => {});

  const userObj = user.toObject();
  delete userObj.password;

  return userObj;
};

const signIn = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    throw new APIError('Invalid email or password', 401);
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new APIError('Invalid email or password', 401);
  }

  const token = await jwtSign(
    { userId: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  user.lastLogin = new Date();
  await user.save();

  return {
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profilePicture: user.profilePicture
    }
  };
};


const getAllUsers = async (query) => {
  let { page = 1, limit = 10 } = query;
  page = Math.max(Number(page), 1);
  limit = Math.min(Math.max(Number(limit), 1), 100);

  const usersPromise = User.find({}, { password: 0 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  const totalPromise = User.countDocuments();

  const [users, total] = await Promise.all([usersPromise, totalPromise]);

  return {
    users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
};

const getUserById = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new APIError('Invalid user ID', 400);
  }

  const user = await User.findById(id, { password: 0 }).lean();
  if (!user) return null;
  return user;
};

const updateUserById = async (id, userData) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new APIError('Invalid user ID', 400);
  }

  delete userData.password;
  delete userData.role;

  const updatedUser = await User.findByIdAndUpdate(
    id,
    userData,
    { new: true, runValidators: true }
  ).select('-password');

  if (!updatedUser) return null;
  return updatedUser;
};

const deleteUserById = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new APIError('Invalid user ID', 400);
  }

  const deletedUser = await User.findByIdAndDelete(id);
  if (!deletedUser) return null;

  const Post = require('../models/posts');
  const Comment = require('../models/comments');
  const Like = require('../models/likes');

  await Promise.all([
    Post.deleteMany({ author: id }),
    Comment.deleteMany({ userId: id }),
    Like.deleteMany({ userId: id })
  ]);

  return deletedUser;
};


const generateResetToken = async () => {
  return crypto.randomBytes(32).toString('hex');
};

const saveResetToken = async (userId, token) => {
  const hashedToken = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');

  await User.findByIdAndUpdate(userId, {
    passwordResetToken: hashedToken,
    passwordResetExpires: Date.now() + 1000 * 60 * 15 // 15 min
  });
};

const verifyResetToken = async (token) => {
  const hashedToken = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() }
  });

  if (!user) {
    throw new APIError('Invalid or expired reset token', 400);
  }

  return user;
};

const forgotPassword = async (email) => {
  const user = await User.findOne({ email });

  if (!user) {
    return { message: 'If email exists, reset link sent' };
  }

  const resetToken = await generateResetToken();
  await saveResetToken(user._id, resetToken);

  await sendPasswordResetEmail(user, resetToken);

  return { message: 'Password reset email sent' };
};

const resetPassword = async (token, newPassword) => {
  const user = await verifyResetToken(token);

  user.password = await bcrypt.hash(newPassword, 12);
  user.passwordResetToken = null;
  user.passwordResetExpires = null;

  await user.save();

  sendPasswordResetConfirmation(user).catch(() => {});

  return { message: 'Password reset successful' };
};

const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await User.findById(userId).select('+password');
  if (!user) throw new APIError('User not found', 404);

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) throw new APIError('Invalid current password', 401);

  user.password = await bcrypt.hash(newPassword, 12);
  await user.save();

  return { message: 'Password changed successfully' };
};


module.exports

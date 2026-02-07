
  const Like = require('../models/likes');
const mongoose = require('mongoose');
const APIError = require('../utils/APIError');

const toggleLike = async (userId, targetType, targetId) => {
  const existingLike = await Like.findOne({ userId, targetType, targetId });
  
  if (existingLike) {
    await existingLike.deleteOne();
    return { action: 'unliked', liked: false };
  } else {
    await Like.create({ userId, targetType, targetId });
    return { action: 'liked', liked: true };
  }
};

const getLikesCount = async (targetType, targetId) => {
  const count = await Like.countDocuments({ targetType, targetId });
  return count;
};

const isLikedByUser = async (userId, targetType, targetId) => {
  const like = await Like.findOne({ userId, targetType, targetId });
  return !!like;
};

const getUserLikes = async (userId, query = {}) => {
  const page = parseInt(query.page) || 1;
  const limit = parseInt(query.limit) || 10;
  const skip = (page - 1) * limit;

  const filter = { userId };
  if (query.targetType) {
    filter.targetType = query.targetType;
  }

  const likes = await Like.find(filter)
    .populate('targetId')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Like.countDocuments(filter);

  return {
    likes,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  };
};

module.exports = {
  toggleLike,
  getLikesCount,
  isLikedByUser,
  getUserLikes
};

const Post = require('../models/posts');
const Comment = require('../models/comments');
const Like = require('../models/likes');
const APIError = require('../utils/APIError');
const mongoose = require('mongoose');

const createPost = async (postData, userId) => {
  if (!postData.content || !postData.title) {
    throw new APIError('Title and content are required', 400);
  }
  
  return await Post.create({ 
    ...postData, 
    author: userId 
  });
};

const getAllPosts = async (page, limit, userId) => {
  const postsPromise = Post.find({ published: true }) 
    .populate('author', 'name email avatar') 
    .populate('likesCount') //  Virtual
    .populate('commentsCount') //  Virtual
    .sort({ createdAt: -1 }) 
    .skip((page - 1) * limit)
    .limit(limit)
    .lean(); 
    
  const totalPromise = Post.countDocuments({ published: true });
  const [posts, total] = await Promise.all([postsPromise, totalPromise]);
  
  const postsWithDetails = await Promise.all(posts.map(async post => {
    const isLikedByUser = await Like.exists({
      userId,
      targetType: 'Post',
      targetId: post._id
    });
    
    return {
      ...post,
      isOwner: post.author._id.toString() === userId.toString(), 
      isLikedByUser: !!isLikedByUser
    };
  }));
  
  return { posts: postsWithDetails, total };
};

const getPostById = async (id, userId) => {
  const post = await Post.findById(id)
    .populate('author', 'name email avatar') 
    .populate('likesCount')
    .populate('commentsCount')
    .lean();
    
  if (!post) return null;
  
  const isLikedByUser = await Like.exists({
    userId,
    targetType: 'Post',
    targetId: id
  });
  
  return {
    ...post,
    isOwner: post.author._id.toString() === userId.toString(),
    isLikedByUser: !!isLikedByUser
  };
};

const updatePost = async (id, updateData, userId) => {
  const post = await Post.findById(id);
  if (!post) return null;
  
  if (post.author.toString() !== userId.toString()) {
    throw new APIError('You are not authorized to update this post', 403);
  }

  Object.assign(post, updateData);
  await post.save();
  return post;
};

const deletePost = async (id, userId) => {
  const post = await Post.findById(id);
  if (!post) return null;

  if (post.author.toString() !== userId.toString()) {
    throw new APIError('You are not authorized to delete this post', 403);
  }
  await Comment.deleteMany({ postId: id });
  await Like.deleteMany({ targetType: 'Post', targetId: id });

  await post.deleteOne();
  return post;
};

module.exports = {
  createPost,
  getAllPosts,
  getPostById,
  updatePost,
  deletePost
};
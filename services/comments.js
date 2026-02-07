

const Comment = require('../models/comments');
const Post = require('../models/posts');
const User = require('../models/users');
const Like = require('../models/likes');
const APIError = require('../utils/APIError');
const { 
  sendCommentNotification, 
  sendReplyNotification 
} = require('./email'); 
const createComment = async (commentData, userId) => {
  if (!commentData.content || !commentData.postId) {
    throw new APIError('Content and postId are required', 400);
  }
  
  const comment = await Comment.create({ 
    ...commentData, 
    userId 
  });
  
  await comment.populate('userId', 'name email');
  
  if (commentData.parentCommentId) {
    const parentComment = await Comment.findById(commentData.parentCommentId)
      .populate('userId', 'name email');
    
    if (parentComment && parentComment.userId._id.toString() !== userId.toString()) {
      sendReplyNotification(
        parentComment.userId,  // commentAuthor
        comment.userId,        // replier
        parentComment,         // original comment
        comment                // reply
      ).catch(err => {
        console.error('Failed to send reply notification:', err);
      });
    }
  } else {
    const post = await Post.findById(commentData.postId)
      .populate('author', 'name email');
    
    if (post && post.author._id.toString() !== userId.toString()) {
      sendCommentNotification(
        post.author,    // postAuthor
        comment.userId, // commenter
        post,           // post
        comment         // comment
      ).catch(err => {
        console.error('Failed to send comment notification:', err);
      });
    }
  }
  
  return comment;
};

module.exports = {
  createComment,
  getAllComments,
  getCommentById,
  updateCommentById,
  deleteCommentById
};
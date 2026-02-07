const mongoose = require('mongoose');
const commentService = require('../services/comments');
const APIError = require('../utils/APIError');
const Comment = require('../models/comments');
const Post = require('../models/posts');
const User = require('../models/users');
const EmailService = require('../services/email');

const createComment = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const commentData = req.body;

    if (commentData.parentCommentId) {
      const parentComment = await commentService.getCommentById(commentData.parentCommentId, userId);
      if (!parentComment) {
        throw new APIError("Parent comment not found", 404);
      }

      if (parentComment.postId.toString() !== commentData.postId) {
        throw new APIError("Parent comment does not belong to the same post", 400);
      }
    }

    const comment = await commentService.createComment(commentData, userId);

    try {
      const commenter = await User.findById(userId).select('name email').lean();
      
      if (commentData.parentCommentId) {
        const parentComment = await Comment.findById(commentData.parentCommentId).select('content userId postId').lean();
        if (parentComment) {
          const commentAuthor = await User.findById(parentComment.userId).select('name email').lean();
          if (commentAuthor && String(commentAuthor._id) !== String(userId)) {
            await EmailService.sendReplyNotification(commentAuthor, commenter, parentComment, comment);
          }
        }
      } else {
        const post = await Post.findById(commentData.postId).select('title userId').lean();
        if (post) {
          const postAuthor = await User.findById(post.userId).select('name email').lean();
          if (postAuthor && String(postAuthor._id) !== String(userId)) {
            await EmailService.sendCommentNotification(postAuthor, commenter, post, comment);
          }
        }
      }
    } catch (error) {
      console.warn('Failed to send comment notification:', error.message);
    }

    res.status(201).json({ message: 'Comment created successfully', data: comment });
  } catch (err) {
    next(err);
  }
};

const getCommentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    if (!mongoose.isValidObjectId(id)) {
      throw new APIError('Invalid comment id', 400);
    }

    const comment = await commentService.getCommentById(id, userId);
    if (!comment) {
      throw new APIError('Comment not found', 404);
    }

    res.json({ message: 'Comment fetched successfully', data: comment });
  } catch (err) {
    next(err);
  }
};

const updateCommentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    if (!mongoose.isValidObjectId(id)) {
      throw new APIError('Invalid comment id', 400);
    }

    const comment = await commentService.getCommentById(id, userId);
    if (!comment) {
      throw new APIError('Comment not found', 404);
    }

    if (comment.isOwner === false) {
      throw new APIError('Unauthorized', 403);
    }

    const updatedComment = await commentService.updateCommentById(id, req.body, userId);

    res.json({
      message: 'Comment updated successfully',
      data: updatedComment,
    });
  } catch (err) {
    next(err);
  }
};

const deleteCommentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    if (!mongoose.isValidObjectId(id)) {
      throw new APIError('Invalid comment id', 400);
    }

    const comment = await commentService.getCommentById(id, userId);
    if (!comment) {
      throw new APIError('Comment not found', 404);
    }

    if (comment.isOwner === false) {
      throw new APIError('Unauthorized', 403);
    }

    await commentService.deleteCommentById(id, userId);

    res.json({ message: 'Comment deleted successfully' });
  } catch (err) {
    next(err);
  }
};

const getCommentsByPostId = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { id: postId } = req.params;

    if (!mongoose.isValidObjectId(postId)) {
      throw new APIError('Invalid post id', 400);
    }

    const { comments, pagenation } = await commentService.getCommentsByPostId(postId, userId);
    
    res.json({
      message: 'Comments fetched successfully',
      data: {
        comments,
        pagenation
      }
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createComment,
  getCommentById,
  updateCommentById,
  deleteCommentById,
  getCommentsByPostId
};
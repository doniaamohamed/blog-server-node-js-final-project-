const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tags: { type: [String], default: [] },
  published: { type: Boolean, default: false },
  images: {
    type: [{
      url: { type: String, required: true },
      fileId: { type: String, required: true },
      uploadedAt: { type: Date, default: Date.now }
    }],
    default: []
  }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

postSchema.virtual('likesCount', {
  ref: 'Like',
  localField: '_id',
  foreignField: 'targetId',
  count: true,
  match: { targetType: 'Post' }
});

postSchema.virtual('likes', {
  ref: 'Like',
  localField: '_id',
  foreignField: 'targetId',
  match: { targetType: 'Post' }
});

postSchema.virtual('commentsCount', {
  ref: 'Comment',
  localField: '_id',
  foreignField: 'postId',
  count: true
});

postSchema.methods.isLikedByUser = async function(userId) {
  const Like = mongoose.model('Like');
  const like = await Like.findOne({
    userId,
    targetType: 'Post',
    targetId: this._id
  });
  return !!like;
};

postSchema.methods.getLikesCount = async function() {
  const Like = mongoose.model('Like');
  return await Like.countDocuments({
    targetType: 'Post',
    targetId: this._id
  });
};

postSchema.statics.findWithLikes = function(filter = {}) {
  return this.find(filter)
    .populate('likesCount')
    .populate('commentsCount')
    .populate('author', 'name email avatar');
};

module.exports = mongoose.model('Post', postSchema);
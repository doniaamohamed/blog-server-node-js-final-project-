/*- Create `models/comments.js`
- Fields:
  - `content` (String, required, min: 1, max: 1000) done
  - `postId` (ObjectId, ref: 'Post', required) done
  - `userId` (ObjectId, ref: 'User', required) done
  - `parentCommentId` (ObjectId, ref: 'Comment', optional) - For nested replies
  - `likes` (Number, default: 0) done
  - `isEdited` (Boolean, default: false) done
  - `editedAt` (Date, optional) done
  - `timestamps` (enabled) 
  const mongoose = require('mongoose');

const commentsSchema = new mongoose.Schema(
  {
    content: {
      type: String,
      required: true,
      minlength: 1,
      maxlength: 1000,
    },
    likes: {
      type: Number,
      default: 0,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
      required: true,
    },
    parentCommentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Comment',
    },
    isEdited: {
      type: Boolean,
      default: false,
    },
    editedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Comment', commentsSchema);
*/ //done
  const mongoose = require('mongoose');
  const commentsSchema = new mongoose.Schema({
     content: { type: String, required: true , minlength: 1,maxlength: 1000},
       likes: { type: Number,default: 0},
       userId:{type:mongoose.Schema.Types.ObjectId, ref: 'User', required: true},
       postId:{type:mongoose.Schema.Types.ObjectId, ref: 'Post', required: true},
       parentCommentId:{type:mongoose.Schema.Types.ObjectId, ref: 'Comment', required: false},
       isEdited:{type:Boolean,default: false},
       editedAt:{type:Date ,required: false},

       
  }, { timestamps: true });
  
  module.exports = mongoose.model('Comment',commentsSchema);
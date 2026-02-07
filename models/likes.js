 /*- Create `models/likes.js`
- Fields:
  - `userId` (ObjectId, ref: 'User', required)
  - `targetType` (String, enum: ['Post', 'Comment'], required)
  - `targetId` (ObjectId, required) - Reference to Post or Comment
  - `timestamps` (enabled)
- Compound index on `userId`, `targetType`, `targetId` (unique) */
 const mongoose = require('mongoose');

const likesSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  targetType: { 
    type: String, 
    required: true, 
    enum: ['Post', 'Comment'] 
  },
  targetId: { 
    type: mongoose.Schema.Types.ObjectId, 
    required: true 
  }
}, { timestamps: true });

likesSchema.index({ userId: 1, targetType: 1, targetId: 1 }, { unique: true });

module.exports = mongoose.model('Like', likesSchema);
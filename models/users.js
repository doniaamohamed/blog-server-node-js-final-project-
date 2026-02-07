const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { required } = require('joi');

const userSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name too short'],
    maxlength: [50, 'Name too long']
  },
  email: { 
    type: String, 
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email format']
  },
  password: { 
    type: String, 
    required: [true, 'Password is required'],
    minlength: [6, 'Password too short'],
    select: false
  },
  role: { 
    type: String, 
    required: true, 
    enum: {
      values: ['admin', 'user'],
      message: '{VALUE} is not a valid role'
    },
    default: 'user' 
  },
  age: { 
    type: Number, 
    required: [true, 'Age is required'],
    min: [18, 'Must be 18 or older'], 
    max: [150, 'Invalid age'] 
  },
  avatar: { type: String, default: null },
  bio: { type: String, maxlength: [500, 'Bio too long'], default: '' },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date },
  

  passwordResetToken: { type: String, select: false },
  passwordResetExpires: { type: Date, select: false },
  profilePicture: {
  type: String, 
  default: null,
},
  
}, { timestamps: true });

userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ role: 1 });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  delete obj.passwordResetToken;
  delete obj.passwordResetExpires;
  return obj;
};

const User = mongoose.model('User', userSchema);

module.exports = User;
const express = require('express');
const router = express.Router();
const usersController = require('../controllers/users');
const schemas = require('../schemas/users');
const validate = require('../middlewares/validate');
const authenticate = require('../middlewares/authenticate');
const restrictTo = require('../middlewares/restrictTo');
const { uploadProfilePicture, compressImage } = require('../middlewares/upload');

// Public routes
router.post('/sign-up', 
  validate(schemas.signUpSchema), 
  usersController.signUp
);

router.post('/sign-in', 
  validate(schemas.signInSchema), 
  usersController.signIn
);

router.post('/forgot-password',
  validate(schemas.forgotPasswordSchema),
  usersController.forgotPassword
);

router.post('/reset-password',
  validate(schemas.resetPasswordSchema),
  usersController.resetPassword
);

// Authenticated routes
router.use(authenticate);

router.patch('/change-password', 
  validate(schemas.changePasswordSchema), 
  usersController.changePassword
);

router.post('/profile-picture',
  uploadProfilePicture,
  compressImage,
  usersController.uploadProfilePicture
);

router.delete('/profile-picture',
  usersController.deleteProfilePicture
);

// Admin only routes
router.use(restrictTo(['admin']));

router.get('/', 
  usersController.getAllUsers
);

router.get('/:id', 
  usersController.getUserById
);

router.patch('/:id', 
  validate(schemas.updateUserSchema), 
  usersController.updateUserById
);

router.delete('/:id', 
  usersController.deleteUserById
);

module.exports = router;

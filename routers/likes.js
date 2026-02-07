const express = require('express');
const router = express.Router();
const likesController = require('../controllers/likes');
const authenticate = require('../middlewares/authenticate');
const validate = require('../middlewares/validate');
const { toggleLikeSchema,getLikesCountSchema,checkUserLikeSchema,getUserLikesSchema} = require('../schemas/likes');


router.post('/', authenticate, validate(toggleLikeSchema), likesController.toggleLike);

router.get('/count', validate(getLikesCountSchema), likesController.getLikesCount);
router.get('/check', authenticate, validate(checkUserLikeSchema), likesController.checkUserLike);

router.get('/users/:userId', likesController.getUserLikesById);
router.get('/user', authenticate, validate(getUserLikesSchema), likesController.getUserLikes);

module.exports = router;
/* Endpoints:
  - `POST /likes` - Toggle like on post or comment (authenticated)
  - `GET /likes/count` - Get likes count (query: `targetType`, `targetId`)
  - `GET /likes/check` - Check if user liked (query: `targetType`, `targetId`)
  - `GET /users/:userId/likes` - Get all likes by a user */
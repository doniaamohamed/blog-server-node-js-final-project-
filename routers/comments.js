const express = require('express');
const router = express.Router();
const commentController = require('../controllers/comments');
const authenticate = require('../middlewares/authenticate');
const validate = require('../middlewares/validate');

const {
    createCommentSchema,
    getAllCommentsSchema,
    getCommentByIdSchema,
    updateCommentByIdSchema,
    deleteCommentByIdSchema
} = require('../schemas/comments');

router.post('/', 
    authenticate, 
    validate(createCommentSchema), 
    commentController.createComment
);


router.get('/:id', 
    authenticate, 
    validate(getCommentByIdSchema), 
    commentController.getCommentById
);

router.patch('/:id', 
    authenticate, 
    validate(updateCommentByIdSchema), 
    commentController.updateCommentById 
);

router.delete('/:id', 
    authenticate, 
    validate(deleteCommentByIdSchema), 
    commentController.deleteCommentById
);

module.exports = router;

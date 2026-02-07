const likeService = require('../services/likes');
const APIError = require('../utils/APIError');

const toggleLike = async (req, res, next) => {
    try {
        const { targetType, targetId } = req.body;
        const userId = req.user.userId;
        
        const result = await likeService.toggleLike(userId, targetType, targetId);
        
        res.status(200).json({
            message: result.action === 'liked' ? 'Liked successfully' : 'Unliked successfully',
            data: result
        });
    } catch (err) {
        next(err);
    }
};

const getLikesCount = async (req, res, next) => {
    try {
        const { targetType, targetId } = req.query; 
        
        const count = await likeService.getLikesCount(targetType, targetId);
        
        res.status(200).json({
            message: 'Likes count fetched successfully',
            data: {
                targetType,
                targetId,
                count
            }
        });
    } catch (err) {
        next(err);
    }
};

const checkUserLike = async (req, res, next) => {
    try {
        const { targetType, targetId } = req.query; 
        const userId = req.user.userId;
        
        const isLiked = await likeService.isLikedByUser(userId, targetType, targetId);
        
        res.status(200).json({
            message: 'Like status fetched successfully',
            data: {
                isLiked
            }
        });
    } catch (err) {
        next(err);
    }
};

const getUserLikes = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        
        const result = await likeService.getUserLikes(userId, req.query);
        
        res.status(200).json({
            message: 'User likes fetched successfully',
            data: result.likes,
            pagination: result.pagination
        });
    } catch (err) {
        next(err);
    }
};

const getUserLikesById = async (req, res, next) => {
    try {
        const { userId } = req.params;
        
        const result = await likeService.getUserLikes(userId, req.query);
        
        res.status(200).json({
            message: 'User likes fetched successfully',
            data: result.likes,
            pagination: result.pagination
        });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    toggleLike,
    getLikesCount,
    checkUserLike,
    getUserLikes,
    getUserLikesById
};
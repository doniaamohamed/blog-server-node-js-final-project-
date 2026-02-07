const postService = require('../services/posts');
const userService = require('../services/users');
const APIError = require('../utils/APIError');
const imageKitService = require('../services/imageKit');

const createPost = async (req, res) => {

    const post = await postService.createPost(req.user.userId, req.body);

    res.status(201).json({ message: "Post created successfully", data: post })
};

const getAllPosts = async (req, res) => {
    const { posts, pagenation } = await postService.getAllPosts(req.user.userId, req.query);
    res.status(200).json({ message: "Posts fetched successfully", data: posts, pagenation })
};

const getPostById = async (req, res) => {
    const post = await postService.getPostById(req.user.userId, req.params.id);
    if (!post) {
        throw new APIError("Post not found", 404);
    }
    res.status(200).json({ message: "Post fetched successfully", data: post })
};

const updatePostById = async (req, res) => {

    const post = await postService.getPostById(req.user.userId, req.params.id);
    if (!post) {
        throw new APIError("Post not found", 404);
    }
    if (post.isOwner === false) {
        throw new APIError("Unauthorized to update this post", 403);
    }

    const updatedPost = await postService.updatePostById(req.user.userId, req.params.id, req.body);

    if (!updatedPost) {
        throw new APIError("Couldn't update the post", 400);
    }

    res.json({ message: "Post updated successfully", data: updatedPost });
}

const deletePostById = async (req, res) => {


    const post = await postService.getPostById(req.user.userId, req.params.id);
    if (!post) {
        throw new APIError("Post not found", 404);
    }
    if (post.isOwner === false) {
        throw new APIError("Unauthorized to update this post", 403);
    }

    const deletedPost = await postService.deletePostById(req.params.id);
    if (!deletedPost) {
        throw new APIError("Couldn't delete the post", 400);
    }

    res.json({ message: "Post deleted successfully" });
}


const uploadPostImages = async (req, res, next) => {
    try {
        const { id: postId } = req.params;
        const userId = req.user.userId;

        const post = await postService.getPostById(userId, postId);
        if (!post) {
            throw new APIError("Post not found", 404);
        }
        if (post.isOwner === false) {
            throw new APIError("Unauthorized to upload images to this post", 403);
        }

        if (!req.files || req.files.length === 0) {
            throw new APIError("No files provided", 400);
        }

        if (post.images && post.images.length >= 10) {
            throw new APIError("Maximum 10 images per post", 400);
        }

        const uploadPromises = req.files.map((file, idx) => {
            const timestamp = Date.now();
            const fileName = `post-${postId}-${timestamp}-${idx}`;
            return imageKitService.uploadImage(file.buffer, fileName, 'posts');
        });

        const uploadResults = await Promise.all(uploadPromises);

        const newImages = uploadResults.map(result => ({
            url: result.url,
            fileId: result.fileId
        }));

        const updatedPost = await postService.updatePostById(userId, postId, {
            images: [...(post.images || []), ...newImages]
        });

        res.status(200).json({
            message: "Images uploaded successfully",
            data: {
                images: newImages,
                post: updatedPost
            }
        });
    } catch (error) {
        next(error);
    }
}

const deletePostImage = async (req, res, next) => {
    try {
        const { id: postId, imageId } = req.params;
        const userId = req.user.userId;

        const post = await postService.getPostById(userId, postId);
        if (!post) {
            throw new APIError("Post not found", 404);
        }
        if (post.isOwner === false) {
            throw new APIError("Unauthorized to delete images from this post", 403);
        }

        const imageToDelete = post.images.find(img => img._id.toString() === imageId);
        if (!imageToDelete) {
            throw new APIError("Image not found", 404);
        }

        try {
            await imageKitService.deleteImage(imageToDelete.fileId);
        } catch (error) {
            console.warn('Failed to delete image from ImageKit:', error.message);
        }

        const updatedImages = post.images.filter(img => img._id.toString() !== imageId);
        const updatedPost = await postService.updatePostById(userId, postId, {
            images: updatedImages
        });

        res.status(200).json({
            message: "Image deleted successfully",
            data: updatedPost
        });
    } catch (error) {
        next(error);
    }
}


module.exports = { createPost, getAllPosts, getPostById, updatePostById, deletePostById, uploadPostImages, deletePostImage };

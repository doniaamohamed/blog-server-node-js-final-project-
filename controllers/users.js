const UserService = require('../services/users');
const APIError = require('../utils/APIError');
const EmailService = require('../services/email');
const imageKitService = require('../services/imageKit');

const signUp = async (req, res, next) => {
    try {
        const user = await UserService.signUp(req.body);
        try {
            await EmailService.sendWelcomeEmail(user);
        } catch (error) {
            console.warn('Failed to send welcome email:', error.message);
        }
        res.status(201).json({ message: "User created successfully", data: user })
    } catch (error) {
        next(error);
    }
}

const signIn = async (req, res) => {
    const data = await UserService.signIn(req.body);
    res.status(200).json({ message: "User signed in successfully", data })
}

const getAllUsers = async (req, res) => {
    const { users, pagenation } = await UserService.getAllUsers(req.query);
    res.status(200).json({ message: "Users fetched successfully", data: users, pagenation })
}

const getUserById = async (req, res) => {
    const { id } = req.params;
    const user = await UserService.getUserById(id);
    if (!user) {
        throw new APIError("User not found", 404);
    }
    res.status(200).json({ message: "User fetched successfully", data: user })
}

const updateUserById = async (req, res) => {
    const { id } = req.params;
    const { name, email, age } = req.body;

    const updatedUser = await UserService.updateUserById(id, { name, email, age });
    if (!updatedUser) {
        throw new APIError("User not found", 404);
    }
    res.status(200).json({ message: "User updated successfully", data: updatedUser })
}

const deleteUserById = async (req, res) => {
    const { id } = req.params;
    const deletedUser = await UserService.deleteUserById(id);
    if (!deletedUser) {
        throw new APIError("User not found", 404);
    }
    res.status(200).json({ message: "User deleted successfully" })
}

const uploadProfilePicture = async (req, res, next) => {
    try {
        if (!req.file) {
            throw new APIError("No file provided", 400);
        }

        const userId = req.user.userId;

        const uploadResult = await imageKitService.uploadImage(
            req.file.buffer,
            `profile-${userId}`,
            'profile-pictures'
        );

        const updatedUser = await UserService.updateUserById(userId, {
            profilePicture: uploadResult.url,
            profilePictureFileId: uploadResult.fileId
        });

        res.status(200).json({
            message: "Profile picture uploaded successfully",
            data: {
                profilePicture: uploadResult.url,
                user: updatedUser
            }
        });
    } catch (error) {
        next(error);
    }
}

const deleteProfilePicture = async (req, res, next) => {
    try {
        const userId = req.user.userId;

        const user = await UserService.getUserById(userId);
        if (!user) {
            throw new APIError("User not found", 404);
        }

        if (!user.profilePictureFileId) {
            throw new APIError("No profile picture to delete", 404);
        }

        await imageKitService.deleteImage(user.profilePictureFileId);

        const updatedUser = await UserService.updateUserById(userId, {
            profilePicture: null,
            profilePictureFileId: null
        });

        res.status(200).json({
            message: "Profile picture deleted successfully",
            data: updatedUser
        });
    } catch (error) {
        next(error);
    }
}

const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;
        const user = await UserService.getUserByEmail(email);
        if (user) {
            const resetToken = await UserService.generateResetToken();
            await UserService.saveResetToken(user._id, resetToken);
            try {
                await EmailService.sendPasswordResetEmail(user, resetToken);
            } catch (error) {
                console.warn('Failed to send password reset email:', error.message);
            }
        }
        res.status(200).json({ message: "If the email exists, a reset link will be sent" });
    } catch (error) {
        next(error);
    }
}

const resetPassword = async (req, res, next) => {
    try {
        const { token, newPassword } = req.body;
        const user = await UserService.resetPassword(token, newPassword);
        try {
            await EmailService.sendPasswordResetConfirmation(user);
        } catch (error) {
            console.warn('Failed to send password reset confirmation:', error.message);
        }
        res.status(200).json({ message: "Password reset successfully" });
    } catch (error) {
        next(error);
    }
}

const changePassword = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const { currentPassword, newPassword } = req.body;
        await UserService.changePassword(userId, currentPassword, newPassword);
        res.status(200).json({ message: "Password changed successfully" });
    } catch (error) {
        next(error);
    }
}

module.exports = { 
    signUp, 
    signIn, 
    getAllUsers, 
    getUserById, 
    updateUserById, 
    deleteUserById, 
    uploadProfilePicture, 
    deleteProfilePicture, 
    forgotPassword, 
    resetPassword, 
    changePassword 
};

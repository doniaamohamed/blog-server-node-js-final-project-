const multer = require("multer");

const storage = multer.memoryStorage();

const createFileFilter = (allowedMimes, errorMessage) => {
    return (req, file, cb) => {
        if (allowedMimes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error(errorMessage), false);
        }
    };
};

const profilePictureFilter = createFileFilter(
    ["image/jpeg", "image/png"],
    "Only JPEG and PNG images are allowed for profile pictures"
);

const postImagesFilter = createFileFilter(
    ["image/jpeg", "image/png", "image/webp"],
    "Only JPEG, PNG, and WEBP images are allowed for posts"
);

const uploadProfilePicture = multer({
    storage,
    fileFilter: profilePictureFilter,
    limits: {
        fileSize: 2 * 1024 * 1024 // 2MB
    }
});

const uploadPostImages = multer({
    storage,
    fileFilter: postImagesFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB per file
    }
});

module.exports = {
    uploadProfilePicture: uploadProfilePicture.single("profilePicture"),
    uploadPostImages: uploadPostImages.array("images", 5)
};
const ImageKit = require('@imagekit/nodejs').default;

const imagekit = new ImageKit({
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
    urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
});

const uploadImage = async (fileBuffer, fileName, folder) => {
    try {
        const response = await imagekit.upload({
            file: fileBuffer,
            fileName,
            folder,
        });
        
        return {
            fileId: response.fileId,
            url: response.url,
            name: response.name,
            size: response.size,
            width: response.width,
            height: response.height,
        };
    } catch (error) {
        throw new Error(`ImageKit upload failed: ${error.message}`);
    }
};

const deleteImage = async (fileId) => {
    try {
        await imagekit.deleteFile(fileId);
        return {
            success: true,
            message: 'Image deleted successfully',
        };
    } catch (error) {
        throw new Error(`ImageKit delete failed: ${error.message}`);
    }
};

const getImageUrl = (path, transformations = {}) => {
    try {
        const url = imagekit.url({
            path: path,
            transformation: [transformations],
        });
        return url;
    } catch (error) {
        throw new Error(`Failed to generate image URL: ${error.message}`);
    }
};

const getThumbnailUrl = (path, width = 200, height = 200) => {
    return getImageUrl(path, {
        width: width,
        height: height,
        quality: 80,
    });
};

const getResponsiveUrl = (path, width = 400) => {
    return getImageUrl(path, {
        width: width,
        quality: 80,
        aspectRatio: '16-9',
    });
};

module.exports = {
    uploadImage,
    deleteImage,
    getImageUrl,
    getThumbnailUrl,
    getResponsiveUrl,
};


const userModel = require('../model/user.model');
const cloudinary = require('../config/cloudinary');
const messages = require('../model/message.model');

// get user's profile 
exports.getYourProfile = async function (req, res) {
    try {
        const userId = req.user._id;
        if (!userId) {
            return res.status(404).json({
                message: 'could not get your profile please login first'
            });

        }
        const user = await userModel.findById(userId).select("-hashPassword -resetPasswordOtp -resetPasswordExpires");
        if (!user) {
            return res.status(404).json({
                message: 'could not get user'
            });
        }
        return res.json(user);

    } catch (error) {
        return res.status(500).json({
            message: error.message,
            type: error.name
        });
    }
}

//update name and profile picture exports.updateYourProfile = async function (req, res) {
exports.updateProfile = async function (req, res) {
    try {
        const userId = req.user?._id;
        if (!userId) return res.status(401).json({ message: 'please login first' });

        const userExist = await userModel.findById(userId);
        if (!userExist) return res.status(404).json({ message: 'could not find user' });

        const { name } = req.body;
        let profileImageUrl = null;

        if (req.file) {
            const uploaded = await cloudinary.uploader.upload(req.file.path, {
                folder: 'user_profiles',
                resource_type: 'image',
            });
            profileImageUrl = uploaded.secure_url;
        }

        const updatedData = {};
        if (name) {
            const alreadyExistedUser = await userModel.findOne({ name });
            if (alreadyExistedUser) return res.status(400).json({ message: 'user name not available' });
            updatedData.name = name;
        }
        if (profileImageUrl) updatedData.profileImage = profileImageUrl;

        const user = await userModel.findByIdAndUpdate(userId, { $set: updatedData }, {
            new: true,
            select: '-hashPassword -resetPasswordOtp -resetPasswordExpires',
        });

        if (!user) return res.status(404).json({ message: 'could not find user' });

        return res.status(200).json({
            user
        });
    } catch (error) {
        return res.status(500).json({ message: error.message, type: error.name });
    };


}
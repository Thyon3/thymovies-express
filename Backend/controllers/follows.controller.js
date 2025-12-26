
const followsModel = require('../model/follows.model');

exports.toggleFollowing = async function (req, res) {
    try {
        const followeId = req.user._id;
        const toBeFollowed = req.params.userId;
        if (!toBeFollowed) {
            return res.status(400).json({
                message: 'you need a user to follow'
            });
        }
        if (toBeFollowed === followeId) {
            return res.status(400).json({
                message: 'you can not follow your self'
            });
        }

        const isExistingRelationship = await followsModel.findOne({
            follower: followeId,
            followed: toBeFollowed
        });
        if (isExistingRelationship) {
            await followsModel.findByIdAndDelete(
                isExistingRelationship._id);
            return res.json({
                message: 'you have unfollwed this user',
                following: false
            });
        } else {
            const newRelationship = new followsModel({
                follower: followeId,
                followed: toBeFollowed
            });
            await newRelationship.save();
            return res.json({
                message: 'follwed this user',
                following: true
            });
        }
    } catch (error) {
        return res.status(500).json({
            message: error.message,
            type: error.name
        });
    }
}
// 

exports.getFollowers = async function (req, res) {
    try {
        const userId = req.user._id;
        const followers = await followsModel.find({
            followed: userId
        }).populate("follower", "name profileImage");
        if (!followers) {
            return res.status(404).json({
                message: 'could not find your followers'
            });
        }

        const followersCount = await followsModel.countDocuments({ followed: userId });

        return res.json({
            followers,
            followersCount
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message,
            type: error.name
        });
    }
}

// Number of users hte user is following 
exports.getFollowing = async function (req, res) {
    try {


        const userId = req.user._id;
        const following = await followsModel.find({
            follower: userId
        }).populate("follower", "name profileImage");
        if (!following) {
            return res.status(404).json({
                message: 'could not find the users you follow'
            });
        }

        const followingCount = await followsModel.countDocuments({ follower: userId });

        return res.json({
            following,
            followingCount
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message,
            type: error.name
        });
    }
}

// following status 
exports.areYouFollowing = async function (req, res) {
    try {
        const userId = req.user._id;
        const followedId = req.params.userId;

        const relation = await followsModel.find({
            follwer: userId,
            followed: followedId
        });
        if (relation) {
            return res.json(true);
        } else {
            return res.json(false);
        }

    } catch (error) {
        return res.status(500).json({
            message: error.message,
            type: error.name
        });
    }
}
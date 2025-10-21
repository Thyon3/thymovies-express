const mongoose = require('mongoose');

const followsSchema = mongoose.Schema({
    follower: {
        type: mongoose.Types.ObjectId,
        ref: "User",
        required: true
    },
    followed: {

        type: mongoose.Types.ObjectId,
        ref: 'User',
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now()
    }
}, { timestamps: true });

const Follows = mongoose.model('Follows', followsSchema);
module.exports = Follows; 
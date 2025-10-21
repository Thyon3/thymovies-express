const app = require('express');
const router = app.Router();

const followsController = require('../controllers/follows.controller');
const protectRoute = require('../middlware/authentication.middleware');

router.post('/follow/user/:userId', protectRoute.protectRoute, followsController.toggleFollowing);
router.get('/areYouFollowing/user/:userId', protectRoute.protectRoute, followsController.areYouFollowing);
router.get('/followers/user/:userId', protectRoute.protectRoute, followsController.getFollowers);
router.get('/following/user/:userId', protectRoute.protectRoute, followsController.getFollowing);
module.exports = router; 

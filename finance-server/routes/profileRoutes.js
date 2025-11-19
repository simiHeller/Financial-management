const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const profileController = require('../controllers/profileController');

router.get('/me', authMiddleware, profileController.getMe);

router.put('/update', authMiddleware, profileController.updateProfile);

module.exports = router;


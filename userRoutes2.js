const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { verifyToken, verifyAdmin } = require('../controllers/authController');

router.get('/', verifyAdmin, userController.getAllUsers);
router.get('/:id', verifyToken, userController.getUser);

module.exports = router;
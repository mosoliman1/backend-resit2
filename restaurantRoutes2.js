const express = require('express');
const router = express.Router();
const restaurantController = require('../controllers/restaurantController');
const { verifyAdmin } = require('../controllers/authController');

router.get('/', restaurantController.getAllRestaurants);
router.post('/', verifyAdmin, restaurantController.createRestaurant);

module.exports = router;
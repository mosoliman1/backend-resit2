const express = require('express');
const router = express.Router();
const reservationController = require('../controllers/reservationController');
const { verifyToken } = require('../controllers/authController');

router.post('/', verifyToken, reservationController.createReservation);
router.get('/', verifyToken, reservationController.getUserReservations);

module.exports = router;
const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyAdmin } = require('../controllers/authController');

router.post('/create', verifyAdmin, adminController.createAdmin);
router.get('/reservations', verifyAdmin, adminController.getAllReservations);
router.put('/reservations/:id', verifyAdmin, adminController.updateReservationStatus);

module.exports = router;
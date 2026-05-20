const express = require('express');
const router = express.Router();
const { updateLocation, getAllLocations } = require('../controllers/locationController');

// POST /api/location/update
router.post('/update', updateLocation);

// GET /api/location/all
router.get('/all', getAllLocations);

module.exports = router;

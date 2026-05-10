const router = require('express').Router();
const catalogController = require('../controllers/catalogController');
const auth = require('../middleware/auth.middleware');

// Public: search activity catalog
router.get('/activities', catalogController.searchCatalog);

// Protected: add/get/remove catalog activities from a trip
router.post('/trips/:tripId/add', auth, catalogController.addToTrip);
router.get('/trips/:tripId', auth, catalogController.getTripCatalogActivities);
router.delete('/trips/:tripId/:activityId', auth, catalogController.removeFromTrip);

module.exports = router;

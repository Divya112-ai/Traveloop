const router = require('express').Router();
const { body } = require('express-validator');
const tripController = require('../controllers/tripController');
const auth = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');

router.use(auth);

// /copy must be defined before /:id to avoid route conflict
router.post(
  '/copy',
  [body('trip_id').isInt().withMessage('trip_id must be an integer')],
  validate,
  tripController.copyTrip
);

router.get('/', tripController.getTrips);
router.get('/:id', tripController.getTripById);

router.post(
  '/',
  [body('name').notEmpty().withMessage('Trip name is required')],
  validate,
  tripController.createTrip
);

router.put('/:id', tripController.updateTrip);
router.delete('/:id', tripController.deleteTrip);

module.exports = router;

const router = require('express').Router();
const { body } = require('express-validator');
const shareController = require('../controllers/shareController');
const auth = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');

// Protected: generate share link
router.post(
  '/',
  auth,
  [body('trip_id').isInt().withMessage('trip_id is required')],
  validate,
  shareController.createShare
);

// Public: view shared trip
router.get('/:token', shareController.getSharedTrip);

module.exports = router;

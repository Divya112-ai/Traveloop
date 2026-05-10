const router = require('express').Router();
const { body } = require('express-validator');
const stopController = require('../controllers/stopController');
const auth = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');

router.use(auth);

router.post(
  '/',
  [
    body('trip_id').isInt().withMessage('trip_id is required'),
    body('city_id').isInt().withMessage('city_id is required'),
  ],
  validate,
  stopController.createStop
);

router.put('/:id', stopController.updateStop);
router.delete('/:id', stopController.deleteStop);

module.exports = router;

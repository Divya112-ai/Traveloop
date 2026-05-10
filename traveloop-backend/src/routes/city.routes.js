const router = require('express').Router();
const { body } = require('express-validator');
const cityController = require('../controllers/cityController');
const auth = require('../middleware/auth.middleware');
const admin = require('../middleware/admin.middleware');
const validate = require('../middleware/validate.middleware');

// Public routes
router.get('/', cityController.getCities);
router.get('/:id', cityController.getCityById);

// Admin only
router.post(
  '/',
  auth,
  admin,
  [
    body('name').notEmpty().withMessage('City name is required'),
    body('country').notEmpty().withMessage('Country is required'),
  ],
  validate,
  cityController.createCity
);

module.exports = router;

const router = require('express').Router();
const { body } = require('express-validator');
const budgetController = require('../controllers/budgetController');
const auth = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');

router.use(auth);

router.get('/:trip_id', budgetController.getBudget);

router.post(
  '/',
  [
    body('trip_id').isInt().withMessage('trip_id is required'),
    body('category')
      .isIn(['transport', 'stay', 'food', 'activity', 'other'])
      .withMessage('Invalid category'),
  ],
  validate,
  budgetController.createBudgetItem
);

router.put('/:id', budgetController.updateBudgetItem);
router.delete('/:id', budgetController.deleteBudgetItem);

module.exports = router;

const router = require('express').Router();
const { body } = require('express-validator');
const checklistController = require('../controllers/checklistController');
const auth = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');

router.use(auth);

router.get('/:trip_id', checklistController.getChecklist);

router.post(
  '/',
  [
    body('trip_id').isInt().withMessage('trip_id is required'),
    body('item_name').notEmpty().withMessage('Item name is required'),
  ],
  validate,
  checklistController.createChecklistItem
);

router.put('/:id', checklistController.updateChecklistItem);
router.delete('/:id', checklistController.deleteChecklistItem);

module.exports = router;

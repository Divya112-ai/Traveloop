const router = require('express').Router();
const { body } = require('express-validator');
const activityController = require('../controllers/activityController');
const auth = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');

router.use(auth);

router.get('/search', activityController.searchActivities);

router.post(
  '/',
  [
    body('stop_id').isInt().withMessage('stop_id is required'),
    body('name').notEmpty().withMessage('Activity name is required'),
  ],
  validate,
  activityController.createActivity
);

router.put('/:id', activityController.updateActivity);
router.delete('/:id', activityController.deleteActivity);

module.exports = router;

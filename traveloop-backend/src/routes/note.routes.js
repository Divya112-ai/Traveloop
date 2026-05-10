const router = require('express').Router();
const { body } = require('express-validator');
const noteController = require('../controllers/noteController');
const auth = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');

router.use(auth);

router.get('/:trip_id', noteController.getNotes);

router.post(
  '/',
  [
    body('trip_id').isInt().withMessage('trip_id is required'),
  ],
  validate,
  noteController.createNote
);

router.put('/:id', noteController.updateNote);
router.delete('/:id', noteController.deleteNote);

module.exports = router;

const router = require('express').Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth.middleware');

router.use(auth);

router.get('/me', userController.getMe);
router.put('/me', userController.updateMe);
router.delete('/me', userController.deleteMe);

module.exports = router;

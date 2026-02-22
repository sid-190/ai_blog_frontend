const express = require('express');
const router = express.Router();
const { register, login, logout, getProfile, registerValidation, loginValidation } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.post('/register', registerValidation, validate, register);
router.post('/login', loginValidation, validate, login);
router.post('/logout', logout);
router.get('/profile', protect, getProfile);

module.exports = router;

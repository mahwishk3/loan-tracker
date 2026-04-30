const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { validateSignup } = require('../middleware/validation.middleware');

router.post('/signup', validateSignup, authController.signup);
router.post('/login', authController.login);

module.exports = router;
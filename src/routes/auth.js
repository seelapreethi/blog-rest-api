const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/register',
  body('username').isLength({ min: 3 }),
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  authController.register
);

router.post('/login',
  body('usernameOrEmail').notEmpty(),
  body('password').notEmpty(),
  authController.login
);

router.post('/refresh', authController.refresh);

module.exports = router;

'use strict';

const express = require('express');
const { AccessController } = require('../../controllers');
const { asyncHandler, validateSignup, validateLogin } = require('../../utils');
const { authentication, authenticationV2 } = require('../../auth');

const router = express.Router();

// Step 5: Sign-up
router.post('/shop/signup', validateSignup, asyncHandler(AccessController.signUp));

// Step 9: Login
router.post('/shop/login', validateLogin, asyncHandler(AccessController.login));

// Step 11: Refresh token (dùng authenticationV2 để nhận refresh token / phát hiện reuse)
router.post('/shop/handlerRefreshToken', authenticationV2, asyncHandler(AccessController.handlerRefreshToken));

// Authentication (các route bên dưới cần access token)
router.use(authentication);

// Step 10: Logout
router.post('/shop/logout', asyncHandler(AccessController.logout));

module.exports = router;

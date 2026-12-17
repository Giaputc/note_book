'use strict';

const express = require('express');
const router = express.Router();

router.use('/v1/api', require('./access'));
router.use('/v1/api/notes', require('./note'));      // pages/notes
router.use('/v1/api/pages', require('./note'));      // alias
router.use('/v1/api/workspaces', require('./workspace'));
router.use('/v1/api/notebooks', require('./notebook'));

module.exports = router;
